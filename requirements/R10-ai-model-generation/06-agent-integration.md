# R10-06: Integrate Generation with AI Agent

## Overview
Allow users to generate models through natural language in the chat.

## Trigger Phrases
- "generate a [description]"
- "create a [description]"
- "make me a [description]"
- "design a [description]"

## Agent Response Format
When user requests generation, agent should respond with:
```json
{
  "configChanges": null,
  "generateModel": {
    "prompt": "detailed prompt for Meshy",
    "suggestedName": "Model Name"
  }
}
```

## Implementation
1. Update agent system prompt to recognize generation requests
2. Update `parseConfigChanges` to also parse `generateModel`
3. Update `useChat` hook to trigger generation when `generateModel` is present
4. Show generation progress in chat or dedicated UI

## Agent Prompt Addition
```
When the user asks you to generate, create, or design a new vehicle/model:
1. Craft a detailed prompt for 3D generation (max 600 chars)
2. Include specific details: shape, style, colors, features
3. Return the generation request in JSON format
```

## Acceptance Criteria
- [ ] Agent recognizes generation requests
- [ ] Agent crafts good prompts for Meshy
- [ ] Generation triggers from chat
- [ ] User sees progress feedback
