import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { LandingData } from '@/app/lib/landing';
import { formatPrice } from '@/app/lib/utils';

export function Hero({ copiesSold, editions, fromPrice }: Pick<LandingData, 'copiesSold' | 'editions' | 'fromPrice'>) {
  const editionNames = [...new Set(editions.map((edition) => edition.type))];
  return (
    <section className='relative isolate overflow-hidden bg-ink pt-28 pb-20 text-white sm:pt-32 lg:pb-28'>
      {/* Warm light, echoing the book photography */}
      <div aria-hidden className='absolute -top-40 right-[-10%] -z-10 h-[38rem] w-[38rem] rounded-full bg-brass/25 blur-[140px]' />
      <div aria-hidden className='absolute bottom-[-20%] left-[-10%] -z-10 h-[30rem] w-[30rem] rounded-full bg-[#1d3b6b]/50 blur-[120px]' />

      <div className='mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr]'>
        <div>
          <p className='inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur'>
            <span className='relative flex h-2 w-2'>
              <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60' />
              <span className='relative inline-flex h-2 w-2 rounded-full bg-emerald-400' />
            </span>
            Out now
            {copiesSold && (
              <>
                <span aria-hidden className='text-white/30'>·</span>
                <span className='font-semibold text-brass'>{copiesSold.toLocaleString()}+ copies sold</span>
              </>
            )}
          </p>

          <h1 className='mt-7 font-display leading-[0.95] tracking-tight'>
            <span className='block text-2xl font-medium tracking-[0.22em] text-white/70 sm:text-3xl'>Rumbles in the</span>
            <span className='mt-2 block bg-linear-to-b from-[#f6dfae] via-brass to-brass-deep bg-clip-text text-5xl font-semibold text-transparent sm:text-7xl lg:text-[5.5rem]'>
              New Academy
            </span>
          </h1>

          <p className='mt-7 max-w-xl font-serif text-2xl leading-snug text-white/90 sm:text-[1.7rem]'>
            An insider&apos;s account of the making of an officer at the Nigerian Defence Academy.
          </p>
          <p className='mt-4 text-sm font-medium tracking-[0.2em] text-white/50 uppercase'>
            History · Humour · Discipline · Camaraderie · Indelible memories
          </p>

          <div className='mt-10 flex flex-col gap-3 sm:flex-row sm:items-center'>
            <Link
              href='/preorder'
              className='group inline-flex items-center justify-center gap-2 rounded-full bg-brass px-7 py-4 text-base font-semibold text-ink shadow-xl shadow-brass/25 transition-all hover:-translate-y-0.5 hover:bg-[#e2b465]'
            >
              Grab your copy
              <ArrowRight aria-hidden className='h-4 w-4 transition-transform group-hover:translate-x-0.5' />
            </Link>
            <Link
              href='#story'
              className='inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-4 text-sm font-medium text-white/85 transition-colors hover:bg-white/10'
            >
              Read a glimpse
              <ArrowDown aria-hidden className='h-4 w-4' />
            </Link>
          </div>

          {(fromPrice !== null || editionNames.length > 0) && (
            <p className='mt-6 text-sm text-white/55'>
              {editionNames.length > 0 && <span className='capitalize'>{editionNames.join(' & ')}</span>}
              {editionNames.length > 0 && fromPrice !== null && ' · '}
              {fromPrice !== null && (
                <>
                  from <span className='font-semibold text-white/85'>{formatPrice(fromPrice)}</span>
                </>
              )}
            </p>
          )}
        </div>

        <div className='relative mx-auto w-full max-w-md lg:max-w-none'>
          <div aria-hidden className='absolute inset-6 -z-10 rotate-6 rounded-[2rem] border border-brass/30' />
          <div className='relative overflow-hidden rounded-[2rem] shadow-2xl shadow-black/60 ring-1 ring-white/10'>
            <Image
              src='/assets/ritna4.jpg'
              alt='The hardcover and softcover editions of Rumbles in the New Academy'
              width={1200}
              height={1500}
              sizes='(max-width: 1024px) 90vw, 45vw'
              className='aspect-[4/5] h-auto w-full object-cover'
              priority
            />
            <div aria-hidden className='absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/50 to-transparent' />
            <p className='absolute bottom-5 left-5 font-display text-xs font-semibold tracking-[0.25em] text-white/85'>
              Olufemi Akinwunmi
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
