# Task: Tests for Wheel Color Customization

**Category:** Frontend

## Description

Write tests to verify wheel color customization works correctly - mesh identification, material updates, and store integration.

## Acceptance Criteria

- [ ] Wheel meshes are correctly identified
- [ ] Tire meshes are excluded
- [ ] Wheel material updates correctly
- [ ] Store updates correctly
- [ ] All tests pass in CI

## Implementation Details

**Wheel mesh identification tests:**
```typescript
// utils/meshUtils.test.ts (additional tests)
describe('Wheel mesh utilities', () => {
  let scene: THREE.Object3D

  beforeEach(() => {
    scene = new THREE.Object3D()

    // Add wheel meshes
    ;['Wheel_FL', 'Wheel_FR', 'Wheel_RL', 'Wheel_RR'].forEach((name) => {
      const mesh = new THREE.Mesh()
      mesh.name = name
      scene.add(mesh)
    })

    // Add tire meshes (should be excluded)
    ;['Tire_FL', 'Tire_FR', 'Tire_RL', 'Tire_RR'].forEach((name) => {
      const mesh = new THREE.Mesh()
      mesh.name = name
      scene.add(mesh)
    })

    // Add body mesh (should be excluded)
    const body = new THREE.Mesh()
    body.name = 'Body_Main'
    scene.add(body)
  })

  it('finds all four wheel meshes', () => {
    const meshes = getWheelMeshes(scene)
    expect(meshes).toHaveLength(4)
  })

  it('excludes tire meshes', () => {
    const meshes = getWheelMeshes(scene)
    expect(meshes.every(m => !m.name.includes('Tire'))).toBe(true)
  })

  it('excludes body meshes', () => {
    const meshes = getWheelMeshes(scene)
    expect(meshes.every(m => !m.name.includes('Body'))).toBe(true)
  })
})
```

**Wheel material tests:**
```typescript
// materials/wheelMaterial.test.ts
import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { createWheelMaterial, updateWheelMaterialColor } from './wheelMaterial'

describe('Wheel Material', () => {
  it('creates material with specified color', () => {
    const material = createWheelMaterial('#000000')
    expect(material.color.getHexString()).toBe('000000')
  })

  it('has higher metalness than body (wheels are metal)', () => {
    const wheelMaterial = createWheelMaterial('#000000')
    // Wheel metalness should be high
    expect(wheelMaterial.metalness).toBeGreaterThanOrEqual(0.7)
  })

  it('updates color in place', () => {
    const material = createWheelMaterial('#000000')
    updateWheelMaterialColor(material, '#d4af37') // Gold
    expect(material.color.getHexString()).toBe('d4af37')
  })
})
```

**Store tests for wheel color:**
```typescript
// stores/carConfigStore.test.ts (additional tests)
describe('carConfigStore - wheel color', () => {
  beforeEach(() => {
    useCarConfigStore.getState().resetConfig()
  })

  it('has default wheel color', () => {
    const { config } = useCarConfigStore.getState()
    expect(config.wheelColor).toMatch(/^#[0-9a-f]{6}$/i)
  })

  it('updates wheel color', () => {
    useCarConfigStore.getState().setConfig({ wheelColor: '#d4af37' })
    expect(useCarConfigStore.getState().config.wheelColor).toBe('#d4af37')
  })

  it('wheel color is independent of body color', () => {
    useCarConfigStore.getState().setConfig({
      bodyColor: '#ff0000',
      wheelColor: '#000000',
    })

    useCarConfigStore.getState().setConfig({ bodyColor: '#00ff00' })

    // Wheel color should be unchanged
    expect(useCarConfigStore.getState().config.wheelColor).toBe('#000000')
  })
})
```

## Dependencies

- R0-11: Set Up Testing Framework
- R7-01: Identify Wheel Meshes
- R7-02: Create Wheel Material
