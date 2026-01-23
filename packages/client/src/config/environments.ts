export interface EnvironmentConfig {
  id: string;
  name: string;
  preset: 'apartment' | 'city' | 'dawn' | 'forest' | 'lobby' | 'night' | 'park' | 'studio' | 'sunset' | 'warehouse';
  showBackground: boolean;
  fogColor: string;
  fogNear: number;
  fogFar: number;
}

export const AVAILABLE_ENVIRONMENTS: EnvironmentConfig[] = [
  {
    id: 'studio',
    name: 'Studio',
    preset: 'studio',
    showBackground: false,
    fogColor: '#0a0a0a',
    fogNear: 8,
    fogFar: 35,
  },
  {
    id: 'sunset',
    name: 'Sunset',
    preset: 'sunset',
    showBackground: true,
    fogColor: '#1a1510',
    fogNear: 15,
    fogFar: 50,
  },
  {
    id: 'city',
    name: 'City',
    preset: 'city',
    showBackground: true,
    fogColor: '#0a0a12',
    fogNear: 15,
    fogFar: 50,
  },
  {
    id: 'forest',
    name: 'Forest',
    preset: 'forest',
    showBackground: true,
    fogColor: '#0a120a',
    fogNear: 15,
    fogFar: 50,
  },
  {
    id: 'night',
    name: 'Night',
    preset: 'night',
    showBackground: true,
    fogColor: '#050508',
    fogNear: 10,
    fogFar: 40,
  },
  {
    id: 'warehouse',
    name: 'Warehouse',
    preset: 'warehouse',
    showBackground: false,
    fogColor: '#0a0a0a',
    fogNear: 8,
    fogFar: 35,
  },
];

export const DEFAULT_ENVIRONMENT_ID = 'studio';

export function getEnvironmentById(id: string): EnvironmentConfig | undefined {
  return AVAILABLE_ENVIRONMENTS.find((e) => e.id === id);
}
