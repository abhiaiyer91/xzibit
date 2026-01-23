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
import { useCarConfigStore } from './stores/carConfigStore';

function App() {
  const { selectedModelId } = useCarConfigStore();
  const [showGeneratePanel, setShowGeneratePanel] = useState(false);

  return (
    <div className="flex h-screen bg-garage-bg">
      <div className="flex-1 relative">
        <GarageViewer>
          <GarageScene />
          <CarModel key={selectedModelId} />
        </GarageViewer>
        <ModelSelector />
        <EnvironmentSelector />

        {/* Generate Model Button */}
        <button
          onClick={() => setShowGeneratePanel(true)}
          className="absolute bottom-4 left-4 flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-medium px-4 py-2.5 rounded-xl transition-colors shadow-lg"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Generate Model
        </button>
      </div>
      <ChatPanel />

      {/* Generate Model Panel */}
      {showGeneratePanel && (
        <GenerateModelPanel onClose={() => setShowGeneratePanel(false)} />
      )}
    </div>
  );
}

export default App;
