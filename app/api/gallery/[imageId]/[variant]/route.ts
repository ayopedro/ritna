import { z } from 'zod';
import { logError } from '@/app/lib/logger';
import { galleryKey, galleryStorage } from '@/app/lib/gallery/storage';

/**
 * Serves gallery files from the private bucket. Each id's files never change
 * (a new photo gets a new id), so they can be cached for a year.
 */
export async function GET(_request: Request, context: { params: Promise<{ imageId: string; variant: string }> }) {
  const { imageId, variant } = await context.params;
  if (!z.uuid().safeParse(imageId).success || (variant !== 'full' && variant !== 'thumb'))
    return new Response('Not found', { status: 404 });
  try {
    const bytes = await galleryStorage().get(galleryKey(imageId, variant));
    if (!bytes) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
    return new Response(bytes as BodyInit, {
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(bytes.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    logError('gallery.read_failed', error);
    return new Response('Unavailable', { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
