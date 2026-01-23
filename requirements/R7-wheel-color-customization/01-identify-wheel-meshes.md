# Task: Identify Wheel Meshes in Model

**Category:** Frontend

## Description

Analyze the 3D model to identify which meshes represent the wheels. We need to find all four wheels (or the wheel mesh pattern) so we can change their color uniformly.

## Acceptance Criteria

- [ ] All wheel meshes are identified by name
- [ ] Distinction is made between wheel rim and tire (if separate)
- [ ] We only color the rim, not the tire (tires stay black)
- [ ] A constant defines the wheel mesh names/patterns
- [ ] Works for all four wheels

## Implementation Details

**Common naming patterns in 3D models:**
- `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR` (front-left, etc.)
- `Rim_01`, `Rim_02`, `Rim_03`, `Rim_04`
- `wheel`, `wheels`, `rim`, `rims`

**Analyze the model:**
```typescript
scene.traverse((child) => {
  if (child.isMesh && child.name.toLowerCase().includes('wheel')) {
    console.log('Wheel mesh:', child.name)
  }
})
```

**Define wheel mesh patterns:**
```typescript
// constants/meshConfig.ts
export const WHEEL_MESH_PATTERNS = [
  'wheel',
  'rim',
  // Exclude 'tire' - tires should stay black
]

export const TIRE_MESH_PATTERNS = [
  'tire',
  'tyre',
  'rubber',
]
```

**Helper function:**
```typescript
export function getWheelMeshes(scene: THREE.Object3D): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = []
  scene.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      const name = child.name.toLowerCase()
      const isWheel = WHEEL_MESH_PATTERNS.some(p => name.includes(p))
      const isTire = TIRE_MESH_PATTERNS.some(p => name.includes(p))

      // Include wheel/rim meshes but not tires
      if (isWheel && !isTire) {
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
