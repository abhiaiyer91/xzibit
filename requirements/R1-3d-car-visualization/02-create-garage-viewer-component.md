# Task: Create GarageViewer Component

**Category:** Frontend

## Description

Create the main 3D viewer component that houses the Three.js canvas. This is the container component that sets up the 3D rendering context and will hold all scene elements.

## Acceptance Criteria

- [ ] `GarageViewer.tsx` component is created
- [ ] Component renders a React Three Fiber `<Canvas>`
- [ ] Canvas fills its container (responsive)
- [ ] Canvas has correct pixel ratio for sharp rendering
- [ ] Basic camera is positioned
- [ ] Component accepts children for scene elements
- [ ] No console errors or warnings

## Implementation Details

```
packages/client/src/components/GarageViewer/
├── GarageViewer.tsx    # Main component
└── index.ts            # Re-export
```

```tsx
// GarageViewer.tsx
import { Canvas } from '@react-three/fiber'

interface GarageViewerProps {
  children?: React.ReactNode
}

export function GarageViewer({ children }: GarageViewerProps) {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [5, 2, 5], fov: 45 }}
        dpr={[1, 2]} // Pixel ratio for retina
        gl={{ antialias: true }}
      >
        {children}
      </Canvas>
    </div>
  )
}
```

## Dependencies

- R0-07: Install 3D Dependencies
- R0-05: Configure Tailwind (for styling)
