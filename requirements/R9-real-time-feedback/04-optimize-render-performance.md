# Task: Optimize Render Performance

**Category:** Frontend

## Description

Ensure the 3D scene renders smoothly at 60fps on target hardware. Identify and fix any performance bottlenecks.

## Acceptance Criteria

- [ ] Scene maintains 60fps during idle
- [ ] Scene maintains 60fps during orbit
- [ ] Scene maintains 60fps during material changes
- [ ] No memory leaks during extended use
- [ ] Performance is acceptable on mid-range laptops

## Implementation Details

**Performance checklist:**

1. **Limit shadow map size:**
```typescript
shadow-mapSize={[1024, 1024]} // Not 4096
```

2. **Use appropriate reflection resolution:**
```typescript
<MeshReflectorMaterial resolution={1024} /> // Not 2048
```

3. **Limit pixel ratio:**
```typescript
<Canvas dpr={[1, 2]}> // Cap at 2x
```

4. **Dispose unused resources:**
```typescript
useEffect(() => {
  return () => {
    material.dispose()
    geometry.dispose()
  }
}, [])
```

5. **Use `useMemo` for expensive calculations:**
```typescript
const bodyMeshes = useMemo(() => getBodyMeshes(scene), [scene])
```

6. **Avoid re-renders:**
```typescript
// Use zustand selectors to prevent unnecessary re-renders
const bodyColor = useCarConfigStore((state) => state.config.bodyColor)
```

**Performance monitoring:**
```typescript
import { useFrame } from '@react-three/fiber'
import { Perf } from 'r3f-perf'

// Add during development
<Perf position="top-left" />
```

**Target metrics:**
- 60fps (16.67ms per frame)
- <100MB GPU memory
- No jank during interactions

## Dependencies

- R1-02: Create GarageViewer Component
- R2 tasks: All showroom tasks
