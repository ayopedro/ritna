/**
 * Browser-only: re-encode a photo as JPEG at two sizes before upload. This keeps
 * phone photos (often 5–12 MB) small, honours EXIF rotation, and strips EXIF
 * metadata such as GPS location, which matters for readers' photos.
 */
export const FULL_EDGE = 2400;
export const THUMB_EDGE = 800;

export type ResizedPhoto = { full: Blob; thumb: Blob; width: number; height: number };

function encode(bitmap: ImageBitmap, maxEdge: number, quality: number) {
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot process images.');
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, width, height);
  return new Promise<{ blob: Blob; width: number; height: number }>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve({ blob, width, height }) : reject(new Error('Unable to process this photo.'))), 'image/jpeg', quality),
  );
}

export async function resizePhoto(file: File): Promise<ResizedPhoto> {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error('This image format is not supported. Use JPEG, PNG or WebP.');
  });
  try {
    const full = await encode(bitmap, FULL_EDGE, 0.85);
    const thumb = await encode(bitmap, THUMB_EDGE, 0.8);
    return { full: full.blob, thumb: thumb.blob, width: full.width, height: full.height };
  } finally {
    bitmap.close();
  }
}
