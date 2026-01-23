# Task: React to Finish Changes from Store

**Category:** Frontend

## Description

Update the CarModel component to also react to bodyFinish changes from the store, applying the appropriate material preset when the finish changes.

## Acceptance Criteria

- [ ] CarModel reacts to bodyFinish changes
- [ ] Finish is applied using the preset function
- [ ] Finish changes are instant
- [ ] Color is preserved when finish changes
- [ ] Works alongside color changes

## Implementation Details

```tsx
// CarModel.tsx - updated
import { useEffect, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useCarConfigStore } from '../../stores/carConfigStore'
import { getBodyMeshes } from '../../utils/meshUtils'
import { applyFinishToMaterial } from '../../utils/materialUtils'
import * as THREE from 'three'

export function CarModel() {
  const { scene } = useGLTF('/models/porsche-911.glb')
  const { config } = useCarConfigStore()
  const materialRef = useRef<THREE.MeshStandardMaterial | null>(null)

  // Initialize material and find meshes
  useEffect(() => {
    const bodyMeshes = getBodyMeshes(scene)

    // Create shared material for all body panels
    const material = new THREE.MeshStandardMaterial({
      color: config.bodyColor,
    })

    // Apply initial finish
    applyFinishToMaterial(material, config.bodyFinish)

    // Apply to all body meshes
    bodyMeshes.forEach((mesh) => {
      mesh.material = material
    })

    materialRef.current = material
  }, [scene])

  // Update color
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.color.set(config.bodyColor)
    }
  }, [config.bodyColor])

  // Update finish
  useEffect(() => {
    if (materialRef.current) {
      applyFinishToMaterial(materialRef.current, config.bodyFinish)
    }
  }, [config.bodyFinish])

  return <primitive object={scene} />
}
```

**Optimization note:**
Using a single shared material instance for all body meshes is more efficient than creating separate materials. Changes to the material affect all meshes automatically.

## Dependencies

- R6-02: Apply Finish to Material
- R5-03: Apply Color from Store
- R4-06: Create Car Config Store
