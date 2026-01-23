# Task: Create ChatInput Component

**Category:** Frontend

## Description

Create the input component where users type their messages. Should feel responsive and handle submission via Enter key or button click.

## Acceptance Criteria

- [ ] `ChatInput.tsx` component is created
- [ ] Text input field with placeholder
- [ ] Submit button with send icon
- [ ] Submits on Enter key press
- [ ] Shift+Enter allows multi-line input (optional for MVP)
- [ ] Input clears after submission
- [ ] Input is disabled while AI is responding
- [ ] Visual feedback when disabled (loading state)

## Implementation Details

```tsx
// ChatInput.tsx
interface ChatInputProps {
  onSubmit: (message: string) => void
  disabled?: boolean
}

export function ChatInput({ onSubmit, disabled }: ChatInputProps) {
  const [value, setValue] = useState('')

  const handleSubmit = () => {
    const trimmed = value.trim()
    if (trimmed && !disabled) {
      onSubmit(trimmed)
      setValue('')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="flex gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder="Describe your changes..."
        className="flex-1 bg-garage-bg border border-garage-border rounded-lg px-4 py-2 text-garage-text placeholder-garage-muted focus:outline-none focus:border-blue-500 disabled:opacity-50"
      />
      <button
        onClick={handleSubmit}
        disabled={disabled || !value.trim()}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Send
      </button>
    </div>
  )
}
```

**Accessibility:**
- Input should have proper aria labels
- Button should have aria-label for screen readers
- Focus states should be visible

## Dependencies

- R3-01: Create ChatPanel Layout
