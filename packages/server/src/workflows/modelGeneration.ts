import { createStep, createWorkflow } from '@mastra/core/workflows';
import { Agent } from '@mastra/core/agent';
import { z } from 'zod';
import { meshyClient } from '../services/meshyClient';

// Helper to extract JSON from potentially markdown-wrapped response
function extractJSON(text: string): string {
  // Remove markdown code blocks if present
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    return jsonMatch[1].trim();
  }
  return text.trim();
}

// Step 1: Enhance the user's prompt using AI
const enhancePromptStep = createStep({
  id: 'enhance-prompt',
  inputSchema: z.object({
    userPrompt: z.string(),
  }),
  outputSchema: z.object({
    enhancedPrompt: z.string(),
    suggestedName: z.string(),
  }),
  execute: async ({ inputData }) => {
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

IMPORTANT: Respond with ONLY raw JSON, no markdown, no code blocks:
{"enhancedPrompt": "your enhanced prompt here", "suggestedName": "Model Name"}`,
      model: 'anthropic/claude-haiku-4-5',
    });

    console.log('[Workflow] Step 1: Enhancing prompt:', inputData.userPrompt.slice(0, 50) + '...');

    try {
      const response = await agent.generate([
        { role: 'user', content: inputData.userPrompt },
      ]);

      const jsonText = extractJSON(response.text || '{}');
      const result = JSON.parse(jsonText);
      console.log('[Workflow] Enhanced to:', result.enhancedPrompt?.slice(0, 50) + '...');

      return {
        enhancedPrompt: result.enhancedPrompt || inputData.userPrompt,
        suggestedName: result.suggestedName || 'Custom Model',
      };
    } catch (error) {
      console.error('[Workflow] Prompt enhancement failed:', error);
      return {
        enhancedPrompt: inputData.userPrompt,
        suggestedName: 'Custom Model',
      };
    }
  },
});

// Step 2: Create Meshy preview task
const createPreviewStep = createStep({
  id: 'create-preview',
  inputSchema: z.object({
    enhancedPrompt: z.string(),
    suggestedName: z.string(),
  }),
  outputSchema: z.object({
    previewTaskId: z.string(),
    suggestedName: z.string(),
  }),
  execute: async ({ inputData }) => {
    console.log('[Workflow] Step 2: Creating preview task');

    const previewTaskId = await meshyClient.createPreviewTask({
      prompt: inputData.enhancedPrompt,
    });

    return {
      previewTaskId,
      suggestedName: inputData.suggestedName,
    };
  },
});

// Step 3: Poll preview until complete
const pollPreviewStep = createStep({
  id: 'poll-preview',
  inputSchema: z.object({
    previewTaskId: z.string(),
    suggestedName: z.string(),
  }),
  outputSchema: z.object({
    previewTaskId: z.string(),
    suggestedName: z.string(),
  }),
  execute: async ({ inputData }) => {
    console.log('[Workflow] Step 3: Waiting for preview:', inputData.previewTaskId);

    await meshyClient.pollUntilComplete(inputData.previewTaskId);

    return {
      previewTaskId: inputData.previewTaskId,
      suggestedName: inputData.suggestedName,
    };
  },
});

// Step 4: Create refine task
const createRefineStep = createStep({
  id: 'create-refine',
  inputSchema: z.object({
    previewTaskId: z.string(),
    suggestedName: z.string(),
  }),
  outputSchema: z.object({
    refineTaskId: z.string(),
    suggestedName: z.string(),
  }),
  execute: async ({ inputData }) => {
    console.log('[Workflow] Step 4: Creating refine task for:', inputData.previewTaskId);

    const refineTaskId = await meshyClient.createRefineTask({
      previewTaskId: inputData.previewTaskId,
      enablePbr: true,
    });

    return {
      refineTaskId,
      suggestedName: inputData.suggestedName,
    };
  },
});

// Step 5: Poll refine until complete and get model URL
const pollRefineStep = createStep({
  id: 'poll-refine',
  inputSchema: z.object({
    refineTaskId: z.string(),
    suggestedName: z.string(),
  }),
  outputSchema: z.object({
    refineTaskId: z.string(),
    modelUrl: z.string(),
    suggestedName: z.string(),
  }),
  execute: async ({ inputData }) => {
    console.log('[Workflow] Step 5: Waiting for refine:', inputData.refineTaskId);

    const result = await meshyClient.pollUntilComplete(inputData.refineTaskId);

    if (!result.model_urls?.glb) {
      throw new Error('No GLB model URL in result');
    }

    return {
      refineTaskId: inputData.refineTaskId,
      modelUrl: result.model_urls.glb,
      suggestedName: inputData.suggestedName,
    };
  },
});

// Compose the workflow
export const modelGenerationWorkflow = createWorkflow({
  id: 'model-generation',
  inputSchema: z.object({
    userPrompt: z.string(),
  }),
  outputSchema: z.object({
    refineTaskId: z.string(),
    modelUrl: z.string(),
    suggestedName: z.string(),
  }),
})
  .then(enhancePromptStep)
  .then(createPreviewStep)
  .then(pollPreviewStep)
  .then(createRefineStep)
  .then(pollRefineStep)
  .commit();

// Result type for the workflow
export interface ModelGenerationResult {
  refineTaskId: string;
  modelUrl: string;
  suggestedName: string;
}

// Helper to run the workflow
export async function runModelGeneration(userPrompt: string): Promise<ModelGenerationResult> {
  console.log('[Workflow] Starting model generation for:', userPrompt.slice(0, 50) + '...');

  const run = await modelGenerationWorkflow.createRun();
  const result = await run.start({
    inputData: { userPrompt },
  });

  if (result.status === 'success' && result.result) {
    return result.result as ModelGenerationResult;
  }

  throw new Error(`Workflow failed: ${result.status}`);
}
