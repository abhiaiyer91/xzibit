# Task: Implement Orbit Camera Controls

**Category:** Frontend

## Description

Add orbit controls so users can rotate around the car to view it from any angle. This is essential for the configurator experience - users need to see their color choices from all sides.

## Acceptance Criteria

- [ ] OrbitControls from drei is integrated
- [ ] User can rotate around the car (left-click drag)
- [ ] User can pan the view (right-click drag)
- [ ] User can zoom in/out (scroll wheel)
- [ ] Controls have smooth damping (feels premium)
- [ ] Vertical rotation is limited (can't go below floor)
- [ ] Zoom has min/max limits (can't zoom inside car or too far out)
- [ ] Controls auto-rotate when idle (optional, can be disabled)

## Implementation Details

```tsx
// Within the Canvas
import { OrbitControls } from '@react-three/drei'

<OrbitControls
  enableDamping
  dampingFactor={0.05}
  minPolarAngle={Math.PI / 4}    // Don't go too high
  maxPolarAngle={Math.PI / 2.1}  // Don't go below ground
  minDistance={3}                 // Don't zoom too close
  maxDistance={10}                // Don't zoom too far
  target={[0, 0.5, 0]}           // Look at car center
/>
```

**Feel tuning:**
- Damping makes rotation feel smooth and premium
- Polar angle limits prevent disorienting views
- Distance limits keep the car as the focus

## Dependencies

- R1-02: Create GarageViewer Component
- R1-03: Load Car Model (to test with)
