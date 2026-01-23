import { MeshReflectorMaterial, Environment } from '@react-three/drei';
import { useCarConfigStore } from '../../stores/carConfigStore';
import { getEnvironmentById, AVAILABLE_ENVIRONMENTS } from '../../config/environments';

export function GarageScene() {
  const { selectedEnvironmentId } = useCarConfigStore();
  const envConfig = getEnvironmentById(selectedEnvironmentId) || AVAILABLE_ENVIRONMENTS[0];

  return (
    <group>
      {/* Fog effect - fades floor edges into darkness */}
      <fog attach="fog" args={[envConfig.fogColor, envConfig.fogNear, envConfig.fogFar]} />

      {/* Environment map for reflections and optional background */}
      <Environment preset={envConfig.preset} background={envConfig.showBackground} />

      {/* Ambient light for base illumination */}
      <ambientLight intensity={0.2} />

      {/* Key light - main illumination from front-right */}
      <directionalLight
        position={[5, 8, 5]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={20}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0001}
      />

      {/* Fill light - softer from left with cool tint */}
      <directionalLight position={[-5, 5, -5]} intensity={0.4} color="#b4c7ff" />

      {/* Rim light - back light for edge definition */}
      <directionalLight position={[0, 3, -8]} intensity={0.6} />

      {/* Hemisphere light for overall fill */}
      <hemisphereLight color="#ffffff" groundColor="#444444" intensity={0.3} />

      {/* Reflective floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <MeshReflectorMaterial
          blur={[400, 100]}
          resolution={1024}
          mixBlur={1}
          mixStrength={80}
          roughness={0.7}
          depthScale={0}
          color={envConfig.showBackground ? '#111111' : '#0a0a0a'}
          metalness={0.8}
          mirror={0.5}
        />
      </mesh>
    </group>
  );
}
