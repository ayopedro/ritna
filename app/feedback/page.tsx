'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CheckCircle2, MessageSquareHeart, Star } from 'lucide-react';
import { SiteHeader } from '@/app/components/landing/site-header';
import { Footer } from '@/app/components/footer';

const RATING_LABELS = ['', 'Not for me', 'It was okay', 'Good read', 'Really enjoyed it', 'Loved it'];

const fieldClass =
  'mt-2 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-base text-ink shadow-sm transition-colors placeholder:text-slate-400 focus:border-brass focus:outline-none focus:ring-4 focus:ring-brass/20';

function ReviewForm({ onDone }: { onDone: () => void }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const shown = hover || rating;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!rating) return setError('Choose a star rating.');
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment, displayName, email, website }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to send your review.');
      onDone();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to send your review.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className='space-y-7'>
      <fieldset>
        <legend className='text-sm font-semibold text-ink'>Your rating</legend>
        <div className='mt-3 flex items-center gap-4' onMouseLeave={() => setHover(0)}>
          <div className='flex gap-1'>
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value} className='cursor-pointer' onMouseEnter={() => setHover(value)}>
                <input
                  type='radio'
                  name='rating'
                  value={value}
                  checked={rating === value}
                  onChange={() => setRating(value)}
                  className='peer sr-only'
                  aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                />
                <Star
                  aria-hidden
                  className={`h-10 w-10 rounded-md transition-transform peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brass hover:scale-110 ${
                    value <= shown ? 'fill-brass text-brass' : 'fill-transparent text-ink/25'
                  }`}
                />
              </label>
            ))}
          </div>
          <span className='font-serif text-xl text-ink/80' aria-live='polite'>
            {RATING_LABELS[shown]}
          </span>
        </div>
      </fieldset>

      <div>
        <label htmlFor='review-comment' className='block text-sm font-semibold text-ink'>
          Your review
        </label>
        <textarea
          id='review-comment'
          aria-describedby='review-comment-count'
          required
          minLength={10}
          maxLength={1000}
          rows={6}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder='What stayed with you? Who would you recommend it to?'
          className={fieldClass}
        />
        <span id='review-comment-count' className='mt-1 block text-right text-xs font-normal text-slate-500'>
          {comment.length}/1000
        </span>
      </div>

      <div className='grid gap-5 sm:grid-cols-2'>
        <div>
          <label htmlFor='review-name' className='block text-sm font-semibold text-ink'>
            Your name
          </label>
          <input
            id='review-name'
            aria-describedby='review-name-hint'
            required
            maxLength={80}
            autoComplete='name'
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder='e.g. Ada O.'
            className={fieldClass}
          />
          <span id='review-name-hint' className='mt-1 block text-xs font-normal text-slate-500'>
            Shown with your review.
          </span>
        </div>
        <div>
          <label htmlFor='review-email' className='block text-sm font-semibold text-ink'>
            Email <span className='font-normal text-slate-500'>(optional)</span>
          </label>
          <input
            id='review-email'
            aria-describedby='review-email-hint'
            type='email'
            maxLength={255}
            autoComplete='email'
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder='you@example.com'
            className={fieldClass}
          />
          <span id='review-email-hint' className='mt-1 block text-xs font-normal text-slate-500'>
            Never shown. Use the one you ordered with to get a &ldquo;Verified buyer&rdquo; badge.
          </span>
        </div>
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots fill it in. */}
      <div aria-hidden className='absolute -left-[9999px] h-px w-px overflow-hidden'>
        <label>
          Website
          <input tabIndex={-1} autoComplete='off' value={website} onChange={(event) => setWebsite(event.target.value)} />
        </label>
      </div>

      {error && (
        <p role='alert' className='text-sm text-red-700'>
          {error}
        </p>
      )}
      <button
        disabled={busy}
        className='w-full rounded-full bg-brass px-6 py-4 text-base font-semibold text-ink shadow-lg shadow-brass/25 transition-colors hover:bg-[#e2b465] disabled:opacity-60'
      >
        {busy ? 'Sending…' : 'Submit review'}
      </button>
      <p className='text-center text-xs text-slate-500'>Reviews appear on the site after a quick check by the team.</p>
    </form>
  );
}

export default function FeedbackPage() {
  const [done, setDone] = useState(false);
  return (
    <>
      <SiteHeader />
      <main className='min-h-screen bg-paper'>
        <div className='bg-ink pt-28 pb-24 text-white'>
          <div className='mx-auto max-w-2xl px-5 sm:px-8'>
            <p className='inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.3em] text-brass uppercase'>
              <MessageSquareHeart aria-hidden className='h-4 w-4' /> Reader reviews
            </p>
            <h1 className='mt-4 font-serif text-5xl font-semibold leading-[1.05] sm:text-6xl'>Leave a review</h1>
            <p className='mt-4 max-w-lg text-white/70'>
              Read Rumbles in the New Academy? Tell us what you thought. Your rating and a few words help other readers decide.
            </p>
          </div>
        </div>
        <div className='mx-auto -mt-12 max-w-2xl px-5 pb-24 sm:px-8'>
          <div className='relative rounded-[2rem] border border-ink/10 bg-paper p-6 shadow-xl shadow-ink/10 sm:p-10'>
            {done ? (
              <div role='status' className='py-6 text-center'>
                <CheckCircle2 aria-hidden className='mx-auto h-12 w-12 text-emerald-600' />
                <p className='mt-4 font-serif text-3xl font-semibold text-ink'>Thank you!</p>
                <p className='mx-auto mt-2 max-w-sm text-slate-600'>
                  Your review has been received. It will appear on the site after a quick check.
                </p>
                <Link href='/' className='mt-8 inline-block rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-[#16223a]'>
                  Back to home
                </Link>
              </div>
            ) : (
              <ReviewForm onDone={() => setDone(true)} />
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
