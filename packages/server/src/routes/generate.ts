import { Hono } from 'hono';
import { Agent } from '@mastra/core/agent';
import { meshyClient } from '../services/meshyClient';
import * as fs from 'fs/promises';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface GenerateRequestBody {
  prompt: string;
  name?: string;
}

interface SaveRequestBody {
  name: string;
  make?: string;
}

// Prompt enhancement agent
const promptEnhancer = new Agent({
  id: 'prompt-enhancer',
  name: 'prompt-enhancer',
  instructions: `You are an expert at writing prompts for AI 3D model generation.

Your task is to take a user's description of a vehicle and enhance it into a detailed, optimized prompt for text-to-3D generation.

Guidelines:
- Keep the prompt under 500 characters
- Include specific details about shape, style, and features
- Mention the type of vehicle clearly (car, truck, motorcycle, tank, spaceship, etc.)
- Add descriptive adjectives for better 3D results
- Focus on visual and structural elements
- Avoid abstract concepts, focus on concrete visual details

Also suggest a short, catchy name for the model (2-4 words).

Respond ONLY in this JSON format, no other text:
{"enhancedPrompt": "your enhanced prompt here", "suggestedName": "Model Name"}`,
  model: 'anthropic/claude-haiku-4-5',
});

async function enhancePrompt(userPrompt: string): Promise<{ enhancedPrompt: string; suggestedName: string }> {
  try {
    console.log('[Generate] Enhancing prompt:', userPrompt.slice(0, 50) + '...');

    const response = await promptEnhancer.generate([
      { role: 'user', content: userPrompt },
    ]);

    const result = JSON.parse(response.text || '{}');
    console.log('[Generate] Enhanced to:', result.enhancedPrompt?.slice(0, 50) + '...');

    return {
      enhancedPrompt: result.enhancedPrompt || userPrompt,
      suggestedName: result.suggestedName || 'Custom Model',
    };
  } catch (error) {
    console.error('[Generate] Prompt enhancement failed:', error);
    return {
      enhancedPrompt: userPrompt,
      suggestedName: 'Custom Model',
    };
  }
}

const generate = new Hono();

// Create a new generation task (with AI-enhanced prompt)
generate.post('/', async (c) => {
  try {
    const body = await c.req.json<GenerateRequestBody>();

    if (!body.prompt || typeof body.prompt !== 'string') {
      return c.json({ error: 'Prompt is required' }, 400);
    }

    if (body.prompt.length > 600) {
      return c.json({ error: 'Prompt must be 600 characters or less' }, 400);
    }

    console.log('[Generate] Starting generation for:', body.prompt.slice(0, 50) + '...');

    // Step 1: Enhance the prompt with AI
    const { enhancedPrompt, suggestedName } = await enhancePrompt(body.prompt);

    // Step 2: Create preview task with enhanced prompt
    const taskId = await meshyClient.createPreviewTask({
      prompt: enhancedPrompt,
    });

    return c.json({
      taskId,
      status: 'started',
      suggestedName,
      enhancedPrompt,
      message: 'Generation started. Poll /api/generate/:taskId for status.',
    });
  } catch (error) {
    console.error('[Generate] Error:', error);
    return c.json({ error: 'Failed to start generation' }, 500);
  }
});

// Get task status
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

// Start refine task after preview completes
generate.post('/:previewTaskId/refine', async (c) => {
  try {
    const previewTaskId = c.req.param('previewTaskId');

    // Check that preview task is complete
    const previewStatus = await meshyClient.getTaskStatus(previewTaskId);

    if (previewStatus.status !== 'SUCCEEDED') {
      return c.json({ error: 'Preview task has not completed successfully' }, 400);
    }

    console.log('[Generate] Starting refine for preview:', previewTaskId);

    const refineTaskId = await meshyClient.createRefineTask({
      previewTaskId,
      enablePbr: true, // Enable PBR for proper materials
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

// Save completed model to filesystem
generate.post('/:taskId/save', async (c) => {
  try {
    const taskId = c.req.param('taskId');
    const body = await c.req.json<SaveRequestBody>();

    if (!body.name) {
      return c.json({ error: 'Name is required' }, 400);
    }

    // Get task status to ensure it's complete
    const status = await meshyClient.getTaskStatus(taskId);

    if (status.status !== 'SUCCEEDED') {
      return c.json({ error: 'Task has not completed successfully' }, 400);
    }

    if (!status.model_urls?.glb) {
      return c.json({ error: 'No GLB model available' }, 400);
    }

    // Download the model
    const modelData = await meshyClient.downloadModel(status.model_urls.glb);

    // Generate model ID with consistent prefix for grouping
    const slugifiedName = body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const shortTimestamp = Date.now().toString(36); // Base36 for shorter ID
    const modelId = `generated_${slugifiedName}_${shortTimestamp}`;

    // Save to client's public models directory (in generated/ subfolder)
    const modelsDir = path.resolve(__dirname, '../../../client/public/models/generated', modelId);
    await fs.mkdir(modelsDir, { recursive: true });

    const modelPath = path.join(modelsDir, 'model.glb');
    await fs.writeFile(modelPath, Buffer.from(modelData));

    console.log('[Generate] Model saved to:', modelPath);

    // Return model config for client
    const modelConfig = {
      id: modelId,
      name: body.name,
      path: `/models/generated/${modelId}/model.glb`,
      paintMaterials: ['__all__'], // Apply to all meshes since Meshy models have no named materials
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
