# Xzibit Parallel Execution Plan

## Overview

This document outlines the parallel execution strategy for building Xzibit, an AI-powered car design studio. The 41 tasks across R0-R5 have been analyzed for dependencies and organized into 9 waves of parallel work.

**Key Insight**: After the foundation (Waves 1-3), work splits into three independent tracks:
- **3D Track**: Visualization, showroom, materials
- **Chat Track**: UI components, state management
- **AI Track**: Backend, agent, tools

These tracks converge in Waves 7-9 for final integration.

---

## Wave Execution Plan

### Wave 1 - Foundation (1 task)

| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R0-01 | Initialize Monorepo with pnpm Workspaces | Infrastructure | None |

**Command**: `pnpm init` + workspace configuration

---

### Wave 2 - Packages (3 tasks in parallel)

| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R0-02 | Set Up Client Package (Vite + React + TypeScript) | Client | R0-01 |
| R0-03 | Set Up Server Package (Hono + TypeScript) | Server | R0-01 |
| R0-04 | Set Up Shared Types Package | Shared | R0-01 |

---

### Wave 3 - Tooling (6 tasks in parallel)

| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R0-05 | Configure Tailwind CSS | Client | R0-02 |
| R0-06 | Configure ESLint and Prettier | Infrastructure | R0-01, R0-02, R0-03 |
| R0-07 | Install 3D Dependencies (R3F, Three.js, Drei) | Client | R0-02 |
| R0-08 | Install and Configure Zustand | Client | R0-02, R0-04 |
| R0-09 | Install and Configure Mastra | Server | R0-03 |
| R0-10 | Set Up Development Scripts | Infrastructure | R0-02, R0-03 |

---

### Wave 4 - Feature Kickoff (7 tasks in parallel)

**3D Track:**
| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R1-01 | Source Porsche 911 3D Model | Client | R0-07 |
| R1-02 | Create GarageViewer Component | Client | R0-07, R0-05 |

**Chat Track:**
| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R3-01 | Create ChatPanel Layout Component | Client | R0-02, R0-05 |
| R3-04 | Create Chat State Store (Zustand) | Client | R0-08, R0-04 |

**AI Track:**
| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R4-01 | Create Chat API Endpoint | Server | R0-03, R0-04 |
| R4-02 | Create Car Designer Agent (Mastra) | Server | R0-09 |
| R4-06 | Create Car Configuration Store | Client | R0-08, R0-04 |

---

### Wave 5 - Core Components (6 tasks in parallel)

**3D Track:**
| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R1-03 | Load and Render Car Model | Client | R1-01, R1-02 |
| R2-01 | Create GarageScene Component | Client | R1-02 |

**Chat Track:**
| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R3-02 | Create MessageList Component | Client | R3-01, R0-04 |
| R3-03 | Create ChatInput Component | Client | R3-01 |

**AI Track:**
| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R4-03 | Define updateCarConfig Tool | Server | R4-02, R0-04 |
| R5-04 | Implement Color Name to Hex Mapping | Server | R4-02 |

---

### Wave 6 - Polish & Connect (12 tasks in parallel)

**3D Track:**
| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R1-04 | Implement Orbit Camera Controls | Client | R1-02, R1-03 |
| R1-05 | Configure Default Camera Position | Client | R1-02, R1-03 |
| R1-06 | Add Model Loading State | Client | R1-03, R0-05 |
| R1-07 | Document Model Mesh Structure | Client | R1-03 |
| R2-02 | Create Reflective Floor | Client | R2-01, R1-03 |
| R2-03 | Set Up Environment Map (HDRI) | Client | R2-01, R1-03 |
| R2-04 | Set Up Scene Lighting | Client | R2-01, R1-03 |
| R2-05 | Set Dark Background Color | Client | R2-01, R0-05 |

**Chat Track:**
| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R3-05 | Style Chat for Premium Aesthetic | Client | R3-01, R3-02, R3-03, R3-04 |
| R3-06 | Add Typing/Loading Indicator | Client | R3-02, R3-04 |

**AI Track:**
| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R4-04 | Create useChat Hook | Client | R3-04, R4-06, R4-01 |
| R4-07 | Handle Tool Results in Agent | Server | R4-01, R4-02, R4-03 |

---

### Wave 7 - Effects & Integration (4 tasks in parallel)

**3D Track:**
| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R2-06 | Add Subtle Fog Effect | Client | R2-01, R2-02, R2-05 |
| R2-07 | Enable Shadow Rendering | Client | R2-02, R2-04, R1-03 |

**Integration:**
| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R4-05 | Wire Chat Components to API | Client | R3-01 to R3-06, R4-04, R4-01 |
| R5-01 | Identify Body Meshes in Model | Client | R1-03, R1-07 |

---

### Wave 8 - Materials (1 task)

| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R5-02 | Create Configurable Body Material | Client | R5-01, R2-03 |

---

### Wave 9 - Final Integration (1 task)

| Task ID | Description | Package | Dependencies |
|---------|-------------|---------|--------------|
| R5-03 | Apply Body Color from Store | Client | R5-01, R5-02, R4-06 |

**This completes the AI → 3D connection. Users can now chat to change car colors.**

---

## Visual Swimlanes

```
WAVE 1  ║ R0-01 Monorepo
════════╬═══════════════════════════════════════════════════════════════════
WAVE 2  ║ R0-02 Client    │ R0-03 Server    │ R0-04 Shared
════════╬═══════════════════════════════════════════════════════════════════
WAVE 3  ║ R0-05 │ R0-06 │ R0-07 │ R0-08 │ R0-09 │ R0-10
        ║ Tailw │ ESLint│ 3D    │ Zustnd│ Mastra│ Scripts
════════╬═══════════════════════════════════════════════════════════════════
        ║    3D TRACK     │   CHAT TRACK    │     AI TRACK
════════╬═════════════════╪═════════════════╪═══════════════════════════════
WAVE 4  ║ R1-01 Model     │ R3-01 Panel     │ R4-01 API Endpoint
        ║ R1-02 Viewer    │ R3-04 Store     │ R4-02 Agent
        ║                 │                 │ R4-06 Config Store
════════╬═════════════════╪═════════════════╪═══════════════════════════════
WAVE 5  ║ R1-03 Load Car  │ R3-02 Messages  │ R4-03 Tool
        ║ R2-01 Scene     │ R3-03 Input     │ R5-04 Color Map
════════╬═════════════════╪═════════════════╪═══════════════════════════════
WAVE 6  ║ R1-04 Orbit     │ R3-05 Styling   │ R4-04 useChat
        ║ R1-05 Camera    │ R3-06 Typing    │ R4-07 Tool Results
        ║ R1-06 Loading   │                 │
        ║ R1-07 Doc Mesh  │                 │
        ║ R2-02 Floor     │                 │
        ║ R2-03 Env Map   │                 │
        ║ R2-04 Lighting  │                 │
        ║ R2-05 Background│                 │
════════╬═════════════════╧═════════════════╧═══════════════════════════════
WAVE 7  ║ R2-06 Fog       │         INTEGRATION
        ║ R2-07 Shadows   │ R4-05 Wire Chat │ R5-01 Body Meshes
════════╬═══════════════════════════════════════════════════════════════════
WAVE 8  ║ R5-02 Body Material
════════╬═══════════════════════════════════════════════════════════════════
WAVE 9  ║ R5-03 Apply Color from Store ✓ MVP COMPLETE
```

---

## Execution Statistics

| Wave | Tasks | Max Parallelism | Cumulative |
|------|-------|-----------------|------------|
| 1 | 1 | 1 | 1 |
| 2 | 3 | 3 | 4 |
| 3 | 6 | 6 | 10 |
| 4 | 7 | 7 | 17 |
| 5 | 6 | 6 | 23 |
| 6 | 12 | 12 | 35 |
| 7 | 4 | 4 | 39 |
| 8 | 1 | 1 | 40 |
| 9 | 1 | 1 | 41 |

**Peak parallelism: Wave 6 with 12 simultaneous tasks**

---

## Recommended Agent Allocation

### Option A: 3 Parallel Agents

| Agent | Responsibility | Tasks |
|-------|----------------|-------|
| Agent 1 | 3D Track | R1-*, R2-*, R5-01, R5-02, R5-03 |
| Agent 2 | Chat Track | R3-* |
| Agent 3 | AI Track | R4-*, R5-04 |

### Option B: 2 Parallel Agents

| Agent | Responsibility | Tasks |
|-------|----------------|-------|
| Agent 1 | Frontend (3D + Chat) | R1-*, R2-*, R3-*, R5-01, R5-02, R5-03 |
| Agent 2 | Backend (AI) | R4-*, R5-04 |

---

## Quick Reference: Task by Requirement

### R0: Project Setup (10 tasks)
- R0-01: Initialize Monorepo
- R0-02: Client Package
- R0-03: Server Package
- R0-04: Shared Types
- R0-05: Tailwind CSS
- R0-06: ESLint/Prettier
- R0-07: 3D Dependencies
- R0-08: Zustand
- R0-09: Mastra
- R0-10: Dev Scripts

### R1: 3D Car Visualization (7 tasks)
- R1-01: Source Model
- R1-02: GarageViewer
- R1-03: Load Model
- R1-04: Orbit Controls
- R1-05: Default Camera
- R1-06: Loading State
- R1-07: Document Meshes

### R2: Premium Showroom (7 tasks)
- R2-01: GarageScene
- R2-02: Reflective Floor
- R2-03: Environment Map
- R2-04: Scene Lighting
- R2-05: Background Color
- R2-06: Fog Effect
- R2-07: Shadows

### R3: AI Chat Interface (6 tasks)
- R3-01: ChatPanel Layout
- R3-02: MessageList
- R3-03: ChatInput
- R3-04: Chat Store
- R3-05: Premium Styling
- R3-06: Typing Indicator

### R4: AI-Driven Modifications (7 tasks)
- R4-01: Chat API Endpoint
- R4-02: Car Designer Agent
- R4-03: updateCarConfig Tool
- R4-04: useChat Hook
- R4-05: Wire Chat to API
- R4-06: Car Config Store
- R4-07: Handle Tool Results

### R5: Body Color Customization (4 tasks)
- R5-01: Identify Body Meshes
- R5-02: Body Material
- R5-03: Apply Color from Store
- R5-04: Color Name Mapping

---

## Next Steps

1. Execute Wave 1 (R0-01: Initialize Monorepo)
2. Execute Wave 2 in parallel (R0-02, R0-03, R0-04)
3. Execute Wave 3 in parallel (all tooling)
4. Split into parallel tracks for Waves 4-6
5. Converge for integration in Waves 7-9

**Ready to execute?**
