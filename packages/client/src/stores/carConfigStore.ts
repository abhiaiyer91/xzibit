import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CarConfig } from '@xzibit/shared';
import { DEFAULT_CAR_CONFIG } from '@xzibit/shared';
import { DEFAULT_MODEL_ID, type ModelConfig } from '../config/models';
import { DEFAULT_ENVIRONMENT_ID } from '../config/environments';

interface GeneratedModel extends ModelConfig {
  isGenerated: true;
}

interface CarConfigStore {
  config: CarConfig;
  selectedModelId: string;
  selectedEnvironmentId: string;
  generatedModels: GeneratedModel[];

  setConfig: (updates: Partial<CarConfig>) => void;
  setSelectedModelId: (modelId: string) => void;
  setSelectedEnvironmentId: (environmentId: string) => void;
  addGeneratedModel: (model: GeneratedModel) => void;
  resetConfig: () => void;
}

export const useCarConfigStore = create<CarConfigStore>()(
  persist(
    (set) => ({
      config: DEFAULT_CAR_CONFIG,
      selectedModelId: DEFAULT_MODEL_ID,
      selectedEnvironmentId: DEFAULT_ENVIRONMENT_ID,
      generatedModels: [],

      setConfig: (updates) =>
        set((state) => ({
          config: { ...state.config, ...updates },
        })),

      setSelectedModelId: (modelId) => set({ selectedModelId: modelId }),

      setSelectedEnvironmentId: (environmentId) => set({ selectedEnvironmentId: environmentId }),

      addGeneratedModel: (model) =>
        set((state) => ({
          generatedModels: [...state.generatedModels, model],
        })),

      resetConfig: () =>
        set({
          config: DEFAULT_CAR_CONFIG,
          selectedModelId: DEFAULT_MODEL_ID,
          selectedEnvironmentId: DEFAULT_ENVIRONMENT_ID,
        }),
    }),
    {
      name: 'xzibit-garage',
      partialize: (state) => ({
        generatedModels: state.generatedModels,
      }),
    }
  )
);
