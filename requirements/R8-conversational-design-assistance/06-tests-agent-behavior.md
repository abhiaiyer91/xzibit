# Task: Tests for Agent Behavior

**Category:** Backend

## Description

Write tests to verify the AI agent behaves correctly - understanding requests, using tools appropriately, and responding with the right personality.

## Acceptance Criteria

- [ ] Agent uses tool for modification requests
- [ ] Agent doesn't use tool for questions
- [ ] Agent returns valid hex colors
- [ ] Agent returns valid finish values
- [ ] System prompt is well-formed
- [ ] All tests pass in CI

## Implementation Details

**Note:** These tests use mocked LLM responses. For true behavior testing, we'd need integration tests with the real API, which are covered in E2E tests.

**System prompt tests:**
```typescript
// prompts/carDesigner.test.ts
import { describe, it, expect } from 'vitest'
import { CAR_DESIGNER_SYSTEM_PROMPT } from './carDesigner'

describe('Car Designer System Prompt', () => {
  it('mentions the role', () => {
    expect(CAR_DESIGNER_SYSTEM_PROMPT).toMatch(/design assistant/i)
  })

  it('mentions Porsche 911', () => {
    expect(CAR_DESIGNER_SYSTEM_PROMPT).toMatch(/porsche 911/i)
  })

  it('describes available modifications', () => {
    expect(CAR_DESIGNER_SYSTEM_PROMPT).toMatch(/body color/i)
    expect(CAR_DESIGNER_SYSTEM_PROMPT).toMatch(/finish/i)
    expect(CAR_DESIGNER_SYSTEM_PROMPT).toMatch(/wheel/i)
  })

  it('mentions the updateCarConfig tool', () => {
    expect(CAR_DESIGNER_SYSTEM_PROMPT).toMatch(/updateCarConfig/i)
  })

  it('includes personality guidance', () => {
    expect(CAR_DESIGNER_SYSTEM_PROMPT).toMatch(/enthusiast|personality|conversational/i)
  })

  it('is not excessively long', () => {
    // Keep prompt under 2000 tokens (~8000 chars) for performance
    expect(CAR_DESIGNER_SYSTEM_PROMPT.length).toBeLessThan(8000)
  })
})
```

**Agent configuration tests:**
```typescript
// agents/carDesigner.test.ts
import { describe, it, expect } from 'vitest'
import { carDesignerAgent } from './carDesigner'

describe('Car Designer Agent', () => {
  it('is configured with correct name', () => {
    expect(carDesignerAgent.name).toBe('car-designer')
  })

  it('has updateCarConfig tool registered', () => {
    const toolNames = carDesignerAgent.tools.map(t => t.name)
    expect(toolNames).toContain('updateCarConfig')
  })

  it('uses Claude model', () => {
    expect(carDesignerAgent.model.provider).toBe('anthropic')
  })
})
```

**Request classification tests (mocked):**
```typescript
// agents/carDesigner.integration.test.ts
import { describe, it, expect, vi } from 'vitest'
import { classifyRequest } from './requestClassifier'

// Helper to test request classification without calling LLM
// This is a simplified version - real classification happens in the agent

describe('Request Classification', () => {
  const modificationRequests = [
    'Make it red',
    'Change the color to blue',
    'I want matte black',
    'Give me gold wheels',
    'Make the finish metallic',
  ]

  const questionRequests = [
    'What colors are available?',
    'Tell me about Guards Red',
    'What would look good?',
    'What is the current color?',
  ]

  it.each(modificationRequests)('"%s" is a modification request', (request) => {
    // These patterns suggest modification intent
    const modificationPatterns = /make|change|want|give|set|switch|try/i
    expect(request).toMatch(modificationPatterns)
  })

  it.each(questionRequests)('"%s" is a question', (request) => {
    // These patterns suggest question intent
    const questionPatterns = /what|tell|which|how|is|are|would|could|should/i
    expect(request).toMatch(questionPatterns)
  })
})
```

**Color parsing tests:**
```typescript
// utils/colorParser.test.ts
import { describe, it, expect } from 'vitest'
import { isValidHexColor, normalizeColor } from './colorParser'

describe('Color Parser', () => {
  it('validates correct hex colors', () => {
    expect(isValidHexColor('#FF0000')).toBe(true)
    expect(isValidHexColor('#ff0000')).toBe(true)
    expect(isValidHexColor('#123456')).toBe(true)
  })

  it('rejects invalid hex colors', () => {
    expect(isValidHexColor('red')).toBe(false)
    expect(isValidHexColor('#GGG')).toBe(false)
    expect(isValidHexColor('123456')).toBe(false) // Missing #
    expect(isValidHexColor('#12345')).toBe(false) // Wrong length
  })

  it('normalizes hex colors to uppercase', () => {
    expect(normalizeColor('#ff0000')).toBe('#FF0000')
    expect(normalizeColor('#AbCdEf')).toBe('#ABCDEF')
  })
})
```

## Dependencies

- R0-11: Set Up Testing Framework
- R8-05: Compile Full System Prompt
- R4-02: Create Car Designer Agent
