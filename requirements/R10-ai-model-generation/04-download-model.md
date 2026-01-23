# R10-04: Download and Save Generated Model

## Overview
When generation completes, download the GLB file and save it to the client's public models directory.

## Endpoint
```
POST /api/generate/:taskId/save
Body: {
  "name": string (model display name),
  "make": string (e.g., "ai-generated")
}
Response: {
  "modelId": string,
  "path": string
}
```

## Flow
1. Get task status, verify SUCCEEDED
2. Download GLB from `model_urls.glb`
3. Generate unique model ID (slugified name + timestamp)
4. Save to `packages/client/public/models/{modelId}/model.glb`
5. Create model config entry

## Implementation
- Add save handler to generate routes
- Use fetch to download GLB binary
- Write to filesystem
- Return model config for client to add to store

## Acceptance Criteria
- [ ] Downloads GLB file
- [ ] Saves to correct directory
- [ ] Returns model config
