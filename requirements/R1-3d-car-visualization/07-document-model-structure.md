# Task: Document Model Mesh Structure

**Category:** Frontend

## Description

Analyze the loaded 3D model and document its mesh structure. We need to identify which meshes represent the car body, wheels, windows, etc. so we can target them for material changes later.

## Acceptance Criteria

- [ ] All mesh names in the model are documented
- [ ] Body mesh(es) are identified
- [ ] Wheel mesh(es) are identified
- [ ] Window/glass mesh(es) are identified
- [ ] Documentation is added as comments or separate doc
- [ ] A utility function to traverse/find meshes by name is created

## Implementation Details

**Analysis approach:**
```tsx
// Temporary debug code to log mesh structure
import { useGLTF } from '@react-three/drei'

function CarModel() {
  const { scene } = useGLTF('/models/porsche-911.glb')

  // Log all meshes
  scene.traverse((child) => {
    if (child.isMesh) {
      console.log('Mesh:', child.name, child.material)
    }
  })

  return <primitive object={scene} />
}
```

**Create mesh finder utility:**
```tsx
// utils/meshUtils.ts
import * as THREE from 'three'

export function findMeshByName(
  scene: THREE.Object3D,
  name: string
): THREE.Mesh | null {
  let found: THREE.Mesh | null = null
  scene.traverse((child) => {
    if (child instanceof THREE.Mesh && child.name.includes(name)) {
      found = child
    }
  })
  return found
}

export function findMeshesByNames(
  scene: THREE.Object3D,
  patterns: string[]
): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = []
  scene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      if (patterns.some(p => child.name.toLowerCase().includes(p.toLowerCase()))) {
        meshes.push(child)
      }
    }
  })
  return meshes
}
```

**Documentation format:**
```markdown
## Porsche 911 Model - Mesh Structure

| Mesh Name | Component | Notes |
|-----------|-----------|-------|
| Body_Main | Car body | Main paint surface |
| Wheel_FL  | Front left wheel | Includes tire |
| ...       | ...       | ...   |
```

## Dependencies

- R1-03: Load Car Model

## Notes

This task is critical for R5, R6, R7 - we need to know exactly which meshes to modify for color/finish changes.
