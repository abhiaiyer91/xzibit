# Task: Implement Streaming AI Responses

**Category:** Backend + Frontend

## Description

Implement streaming for AI responses so users see the text appear progressively instead of waiting for the full response. This makes the AI feel more responsive.

## Acceptance Criteria

- [ ] AI response text streams in word-by-word or chunk-by-chunk
- [ ] Config changes are applied as soon as tool call completes
- [ ] User sees text appearing in real-time
- [ ] Loading indicator transitions smoothly to text
- [ ] Works with Mastra's streaming capabilities

## Implementation Details

**Backend - Enable streaming:**
```typescript
// routes/chat.ts
import { streamSSE } from 'hono/streaming'

chat.post('/stream', async (c) => {
  const body = await c.req.json<ChatRequest>()

  return streamSSE(c, async (stream) => {
    const response = await carDesignerAgent.generateStream([
      { role: 'user', content: body.message },
    ])

    for await (const chunk of response) {
      if (chunk.type === 'text-delta') {
        await stream.writeSSE({
          event: 'text',
          data: chunk.text,
        })
      }

      if (chunk.type === 'tool-result') {
        await stream.writeSSE({
          event: 'config',
          data: JSON.stringify(chunk.result.changes),
        })
      }
    }

    await stream.writeSSE({ event: 'done', data: '' })
  })
})
```

**Frontend - Handle stream:**
```typescript
// hooks/useChat.ts
const sendMessageStreaming = useCallback(async (message: string) => {
  addUserMessage(message)
  setLoading(true)

  const response = await fetch(`${API_URL}/api/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, currentConfig: config }),
  })

  const reader = response.body?.getReader()
  const decoder = new TextDecoder()
  let assistantMessage = ''

  while (reader) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value)
    // Parse SSE format and update UI
    // ...
    assistantMessage += textChunk
    updateAssistantMessage(assistantMessage)
  }

  setLoading(false)
}, [/* deps */])
```

**Note:** Streaming is polish. For MVP, non-streaming responses are acceptable.

## Dependencies

- R4-01: Create Chat API Endpoint
- R4-04: Create useChat Hook
