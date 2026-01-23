# Task: Configure Default Camera Position

**Category:** Frontend

## Description

Set up the default camera position and field of view to present the car in its best light when the page first loads. First impressions matter - the default view should be the "hero shot."

## Acceptance Criteria

- [ ] Camera starts at a flattering 3/4 front view
- [ ] Field of view is appropriate (not too wide/fish-eye, not too narrow)
- [ ] Camera height is slightly above car level (not eye-level with wheels)
- [ ] Car is framed well with some breathing room
- [ ] Camera position is configurable via props (for future presets)

## Implementation Details

**Recommended default position:**
- Position: Front-right quarter view
- Height: Slightly above hood level
- Distance: Shows full car with some margin
- FOV: 45-50 degrees (natural perspective)

```tsx
const DEFAULT_CAMERA = {
  position: [4, 1.5, 4] as const,  // x, y, z
  fov: 45,
  near: 0.1,
  far: 100,
}

<Canvas camera={DEFAULT_CAMERA}>
```

**Testing:**
- View should feel like a professional car photo
- Car should be the clear focal point
- Environment should be visible but not dominating

## Dependencies

- R1-02: Create GarageViewer Component
- R1-03: Load Car Model
