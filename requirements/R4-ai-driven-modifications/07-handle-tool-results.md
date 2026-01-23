# Task: Handle Tool Results in Agent Response

**Category:** Backend

## Description

Ensure the chat endpoint properly extracts tool calls from the agent's response and returns config changes to the frontend. When the agent uses the updateCarConfig tool, we need to capture those changes.

## Acceptance Criteria

- [ ] Agent responses with tool calls are parsed correctly
- [ ] Config changes from tool calls are extracted
- [ ] Response includes both message text and config changes
- [ ] Tool execution errors are handled gracefully
- [ ] Multiple tool calls in one response are handled (if applicable)

## Implementation Details

```typescript
// routes/chat.ts
import { carDesignerAgent } from '../agents/carDesigner'
import type { ChatRequest, ChatResponse, CarConfig } from '@xzibit/shared'

chat.post('/', async (c) => {
  const body = await c.req.json<ChatRequest>()

  // Include current config in the conversation context
  const contextMessage = `Current car configuration: ${JSON.stringify(body.currentConfig)}`

  // Get response from agent
  const result = await carDesignerAgent.generate([
    { role: 'system', content: contextMessage },
    { role: 'user', content: body.message },
  ])

  // Extract config changes from tool calls
  let configChanges: Partial<CarConfig> | null = null

  if (result.toolCalls && result.toolCalls.length > 0) {
    for (const toolCall of result.toolCalls) {
      if (toolCall.name === 'updateCarConfig') {
        // Merge changes (in case of multiple calls)
        configChanges = {
          ...configChanges,
          ...toolCall.result.changes,
        }
      }
    }
  }

  const response: ChatResponse = {
    message: result.text,
    configChanges,
  }

  return c.json(response)
})
```

**Note:** The exact API depends on Mastra's response structure. This may need adjustment based on Mastra's actual tool call handling.

## Dependencies

- R4-01: Create Chat API Endpoint
- R4-02: Create Car Designer Agent
- R4-03: Define updateCarConfig Tool
