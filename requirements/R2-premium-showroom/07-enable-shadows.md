# Task: Enable Shadow Rendering

**Category:** Frontend

## Description

Enable shadows so the car casts a shadow on the floor. This is crucial for grounding the car in the scene - without a shadow, it looks like it's floating.

## Acceptance Criteria

- [ ] Shadow rendering is enabled on the Canvas
- [ ] Car casts a shadow onto the floor
- [ ] Shadow is soft, not hard-edged
- [ ] Shadow quality is reasonable (no obvious pixelation)
- [ ] Performance remains acceptable

## Implementation Details

**Enable shadows on Canvas:**
```tsx
<Canvas shadows>
  {/* ... */}
</Canvas>
```

**Configure shadow-casting light:**
```tsx
<directionalLight
  castShadow
  position={[5, 5, 5]}
  intensity={1}
  shadow-mapSize={[2048, 2048]}  // Higher = sharper shadow
  shadow-camera-far={50}
  shadow-camera-left={-10}
  shadow-camera-right={10}
  shadow-camera-top={10}
  shadow-camera-bottom={-10}
>
  {/* Shadow camera helper for debugging */}
  {/* <cameraHelper args={[light.shadow.camera]} /> */}
</directionalLight>
```

**Configure car to cast shadows:**
```tsx
// If using primitive
<primitive object={scene} castShadow />

// Or traverse and enable on all meshes
scene.traverse((child) => {
  if (child.isMesh) {
    child.castShadow = true
  }
})
```

**Configure floor to receive shadows:**
```tsx
<mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
  <planeGeometry args={[50, 50]} />
  <MeshReflectorMaterial receiveShadow ... />
</mesh>
```

**Performance note:**
Shadow maps are expensive. Start with 1024x1024 and increase only if quality is unacceptable.

## Dependencies

- R2-02: Create Reflective Floor
- R2-04: Set Up Scene Lighting
- R1-03: Load Car Model
