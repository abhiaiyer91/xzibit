# Task: Create useChat Hook

**Category:** Frontend

## Description

Create a custom React hook that encapsulates the logic for sending messages to the API and handling responses. This keeps the chat logic reusable and separates concerns from the UI components.

## Acceptance Criteria

- [ ] `useChat.ts` hook is created
- [ ] Hook sends messages to `/api/chat` endpoint
- [ ] Hook includes current car config in request
- [ ] Hook updates chat store with messages
- [ ] Hook updates car config store when changes are returned
- [ ] Hook handles loading state
- [ ] Hook handles errors gracefully

## Implementation Details

```typescript
// hooks/useChat.ts
import { useCallback } from 'react'
import { useChatStore } from '../stores/chatStore'
import { useCarConfigStore } from '../stores/carConfigStore'
import type { ChatRequest, ChatResponse } from '@xzibit/shared'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export function useChat() {
  const { addUserMessage, addAssistantMessage, setLoading, isLoading } = useChatStore()
  const { config, setConfig } = useCarConfigStore()

  const sendMessage = useCallback(async (message: string) => {
    // Add user message to UI immediately
    addUserMessage(message)
    setLoading(true)

    try {
      const request: ChatRequest = {
        message,
        currentConfig: config,
      }

      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      })

      if (!response.ok) {
        throw new Error('Failed to get response')
      }

      const data: ChatResponse = await response.json()

      // Add assistant message
      addAssistantMessage(data.message)

      // Apply config changes if any
      if (data.configChanges) {
        setConfig(data.configChanges)
      }
    } catch (error) {
      console.error('Chat error:', error)
      addAssistantMessage("Sorry, I couldn't process that request. Please try again.")
    } finally {
      setLoading(false)
    }
  }, [config, addUserMessage, addAssistantMessage, setLoading, setConfig])

  return {
    sendMessage,
    isLoading,
  }
}
```

**Environment variable:**
Add to `.env`:
```
VITE_API_URL=http://localhost:3001
```

## Dependencies

- R3-04: Create Chat Store
- R0-08: Install State Management (car config store)
- R4-01: Create Chat API Endpoint
