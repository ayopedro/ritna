import { NextResponse } from 'next/server';
import { withApi } from '@/app/lib/api/handler';
import {
  GALLERY_LIMITS,
  createGalleryImage,
  galleryUploadSchema,
  isJpeg,
  listAlbums,
  listGallery,
} from '@/app/lib/gallery/service';

export const GET = withApi(
  '/api/admin/gallery',
  async () => {
    const [images, albums] = await Promise.all([listGallery(), listAlbums()]);
    return NextResponse.json({ success: true, data: { images, albums } });
  },
  true,
);

const bad = (message: string, status = 400) => NextResponse.json({ success: false, message }, { status });

/** One photo per request: a full-size JPEG and a thumbnail, both resized in the browser. */
export const POST = withApi(
  '/api/admin/gallery',
  async (request) => {
    const form = await request.formData().catch(() => null);
    if (!form) return bad('Send the photo as a form upload.');
    const fields = galleryUploadSchema.safeParse({
      album: form.get('album') ?? '',
      caption: form.get('caption') ?? '',
      width: form.get('width'),
      height: form.get('height'),
      consent: form.get('consent'),
    });
    if (!fields.success) return bad(fields.error.issues[0]?.message ?? 'Invalid photo details.');
    const full = form.get('full');
    const thumb = form.get('thumb');
    if (!(full instanceof File) || !(thumb instanceof File)) return bad('Attach the photo.');
    if (full.size > GALLERY_LIMITS.fullBytes || thumb.size > GALLERY_LIMITS.thumbBytes)
      return bad('That photo is too large after resizing. Try a smaller one.', 413);
    const [fullBytes, thumbBytes] = await Promise.all([full.bytes(), thumb.bytes()]);
    if (!isJpeg(fullBytes) || !isJpeg(thumbBytes)) return bad('Only photos (JPEG) can be uploaded.', 415);
    const image = await createGalleryImage(fields.data, fullBytes, thumbBytes);
    return NextResponse.json({ success: true, data: image }, { status: 201 });
  },
  true,
);
