'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BadgeCheck, Check, EyeOff, MessageSquareHeart, Star, Undo2 } from 'lucide-react';
import { cn } from '@/app/lib/utils';
import { Card, CardHeader, Skeleton, timeAgo } from './ui';

type Status = 'pending' | 'approved' | 'hidden';
type FeedbackRow = {
  id: string;
  rating: number;
  comment: string;
  displayName: string;
  status: Status;
  updatedAt: string;
  email: string | null;
  verified: boolean;
  customerName: string | null;
};

const TABS: { key: Status; label: string }[] = [
  { key: 'pending', label: 'To review' },
  { key: 'approved', label: 'On website' },
  { key: 'hidden', label: 'Hidden' },
];

function Stars({ rating }: { rating: number }) {
  return (
    <span className='flex gap-0.5' role='img' aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} aria-hidden className={`h-4 w-4 ${index < rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
      ))}
    </span>
  );
}

export function AdminFeedback() {
  const [status, setStatus] = useState<Status>('pending');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['adminFeedback', status],
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/admin/feedback?status=${status}`, { signal });
      if (!response.ok) throw new Error('Unable to load feedback.');
      return (await response.json()).data as { rows: FeedbackRow[]; counts: Partial<Record<Status, number>> };
    },
  });

  async function setRowStatus(row: FeedbackRow, next: Status) {
    setBusyId(row.id);
    setError('');
    try {
      const response = await fetch(`/api/admin/feedback/${row.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      if (!response.ok) throw new Error();
      await queryClient.invalidateQueries({ queryKey: ['adminFeedback'] });
    } catch {
      setError('Unable to update that feedback. Please try again.');
    } finally {
      setBusyId(null);
    }
  }

  const rows = query.data?.rows ?? [];
  const counts = query.data?.counts ?? {};
  return (
    <Card id='feedback' aria-label='Reader feedback' className='scroll-mt-32'>
      <div className='space-y-4 border-b border-slate-100 p-4 sm:p-6'>
        <CardHeader
          icon={<MessageSquareHeart aria-hidden className='h-4.5 w-4.5' />}
          title='Reader feedback'
          description='Anyone can leave a review. Approved reviews appear on the landing page; "Paid order" ones get a Verified buyer badge.'
        />
        <div role='group' aria-label='Feedback status' className='inline-flex max-w-full overflow-x-auto rounded-xl bg-slate-100 p-1 text-sm'>
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type='button'
              aria-pressed={status === tab.key}
              onClick={() => setStatus(tab.key)}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors',
                status === tab.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800',
              )}
            >
              {tab.label}
              <span className='rounded-full bg-slate-200/80 px-1.5 text-xs tabular-nums text-slate-600'>{counts[tab.key] ?? 0}</span>
            </button>
          ))}
        </div>
        {error && (
          <p role='alert' className='text-sm text-red-700'>
            {error}
          </p>
        )}
      </div>
      {query.isLoading && (
        <div className='space-y-3 p-6'>
          <Skeleton className='h-16 w-full' />
          <Skeleton className='h-16 w-full' />
        </div>
      )}
      {query.isError && (
        <p role='alert' className='p-6 text-sm text-red-700'>
          Unable to load feedback.{' '}
          <button type='button' onClick={() => void query.refetch()} className='underline'>
            Retry
          </button>
        </p>
      )}
      {!query.isLoading && !query.isError && rows.length === 0 && (
        <p className='px-6 py-12 text-center text-sm text-slate-500'>
          {status === 'pending' ? 'Nothing to review right now.' : status === 'approved' ? 'No feedback is on the website yet.' : 'No hidden feedback.'}
        </p>
      )}
      <ul className='divide-y divide-slate-100'>
        {rows.map((row) => (
          <li key={row.id} className='flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-6'>
            <div className='min-w-0 flex-1'>
              <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
                <Stars rating={row.rating} />
                <span className='text-sm font-semibold text-slate-900'>{row.displayName}</span>
                <span className='text-xs text-slate-500'>· {timeAgo(row.updatedAt)}</span>
              </div>
              <p className='mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700'>{row.comment}</p>
              <p className='mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500'>
                {row.verified ? (
                  <span className='inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700 ring-1 ring-emerald-600/20'>
                    <BadgeCheck aria-hidden className='h-3.5 w-3.5' /> Paid order{row.customerName ? ` · ${row.customerName}` : ''}
                  </span>
                ) : (
                  <span className='rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600'>No matching order</span>
                )}
                <span className='truncate'>{row.email ?? 'No email given'}</span>
              </p>
            </div>
            <div className='flex shrink-0 gap-2'>
              {row.status !== 'approved' && (
                <button
                  type='button'
                  disabled={busyId === row.id}
                  onClick={() => void setRowStatus(row, 'approved')}
                  className='inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50'
                >
                  <Check aria-hidden className='h-4 w-4' />
                  {row.status === 'hidden' ? 'Show on site' : 'Approve'}
                </button>
              )}
              {row.status !== 'hidden' && (
                <button
                  type='button'
                  disabled={busyId === row.id}
                  onClick={() => void setRowStatus(row, 'hidden')}
                  className='inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-50'
                >
                  {row.status === 'approved' ? <Undo2 aria-hidden className='h-4 w-4' /> : <EyeOff aria-hidden className='h-4 w-4' />}
                  {row.status === 'approved' ? 'Remove from site' : 'Hide'}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
