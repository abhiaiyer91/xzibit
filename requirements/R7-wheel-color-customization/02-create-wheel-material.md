# Task: Create Wheel Material

**Category:** Frontend

## Description

Create a material for the wheel rims that can be dynamically updated. Wheels typically have a more metallic/chrome appearance than body paint.

## Acceptance Criteria

- [ ] Wheel material is created with metallic properties
- [ ] Material color can be updated dynamically
- [ ] Material looks like painted/coated metal (not body paint)
- [ ] Material works with environment reflections
- [ ] All four wheels share the same material

## Implementation Details

```typescript
// materials/wheelMaterial.ts
import * as THREE from 'three'

export function createWheelMaterial(color: string): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    metalness: 0.8,    // Wheels are metal
    roughness: 0.3,    // Slightly polished
    envMapIntensity: 1.0,
  })
}

export function updateWheelMaterialColor(
  material: THREE.MeshStandardMaterial,
  color: string
): void {
  material.color.set(color)
  material.needsUpdate = true
}
```

**Wheel material vs body material:**
Wheels are typically:
- Higher metalness (they're actual metal)
- Lower roughness (often polished)
- Stronger environment reflections

**Common wheel colors:**
- Black: `#1a1a1a`
- Gunmetal: `#2d2d2d`
- Silver: `#c0c0c0`
- Bronze: `#cd7f32`
- Gold: `#d4af37`

## Dependencies

- R7-01: Identify Wheel Meshes
