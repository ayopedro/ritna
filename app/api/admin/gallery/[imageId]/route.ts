import { NextResponse } from 'next/server';
import { z } from 'zod';
import { withApi } from '@/app/lib/api/handler';
import { deleteGalleryImage, galleryUpdateSchema, updateGalleryImage } from '@/app/lib/gallery/service';

type Context = { params: Promise<{ imageId: string }> };
const notFound = () => NextResponse.json({ success: false, message: 'Photo not found.' }, { status: 404 });

export const PATCH = withApi(
  '/api/admin/gallery/[imageId]',
  async (request, context: Context) => {
    const { imageId } = await context.params;
    if (!z.uuid().safeParse(imageId).success) return notFound();
    const parsed = galleryUpdateSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? 'Invalid update.' }, { status: 400 });
    const image = await updateGalleryImage(imageId, parsed.data);
    return image ? NextResponse.json({ success: true, data: image }) : notFound();
  },
  true,
);

export const DELETE = withApi(
  '/api/admin/gallery/[imageId]',
  async (_request, context: Context) => {
    const { imageId } = await context.params;
    if (!z.uuid().safeParse(imageId).success || !(await deleteGalleryImage(imageId))) return notFound();
    return NextResponse.json({ success: true });
  },
  true,
);
