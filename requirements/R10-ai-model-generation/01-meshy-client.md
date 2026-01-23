# R10-01: Create Meshy API Client

## Overview
Create a TypeScript client for the Meshy.ai Text-to-3D API.

## API Details
- Base URL: `https://api.meshy.ai/openapi/v2`
- Auth: Bearer token via `MESHY_API_KEY` env var

## Endpoints to Implement

### Create Preview Task
```
POST /text-to-3d
Body: {
  "mode": "preview",
  "prompt": string (max 600 chars),
  "ai_model": "meshy-6",
  "topology": "triangle",
  "target_polycount": 30000
}
Response: { "result": "task_id" }
```

### Get Task Status
```
GET /text-to-3d/:id
Response: {
  "id": string,
  "status": "PENDING" | "IN_PROGRESS" | "SUCCEEDED" | "FAILED",
  "progress": number (0-100),
  "model_urls": {
    "glb": string (signed URL)
  }
}
```

### Create Refine Task
```
POST /text-to-3d
Body: {
  "mode": "refine",
  "preview_task_id": string,
  "enable_pbr": true
}
Response: { "result": "task_id" }
```

## Implementation
- Create `packages/server/src/services/meshyClient.ts`
- Export functions: `createPreviewTask`, `createRefineTask`, `getTaskStatus`, `pollUntilComplete`
- Include proper error handling and typing

## Acceptance Criteria
- [ ] Client can create preview tasks
- [ ] Client can poll for task completion
- [ ] Client can create refine tasks
- [ ] Returns typed responses
