'use client';

import { useState } from 'react';
import { PackageCheck, Undo2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { API_ENDPOINTS, QUERY_KEYS } from '@/app/lib/constants';
import type { AdminOrderRow } from '@/app/lib/types';

/** Marks a paid order delivered, or undoes that. Unpaid and canceled orders have nothing to fulfil. */
export function DeliveryAction({ order }: { order: AdminOrderRow }) {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const paid = order.paymentStatus === 'succeeded';
  const canDeliver = paid && order.status === 'pending';
  const canUndo = paid && order.status === 'completed';

  async function update(status: 'completed' | 'pending') {
    if (status === 'pending' && !window.confirm(`Move order ${order.reference} back to pending?`)) return;
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Unable to update the order.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.adminRecords] }),
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminStats }),
      ]);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to update the order.');
    } finally {
      setSaving(false);
    }
  }

  if (!canDeliver && !canUndo) return null;
  return (
    <span className='flex flex-col items-start gap-1'>
      {canDeliver ? (
        <button
          type='button'
          disabled={saving}
          onClick={() => void update('completed')}
          aria-label={`Mark order ${order.reference} delivered`}
          className='inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60'
        >
          <PackageCheck aria-hidden className='h-3.5 w-3.5' />
          {saving ? 'Saving…' : 'Mark delivered'}
        </button>
      ) : (
        <button
          type='button'
          disabled={saving}
          onClick={() => void update('pending')}
          aria-label={`Undo delivery of order ${order.reference}`}
          className='-ml-1 inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1 py-0.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 disabled:cursor-wait disabled:opacity-60'
        >
          <Undo2 aria-hidden className='h-3.5 w-3.5' />
          {saving ? 'Saving…' : 'Undo'}
        </button>
      )}
      {error && <span role='alert' className='max-w-48 text-xs text-red-700'>{error}</span>}
    </span>
  );
}
