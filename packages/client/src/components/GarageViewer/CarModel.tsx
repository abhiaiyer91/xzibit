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

// Draco decoder for compressed GLB models
const DRACO_DECODER_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.6/';

// Convert external storage URLs to proxy URLs to avoid CORS/403 issues
function getProxiedModelPath(path: string): string {
  // Check if this is an external storage URL that needs proxying
  if (path.includes('storage.railway.app') || path.includes('r2.cloudflarestorage')) {
    // Extract the model ID and filename from the URL
    // URL format: https://storage.railway.app/bucket/generated/modelId/model.glb
    const match = path.match(/generated\/(generated_[^/]+)\/(.+)$/);
    if (match) {
      const [, modelId, filename] = match;
      return `/api/generate/models/${modelId}/${filename}`;
    }
  }
  return path;
}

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
  const { config, selectedModelId, generatedModels } = useCarConfigStore();

  // Check generated models first, then static models
  const generatedModel = generatedModels.find((m) => m.id === selectedModelId);
  const modelConfig = generatedModel || getModelById(selectedModelId) || AVAILABLE_MODELS[0];

  // Get proxied path for external storage URLs
  const modelPath = getProxiedModelPath(modelConfig.path);

  // Load model with Draco decoder support for compressed models
  const { scene } = useGLTF(modelPath, DRACO_DECODER_PATH);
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

        const matchesPaint = modelConfig.paintMaterials.some((p) => {
          if (p === '__all__') return true; // Apply to all meshes
          if (p === '__empty__') return matName === '';
          return matName.includes(p.toLowerCase());
        });
        const matchesWheel = modelConfig.wheelMaterials.some((p) => {
          if (p === '__all__') return true;
          if (p === '__empty__') return matName === '';
          return matName.includes(p.toLowerCase());
        });

        if (matchesPaint) {
          bodyMeshes.push(child);
          // Check if original material has a texture (AI-generated models)
          const origMat = child.material as THREE.MeshStandardMaterial;
          if (origMat.map) {
            // Tint mode: keep texture, just update color
            origMat.color.set(config.bodyColor);
            origMat.needsUpdate = true;
          } else {
            // Replace mode: simple paint material
            child.material = bodyMaterial;
          }
        } else if (matchesWheel) {
          wheelMeshes.push(child);
          const origMat = child.material as THREE.MeshStandardMaterial;
          if (origMat.map) {
            origMat.color.set(config.wheelColor);
            origMat.needsUpdate = true;
          } else {
            child.material = wheelMaterial;
          }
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

      // Log all materials for debugging
      const allMaterials = new Set<string>();
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          allMaterials.add(getMaterialName(child.material));
        }
      });
      console.log('All materials in model:', Array.from(allMaterials));
    }
  }, [scene, modelConfig, bodyMaterial, wheelMaterial]);

  // Update body color
  useEffect(() => {
    updateMaterialColor(bodyMaterial, config.bodyColor);
    // Also update tinted textured materials
    bodyMeshesRef.current.forEach((mesh) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat.map) {
        mat.color.set(config.bodyColor);
        mat.needsUpdate = true;
      }
    });
  }, [config.bodyColor, bodyMaterial]);

  // Update body finish
  useEffect(() => {
    updateMaterialFinish(bodyMaterial, config.bodyFinish);
  }, [config.bodyFinish, bodyMaterial]);

  // Update wheel color
  useEffect(() => {
    updateMaterialColor(wheelMaterial, config.wheelColor);
    // Also update tinted textured materials
    wheelMeshesRef.current.forEach((mesh) => {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat.map) {
        mat.color.set(config.wheelColor);
        mat.needsUpdate = true;
      }
    });
  }, [config.wheelColor, wheelMaterial]);

  return (
    <group ref={groupRef} scale={scale}>
      <primitive object={scene} />
    </group>
  );
}

// Note: Bulk preloading removed for lazy loading optimization.
// Models are now preloaded on hover in ModelSelector for faster switching.
