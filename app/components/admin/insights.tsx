'use client';

import { useState } from 'react';
import { BookOpen, CreditCard, Receipt, Users } from 'lucide-react';
import type { AdminPaymentStatus, AdminStats } from '@/app/lib/types';
import { Avatar, Card, CardHeader, PaymentBadge, Skeleton, naira, timeAgo } from './ui';

type Segment = { key: string; label: string; value: number; color: string; badge?: React.ReactNode };

/** Horizontal part-to-whole bar: 2px surface gaps, per-segment hover/focus tooltips, list beneath. */
function SegmentedBar({ label, segments }: { label: string; segments: Segment[] }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const visible = segments.filter((segment) => segment.value > 0);
  const percent = (value: number) => (total ? Math.round((value / total) * 100) : 0);
  return (
    <div>
      <div className='flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-slate-100' role='img' aria-label={`${label}: ${segments.map((segment) => `${segment.label} ${segment.value}`).join(', ')}`}>
        {visible.map((segment) => (
          <span
            key={segment.key}
            title={`${segment.label}: ${segment.value.toLocaleString()} (${percent(segment.value)}%)`}
            onPointerEnter={() => setHovered(segment.key)}
            onPointerLeave={() => setHovered(null)}
            className='h-full first:rounded-l-full last:rounded-r-full transition-opacity'
            style={{
              width: `${(segment.value / total) * 100}%`,
              background: segment.color,
              opacity: hovered && hovered !== segment.key ? 0.35 : 1,
            }}
          />
        ))}
      </div>
      <ul className='mt-4 space-y-1'>
        {segments.map((segment) => (
          <li
            key={segment.key}
            onPointerEnter={() => setHovered(segment.key)}
            onPointerLeave={() => setHovered(null)}
            className={`flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors ${hovered === segment.key ? 'bg-slate-50' : ''}`}
          >
            <span className='flex min-w-0 items-center gap-2'>
              <span aria-hidden className='h-2.5 w-2.5 shrink-0 rounded-sm' style={{ background: segment.color }} />
              {segment.badge ?? <span className='text-slate-700'>{segment.label}</span>}
            </span>
            <span className='flex items-baseline gap-2 tabular-nums'>
              <span className='font-semibold text-slate-900'>{segment.value.toLocaleString()}</span>
              <span className='w-9 text-right text-xs text-slate-500'>{percent(segment.value)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const PAYMENT_SEGMENTS: { key: AdminPaymentStatus; label: string; color: string }[] = [
  { key: 'succeeded', label: 'Paid', color: '#0aac23' },
  { key: 'pending', label: 'Pending', color: '#fbb315' },
  { key: 'failed', label: 'Failed', color: '#dc3c3d' },
  { key: 'canceled', label: 'Canceled', color: '#a3acb9' },
];

export function PaymentBreakdown({ stats, loading }: { stats?: AdminStats; loading?: boolean }) {
  const breakdown = stats?.paymentBreakdown ?? {};
  const total = stats?.totalOrders ?? Object.values(breakdown).reduce((sum, value) => sum + (value ?? 0), 0);
  const paid = breakdown.succeeded ?? stats?.orderCount ?? 0;
  const conversion = total ? Math.round((paid / total) * 100) : 0;
  return (
    <Card aria-label='Payment health' className='p-4 sm:p-6'>
      <CardHeader icon={<CreditCard aria-hidden className='h-4.5 w-4.5' />} title='Payment health' description='Every checkout, by payment outcome' />
      <div className='mt-5 flex items-baseline gap-2'>
        {loading ? <Skeleton className='h-9 w-20' /> : <p className='text-4xl font-semibold tracking-tight text-slate-900'>{conversion}%</p>}
        <p className='text-sm text-slate-500'>checkout conversion</p>
      </div>
      <p className='mt-1 text-xs text-slate-500'>
        {paid.toLocaleString()} paid of {total.toLocaleString()} checkouts started
      </p>
      <div className='mt-5'>
        <SegmentedBar
          label='Orders by payment status'
          segments={PAYMENT_SEGMENTS.map((segment) => ({
            ...segment,
            value: breakdown[segment.key] ?? 0,
            badge: <PaymentBadge status={segment.key} />,
          }))}
        />
      </div>
    </Card>
  );
}

export function AudienceBreakdown({ stats }: { stats?: AdminStats }) {
  const split = stats?.waitlistByCategory ?? {};
  const total = stats?.waitlistCount ?? 0;
  const converted = stats?.waitlistConverted;
  const rate = total && converted !== undefined ? Math.round((converted / total) * 100) : 0;
  return (
    <Card aria-label='Waitlist audience' className='p-4 sm:p-6'>
      <CardHeader icon={<Users aria-hidden className='h-4.5 w-4.5' />} title='Waitlist audience' description={`${total.toLocaleString()} people waiting`} />
      {converted !== undefined && (
        <div className='mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4'>
          <div className='flex items-baseline justify-between gap-3'>
            <p className='text-sm text-slate-600'>Became customers</p>
            <p className='text-sm tabular-nums text-slate-500'>
              <span className='text-lg font-semibold text-slate-900'>{converted.toLocaleString()}</span> of {total.toLocaleString()} · {rate}%
            </p>
          </div>
          <div className='mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200/70'>
            <div className='h-full rounded-full bg-[#0aac23]' style={{ width: `${rate}%` }} />
          </div>
          <a href='#waitlist' className='mt-3 inline-block text-sm font-medium text-blue-600 hover:underline'>
            {(total - converted).toLocaleString()} not yet {total - converted === 1 ? 'a customer' : 'customers'} →
          </a>
        </div>
      )}
      <div className='mt-5'>
        <SegmentedBar
          label='Waitlist by category'
          segments={[
            { key: 'civilian', label: 'Civilian', value: split.civilian ?? 0, color: '#257de0' },
            { key: 'military', label: 'Military', value: split.military ?? 0, color: '#f47230' },
          ]}
        />
      </div>
    </Card>
  );
}

export function RecentOrders({ stats, loading }: { stats?: AdminStats; loading?: boolean }) {
  const orders = stats?.recentOrders ?? [];
  return (
    <Card aria-label='Latest activity' className='p-4 sm:p-6'>
      <CardHeader
        icon={<Receipt aria-hidden className='h-4.5 w-4.5' />}
        title='Latest activity'
        description='Most recent checkouts'
        action={
          <a href='#orders' className='rounded-lg px-2 py-1 text-sm font-medium text-blue-600 hover:bg-blue-50'>
            View all
          </a>
        }
      />
      <ul className='mt-4 divide-y divide-slate-100'>
        {loading &&
          !orders.length &&
          Array.from({ length: 4 }, (_, index) => (
            <li key={index} className='flex items-center gap-3 py-3'>
              <Skeleton className='h-8 w-8 rounded-full' />
              <Skeleton className='h-4 flex-1' />
            </li>
          ))}
        {orders.map((order) => {
          const name = `${order.firstName} ${order.lastName}`.trim();
          return (
            <li key={order.id} className='flex items-center gap-3 py-3'>
              <Avatar name={name} />
              <div className='min-w-0 flex-1'>
                <p className='truncate text-sm font-medium text-slate-900'>{name}</p>
                <p className='truncate text-xs text-slate-500'>
                  <span className='font-mono'>{order.reference}</span> · {timeAgo(order.createdAt)}
                </p>
              </div>
              <div className='flex shrink-0 flex-col items-end gap-1'>
                <span className='text-sm font-semibold tabular-nums text-slate-900'>{naira(order.amount)}</span>
                <PaymentBadge status={order.paymentStatus} />
              </div>
            </li>
          );
        })}
        {!loading && !orders.length && <li className='py-8 text-center text-sm text-slate-500'>No checkouts yet.</li>}
      </ul>
    </Card>
  );
}

export function TopBooks({ stats }: { stats?: AdminStats }) {
  const books = stats?.topBooks ?? [];
  const max = Math.max(...books.map((book) => book.copies), 1);
  return (
    <Card aria-label='Best sellers' className='p-4 sm:p-6'>
      <CardHeader icon={<BookOpen aria-hidden className='h-4.5 w-4.5' />} title='Best sellers' description='Paid copies by edition' />
      <ol className='mt-4 space-y-4'>
        {books.map((book, index) => (
          <li key={book.id}>
            <div className='flex items-baseline justify-between gap-3 text-sm'>
              <span className='flex min-w-0 items-baseline gap-2'>
                <span className='w-4 shrink-0 text-xs font-semibold text-slate-400'>{index + 1}</span>
                <span className='truncate font-medium text-slate-900'>{book.title}</span>
                <span className='shrink-0 text-xs capitalize text-slate-500'>{book.type}</span>
              </span>
              <span className='shrink-0 tabular-nums text-slate-900'>
                <span className='font-semibold'>{book.copies.toLocaleString()}</span>
                <span className='text-xs text-slate-500'> {book.copies === 1 ? 'copy' : 'copies'}</span>
              </span>
            </div>
            <div className='mt-1.5 ml-6 flex items-center gap-3'>
              <div className='h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100'>
                <div className='h-full rounded-full bg-[#257de0]' style={{ width: `${(book.copies / max) * 100}%` }} />
              </div>
              <span className='w-20 shrink-0 text-right text-xs tabular-nums text-slate-500'>{naira(book.revenue)}</span>
            </div>
          </li>
        ))}
        {!books.length && <li className='py-6 text-center text-sm text-slate-500'>Sales will appear here.</li>}
      </ol>
    </Card>
  );
}
