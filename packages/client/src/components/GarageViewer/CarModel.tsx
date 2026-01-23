import { useGLTF } from '@react-three/drei';
import { useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useCarConfigStore } from '../../stores/carConfigStore';
import { getModelById, AVAILABLE_MODELS } from '../../config/models';
import {
  createBodyMaterial,
  updateMaterialColor,
  updateMaterialFinish,
  createWheelMaterial,
} from '../../materials/bodyMaterial';
import { useKeyboardMovement } from '../../hooks/useKeyboardMovement';

interface CarModelProps {
  scale?: number;
}

function getMaterialName(material: THREE.Material | THREE.Material[]): string {
  if (Array.isArray(material)) {
    return material[0]?.name || '';
  }
  return material?.name || '';
}

export function CarModel({ scale = 1 }: CarModelProps) {
  const { config, selectedModelId } = useCarConfigStore();
  const modelConfig = getModelById(selectedModelId) || AVAILABLE_MODELS[0];
  const carPosition = useKeyboardMovement();

  const { scene } = useGLTF(modelConfig.path);
  const groupRef = useRef<THREE.Group>(null);
  const bodyMeshesRef = useRef<THREE.Mesh[]>([]);
  const wheelMeshesRef = useRef<THREE.Mesh[]>([]);

  // Create materials once
  const bodyMaterial = useMemo(
    () =>
      createBodyMaterial({
        color: config.bodyColor,
        finish: config.bodyFinish,
      }),
    []
  );

  const wheelMaterial = useMemo(() => createWheelMaterial(config.wheelColor), []);

  // Setup meshes when scene or model changes
  useEffect(() => {
    const bodyMeshes: THREE.Mesh[] = [];
    const wheelMeshes: THREE.Mesh[] = [];

    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        const matName = getMaterialName(child.material).toLowerCase();

        if (modelConfig.paintMaterials.some((p) => matName.includes(p.toLowerCase()))) {
          bodyMeshes.push(child);
          child.material = bodyMaterial;
        } else if (modelConfig.wheelMaterials.some((p) => matName.includes(p.toLowerCase()))) {
          wheelMeshes.push(child);
          child.material = wheelMaterial;
        }
      }
    });

    bodyMeshesRef.current = bodyMeshes;
    wheelMeshesRef.current = wheelMeshes;

    // Center and position the model
    if (groupRef.current) {
      const box = new THREE.Box3().setFromObject(groupRef.current);
      const center = box.getCenter(new THREE.Vector3());
      groupRef.current.position.x = -center.x;
      groupRef.current.position.z = -center.z;
      groupRef.current.position.y = -box.min.y;
    }

    if (import.meta.env.DEV) {
      console.log(`Model: ${modelConfig.name}`);
      console.log('Body meshes:', bodyMeshes.map((m) => m.name));
      console.log('Wheel meshes:', wheelMeshes.map((m) => m.name));
    }
  }, [scene, modelConfig, bodyMaterial, wheelMaterial]);

  // Update body color
  useEffect(() => {
    updateMaterialColor(bodyMaterial, config.bodyColor);
  }, [config.bodyColor, bodyMaterial]);

  // Update body finish
  useEffect(() => {
    updateMaterialFinish(bodyMaterial, config.bodyFinish);
  }, [config.bodyFinish, bodyMaterial]);

  // Update wheel color
  useEffect(() => {
    updateMaterialColor(wheelMaterial, config.wheelColor);
  }, [config.wheelColor, wheelMaterial]);

  return (
    <group position={[carPosition.x, 0, carPosition.z]}>
      <group ref={groupRef} scale={scale}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

// Preload all models
AVAILABLE_MODELS.forEach((model) => {
  useGLTF.preload(model.path);
});
