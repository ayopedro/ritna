import { expect, test } from 'bun:test';
import { galleryUpdateSchema, galleryUploadSchema, isJpeg } from '../../app/lib/gallery/service';
import { galleryKey } from '../../app/lib/gallery/storage';

const upload = { album: '  Book   launch ', caption: '   ', width: '2400', height: '1600', consent: 'true' };

test('uploads need an album, consent and sane dimensions; blank captions become null', () => {
  const parsed = galleryUploadSchema.parse(upload);
  expect(parsed).toEqual({ album: 'Book launch', caption: null, width: 2400, height: 1600, consent: 'true' });
  expect(galleryUploadSchema.safeParse({ ...upload, consent: null }).success).toBe(false);
  expect(galleryUploadSchema.safeParse({ ...upload, album: ' ' }).success).toBe(false);
  expect(galleryUploadSchema.safeParse({ ...upload, album: 'x'.repeat(61) }).success).toBe(false);
  expect(galleryUploadSchema.safeParse({ ...upload, caption: 'x'.repeat(201) }).success).toBe(false);
  expect(galleryUploadSchema.safeParse({ ...upload, width: '0' }).success).toBe(false);
  expect(galleryUploadSchema.safeParse({ ...upload, height: '9000' }).success).toBe(false);
});

test('updates change album or caption, and clearing a caption stores null', () => {
  expect(galleryUpdateSchema.parse({ caption: '' })).toEqual({ caption: null });
  expect(galleryUpdateSchema.parse({ album: 'Readers' })).toEqual({ album: 'Readers' });
  expect(galleryUpdateSchema.safeParse({}).success).toBe(false);
  expect(galleryUpdateSchema.safeParse({ album: 'Readers', width: 5 }).success).toBe(false);
});

test('only JPEG bytes are accepted', () => {
  expect(isJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(true);
  expect(isJpeg(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe(false);
  expect(isJpeg(new Uint8Array([0x3c, 0x73, 0x76, 0x67]))).toBe(false);
  expect(isJpeg(new Uint8Array([]))).toBe(false);
});

test('storage keys are per photo and per size', () => {
  expect(galleryKey('abc', 'full')).toBe('gallery/abc/full.jpg');
  expect(galleryKey('abc', 'thumb')).toBe('gallery/abc/thumb.jpg');
});
