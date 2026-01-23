# Task: Create Car Designer Agent with Mastra

**Category:** Backend

## Description

Create the AI agent using Mastra that acts as the car design assistant. This agent will understand user requests and use tools to modify the car configuration.

## Acceptance Criteria

- [ ] Agent is created using Mastra framework
- [ ] Agent uses Claude as the underlying model
- [ ] Agent has a system prompt defining its role
- [ ] Agent can respond to general conversation
- [ ] Agent is configured but tools are added in separate task
- [ ] Agent handles conversation context appropriately

## Implementation Details

```typescript
// agents/carDesigner.ts
import { Agent } from '@mastra/core'

export const carDesignerAgent = new Agent({
  name: 'car-designer',
  model: {
    provider: 'anthropic',
    name: 'claude-3-5-sonnet-20241022',
  },
  instructions: `You are an expert car design assistant for a Porsche 911 Turbo configurator called Xzibit.

Your personality:
- Enthusiastic about cars and design
- Knowledgeable about Porsche history and colors
- Helpful and creative with suggestions
- Concise but warm in your responses

Your role:
- Help users customize their dream Porsche 911
- Make modifications when they request changes
- Offer design suggestions and explain your recommendations
- Answer questions about colors, finishes, and design principles

Current customization options:
- Body color: Any color (you can suggest specific hex codes or interpret color names)
- Body finish: gloss, matte, or metallic
- Wheel color: Any color

When the user asks for a change, use the updateCarConfig tool.
When just chatting or answering questions, respond normally.

Always be encouraging about their design choices while offering gentle suggestions if you think something could look better.`,
})
```

**Environment setup:**
Ensure `.env` has:
```
ANTHROPIC_API_KEY=sk-ant-...
```

## Dependencies

- R0-09: Install and Configure Mastra
