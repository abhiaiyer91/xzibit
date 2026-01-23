/**
 * Mesh patterns for identifying car parts in 3D models
 * These patterns are matched against mesh names (case-insensitive)
 */

export const BODY_MESH_PATTERNS = [
  'body',
  'paint',
  'exterior',
  'chassis',
  'hood',
  'bonnet',
  'door',
  'fender',
  'bumper',
  'trunk',
  'boot',
  'roof',
  'quarter',
  'panel',
  'side',
  'front',
  'rear',
  'skirt',
];

export const WHEEL_MESH_PATTERNS = [
  'wheel',
  'rim',
  'alloy',
  'spoke',
];

export const GLASS_MESH_PATTERNS = [
  'glass',
  'window',
  'windshield',
  'windscreen',
];

export const EXCLUDE_FROM_BODY = [
  'glass',
  'window',
  'light',
  'lamp',
  'chrome',
  'trim',
  'badge',
  'logo',
  'interior',
  'seat',
  'tire',
  'tyre',
  'rubber',
  'grille',
  'grill',
];

/**
 * Check if a mesh name matches body patterns and doesn't match exclusions
 */
export function isBodyMesh(name: string): boolean {
  const lowerName = name.toLowerCase();

  // Check exclusions first
  if (EXCLUDE_FROM_BODY.some((pattern) => lowerName.includes(pattern))) {
    return false;
  }

  // Check if matches body pattern
  return BODY_MESH_PATTERNS.some((pattern) => lowerName.includes(pattern));
}

/**
 * Check if a mesh name matches wheel patterns
 */
export function isWheelMesh(name: string): boolean {
  const lowerName = name.toLowerCase();
  return (
    WHEEL_MESH_PATTERNS.some((pattern) => lowerName.includes(pattern)) &&
    !lowerName.includes('tire') &&
    !lowerName.includes('tyre')
  );
}
