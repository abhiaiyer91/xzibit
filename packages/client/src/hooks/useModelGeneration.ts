import { useState, useCallback, useRef } from 'react';

interface GenerationStatus {
  taskId: string | null;
  status: 'idle' | 'generating' | 'succeeded' | 'failed';
  progress: number;
  modelUrl: string | null;
  error: string | null;
}

interface GeneratedModelConfig {
  id: string;
  name: string;
  path: string;
  paintMaterials: string[];
  wheelMaterials: string[];
  make: string;
  isGenerated: boolean;
}

export function useModelGeneration() {
  const [generationStatus, setGenerationStatus] = useState<GenerationStatus>({
    taskId: null,
    status: 'idle',
    progress: 0,
    modelUrl: null,
    error: null,
  });

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  const pollStatus = useCallback(async (taskId: string) => {
    try {
      const response = await fetch(`/api/generate/${taskId}`);
      const data = await response.json();

      if (data.error) {
        setGenerationStatus((prev) => ({
          ...prev,
          status: 'failed',
          error: data.error,
        }));
        stopPolling();
        return;
      }

      setGenerationStatus((prev) => ({
        ...prev,
        progress: data.progress,
        modelUrl: data.modelUrl,
      }));

      if (data.status === 'succeeded') {
        setGenerationStatus((prev) => ({
          ...prev,
          status: 'succeeded',
          modelUrl: data.modelUrl,
        }));
        stopPolling();
      } else if (data.status === 'failed') {
        setGenerationStatus((prev) => ({
          ...prev,
          status: 'failed',
          error: data.error || 'Generation failed',
        }));
        stopPolling();
      }
    } catch (error) {
      console.error('[Generation] Polling error:', error);
    }
  }, [stopPolling]);

  const startGeneration = useCallback(async (prompt: string) => {
    try {
      setGenerationStatus({
        taskId: null,
        status: 'generating',
        progress: 0,
        modelUrl: null,
        error: null,
      });

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (data.error) {
        setGenerationStatus((prev) => ({
          ...prev,
          status: 'failed',
          error: data.error,
        }));
        return;
      }

      setGenerationStatus((prev) => ({
        ...prev,
        taskId: data.taskId,
      }));

      // Start polling for status
      pollingRef.current = setInterval(() => {
        pollStatus(data.taskId);
      }, 3000);

      // Initial poll
      pollStatus(data.taskId);
    } catch (error) {
      console.error('[Generation] Start error:', error);
      setGenerationStatus((prev) => ({
        ...prev,
        status: 'failed',
        error: 'Failed to start generation',
      }));
    }
  }, [pollStatus]);

  const saveModel = useCallback(async (name: string): Promise<GeneratedModelConfig | null> => {
    if (!generationStatus.taskId) return null;

    try {
      const response = await fetch(`/api/generate/${generationStatus.taskId}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, make: 'AI Generated' }),
      });

      const data = await response.json();

      if (data.error) {
        console.error('[Generation] Save error:', data.error);
        return null;
      }

      return data.modelConfig;
    } catch (error) {
      console.error('[Generation] Save error:', error);
      return null;
    }
  }, [generationStatus.taskId]);

  const reset = useCallback(() => {
    stopPolling();
    setGenerationStatus({
      taskId: null,
      status: 'idle',
      progress: 0,
      modelUrl: null,
      error: null,
    });
  }, [stopPolling]);

  return {
    ...generationStatus,
    startGeneration,
    saveModel,
    reset,
    isGenerating: generationStatus.status === 'generating',
    isComplete: generationStatus.status === 'succeeded',
    hasFailed: generationStatus.status === 'failed',
  };
}
