import * as THREE from 'three';

/**
 * Find a single mesh by exact or partial name match
 */
export function findMeshByName(
  scene: THREE.Object3D,
  name: string
): THREE.Mesh | null {
  let found: THREE.Mesh | null = null;
  scene.traverse((child) => {
    if (child instanceof THREE.Mesh && child.name.toLowerCase().includes(name.toLowerCase())) {
      found = child;
    }
  });
  return found;
}

/**
 * Find all meshes matching any of the given patterns
 */
export function findMeshesByPatterns(
  scene: THREE.Object3D,
  patterns: string[]
): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = [];
  scene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const lowerName = child.name.toLowerCase();
      if (patterns.some((p) => lowerName.includes(p.toLowerCase()))) {
        meshes.push(child);
      }
    }
  });
  return meshes;
}

/**
 * Get all meshes in a scene
 */
export function getAllMeshes(scene: THREE.Object3D): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = [];
  scene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      meshes.push(child);
    }
  });
  return meshes;
}

/**
 * Log all mesh names in a scene for debugging
 */
export function logMeshStructure(scene: THREE.Object3D): void {
  console.log('=== Mesh Structure ===');
  scene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      console.log(`Mesh: ${child.name || '(unnamed)'}`, {
        materialType: Array.isArray(child.material)
          ? child.material.map((m) => m.type)
          : child.material?.type,
        visible: child.visible,
      });
    }
  });
  console.log('=== End Mesh Structure ===');
}

/**
 * Common mesh name patterns for car parts
 */
export const MESH_PATTERNS = {
  body: ['body', 'paint', 'exterior', 'chassis', 'hood', 'door', 'fender', 'bumper', 'trunk'],
  wheels: ['wheel', 'rim', 'tire'],
  glass: ['glass', 'window', 'windshield', 'windscreen'],
  lights: ['light', 'lamp', 'headlight', 'taillight', 'brake'],
  interior: ['interior', 'seat', 'dashboard', 'steering'],
};
