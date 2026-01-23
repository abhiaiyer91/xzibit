# Task: Ensure Instant Material Updates

**Category:** Frontend

## Description

Verify and optimize that material changes (color, finish) apply instantly without any perceptible delay. The visual feedback should feel immediate.

## Acceptance Criteria

- [ ] Color changes render in <100ms
- [ ] Finish changes render in <100ms
- [ ] No visible flicker during updates
- [ ] No frame drops during transitions
- [ ] Works on mid-range hardware

## Implementation Details

**Key optimization principles:**

1. **Reuse materials, don't recreate:**
```typescript
// Good - update existing
material.color.set(newColor)

// Bad - recreate material
mesh.material = new THREE.MeshStandardMaterial({ color: newColor })
```

2. **Use direct property updates:**
```typescript
// THREE.Color has a .set() method that's optimized
material.color.set('#ff0000')

// For numeric properties, direct assignment is fine
material.roughness = 0.5
material.metalness = 0.8
```

3. **Batch related updates:**
```typescript
// Good - update all properties, then flag once
material.metalness = preset.metalness
material.roughness = preset.roughness
material.envMapIntensity = preset.envMapIntensity
material.needsUpdate = true // Only once

// Avoid - multiple needsUpdate calls
```

4. **Don't clone scenes unnecessarily:**
```typescript
// Keep a reference to the original scene
const { scene } = useGLTF('/model.glb')
// Modify materials in place, don't clone
```

**Testing:**
- Use React DevTools profiler to check re-renders
- Use browser Performance tab to check frame timing
- Test on slower hardware/throttled CPU

## Dependencies

- R5-03: Apply Color from Store
- R6-03: React to Finish Changes
- R7-03: Apply Wheel Color from Store
