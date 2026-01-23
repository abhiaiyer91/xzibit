# Task: Apply Finish Preset to Material

**Category:** Frontend

## Description

Create a function that applies a finish preset to the body material. This function will be called whenever the bodyFinish value changes in the store.

## Acceptance Criteria

- [ ] Function accepts a material and finish type
- [ ] Function updates all relevant material properties
- [ ] Material update is immediate (no re-creation)
- [ ] Function handles invalid finish values gracefully
- [ ] Material `needsUpdate` is set appropriately

## Implementation Details

```typescript
// utils/materialUtils.ts
import * as THREE from 'three'
import type { BodyFinish } from '@xzibit/shared'
import { FINISH_PRESETS } from '../constants/finishPresets'

export function applyFinishToMaterial(
  material: THREE.MeshStandardMaterial,
  finish: BodyFinish
): void {
  const preset = FINISH_PRESETS[finish]

  if (!preset) {
    console.warn(`Unknown finish type: ${finish}, defaulting to gloss`)
    return applyFinishToMaterial(material, 'gloss')
  }

  material.metalness = preset.metalness
  material.roughness = preset.roughness
  material.envMapIntensity = preset.envMapIntensity

  // If using MeshPhysicalMaterial for clearcoat
  if (material instanceof THREE.MeshPhysicalMaterial && preset.clearcoat !== undefined) {
    material.clearcoat = preset.clearcoat
    material.clearcoatRoughness = preset.clearcoatRoughness ?? 0
  }

  material.needsUpdate = true
}
```

**Using MeshPhysicalMaterial for better results:**

MeshPhysicalMaterial extends MeshStandardMaterial with clearcoat, which can create more realistic car paint:

```typescript
const material = new THREE.MeshPhysicalMaterial({
  color: bodyColor,
  metalness: 0.5,
  roughness: 0.3,
  clearcoat: 1.0,          // Clear coat layer (like real car paint)
  clearcoatRoughness: 0.1,
})
```

## Dependencies

- R6-01: Define Finish Presets
- R5-02: Create Body Material
