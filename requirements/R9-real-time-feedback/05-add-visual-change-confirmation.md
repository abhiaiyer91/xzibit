# Task: Add Visual Change Confirmation

**Category:** Frontend

## Description

Provide subtle visual feedback when a change is applied, so users have clear confirmation that their request was processed. This closes the feedback loop.

## Acceptance Criteria

- [ ] User knows when a change has been applied
- [ ] Feedback is subtle, not intrusive
- [ ] Works alongside the chat message
- [ ] Optional: show what specifically changed

## Implementation Details

**Option 1: Chat message includes confirmation**
The AI's response naturally confirms: "Done! I've changed the body to Guards Red."

This may be sufficient for MVP.

**Option 2: Visual pulse on the car**
```typescript
// Subtle emission pulse when color changes
useEffect(() => {
  if (materialRef.current) {
    // Brief emissive pulse
    materialRef.current.emissive.set(config.bodyColor)
    materialRef.current.emissiveIntensity = 0.3

    const timeout = setTimeout(() => {
      materialRef.current.emissiveIntensity = 0
    }, 200)

    return () => clearTimeout(timeout)
  }
}, [config.bodyColor])
```

**Option 3: Config change indicator in UI**
```tsx
// Show a small indicator of what changed
function ChangeIndicator({ changes }: { changes: Partial<CarConfig> | null }) {
  if (!changes) return null

  return (
    <div className="absolute bottom-20 right-4 bg-garage-surface px-3 py-2 rounded-lg text-sm text-garage-text animate-fade-in-out">
      {changes.bodyColor && <span>Color updated</span>}
      {changes.bodyFinish && <span>Finish updated</span>}
      {changes.wheelColor && <span>Wheels updated</span>}
    </div>
  )
}
```

**Recommendation:** For MVP, rely on the AI's response message as confirmation. Add visual indicators as polish later.

## Dependencies

- R4-05: Wire Chat to API
- R5-03, R6-03, R7-03: Material update tasks
