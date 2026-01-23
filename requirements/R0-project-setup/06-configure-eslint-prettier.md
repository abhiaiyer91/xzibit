# Task: Configure ESLint and Prettier

**Category:** Infrastructure

## Description

Set up ESLint for code quality and Prettier for consistent formatting across the entire monorepo. This ensures code consistency as the project grows.

## Acceptance Criteria

- [ ] ESLint is configured at the root level
- [ ] Prettier is configured at the root level
- [ ] Both client and server packages use the shared config
- [ ] `pnpm lint` runs ESLint on all packages
- [ ] `pnpm format` runs Prettier on all packages
- [ ] VS Code settings recommend extensions (optional)

## Implementation Details

Root-level configuration files:
- `.eslintrc.cjs` - ESLint config with TypeScript and React rules
- `.prettierrc` - Prettier config (single quotes, no semicolons, etc.)
- `.eslintignore` - Ignore dist, node_modules
- `.prettierignore` - Ignore dist, node_modules

Add scripts to root `package.json`:
```json
{
  "scripts": {
    "lint": "eslint packages/*/src --ext .ts,.tsx",
    "format": "prettier --write \"packages/*/src/**/*.{ts,tsx}\""
  }
}
```

## Dependencies

- R0-01: Initialize Monorepo
- R0-02: Set Up Client Package
- R0-03: Set Up Server Package
