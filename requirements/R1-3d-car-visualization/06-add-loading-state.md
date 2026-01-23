# Task: Add Model Loading State

**Category:** Frontend

## Description

Implement a loading state that displays while the 3D model is being fetched and parsed. This prevents a jarring experience where the user sees an empty scene, and sets expectations that something is happening.

## Acceptance Criteria

- [ ] Loading indicator appears while model is loading
- [ ] Loading indicator matches premium aesthetic
- [ ] Smooth transition from loading to loaded state
- [ ] No flash of empty content
- [ ] Works with React Suspense

## Implementation Details

Use React Suspense with a custom fallback:

```tsx
// LoadingScreen.tsx
export function LoadingScreen() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-garage-bg">
      <div className="text-garage-text">
        <div className="animate-pulse">Loading your Porsche...</div>
      </div>
    </div>
  )
}

// In GarageViewer.tsx
import { Suspense } from 'react'

<Canvas>
  <Suspense fallback={<LoadingFallback />}>
    <CarModel />
    {/* other scene elements */}
  </Suspense>
</Canvas>
```

**For in-canvas fallback:**
```tsx
// Html from drei allows 2D content in 3D space
import { Html } from '@react-three/drei'

function LoadingFallback() {
  return (
    <Html center>
      <div className="text-white">Loading...</div>
    </Html>
  )
}
```

## Dependencies

- R1-03: Load Car Model
- R0-05: Configure Tailwind
