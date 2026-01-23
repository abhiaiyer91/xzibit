import { useCarConfigStore } from '../../stores/carConfigStore';
import { AVAILABLE_MODELS } from '../../config/models';

export function ModelSelector() {
  const { selectedModelId, setSelectedModelId } = useCarConfigStore();

  return (
    <div className="absolute top-4 left-4 z-10">
      <div className="flex gap-2">
        {AVAILABLE_MODELS.map((model) => (
          <button
            key={model.id}
            onClick={() => setSelectedModelId(model.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedModelId === model.id
                ? 'bg-white text-black'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {model.name}
          </button>
        ))}
      </div>
    </div>
  );
}
