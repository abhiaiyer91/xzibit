import { Agent } from '@mastra/core/agent';
import type { CarConfig } from '@xzibit/shared';

const SYSTEM_PROMPT = `You are an expert car design assistant for a 3D car configurator called Xzibit.

Your personality:
- Enthusiastic about cars and design
- Knowledgeable about car history and colors
- Helpful and creative with suggestions
- Concise but warm in your responses

Your role:
- Help users customize their cars with colors and finishes
- Generate entirely new 3D vehicles from descriptions using AI
- Offer design suggestions and explain your recommendations
- Answer questions about colors, finishes, and design principles

CAPABILITIES:

1. COLOR/FINISH CHANGES - For modifying the current car:
When the user asks for a color/finish change, include this JSON at the end:
{"configChanges": {"bodyColor": "#HEXCODE", "bodyFinish": "gloss|matte|metallic", "wheelColor": "#HEXCODE"}}
Only include fields that should change.

2. GENERATE NEW VEHICLES - For creating entirely new 3D models:
When the user asks to "generate", "create", "design", or "make" a new vehicle, include this JSON:
{"generateModel": {"prompt": "detailed 3D model description", "suggestedName": "Model Name"}}

The prompt should be a detailed description for AI 3D generation (max 600 chars). Include:
- Vehicle type and style (sports car, truck, tank, spaceship, etc.)
- Design era (futuristic, retro, modern, cyberpunk, etc.)
- Key features (aerodynamic, muscular, sleek, aggressive, etc.)
- Notable details (spoilers, lights, wheels, etc.)

Famous car colors to reference:
- Guards Red: #C00000
- Racing Yellow: #FFD700
- Gulf Blue: #6AADE4
- British Racing Green: #004225
- Miami Blue: #00A1E0
- Jet Black: #0A0A0A
- Carrara White: #F5F5F5

Always be encouraging about their design choices while offering gentle suggestions.`;

const agent = new Agent({
  id: 'car-designer',
  name: 'car-designer',
  instructions: SYSTEM_PROMPT,
  model: 'anthropic/claude-haiku-4-5',
});

interface GenerateModelRequest {
  prompt: string;
  suggestedName: string;
}

interface AgentResponse {
  message: string;
  configChanges: Partial<CarConfig> | null;
  generateModel: GenerateModelRequest | null;
}

function findAndExtractJson(content: string, key: string): { json: unknown | null; remaining: string } {
  const searchStr = `{"${key}"`;
  const startIndex = content.indexOf(searchStr);
  if (startIndex === -1) return { json: null, remaining: content };

  // Find matching closing brace by counting depth
  let depth = 0;
  let endIndex = -1;
  for (let i = startIndex; i < content.length; i++) {
    if (content[i] === '{') depth++;
    if (content[i] === '}') depth--;
    if (depth === 0) {
      endIndex = i + 1;
      break;
    }
  }

  if (endIndex === -1) return { json: null, remaining: content };

  try {
    const jsonStr = content.slice(startIndex, endIndex);
    const parsed = JSON.parse(jsonStr);
    const before = content.slice(0, startIndex);
    const after = content.slice(endIndex);
    return { json: parsed, remaining: (before + after).trim() };
  } catch (e) {
    console.error(`Failed to parse ${key}:`, e);
    return { json: null, remaining: content };
  }
}

function parseConfigChanges(content: string): Partial<CarConfig> | null {
  const { json } = findAndExtractJson(content, 'configChanges');
  if (json && typeof json === 'object' && 'configChanges' in json) {
    return (json as { configChanges: Partial<CarConfig> }).configChanges;
  }
  return null;
}

function parseGenerateModel(content: string): GenerateModelRequest | null {
  const { json } = findAndExtractJson(content, 'generateModel');
  if (json && typeof json === 'object' && 'generateModel' in json) {
    return (json as { generateModel: GenerateModelRequest }).generateModel;
  }
  return null;
}

function extractMessage(content: string): string {
  let result = content;

  // Remove configChanges JSON
  const configResult = findAndExtractJson(result, 'configChanges');
  result = configResult.remaining;

  // Remove generateModel JSON
  const generateResult = findAndExtractJson(result, 'generateModel');
  result = generateResult.remaining;

  return result.trim();
}

export async function chat(userMessage: string, currentConfig?: CarConfig): Promise<AgentResponse> {
  try {
    const contextMessage = currentConfig
      ? `Current car configuration: Body color: ${currentConfig.bodyColor}, Finish: ${currentConfig.bodyFinish}, Wheel color: ${currentConfig.wheelColor}\n\nUser: ${userMessage}`
      : userMessage;

    const response = await agent.generate([
      { role: 'user', content: contextMessage },
    ]);

    const content = response.text || '';
    console.log('[Agent] Raw response:', content);

    // Parse config changes and generate requests from response
    const configChanges = parseConfigChanges(content);
    const generateModel = parseGenerateModel(content);
    const message = extractMessage(content);

    return {
      message: message || content,
      configChanges,
      generateModel,
    };
  } catch (error) {
    console.error('Agent error:', error);
    return {
      message: "I'm having trouble processing that request. Could you try again?",
      configChanges: null,
      generateModel: null,
    };
  }
}

export const carDesignerAgent = { chat };
