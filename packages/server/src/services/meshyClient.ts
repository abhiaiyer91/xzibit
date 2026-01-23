const MESHY_API_BASE = 'https://api.meshy.ai/openapi/v2';

interface MeshyTaskResponse {
  id: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'SUCCEEDED' | 'FAILED' | 'EXPIRED';
  progress: number;
  model_urls?: {
    glb?: string;
    fbx?: string;
    obj?: string;
    usdz?: string;
  };
  thumbnail_url?: string;
  task_error?: {
    message: string;
  };
}

interface CreatePreviewTaskParams {
  prompt: string;
  artStyle?: string;
  targetPolycount?: number;
}

interface CreateRefineTaskParams {
  previewTaskId: string;
  enablePbr?: boolean;
}

function getApiKey(): string {
  const key = process.env.MESHY_API_KEY;
  if (!key) {
    throw new Error('MESHY_API_KEY environment variable is not set');
  }
  return key;
}

async function meshyFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${MESHY_API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Authorization': `Bearer ${getApiKey()}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Meshy API error (${response.status}): ${error}`);
  }

  return response.json() as Promise<T>;
}

export async function createPreviewTask(params: CreatePreviewTaskParams): Promise<string> {
  const body = {
    mode: 'preview',
    prompt: params.prompt.slice(0, 600),
    ai_model: 'meshy-6',
    topology: 'triangle',
    target_polycount: params.targetPolycount || 30000,
  };

  console.log('[Meshy] Creating preview task:', params.prompt.slice(0, 50) + '...');

  const response = await meshyFetch<{ result: string }>('/text-to-3d', {
    method: 'POST',
    body: JSON.stringify(body),
  });

  console.log('[Meshy] Preview task created:', response.result);
  return response.result;
}

export async function createRefineTask(params: CreateRefineTaskParams): Promise<string> {
  const body = {
    mode: 'refine',
    preview_task_id: params.previewTaskId,
    enable_pbr: params.enablePbr ?? true,
  };

  console.log('[Meshy] Creating refine task for:', params.previewTaskId);

  const response = await meshyFetch<{ result: string }>('/text-to-3d', {
    method: 'POST',
    body: JSON.stringify(body),
  });

  console.log('[Meshy] Refine task created:', response.result);
  return response.result;
}

export async function getTaskStatus(taskId: string): Promise<MeshyTaskResponse> {
  return meshyFetch<MeshyTaskResponse>(`/text-to-3d/${taskId}`);
}

export async function pollUntilComplete(
  taskId: string,
  onProgress?: (progress: number) => void,
  maxAttempts = 120,
  intervalMs = 3000
): Promise<MeshyTaskResponse> {
  let attempts = 0;

  while (attempts < maxAttempts) {
    const status = await getTaskStatus(taskId);

    if (onProgress) {
      onProgress(status.progress);
    }

    console.log(`[Meshy] Task ${taskId}: ${status.status} (${status.progress}%)`);

    if (status.status === 'SUCCEEDED') {
      return status;
    }

    if (status.status === 'FAILED' || status.status === 'EXPIRED') {
      throw new Error(`Task failed: ${status.task_error?.message || 'Unknown error'}`);
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
    attempts++;
  }

  throw new Error('Task timed out');
}

export async function downloadModel(url: string): Promise<ArrayBuffer> {
  console.log('[Meshy] Downloading model from:', url.slice(0, 50) + '...');

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download model: ${response.status}`);
  }

  return response.arrayBuffer();
}

export const meshyClient = {
  createPreviewTask,
  createRefineTask,
  getTaskStatus,
  pollUntilComplete,
  downloadModel,
};
