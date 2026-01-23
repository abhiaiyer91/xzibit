export interface ModelConfig {
  id: string;
  name: string;
  year?: number;
  path: string;
  paintMaterials: string[];
  wheelMaterials: string[];
}

export interface MakeConfig {
  id: string;
  name: string;
  logo?: string;
  models: ModelConfig[];
}

export const CAR_DIRECTORY: MakeConfig[] = [
  {
    id: 'porsche',
    name: 'Porsche',
    models: [
      {
        id: 'carrera',
        name: '911 Carrera',
        path: '/models/porsche_carrera/scene.gltf',
        paintMaterials: ['paint'],
        wheelMaterials: ['silver'],
      },
      {
        id: '930_turbo',
        name: '911 Turbo (930)',
        year: 1975,
        path: '/models/porsche_930_turbo/scene.gltf',
        paintMaterials: ['paint'],
        wheelMaterials: ['930_rim'],
      },
      {
        id: '911_4s',
        name: '911 Carrera 4S',
        path: '/models/porsche_911_4s/scene.gltf',
        paintMaterials: ['paint'],
        wheelMaterials: ['silver'],
      },
    ],
  },
  {
    id: 'bmw',
    name: 'BMW',
    models: [
      {
        id: 'bmw_m4_2024',
        name: 'M4 Competition',
        year: 2024,
        path: '/models/bmw_m4_2024/scene.gltf',
        paintMaterials: ['m4_2024_paint'],
        wheelMaterials: ['tc13'],
      },
      {
        id: 'bmw_1m',
        name: '1M Coupe',
        path: '/models/bmw_1m/scene.gltf',
        paintMaterials: ['livrea'],
        wheelMaterials: ['rt_rim'],
      },
    ],
  },
  {
    id: 'tesla',
    name: 'Tesla',
    models: [
      {
        id: 'tesla_model',
        name: 'Model S',
        path: '/models/tesla_model/scene.gltf',
        paintMaterials: ['matte__ff0f0', 'matte__994f4'],
        wheelMaterials: ['matte__ff808'],
      },
    ],
  },
  {
    id: 'tron',
    name: 'Tron',
    models: [
      {
        id: 'tron_tank',
        name: 'Light Tank',
        path: '/models/tron_tank/scene.gltf',
        paintMaterials: ['__empty__'],
        wheelMaterials: ['motion'],
      },
    ],
  },
  {
    id: 'ai-generated',
    name: 'AI Generated',
    models: [
      {
        id: 'generated_porsche_custom_m9ypnz',
        name: 'Porsche Custom',
        path: '/models/generated/generated_porsche_custom_m9ypnz/model.glb',
        paintMaterials: [],
        wheelMaterials: [],
      },
      {
        id: 'generated_turbo_legend_mkqb2eso',
        name: 'Turbo Legend',
        path: '/models/generated/generated_turbo_legend_mkqb2eso/model.glb',
        paintMaterials: [],
        wheelMaterials: [],
      },
    ],
  },
];

// Flat list for backward compatibility
export const AVAILABLE_MODELS: ModelConfig[] = CAR_DIRECTORY.flatMap((make) => make.models);

export const DEFAULT_MAKE_ID = 'porsche';
export const DEFAULT_MODEL_ID = 'carrera';

export function getMakeById(id: string): MakeConfig | undefined {
  return CAR_DIRECTORY.find((m) => m.id === id);
}

export function getModelById(id: string): ModelConfig | undefined {
  return AVAILABLE_MODELS.find((m) => m.id === id);
}

export function getModelsByMake(makeId: string): ModelConfig[] {
  return getMakeById(makeId)?.models || [];
}

export function getMakeByModelId(modelId: string): MakeConfig | undefined {
  return CAR_DIRECTORY.find((make) => make.models.some((m) => m.id === modelId));
}
