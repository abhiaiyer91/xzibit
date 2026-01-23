# R10-03: Create Generation Status Endpoint

## Overview
Create an endpoint to check the status of a model generation task.

## Endpoint
```
GET /api/generate/:taskId
Response: {
  "taskId": string,
  "status": "pending" | "in_progress" | "succeeded" | "failed",
  "progress": number (0-100),
  "modelUrl": string | null (GLB URL when succeeded)
}
```

## Implementation
- Add GET handler to `packages/server/src/routes/generate.ts`
- Call Meshy API to get task status
- Transform response to our format

## Acceptance Criteria
- [ ] Returns current task status
- [ ] Returns progress percentage
- [ ] Returns model URL when complete
