# Task: Load and Render Car Model

**Category:** Frontend

## Description

Create a component that loads the Porsche 911 GLTF model and renders it in the scene. This component will handle the async loading and display the car in its default state.

## Acceptance Criteria

- [ ] `CarModel.tsx` component is created
- [ ] GLTF model loads successfully using `useGLTF` hook
- [ ] Model renders in the scene at correct scale
- [ ] Model is centered in the scene
- [ ] Loading state is handled (doesn't crash while loading)
- [ ] Model preloading is configured for faster subsequent loads

## Implementation Details

```tsx
// CarModel.tsx
import { useGLTF } from '@react-three/drei'

export function CarModel() {
  const { scene } = useGLTF('/models/porsche-911.glb')

  return <primitive object={scene} />
}

// Preload the model
useGLTF.preload('/models/porsche-911.glb')
```

**Important considerations:**
- Model scale may need adjustment depending on the source
- Model position may need centering (some models aren't at origin)
- Keep a reference to the scene for later material manipulation

## Dependencies

- R1-01: Source Porsche 911 Model
- R1-02: Create GarageViewer Component
