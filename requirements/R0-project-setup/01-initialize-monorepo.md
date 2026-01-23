# Task: Initialize Monorepo with pnpm Workspaces

**Category:** Infrastructure

## Description

Set up the project as a monorepo using pnpm workspaces. This allows us to have separate packages for client, server, and shared code while maintaining a single repository and easy dependency management.

## Acceptance Criteria

- [ ] pnpm is initialized at the root level
- [ ] `pnpm-workspace.yaml` is created and configured
- [ ] Root `package.json` has workspace scripts for running client/server
- [ ] `packages/` directory structure is created
- [ ] Running `pnpm install` from root installs all workspace dependencies

## Implementation Details

Create the following structure:
```
xzibit/
├── package.json
├── pnpm-workspace.yaml
├── packages/
│   ├── client/
│   ├── server/
│   └── shared/
```

The `pnpm-workspace.yaml` should contain:
```yaml
packages:
  - 'packages/*'
```

## Dependencies

None - this is the first task.
