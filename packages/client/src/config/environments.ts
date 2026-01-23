export interface EnvironmentConfig {
  id: string;
  name: string;
  preset: 'apartment' | 'city' | 'dawn' | 'forest' | 'lobby' | 'night' | 'park' | 'studio' | 'sunset' | 'warehouse';
  showBackground: boolean;
  backgroundBlur: number;
  floorColor: string;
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
    backgroundBlur: 0,
    floorColor: '#0a0a0a',
    fogColor: '#0a0a0a',
    fogNear: 8,
    fogFar: 35,
  },
  {
    id: 'sunset',
    name: 'Sunset',
    preset: 'sunset',
    showBackground: true,
    backgroundBlur: 0.5,
    floorColor: '#2a1f15',
    fogColor: '#8b7355',
    fogNear: 20,
    fogFar: 80,
  },
  {
    id: 'city',
    name: 'City',
    preset: 'city',
    showBackground: true,
    backgroundBlur: 0.4,
    floorColor: '#1a1a1f',
    fogColor: '#3a3a4a',
    fogNear: 20,
    fogFar: 80,
  },
  {
    id: 'forest',
    name: 'Forest',
    preset: 'forest',
    showBackground: true,
    backgroundBlur: 0.5,
    floorColor: '#1a2015',
    fogColor: '#4a5a40',
    fogNear: 20,
    fogFar: 80,
  },
  {
    id: 'night',
    name: 'Night',
    preset: 'night',
    showBackground: true,
    backgroundBlur: 0.3,
    floorColor: '#08080c',
    fogColor: '#15152a',
    fogNear: 15,
    fogFar: 60,
  },
  {
    id: 'warehouse',
    name: 'Warehouse',
    preset: 'warehouse',
    showBackground: false,
    backgroundBlur: 0,
    floorColor: '#0f0f0f',
    fogColor: '#0a0a0a',
    fogNear: 8,
    fogFar: 35,
  },
];

export const DEFAULT_ENVIRONMENT_ID = 'studio';

export function getEnvironmentById(id: string): EnvironmentConfig | undefined {
  return AVAILABLE_ENVIRONMENTS.find((e) => e.id === id);
}
