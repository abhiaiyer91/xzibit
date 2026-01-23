# Task: Set Up Development Scripts

**Category:** Infrastructure

## Description

Configure root-level scripts to run both client and server simultaneously during development. This enables a smooth developer experience with a single command.

## Acceptance Criteria

- [ ] `pnpm dev` starts both client and server concurrently
- [ ] `pnpm dev:client` starts only the client
- [ ] `pnpm dev:server` starts only the server
- [ ] `pnpm build` builds all packages
- [ ] `pnpm clean` removes all dist/node_modules
- [ ] Logs from client and server are distinguishable (colored/prefixed)

## Implementation Details

Install concurrently at root:
```bash
pnpm add -D concurrently
```

Root `package.json` scripts:
```json
{
  "scripts": {
    "dev": "concurrently -n client,server -c blue,green \"pnpm dev:client\" \"pnpm dev:server\"",
    "dev:client": "pnpm --filter @xzibit/client dev",
    "dev:server": "pnpm --filter @xzibit/server dev",
    "build": "pnpm -r build",
    "clean": "pnpm -r exec rm -rf dist node_modules && rm -rf node_modules"
  }
}
```

## Dependencies

- R0-02: Set Up Client Package
- R0-03: Set Up Server Package
