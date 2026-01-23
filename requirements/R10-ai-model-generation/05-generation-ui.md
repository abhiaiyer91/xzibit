# R10-05: Generation UI Component

## Overview
Create a UI component that allows users to generate 3D models from text prompts.

## Component: GenerateModelPanel
Location: `packages/client/src/components/GenerateModel/`

## Features
1. Text input for prompt (max 600 chars with counter)
2. "Generate" button
3. Progress indicator during generation
4. Preview when complete
5. "Add to Garage" button to save

## States
- `idle` - Show input form
- `generating` - Show progress bar, poll for status
- `complete` - Show success, preview option
- `error` - Show error message, retry button

## Implementation
- Create `GenerateModelPanel.tsx`
- Create `useModelGeneration.ts` hook for API calls
- Poll status every 2-3 seconds during generation
- Add to App.tsx (maybe as modal or side panel)

## Acceptance Criteria
- [ ] User can enter a prompt
- [ ] Shows generation progress
- [ ] Handles completion
- [ ] Handles errors gracefully
