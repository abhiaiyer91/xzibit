import { createStep, createWorkflow } from '@mastra/core/workflows';
import { Agent } from '@mastra/core/agent';
import { z } from 'zod';
import { meshyClient } from '../services/meshyClient';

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
- Mention the type of vehicle clearly
- Add descriptive adjectives for better results
- Focus on visual and structural elements

Also suggest a short, catchy name for the model (2-4 words).

Respond ONLY in this JSON format:
{"enhancedPrompt": "your enhanced prompt here", "suggestedName": "Model Name"}`,
      model: 'anthropic/claude-haiku-4-5',
    });

    console.log('[Workflow] Enhancing prompt:', inputData.userPrompt);

    const response = await agent.generate([
      { role: 'user', content: inputData.userPrompt },
    ]);

    try {
      const result = JSON.parse(response.text || '{}');
      console.log('[Workflow] Enhanced prompt:', result.enhancedPrompt);
      return {
        enhancedPrompt: result.enhancedPrompt || inputData.userPrompt,
        suggestedName: result.suggestedName || 'Custom Model',
      };
    } catch {
      // If parsing fails, use original prompt
      console.log('[Workflow] Could not parse enhancement, using original');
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
    console.log('[Workflow] Creating preview task');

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
    console.log('[Workflow] Polling preview task:', inputData.previewTaskId);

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
    console.log('[Workflow] Creating refine task for:', inputData.previewTaskId);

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

// Step 5: Poll refine until complete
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
    console.log('[Workflow] Polling refine task:', inputData.refineTaskId);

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

// Helper to run the workflow
export async function runModelGeneration(userPrompt: string) {
  console.log('[Workflow] Starting model generation for:', userPrompt);

  const run = await modelGenerationWorkflow.createRun();
  const result = await run.start({
    inputData: { userPrompt },
  });

  if (result.status === 'success') {
    return result.result;
  }

  throw new Error(`Workflow failed: ${result.status}`);
}
