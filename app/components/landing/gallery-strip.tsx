import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { GalleryImage } from '@/app/lib/gallery/service';

/** A peek at the newest gallery photos; renders nothing until there are a few. */
export function GalleryStrip({ images }: { images: GalleryImage[] }) {
  if (images.length < 3) return null;
  return (
    <section aria-labelledby='gallery-strip-heading' className='bg-ink py-20 text-white sm:py-24'>
      <div className='mx-auto max-w-7xl px-5 sm:px-8'>
        <div className='flex flex-wrap items-end justify-between gap-4'>
          <div>
            <p className='text-xs font-semibold tracking-[0.3em] text-brass uppercase'>Gallery</p>
            <h2 id='gallery-strip-heading' className='mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl'>
              Moments with the book
            </h2>
          </div>
          <Link href='/gallery' className='group inline-flex items-center gap-2 text-sm font-semibold text-brass hover:text-[#e2b465]'>
            See the gallery
            <ArrowRight aria-hidden className='h-4 w-4 transition-transform group-hover:translate-x-0.5' />
          </Link>
        </div>
        <ul className='mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6'>
          {images.slice(0, 6).map((image, index) => (
            <li key={image.id} className={index >= 4 ? 'hidden lg:block' : index >= 2 ? 'hidden sm:block' : ''}>
              <Link href='/gallery' className='group block overflow-hidden rounded-2xl ring-1 ring-white/10'>
                {/* eslint-disable-next-line @next/next/no-img-element -- served pre-sized from our media route */}
                <img
                  src={`/api/gallery/${image.id}/thumb`}
                  alt={image.caption ?? `Photo from ${image.album}`}
                  loading='lazy'
                  className='aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105'
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
