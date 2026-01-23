# Task: Create MessageList Component

**Category:** Frontend

## Description

Create a component that displays the chat message history. Messages should be visually distinct based on whether they're from the user or the AI assistant.

## Acceptance Criteria

- [ ] `MessageList.tsx` component is created
- [ ] User messages are visually distinct from assistant messages
- [ ] Messages are displayed in chronological order
- [ ] New messages appear at the bottom
- [ ] Component auto-scrolls to newest message
- [ ] Empty state is handled (shows welcome message)
- [ ] Timestamps are displayed (optional, subtle)

## Implementation Details

```tsx
// MessageList.tsx
import type { ChatMessage } from '@xzibit/shared'

interface MessageListProps {
  messages: ChatMessage[]
}

export function MessageList({ messages }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (messages.length === 0) {
    return (
      <div className="p-4 text-garage-muted">
        <p>Hi! I'm your design assistant.</p>
        <p className="mt-2">Tell me how you'd like to customize your Porsche 911.</p>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4">
      {messages.map((message) => (
        <Message key={message.id} message={message} />
      ))}
      <div ref={bottomRef} />
    </div>
  )
}

function Message({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] rounded-lg px-4 py-2 ${
          isUser
            ? 'bg-blue-600 text-white'
            : 'bg-garage-border text-garage-text'
        }`}
      >
        {message.content}
      </div>
    </div>
  )
}
```

## Dependencies

- R3-01: Create ChatPanel Layout
- R0-04: Set Up Shared Types Package (for ChatMessage type)
