import { useCarConfigStore } from '../../stores/carConfigStore';
import { AVAILABLE_ENVIRONMENTS } from '../../config/environments';

export function EnvironmentSelector() {
  const { selectedEnvironmentId, setSelectedEnvironmentId } = useCarConfigStore();

  return (
    <div className="absolute top-4 right-4 z-10">
      <div className="flex gap-2">
        {AVAILABLE_ENVIRONMENTS.map((env) => (
          <button
            key={env.id}
            onClick={() => setSelectedEnvironmentId(env.id)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedEnvironmentId === env.id
                ? 'bg-white text-black'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            {env.name}
          </button>
        ))}
      </div>
    </div>
  );
}
