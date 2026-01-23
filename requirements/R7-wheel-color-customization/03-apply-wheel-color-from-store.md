# Task: Apply Wheel Color from Store

**Category:** Frontend

## Description

Connect the wheel meshes to the car config store so that when `wheelColor` changes, all four wheels update automatically.

## Acceptance Criteria

- [ ] Wheel meshes read wheelColor from store
- [ ] All four wheels update together
- [ ] Color change is instant
- [ ] Works alongside body color/finish changes
- [ ] No interference between wheel and body materials

## Implementation Details

```tsx
// CarModel.tsx - with wheel support
import { useEffect, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useCarConfigStore } from '../../stores/carConfigStore'
import { getBodyMeshes, getWheelMeshes } from '../../utils/meshUtils'
import { applyFinishToMaterial } from '../../utils/materialUtils'
import * as THREE from 'three'

export function CarModel() {
  const { scene } = useGLTF('/models/porsche-911.glb')
  const { config } = useCarConfigStore()

  const bodyMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null)
  const wheelMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null)

  // Initialize materials
  useEffect(() => {
    // Body material
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: config.bodyColor,
    })
    applyFinishToMaterial(bodyMaterial, config.bodyFinish)

    getBodyMeshes(scene).forEach((mesh) => {
      mesh.material = bodyMaterial
    })
    bodyMaterialRef.current = bodyMaterial

    // Wheel material
    const wheelMaterial = new THREE.MeshStandardMaterial({
      color: config.wheelColor,
      metalness: 0.8,
      roughness: 0.3,
    })

    getWheelMeshes(scene).forEach((mesh) => {
      mesh.material = wheelMaterial
    })
    wheelMaterialRef.current = wheelMaterial
  }, [scene])

  // Update body color
  useEffect(() => {
    if (bodyMaterialRef.current) {
      bodyMaterialRef.current.color.set(config.bodyColor)
    }
  }, [config.bodyColor])

  // Update body finish
  useEffect(() => {
    if (bodyMaterialRef.current) {
      applyFinishToMaterial(bodyMaterialRef.current, config.bodyFinish)
    }
  }, [config.bodyFinish])

  // Update wheel color
  useEffect(() => {
    if (wheelMaterialRef.current) {
      wheelMaterialRef.current.color.set(config.wheelColor)
    }
  }, [config.wheelColor])

  return <primitive object={scene} />
}
```

## Dependencies

- R7-01: Identify Wheel Meshes
- R7-02: Create Wheel Material
- R6-03: React to Finish Changes (combined implementation)
- R4-06: Create Car Config Store
