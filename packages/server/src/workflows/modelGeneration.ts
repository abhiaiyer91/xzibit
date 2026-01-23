import { Agent } from '@mastra/core/agent';
import { meshyClient } from '../services/meshyClient';

// Step 1: Enhance the user's prompt using AI
async function enhancePrompt(userPrompt: string): Promise<{ enhancedPrompt: string; suggestedName: string }> {
  const agent = new Agent({
    id: 'prompt-enhancer',
    name: 'prompt-enhancer',
    instructions: `You are an expert at writing prompts for AI 3D model generation.

Your task is to take a user's description of a vehicle and enhance it into a detailed, optimized prompt for text-to-3D generation.

Guidelines:
- Keep the prompt under 500 characters
- Include specific details about shape, style, and features
- Mention the type of vehicle clearly (car, truck, motorcycle, tank, spaceship, etc.)
- Add descriptive adjectives for better 3D results
- Focus on visual and structural elements
- Avoid abstract concepts, focus on concrete visual details

Also suggest a short, catchy name for the model (2-4 words).

Respond ONLY in this JSON format, no other text:
{"enhancedPrompt": "your enhanced prompt here", "suggestedName": "Model Name"}`,
    model: 'anthropic/claude-haiku-4-5',
  });

  console.log('[Workflow] Step 1: Enhancing prompt:', userPrompt.slice(0, 50) + '...');

  try {
    const response = await agent.generate([
      { role: 'user', content: userPrompt },
    ]);

    const result = JSON.parse(response.text || '{}');
    console.log('[Workflow] Enhanced to:', result.enhancedPrompt?.slice(0, 50) + '...');

    return {
      enhancedPrompt: result.enhancedPrompt || userPrompt,
      suggestedName: result.suggestedName || 'Custom Model',
    };
  } catch (error) {
    console.error('[Workflow] Prompt enhancement failed:', error);
    return {
      enhancedPrompt: userPrompt,
      suggestedName: 'Custom Model',
    };
  }
}

// Step 2: Create Meshy preview task
async function createPreview(enhancedPrompt: string): Promise<string> {
  console.log('[Workflow] Step 2: Creating preview task');

  const previewTaskId = await meshyClient.createPreviewTask({
    prompt: enhancedPrompt,
  });

  return previewTaskId;
}

// Step 3: Poll preview until complete
async function waitForPreview(previewTaskId: string): Promise<void> {
  console.log('[Workflow] Step 3: Waiting for preview:', previewTaskId);

  await meshyClient.pollUntilComplete(previewTaskId);
}

// Step 4: Create refine task
async function createRefine(previewTaskId: string): Promise<string> {
  console.log('[Workflow] Step 4: Creating refine task for:', previewTaskId);

  const refineTaskId = await meshyClient.createRefineTask({
    previewTaskId,
    enablePbr: true,
  });

  return refineTaskId;
}

// Step 5: Poll refine until complete and get model URL
async function waitForRefine(refineTaskId: string): Promise<string> {
  console.log('[Workflow] Step 5: Waiting for refine:', refineTaskId);

  const result = await meshyClient.pollUntilComplete(refineTaskId);

  if (!result.model_urls?.glb) {
    throw new Error('No GLB model URL in result');
  }

  return result.model_urls.glb;
}

// Main workflow function that orchestrates all steps
export interface ModelGenerationResult {
  refineTaskId: string;
  modelUrl: string;
  suggestedName: string;
}

export async function runModelGeneration(userPrompt: string): Promise<ModelGenerationResult> {
  console.log('[Workflow] Starting model generation for:', userPrompt.slice(0, 50) + '...');

  // Step 1: Enhance prompt with AI
  const { enhancedPrompt, suggestedName } = await enhancePrompt(userPrompt);

  // Step 2: Create preview task
  const previewTaskId = await createPreview(enhancedPrompt);

  // Step 3: Wait for preview to complete
  await waitForPreview(previewTaskId);

  // Step 4: Create refine task
  const refineTaskId = await createRefine(previewTaskId);

  // Step 5: Wait for refine to complete
  const modelUrl = await waitForRefine(refineTaskId);

  console.log('[Workflow] Model generation complete!');

  return {
    refineTaskId,
    modelUrl,
    suggestedName,
  };
}
