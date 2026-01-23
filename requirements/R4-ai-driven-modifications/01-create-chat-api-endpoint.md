# Task: Create Chat API Endpoint

**Category:** Backend

## Description

Create the `/api/chat` endpoint in Hono that receives user messages and returns AI responses with any configuration changes. This is the bridge between the frontend chat and the AI agent.

## Acceptance Criteria

- [ ] `POST /api/chat` endpoint exists
- [ ] Endpoint accepts `{ message: string, currentConfig: CarConfig }`
- [ ] Endpoint returns `{ message: string, configChanges: Partial<CarConfig> | null }`
- [ ] Endpoint handles errors gracefully
- [ ] Request validation is in place
- [ ] CORS is configured for frontend access

## Implementation Details

```typescript
// routes/chat.ts
import { Hono } from 'hono'
import type { ChatRequest, ChatResponse, CarConfig } from '@xzibit/shared'

const chat = new Hono()

chat.post('/', async (c) => {
  try {
    const body = await c.req.json<ChatRequest>()

    // Validate request
    if (!body.message || typeof body.message !== 'string') {
      return c.json({ error: 'Message is required' }, 400)
    }

    // Call AI agent (implemented in next task)
    const result = await carDesignerAgent.chat(body.message, body.currentConfig)

    const response: ChatResponse = {
      message: result.message,
      configChanges: result.configChanges,
    }

    return c.json(response)
  } catch (error) {
    console.error('Chat error:', error)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

export default chat
```

**In main index.ts:**
```typescript
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import chat from './routes/chat'

const app = new Hono()

app.use('*', cors({
  origin: 'http://localhost:5173', // Vite dev server
}))

app.route('/api/chat', chat)

export default app
```

## Dependencies

- R0-03: Set Up Server Package
- R0-04: Set Up Shared Types Package
