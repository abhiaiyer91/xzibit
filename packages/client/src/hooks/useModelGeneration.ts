import { useState, useCallback, useRef } from 'react';

type GenerationStage = 'idle' | 'enhancing' | 'generating' | 'segmenting' | 'complete' | 'failed';

interface GenerationStatus {
  runId: string | null;
  stage: GenerationStage;
  progress: number;
  modelUrl: string | null;
  error: string | null;
  suggestedName: string | null;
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

const STAGE_LABELS: Record<GenerationStage, string> = {
  idle: '',
  enhancing: 'AI enhancing your prompt...',
  generating: 'Creating 3D model...',
  segmenting: 'Segmenting into parts...',
  complete: 'Complete!',
  failed: 'Failed',
};

export function useModelGeneration() {
  const [generationStatus, setGenerationStatus] = useState<GenerationStatus>({
    runId: null,
    stage: 'idle',
    progress: 0,
    modelUrl: null,
    error: null,
    suggestedName: null,
  });

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  const pollWorkflowStatus = useCallback(async (runId: string) => {
    try {
      const response = await fetch(`/api/generate/workflow/${runId}`);
      const data = await response.json();

      if (data.error && !data.status) {
        setGenerationStatus((prev) => ({
          ...prev,
          stage: 'failed',
          error: data.error,
        }));
        stopPolling();
        return;
      }

      setGenerationStatus((prev) => ({
        ...prev,
        stage: data.stage as GenerationStage,
        progress: data.progress,
        suggestedName: data.result?.suggestedName || prev.suggestedName,
      }));

      if (data.status === 'succeeded') {
        // Use proxy URL to avoid CORS issues with Tripo CDN
        const proxyUrl = `/api/generate/workflow/${runId}/preview`;
        setGenerationStatus((prev) => ({
          ...prev,
          stage: 'complete',
          progress: 100,
          modelUrl: proxyUrl,
          suggestedName: data.result?.suggestedName || null,
        }));
        stopPolling();
      } else if (data.status === 'failed') {
        setGenerationStatus((prev) => ({
          ...prev,
          stage: 'failed',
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
        runId: null,
        stage: 'enhancing',
        progress: 0,
        modelUrl: null,
        error: null,
        suggestedName: null,
      });

      // Use the workflow endpoint
      const response = await fetch('/api/generate/workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (data.error) {
        setGenerationStatus((prev) => ({
          ...prev,
          stage: 'failed',
          error: data.error,
        }));
        return;
      }

      setGenerationStatus((prev) => ({
        ...prev,
        runId: data.runId,
      }));

      // Start polling for workflow status
      pollingRef.current = setInterval(() => {
        pollWorkflowStatus(data.runId);
      }, 2000);

      // Initial poll
      pollWorkflowStatus(data.runId);
    } catch (error) {
      console.error('[Generation] Start error:', error);
      setGenerationStatus((prev) => ({
        ...prev,
        stage: 'failed',
        error: 'Failed to start generation',
      }));
    }
  }, [pollWorkflowStatus]);

  const saveModel = useCallback(async (name: string): Promise<GeneratedModelConfig | null> => {
    if (!generationStatus.runId) return null;

    try {
      const response = await fetch(`/api/generate/workflow/${generationStatus.runId}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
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
  }, [generationStatus.runId]);

  const reset = useCallback(() => {
    stopPolling();
    setGenerationStatus({
      runId: null,
      stage: 'idle',
      progress: 0,
      modelUrl: null,
      error: null,
      suggestedName: null,
    });
  }, [stopPolling]);

  const stageLabel = STAGE_LABELS[generationStatus.stage] || '';

  return {
    ...generationStatus,
    status: generationStatus.stage, // backward compat
    taskId: generationStatus.runId,
    startGeneration,
    saveModel,
    reset,
    stageLabel,
    isGenerating: ['enhancing', 'generating', 'segmenting'].includes(generationStatus.stage),
    isComplete: generationStatus.stage === 'complete',
    hasFailed: generationStatus.stage === 'failed',
  };
}
