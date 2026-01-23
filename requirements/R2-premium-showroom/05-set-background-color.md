# Task: Set Dark Background Color

**Category:** Frontend

## Description

Set the scene background to a dark color that matches our premium showroom aesthetic. The background should be nearly black to make the car pop, but not pure black (which can look flat).

## Acceptance Criteria

- [ ] Background is a dark, near-black color
- [ ] Background is not pure #000000 (too flat)
- [ ] Background blends well with the floor
- [ ] No visible seam between floor and background
- [ ] Canvas background matches (no white flash on load)

## Implementation Details

```tsx
// Option 1: Set on Canvas
<Canvas
  gl={{ antialias: true }}
  style={{ background: '#0a0a0a' }}
>
  <color attach="background" args={['#0a0a0a']} />
  {/* ... */}
</Canvas>

// Option 2: Use drei's Scene background
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'

function Background() {
  const { scene } = useThree()
  scene.background = new THREE.Color('#0a0a0a')
  return null
}
```

**Color options:**
- `#0a0a0a` - Very dark gray (recommended)
- `#0d0d0d` - Slightly lighter
- `#141414` - Subtle warmth

**Also update:**
- The HTML page background (index.html or wrapper div)
- This prevents white flash before canvas renders

```css
body {
  background: #0a0a0a;
}
```

## Dependencies

- R2-01: Create GarageScene Component
- R0-05: Configure Tailwind
