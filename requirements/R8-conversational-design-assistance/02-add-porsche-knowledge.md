# Task: Add Porsche Color Knowledge

**Category:** Backend

## Description

Give the AI agent knowledge about iconic Porsche colors and their history. This allows the agent to make informed suggestions and understand references to classic colors.

## Acceptance Criteria

- [ ] Agent knows iconic Porsche colors and their hex values
- [ ] Agent can reference color history when relevant
- [ ] Agent understands color nicknames and variations
- [ ] Agent can suggest appropriate colors for the 911
- [ ] Knowledge doesn't overwhelm the prompt (keep it focused)

## Implementation Details

```typescript
const PORSCHE_COLORS = `
Iconic Porsche Colors:

Classic Racing:
- Guards Red (#CC0000): THE Porsche red since 1959, named after Porsche's racing department
- Racing Yellow (#FFD700): Bold, attention-grabbing, popular on GT models
- Speed Yellow (#FFCC00): Slightly different from Racing Yellow, 90s era

Blues:
- Miami Blue (#00A3E0): Vibrant cyan introduced on 991 GT3 RS, instant icon
- Riviera Blue (#5B9BD5): Classic 90s blue, beloved on air-cooled 911s
- Shark Blue (#1E3A5F): Deep navy, sophisticated choice
- Gentian Blue (#1A237E): Dark purple-blue, elegant

Greens:
- PTS Irish Green (#006747): Deep racing green, vintage feel
- Python Green (#4B6B4B): Olive-ish green, 70s vibes
- Chalk (#9A9A9A): Technically a gray-green, extremely popular recently

Silvers/Grays:
- GT Silver (#B5B5B5): Iconic GT color, metallic
- Chalk (#CFCFCF): Warm off-white/gray, currently very popular
- Nardo Gray (#8C8C8C): Flat gray, aggressive look (technically Audi but popular)

When users ask for suggestions or reference "that classic Porsche blue" or similar, you can reference these colors.
`
```

## Dependencies

- R8-01: Craft Agent Personality
