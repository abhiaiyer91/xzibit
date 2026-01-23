# Task: Wire Chat Components to API

**Category:** Frontend

## Description

Connect the ChatPanel components to the useChat hook and stores so that user messages are sent to the API and responses update the UI and car configuration.

## Acceptance Criteria

- [ ] ChatInput calls sendMessage from useChat hook
- [ ] MessageList displays messages from chat store
- [ ] Loading indicator shows when isLoading is true
- [ ] Input is disabled while loading
- [ ] Config changes from API are reflected in 3D viewer
- [ ] End-to-end flow works: type message → see response → see car change

## Implementation Details

```tsx
// ChatPanel.tsx
import { useChatStore } from '../../stores/chatStore'
import { useChat } from '../../hooks/useChat'
import { MessageList } from './MessageList'
import { ChatInput } from './ChatInput'

export function ChatPanel() {
  const { messages, isLoading } = useChatStore()
  const { sendMessage } = useChat()

  return (
    <div className="w-96 h-screen bg-garage-surface border-l border-garage-border flex flex-col">
      <div className="p-4 border-b border-garage-border">
        <h2 className="text-garage-text font-semibold">Design Assistant</h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        <MessageList messages={messages} isLoading={isLoading} />
      </div>

      <div className="p-4 border-t border-garage-border">
        <ChatInput onSubmit={sendMessage} disabled={isLoading} />
      </div>
    </div>
  )
}
```

**Testing the flow:**
1. Start both client and server (`pnpm dev`)
2. Type "Make it red" in chat
3. Should see:
   - User message appears
   - Loading indicator shows
   - Assistant message appears
   - Car turns red (once 3D integration is done)

## Dependencies

- R3-01 through R3-06: All chat UI components
- R4-04: Create useChat Hook
- R4-01: Create Chat API Endpoint
