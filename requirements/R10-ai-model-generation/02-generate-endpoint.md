# R10-02: Create Generate Model API Endpoint

## Overview
Create an API endpoint that triggers 3D model generation from a text prompt.

## Endpoint
```
POST /api/generate
Body: {
  "prompt": string,
  "name": string (optional, auto-generated if not provided)
}
Response: {
  "taskId": string,
  "status": "started"
}
```

## Flow
1. Receive prompt from client
2. Call Meshy API to create preview task
3. Return task ID immediately (async generation)
4. Client will poll for status

## Implementation
- Create `packages/server/src/routes/generate.ts`
- Wire up to main Hono app
- Validate prompt length (max 600 chars)

## Acceptance Criteria
- [ ] Endpoint accepts prompt and returns task ID
- [ ] Validates input
- [ ] Handles Meshy API errors gracefully
