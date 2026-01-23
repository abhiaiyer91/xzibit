import type { CarConfig } from '@xzibit/shared';

const HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;

interface UpdateCarConfigParams {
  bodyColor?: string;
  bodyFinish?: 'gloss' | 'matte' | 'metallic';
  wheelColor?: string;
}

interface UpdateCarConfigResult {
  success: boolean;
  changes: Partial<CarConfig>;
  error?: string;
}

export function validateAndProcessConfigUpdate(
  params: UpdateCarConfigParams
): UpdateCarConfigResult {
  const changes: Partial<CarConfig> = {};

  // Validate and process bodyColor
  if (params.bodyColor) {
    if (!HEX_REGEX.test(params.bodyColor)) {
      return {
        success: false,
        changes: {},
        error: `Invalid body color format: ${params.bodyColor}. Expected hex color like #FF0000`,
      };
    }
    changes.bodyColor = params.bodyColor;
  }

  // Validate and process wheelColor
  if (params.wheelColor) {
    if (!HEX_REGEX.test(params.wheelColor)) {
      return {
        success: false,
        changes: {},
        error: `Invalid wheel color format: ${params.wheelColor}. Expected hex color like #000000`,
      };
    }
    changes.wheelColor = params.wheelColor;
  }

  // Validate bodyFinish
  if (params.bodyFinish) {
    if (!['gloss', 'matte', 'metallic'].includes(params.bodyFinish)) {
      return {
        success: false,
        changes: {},
        error: `Invalid finish: ${params.bodyFinish}. Must be gloss, matte, or metallic`,
      };
    }
    changes.bodyFinish = params.bodyFinish;
  }

  return {
    success: true,
    changes,
  };
}

// Color name to hex mapping for common colors
export const COLOR_MAP: Record<string, string> = {
  // Porsche classics
  'guards red': '#C00000',
  'miami blue': '#00A1E0',
  'riviera blue': '#5B9BD5',
  'racing yellow': '#FFD700',
  'gt silver': '#9BA4A8',
  'chalk': '#E8E4DC',
  'carrara white': '#F5F5F5',
  'jet black': '#0A0A0A',
  'gentian blue': '#0F3A6D',
  'pts green': '#4A6741',

  // Classic car colors
  'british racing green': '#004225',
  'ferrari red': '#FF2800',
  'gulf blue': '#6AADE4',
  'gulf orange': '#F37021',

  // Common colors
  'red': '#FF0000',
  'blue': '#0000FF',
  'green': '#00FF00',
  'black': '#000000',
  'white': '#FFFFFF',
  'silver': '#C0C0C0',
  'gray': '#808080',
  'grey': '#808080',
  'yellow': '#FFFF00',
  'orange': '#FFA500',
  'purple': '#800080',
  'pink': '#FFC0CB',

  // Descriptive colors
  'midnight blue': '#191970',
  'navy': '#001F3F',
  'forest green': '#228B22',
  'burgundy': '#800020',
  'champagne': '#F7E7CE',
  'nardo gray': '#8C8C8C',
  'cement gray': '#7D7D7D',
};

export function lookupColor(colorName: string): string | null {
  const normalized = colorName.toLowerCase().trim();
  return COLOR_MAP[normalized] || null;
}
