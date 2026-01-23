# Task: Identify Body Meshes in Model

**Category:** Frontend

## Description

Analyze the 3D model to identify which meshes represent the car body that should change color. Different models organize meshes differently - we need to know exactly which ones to target.

## Acceptance Criteria

- [ ] All body panel meshes are identified by name
- [ ] A constant or config defines the body mesh names/patterns
- [ ] Meshes are verified to change color correctly when material is modified
- [ ] Document which meshes are included (fenders, hood, doors, roof, etc.)
- [ ] Exclude meshes that shouldn't change (windows, lights, trim)

## Implementation Details

**Step 1: Analyze the model**
```typescript
// Temporary debug code
scene.traverse((child) => {
  if (child.isMesh) {
    console.log(child.name, child.material?.name)
  }
})
```

**Step 2: Define body mesh patterns**
```typescript
// constants/meshConfig.ts
export const BODY_MESH_PATTERNS = [
  'body',
  'hood',
  'fender',
  'door',
  'roof',
  'trunk',
  'bumper',
  // Add more based on actual model
]

// Or if the model uses a single mesh:
export const BODY_MESH_NAME = 'Body_Main'
```

**Step 3: Create helper to find body meshes**
```typescript
export function getBodyMeshes(scene: THREE.Object3D): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = []
  scene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const name = child.name.toLowerCase()
      if (BODY_MESH_PATTERNS.some(pattern => name.includes(pattern))) {
        meshes.push(child)
      }
    }
  })
  return meshes
}
```

## Dependencies

- R1-03: Load Car Model
- R1-07: Document Model Structure
