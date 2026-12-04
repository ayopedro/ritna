'use client';

import { useState } from 'react';
import { PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import { useCartStore } from '@/app/lib/stores/cart';
import type { Book } from '@/app/lib/types';
import { useGetBooks } from '@/app/services/queries/book';
import { SiteHeader } from '@/app/components/landing/site-header';
import { BookCarousel } from './book-carousel';
import { EditionList } from './edition-list';
import { MobileCart } from './mobile-cart';
import { OrderSummary } from './order-summary';
import ShippingModal from '../modals/shipping-modal';

const PROMISES = [
  { Icon: ShieldCheck, label: 'Secure online payment' },
  { Icon: Truck, label: 'Delivered to your door' },
  { Icon: PackageCheck, label: 'Order confirmation by email' },
];

export function OrderPage({ copiesSold }: { copiesSold: number | null }) {
  const items = useCartStore((state) => state.items);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const { data: books = [], isLoading } = useGetBooks<Book[]>();

  const booksById = new Map(books.map((book) => [book.id, book]));
  const selectedBooks = items.flatMap(({ id, quantity }) => {
    const book = booksById.get(id);
    return book && book.available && quantity > 0 ? [{ book, quantity }] : [];
  });
  const { total, itemCount } = selectedBooks.reduce(
    (summary, { book, quantity }) => ({
      total: summary.total + book.price * quantity,
      itemCount: summary.itemCount + quantity,
    }),
    { total: 0, itemCount: 0 },
  );

  function openShipping() {
    setIsCartOpen(false);
    setModalOpen(true);
  }

  return (
    <main id='preorder' className='min-h-screen bg-paper text-ink'>
      <SiteHeader />

      <section className='relative isolate overflow-hidden bg-ink pt-28 pb-24 text-white sm:pt-32 lg:pb-32'>
        <div aria-hidden className='absolute -top-40 right-[-10%] -z-10 h-[32rem] w-[32rem] rounded-full bg-brass/20 blur-[140px]' />
        <div aria-hidden className='absolute bottom-[-30%] left-[-10%] -z-10 h-[26rem] w-[26rem] rounded-full bg-[#1d3b6b]/50 blur-[120px]' />
        <div className='mx-auto max-w-7xl px-5 sm:px-8'>
          <p className='text-xs font-semibold tracking-[0.3em] text-brass uppercase'>
            Rumbles in the New Academy
            {copiesSold && <span className='text-white/50'> · {copiesSold.toLocaleString()}+ copies sold</span>}
          </p>
          <h1 className='mt-4 bg-linear-to-b from-[#f6dfae] via-brass to-brass-deep bg-clip-text font-display text-4xl font-semibold tracking-tight text-transparent sm:text-6xl'>
            Grab your copy
          </h1>
          <p className='mt-4 max-w-xl font-serif text-xl leading-snug text-white/85 sm:text-2xl'>
            Choose your edition, tell us where to send it, and pay securely online.
          </p>
          <ul className='mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/65'>
            {PROMISES.map(({ Icon, label }) => (
              <li key={label} className='flex items-center gap-2'>
                <Icon aria-hidden className='h-4 w-4 text-brass' />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className='mx-auto -mt-14 max-w-7xl px-5 pb-32 sm:px-8 lg:-mt-20 lg:pb-24'>
        <div className='grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12'>
          <div className='min-w-0 space-y-10'>
            <BookCarousel />
            <EditionList books={books} isLoading={isLoading} />
          </div>

          <div className='hidden lg:block lg:self-stretch'>
            <OrderSummary selectedBooks={selectedBooks} total={total} onPayNow={openShipping} />
          </div>
        </div>
      </div>

      <MobileCart open={isCartOpen} onOpenChange={setIsCartOpen} itemCount={itemCount} total={total}>
        <OrderSummary selectedBooks={selectedBooks} total={total} onPayNow={openShipping} variant='drawer' />
      </MobileCart>

      <ShippingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        totalAmount={total}
        items={selectedBooks.map(({ book, quantity }) => ({ id: book.id, quantity }))}
      />
    </main>
  );
}
