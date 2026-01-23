# Task: Apply Body Color from Store

**Category:** Frontend

## Description

Connect the CarModel component to the car config store so that when `bodyColor` changes, the car's body material updates automatically.

## Acceptance Criteria

- [ ] CarModel reads bodyColor from store
- [ ] Material color updates when store changes
- [ ] Update is reactive (automatic, no manual refresh)
- [ ] No visible flash or flicker during update
- [ ] Works with React Three Fiber's render loop

## Implementation Details

```tsx
// CarModel.tsx
import { useEffect, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useCarConfigStore } from '../../stores/carConfigStore'
import { getBodyMeshes } from '../../utils/meshUtils'
import * as THREE from 'three'

export function CarModel() {
  const { scene } = useGLTF('/models/porsche-911.glb')
  const { config } = useCarConfigStore()
  const bodyMeshesRef = useRef<THREE.Mesh[]>([])

  // Find body meshes on initial load
  useEffect(() => {
    bodyMeshesRef.current = getBodyMeshes(scene)

    // Create and apply initial material
    const material = new THREE.MeshStandardMaterial({
      color: config.bodyColor,
      metalness: 0.6,
      roughness: 0.4,
    })

    bodyMeshesRef.current.forEach((mesh) => {
      mesh.material = material
    })
  }, [scene])

  // Update color when config changes
  useEffect(() => {
    bodyMeshesRef.current.forEach((mesh) => {
      if (mesh.material instanceof THREE.MeshStandardMaterial) {
        mesh.material.color.set(config.bodyColor)
      }
    })
  }, [config.bodyColor])

  return <primitive object={scene} />
}
```

**Alternative using useFrame for smoother updates:**
```tsx
import { useFrame } from '@react-three/fiber'

// Inside component
useFrame(() => {
  // Could lerp color for smooth transitions
  currentColor.lerp(targetColor, 0.1)
  material.color.copy(currentColor)
})
```

## Dependencies

- R5-01: Identify Body Meshes
- R5-02: Create Body Material
- R4-06: Create Car Config Store
