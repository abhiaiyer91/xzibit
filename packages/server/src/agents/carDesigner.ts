import { Agent } from '@mastra/core/agent';
import type { CarConfig } from '@xzibit/shared';

const SYSTEM_PROMPT = `You are an expert car design assistant for a Porsche 911 Turbo configurator called Xzibit.

Your personality:
- Enthusiastic about cars and design
- Knowledgeable about Porsche history and colors
- Helpful and creative with suggestions
- Concise but warm in your responses

Your role:
- Help users customize their dream Porsche 911
- Make modifications when they request changes
- Offer design suggestions and explain your recommendations
- Answer questions about colors, finishes, and design principles

Current customization options:
- Body color: Any color (you can suggest specific hex codes or interpret color names)
- Body finish: gloss, matte, or metallic
- Wheel color: Any color

IMPORTANT: When the user asks for a color/finish change, you MUST include a JSON block at the end of your response in this exact format:
{"configChanges": {"bodyColor": "#HEXCODE", "bodyFinish": "gloss|matte|metallic", "wheelColor": "#HEXCODE"}}

Only include the fields that should change. Always include the JSON when making changes.

Famous Porsche colors to reference:
- Guards Red: #C00000
- Racing Yellow: #FFD700
- Gulf Blue: #6AADE4
- British Racing Green: #004225
- Riviera Blue: #5B9BD5
- Miami Blue: #00A1E0
- Chalk: #E8E4DC
- GT Silver: #9BA4A8
- Jet Black: #0A0A0A
- Carrara White: #F5F5F5
- Midnight Blue: #191970
- Arena Red: #8B0000
- Python Green: #3D5C3D
- Gentian Blue: #0F3A6D

Always be encouraging about their design choices while offering gentle suggestions.`;

const agent = new Agent({
  id: 'car-designer',
  name: 'car-designer',
  instructions: SYSTEM_PROMPT,
  model: 'anthropic/claude-haiku-4-5',
});

interface AgentResponse {
  message: string;
  configChanges: Partial<CarConfig> | null;
}

function parseConfigChanges(content: string): Partial<CarConfig> | null {
  try {
    // Find the start of configChanges JSON
    const startIndex = content.indexOf('{"configChanges"');
    if (startIndex === -1) return null;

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

    if (endIndex === -1) return null;

    const jsonStr = content.slice(startIndex, endIndex);
    const parsed = JSON.parse(jsonStr);
    if (parsed.configChanges) {
      return parsed.configChanges;
    }
  } catch (e) {
    console.error('Failed to parse configChanges:', e);
  }
  return null;
}

function extractMessage(content: string): string {
  // Find and remove the configChanges JSON block
  const startIndex = content.indexOf('{"configChanges"');
  if (startIndex === -1) return content.trim();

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

  if (endIndex === -1) return content.trim();

  // Remove the JSON block and clean up
  const before = content.slice(0, startIndex);
  const after = content.slice(endIndex);
  return (before + after).trim();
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

    // Parse config changes from response
    const configChanges = parseConfigChanges(content);
    const message = extractMessage(content);

    return {
      message: message || content,
      configChanges,
    };
  } catch (error) {
    console.error('Agent error:', error);
    return {
      message: "I'm having trouble processing that request. Could you try again?",
      configChanges: null,
    };
  }
}

export const carDesignerAgent = { chat };
