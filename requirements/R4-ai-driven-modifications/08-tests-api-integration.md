# Task: Tests for API and AI Integration

**Category:** Backend

## Description

Write tests for the chat API endpoint and AI agent integration. These are critical for verifying the core functionality works without manual testing.

## Acceptance Criteria

- [ ] Chat endpoint accepts valid requests
- [ ] Chat endpoint rejects invalid requests
- [ ] Agent tool calls are properly extracted
- [ ] Config changes are returned in response
- [ ] Error handling works correctly
- [ ] All tests pass in CI

## Implementation Details

**API endpoint tests:**
```typescript
// routes/chat.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Hono } from 'hono'
import chatRoutes from './chat'

// Mock the agent
vi.mock('../agents/carDesigner', () => ({
  carDesignerAgent: {
    generate: vi.fn(),
  },
}))

import { carDesignerAgent } from '../agents/carDesigner'

describe('POST /api/chat', () => {
  let app: Hono

  beforeEach(() => {
    app = new Hono()
    app.route('/api/chat', chatRoutes)
    vi.clearAllMocks()
  })

  it('returns 400 for missing message', async () => {
    const res = await app.request('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentConfig: {} }),
    })

    expect(res.status).toBe(400)
  })

  it('returns AI response for valid request', async () => {
    vi.mocked(carDesignerAgent.generate).mockResolvedValue({
      text: 'Done! Changed to red.',
      toolCalls: [
        {
          name: 'updateCarConfig',
          result: { changes: { bodyColor: '#ff0000' } },
        },
      ],
    })

    const res = await app.request('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Make it red',
        currentConfig: { bodyColor: '#ffffff', bodyFinish: 'gloss', wheelColor: '#000000' },
      }),
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.message).toBe('Done! Changed to red.')
    expect(data.configChanges).toEqual({ bodyColor: '#ff0000' })
  })

  it('returns null configChanges when no tool called', async () => {
    vi.mocked(carDesignerAgent.generate).mockResolvedValue({
      text: 'Guards Red is a classic Porsche color!',
      toolCalls: [],
    })

    const res = await app.request('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Tell me about Guards Red',
        currentConfig: { bodyColor: '#ffffff', bodyFinish: 'gloss', wheelColor: '#000000' },
      }),
    })

    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.configChanges).toBeNull()
  })

  it('handles agent errors gracefully', async () => {
    vi.mocked(carDesignerAgent.generate).mockRejectedValue(new Error('API Error'))

    const res = await app.request('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Make it red',
        currentConfig: { bodyColor: '#ffffff', bodyFinish: 'gloss', wheelColor: '#000000' },
      }),
    })

    expect(res.status).toBe(500)
  })
})
```

**Tool definition tests:**
```typescript
// tools/updateCarConfig.test.ts
import { describe, it, expect } from 'vitest'
import { updateCarConfigTool } from './updateCarConfig'

describe('updateCarConfig tool', () => {
  it('accepts valid hex color for bodyColor', async () => {
    const result = await updateCarConfigTool.execute({
      bodyColor: '#FF0000',
    })

    expect(result.success).toBe(true)
    expect(result.changes.bodyColor).toBe('#FF0000')
  })

  it('accepts valid finish values', async () => {
    const result = await updateCarConfigTool.execute({
      bodyFinish: 'matte',
    })

    expect(result.success).toBe(true)
    expect(result.changes.bodyFinish).toBe('matte')
  })

  it('rejects invalid hex color format', async () => {
    await expect(
      updateCarConfigTool.execute({
        bodyColor: 'not-a-color',
      })
    ).rejects.toThrow(/invalid.*color/i)
  })

  it('accepts partial updates', async () => {
    const result = await updateCarConfigTool.execute({
      wheelColor: '#GOLD00',
    })

    expect(result.success).toBe(true)
    expect(result.changes).toEqual({ wheelColor: '#GOLD00' })
  })
})
```

**useChat hook tests:**
```typescript
// hooks/useChat.test.ts
import { renderHook, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useChat } from './useChat'
import { useChatStore } from '../stores/chatStore'
import { useCarConfigStore } from '../stores/carConfigStore'

// Mock fetch
global.fetch = vi.fn()

describe('useChat hook', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useChatStore.getState().clearMessages()
    useCarConfigStore.getState().resetConfig()
  })

  it('sends message and updates stores on success', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({
        message: 'Done!',
        configChanges: { bodyColor: '#ff0000' },
      }),
    } as Response)

    const { result } = renderHook(() => useChat())

    await result.current.sendMessage('Make it red')

    await waitFor(() => {
      const messages = useChatStore.getState().messages
      expect(messages).toHaveLength(2) // user + assistant
      expect(messages[0].content).toBe('Make it red')
      expect(messages[1].content).toBe('Done!')
    })

    expect(useCarConfigStore.getState().config.bodyColor).toBe('#ff0000')
  })

  it('handles API errors gracefully', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 500,
    } as Response)

    const { result } = renderHook(() => useChat())

    await result.current.sendMessage('Make it red')

    await waitFor(() => {
      const messages = useChatStore.getState().messages
      expect(messages).toHaveLength(2)
      expect(messages[1].content).toMatch(/sorry|error|try again/i)
    })
  })
})
```

## Dependencies

- R0-11: Set Up Testing Framework
- R4-01: Create Chat API Endpoint
- R4-03: Define updateCarConfig Tool
- R4-04: Create useChat Hook
