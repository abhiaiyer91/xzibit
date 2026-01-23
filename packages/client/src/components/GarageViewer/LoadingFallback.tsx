import { Html } from '@react-three/drei';

export function LoadingFallback() {
  return (
    <Html center>
      <div className="text-garage-text text-center">
        <div className="animate-pulse text-lg">Loading your Porsche...</div>
        <div className="text-garage-muted text-sm mt-2">Preparing the showroom</div>
      </div>
    </Html>
  );
}
