# Task: Implement Color Name to Hex Mapping

**Category:** Backend

## Description

Enhance the AI agent's ability to understand color names and convert them to hex codes. Users will say "British racing green" or "guards red" - the agent needs to know what hex values these map to.

## Acceptance Criteria

- [ ] Agent understands common color names (red, blue, black, white, etc.)
- [ ] Agent understands car-specific colors (guards red, Miami blue, etc.)
- [ ] Agent understands descriptive colors (midnight blue, forest green)
- [ ] Agent outputs valid hex codes
- [ ] Unknown colors result in reasonable guesses (not errors)

## Implementation Details

**Option 1: Add color knowledge to system prompt**

```typescript
const COLOR_REFERENCE = `
Common car colors and their hex codes:
- Guards Red (Porsche): #CC0000
- Miami Blue (Porsche): #00A3E0
- GT Silver (Porsche): #B5B5B5
- Jet Black: #0A0A0A
- Arctic White: #F5F5F5
- British Racing Green: #004225
- Midnight Blue: #191970
- Nardo Gray: #8C8C8C
- Riviera Blue (Porsche): #5B9BD5
- Racing Yellow: #FFD700

When a user requests a color, provide the appropriate hex code. For colors not listed, make your best judgment based on the name.
`

// Add to agent instructions
```

**Option 2: Create a color lookup tool (more maintainable)**

```typescript
export const lookupColorTool = createTool({
  name: 'lookupColor',
  description: 'Convert a color name to its hex code',
  parameters: {
    type: 'object',
    properties: {
      colorName: { type: 'string' },
    },
    required: ['colorName'],
  },
  execute: async ({ colorName }) => {
    const colors: Record<string, string> = {
      'guards red': '#CC0000',
      'miami blue': '#00A3E0',
      // ... more colors
    }

    const normalized = colorName.toLowerCase().trim()
    return colors[normalized] || null
  },
})
```

**Recommendation:** Start with Option 1 (prompt knowledge) since Claude is very good at color understanding. Use Option 2 if we need consistent, exact matches for specific Porsche colors.

## Dependencies

- R4-02: Create Car Designer Agent
