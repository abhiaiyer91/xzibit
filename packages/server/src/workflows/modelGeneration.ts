import { createStep, createWorkflow } from '@mastra/core/workflows';
import { Agent } from '@mastra/core/agent';
import { z } from 'zod';
import { tripoClient } from '../services/tripoClient';
import { identifyParts } from '../services/partIdentifier';

// Helper to extract JSON from potentially markdown-wrapped response
function extractJSON(text: string): string {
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
- Mention separate parts like "distinct wheels", "separate body panels", "glass windshield" to help with mesh segmentation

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

// Step 2: Create Tripo text-to-model task
const createModelStep = createStep({
  id: 'create-model',
  inputSchema: z.object({
    enhancedPrompt: z.string(),
    suggestedName: z.string(),
  }),
  outputSchema: z.object({
    modelTaskId: z.string(),
    suggestedName: z.string(),
  }),
  execute: async ({ inputData }) => {
    console.log('[Workflow] Step 2: Creating Tripo model task');

    const modelTaskId = await tripoClient.createTextToModelTask({
      prompt: inputData.enhancedPrompt,
      negativePrompt: 'low quality, blurry, distorted',
    });

    return {
      modelTaskId,
      suggestedName: inputData.suggestedName,
    };
  },
});

// Step 3: Poll model generation until complete
const pollModelStep = createStep({
  id: 'poll-model',
  inputSchema: z.object({
    modelTaskId: z.string(),
    suggestedName: z.string(),
  }),
  outputSchema: z.object({
    modelTaskId: z.string(),
    modelUrl: z.string(),
    suggestedName: z.string(),
  }),
  execute: async ({ inputData }) => {
    console.log('[Workflow] Step 3: Waiting for model:', inputData.modelTaskId);

    const result = await tripoClient.pollUntilComplete(inputData.modelTaskId);

    if (!result.output?.pbr_model) {
      throw new Error('No model URL in result');
    }

    return {
      modelTaskId: inputData.modelTaskId,
      modelUrl: result.output.pbr_model,
      suggestedName: inputData.suggestedName,
    };
  },
});

// Step 4: Try segmentation (optional - will fallback to original model if it fails)
const trySegmentationStep = createStep({
  id: 'try-segmentation',
  inputSchema: z.object({
    modelTaskId: z.string(),
    modelUrl: z.string(),
    suggestedName: z.string(),
  }),
  outputSchema: z.object({
    modelUrl: z.string(),
    suggestedName: z.string(),
    segmented: z.boolean(),
  }),
  execute: async ({ inputData }) => {
    console.log('[Workflow] Step 4: Attempting segmentation for:', inputData.modelTaskId);

    try {
      // Create segmentation task
      const segmentationTaskId = await tripoClient.createSegmentationTask({
        originalModelTaskId: inputData.modelTaskId,
      });

      console.log('[Workflow] Segmentation task created:', segmentationTaskId);

      // Poll with retries - if timeout, check status and retry
      let result;
      let retries = 0;
      const maxRetries = 5; // More retries with longer intervals

      while (retries < maxRetries) {
        try {
          // Poll for 3 minutes per attempt (60 attempts * 3s interval)
          result = await tripoClient.pollUntilComplete(segmentationTaskId, undefined, 60, 3000);
          break; // Success, exit loop
        } catch (pollError) {
          const errorMsg = pollError instanceof Error ? pollError.message : String(pollError);

          if (errorMsg.includes('timed out') || errorMsg.includes('consecutive poll errors')) {
            retries++;
            console.log(`[Workflow] Segmentation poll failed, checking task status (retry ${retries}/${maxRetries})...`);

            // Wait before checking status (give Tripo some breathing room)
            await new Promise((resolve) => setTimeout(resolve, 5000));

            // Check the actual task status before retrying
            try {
              const status = await tripoClient.getTaskStatus(segmentationTaskId);
              console.log(`[Workflow] Task ${segmentationTaskId} status: ${status.status} (${status.progress}%)`);

              if (status.status === 'success') {
                result = status;
                break;
              } else if (status.status === 'failed' || status.status === 'cancelled') {
                throw new Error(`Segmentation task ${status.status}`);
              }
              // Task still running, continue polling after a longer wait
              console.log('[Workflow] Task still running, waiting 10s before continuing to poll...');
              await new Promise((resolve) => setTimeout(resolve, 10000));
            } catch (statusError) {
              console.warn('[Workflow] Failed to check task status:', statusError);
              // Wait and retry anyway
              await new Promise((resolve) => setTimeout(resolve, 10000));
            }
          } else {
            // Non-timeout error, rethrow
            throw pollError;
          }
        }
      }

      if (!result) {
        throw new Error('Segmentation timed out after all retries');
      }

      // mesh_segmentation uses output.model, not output.pbr_model
      const modelUrl = result.output?.model || result.output?.pbr_model || inputData.modelUrl;

      console.log('[Workflow] Segmentation complete, model URL:', modelUrl.slice(0, 50) + '...');

      return {
        modelUrl,
        suggestedName: inputData.suggestedName,
        segmented: true,
      };
    } catch (error) {
      console.warn('[Workflow] Segmentation failed, using original model:', error);
      // Return original model without segmentation
      return {
        modelUrl: inputData.modelUrl,
        suggestedName: inputData.suggestedName,
        segmented: false,
      };
    }
  },
});

// Step 5: Identify parts using AI + heuristics
const identifyPartsStep = createStep({
  id: 'identify-parts',
  inputSchema: z.object({
    modelUrl: z.string(),
    suggestedName: z.string(),
    segmented: z.boolean(),
  }),
  outputSchema: z.object({
    modelUrl: z.string(),
    suggestedName: z.string(),
    paintMaterials: z.array(z.string()),
    wheelMaterials: z.array(z.string()),
  }),
  execute: async ({ inputData }) => {
    console.log('[Workflow] Step 5: Identifying parts (segmented:', inputData.segmented, ')');

    // If segmentation failed, use __all__ as fallback for paint materials
    if (!inputData.segmented) {
      console.log('[Workflow] Using __all__ fallback for unsegmented model');
      return {
        modelUrl: inputData.modelUrl,
        suggestedName: inputData.suggestedName,
        paintMaterials: ['__all__'],
        wheelMaterials: [],
      };
    }

    try {
      // Download the segmented model
      const modelBuffer = await tripoClient.downloadModel(inputData.modelUrl);

      // Identify parts using AI + heuristics
      const parts = await identifyParts(modelBuffer);

      console.log('[Workflow] Parts identified:', {
        body: parts.paintMaterials.length,
        wheels: parts.wheelMaterials.length,
      });

      return {
        modelUrl: inputData.modelUrl,
        suggestedName: inputData.suggestedName,
        paintMaterials: parts.paintMaterials.length > 0 ? parts.paintMaterials : ['__all__'],
        wheelMaterials: parts.wheelMaterials,
      };
    } catch (error) {
      console.error('[Workflow] Part identification failed:', error);
      // Return __all__ fallback - model will display and be paintable
      return {
        modelUrl: inputData.modelUrl,
        suggestedName: inputData.suggestedName,
        paintMaterials: ['__all__'],
        wheelMaterials: [],
      };
    }
  },
});

// Compose the workflow
export const modelGenerationWorkflow = createWorkflow({
  id: 'model-generation',
  inputSchema: z.object({
    userPrompt: z.string(),
  }),
  outputSchema: z.object({
    modelUrl: z.string(),
    suggestedName: z.string(),
    paintMaterials: z.array(z.string()),
    wheelMaterials: z.array(z.string()),
  }),
})
  .then(enhancePromptStep)
  .then(createModelStep)
  .then(pollModelStep)
  .then(trySegmentationStep)
  .then(identifyPartsStep)
  .commit();

// Result type for the workflow
export interface ModelGenerationResult {
  modelUrl: string;
  suggestedName: string;
  paintMaterials: string[];
  wheelMaterials: string[];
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
