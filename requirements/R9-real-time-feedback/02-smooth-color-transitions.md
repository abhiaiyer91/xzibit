# Task: Add Smooth Color Transitions

**Category:** Frontend

## Description

Optionally add smooth color transitions when colors change, rather than instant snaps. This creates a more polished feel but should be subtle and fast.

## Acceptance Criteria

- [ ] Colors transition smoothly over ~200ms
- [ ] Transition is optional (can be disabled)
- [ ] Transition doesn't feel slow or laggy
- [ ] Works with multiple rapid changes (doesn't queue up)
- [ ] Interrupting a transition starts a new one immediately

## Implementation Details

**Using useFrame for smooth interpolation:**
```typescript
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function CarModel() {
  const { config } = useCarConfigStore()
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)
  const targetColor = useRef(new THREE.Color(config.bodyColor))
  const currentColor = useRef(new THREE.Color(config.bodyColor))

  // Update target when config changes
  useEffect(() => {
    targetColor.current.set(config.bodyColor)
  }, [config.bodyColor])

  // Animate toward target
  useFrame(() => {
    if (materialRef.current) {
      // Lerp factor: higher = faster transition
      currentColor.current.lerp(targetColor.current, 0.15)
      materialRef.current.color.copy(currentColor.current)
    }
  })

  // ...
}
```

**Alternative: CSS-style transition timing:**
```typescript
import { useSpring, animated } from '@react-spring/three'

function AnimatedMaterial({ color, ...props }) {
  const springs = useSpring({
    color,
    config: { duration: 200 }
  })

  return (
    <animated.meshStandardMaterial
      color={springs.color}
      {...props}
    />
  )
}
```

**Note:** For MVP, instant changes are fine. Smooth transitions are polish.

## Dependencies

- R5-03: Apply Color from Store
- R0-07: Install 3D Dependencies
