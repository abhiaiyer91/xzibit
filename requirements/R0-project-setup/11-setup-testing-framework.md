# Task: Set Up Testing Framework

**Category:** Infrastructure

## Description

Configure testing infrastructure for both client and server packages. We need unit tests, component tests, and integration tests to verify functionality without manual testing.

## Acceptance Criteria

- [ ] Vitest is installed and configured for both packages
- [ ] React Testing Library is installed for component tests
- [ ] Test scripts are added to package.json
- [ ] Tests can run from root with `pnpm test`
- [ ] Tests can run per-package with `pnpm test:client` / `pnpm test:server`
- [ ] Coverage reporting is configured
- [ ] A sample test passes in each package

## Implementation Details

**Install in client:**
```bash
cd packages/client
pnpm add -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @vitejs/plugin-react
```

**Install in server:**
```bash
cd packages/server
pnpm add -D vitest supertest @types/supertest
```

**Client vitest.config.ts:**
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
    },
  },
})
```

**Client test setup (src/test/setup.ts):**
```typescript
import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock WebGL context for Three.js tests
vi.mock('three', async () => {
  const actual = await vi.importActual('three')
  return {
    ...actual,
    WebGLRenderer: vi.fn().mockImplementation(() => ({
      setSize: vi.fn(),
      render: vi.fn(),
      dispose: vi.fn(),
    })),
  }
})
```

**Server vitest.config.ts:**
```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
    },
  },
})
```

**Root package.json scripts:**
```json
{
  "scripts": {
    "test": "pnpm -r test",
    "test:client": "pnpm --filter @xzibit/client test",
    "test:server": "pnpm --filter @xzibit/server test",
    "test:coverage": "pnpm -r test -- --coverage"
  }
}
```

## Dependencies

- R0-02: Set Up Client Package
- R0-03: Set Up Server Package
