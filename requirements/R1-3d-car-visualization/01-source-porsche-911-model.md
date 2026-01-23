# Task: Source Porsche 911 3D Model

**Category:** Frontend

## Description

Find and download a free 3D model of a Porsche 911 Turbo (or similar 911 variant) that we can use for the MVP. The model needs to be in a web-compatible format and ideally have separate meshes for body and wheels.

## Acceptance Criteria

- [ ] A Porsche 911 model is downloaded in GLTF/GLB format
- [ ] Model file size is reasonable for web (<50MB ideally, <100MB acceptable)
- [ ] Model has decent visual quality (doesn't need to be photorealistic)
- [ ] License allows use in our application (check terms)
- [ ] Model is placed in `packages/client/public/models/`

## Implementation Details

**Recommended sources (in order of preference):**

1. **Sketchfab** - Search for "Porsche 911" with:
   - Filter: Downloadable
   - Filter: Free
   - Format: GLTF
   - Look for models with CC license

2. **TurboSquid** - Has free section

3. **CGTrader** - Has free section

4. **Free3D** - Quality varies

**What to look for:**
- Separate meshes for body, wheels, windows, lights
- Clean geometry (no obvious errors)
- Reasonable poly count (100k-500k is fine)
- No baked-in environment (we'll add our own)

**Model prep (if needed):**
- May need to convert from FBX/OBJ using Blender
- May need to rename meshes for easier identification
- Document mesh names for later reference

## Dependencies

- R0-07: Install 3D Dependencies (to test loading)

## Notes

If we can't find a free Porsche 911 specifically, a generic sports car with similar proportions would work for the MVP. The important thing is getting the architecture right.
