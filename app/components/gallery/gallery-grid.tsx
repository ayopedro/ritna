'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryImage } from '@/app/lib/gallery/service';

const src = (id: string, variant: 'full' | 'thumb') => `/api/gallery/${id}/${variant}`;

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const albums = useMemo(() => {
    const counts = new Map<string, number>();
    for (const image of images) counts.set(image.album, (counts.get(image.album) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [images]);
  const [album, setAlbum] = useState<string | null>(null);
  const shown = album ? images.filter((image) => image.album === album) : images;
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      {albums.length > 1 && (
        <div role='group' aria-label='Albums' className='mb-8 flex flex-wrap gap-2'>
          {[[null, images.length] as const, ...albums].map(([name, count]) => (
            <button
              key={name ?? 'all'}
              type='button'
              aria-pressed={album === name}
              onClick={() => setAlbum(name)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                album === name ? 'bg-brass text-ink' : 'border border-white/15 text-white/70 hover:border-white/30 hover:text-white'
              }`}
            >
              {name ?? 'All photos'} <span className='tabular-nums opacity-60'>{count}</span>
            </button>
          ))}
        </div>
      )}
      <ul className='columns-1 gap-4 sm:columns-2 lg:columns-3'>
        {shown.map((image, index) => (
          <li key={image.id} className='mb-4 break-inside-avoid'>
            <button
              type='button'
              onClick={() => setOpen(index)}
              aria-label={`Open photo${image.caption ? `: ${image.caption}` : ''}`}
              className='group relative block w-full overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass'
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- served pre-sized from our media route */}
              <img
                src={src(image.id, 'thumb')}
                alt={image.caption ?? `Photo from ${image.album}`}
                width={image.width}
                height={image.height}
                loading='lazy'
                className='h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]'
              />
              <span className='pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 via-black/20 to-transparent p-4 pt-12 text-left opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'>
                <span className='block text-[11px] font-semibold tracking-[0.2em] text-brass uppercase'>{image.album}</span>
                {image.caption && <span className='mt-1 block font-serif text-lg leading-snug text-white'>{image.caption}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && shown[open] && <Lightbox images={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}

function Lightbox({ images, index, onIndex, onClose }: { images: GalleryImage[]; index: number; onIndex: (index: number) => void; onClose: () => void }) {
  const image = images[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const go = useCallback((step: number) => onIndex((index + step + images.length) % images.length), [index, images.length, onIndex]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  return (
    <div
      role='dialog'
      aria-modal='true'
      aria-label={image.caption ?? 'Photo'}
      className='fixed inset-0 z-50 flex flex-col bg-black/95'
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className='flex items-center justify-between px-4 py-3 text-sm text-white/60 sm:px-6'>
        <span className='tabular-nums'>
          {index + 1} / {images.length}
        </span>
        <button ref={closeRef} type='button' onClick={onClose} aria-label='Close' className='grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10'>
          <X aria-hidden className='h-5 w-5' />
        </button>
      </div>
      <div className='relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-16' onClick={(event) => event.target === event.currentTarget && onClose()}>
        {/* eslint-disable-next-line @next/next/no-img-element -- full-size photo from our media route */}
        <img key={image.id} src={src(image.id, 'full')} alt={image.caption ?? `Photo from ${image.album}`} className='max-h-full max-w-full rounded-lg object-contain shadow-2xl' />
        {images.length > 1 && (
          <>
            <button type='button' onClick={() => go(-1)} aria-label='Previous photo' className='absolute left-2 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-4'>
              <ChevronLeft aria-hidden className='h-5 w-5' />
            </button>
            <button type='button' onClick={() => go(1)} aria-label='Next photo' className='absolute right-2 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-4'>
              <ChevronRight aria-hidden className='h-5 w-5' />
            </button>
          </>
        )}
      </div>
      <div className='px-6 py-5 text-center'>
        <p className='text-[11px] font-semibold tracking-[0.2em] text-brass uppercase'>{image.album}</p>
        {image.caption && <p className='mx-auto mt-1 max-w-2xl font-serif text-xl text-white/90'>{image.caption}</p>}
      </div>
    </div>
  );
}
