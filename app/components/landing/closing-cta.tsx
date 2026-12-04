import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { LandingData } from '@/app/lib/landing';
import { formatPrice } from '@/app/lib/utils';

export function ClosingCta({ editions, copiesSold }: Pick<LandingData, 'editions' | 'copiesSold'>) {
  return (
    <section className='relative isolate overflow-hidden bg-ink py-20 text-white sm:py-28'>
      <Image src='/assets/ritna6.jpg' alt='' fill sizes='100vw' className='-z-20 object-cover opacity-25' />
      <div aria-hidden className='absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/90 to-ink/60' />
      <div className='mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2'>
        <div>
          <p className='text-xs font-semibold tracking-[0.3em] text-brass uppercase'>
            {copiesSold ? `Join ${copiesSold.toLocaleString()}+ readers` : 'Out now'}
          </p>
          <h2 className='mt-4 font-serif text-5xl font-semibold leading-[1.05] sm:text-6xl'>Your copy is waiting.</h2>
          <p className='mt-5 max-w-md text-white/70'>
            Choose your edition, tell us where to send it, and pay securely online.
          </p>
          <Link
            href='/preorder'
            className='group mt-9 inline-flex items-center gap-2 rounded-full bg-brass px-7 py-4 text-base font-semibold text-ink shadow-xl shadow-brass/25 transition-all hover:-translate-y-0.5 hover:bg-[#e2b465]'
          >
            Grab your copy
            <ArrowRight aria-hidden className='h-4 w-4 transition-transform group-hover:translate-x-0.5' />
          </Link>
        </div>
        {editions.length > 0 && (
          <ul className='grid gap-3 sm:grid-cols-2'>
            {editions.map((edition) => (
              <li key={edition.id}>
                <Link
                  href='/preorder'
                  className='flex h-full flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur transition-colors hover:border-brass/50'
                >
                  <span className='text-[11px] font-semibold tracking-[0.22em] text-white/50 uppercase'>{edition.type}</span>
                  <span className='mt-3 font-serif text-2xl font-semibold'>{edition.title}</span>
                  <span className='mt-6 text-xl font-semibold text-brass'>{formatPrice(edition.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
