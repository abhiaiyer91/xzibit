# Task: Set Up Scene Lighting

**Category:** Frontend

## Description

Create a professional lighting setup that makes the car look good from all angles. Good lighting is what separates a "3D model viewer" from a "premium showroom experience."

## Acceptance Criteria

- [ ] Key light illuminates the car's main features
- [ ] Fill light prevents harsh shadows
- [ ] Rim/back light adds edge definition
- [ ] Lighting looks good as camera orbits (all angles)
- [ ] Lights don't create harsh hotspots on the car
- [ ] Overall mood is premium/aspirational, not clinical

## Implementation Details

Create a dedicated Lighting component:

```tsx
// Lighting.tsx
export function Lighting() {
  return (
    <>
      {/* Ambient - base illumination */}
      <ambientLight intensity={0.2} />

      {/* Key light - main illumination from front-top */}
      <directionalLight
        position={[5, 5, 5]}
        intensity={1}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Fill light - soften shadows from opposite side */}
      <directionalLight
        position={[-5, 3, -5]}
        intensity={0.4}
        color="#b4c7ff" // Slight cool tint
      />

      {/* Rim light - edge definition from behind */}
      <directionalLight
        position={[0, 2, -5]}
        intensity={0.6}
        color="#ffffff"
      />

      {/* Soft top light for overall fill */}
      <hemisphereLight
        color="#ffffff"
        groundColor="#444444"
        intensity={0.3}
      />
    </>
  )
}
```

**Lighting principles:**
- Key light: Brightest, creates main shadows, defines form
- Fill light: Softer, fills in shadows, often slightly colored
- Rim light: Creates edge separation from background
- Ambient/hemisphere: Ensures no areas are pure black

## Dependencies

- R2-01: Create GarageScene Component
- R1-03: Load Car Model (to see lighting effect)
