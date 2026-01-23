# Task: Create Car Configuration Store

**Category:** Frontend

## Description

Create a Zustand store to hold the current car configuration state. This store will be the source of truth for body color, finish, and wheel color, and will be read by the 3D renderer to update materials.

## Acceptance Criteria

- [ ] `carConfigStore.ts` is created
- [ ] Store holds CarConfig object with all properties
- [ ] Store has action to update partial config
- [ ] Store has action to reset to defaults
- [ ] Store initializes with sensible defaults
- [ ] Store is properly typed with TypeScript

## Implementation Details

```typescript
// stores/carConfigStore.ts
import { create } from 'zustand'
import type { CarConfig } from '@xzibit/shared'

const DEFAULT_CONFIG: CarConfig = {
  bodyColor: '#ffffff',      // White
  bodyFinish: 'gloss',
  wheelColor: '#1a1a1a',     // Near black
}

interface CarConfigStore {
  config: CarConfig

  setConfig: (updates: Partial<CarConfig>) => void
  resetConfig: () => void
}

export const useCarConfigStore = create<CarConfigStore>((set) => ({
  config: DEFAULT_CONFIG,

  setConfig: (updates) =>
    set((state) => ({
      config: { ...state.config, ...updates },
    })),

  resetConfig: () => set({ config: DEFAULT_CONFIG }),
}))
```

**Usage in components:**
```tsx
// Reading config
const { config } = useCarConfigStore()
console.log(config.bodyColor) // "#ffffff"

// Updating config
const { setConfig } = useCarConfigStore()
setConfig({ bodyColor: '#ff0000' }) // Only updates bodyColor
```

## Dependencies

- R0-08: Install Zustand
- R0-04: Set Up Shared Types Package
