# Task: Teach AI to Understand Finish Terminology

**Category:** Backend

## Description

Ensure the AI agent understands various ways users might describe paint finishes and maps them to our three finish types (gloss, matte, metallic).

## Acceptance Criteria

- [ ] Agent understands "matte," "flat," "satin" → matte
- [ ] Agent understands "gloss," "shiny," "glossy" → gloss
- [ ] Agent understands "metallic," "pearl," "sparkle" → metallic
- [ ] Agent provides the correct enum value in tool calls
- [ ] Agent can explain the difference between finishes

## Implementation Details

**Add to agent system prompt:**

```typescript
const FINISH_INSTRUCTIONS = `
Paint finish types and their aliases:
- "gloss" (also: shiny, glossy, polished, wet-look) - Traditional shiny car paint that reflects light clearly
- "matte" (also: flat, satin, non-glossy, stealth) - Non-reflective paint that absorbs light, popular for aggressive/stealthy looks
- "metallic" (also: pearl, sparkle, flake, shimmer) - Paint with metal flakes that sparkle in light, premium option

When a user mentions any of these terms, map to the appropriate finish type:
- "I want it matte black" → bodyFinish: "matte"
- "Make it shiny" → bodyFinish: "gloss"
- "Give it a pearl finish" → bodyFinish: "metallic"

You can explain the differences if asked:
- Gloss: Classic, easy to clean, shows reflections beautifully
- Matte: Modern, stealthy, requires more careful maintenance
- Metallic: Premium, adds depth, especially stunning in sunlight
`
```

**Tool schema already handles this:**
```typescript
bodyFinish: {
  type: 'string',
  enum: ['gloss', 'matte', 'metallic'],
  description: '...'
}
```

The enum constraint ensures the agent can only output valid values.

## Dependencies

- R4-02: Create Car Designer Agent
- R4-03: Define updateCarConfig Tool
