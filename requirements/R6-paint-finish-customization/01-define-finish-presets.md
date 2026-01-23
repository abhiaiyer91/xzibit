# Task: Define Finish Material Presets

**Category:** Frontend

## Description

Define material property presets for each paint finish type (gloss, matte, metallic). These presets control how light interacts with the surface to create distinct visual appearances.

## Acceptance Criteria

- [ ] Gloss preset is defined (shiny, reflective)
- [ ] Matte preset is defined (flat, non-reflective)
- [ ] Metallic preset is defined (sparkly, highly reflective)
- [ ] Presets are stored in a constants file
- [ ] Each preset defines metalness, roughness, and envMapIntensity

## Implementation Details

```typescript
// constants/finishPresets.ts
import type { BodyFinish } from '@xzibit/shared'

interface FinishPreset {
  metalness: number
  roughness: number
  envMapIntensity: number
  // Optional: could add clearcoat for more realism
  clearcoat?: number
  clearcoatRoughness?: number
}

export const FINISH_PRESETS: Record<BodyFinish, FinishPreset> = {
  gloss: {
    metalness: 0.4,
    roughness: 0.2,        // Low roughness = shiny
    envMapIntensity: 1.0,
  },
  matte: {
    metalness: 0.0,
    roughness: 0.9,        // High roughness = flat
    envMapIntensity: 0.3,  // Less environment reflection
  },
  metallic: {
    metalness: 0.9,        // High metalness = metallic sparkle
    roughness: 0.3,
    envMapIntensity: 1.2,  // Strong reflections
  },
}
```

**Material science notes:**
- **Roughness**: 0 = mirror, 1 = completely diffuse
- **Metalness**: 0 = dielectric (plastic/paint), 1 = pure metal
- **envMapIntensity**: How much environment is reflected

**Gloss**: Low roughness, moderate metalness (typical car paint)
**Matte**: High roughness, low metalness (flat paint, no shine)
**Metallic**: Low roughness, high metalness (metal flake paint)

## Dependencies

- R0-04: Set Up Shared Types Package (for BodyFinish type)
