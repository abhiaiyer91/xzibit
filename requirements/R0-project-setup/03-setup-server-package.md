# Task: Set Up Server Package (Hono + TypeScript)

**Category:** Backend

## Description

Initialize the server package with Hono as the web framework and TypeScript. Hono is lightweight, fast, and TypeScript-first - perfect for our API layer.

## Acceptance Criteria

- [ ] `packages/server/` is created with proper structure
- [ ] `package.json` has correct name (`@xzibit/server`) and dependencies
- [ ] Hono is installed and configured
- [ ] TypeScript is configured
- [ ] Basic health check endpoint (`GET /health`) works
- [ ] Dev server runs with hot reload (`pnpm dev`)
- [ ] Server runs on port 3001 (to avoid conflict with client on 5173)

## Implementation Details

```
packages/server/
├── src/
│   ├── index.ts        # Entry point, creates Hono app
│   └── routes/
│       └── health.ts   # Health check route
├── package.json
└── tsconfig.json
```

Use `tsx` for development (fast TypeScript execution with watch mode).

## Dependencies

- R0-01: Initialize Monorepo
