import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const STORAGE_ENDPOINT = process.env.STORAGE_ENDPOINT;
const STORAGE_BUCKET = process.env.STORAGE_BUCKET;
const STORAGE_ACCESS_KEY = process.env.STORAGE_ACCESS_KEY;
const STORAGE_SECRET_KEY = process.env.STORAGE_SECRET_KEY;
const STORAGE_PUBLIC_URL = process.env.STORAGE_PUBLIC_URL;

let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (!s3Client) {
    if (!STORAGE_ENDPOINT || !STORAGE_ACCESS_KEY || !STORAGE_SECRET_KEY) {
      throw new Error('Storage environment variables not configured');
    }

    s3Client = new S3Client({
      endpoint: STORAGE_ENDPOINT,
      region: 'auto',
      credentials: {
        accessKeyId: STORAGE_ACCESS_KEY,
        secretAccessKey: STORAGE_SECRET_KEY,
      },
      forcePathStyle: true,
    });
  }

  return s3Client;
}

export function isStorageConfigured(): boolean {
  return !!(STORAGE_ENDPOINT && STORAGE_BUCKET && STORAGE_ACCESS_KEY && STORAGE_SECRET_KEY);
}

export async function uploadModel(data: ArrayBuffer, key: string): Promise<string> {
  if (!STORAGE_BUCKET) {
    throw new Error('STORAGE_BUCKET not configured');
  }

  const client = getS3Client();

  const command = new PutObjectCommand({
    Bucket: STORAGE_BUCKET,
    Key: `generated/${key}`,
    Body: Buffer.from(data),
    ContentType: 'model/gltf-binary',
  });

  await client.send(command);

  // Return public URL
  const publicBase = STORAGE_PUBLIC_URL || STORAGE_ENDPOINT;
  return `${publicBase}/${STORAGE_BUCKET}/generated/${key}`;
}

export const storage = {
  uploadModel,
  isStorageConfigured,
};
