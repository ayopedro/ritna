import { expect, test } from '@playwright/test';
import { adminSession } from './helpers/admin-session';

test('admin uploads a photo, it appears in the public gallery, and deleting removes it', async ({ page, context }) => {
  test.setTimeout(90_000);
  const caption = `E2E photo ${Date.now()}`;
  const cleanup = await adminSession(context);
  try {
    await page.goto('/admin');
    const gallery = page.getByRole('region', { name: 'Gallery' });
    await gallery.getByLabel('Choose photos to upload').setInputFiles('public/assets/ritna1.jpg');
    await gallery.getByLabel('Caption for ritna1.jpg').fill(caption);
    await gallery.getByRole('combobox', { name: 'Album' }).fill('E2E album');

    await gallery.getByRole('button', { name: 'Upload 1 photo' }).click();
    await expect(gallery.getByRole('alert')).toHaveText('Confirm you have permission to publish these photos.');
    await gallery.getByRole('checkbox', { name: /I have permission to publish/ }).check();
    await gallery.getByRole('button', { name: 'Upload 1 photo' }).click();
    await expect(gallery.getByRole('img', { name: caption })).toBeVisible({ timeout: 20_000 });
    // A fully successful batch clears the upload list.
    await expect(gallery.getByLabel('Caption for ritna1.jpg')).toBeHidden();

    // Uploads are re-encoded in the browser, so the stored file is a resized JPEG.
    const { data } = await (await context.request.get('/api/admin/gallery')).json();
    const image = data.images.find((entry: { caption: string }) => entry.caption === caption);
    expect(Math.max(image.width, image.height)).toBeLessThanOrEqual(2400);
    const thumb = await context.request.get(`/api/gallery/${image.id}/thumb`);
    expect(thumb.headers()['content-type']).toBe('image/jpeg');
    expect(thumb.headers()['cache-control']).toContain('immutable');

    await page.goto('/gallery');
    const lightbox = page.getByRole('dialog', { name: caption });
    // The grid is server-rendered; retry until the client script has hydrated.
    await expect(async () => {
      await page.getByRole('button', { name: `Open photo: ${caption}` }).click();
      await expect(lightbox).toBeVisible({ timeout: 1_000 });
    }).toPass({ timeout: 20_000 });
    await page.keyboard.press('Escape');
    await expect(lightbox).toBeHidden();

    await page.goto('/admin');
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('region', { name: 'Gallery' }).getByRole('button', { name: `Delete photo ${caption}` }).click();
    await expect(page.getByRole('region', { name: 'Gallery' }).getByRole('img', { name: caption })).toBeHidden();
    expect((await context.request.get(`/api/gallery/${image.id}/thumb`)).status()).toBe(404);
  } finally {
    cleanup();
  }
});

test('gallery uploads reject non-JPEG bytes and missing consent', async ({ context, baseURL }) => {
  const cleanup = await adminSession(context);
  try {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0]);
    const fields = { album: 'E2E', width: '10', height: '10' };
    const file = (name: string) => ({ name, mimeType: 'image/jpeg', buffer: png });
    // Admin mutations must come from the app's own origin.
    const headers = { origin: new URL(baseURL!).origin };
    const noConsent = await context.request.post('/api/admin/gallery', { headers, multipart: { ...fields, full: file('a.jpg'), thumb: file('b.jpg') } });
    expect(noConsent.status()).toBe(400);
    const notJpeg = await context.request.post('/api/admin/gallery', { headers, multipart: { ...fields, consent: 'true', full: file('a.jpg'), thumb: file('b.jpg') } });
    expect(notJpeg.status()).toBe(415);
  } finally {
    cleanup();
  }
});
