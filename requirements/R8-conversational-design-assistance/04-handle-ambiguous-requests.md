# Task: Handle Ambiguous or Vague Requests

**Category:** Backend

## Description

The AI agent should handle vague or ambiguous requests gracefully - either by making a reasonable interpretation or asking for clarification when truly needed.

## Acceptance Criteria

- [ ] Agent interprets reasonable vague requests ("make it sporty")
- [ ] Agent asks for clarification only when truly ambiguous
- [ ] Clarifying questions are specific and helpful
- [ ] Agent doesn't over-ask (avoid "what shade of blue?")
- [ ] Agent handles "surprise me" type requests

## Implementation Details

```typescript
const AMBIGUITY_HANDLING = `
Handling vague requests:

Interpret when reasonable:
- "Make it sporty" → Aggressive colors (red, yellow) or matte black, darker wheels
- "Something elegant" → Darker, more reserved colors (navy, dark green, silver), gloss finish
- "Make it pop" → Bright, saturated colors (Miami Blue, Guards Red, Racing Yellow)
- "I want something unique" → Less common colors (olive, brown, orange)
- "Surprise me" → Pick something interesting and explain why you chose it

Ask for clarification when:
- Request is contradictory ("I want it bright but subtle")
- Critical information is missing that would significantly change the result
- User seems to want your input ("what do you think about...")

When clarifying, be specific:
- Bad: "What color would you like?"
- Good: "Are you thinking more of a classic Porsche red or something more subtle like the gray-green Chalk color?"

Avoid over-asking:
- Don't ask "what shade?" for every color - make a good choice and offer to adjust
- Don't ask about finish unless they mention something ambiguous
- Bias toward action - make a reasonable choice and say "let me know if you want to adjust"
`
```

## Dependencies

- R8-01: Craft Agent Personality
