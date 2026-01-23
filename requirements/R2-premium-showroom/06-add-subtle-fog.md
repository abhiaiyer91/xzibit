# Task: Add Subtle Fog Effect

**Category:** Frontend

## Description

Add subtle fog to the scene to fade out the floor edges and create depth. This hides the hard edges of the floor plane and creates a more atmospheric, infinite-feeling space.

## Acceptance Criteria

- [ ] Fog is added to the scene
- [ ] Floor edges fade into darkness (not hard cutoff)
- [ ] Fog doesn't obscure the car
- [ ] Fog color matches background
- [ ] Effect is subtle, not overwhelming

## Implementation Details

```tsx
// Using Three.js fog
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'

function Fog() {
  const { scene } = useThree()
  scene.fog = new THREE.Fog('#0a0a0a', 8, 30) // color, near, far
  return null
}

// Or declaratively in R3F
<fog attach="fog" args={['#0a0a0a', 8, 30]} />
```

**Fog types:**
- `Fog` - Linear fog (fades linearly between near and far)
- `FogExp2` - Exponential fog (more realistic atmospheric)

For our showroom, linear `Fog` is fine.

**Tuning:**
- `near`: Where fog starts (should be past the car)
- `far`: Where fog is 100% opaque (should hide floor edges)
- Test with camera at max zoom-out to ensure edges are hidden

## Dependencies

- R2-01: Create GarageScene Component
- R2-02: Create Reflective Floor
- R2-05: Set Background Color (fog color should match)
