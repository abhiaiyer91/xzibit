import { Html, useProgress } from '@react-three/drei';
import { useCarConfigStore } from '../../stores/carConfigStore';
import { getModelById } from '../../config/models';

export function LoadingFallback() {
  const { progress } = useProgress();
  const { selectedModelId, generatedModels } = useCarConfigStore();

  // Get model name for display
  const generatedModel = generatedModels.find((m) => m.id === selectedModelId);
  const modelConfig = generatedModel || getModelById(selectedModelId);
  const modelName = modelConfig?.name || 'Model';

  return (
    <Html center>
      <div className="text-garage-text text-center min-w-[200px]">
        <div className="text-lg font-medium mb-3">Loading {modelName}...</div>

        {/* Progress bar */}
        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-2">
          <div
            className="h-full bg-emerald-500 transition-all duration-300 ease-out"
            style={{ width: `${Math.round(progress)}%` }}
          />
        </div>

        <div className="text-garage-muted text-sm">{Math.round(progress)}% loaded</div>
      </div>
    </Html>
  );
}
