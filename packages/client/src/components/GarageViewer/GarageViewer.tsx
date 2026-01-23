import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Suspense, ReactNode } from 'react';
import { LoadingFallback } from './LoadingFallback';
import * as THREE from 'three';

interface GarageViewerProps {
  children?: ReactNode;
}

const DEFAULT_CAMERA = {
  position: [4, 1.5, 4] as [number, number, number],
  fov: 45,
  near: 0.1,
  far: 100,
};

export function GarageViewer({ children }: GarageViewerProps) {
  return (
    <div className="w-full h-full bg-garage-bg">
      <Canvas
        camera={DEFAULT_CAMERA}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        shadows
        style={{ background: '#0a0a0a' }}
      >
        <Suspense fallback={<LoadingFallback />}>
          {children}
        </Suspense>

        <OrbitControls
          enableDamping
          dampingFactor={0.1}
          rotateSpeed={0.8}
          zoomSpeed={1.2}
          panSpeed={0.8}
          minPolarAngle={Math.PI / 8}
          maxPolarAngle={Math.PI / 2}
          minDistance={2}
          maxDistance={15}
          target={[0, 0.5, 0]}
          enablePan={true}
        />
      </Canvas>
    </div>
  );
}
