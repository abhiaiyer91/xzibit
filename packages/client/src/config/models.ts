export interface ModelConfig {
  id: string;
  name: string;
  path: string;
  paintMaterials: string[];
  wheelMaterials: string[];
}

export const AVAILABLE_MODELS: ModelConfig[] = [
  {
    id: 'carrera',
    name: 'Porsche Carrera',
    path: '/models/porsche_carrera/scene.gltf',
    paintMaterials: ['paint'],
    wheelMaterials: ['silver'],
  },
  {
    id: '930_turbo',
    name: '1975 Porsche 911 Turbo',
    path: '/models/porsche_930_turbo/scene.gltf',
    paintMaterials: ['paint'],
    wheelMaterials: ['930_rim'],
  },
];

export const DEFAULT_MODEL_ID = 'carrera';

export function getModelById(id: string): ModelConfig | undefined {
  return AVAILABLE_MODELS.find((m) => m.id === id);
}
