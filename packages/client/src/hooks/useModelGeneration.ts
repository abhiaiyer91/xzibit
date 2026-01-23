import { useState, useCallback, useRef } from 'react';

type GenerationStage = 'idle' | 'preview' | 'refining' | 'succeeded' | 'failed';

interface GenerationStatus {
  previewTaskId: string | null;
  refineTaskId: string | null;
  stage: GenerationStage;
  progress: number;
  modelUrl: string | null;
  error: string | null;
  suggestedName: string | null;
  enhancedPrompt: string | null;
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
    previewTaskId: null,
    refineTaskId: null,
    stage: 'idle',
    progress: 0,
    modelUrl: null,
    error: null,
    suggestedName: null,
    enhancedPrompt: null,
  });

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  const startRefine = useCallback(async (previewTaskId: string) => {
    try {
      console.log('[Generation] Starting refine for:', previewTaskId);

      const response = await fetch(`/api/generate/${previewTaskId}/refine`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();

      if (data.error) {
        setGenerationStatus((prev) => ({
          ...prev,
          stage: 'failed',
          error: data.error,
        }));
        return null;
      }

      setGenerationStatus((prev) => ({
        ...prev,
        refineTaskId: data.refineTaskId,
        stage: 'refining',
        progress: 0,
      }));

      return data.refineTaskId;
    } catch (error) {
      console.error('[Generation] Refine start error:', error);
      setGenerationStatus((prev) => ({
        ...prev,
        stage: 'failed',
        error: 'Failed to start refine',
      }));
      return null;
    }
  }, []);

  const pollRefineStatus = useCallback(async (refineTaskId: string) => {
    try {
      const response = await fetch(`/api/generate/${refineTaskId}`);
      const data = await response.json();

      if (data.error) {
        setGenerationStatus((prev) => ({
          ...prev,
          stage: 'failed',
          error: data.error,
        }));
        stopPolling();
        return;
      }

      // Progress for refine stage (50-100%)
      const adjustedProgress = 50 + Math.floor(data.progress / 2);
      setGenerationStatus((prev) => ({
        ...prev,
        progress: adjustedProgress,
        modelUrl: data.modelUrl,
      }));

      if (data.status === 'succeeded') {
        setGenerationStatus((prev) => ({
          ...prev,
          stage: 'succeeded',
          progress: 100,
          modelUrl: data.modelUrl,
        }));
        stopPolling();
      } else if (data.status === 'failed') {
        setGenerationStatus((prev) => ({
          ...prev,
          stage: 'failed',
          error: data.error || 'Refine failed',
        }));
        stopPolling();
      }
    } catch (error) {
      console.error('[Generation] Refine polling error:', error);
    }
  }, [stopPolling]);

  const pollPreviewStatus = useCallback(async (previewTaskId: string) => {
    try {
      const response = await fetch(`/api/generate/${previewTaskId}`);
      const data = await response.json();

      if (data.error) {
        setGenerationStatus((prev) => ({
          ...prev,
          stage: 'failed',
          error: data.error,
        }));
        stopPolling();
        return;
      }

      // Progress for preview stage (0-50%)
      const adjustedProgress = Math.floor(data.progress / 2);
      setGenerationStatus((prev) => ({
        ...prev,
        progress: adjustedProgress,
      }));

      if (data.status === 'succeeded') {
        // Preview complete, start refine
        stopPolling();

        const refineTaskId = await startRefine(previewTaskId);
        if (refineTaskId) {
          // Start polling refine status
          pollingRef.current = setInterval(() => {
            pollRefineStatus(refineTaskId);
          }, 3000);
          pollRefineStatus(refineTaskId);
        }
      } else if (data.status === 'failed') {
        setGenerationStatus((prev) => ({
          ...prev,
          stage: 'failed',
          error: data.error || 'Preview generation failed',
        }));
        stopPolling();
      }
    } catch (error) {
      console.error('[Generation] Preview polling error:', error);
    }
  }, [stopPolling, startRefine, pollRefineStatus]);

  const startGeneration = useCallback(async (prompt: string) => {
    try {
      setGenerationStatus({
        previewTaskId: null,
        refineTaskId: null,
        stage: 'preview',
        progress: 0,
        modelUrl: null,
        error: null,
        suggestedName: null,
        enhancedPrompt: null,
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
          stage: 'failed',
          error: data.error,
        }));
        return;
      }

      setGenerationStatus((prev) => ({
        ...prev,
        previewTaskId: data.taskId,
        suggestedName: data.suggestedName || null,
        enhancedPrompt: data.enhancedPrompt || null,
      }));

      // Start polling for preview status
      pollingRef.current = setInterval(() => {
        pollPreviewStatus(data.taskId);
      }, 3000);

      // Initial poll
      pollPreviewStatus(data.taskId);
    } catch (error) {
      console.error('[Generation] Start error:', error);
      setGenerationStatus((prev) => ({
        ...prev,
        stage: 'failed',
        error: 'Failed to start generation',
      }));
    }
  }, [pollPreviewStatus]);

  const saveModel = useCallback(async (name: string): Promise<GeneratedModelConfig | null> => {
    // Use refine task ID if available, otherwise preview
    const taskId = generationStatus.refineTaskId || generationStatus.previewTaskId;
    if (!taskId) return null;

    try {
      const response = await fetch(`/api/generate/${taskId}/save`, {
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
  }, [generationStatus.refineTaskId, generationStatus.previewTaskId]);

  const reset = useCallback(() => {
    stopPolling();
    setGenerationStatus({
      previewTaskId: null,
      refineTaskId: null,
      stage: 'idle',
      progress: 0,
      modelUrl: null,
      error: null,
      suggestedName: null,
      enhancedPrompt: null,
    });
  }, [stopPolling]);

  // Compute stage label for UI
  const stageLabel = generationStatus.stage === 'preview'
    ? 'Creating shape...'
    : generationStatus.stage === 'refining'
    ? 'Adding textures & materials...'
    : '';

  return {
    ...generationStatus,
    status: generationStatus.stage, // backward compat
    taskId: generationStatus.refineTaskId || generationStatus.previewTaskId,
    startGeneration,
    saveModel,
    reset,
    stageLabel,
    isGenerating: generationStatus.stage === 'preview' || generationStatus.stage === 'refining',
    isComplete: generationStatus.stage === 'succeeded',
    hasFailed: generationStatus.stage === 'failed',
  };
}
