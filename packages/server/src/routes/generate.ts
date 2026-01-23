import { Hono } from 'hono';
import { meshyClient } from '../services/meshyClient';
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
  stage: 'enhancing' | 'preview' | 'refining' | 'complete';
  progress: number;
  result?: ModelGenerationResult;
  error?: string;
  startedAt: Date;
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

    // Initialize workflow run state
    const run: WorkflowRun = {
      id: runId,
      prompt: body.prompt,
      status: 'running',
      stage: 'enhancing',
      progress: 0,
      startedAt: new Date(),
    };
    workflowRuns.set(runId, run);

    // Run the workflow in background (don't await)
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

// Save completed workflow model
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

    const name = body.name || run.result.suggestedName || 'Generated Model';

    // Download the model
    const modelData = await meshyClient.downloadModel(run.result.modelUrl);

    // Generate model ID
    const slugifiedName = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const shortTimestamp = Date.now().toString(36);
    const modelId = `generated_${slugifiedName}_${shortTimestamp}`;

    // Upload to cloud storage or fallback to local
    let modelUrl: string;

    if (storage.isStorageConfigured()) {
      console.log('[Workflow] Uploading to cloud storage:', modelId);
      modelUrl = await storage.uploadModel(modelData, `${modelId}/model.glb`);
      console.log('[Workflow] Model uploaded to:', modelUrl);
    } else {
      // Fallback to local storage for development
      console.warn('[Workflow] Storage not configured, using local filesystem');
      const fs = await import('fs/promises');
      const path = await import('path');
      const { fileURLToPath } = await import('url');

      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);

      const modelsDir = path.resolve(__dirname, '../../../client/public/models/generated', modelId);
      await fs.mkdir(modelsDir, { recursive: true });

      const localPath = path.join(modelsDir, 'model.glb');
      await fs.writeFile(localPath, Buffer.from(modelData));

      modelUrl = `/models/generated/${modelId}/model.glb`;
      console.log('[Workflow] Model saved locally to:', localPath);
    }

    const modelConfig = {
      id: modelId,
      name,
      path: modelUrl,
      paintMaterials: ['__all__'],
      wheelMaterials: [],
      make: 'AI Generated',
      isGenerated: true,
    };

    // Clean up the run from memory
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

// Background workflow execution with progress updates
async function runWorkflowInBackground(runId: string, prompt: string) {
  const run = workflowRuns.get(runId);
  if (!run) return;

  try {
    // Run the full Mastra workflow
    console.log('[Workflow] Running Mastra workflow for:', runId);

    // Update stage as workflow progresses (we'll simulate progress since workflow is blocking)
    const progressInterval = setInterval(() => {
      const currentRun = workflowRuns.get(runId);
      if (!currentRun || currentRun.status !== 'running') {
        clearInterval(progressInterval);
        return;
      }

      // Increment progress slowly
      if (currentRun.progress < 95) {
        currentRun.progress = Math.min(currentRun.progress + 2, 95);

        // Update stage based on progress
        if (currentRun.progress < 10) {
          currentRun.stage = 'enhancing';
        } else if (currentRun.progress < 50) {
          currentRun.stage = 'preview';
        } else {
          currentRun.stage = 'refining';
        }
      }
    }, 3000);

    const result = await runModelGeneration(prompt);

    clearInterval(progressInterval);

    // Update run with success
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

// Legacy endpoints for backward compatibility (can be removed later)

// Create a new generation task (legacy - preview only)
generate.post('/', async (c) => {
  try {
    const body = await c.req.json<GenerateRequestBody>();

    if (!body.prompt || typeof body.prompt !== 'string') {
      return c.json({ error: 'Prompt is required' }, 400);
    }

    if (body.prompt.length > 600) {
      return c.json({ error: 'Prompt must be 600 characters or less' }, 400);
    }

    console.log('[Generate] Starting preview for:', body.prompt.slice(0, 50) + '...');

    const taskId = await meshyClient.createPreviewTask({
      prompt: body.prompt,
    });

    return c.json({
      taskId,
      status: 'started',
      message: 'Generation started. Poll /api/generate/:taskId for status.',
    });
  } catch (error) {
    console.error('[Generate] Error:', error);
    return c.json({ error: 'Failed to start generation' }, 500);
  }
});

// Get task status (legacy)
generate.get('/:taskId', async (c) => {
  try {
    const taskId = c.req.param('taskId');

    const status = await meshyClient.getTaskStatus(taskId);

    return c.json({
      taskId: status.id,
      status: status.status.toLowerCase(),
      progress: status.progress,
      modelUrl: status.model_urls?.glb || null,
      thumbnailUrl: status.thumbnail_url || null,
      error: status.task_error?.message || null,
    });
  } catch (error) {
    console.error('[Generate] Status error:', error);
    return c.json({ error: 'Failed to get task status' }, 500);
  }
});

// Start refine task (legacy)
generate.post('/:previewTaskId/refine', async (c) => {
  try {
    const previewTaskId = c.req.param('previewTaskId');
    const previewStatus = await meshyClient.getTaskStatus(previewTaskId);

    if (previewStatus.status !== 'SUCCEEDED') {
      return c.json({ error: 'Preview task has not completed successfully' }, 400);
    }

    console.log('[Generate] Starting refine for preview:', previewTaskId);

    const refineTaskId = await meshyClient.createRefineTask({
      previewTaskId,
      enablePbr: true,
    });

    return c.json({
      refineTaskId,
      previewTaskId,
      status: 'refining',
      message: 'Refine started. Poll /api/generate/:refineTaskId for status.',
    });
  } catch (error) {
    console.error('[Generate] Refine error:', error);
    return c.json({ error: 'Failed to start refine' }, 500);
  }
});

// Save completed model (legacy)
generate.post('/:taskId/save', async (c) => {
  try {
    const taskId = c.req.param('taskId');
    const body = await c.req.json<SaveRequestBody>();

    if (!body.name) {
      return c.json({ error: 'Name is required' }, 400);
    }

    const status = await meshyClient.getTaskStatus(taskId);

    if (status.status !== 'SUCCEEDED') {
      return c.json({ error: 'Task has not completed successfully' }, 400);
    }

    if (!status.model_urls?.glb) {
      return c.json({ error: 'No GLB model available' }, 400);
    }

    const modelData = await meshyClient.downloadModel(status.model_urls.glb);

    const slugifiedName = body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const shortTimestamp = Date.now().toString(36);
    const modelId = `generated_${slugifiedName}_${shortTimestamp}`;

    // Upload to cloud storage or fallback to local
    let modelUrl: string;

    if (storage.isStorageConfigured()) {
      console.log('[Generate] Uploading to cloud storage:', modelId);
      modelUrl = await storage.uploadModel(modelData, `${modelId}/model.glb`);
      console.log('[Generate] Model uploaded to:', modelUrl);
    } else {
      // Fallback to local storage for development
      console.warn('[Generate] Storage not configured, using local filesystem');
      const fs = await import('fs/promises');
      const path = await import('path');
      const { fileURLToPath } = await import('url');

      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);

      const modelsDir = path.resolve(__dirname, '../../../client/public/models/generated', modelId);
      await fs.mkdir(modelsDir, { recursive: true });

      const localPath = path.join(modelsDir, 'model.glb');
      await fs.writeFile(localPath, Buffer.from(modelData));

      modelUrl = `/models/generated/${modelId}/model.glb`;
      console.log('[Generate] Model saved locally to:', localPath);
    }

    const modelConfig = {
      id: modelId,
      name: body.name,
      path: modelUrl,
      paintMaterials: ['__all__'],
      wheelMaterials: [],
      make: 'AI Generated',
      isGenerated: true,
    };

    return c.json({
      success: true,
      modelId,
      modelConfig,
    });
  } catch (error) {
    console.error('[Generate] Save error:', error);
    return c.json({ error: 'Failed to save model' }, 500);
  }
});

export default generate;
