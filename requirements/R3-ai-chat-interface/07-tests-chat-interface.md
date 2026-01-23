# Task: Tests for Chat Interface

**Category:** Frontend

## Description

Write comprehensive tests for the chat UI components. These are standard React components without 3D complexity, so we can test them thoroughly.

## Acceptance Criteria

- [ ] ChatPanel renders all subcomponents
- [ ] MessageList displays messages correctly
- [ ] ChatInput handles user input
- [ ] Submit works via Enter key and button click
- [ ] Loading state disables input
- [ ] Empty state shows welcome message
- [ ] All tests pass in CI

## Implementation Details

**ChatPanel tests:**
```typescript
// components/ChatPanel/ChatPanel.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ChatPanel } from './ChatPanel'

describe('ChatPanel', () => {
  it('renders header with title', () => {
    render(<ChatPanel />)
    expect(screen.getByText('Design Assistant')).toBeInTheDocument()
  })

  it('renders message list area', () => {
    render(<ChatPanel />)
    expect(screen.getByRole('log')).toBeInTheDocument() // MessageList should have role="log"
  })

  it('renders input area', () => {
    render(<ChatPanel />)
    expect(screen.getByPlaceholderText(/describe/i)).toBeInTheDocument()
  })
})
```

**MessageList tests:**
```typescript
// components/ChatPanel/MessageList.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MessageList } from './MessageList'
import type { ChatMessage } from '@xzibit/shared'

const mockMessages: ChatMessage[] = [
  { id: '1', role: 'user', content: 'Make it red', timestamp: Date.now() },
  { id: '2', role: 'assistant', content: 'Done! Changed to red.', timestamp: Date.now() },
]

describe('MessageList', () => {
  it('shows welcome message when empty', () => {
    render(<MessageList messages={[]} isLoading={false} />)
    expect(screen.getByText(/design assistant/i)).toBeInTheDocument()
  })

  it('renders all messages', () => {
    render(<MessageList messages={mockMessages} isLoading={false} />)
    expect(screen.getByText('Make it red')).toBeInTheDocument()
    expect(screen.getByText('Done! Changed to red.')).toBeInTheDocument()
  })

  it('shows typing indicator when loading', () => {
    render(<MessageList messages={mockMessages} isLoading={true} />)
    expect(screen.getByTestId('typing-indicator')).toBeInTheDocument()
  })

  it('differentiates user and assistant messages visually', () => {
    render(<MessageList messages={mockMessages} isLoading={false} />)
    const userMessage = screen.getByText('Make it red').parentElement
    const assistantMessage = screen.getByText('Done! Changed to red.').parentElement

    // Check they have different styling (different classes)
    expect(userMessage?.className).not.toBe(assistantMessage?.className)
  })
})
```

**ChatInput tests:**
```typescript
// components/ChatPanel/ChatInput.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { ChatInput } from './ChatInput'

describe('ChatInput', () => {
  it('calls onSubmit when button clicked', async () => {
    const onSubmit = vi.fn()
    render(<ChatInput onSubmit={onSubmit} disabled={false} />)

    const input = screen.getByPlaceholderText(/describe/i)
    const button = screen.getByRole('button')

    await userEvent.type(input, 'Make it blue')
    await userEvent.click(button)

    expect(onSubmit).toHaveBeenCalledWith('Make it blue')
  })

  it('calls onSubmit when Enter pressed', async () => {
    const onSubmit = vi.fn()
    render(<ChatInput onSubmit={onSubmit} disabled={false} />)

    const input = screen.getByPlaceholderText(/describe/i)
    await userEvent.type(input, 'Make it blue{enter}')

    expect(onSubmit).toHaveBeenCalledWith('Make it blue')
  })

  it('clears input after submit', async () => {
    const onSubmit = vi.fn()
    render(<ChatInput onSubmit={onSubmit} disabled={false} />)

    const input = screen.getByPlaceholderText(/describe/i) as HTMLInputElement
    await userEvent.type(input, 'Make it blue{enter}')

    expect(input.value).toBe('')
  })

  it('disables input when disabled prop is true', () => {
    render(<ChatInput onSubmit={vi.fn()} disabled={true} />)

    const input = screen.getByPlaceholderText(/describe/i)
    const button = screen.getByRole('button')

    expect(input).toBeDisabled()
    expect(button).toBeDisabled()
  })

  it('does not submit empty messages', async () => {
    const onSubmit = vi.fn()
    render(<ChatInput onSubmit={onSubmit} disabled={false} />)

    const button = screen.getByRole('button')
    await userEvent.click(button)

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('does not submit whitespace-only messages', async () => {
    const onSubmit = vi.fn()
    render(<ChatInput onSubmit={onSubmit} disabled={false} />)

    const input = screen.getByPlaceholderText(/describe/i)
    await userEvent.type(input, '   {enter}')

    expect(onSubmit).not.toHaveBeenCalled()
  })
})
```

**Chat store tests:**
```typescript
// stores/chatStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { useChatStore } from './chatStore'

describe('chatStore', () => {
  beforeEach(() => {
    useChatStore.getState().clearMessages()
  })

  it('starts with empty messages', () => {
    expect(useChatStore.getState().messages).toHaveLength(0)
  })

  it('adds user message', () => {
    useChatStore.getState().addUserMessage('Hello')
    const messages = useChatStore.getState().messages
    expect(messages).toHaveLength(1)
    expect(messages[0].role).toBe('user')
    expect(messages[0].content).toBe('Hello')
  })

  it('adds assistant message', () => {
    useChatStore.getState().addAssistantMessage('Hi there!')
    const messages = useChatStore.getState().messages
    expect(messages).toHaveLength(1)
    expect(messages[0].role).toBe('assistant')
  })

  it('tracks loading state', () => {
    expect(useChatStore.getState().isLoading).toBe(false)
    useChatStore.getState().setLoading(true)
    expect(useChatStore.getState().isLoading).toBe(true)
  })

  it('clears messages', () => {
    useChatStore.getState().addUserMessage('Test')
    useChatStore.getState().clearMessages()
    expect(useChatStore.getState().messages).toHaveLength(0)
  })
})
```

## Dependencies

- R0-11: Set Up Testing Framework
- R3-01 through R3-06: All chat components
