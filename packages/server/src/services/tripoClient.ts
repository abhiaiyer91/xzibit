const TRIPO_API_BASE = 'https://api.tripo3d.ai/v2/openapi';

interface TripoTaskResponse {
  code: number;
  data: {
    task_id: string;
    type: string;
    status: 'queued' | 'running' | 'success' | 'failed' | 'cancelled' | 'unknown';
    input: Record<string, unknown>;
    output?: {
      model?: string; // GLB URL
      rendered_image?: string;
      pbr_model?: string;
      base_model?: string;
    };
    progress: number;
    create_time: number;
  };
}

interface TripoBalanceResponse {
  code: number;
  data: {
    balance: number;
    frozen: number;
  };
}

interface CreateTextToModelParams {
  prompt: string;
  negativePrompt?: string;
  modelVersion?: 'v2.0-20240919' | 'v2.5-20250123' | 'default';
}

interface CreateSegmentationParams {
  originalModelTaskId: string;
}

function getApiKey(): string {
  const key = process.env.TRIPO_API_KEY;
  if (!key) {
    throw new Error('TRIPO_API_KEY environment variable is not set');
  }
  return key;
}

// Transient errors that should be retried
const RETRYABLE_STATUS_CODES = [502, 503, 504, 429];

async function tripoFetch<T>(endpoint: string, options: RequestInit = {}, retries = 3): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(`${TRIPO_API_BASE}${endpoint}`, {
        ...options,
        headers: {
          'Authorization': `Bearer ${getApiKey()}`,
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        const error = await response.text();

        // Retry on transient errors
        if (RETRYABLE_STATUS_CODES.includes(response.status) && attempt < retries) {
          const backoff = Math.min(1000 * Math.pow(2, attempt), 10000); // 1s, 2s, 4s... max 10s
          console.log(`[Tripo] Got ${response.status}, retrying in ${backoff}ms (attempt ${attempt + 1}/${retries})...`);
          await new Promise((resolve) => setTimeout(resolve, backoff));
          continue;
        }

        throw new Error(`Tripo API error (${response.status}): ${error}`);
      }

      const result = await response.json() as T;
      return result;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Retry on network errors
      if (attempt < retries && (lastError.message.includes('fetch') || lastError.message.includes('network'))) {
        const backoff = Math.min(1000 * Math.pow(2, attempt), 10000);
        console.log(`[Tripo] Network error, retrying in ${backoff}ms (attempt ${attempt + 1}/${retries})...`);
        await new Promise((resolve) => setTimeout(resolve, backoff));
        continue;
      }

      throw lastError;
    }
  }

  throw lastError || new Error('Tripo fetch failed after retries');
}

export async function createTextToModelTask(params: CreateTextToModelParams): Promise<string> {
  const body: Record<string, unknown> = {
    type: 'text_to_model',
    prompt: params.prompt,
  };

  if (params.negativePrompt) {
    body.negative_prompt = params.negativePrompt;
  }

  if (params.modelVersion) {
    body.model_version = params.modelVersion;
  }

  console.log('[Tripo] Creating text-to-model task:', params.prompt.slice(0, 50) + '...');

  const response = await tripoFetch<{ code: number; data: { task_id: string } }>('/task', {
    method: 'POST',
    body: JSON.stringify(body),
  });

  if (response.code !== 0) {
    throw new Error(`Tripo API returned error code: ${response.code}`);
  }

  console.log('[Tripo] Task created:', response.data.task_id);
  return response.data.task_id;
}

export async function createSegmentationTask(params: CreateSegmentationParams): Promise<string> {
  const body = {
    type: 'mesh_segmentation',
    original_model_task_id: params.originalModelTaskId,
  };

  console.log('[Tripo] Creating mesh_segmentation task for:', params.originalModelTaskId);

  const response = await tripoFetch<{ code: number; data: { task_id: string } }>('/task', {
    method: 'POST',
    body: JSON.stringify(body),
  });

  if (response.code !== 0) {
    throw new Error(`Tripo API returned error code: ${response.code}`);
  }

  console.log('[Tripo] Segmentation task created:', response.data.task_id);
  return response.data.task_id;
}

export async function getTaskStatus(taskId: string): Promise<TripoTaskResponse['data']> {
  const response = await tripoFetch<TripoTaskResponse>(`/task/${taskId}`);

  if (response.code !== 0) {
    throw new Error(`Tripo API returned error code: ${response.code}`);
  }

  return response.data;
}

export async function pollUntilComplete(
  taskId: string,
  onProgress?: (progress: number) => void,
  maxAttempts = 120,
  intervalMs = 3000 // Increased from 2s to 3s
): Promise<TripoTaskResponse['data']> {
  let attempts = 0;
  let consecutiveErrors = 0;
  const maxConsecutiveErrors = 5;

  while (attempts < maxAttempts) {
    try {
      const status = await getTaskStatus(taskId);
      consecutiveErrors = 0; // Reset on success

      if (onProgress) {
        onProgress(status.progress);
      }

      console.log(`[Tripo] Task ${taskId}: ${status.status} (${status.progress}%)`);

      if (status.status === 'success') {
        return status;
      }

      if (status.status === 'failed' || status.status === 'cancelled') {
        throw new Error(`Task ${status.status}`);
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);

      // Don't count terminal task failures as consecutive errors
      if (errorMsg.includes('Task failed') || errorMsg.includes('Task cancelled')) {
        throw error;
      }

      consecutiveErrors++;
      console.warn(`[Tripo] Poll error (${consecutiveErrors}/${maxConsecutiveErrors}):`, errorMsg);

      if (consecutiveErrors >= maxConsecutiveErrors) {
        throw new Error(`Too many consecutive poll errors: ${errorMsg}`);
      }

      // Wait longer after errors
      await new Promise((resolve) => setTimeout(resolve, intervalMs * 2));
      attempts++;
      continue;
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
    attempts++;
  }

  throw new Error('Task timed out');
}

export async function downloadModel(url: string): Promise<ArrayBuffer> {
  console.log('[Tripo] Downloading model from:', url.slice(0, 50) + '...');

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download model: ${response.status}`);
  }

  return response.arrayBuffer();
}

export async function getBalance(): Promise<{ balance: number; frozen: number }> {
  const response = await tripoFetch<TripoBalanceResponse>('/user/balance');

  if (response.code !== 0) {
    throw new Error(`Tripo API returned error code: ${response.code}`);
  }

  return response.data;
}

export const tripoClient = {
  createTextToModelTask,
  createSegmentationTask,
  getTaskStatus,
  pollUntilComplete,
  downloadModel,
  getBalance,
};
