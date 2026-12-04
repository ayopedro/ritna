import { asc, desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/app/lib/db';
import { galleryImages } from '@/app/lib/db/schema';
import { galleryKey, galleryStorage } from './storage';

export const GALLERY_LIMITS = { fullBytes: 5 * 1024 * 1024, thumbBytes: 800 * 1024, maxDimension: 4000 } as const;

const album = z
  .string()
  .trim()
  .min(1, 'Choose an album.')
  .max(60, 'Album names are at most 60 characters.')
  .transform((value) => value.replace(/\s+/g, ' '));
const caption = z
  .string()
  .trim()
  .max(200, 'Captions are at most 200 characters.')
  .transform((value) => value || null);

export const galleryUploadSchema = z.object({
  album,
  caption: caption.optional().default(null),
  width: z.coerce.number().int().min(1).max(GALLERY_LIMITS.maxDimension),
  height: z.coerce.number().int().min(1).max(GALLERY_LIMITS.maxDimension),
  consent: z.literal('true', { error: 'Confirm you have permission to publish this photo.' }),
});

export const galleryUpdateSchema = z
  .object({ album: album.optional(), caption: caption.nullable().optional() })
  .strict()
  .refine((value) => value.album !== undefined || value.caption !== undefined, { message: 'Nothing to update.' });

/** A JPEG starts with FF D8 FF; the browser re-encodes every upload to JPEG before sending it. */
export const isJpeg = (bytes: Uint8Array) => bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

export type GalleryImage = {
  id: string;
  album: string;
  caption: string | null;
  width: number;
  height: number;
  createdAt: string;
};

const columns = {
  id: galleryImages.id,
  album: galleryImages.album,
  caption: galleryImages.caption,
  width: galleryImages.width,
  height: galleryImages.height,
  createdAt: galleryImages.createdAt,
};
const toImage = (row: { createdAt: Date } & Omit<GalleryImage, 'createdAt'>): GalleryImage => ({
  ...row,
  createdAt: row.createdAt.toISOString(),
});

export async function listGallery(limit?: number): Promise<GalleryImage[]> {
  const query = db.select(columns).from(galleryImages).orderBy(desc(galleryImages.createdAt));
  return (await (limit ? query.limit(limit) : query)).map(toImage);
}

/** Albums with photo counts, the busiest first. */
export async function listAlbums() {
  const count = sql<number>`count(*)::int`;
  return db
    .select({ album: galleryImages.album, count })
    .from(galleryImages)
    .groupBy(galleryImages.album)
    .orderBy(desc(count), asc(galleryImages.album));
}

export async function createGalleryImage(
  input: z.infer<typeof galleryUploadSchema>,
  full: Uint8Array,
  thumb: Uint8Array,
): Promise<GalleryImage> {
  const id = crypto.randomUUID();
  const storage = galleryStorage();
  // Files first: a row never points at missing files. If the insert fails, clean up.
  await storage.put(galleryKey(id, 'full'), full, 'image/jpeg');
  await storage.put(galleryKey(id, 'thumb'), thumb, 'image/jpeg');
  try {
    const [row] = await db
      .insert(galleryImages)
      .values({ id, album: input.album, caption: input.caption, width: input.width, height: input.height, sizeBytes: full.length })
      .returning(columns);
    return toImage(row);
  } catch (error) {
    await Promise.allSettled([storage.remove(galleryKey(id, 'full')), storage.remove(galleryKey(id, 'thumb'))]);
    throw error;
  }
}

export async function updateGalleryImage(id: string, input: z.infer<typeof galleryUpdateSchema>) {
  const [row] = await db
    .update(galleryImages)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(galleryImages.id, id))
    .returning(columns);
  return row ? toImage(row) : null;
}

export async function deleteGalleryImage(id: string) {
  const [row] = await db.delete(galleryImages).where(eq(galleryImages.id, id)).returning({ id: galleryImages.id });
  if (!row) return false;
  const storage = galleryStorage();
  await Promise.allSettled([storage.remove(galleryKey(id, 'full')), storage.remove(galleryKey(id, 'thumb'))]);
  return true;
}

export const galleryImageUrl = (id: string, variant: 'full' | 'thumb') => `/api/gallery/${id}/${variant}`;
