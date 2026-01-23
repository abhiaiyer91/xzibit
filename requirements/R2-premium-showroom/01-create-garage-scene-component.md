# Task: Create GarageScene Component

**Category:** Frontend

## Description

Create a component that encapsulates all the environment elements of the garage/showroom scene - floor, background, environment map, etc. This separates the "stage" from the "car" for cleaner organization.

## Acceptance Criteria

- [ ] `GarageScene.tsx` component is created
- [ ] Component is separate from car model (composition)
- [ ] Scene elements are grouped logically
- [ ] Component can be easily tweaked without touching car code
- [ ] Renders without errors when added to Canvas

## Implementation Details

```
packages/client/src/components/GarageViewer/
├── GarageViewer.tsx    # Main container
├── GarageScene.tsx     # Environment (floor, lights, etc.)
├── CarModel.tsx        # The car
└── index.ts
```

```tsx
// GarageScene.tsx
export function GarageScene() {
  return (
    <group>
      {/* Floor will go here */}
      {/* Lighting will go here */}
      {/* Environment map will go here */}
    </group>
  )
}
```

Usage in GarageViewer:
```tsx
<Canvas>
  <GarageScene />
  <CarModel />
  <OrbitControls />
</Canvas>
```

## Dependencies

- R1-02: Create GarageViewer Component
