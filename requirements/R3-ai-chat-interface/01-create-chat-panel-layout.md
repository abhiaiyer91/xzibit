# Task: Create ChatPanel Layout Component

**Category:** Frontend

## Description

Create the main ChatPanel component that houses the chat interface. This is the container that will hold the message list and input box, positioned alongside the 3D viewer.

## Acceptance Criteria

- [ ] `ChatPanel.tsx` component is created
- [ ] Panel has a fixed width on the right side of the screen
- [ ] Panel takes full viewport height
- [ ] Panel has proper visual styling (dark theme, borders)
- [ ] Panel is scrollable if content overflows
- [ ] Layout works with the 3D viewer (viewer takes remaining space)

## Implementation Details

```
packages/client/src/components/ChatPanel/
├── ChatPanel.tsx       # Main container
├── MessageList.tsx     # Message display
├── ChatInput.tsx       # Input field
└── index.ts
```

```tsx
// ChatPanel.tsx
export function ChatPanel() {
  return (
    <div className="w-96 h-screen bg-garage-surface border-l border-garage-border flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-garage-border">
        <h2 className="text-garage-text font-semibold">Design Assistant</h2>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <MessageList />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-garage-border">
        <ChatInput />
      </div>
    </div>
  )
}
```

**App layout:**
```tsx
// App.tsx
function App() {
  return (
    <div className="flex h-screen bg-garage-bg">
      <div className="flex-1">
        <GarageViewer />
      </div>
      <ChatPanel />
    </div>
  )
}
```

## Dependencies

- R0-02: Set Up Client Package
- R0-05: Configure Tailwind
