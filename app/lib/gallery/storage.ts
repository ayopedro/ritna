import { S3Client } from 'bun';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

/**
 * Object storage for gallery files. In deployments this is the Railway bucket
 * (S3_ENDPOINT, S3_BUCKET, S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY).
 * Outside production, with no bucket configured, files go to .data/ so local
 * development and tests need no cloud credentials.
 */
export interface GalleryStorage {
  put(key: string, body: Uint8Array, contentType: string): Promise<void>;
  get(key: string): Promise<Uint8Array | null>;
  remove(key: string): Promise<void>;
}

function s3Storage(): GalleryStorage {
  const client = new S3Client({
    endpoint: process.env.S3_ENDPOINT,
    bucket: process.env.S3_BUCKET,
    region: process.env.S3_REGION,
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    virtualHostedStyle: process.env.S3_VIRTUAL_HOSTED_STYLE === 'true',
  });
  return {
    async put(key, body, contentType) {
      await client.write(key, body, { type: contentType });
    },
    async get(key) {
      const file = client.file(key);
      if (!(await file.exists())) return null;
      return new Uint8Array(await file.arrayBuffer());
    },
    async remove(key) {
      await client.delete(key);
    },
  };
}

function localStorage(root = join(process.cwd(), '.data')): GalleryStorage {
  const path = (key: string) => {
    if (key.includes('..')) throw new Error('Invalid storage key.');
    return join(root, key);
  };
  return {
    async put(key, body) {
      await mkdir(dirname(path(key)), { recursive: true });
      await writeFile(path(key), body);
    },
    async get(key) {
      return readFile(path(key)).then((buffer) => new Uint8Array(buffer)).catch(() => null);
    },
    async remove(key) {
      await rm(path(key), { force: true });
    },
  };
}

let storage: GalleryStorage | undefined;
export function galleryStorage(): GalleryStorage {
  if (storage) return storage;
  if (process.env.S3_BUCKET) return (storage = s3Storage());
  if (process.env.NODE_ENV === 'production') throw new Error('Gallery storage is not configured (S3_BUCKET is missing).');
  return (storage = localStorage());
}

export const galleryKey = (id: string, variant: 'full' | 'thumb') => `gallery/${id}/${variant}.jpg`;
