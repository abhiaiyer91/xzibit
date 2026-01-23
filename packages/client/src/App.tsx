import { useState } from 'react';
import {
  GarageViewer,
  GarageScene,
  CarModel,
  ModelSelector,
  EnvironmentSelector,
} from './components/GarageViewer';
import { ChatPanel } from './components/ChatPanel';
import { GenerateModelPanel } from './components/GenerateModel';
import { MobileChatToggle } from './components/MobileChatToggle';
import { useCarConfigStore } from './stores/carConfigStore';

function App() {
  const { selectedModelId } = useCarConfigStore();
  const [showGeneratePanel, setShowGeneratePanel] = useState(false);

  return (
    <div className="flex h-screen bg-garage-bg overflow-hidden">
      <div className="flex-1 relative min-w-0">
        <GarageViewer>
          <GarageScene />
          <CarModel key={selectedModelId} />
        </GarageViewer>
        <ModelSelector />
        <EnvironmentSelector />

        {/* Generate Model Button - responsive */}
        <button
          onClick={() => setShowGeneratePanel(true)}
          className="absolute bottom-4 left-4 flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-medium px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl transition-colors shadow-lg text-sm sm:text-base min-h-[44px]"
        >
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          <span className="hidden sm:inline">Generate Model</span>
          <span className="sm:hidden">Generate</span>
        </button>
      </div>

      <ChatPanel />
      <MobileChatToggle />

      {/* Generate Model Panel */}
      {showGeneratePanel && <GenerateModelPanel onClose={() => setShowGeneratePanel(false)} />}
    </div>
  );
}

export default App;
