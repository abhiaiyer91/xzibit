# Task: Define updateCarConfig Tool

**Category:** Backend

## Description

Define the tool that the AI agent can use to modify the car's configuration. This tool bridges the gap between natural language ("make it red") and structured config changes (`{ bodyColor: "#FF0000" }`).

## Acceptance Criteria

- [ ] Tool is defined with proper schema
- [ ] Tool accepts partial config updates
- [ ] Tool validates input parameters
- [ ] Tool is registered with the car designer agent
- [ ] Tool execution returns the changes made

## Implementation Details

```typescript
// tools/updateCarConfig.ts
import { createTool } from '@mastra/core'
import type { CarConfig } from '@xzibit/shared'

export const updateCarConfigTool = createTool({
  name: 'updateCarConfig',
  description: 'Update the visual configuration of the Porsche 911. Use this when the user wants to change colors or finishes.',
  parameters: {
    type: 'object',
    properties: {
      bodyColor: {
        type: 'string',
        description: 'Hex color code for the car body (e.g., "#FF0000" for red, "#001f3f" for navy). Include the # symbol.',
      },
      bodyFinish: {
        type: 'string',
        enum: ['gloss', 'matte', 'metallic'],
        description: 'Surface finish for the paint. Gloss is shiny and reflective, matte is flat with no shine, metallic has a sparkle effect.',
      },
      wheelColor: {
        type: 'string',
        description: 'Hex color code for the wheels (e.g., "#000000" for black, "#C0C0C0" for silver).',
      },
    },
    required: [], // All optional - only include what's changing
  },
  execute: async (params: Partial<CarConfig>) => {
    // Validate hex colors if provided
    const hexRegex = /^#[0-9A-Fa-f]{6}$/

    if (params.bodyColor && !hexRegex.test(params.bodyColor)) {
      throw new Error(`Invalid body color format: ${params.bodyColor}`)
    }

    if (params.wheelColor && !hexRegex.test(params.wheelColor)) {
      throw new Error(`Invalid wheel color format: ${params.wheelColor}`)
    }

    // Return the validated changes
    return {
      success: true,
      changes: params,
    }
  },
})
```

**Register with agent:**
```typescript
// agents/carDesigner.ts
import { updateCarConfigTool } from '../tools/updateCarConfig'

export const carDesignerAgent = new Agent({
  // ... other config
  tools: [updateCarConfigTool],
})
```

## Dependencies

- R4-02: Create Car Designer Agent
- R0-04: Set Up Shared Types Package
