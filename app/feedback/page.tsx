'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BadgeCheck, CheckCircle2, Mail, Star } from 'lucide-react';
import { SiteHeader } from '@/app/components/landing/site-header';
import { Footer } from '@/app/components/footer';

type Session = {
  firstName: string;
  suggestedName: string;
  existing: { rating: number; comment: string; displayName: string; status: 'pending' | 'approved' | 'hidden' } | null;
};

const RATING_LABELS = ['', 'Not for me', 'It was okay', 'Good read', 'Really enjoyed it', 'Loved it'];
const fieldClass =
  'mt-2 w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-base text-ink shadow-sm transition-colors placeholder:text-slate-400 focus:border-brass focus:outline-none focus:ring-4 focus:ring-brass/20';

function RequestLinkForm({ notice }: { notice?: string }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/feedback/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      setSent(response.ok);
      setMessage(result.message || 'Something went wrong. Please try again.');
    } catch {
      setMessage('Unable to connect. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (sent)
    return (
      <div role='status' className='rounded-3xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900'>
        <Mail aria-hidden className='h-6 w-6' />
        <p className='mt-3 font-serif text-2xl font-semibold'>Check your inbox</p>
        <p className='mt-1 text-sm'>{message}</p>
      </div>
    );

  return (
    <form onSubmit={submit} className='space-y-5'>
      {notice && (
        <p role='alert' className='rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900'>
          {notice}
        </p>
      )}
      <label className='block text-sm font-semibold text-ink'>
        Email you ordered with
        <input
          type='email'
          required
          autoComplete='email'
          maxLength={255}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder='you@example.com'
          className={fieldClass}
        />
      </label>
      {message && (
        <p role='alert' className='text-sm text-red-700'>
          {message}
        </p>
      )}
      <button
        disabled={busy}
        className='w-full rounded-full bg-ink px-6 py-4 text-base font-semibold text-white transition-colors hover:bg-[#16223a] disabled:opacity-60'
      >
        {busy ? 'Sending…' : 'Email me a feedback link'}
      </button>
      <p className='text-xs leading-relaxed text-slate-500'>
        We only send links to emails with a paid order. The link confirms it&apos;s you, so there&apos;s no account or password.
      </p>
    </form>
  );
}

function FeedbackForm({ token, session, onDone }: { token: string; session: Session; onDone: () => void }) {
  const [rating, setRating] = useState(session.existing?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState(session.existing?.comment ?? '');
  const [displayName, setDisplayName] = useState(session.existing?.displayName ?? session.suggestedName);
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
        body: JSON.stringify({ token, rating, comment, displayName }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to save your feedback.');
      onDone();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to save your feedback.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className='space-y-7'>
      {session.existing && (
        <p className='rounded-2xl border border-ink/10 bg-white px-4 py-3 text-sm text-slate-600'>
          You&apos;ve shared feedback before. Saving changes will update it, and it will be reviewed again before appearing on the site.
        </p>
      )}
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

      <label className='block text-sm font-semibold text-ink'>
        Your thoughts
        <textarea
          required
          minLength={10}
          maxLength={1000}
          rows={6}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder='What stayed with you? Who would you recommend it to?'
          className={fieldClass}
        />
        <span className='mt-1 block text-right text-xs font-normal text-slate-500'>{comment.length}/1000</span>
      </label>

      <label className='block text-sm font-semibold text-ink'>
        Show my feedback as
        <input
          required
          maxLength={80}
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          className={fieldClass}
        />
        <span className='mt-1 block text-xs font-normal text-slate-500'>
          Shown with a &ldquo;Verified buyer&rdquo; badge if your feedback is featured. Your email is never shown.
        </span>
      </label>

      {error && (
        <p role='alert' className='text-sm text-red-700'>
          {error}
        </p>
      )}
      <button
        disabled={busy}
        className='w-full rounded-full bg-brass px-6 py-4 text-base font-semibold text-ink shadow-lg shadow-brass/25 transition-colors hover:bg-[#e2b465] disabled:opacity-60'
      >
        {busy ? 'Saving…' : 'Submit feedback'}
      </button>
    </form>
  );
}

export default function FeedbackPage() {
  const [state, setState] = useState<
    { kind: 'request'; notice?: string } | { kind: 'loading' } | { kind: 'form'; token: string; session: Session } | { kind: 'done' }
  >({ kind: 'loading' });
  useEffect(() => {
    let cancelled = false;
    async function openLink() {
      const token = new URLSearchParams(window.location.hash.slice(1)).get('token');
      // Drop the secret from the address bar and history straight away.
      if (window.location.hash) window.history.replaceState(null, '', '/feedback');
      if (!token) {
        setState((current) => (current.kind === 'loading' ? { kind: 'request' } : current));
        return;
      }
      setState({ kind: 'loading' });
      try {
        const response = await fetch('/api/feedback/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        const result = await response.json();
        if (cancelled) return;
        if (response.ok) setState({ kind: 'form', token, session: result.data });
        else setState({ kind: 'request', notice: result.message });
      } catch {
        if (!cancelled) setState({ kind: 'request', notice: 'Unable to connect. Please request a new link.' });
      }
    }
    void openLink();
    // A link pasted into a tab already on /feedback only changes the hash.
    const onHashChange = () => void openLink();
    window.addEventListener('hashchange', onHashChange);
    return () => {
      cancelled = true;
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  return (
    <>
      <SiteHeader />
      <main className='min-h-screen bg-paper'>
        <div className='bg-ink pt-28 pb-24 text-white'>
          <div className='mx-auto max-w-2xl px-5 sm:px-8'>
            <p className='inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.3em] text-brass uppercase'>
              <BadgeCheck aria-hidden className='h-4 w-4' /> Verified buyers
            </p>
            <h1 className='mt-4 font-serif text-5xl font-semibold leading-[1.05] sm:text-6xl'>
              {state.kind === 'form' ? `Thanks for reading, ${state.session.firstName}.` : 'Share your feedback'}
            </h1>
            <p className='mt-4 max-w-lg text-white/70'>
              {state.kind === 'form'
                ? 'How did you find Rumbles in the New Academy? Your rating and a few words help other readers decide.'
                : 'Bought the book? Tell us what you thought. Enter the email you ordered with and we’ll send you a private link.'}
            </p>
          </div>
        </div>
        <div className='mx-auto -mt-12 max-w-2xl px-5 pb-24 sm:px-8'>
          <div className='rounded-[2rem] border border-ink/10 bg-paper p-6 shadow-xl shadow-ink/10 sm:p-10'>
            {state.kind === 'loading' && (
              <p role='status' className='py-8 text-center text-slate-500'>
                Checking your link…
              </p>
            )}
            {state.kind === 'request' && <RequestLinkForm notice={state.notice} />}
            {state.kind === 'form' && (
              <FeedbackForm token={state.token} session={state.session} onDone={() => setState({ kind: 'done' })} />
            )}
            {state.kind === 'done' && (
              <div role='status' className='py-6 text-center'>
                <CheckCircle2 aria-hidden className='mx-auto h-12 w-12 text-emerald-600' />
                <p className='mt-4 font-serif text-3xl font-semibold text-ink'>Thank you!</p>
                <p className='mx-auto mt-2 max-w-sm text-slate-600'>
                  Your feedback has been received. Selected feedback appears on the site after a quick review.
                </p>
                <Link href='/' className='mt-8 inline-block rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-[#16223a]'>
                  Back to home
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
