import { useState } from 'react';
import { useCarConfigStore } from '../../stores/carConfigStore';
import { CAR_DIRECTORY, getModelById, getMakeByModelId } from '../../config/models';

export function ModelSelector() {
  const { selectedModelId, setSelectedModelId } = useCarConfigStore();
  const [isOpen, setIsOpen] = useState(false);

  const selectedModel = getModelById(selectedModelId);
  const selectedMake = getMakeByModelId(selectedModelId);

  return (
    <div className="absolute top-4 left-4 z-10">
      <div className="relative">
        {/* Trigger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-3 bg-black/50 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 hover:bg-black/60 transition-all"
        >
          <div className="text-left">
            <div className="text-[10px] text-white/40 uppercase tracking-wider font-medium">
              {selectedMake?.name}
            </div>
            <div className="text-sm text-white font-medium">
              {selectedModel?.year && `${selectedModel.year} `}
              {selectedModel?.name}
            </div>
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
            <div className="absolute top-full left-0 mt-2 min-w-[240px] bg-black/80 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-2xl">
              {CAR_DIRECTORY.map((make) => (
                <div key={make.id}>
                  {/* Make Header */}
                  <div className="px-4 py-2 border-b border-white/5">
                    <span className="text-[10px] text-white/40 uppercase tracking-wider font-semibold">
                      {make.name}
                    </span>
                  </div>

                  {/* Models */}
                  <div className="py-1">
                    {make.models.map((model) => (
                      <button
                        key={model.id}
                        onClick={() => {
                          setSelectedModelId(model.id);
                          setIsOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 flex items-center justify-between hover:bg-white/5 transition-colors ${
                          selectedModelId === model.id ? 'bg-white/10' : ''
                        }`}
                      >
                        <div>
                          <span className="text-sm text-white">{model.name}</span>
                          {model.year && (
                            <span className="text-xs text-white/40 ml-2">{model.year}</span>
                          )}
                        </div>
                        {selectedModelId === model.id && (
                          <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
