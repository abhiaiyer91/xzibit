import {
  GarageViewer,
  GarageScene,
  CarModel,
  ModelSelector,
  EnvironmentSelector,
} from './components/GarageViewer';
import { ChatPanel } from './components/ChatPanel';
import { useCarConfigStore } from './stores/carConfigStore';

function App() {
  const { selectedModelId } = useCarConfigStore();

  return (
    <div className="flex h-screen bg-garage-bg">
      <div className="flex-1 relative">
        <GarageViewer>
          <GarageScene />
          <CarModel key={selectedModelId} />
        </GarageViewer>
        <ModelSelector />
        <EnvironmentSelector />
      </div>
      <ChatPanel />
    </div>
  );
}

export default App;
