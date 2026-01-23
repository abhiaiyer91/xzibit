# Task: Set Up Client Package (Vite + React + TypeScript)

**Category:** Frontend

## Description

Initialize the client package with Vite as the build tool, React for UI, and TypeScript for type safety. This will be the foundation for our 3D viewer and chat interface.

## Acceptance Criteria

- [ ] `packages/client/` is initialized with Vite + React + TypeScript template
- [ ] `package.json` has correct name (`@xzibit/client`)
- [ ] TypeScript is configured with strict mode
- [ ] Dev server runs successfully on `pnpm dev`
- [ ] Build completes without errors on `pnpm build`
- [ ] Basic App.tsx renders "Xzibit" text

## Implementation Details

Use Vite's React TypeScript template:
```bash
cd packages
pnpm create vite client --template react-ts
```

Update `tsconfig.json` for strict mode and path aliases.

## Dependencies

- R0-01: Initialize Monorepo
