# Task: Create Configurable Body Material

**Category:** Frontend

## Description

Create a material for the car body that can be dynamically updated with new colors. The material needs to look good (proper reflections, metallic properties) and support real-time color changes.

## Acceptance Criteria

- [ ] A custom body material is created
- [ ] Material supports color property updates
- [ ] Material has realistic car paint properties (reflectivity, etc.)
- [ ] Material works with environment map reflections
- [ ] Material can be applied to body meshes
- [ ] Color changes are instant (no flickering)

## Implementation Details

```typescript
// materials/bodyMaterial.ts
import * as THREE from 'three'

export function createBodyMaterial(color: string): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    metalness: 0.6,
    roughness: 0.4,
    envMapIntensity: 1.0,
  })
}

// For updating existing material
export function updateBodyMaterialColor(
  material: THREE.MeshStandardMaterial,
  color: string
): void {
  material.color.set(color)
  material.needsUpdate = true
}
```

**Material properties for car paint:**
- `metalness`: 0.5-0.8 (cars have metallic paint)
- `roughness`: 0.3-0.5 for gloss (lower = shinier)
- `envMapIntensity`: 0.8-1.2 (environment reflections)

**Using drei's useTexture for advanced effects (optional):**
```typescript
import { useTexture } from '@react-three/drei'

// Could add subtle flake texture for metallic paints
const flakeNormal = useTexture('/textures/metal-flake-normal.png')
```

## Dependencies

- R5-01: Identify Body Meshes
- R2-03: Set Up Environment Map (for reflections)
