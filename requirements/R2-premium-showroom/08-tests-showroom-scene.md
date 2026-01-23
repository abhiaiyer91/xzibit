# Task: Tests for Showroom Scene

**Category:** Frontend

## Description

Write tests for the showroom/garage scene components - lighting, floor, environment setup. Focus on configuration and component structure rather than visual output.

## Acceptance Criteria

- [ ] GarageScene component mounts without errors
- [ ] Lighting component provides expected lights
- [ ] Floor component renders with correct properties
- [ ] Scene background color is configured
- [ ] All tests pass in CI

## Implementation Details

**GarageScene tests:**
```typescript
// components/GarageViewer/GarageScene.test.tsx
import { render } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { GarageScene } from './GarageScene'

vi.mock('@react-three/fiber', () => ({
  useThree: () => ({
    scene: { background: null, fog: null },
  }),
}))

vi.mock('@react-three/drei', () => ({
  MeshReflectorMaterial: () => null,
  Environment: () => null,
}))

describe('GarageScene', () => {
  it('renders without crashing', () => {
    // GarageScene contains Three.js elements, test in isolation
    expect(() => render(<GarageScene />)).not.toThrow()
  })
})
```

**Lighting configuration tests:**
```typescript
// components/GarageViewer/Lighting.test.tsx
import { describe, it, expect } from 'vitest'
import { LIGHTING_CONFIG } from '../../constants/sceneConfig'

describe('Lighting Configuration', () => {
  it('has key light configured', () => {
    expect(LIGHTING_CONFIG.keyLight).toBeDefined()
    expect(LIGHTING_CONFIG.keyLight.intensity).toBeGreaterThan(0)
  })

  it('has fill light configured', () => {
    expect(LIGHTING_CONFIG.fillLight).toBeDefined()
    expect(LIGHTING_CONFIG.fillLight.intensity).toBeLessThan(
      LIGHTING_CONFIG.keyLight.intensity
    )
  })

  it('has ambient light for base illumination', () => {
    expect(LIGHTING_CONFIG.ambient).toBeDefined()
    expect(LIGHTING_CONFIG.ambient.intensity).toBeGreaterThan(0)
  })
})
```

**Scene constants tests:**
```typescript
// constants/sceneConfig.test.ts
import { describe, it, expect } from 'vitest'
import { SCENE_CONFIG } from './sceneConfig'

describe('Scene Configuration', () => {
  it('has dark background color', () => {
    expect(SCENE_CONFIG.backgroundColor).toMatch(/^#[0-9a-f]{6}$/i)
    // Should be a dark color (low RGB values)
    const hex = SCENE_CONFIG.backgroundColor.slice(1)
    const r = parseInt(hex.slice(0, 2), 16)
    const g = parseInt(hex.slice(2, 4), 16)
    const b = parseInt(hex.slice(4, 6), 16)
    expect(r).toBeLessThan(50)
    expect(g).toBeLessThan(50)
    expect(b).toBeLessThan(50)
  })

  it('has fog configured', () => {
    expect(SCENE_CONFIG.fog.near).toBeGreaterThan(0)
    expect(SCENE_CONFIG.fog.far).toBeGreaterThan(SCENE_CONFIG.fog.near)
  })
})
```

## Dependencies

- R0-11: Set Up Testing Framework
- R2-01: Create GarageScene Component
- R2-04: Set Up Scene Lighting
