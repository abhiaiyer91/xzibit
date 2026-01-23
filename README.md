# Xzibit

An AI-powered car design studio where you can customize and generate 3D vehicles through natural language conversation.

## Features

### 3D Car Configurator
- **Multiple Vehicle Library** - Browse cars from Porsche, BMW, Tesla, Rolls-Royce, and more
- **Real-time Customization** - Change body color, paint finish (gloss/matte/metallic), and wheel color
- **Interactive 3D Viewer** - Orbit, zoom, and inspect vehicles from any angle
- **Premium Showroom** - Dark studio environment with realistic lighting and reflections

### AI Chat Assistant
- **Natural Language Control** - Say "make it midnight blue with gold wheels" and watch it happen
- **Design Suggestions** - Get recommendations for color combinations and finishes
- **Car Knowledge** - Ask about famous colors like Guards Red, Miami Blue, or British Racing Green

### AI Model Generation
- **Create New Vehicles** - Describe any vehicle and generate a 3D model using AI
- **Tripo3D Integration** - Powered by Tripo's text-to-3D technology
- **Preview & Refine** - Preview generated models before adding to your garage

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Vite, TypeScript |
| 3D Rendering | Three.js, React Three Fiber, Drei |
| Styling | Tailwind CSS |
| State | Zustand |
| Backend | Hono, Node.js |
| AI Framework | Mastra |
| AI Model | Claude (Anthropic) |
| 3D Generation | Tripo3D API |
| Package Manager | pnpm |

## Project Structure

```
xzibit/
├── packages/
│   ├── client/          # React frontend
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── GarageViewer/   # 3D viewer, car model, scene
│   │   │   │   ├── ChatPanel/      # AI chat interface
│   │   │   │   └── GenerateModel/  # AI model generation UI
│   │   │   ├── stores/             # Zustand state management
│   │   │   ├── hooks/              # Custom React hooks
│   │   │   └── config/             # Car model definitions
│   │   └── public/
│   │       └── models/             # 3D car models (GLTF/GLB)
│   │
│   ├── server/          # Hono backend
│   │   └── src/
│   │       ├── agents/             # Mastra AI agent
│   │       ├── routes/             # API endpoints
│   │       ├── services/           # Tripo, S3, GLB parsing
│   │       └── workflows/          # Model generation workflow
│   │
│   └── shared/          # Shared TypeScript types
│
├── requirements/        # Product requirements & task breakdown
└── package.json         # Monorepo root
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+

### Installation

```bash
# Clone the repository
git clone https://github.com/abhiaiyer91/xzibit.git
cd xzibit

# Install dependencies
pnpm install
```

### Environment Setup

Create a `.env` file in `packages/server/`:

```bash
cp packages/server/.env.example packages/server/.env
```

Add your API keys:

```env
# Required - for AI chat
ANTHROPIC_API_KEY=your-anthropic-api-key

# Optional - for AI model generation
TRIPO_API_KEY=your-tripo-api-key

# Optional - for cloud storage of generated models
STORAGE_ENDPOINT=https://...
STORAGE_BUCKET=...
STORAGE_ACCESS_KEY=...
STORAGE_SECRET_KEY=...
STORAGE_PUBLIC_URL=...
```

### Development

```bash
# Start both client and server
pnpm dev

# Or start individually
pnpm dev:client    # Frontend at http://localhost:5173
pnpm dev:server    # Backend at http://localhost:3001
```

### Build

```bash
pnpm build
```

## Available Cars

| Make | Models |
|------|--------|
| Porsche | 911 Carrera, 911 Turbo (930), 911 Carrera 4S |
| BMW | M4 Competition, 1M Coupe |
| Tesla | Model S |
| Rolls-Royce | Phantom |
| Tron | Light Tank |
| AI Generated | Custom models you create |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Send message to AI assistant |
| POST | `/api/generate` | Start AI model generation |
| GET | `/api/generate/:taskId` | Check generation status |
| GET | `/api/proxy-model` | Proxy external model URLs |

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development servers |
| `pnpm build` | Build all packages |
| `pnpm lint` | Run ESLint |
| `pnpm format` | Format code with Prettier |
| `pnpm clean` | Remove dist and node_modules |

## License

MIT
