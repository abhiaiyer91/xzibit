# Task: Create Chat State Store

**Category:** Frontend

## Description

Create a Zustand store to manage chat state - message history and loading state. This centralizes chat state management and makes it easy to access from any component.

## Acceptance Criteria

- [ ] `chatStore.ts` is created
- [ ] Store holds array of ChatMessage objects
- [ ] Store has action to add a user message
- [ ] Store has action to add an assistant message
- [ ] Store tracks loading/pending state
- [ ] Store is properly typed with TypeScript

## Implementation Details

```typescript
// stores/chatStore.ts
import { create } from 'zustand'
import type { ChatMessage } from '@xzibit/shared'

interface ChatStore {
  messages: ChatMessage[]
  isLoading: boolean

  addUserMessage: (content: string) => void
  addAssistantMessage: (content: string) => void
  setLoading: (loading: boolean) => void
  clearMessages: () => void
}

export const useChatStore = create<ChatStore>((set) => ({
  messages: [],
  isLoading: false,

  addUserMessage: (content) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          id: crypto.randomUUID(),
          role: 'user',
          content,
          timestamp: Date.now(),
        },
      ],
    })),

  addAssistantMessage: (content) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content,
          timestamp: Date.now(),
        },
      ],
    })),

  setLoading: (loading) => set({ isLoading: loading }),

  clearMessages: () => set({ messages: [] }),
}))
```

## Dependencies

- R0-08: Install Zustand
- R0-04: Set Up Shared Types Package
