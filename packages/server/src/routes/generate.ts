import { Hono } from 'hono';
import { tripoClient } from '../services/tripoClient';
import { storage } from '../services/storage';
import { runModelGeneration, type ModelGenerationResult } from '../workflows/modelGeneration';

interface GenerateRequestBody {
  prompt: string;
  name?: string;
}

interface SaveRequestBody {
  name: string;
  make?: string;
}

// In-memory store for workflow runs
interface WorkflowRun {
  id: string;
  prompt: string;
  status: 'running' | 'succeeded' | 'failed';
  stage: 'enhancing' | 'generating' | 'segmenting' | 'identifying' | 'complete';
  progress: number;
  result?: ModelGenerationResult;
  error?: string;
  startedAt: Date;
  // Store Tripo task IDs for resumption
  modelTaskId?: string;
  modelUrl?: string;
  segmentationTaskId?: string;
  suggestedName?: string;
}

const workflowRuns = new Map<string, WorkflowRun>();

function generateRunId(): string {
  return `run_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

const generate = new Hono();

// Start a new workflow-based generation
generate.post('/workflow', async (c) => {
  try {
    const body = await c.req.json<GenerateRequestBody>();

    if (!body.prompt || typeof body.prompt !== 'string') {
      return c.json({ error: 'Prompt is required' }, 400);
    }

    if (body.prompt.length > 600) {
      return c.json({ error: 'Prompt must be 600 characters or less' }, 400);
    }

    const runId = generateRunId();
    console.log('[Workflow] Starting generation:', runId, body.prompt.slice(0, 50) + '...');

    const run: WorkflowRun = {
      id: runId,
      prompt: body.prompt,
      status: 'running',
      stage: 'enhancing',
      progress: 0,
      startedAt: new Date(),
    };
    workflowRuns.set(runId, run);

    runWorkflowInBackground(runId, body.prompt);

    return c.json({
      runId,
      status: 'started',
      message: 'Generation workflow started. Poll /api/generate/workflow/:runId for status.',
    });
  } catch (error) {
    console.error('[Workflow] Error starting:', error);
    return c.json({ error: 'Failed to start generation workflow' }, 500);
  }
});

// Poll workflow status
generate.get('/workflow/:runId', async (c) => {
  const runId = c.req.param('runId');
  const run = workflowRuns.get(runId);

  if (!run) {
    return c.json({ error: 'Workflow run not found' }, 404);
  }

  return c.json({
    runId: run.id,
    status: run.status,
    stage: run.stage,
    progress: run.progress,
    result: run.result,
    error: run.error,
  });
});

// Save completed workflow model to storage
generate.post('/workflow/:runId/save', async (c) => {
  try {
    const runId = c.req.param('runId');
    const body = await c.req.json<SaveRequestBody>();
    const run = workflowRuns.get(runId);

    if (!run) {
      return c.json({ error: 'Workflow run not found' }, 404);
    }

    if (run.status !== 'succeeded' || !run.result) {
      return c.json({ error: 'Workflow has not completed successfully' }, 400);
    }

    if (!storage.isStorageConfigured()) {
      return c.json({ error: 'Storage not configured' }, 500);
    }

    const name = body.name || run.result.suggestedName || 'Generated Model';

    // Download the model from Tripo
    const modelData = await tripoClient.downloadModel(run.result.modelUrl);

    // Generate model ID
    const slugifiedName = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const shortTimestamp = Date.now().toString(36);
    const modelId = `generated_${slugifiedName}_${shortTimestamp}`;

    // Upload to storage
    console.log('[Workflow] Uploading to storage:', modelId);
    await storage.uploadModel(modelData, `${modelId}/model.glb`);
    console.log('[Workflow] Model uploaded:', modelId);

    // Return proxy URL to avoid CORS/access issues
    const proxyPath = `/api/generate/models/${modelId}/model.glb`;

    const modelConfig = {
      id: modelId,
      name,
      path: proxyPath,
      paintMaterials: run.result.paintMaterials || [],
      wheelMaterials: run.result.wheelMaterials || [],
      make: 'AI Generated',
      isGenerated: true,
    };

    workflowRuns.delete(runId);

    return c.json({
      success: true,
      modelId,
      modelConfig,
    });
  } catch (error) {
    console.error('[Workflow] Save error:', error);
    return c.json({ error: 'Failed to save model' }, 500);
  }
});

// Proxy model preview (to bypass CORS)
generate.get('/workflow/:runId/preview', async (c) => {
  try {
    const runId = c.req.param('runId');
    const run = workflowRuns.get(runId);

    if (!run) {
      return c.json({ error: 'Workflow run not found' }, 404);
    }

    if (run.status !== 'succeeded' || !run.result?.modelUrl) {
      return c.json({ error: 'Model not ready' }, 400);
    }

    console.log('[Workflow] Proxying model preview for:', runId);

    // Fetch the model from Tripo
    const modelData = await tripoClient.downloadModel(run.result.modelUrl);

    // Return the model with proper content type
    return new Response(modelData, {
      headers: {
        'Content-Type': 'model/gltf-binary',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (error) {
    console.error('[Workflow] Preview proxy error:', error);
    return c.json({ error: 'Failed to fetch model' }, 500);
  }
});

// Proxy stored models (to bypass storage access issues)
generate.get('/models/:modelId/*', async (c) => {
  try {
    const modelId = c.req.param('modelId');
    const path = c.req.path.replace(`/api/generate/models/${modelId}/`, '');
    const key = `generated/${modelId}/${path}`;

    console.log('[Storage] Proxying model:', key);

    const modelData = await storage.getModel(key);

    return new Response(modelData, {
      headers: {
        'Content-Type': 'model/gltf-binary',
        'Cache-Control': 'public, max-age=86400', // Cache for 24 hours
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    console.error('[Storage] Proxy error:', error);
    return c.json({ error: 'Failed to fetch model' }, 500);
  }
});

// Background workflow execution
async function runWorkflowInBackground(runId: string, prompt: string) {
  const run = workflowRuns.get(runId);
  if (!run) return;

  try {
    console.log('[Workflow] Running Mastra workflow for:', runId);

    const progressInterval = setInterval(() => {
      const currentRun = workflowRuns.get(runId);
      if (!currentRun || currentRun.status !== 'running') {
        clearInterval(progressInterval);
        return;
      }

      if (currentRun.progress < 95) {
        currentRun.progress = Math.min(currentRun.progress + 2, 95);

        if (currentRun.progress < 10) {
          currentRun.stage = 'enhancing';
        } else if (currentRun.progress < 60) {
          currentRun.stage = 'generating';
        } else {
          currentRun.stage = 'segmenting';
        }
      }
    }, 3000);

    const result = await runModelGeneration(prompt);

    clearInterval(progressInterval);

    run.status = 'succeeded';
    run.stage = 'complete';
    run.progress = 100;
    run.result = result;

    console.log('[Workflow] Completed:', runId);
  } catch (error) {
    console.error('[Workflow] Failed:', runId, error);
    run.status = 'failed';
    run.error = error instanceof Error ? error.message : 'Unknown error';
  }
}

export default generate;
