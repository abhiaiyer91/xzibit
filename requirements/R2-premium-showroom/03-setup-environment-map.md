# Task: Set Up Environment Map (HDRI)

**Category:** Frontend

## Description

Add an HDRI environment map for realistic reflections on the car's body. When you look at a real car, you see the world reflected in its paint. An environment map simulates this and is essential for metallic/gloss finishes to look good.

## Acceptance Criteria

- [ ] HDRI environment map is loaded
- [ ] Car body shows environment reflections
- [ ] Environment suits a studio/showroom (not outdoor landscape)
- [ ] Environment map file is reasonably sized (<5MB)
- [ ] Background is NOT the HDRI (we want dark background, just reflections)

## Implementation Details

Use drei's `Environment` component:

```tsx
import { Environment } from '@react-three/drei'

// Option 1: Use a preset
<Environment preset="studio" background={false} />

// Option 2: Load custom HDRI
<Environment files="/hdri/studio.hdr" background={false} />
```

**Preset options in drei:**
- `studio` - Clean studio lighting (recommended)
- `city` - Urban environment
- `sunset` - Warm outdoor
- `warehouse` - Industrial

**For custom HDRI:**
- Source from Poly Haven (free, CC0): https://polyhaven.com/hdris
- Look for "studio", "photo studio", or "garage" themed
- Download at 1K or 2K resolution (balance quality/size)
- Place in `public/hdri/`

**Key setting:**
- `background={false}` - Only use for reflections, don't show as background

## Dependencies

- R2-01: Create GarageScene Component
- R1-03: Load Car Model
