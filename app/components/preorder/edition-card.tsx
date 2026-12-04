'use client';

import type { EditionCardProps } from '@/lib/types';

import { useState } from 'react';
import Image from 'next/image';
import { BookOpen, Check, Minus, Plus } from 'lucide-react';
import { useCartStore } from '@/app/lib/stores/cart';
import { formatPrice } from '@/lib/utils';

export function EditionCard({ book }: EditionCardProps) {
  const quantity = useCartStore((state) => state.items.find((item) => item.id === book.id)?.quantity ?? 0);
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const chosen = book.available && quantity > 0;
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div
      className={`flex flex-col gap-5 rounded-3xl bg-white p-4 transition-all sm:flex-row sm:items-center sm:p-5 ${
        chosen ? 'shadow-xl shadow-brass/15 ring-2 ring-brass' : 'shadow-sm ring-1 ring-ink/10 hover:ring-ink/20'
      } ${book.available ? '' : 'opacity-70'}`}
    >
      <div className='flex min-w-0 flex-1 items-center gap-4'>
        <div className='relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-ink/5 ring-1 ring-ink/5'>
          {book.image && !imageFailed ? (
            <Image src={book.image} alt='' fill sizes='80px' className='object-cover' onError={() => setImageFailed(true)} />
          ) : (
            <BookOpen aria-hidden className='absolute inset-0 m-auto h-7 w-7 text-ink/25' />
          )}
          {chosen && (
            <span className='absolute top-1.5 right-1.5 grid h-5 w-5 place-items-center rounded-full bg-brass text-ink shadow'>
              <Check aria-hidden className='h-3 w-3' strokeWidth={3} />
            </span>
          )}
        </div>
        <div className='min-w-0'>
          <div className='flex flex-wrap items-center gap-2'>
            <h3 className='font-semibold tracking-wide'>{book.title}</h3>
            {!book.available && (
              <span className='rounded-full bg-ink/5 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-ink/50 uppercase'>
                Unavailable
              </span>
            )}
          </div>
          {book.description && <p className='mt-1 text-sm leading-snug text-ink/55'>{book.description}</p>}
          {book.available && (
            <p className='mt-2 font-serif text-2xl font-semibold text-brass-deep'>
              {formatPrice(book.price)}
              <span className='ml-1 font-sans text-xs font-medium text-ink/40'>per copy</span>
            </p>
          )}
        </div>
      </div>

      {book.available && (
        <div className='flex shrink-0 items-center justify-end'>
          {quantity === 0 ? (
            <button
              type='button'
              aria-label={`Increase ${book.title} quantity`}
              onClick={() => addItem({ id: book.id, quantity: 1 })}
              className='inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1a2438] sm:w-auto'
            >
              <Plus aria-hidden className='h-4 w-4' />
              Add to order
            </button>
          ) : (
            <div className='flex items-center gap-1 rounded-full bg-paper p-1 ring-1 ring-ink/10'>
              <button
                type='button'
                aria-label={`Decrease ${book.title} quantity`}
                onClick={() => removeItem(book.id)}
                className='grid h-9 w-9 place-items-center rounded-full text-ink/70 transition-colors hover:bg-white hover:text-ink'
              >
                <Minus aria-hidden className='h-4 w-4' />
              </button>
              <span aria-live='polite' className='min-w-8 text-center text-sm font-bold tabular-nums'>
                {quantity}
              </span>
              <button
                type='button'
                aria-label={`Increase ${book.title} quantity`}
                onClick={() => addItem({ id: book.id, quantity: 1 })}
                className='grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition-colors hover:bg-[#1a2438]'
              >
                <Plus aria-hidden className='h-4 w-4' />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
