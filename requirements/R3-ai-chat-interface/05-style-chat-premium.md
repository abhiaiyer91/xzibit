# Task: Style Chat for Premium Aesthetic

**Category:** Frontend

## Description

Refine the chat panel styling to match the premium showroom aesthetic. The chat should feel like part of a luxury experience, not a generic chat widget.

## Acceptance Criteria

- [ ] Typography is refined (proper font sizes, weights, line heights)
- [ ] Colors match the garage theme perfectly
- [ ] Transitions and hover states are smooth
- [ ] Input field feels premium (not default browser styling)
- [ ] Overall panel feels cohesive with the 3D viewer
- [ ] No jarring contrast between chat and viewer

## Implementation Details

**Typography refinements:**
```tsx
// Assistant messages
<div className="text-sm text-garage-text leading-relaxed">

// User messages
<div className="text-sm text-white leading-relaxed">

// Welcome message
<h3 className="font-medium text-garage-text">Design Assistant</h3>
<p className="text-sm text-garage-muted mt-1">
```

**Color refinements in tailwind.config.js:**
```javascript
colors: {
  garage: {
    bg: '#0a0a0a',
    surface: '#111111',
    border: '#1f1f1f',
    text: '#e5e5e5',
    muted: '#6b6b6b',
    accent: '#3b82f6', // Blue for buttons, focus
  }
}
```

**Input styling:**
```css
/* Custom focus ring */
.focus-ring {
  @apply focus:outline-none focus:ring-2 focus:ring-garage-accent focus:ring-offset-2 focus:ring-offset-garage-surface;
}
```

**Smooth transitions:**
```tsx
<div className="transition-colors duration-200 hover:bg-garage-border">
```

## Dependencies

- R3-01 through R3-04: All chat components
- R0-05: Configure Tailwind
