/**
 * GLB Parser - Extract mesh information from GLB buffer
 */

export interface MeshInfo {
  index: number;
  name: string;
  materialName: string;
  center: [number, number, number];
  size: [number, number, number];
  volume: number;
}

export interface GLBMeshData {
  meshes: MeshInfo[];
  totalMeshes: number;
  totalMaterials: number;
}

interface GLTFJson {
  meshes?: Array<{
    name?: string;
    primitives?: Array<{ material?: number; attributes?: { POSITION?: number } }>;
  }>;
  materials?: Array<{ name?: string }>;
  nodes?: Array<{ name?: string; mesh?: number; translation?: number[]; scale?: number[] }>;
  accessors?: Array<{ min?: number[]; max?: number[] }>;
}

/**
 * Parse a GLB buffer and extract mesh information
 */
export function parseGLB(buffer: Buffer | ArrayBuffer): GLBMeshData {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);

  // GLB header: magic (4) + version (4) + length (4) = 12 bytes
  // Then chunks: length (4) + type (4) + data
  let offset = 12;

  // First chunk is JSON
  const jsonLength = buf.readUInt32LE(offset);
  offset += 8; // Skip length (4) and type (4)

  const jsonData = buf.slice(offset, offset + jsonLength).toString('utf8');
  const gltf: GLTFJson = JSON.parse(jsonData);

  return extractMeshInfo(gltf);
}

/**
 * Extract mesh info from parsed GLTF JSON
 */
function extractMeshInfo(gltf: GLTFJson): GLBMeshData {
  const meshes = gltf.meshes || [];
  const materials = gltf.materials || [];
  const nodes = gltf.nodes || [];
  const accessors = gltf.accessors || [];

  const meshInfos: MeshInfo[] = meshes.map((mesh, meshIndex) => {
    const primitive = mesh.primitives?.[0];
    const materialIndex = primitive?.material;
    const materialName =
      materialIndex !== undefined
        ? materials[materialIndex]?.name || `material_${materialIndex}`
        : 'unknown';

    // Get position accessor for bounding box
    const posAccessorIndex = primitive?.attributes?.POSITION;
    const posAccessor = posAccessorIndex !== undefined ? accessors[posAccessorIndex] : null;

    const min = (posAccessor?.min as [number, number, number]) || [0, 0, 0];
    const max = (posAccessor?.max as [number, number, number]) || [0, 0, 0];

    // Find node transform
    const node = nodes.find((n) => n.mesh === meshIndex);
    const translation = (node?.translation as [number, number, number]) || [0, 0, 0];
    const scale = (node?.scale as [number, number, number]) || [1, 1, 1];

    // Apply transform to bounding box
    const worldMin: [number, number, number] = [
      min[0] * scale[0] + translation[0],
      min[1] * scale[1] + translation[1],
      min[2] * scale[2] + translation[2],
    ];
    const worldMax: [number, number, number] = [
      max[0] * scale[0] + translation[0],
      max[1] * scale[1] + translation[1],
      max[2] * scale[2] + translation[2],
    ];

    const size: [number, number, number] = [
      worldMax[0] - worldMin[0],
      worldMax[1] - worldMin[1],
      worldMax[2] - worldMin[2],
    ];

    const center: [number, number, number] = [
      (worldMin[0] + worldMax[0]) / 2,
      (worldMin[1] + worldMax[1]) / 2,
      (worldMin[2] + worldMax[2]) / 2,
    ];

    const volume = Math.abs(size[0] * size[1] * size[2]);

    return {
      index: meshIndex,
      name: mesh.name || `mesh_${meshIndex}`,
      materialName,
      center,
      size,
      volume,
    };
  });

  return {
    meshes: meshInfos,
    totalMeshes: meshes.length,
    totalMaterials: materials.length,
  };
}
