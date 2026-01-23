# Task: Tests for Paint Finish Customization

**Category:** Frontend

## Description

Write tests to verify paint finish customization works correctly - preset values, material property updates, and store integration.

## Acceptance Criteria

- [ ] All finish presets are defined
- [ ] Presets have valid material properties
- [ ] Material properties update correctly
- [ ] Store updates correctly
- [ ] All tests pass in CI

## Implementation Details

**Finish preset tests:**
```typescript
// constants/finishPresets.test.ts
import { describe, it, expect } from 'vitest'
import { FINISH_PRESETS } from './finishPresets'

describe('Finish Presets', () => {
  it('has all required finish types', () => {
    expect(FINISH_PRESETS.gloss).toBeDefined()
    expect(FINISH_PRESETS.matte).toBeDefined()
    expect(FINISH_PRESETS.metallic).toBeDefined()
  })

  it('gloss has low roughness (shiny)', () => {
    expect(FINISH_PRESETS.gloss.roughness).toBeLessThan(0.5)
  })

  it('matte has high roughness (flat)', () => {
    expect(FINISH_PRESETS.matte.roughness).toBeGreaterThan(0.5)
  })

  it('metallic has high metalness', () => {
    expect(FINISH_PRESETS.metallic.metalness).toBeGreaterThan(0.5)
  })

  it('all presets have valid roughness values (0-1)', () => {
    Object.values(FINISH_PRESETS).forEach((preset) => {
      expect(preset.roughness).toBeGreaterThanOrEqual(0)
      expect(preset.roughness).toBeLessThanOrEqual(1)
    })
  })

  it('all presets have valid metalness values (0-1)', () => {
    Object.values(FINISH_PRESETS).forEach((preset) => {
      expect(preset.metalness).toBeGreaterThanOrEqual(0)
      expect(preset.metalness).toBeLessThanOrEqual(1)
    })
  })
})
```

**Apply finish tests:**
```typescript
// utils/materialUtils.test.ts
import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { applyFinishToMaterial } from './materialUtils'
import { FINISH_PRESETS } from '../constants/finishPresets'

describe('applyFinishToMaterial', () => {
  it('applies gloss preset', () => {
    const material = new THREE.MeshStandardMaterial()
    applyFinishToMaterial(material, 'gloss')

    expect(material.roughness).toBe(FINISH_PRESETS.gloss.roughness)
    expect(material.metalness).toBe(FINISH_PRESETS.gloss.metalness)
  })

  it('applies matte preset', () => {
    const material = new THREE.MeshStandardMaterial()
    applyFinishToMaterial(material, 'matte')

    expect(material.roughness).toBe(FINISH_PRESETS.matte.roughness)
    expect(material.metalness).toBe(FINISH_PRESETS.matte.metalness)
  })

  it('applies metallic preset', () => {
    const material = new THREE.MeshStandardMaterial()
    applyFinishToMaterial(material, 'metallic')

    expect(material.roughness).toBe(FINISH_PRESETS.metallic.roughness)
    expect(material.metalness).toBe(FINISH_PRESETS.metallic.metalness)
  })

  it('preserves color when changing finish', () => {
    const material = new THREE.MeshStandardMaterial({ color: '#ff0000' })
    const originalColor = material.color.getHexString()

    applyFinishToMaterial(material, 'matte')

    expect(material.color.getHexString()).toBe(originalColor)
  })

  it('handles invalid finish gracefully', () => {
    const material = new THREE.MeshStandardMaterial()

    // Should default to gloss, not throw
    expect(() => {
      applyFinishToMaterial(material, 'invalid' as any)
    }).not.toThrow()
  })
})
```

**Store tests for finish:**
```typescript
// stores/carConfigStore.test.ts (additional tests)
describe('carConfigStore - body finish', () => {
  beforeEach(() => {
    useCarConfigStore.getState().resetConfig()
  })

  it('has default body finish', () => {
    const { config } = useCarConfigStore.getState()
    expect(['gloss', 'matte', 'metallic']).toContain(config.bodyFinish)
  })

  it('updates body finish', () => {
    useCarConfigStore.getState().setConfig({ bodyFinish: 'matte' })
    expect(useCarConfigStore.getState().config.bodyFinish).toBe('matte')
  })

  it('preserves color when updating finish', () => {
    useCarConfigStore.getState().setConfig({ bodyColor: '#ff0000' })
    useCarConfigStore.getState().setConfig({ bodyFinish: 'metallic' })

    expect(useCarConfigStore.getState().config.bodyColor).toBe('#ff0000')
  })
})
```

## Dependencies

- R0-11: Set Up Testing Framework
- R6-01: Define Finish Presets
- R6-02: Apply Finish to Material
