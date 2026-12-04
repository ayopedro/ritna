'use client';

import type { OrderSummaryProps } from '@/lib/types';

import Image from 'next/image';
import { ArrowRight, BookOpen, Lock, Minus, Plus } from 'lucide-react';
import { useCartStore } from '@/app/lib/stores/cart';
import { formatPrice } from '@/lib/utils';

export function OrderSummary({ selectedBooks, total, onPayNow, variant = 'sidebar' }: OrderSummaryProps) {
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const drawer = variant === 'drawer';
  const copies = selectedBooks.reduce((sum, { quantity }) => sum + quantity, 0);
  const muted = drawer ? 'text-ink/55' : 'text-white/55';
  const line = drawer ? 'border-ink/10' : 'border-white/10';

  return (
    <div
      className={
        drawer
          ? 'text-ink'
          : 'relative h-fit overflow-hidden rounded-[1.75rem] bg-ink p-7 text-white shadow-2xl shadow-ink/30 lg:sticky lg:top-24'
      }
    >
      {!drawer && <div aria-hidden className='absolute -top-24 -right-24 h-56 w-56 rounded-full bg-brass/20 blur-3xl' />}
      <div className='relative'>
        <p className={`text-xs font-semibold tracking-[0.25em] uppercase ${drawer ? 'text-brass-deep' : 'text-brass'}`}>Step 2</p>
        <h2 className='mt-2 font-display text-2xl font-semibold tracking-tight'>Order summary</h2>

        <div className={`mt-6 space-y-4 border-y py-5 ${line}`}>
          {selectedBooks.length === 0 ? (
            <div className={`flex flex-col items-center gap-3 py-4 text-center text-sm ${muted}`}>
              <BookOpen aria-hidden className='h-6 w-6 opacity-60' />
              No items selected. Choose an edition to see it here.
            </div>
          ) : (
            selectedBooks.map(({ book, quantity }) => (
              <div key={book.id} className='flex items-center justify-between gap-3'>
                <div className='flex min-w-0 items-center gap-3'>
                  {book.image && (
                    <div className='relative h-14 w-11 shrink-0 overflow-hidden rounded-lg ring-1 ring-white/10'>
                      <Image src={book.image} alt={book.title} fill sizes='44px' className='object-cover' />
                    </div>
                  )}
                  <div className='min-w-0'>
                    <p className='truncate text-sm font-medium'>{book.title}</p>
                    <div className={`mt-1.5 flex w-fit items-center gap-2.5 rounded-full px-2 py-0.5 ring-1 ${drawer ? 'ring-ink/15' : 'ring-white/15'}`}>
                      <button
                        type='button'
                        aria-label={`Decrease ${book.title} quantity`}
                        onClick={() => removeItem(book.id)}
                        className='cursor-pointer opacity-60 hover:opacity-100'
                      >
                        <Minus className='h-3 w-3' />
                      </button>
                      <span className='min-w-3 text-center text-xs font-semibold tabular-nums'>{quantity}</span>
                      <button
                        type='button'
                        aria-label={`Increase ${book.title} quantity`}
                        onClick={() => addItem({ id: book.id, quantity: 1 })}
                        className='cursor-pointer opacity-60 hover:opacity-100'
                      >
                        <Plus className='h-3 w-3' />
                      </button>
                    </div>
                  </div>
                </div>
                <span className='shrink-0 text-sm font-semibold tabular-nums'>{formatPrice(book.price * quantity)}</span>
              </div>
            ))
          )}
        </div>

        <div className='mt-5 flex items-end justify-between gap-3'>
          <span className={`text-sm ${muted}`}>
            Total{copies > 0 && ` · ${copies} ${copies === 1 ? 'copy' : 'copies'}`}
          </span>
          <span className={`font-serif text-3xl font-semibold tabular-nums ${drawer ? 'text-ink' : 'text-[#f6dfae]'}`}>
            {formatPrice(total)}
          </span>
        </div>
        <button
          type='button'
          disabled={selectedBooks.length === 0}
          onClick={onPayNow}
          className='group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brass px-4 py-4 text-sm font-semibold text-ink shadow-lg shadow-brass/25 transition-all hover:bg-[#e2b465] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none'
        >
          Pay now
          <ArrowRight aria-hidden className='h-4 w-4 transition-transform group-enabled:group-hover:translate-x-0.5' />
        </button>
        <p className={`mt-4 flex items-center justify-center gap-1.5 text-xs ${muted}`}>
          <Lock aria-hidden className='h-3 w-3' />
          Delivery charges are collected at checkout.
        </p>
      </div>
    </div>
  );
}
