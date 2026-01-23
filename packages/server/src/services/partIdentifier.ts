import Anthropic from '@anthropic-ai/sdk';
import { parseGLB, type MeshInfo } from './glbParser';

export interface PartClassification {
  materialName: string;
  partType: 'body' | 'wheel' | 'window' | 'light' | 'mirror' | 'trim' | 'grille' | 'interior' | 'unknown';
  confidence: number;
}

export interface IdentifiedParts {
  paintMaterials: string[];
  wheelMaterials: string[];
  // These stay untouched (original texture)
  windowMaterials: string[];
  lightMaterials: string[];
  otherMaterials: string[];
  allClassifications: PartClassification[];
}

/**
 * Apply position/size heuristics to make initial guesses
 */
function applyHeuristics(meshInfos: MeshInfo[]): Map<string, PartClassification> {
  const guesses = new Map<string, PartClassification>();

  if (meshInfos.length === 0) return guesses;

  // Find model bounds
  let minY = Infinity, maxY = -Infinity;
  let minX = Infinity, maxX = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  let maxVolume = 0;

  meshInfos.forEach((mesh) => {
    minY = Math.min(minY, mesh.center[1]);
    maxY = Math.max(maxY, mesh.center[1]);
    minX = Math.min(minX, mesh.center[0]);
    maxX = Math.max(maxX, mesh.center[0]);
    minZ = Math.min(minZ, mesh.center[2]);
    maxZ = Math.max(maxZ, mesh.center[2]);
    maxVolume = Math.max(maxVolume, mesh.volume);
  });

  const modelHeight = maxY - minY || 1;
  const modelWidth = maxX - minX || 1;
  const modelLength = maxZ - minZ || 1;

  meshInfos.forEach((mesh) => {
    const relY = (mesh.center[1] - minY) / modelHeight;
    const relX = (mesh.center[0] - minX) / modelWidth;
    const relZ = (mesh.center[2] - minZ) / modelLength;
    const relVolume = maxVolume > 0 ? mesh.volume / maxVolume : 0;

    let partType: PartClassification['partType'] = 'unknown';
    let confidence = 0.3;

    // Largest part is likely body
    if (relVolume > 0.4) {
      partType = 'body';
      confidence = 0.8;
    }
    // Low Y + corner positions = wheels
    else if (relY < 0.35 && ((relX < 0.35 || relX > 0.65) && (relZ < 0.35 || relZ > 0.65))) {
      partType = 'wheel';
      confidence = 0.75;
    }
    // High Y, smaller parts = windows/roof
    else if (relY > 0.6 && relVolume < 0.15) {
      partType = 'window';
      confidence = 0.5;
    }
    // Extreme Z (front/back), small = lights
    else if ((relZ > 0.85 || relZ < 0.15) && relVolume < 0.05) {
      partType = 'light';
      confidence = 0.5;
    }
    // Medium size, not at extremes = body part
    else if (relVolume > 0.05 && relVolume < 0.4) {
      partType = 'body';
      confidence = 0.5;
    }

    guesses.set(mesh.materialName, { materialName: mesh.materialName, partType, confidence });
  });

  return guesses;
}

/**
 * Use Claude to classify parts based on mesh geometry
 */
async function classifyWithAI(
  meshInfos: MeshInfo[],
  heuristics: Map<string, PartClassification>
): Promise<PartClassification[]> {
  const anthropic = new Anthropic();

  const meshData = meshInfos.map((m) => ({
    material: m.materialName,
    center: m.center.map((v) => v.toFixed(3)),
    size: m.size.map((v) => v.toFixed(3)),
    volume: m.volume.toFixed(4),
    heuristicGuess: heuristics.get(m.materialName)?.partType || 'unknown',
  }));

  const prompt = `Analyze this segmented 3D CAR model and classify each mesh part.

Coordinate system: Y is up, Z is forward (front of car), X is left-right.

Part types for a car:
- body: Main chassis, fenders, doors, hood, trunk, bumpers, roof panels
- wheel: Tires and rims (usually 4, at corners, low Y, similar sizes)
- window: Glass - windshield, side windows, rear window (upper portion, often thin)
- light: Headlights, taillights (small, at front/rear extremes)
- mirror: Side mirrors (small, at sides)
- grille: Front grille/intake
- trim: Chrome pieces, decorative elements
- interior: Seats, dashboard (if visible)

Mesh data:
${JSON.stringify(meshData, null, 2)}

Classify each part. Respond with ONLY a JSON array:
[{"material": "Material_tripo_part_0", "type": "body", "confidence": 0.9}, ...]`;

  try {
    console.log('[PartIdentifier] Calling Claude for classification...');

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';

    // Extract JSON from response (handle potential markdown wrapping)
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('No JSON array found in response');
    }

    const parsed = JSON.parse(jsonMatch[0]) as Array<{
      material: string;
      type: string;
      confidence: number;
    }>;

    console.log('[PartIdentifier] Claude classified', parsed.length, 'parts');

    return parsed.map((p) => ({
      materialName: p.material,
      partType: p.type as PartClassification['partType'],
      confidence: p.confidence,
    }));
  } catch (error) {
    console.error('[PartIdentifier] AI classification failed, using heuristics:', error);
    return Array.from(heuristics.values());
  }
}

/**
 * Identify parts in a GLB model buffer
 */
export async function identifyParts(glbBuffer: Buffer | ArrayBuffer): Promise<IdentifiedParts> {
  console.log('[PartIdentifier] Parsing GLB...');
  const glbData = parseGLB(glbBuffer);
  console.log('[PartIdentifier] Found', glbData.totalMeshes, 'meshes,', glbData.totalMaterials, 'materials');

  if (glbData.meshes.length === 0) {
    return {
      paintMaterials: [],
      wheelMaterials: [],
      windowMaterials: [],
      lightMaterials: [],
      otherMaterials: [],
      allClassifications: [],
    };
  }

  // Apply heuristics first
  const heuristics = applyHeuristics(glbData.meshes);

  // Use AI to refine classifications
  const classifications = await classifyWithAI(glbData.meshes, heuristics);

  // Group by part type
  const paintMaterials: string[] = [];
  const wheelMaterials: string[] = [];
  const windowMaterials: string[] = [];
  const lightMaterials: string[] = [];
  const otherMaterials: string[] = [];

  classifications.forEach((c) => {
    switch (c.partType) {
      case 'body':
      case 'grille':
      case 'mirror':
      case 'trim':
        paintMaterials.push(c.materialName);
        break;
      case 'wheel':
        wheelMaterials.push(c.materialName);
        break;
      case 'window':
        windowMaterials.push(c.materialName);
        break;
      case 'light':
        lightMaterials.push(c.materialName);
        break;
      default:
        otherMaterials.push(c.materialName);
    }
  });

  console.log('[PartIdentifier] Classification results:');
  console.log('  Body/paint:', paintMaterials.length);
  console.log('  Wheels:', wheelMaterials.length);
  console.log('  Windows:', windowMaterials.length);
  console.log('  Lights:', lightMaterials.length);
  console.log('  Other:', otherMaterials.length);

  return {
    paintMaterials,
    wheelMaterials,
    windowMaterials,
    lightMaterials,
    otherMaterials,
    allClassifications: classifications,
  };
}
