import { useState } from 'react';
import { useCarConfigStore } from '../../stores/carConfigStore';
import { AVAILABLE_ENVIRONMENTS, getEnvironmentById } from '../../config/environments';

export function EnvironmentSelector() {
  const { selectedEnvironmentId, setSelectedEnvironmentId } = useCarConfigStore();
  const [isOpen, setIsOpen] = useState(false);

  const selectedEnv = getEnvironmentById(selectedEnvironmentId);

  return (
    <div className="absolute top-4 right-4 z-10">
      <div className="relative">
        {/* Trigger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-3 bg-black/50 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 hover:bg-black/60 transition-all"
        >
          <div className="text-left">
            <div className="text-[10px] text-white/40 uppercase tracking-wider font-medium">
              Environment
            </div>
            <div className="text-sm text-white font-medium">{selectedEnv?.name}</div>
          </div>
          <svg
            className={`w-4 h-4 text-white/40 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Dropdown */}
        {isOpen && (
          <>
            {/* Backdrop */}
            <div className="fixed inset-0" onClick={() => setIsOpen(false)} />

            {/* Menu */}
            <div className="absolute top-full right-0 mt-2 min-w-[180px] bg-black/80 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-2xl">
              <div className="py-1">
                {AVAILABLE_ENVIRONMENTS.map((env) => (
                  <button
                    key={env.id}
                    onClick={() => {
                      setSelectedEnvironmentId(env.id);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 flex items-center justify-between hover:bg-white/5 transition-colors ${
                      selectedEnvironmentId === env.id ? 'bg-white/10' : ''
                    }`}
                  >
                    <span className="text-sm text-white">{env.name}</span>
                    {selectedEnvironmentId === env.id && (
                      <svg
                        className="w-4 h-4 text-emerald-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
