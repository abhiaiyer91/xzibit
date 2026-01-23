# Task: Tests for Body Color Customization

**Category:** Frontend

## Description

Write tests to verify body color customization works correctly - from store updates to material changes.

## Acceptance Criteria

- [ ] Body meshes are correctly identified
- [ ] Material color updates when store changes
- [ ] Color values are valid hex codes
- [ ] Car config store updates correctly
- [ ] All tests pass in CI

## Implementation Details

**Mesh identification tests:**
```typescript
// utils/meshUtils.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import * as THREE from 'three'
import { getBodyMeshes, findMeshByName } from './meshUtils'
import { BODY_MESH_PATTERNS } from '../constants/meshConfig'

describe('Body mesh utilities', () => {
  let scene: THREE.Object3D

  beforeEach(() => {
    scene = new THREE.Object3D()

    // Add body meshes
    const bodyMain = new THREE.Mesh()
    bodyMain.name = 'Body_Main'
    scene.add(bodyMain)

    const hood = new THREE.Mesh()
    hood.name = 'Hood_Panel'
    scene.add(hood)

    // Add non-body meshes
    const wheel = new THREE.Mesh()
    wheel.name = 'Wheel_FL'
    scene.add(wheel)

    const glass = new THREE.Mesh()
    glass.name = 'Window_Front'
    scene.add(glass)
  })

  it('finds all body meshes', () => {
    const meshes = getBodyMeshes(scene)
    expect(meshes.length).toBeGreaterThanOrEqual(1)
    expect(meshes.some(m => m.name.includes('Body'))).toBe(true)
  })

  it('excludes wheel meshes', () => {
    const meshes = getBodyMeshes(scene)
    expect(meshes.some(m => m.name.includes('Wheel'))).toBe(false)
  })

  it('excludes glass meshes', () => {
    const meshes = getBodyMeshes(scene)
    expect(meshes.some(m => m.name.includes('Window'))).toBe(false)
  })
})
```

**Material color tests:**
```typescript
// materials/bodyMaterial.test.ts
import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { createBodyMaterial, updateBodyMaterialColor } from './bodyMaterial'

describe('Body Material', () => {
  it('creates material with specified color', () => {
    const material = createBodyMaterial('#ff0000')
    expect(material.color.getHexString()).toBe('ff0000')
  })

  it('has car-appropriate metalness and roughness', () => {
    const material = createBodyMaterial('#ffffff')
    expect(material.metalness).toBeGreaterThan(0)
    expect(material.metalness).toBeLessThan(1)
    expect(material.roughness).toBeGreaterThan(0)
    expect(material.roughness).toBeLessThan(1)
  })

  it('updates color in place', () => {
    const material = createBodyMaterial('#ff0000')
    updateBodyMaterialColor(material, '#00ff00')
    expect(material.color.getHexString()).toBe('00ff00')
  })
})
```

**Car config store tests for body color:**
```typescript
// stores/carConfigStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { useCarConfigStore } from './carConfigStore'

describe('carConfigStore - body color', () => {
  beforeEach(() => {
    useCarConfigStore.getState().resetConfig()
  })

  it('has default body color', () => {
    const { config } = useCarConfigStore.getState()
    expect(config.bodyColor).toMatch(/^#[0-9a-f]{6}$/i)
  })

  it('updates body color', () => {
    useCarConfigStore.getState().setConfig({ bodyColor: '#ff5500' })
    expect(useCarConfigStore.getState().config.bodyColor).toBe('#ff5500')
  })

  it('preserves other config when updating body color', () => {
    const before = useCarConfigStore.getState().config
    useCarConfigStore.getState().setConfig({ bodyColor: '#ff5500' })
    const after = useCarConfigStore.getState().config

    expect(after.bodyFinish).toBe(before.bodyFinish)
    expect(after.wheelColor).toBe(before.wheelColor)
  })
})
```

## Dependencies

- R0-11: Set Up Testing Framework
- R5-01: Identify Body Meshes
- R5-02: Create Body Material
- R5-03: Apply Color from Store
