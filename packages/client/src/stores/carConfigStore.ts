import { create } from 'zustand';
import type { CarConfig } from '@xzibit/shared';
import { DEFAULT_CAR_CONFIG } from '@xzibit/shared';
import { DEFAULT_MODEL_ID } from '../config/models';
import { DEFAULT_ENVIRONMENT_ID } from '../config/environments';

interface CarConfigStore {
  config: CarConfig;
  selectedModelId: string;
  selectedEnvironmentId: string;

  setConfig: (updates: Partial<CarConfig>) => void;
  setSelectedModelId: (modelId: string) => void;
  setSelectedEnvironmentId: (environmentId: string) => void;
  resetConfig: () => void;
}

export const useCarConfigStore = create<CarConfigStore>((set) => ({
  config: DEFAULT_CAR_CONFIG,
  selectedModelId: DEFAULT_MODEL_ID,
  selectedEnvironmentId: DEFAULT_ENVIRONMENT_ID,

  setConfig: (updates) =>
    set((state) => ({
      config: { ...state.config, ...updates },
    })),

  setSelectedModelId: (modelId) => set({ selectedModelId: modelId }),

  setSelectedEnvironmentId: (environmentId) => set({ selectedEnvironmentId: environmentId }),

  resetConfig: () =>
    set({
      config: DEFAULT_CAR_CONFIG,
      selectedModelId: DEFAULT_MODEL_ID,
      selectedEnvironmentId: DEFAULT_ENVIRONMENT_ID,
    }),
}));
