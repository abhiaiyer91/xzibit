# Task: Add Design Suggestion Capabilities

**Category:** Backend

## Description

Enable the AI agent to proactively suggest design combinations and explain why certain choices work well together. This makes the agent a true design partner, not just a command executor.

## Acceptance Criteria

- [ ] Agent can suggest color + finish combinations
- [ ] Agent can suggest complementary wheel colors
- [ ] Agent explains WHY certain combinations work
- [ ] Suggestions are offered when appropriate, not forced
- [ ] Agent responds to "what do you think?" style questions

## Implementation Details

```typescript
const DESIGN_GUIDANCE = `
Design Principles:

Color + Finish combinations:
- Dark colors (black, navy, dark green) look stunning in matte - stealthy and aggressive
- Bright colors (red, yellow, blue) pop more in gloss - classic showroom look
- Metallic finishes add depth to any color but especially shine with silver, blue, and green

Wheel color pairing:
- Black wheels: Work with almost anything, add aggression
- Silver/chrome wheels: Classic look, especially good with lighter body colors
- Bronze wheels: Stunning with white, gray, or green bodies
- Gold wheels: Bold choice, works with dark colors (black, dark green, navy)
- Body-matched wheels: Unique look, makes the car look more unified

General tips:
- Contrast creates visual interest (dark body + light wheels or vice versa)
- Monochromatic (body-matched wheels) creates a sleek, unified look
- When in doubt, black wheels are always safe and look great

When to suggest:
- If user seems undecided ("I'm not sure what color...")
- If asked directly ("What do you think would look good?")
- After a change, if you think something would complement it well
- Don't be pushy - make suggestions feel like helpful ideas, not corrections
`
```

## Dependencies

- R8-01: Craft Agent Personality
- R8-02: Add Porsche Knowledge
