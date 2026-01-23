import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to the GLB file
const glbPath = resolve(__dirname, '../packages/client/public/models/generated/generated_porsche_custom_m9ypnz/model.glb');

// Read the file
const buffer = readFileSync(glbPath);
const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);

// Create a minimal DOM environment for Three.js
global.document = {
  createElementNS: () => ({
    style: {},
    getContext: () => null,
  }),
};

// Parse the GLB
const loader = new GLTFLoader();

loader.parse(arrayBuffer, '', (gltf) => {
  console.log('=== GLTF Scene Analysis ===\n');

  const meshes = [];
  const materials = new Map();
  const textures = new Set();

  gltf.scene.traverse((child) => {
    if (child.isMesh) {
      const meshInfo = {
        name: child.name || '(unnamed)',
        geometry: child.geometry?.attributes ? Object.keys(child.geometry.attributes) : [],
        material: null,
      };

      const mat = child.material;
      if (mat) {
        if (Array.isArray(mat)) {
          meshInfo.material = mat.map(m => m.name || '(unnamed)');
          mat.forEach(m => {
            if (!materials.has(m.uuid)) {
              materials.set(m.uuid, m);
            }
          });
        } else {
          meshInfo.material = mat.name || '(unnamed)';
          if (!materials.has(mat.uuid)) {
            materials.set(mat.uuid, mat);
          }
        }
      }

      meshes.push(meshInfo);
    }
  });

  console.log('MESHES:', meshes.length);
  meshes.forEach((m, i) => {
    console.log(`  ${i + 1}. "${m.name}"`);
    console.log(`     Geometry attributes: ${m.geometry.join(', ')}`);
    console.log(`     Material: ${JSON.stringify(m.material)}`);
  });

  console.log('\nMATERIALS:', materials.size);
  materials.forEach((mat, uuid) => {
    console.log(`\n  Material: "${mat.name || '(unnamed)'}"`);
    console.log(`    Type: ${mat.type}`);
    console.log(`    Color:`, mat.color ? `#${mat.color.getHexString()}` : 'none');
    console.log(`    Metalness:`, mat.metalness ?? 'n/a');
    console.log(`    Roughness:`, mat.roughness ?? 'n/a');
    console.log(`    Map (diffuse):`, mat.map ? 'YES' : 'no');
    console.log(`    NormalMap:`, mat.normalMap ? 'YES' : 'no');
    console.log(`    MetalnessMap:`, mat.metalnessMap ? 'YES' : 'no');
    console.log(`    RoughnessMap:`, mat.roughnessMap ? 'YES' : 'no');
    console.log(`    EmissiveMap:`, mat.emissiveMap ? 'YES' : 'no');
    console.log(`    Emissive:`, mat.emissive ? `#${mat.emissive.getHexString()}` : 'none');

    // Check for textures
    if (mat.map) textures.add(mat.map.uuid);
    if (mat.normalMap) textures.add(mat.normalMap.uuid);
    if (mat.metalnessMap) textures.add(mat.metalnessMap.uuid);
    if (mat.roughnessMap) textures.add(mat.roughnessMap.uuid);
  });

  console.log('\nTEXTURES:', textures.size);

  console.log('\n=== END ===');

}, (error) => {
  console.error('Error parsing GLB:', error);
});
