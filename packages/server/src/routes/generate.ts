import { Hono } from 'hono';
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

const generate = new Hono();

// Create a new generation task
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
