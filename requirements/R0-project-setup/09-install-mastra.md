# Task: Install and Configure Mastra

**Category:** Backend

## Description

Install and configure Mastra as our AI framework. Mastra provides a TypeScript-first approach to building AI agents with tool use capabilities, which is exactly what we need for our car design assistant.

## Acceptance Criteria

- [ ] Mastra is installed in server package
- [ ] Mastra is configured with Claude as the LLM provider
- [ ] Environment variables are set up for API keys
- [ ] A basic agent can be created and respond to a test message
- [ ] `.env.example` documents required environment variables

## Implementation Details

Install:
```bash
cd packages/server
pnpm add mastra @mastra/core
```

Create `.env` structure:
```
ANTHROPIC_API_KEY=your-key-here
```

Basic agent setup:
```typescript
import { Agent } from '@mastra/core'

const agent = new Agent({
  name: 'car-designer',
  model: 'claude-3-5-sonnet',
  instructions: 'You are a car design assistant.',
})
```

## Dependencies

- R0-03: Set Up Server Package
