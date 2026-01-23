export interface CarConfig {
  bodyColor: string;
  bodyFinish: 'gloss' | 'matte' | 'metallic';
  wheelColor: string;
}

export const DEFAULT_CAR_CONFIG: CarConfig = {
  bodyColor: '#FFFFFF',
  bodyFinish: 'gloss',
  wheelColor: '#1A1A1A',
};
