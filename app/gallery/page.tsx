import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Footer } from '@/app/components/footer';
import { GalleryGrid } from '@/app/components/gallery/gallery-grid';
import { SiteHeader } from '@/app/components/landing/site-header';
import { listGallery } from '@/app/lib/gallery/service';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Gallery',
  description: 'Photos from the launch, the Academy and readers of Rumbles in the New Academy by Olufemi Akinwunmi.',
  alternates: { canonical: '/gallery' },
  openGraph: { url: '/gallery', title: 'Gallery — Rumbles in the New Academy' },
};

export default async function GalleryPage() {
  const images = await listGallery().catch(() => []);
  return (
    <>
      <SiteHeader />
      <main className='min-h-screen bg-ink text-white'>
        <section className='relative isolate overflow-hidden pt-28 pb-12 sm:pt-36 sm:pb-16'>
          <div aria-hidden className='absolute -top-40 right-[-10%] -z-10 h-[32rem] w-[32rem] rounded-full bg-brass/20 blur-[140px]' />
          <div className='mx-auto max-w-7xl px-5 sm:px-8'>
            <p className='text-xs font-semibold tracking-[0.3em] text-brass uppercase'>Rumbles in the New Academy</p>
            <h1 className='mt-4 bg-linear-to-b from-[#f6dfae] via-brass to-brass-deep bg-clip-text font-display text-4xl font-semibold tracking-tight text-transparent sm:text-6xl'>
              Gallery
            </h1>
            <p className='mt-4 max-w-xl font-serif text-xl leading-snug text-white/80 sm:text-2xl'>
              Moments from the launch, the Academy, and readers with their copies.
            </p>
          </div>
        </section>
        <div className='mx-auto max-w-7xl px-5 pb-24 sm:px-8'>
          {images.length ? (
            <GalleryGrid images={images} />
          ) : (
            <p className='rounded-3xl border border-white/10 px-6 py-16 text-center font-serif text-xl text-white/60'>Photos are on their way.</p>
          )}
          <div className='mt-16 flex flex-col items-center gap-4 text-center'>
            <p className='font-serif text-2xl text-white/85'>Want to be in the next one?</p>
            <Link
              href='/preorder'
              className='group inline-flex items-center gap-2 rounded-full bg-brass px-7 py-4 text-base font-semibold text-ink shadow-xl shadow-brass/25 transition-all hover:-translate-y-0.5 hover:bg-[#e2b465]'
            >
              Grab your copy
              <ArrowRight aria-hidden className='h-4 w-4 transition-transform group-hover:translate-x-0.5' />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
