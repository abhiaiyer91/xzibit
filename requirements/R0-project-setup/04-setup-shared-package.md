# Task: Set Up Shared Types Package

**Category:** Shared

## Description

Create a shared package for TypeScript types and interfaces used by both client and server. This ensures type consistency across the entire application and prevents drift between frontend and backend contracts.

## Acceptance Criteria

- [ ] `packages/shared/` is created
- [ ] `package.json` has correct name (`@xzibit/shared`)
- [ ] TypeScript is configured for declaration generation
- [ ] Exports are properly configured in `package.json`
- [ ] Client can import types from `@xzibit/shared`
- [ ] Server can import types from `@xzibit/shared`

## Implementation Details

```
packages/shared/
├── src/
│   ├── index.ts           # Re-exports all types
│   ├── car-config.ts      # CarConfig interface
│   ├── chat.ts            # Chat message types
│   └── api.ts             # API request/response types
├── package.json
└── tsconfig.json
```

Initial types to define:
```typescript
// car-config.ts
export interface CarConfig {
  bodyColor: string;
  bodyFinish: 'gloss' | 'matte' | 'metallic';
  wheelColor: string;
}

// chat.ts
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
```

## Dependencies

- R0-01: Initialize Monorepo
