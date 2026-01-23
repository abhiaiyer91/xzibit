# Task: Add Typing/Loading Indicator

**Category:** Frontend

## Description

Add a visual indicator that shows when the AI is "thinking" or generating a response. This provides feedback that the system is working and sets expectations about wait time.

## Acceptance Criteria

- [ ] Indicator appears when waiting for AI response
- [ ] Indicator is visually subtle but noticeable
- [ ] Indicator appears in the message area (like a pending message)
- [ ] Indicator disappears when response arrives
- [ ] Animation is smooth and not distracting

## Implementation Details

```tsx
// TypingIndicator.tsx
export function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="bg-garage-border rounded-lg px-4 py-3">
        <div className="flex gap-1">
          <span className="w-2 h-2 bg-garage-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-garage-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-garage-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  )
}

// In MessageList.tsx
export function MessageList({ messages, isLoading }: MessageListProps) {
  return (
    <div className="p-4 space-y-4">
      {messages.map((message) => (
        <Message key={message.id} message={message} />
      ))}
      {isLoading && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  )
}
```

**Custom animation (add to CSS or Tailwind config):**
```css
@keyframes bounce {
  0%, 60%, 100% {
    transform: translateY(0);
  }
  30% {
    transform: translateY(-4px);
  }
}
```

## Dependencies

- R3-02: Create MessageList Component
- R3-04: Create Chat Store (for isLoading state)
