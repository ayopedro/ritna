'use client';

import type { EditionListProps } from '@/lib/types';

import { EditionCard } from './edition-card';

export function EditionList({ books, isLoading }: EditionListProps) {
  return (
    <div>
      <p className='text-xs font-semibold tracking-[0.25em] text-brass-deep uppercase'>Step 1</p>
      <h2 className='mt-2 font-display text-2xl font-semibold tracking-tight'>Choose your edition</h2>
      <div className='mt-6 space-y-4'>
        {isLoading &&
          [0, 1].map((key) => <div key={key} aria-hidden className='h-32 animate-pulse rounded-3xl bg-white/70 ring-1 ring-ink/5' />)}
        {isLoading && <p className='sr-only' role='status'>Fetching books…</p>}
        {!isLoading && books.length === 0 && (
          <p className='rounded-3xl bg-white p-6 text-ink/60 ring-1 ring-ink/5'>Books will be available soon.</p>
        )}
        {books.map((book) => (
          <EditionCard key={book.id} book={book} />
        ))}
      </div>
    </div>
  );
}
