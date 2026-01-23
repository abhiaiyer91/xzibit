import { useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { useCarConfigStore } from '../../stores/carConfigStore';
import { CAR_DIRECTORY, getModelById, getMakeByModelId } from '../../config/models';

export function ModelSelector() {
  const { selectedModelId, setSelectedModelId, generatedModels } = useCarConfigStore();
  const [isOpen, setIsOpen] = useState(false);

  // Check if selected model is a generated one
  const generatedModel = generatedModels.find((m) => m.id === selectedModelId);
  const selectedModel = generatedModel || getModelById(selectedModelId);
  const selectedMake = generatedModel ? { name: 'AI Generated' } : getMakeByModelId(selectedModelId);

  // Preload model on hover for faster switching
  const handleMouseEnter = (modelPath: string) => {
    useGLTF.preload(modelPath);
  };

  return (
    <div className="absolute top-4 left-4 z-10 max-w-[calc(50vw-2rem)] sm:max-w-none">
      <div className="relative">
        {/* Trigger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 sm:gap-3 bg-black/50 backdrop-blur-xl border border-white/10 rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 min-h-[44px] hover:bg-black/60 transition-all"
        >
          <div className="text-left min-w-0">
            <div className="text-[10px] text-white/40 uppercase tracking-wider font-medium truncate">
              {selectedMake?.name}
            </div>
            <div className="text-xs sm:text-sm text-white font-medium truncate">
              {selectedModel?.year && `${selectedModel.year} `}
              {selectedModel?.name}
            </div>
          </div>
          <svg
            className={`w-4 h-4 text-white/40 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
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
            <div className="absolute top-full left-0 mt-2 min-w-[200px] sm:min-w-[240px] max-h-[60vh] sm:max-h-[400px] overflow-y-auto bg-black/80 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl">
              {/* AI Generated Models */}
              {generatedModels.length > 0 && (
                <div>
                  <div className="px-4 py-2 border-b border-white/5">
                    <span className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">
                      AI Generated
                    </span>
                  </div>
                  <div className="py-1">
                    {generatedModels.map((model) => (
                      <button
                        key={model.id}
                        onClick={() => {
                          setSelectedModelId(model.id);
                          setIsOpen(false);
                        }}
                        onMouseEnter={() => handleMouseEnter(model.path)}
                        className={`w-full text-left px-4 py-2.5 min-h-[44px] flex items-center justify-between hover:bg-white/5 transition-colors ${
                          selectedModelId === model.id ? 'bg-white/10' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2">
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
                              d="M13 10V3L4 14h7v7l9-11h-7z"
                            />
                          </svg>
                          <span className="text-sm text-white">{model.name}</span>
                        </div>
                        {selectedModelId === model.id && (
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
              )}

              {/* Static Car Directory */}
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
                        onMouseEnter={() => handleMouseEnter(model.path)}
                        className={`w-full text-left px-4 py-2.5 min-h-[44px] flex items-center justify-between hover:bg-white/5 transition-colors ${
                          selectedModelId === model.id ? 'bg-white/10' : ''
                        }`}
                      >
                        <div>
                          <span className="text-sm text-white">{model.name}</span>
                          {model.year && <span className="text-xs text-white/40 ml-2">{model.year}</span>}
                        </div>
                        {selectedModelId === model.id && (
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
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
