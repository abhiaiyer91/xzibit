import * as THREE from 'three';
import type { CarConfig } from '@xzibit/shared';

interface MaterialConfig {
  color: string;
  finish: CarConfig['bodyFinish'];
}

/**
 * Get material properties based on finish type
 */
function getFinishProperties(finish: CarConfig['bodyFinish']): {
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
} {
  switch (finish) {
    case 'matte':
      return {
        metalness: 0.1,
        roughness: 0.9,
        clearcoat: 0,
        clearcoatRoughness: 0,
      };
    case 'metallic':
      return {
        metalness: 0.9,
        roughness: 0.2,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
      };
    case 'gloss':
    default:
      return {
        metalness: 0.6,
        roughness: 0.3,
        clearcoat: 0.5,
        clearcoatRoughness: 0.05,
      };
  }
}

/**
 * Create a new car body material with physical properties
 */
export function createBodyMaterial(config: MaterialConfig): THREE.MeshPhysicalMaterial {
  const finishProps = getFinishProperties(config.finish);

  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(config.color),
    metalness: finishProps.metalness,
    roughness: finishProps.roughness,
    clearcoat: finishProps.clearcoat,
    clearcoatRoughness: finishProps.clearcoatRoughness,
    envMapIntensity: 1.0,
  });
}

/**
 * Update an existing material's color
 */
export function updateMaterialColor(
  material: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial,
  color: string
): void {
  material.color.set(color);
  material.needsUpdate = true;
}

/**
 * Update an existing material's finish
 */
export function updateMaterialFinish(
  material: THREE.MeshPhysicalMaterial,
  finish: CarConfig['bodyFinish']
): void {
  const finishProps = getFinishProperties(finish);
  material.metalness = finishProps.metalness;
  material.roughness = finishProps.roughness;
  material.clearcoat = finishProps.clearcoat;
  material.clearcoatRoughness = finishProps.clearcoatRoughness;
  material.needsUpdate = true;
}

/**
 * Create a wheel material
 */
export function createWheelMaterial(color: string): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    metalness: 0.8,
    roughness: 0.2,
  });
}
