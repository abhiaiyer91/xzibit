import { useState, useEffect } from 'react';
import { useModelGeneration } from '../../hooks/useModelGeneration';
import { useCarConfigStore } from '../../stores/carConfigStore';

interface GenerateModelPanelProps {
  onClose: () => void;
}

export function GenerateModelPanel({ onClose }: GenerateModelPanelProps) {
  const [prompt, setPrompt] = useState('');
  const [modelName, setModelName] = useState('');
  const { startGeneration, saveModel, reset, progress, status, error, isGenerating, isComplete, stageLabel, suggestedName, enhancedPrompt } =
    useModelGeneration();
  const { setSelectedModelId, addGeneratedModel } = useCarConfigStore();

  // Auto-fill model name with AI-suggested name when generation completes
  useEffect(() => {
    if (isComplete && suggestedName && !modelName) {
      setModelName(suggestedName);
    }
  }, [isComplete, suggestedName, modelName]);

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    startGeneration(prompt);
  };

  const handleSave = async () => {
    const name = modelName.trim() || 'Generated Model';
    const config = await saveModel(name);
    if (config) {
      // Add to store's generated models list
      addGeneratedModel({
        id: config.id,
        name: config.name,
        path: config.path,
        paintMaterials: config.paintMaterials || ['__all__'],
        wheelMaterials: config.wheelMaterials || [],
        isGenerated: true,
      });
      // Select the new model
      setSelectedModelId(config.id);
      onClose();
    }
  };

  const handleReset = () => {
    reset();
    setPrompt('');
    setModelName('');
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-garage-card border border-white/10 rounded-2xl p-6 w-full max-w-lg mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">Generate 3D Model</h2>
          <button
            onClick={onClose}
            className="text-white/40 hover:text-white/60 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Idle State - Input Form */}
        {status === 'idle' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-white/60 mb-2">
                Describe your vehicle
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A futuristic cyberpunk sports car with neon accents and aerodynamic design..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-white/20 resize-none"
                rows={4}
                maxLength={600}
              />
              <div className="text-right text-xs text-white/40 mt-1">
                {prompt.length}/600
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!prompt.trim()}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-white/10 disabled:text-white/30 text-white font-medium py-3 rounded-xl transition-colors"
            >
              Generate Model
            </button>

            <p className="text-xs text-white/40 text-center">
              AI will enhance your prompt. Generation takes 3-5 minutes.
            </p>
          </div>
        )}

        {/* Generating State */}
        {isGenerating && (
          <div className="space-y-4">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 mb-4">
                <svg className="w-8 h-8 text-emerald-400 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
              <h3 className="text-white font-medium mb-2">Generating your model...</h3>
              {enhancedPrompt ? (
                <p className="text-white/60 text-sm mb-2">
                  <span className="text-white/40">AI enhanced: </span>
                  {enhancedPrompt.slice(0, 80)}...
                </p>
              ) : (
                <p className="text-white/60 text-sm mb-2">
                  {prompt.slice(0, 50)}...
                </p>
              )}
              {stageLabel && (
                <p className="text-emerald-400 text-sm font-medium mb-2">
                  {stageLabel}
                </p>
              )}
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-white/10 rounded-full h-2">
              <div
                className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="text-center text-sm text-white/60">
              {progress}% complete
            </div>
          </div>
        )}

        {/* Complete State */}
        {isComplete && (
          <div className="space-y-4">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 mb-4">
                <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-white font-medium mb-2">Model Generated!</h3>
              <p className="text-white/60 text-sm">
                Give your creation a name to add it to your garage.
              </p>
            </div>

            <div>
              <label className="block text-sm text-white/60 mb-2">
                Model Name
              </label>
              <input
                type="text"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                placeholder="My Custom Car"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-white/20"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white font-medium py-3 rounded-xl transition-colors"
              >
                Generate Another
              </button>
              <button
                onClick={handleSave}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-3 rounded-xl transition-colors"
              >
                Add to Garage
              </button>
            </div>
          </div>
        )}

        {/* Error State */}
        {status === 'failed' && (
          <div className="space-y-4">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/20 mb-4">
                <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h3 className="text-white font-medium mb-2">Generation Failed</h3>
              <p className="text-white/60 text-sm">
                {error || 'Something went wrong. Please try again.'}
              </p>
            </div>

            <button
              onClick={handleReset}
              className="w-full bg-white/10 hover:bg-white/20 text-white font-medium py-3 rounded-xl transition-colors"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
