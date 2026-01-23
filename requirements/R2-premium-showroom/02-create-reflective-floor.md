# Task: Create Reflective Floor

**Category:** Frontend

## Description

Add a floor plane beneath the car with subtle reflections. This grounds the car in the scene and adds visual polish. The reflection makes the car feel like it's in a real space, not floating.

## Acceptance Criteria

- [ ] Floor plane is rendered beneath the car
- [ ] Floor has a subtle reflection of the car
- [ ] Reflection is not too strong (subtle, premium feel)
- [ ] Floor color matches dark showroom aesthetic
- [ ] Floor is large enough that edges aren't visible in normal view
- [ ] Performance is acceptable (reflections can be expensive)

## Implementation Details

Use drei's `MeshReflectorMaterial` for easy reflections:

```tsx
import { MeshReflectorMaterial } from '@react-three/drei'

function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={[50, 50]} />
      <MeshReflectorMaterial
        blur={[300, 100]}
        resolution={1024}
        mixBlur={1}
        mixStrength={40}
        roughness={1}
        depthScale={1.2}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#101010"
        metalness={0.5}
      />
    </mesh>
  )
}
```

**Tuning notes:**
- `resolution`: Higher = sharper reflection, more expensive
- `mixStrength`: How visible the reflection is
- `blur`: Softens the reflection (more realistic)
- `color`: Dark gray/black for showroom feel

## Dependencies

- R2-01: Create GarageScene Component
- R1-03: Load Car Model (to see reflection)
