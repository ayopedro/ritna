import Image from 'next/image';
import Link from 'next/link';
import { BadgeCheck, MessageSquareHeart, Quote, Star } from 'lucide-react';
import type { LandingData } from '@/app/lib/landing';

function Stars({ rating }: { rating: number }) {
  return (
    <span className='flex gap-0.5' role='img' aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden
          className={`h-4 w-4 ${index < rating ? 'fill-brass text-brass' : 'fill-transparent text-ink/20'}`}
        />
      ))}
    </span>
  );
}

export function Reviews({ buyerFeedback, earlyReviews }: Pick<LandingData, 'buyerFeedback' | 'earlyReviews'>) {
  const average = buyerFeedback.length
    ? buyerFeedback.reduce((sum, item) => sum + item.rating, 0) / buyerFeedback.length
    : null;

  return (
    <section id='reviews' className='scroll-mt-16 bg-paper py-20 sm:py-28'>
      <div className='mx-auto max-w-7xl px-5 sm:px-8'>
        <div className='flex flex-wrap items-end justify-between gap-6'>
          <div>
            <p className='text-xs font-semibold tracking-[0.3em] text-brass-deep uppercase'>Reviews</p>
            <h2 className='mt-4 font-serif text-5xl font-semibold leading-[1.05] text-ink sm:text-6xl'>What readers are saying</h2>
          </div>
          {average !== null && (
            <p className='flex items-center gap-3 rounded-full border border-ink/10 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm'>
              <Stars rating={Math.round(average)} />
              <span>
                <span className='font-semibold text-ink'>{average.toFixed(1)} </span>from readers
              </span>
            </p>
          )}
        </div>

        {buyerFeedback.length > 0 && (
          <ul className='mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3'>
            {buyerFeedback.map((item) => (
              <li key={item.id} className='flex flex-col rounded-3xl border border-ink/10 bg-white p-7 shadow-sm'>
                <Stars rating={item.rating} />
                <p className='mt-5 flex-1 font-serif text-xl leading-relaxed text-ink'>&ldquo;{item.comment}&rdquo;</p>
                <p className='mt-6 flex items-center gap-2 text-sm'>
                  <span className='font-semibold text-ink'>{item.displayName}</span>
                  {item.verified && (
                    <span className='inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700'>
                      <BadgeCheck aria-hidden className='h-3.5 w-3.5' />
                      Verified buyer
                    </span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        )}

        {earlyReviews.length > 0 && (
          <>
            {buyerFeedback.length > 0 && (
              <p className='mt-16 text-xs font-semibold tracking-[0.3em] text-slate-500 uppercase'>Early readers</p>
            )}
            <ul className={`grid gap-5 lg:grid-cols-2 ${buyerFeedback.length ? 'mt-6' : 'mt-12'}`}>
              {earlyReviews.map((review) => (
                <li key={review.id} className='relative flex flex-col rounded-3xl bg-ink p-8 text-white'>
                  <Quote aria-hidden className='absolute top-7 right-7 h-9 w-9 text-brass/30' />
                  <p className='flex-1 pr-8 text-[15px] leading-relaxed text-white/80'>&ldquo;{review.quote}&rdquo;</p>
                  <div className='mt-8 flex items-center gap-4'>
                    <Image
                      src={review.avatar}
                      alt=''
                      width={48}
                      height={48}
                      className='h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-brass/40'
                    />
                    <div>
                      <p className='text-sm font-semibold'>{review.name}</p>
                      <p className='text-xs leading-snug text-white/55'>{review.title}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className='mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl border border-brass/40 bg-white p-7 sm:flex-row sm:items-center sm:p-9'>
          <div className='flex items-start gap-4'>
            <span className='grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brass/15 text-brass-deep'>
              <MessageSquareHeart aria-hidden className='h-6 w-6' />
            </span>
            <div>
              <h3 className='font-serif text-2xl font-semibold text-ink'>Read the book? Tell us what you think.</h3>
              <p className='mt-1 text-sm text-slate-600'>
                Bought a copy? Rate it and share a few words. We&apos;ll email you a private link to confirm it&apos;s you.
              </p>
            </div>
          </div>
          <Link
            href='/feedback'
            className='shrink-0 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#16223a]'
          >
            Leave feedback
          </Link>
        </div>
      </div>
    </section>
  );
}
