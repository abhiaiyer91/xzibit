# Task: Tests for 3D Car Visualization

**Category:** Frontend

## Description

Write tests to verify the 3D visualization components work correctly. Due to WebGL limitations in test environments, we focus on component mounting, props, and mocked behavior rather than actual rendering.

## Acceptance Criteria

- [ ] GarageViewer component mounts without errors
- [ ] CarModel component mounts without errors
- [ ] Model loading hook works (mocked)
- [ ] Orbit controls are present
- [ ] Camera configuration is correct
- [ ] All tests pass in CI

## Implementation Details

**GarageViewer tests:**
```typescript
// components/GarageViewer/GarageViewer.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { GarageViewer } from './GarageViewer'

// Mock React Three Fiber
vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="canvas">{children}</div>
  ),
}))

vi.mock('@react-three/drei', () => ({
  OrbitControls: () => <div data-testid="orbit-controls" />,
  Environment: () => null,
  useGLTF: () => ({
    scene: { traverse: vi.fn() },
  }),
}))

describe('GarageViewer', () => {
  it('renders canvas container', () => {
    render(<GarageViewer />)
    expect(screen.getByTestId('canvas')).toBeInTheDocument()
  })

  it('includes orbit controls', () => {
    render(<GarageViewer />)
    expect(screen.getByTestId('orbit-controls')).toBeInTheDocument()
  })
})
```

**CarModel tests:**
```typescript
// components/GarageViewer/CarModel.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'

// Test the mesh finding logic separately
import { getBodyMeshes, getWheelMeshes } from '../../utils/meshUtils'
import * as THREE from 'three'

describe('Mesh utilities', () => {
  let mockScene: THREE.Object3D

  beforeEach(() => {
    mockScene = new THREE.Object3D()

    const bodyMesh = new THREE.Mesh()
    bodyMesh.name = 'Body_Main'
    mockScene.add(bodyMesh)

    const wheelMesh = new THREE.Mesh()
    wheelMesh.name = 'Wheel_FL'
    mockScene.add(wheelMesh)
  })

  it('finds body meshes by name pattern', () => {
    const meshes = getBodyMeshes(mockScene)
    expect(meshes).toHaveLength(1)
    expect(meshes[0].name).toBe('Body_Main')
  })

  it('finds wheel meshes by name pattern', () => {
    const meshes = getWheelMeshes(mockScene)
    expect(meshes).toHaveLength(1)
    expect(meshes[0].name).toBe('Wheel_FL')
  })
})
```

**Model loading integration test:**
```typescript
// integration/modelLoading.test.ts
import { describe, it, expect, vi } from 'vitest'

describe('Model Loading', () => {
  it('model file exists in public folder', async () => {
    // This test verifies the model file is in place
    const fs = await import('fs')
    const path = await import('path')

    const modelPath = path.resolve(__dirname, '../../public/models/porsche-911.glb')
    const exists = fs.existsSync(modelPath)

    expect(exists).toBe(true)
  })
})
```

## Dependencies

- R0-11: Set Up Testing Framework
- R1-02: Create GarageViewer Component
- R1-03: Load Car Model
