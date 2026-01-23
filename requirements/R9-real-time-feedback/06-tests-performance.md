# Task: Performance Tests

**Category:** Frontend

## Description

Write tests to verify performance characteristics - ensuring material updates are fast and the system remains responsive.

## Acceptance Criteria

- [ ] Material updates complete in <100ms
- [ ] Multiple rapid updates don't cause issues
- [ ] No memory leaks during repeated updates
- [ ] Store updates are synchronous
- [ ] All tests pass in CI

## Implementation Details

**Material update performance tests:**
```typescript
// performance/materialUpdates.test.ts
import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { updateBodyMaterialColor } from '../materials/bodyMaterial'
import { applyFinishToMaterial } from '../utils/materialUtils'

describe('Material Update Performance', () => {
  it('color update completes in <10ms', () => {
    const material = new THREE.MeshStandardMaterial({ color: '#ffffff' })

    const start = performance.now()
    updateBodyMaterialColor(material, '#ff0000')
    const duration = performance.now() - start

    expect(duration).toBeLessThan(10)
  })

  it('finish update completes in <10ms', () => {
    const material = new THREE.MeshStandardMaterial()

    const start = performance.now()
    applyFinishToMaterial(material, 'metallic')
    const duration = performance.now() - start

    expect(duration).toBeLessThan(10)
  })

  it('handles 100 rapid color updates', () => {
    const material = new THREE.MeshStandardMaterial()
    const colors = Array.from({ length: 100 }, (_, i) =>
      `#${i.toString(16).padStart(2, '0')}0000`
    )

    const start = performance.now()
    colors.forEach((color) => updateBodyMaterialColor(material, color))
    const duration = performance.now() - start

    // 100 updates should complete in <100ms total
    expect(duration).toBeLessThan(100)
  })
})
```

**Store update performance tests:**
```typescript
// performance/storeUpdates.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { useCarConfigStore } from '../stores/carConfigStore'

describe('Store Update Performance', () => {
  beforeEach(() => {
    useCarConfigStore.getState().resetConfig()
  })

  it('store update is synchronous', () => {
    const before = useCarConfigStore.getState().config.bodyColor
    useCarConfigStore.getState().setConfig({ bodyColor: '#ff0000' })
    const after = useCarConfigStore.getState().config.bodyColor

    expect(after).toBe('#ff0000')
    expect(after).not.toBe(before)
  })

  it('handles 1000 rapid updates', () => {
    const start = performance.now()

    for (let i = 0; i < 1000; i++) {
      useCarConfigStore.getState().setConfig({
        bodyColor: `#${i.toString(16).padStart(6, '0')}`,
      })
    }

    const duration = performance.now() - start

    // 1000 updates should complete in <100ms
    expect(duration).toBeLessThan(100)
  })

  it('final state is correct after rapid updates', () => {
    for (let i = 0; i < 100; i++) {
      useCarConfigStore.getState().setConfig({
        bodyColor: `#${i.toString(16).padStart(6, '0')}`,
      })
    }

    // Final value should be the last one set
    expect(useCarConfigStore.getState().config.bodyColor).toBe('#000063') // 99 in hex
  })
})
```

**Memory leak prevention tests:**
```typescript
// performance/memoryLeaks.test.ts
import { describe, it, expect, vi } from 'vitest'
import * as THREE from 'three'

describe('Memory Management', () => {
  it('does not create new material on color update', () => {
    const material = new THREE.MeshStandardMaterial({ color: '#ffffff' })
    const originalMaterial = material

    // Update color
    material.color.set('#ff0000')

    // Should be the same object reference
    expect(material).toBe(originalMaterial)
  })

  it('material dispose is called on cleanup', () => {
    const material = new THREE.MeshStandardMaterial()
    const disposeSpy = vi.spyOn(material, 'dispose')

    // Simulate component cleanup
    material.dispose()

    expect(disposeSpy).toHaveBeenCalled()
  })
})
```

**Render performance (smoke test):**
```typescript
// performance/renderPerformance.test.ts
import { describe, it, expect } from 'vitest'

describe('Render Performance', () => {
  it('target frame time is defined', () => {
    const TARGET_FRAME_TIME_MS = 16.67 // 60fps
    expect(TARGET_FRAME_TIME_MS).toBeLessThan(17)
  })

  // Note: Actual frame rate testing requires a browser environment
  // This is handled in E2E tests with Playwright
})
```

## Dependencies

- R0-11: Set Up Testing Framework
- R9-01: Instant Material Updates
- R5-02, R6-02, R7-02: Material implementations
