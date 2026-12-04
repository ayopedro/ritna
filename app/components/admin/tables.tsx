'use client';

import { useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import type { AdminOrderRow, AdminWaitlistRow } from '@/app/lib/types';
import { AdminDataTable } from './data-table';
import { Avatar, CategoryBadge, OrderStatusBadge, PaymentBadge, formatDate } from './ui';

function Person({ name }: { name: string }) {
  return (
    <span className='flex items-center gap-2.5'>
      <Avatar name={name} className='h-7 w-7 text-[11px]' />
      <span className='font-medium text-slate-900'>{name}</span>
    </span>
  );
}

export function AdminTables() {
  const orders = useMemo<ColumnDef<AdminOrderRow>[]>(
    () => [
      {
        accessorKey: 'reference',
        header: 'Order',
        cell: ({ row }) => (
          <span title={row.original.id} className='whitespace-nowrap rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700'>
            {row.original.reference}
          </span>
        ),
      },
      {
        id: 'customer',
        accessorFn: (row) => `${row.firstName} ${row.lastName}`,
        header: 'Customer',
        cell: ({ getValue }) => <Person name={String(getValue())} />,
      },
      { accessorKey: 'email', header: 'Email' },
      {
        accessorKey: 'phone',
        header: 'Phone',
        cell: ({ getValue }) => getValue() ?? '—',
      },
      { accessorKey: 'address', header: 'Delivery address' },
      {
        accessorKey: 'status',
        header: 'Order status',
        cell: ({ row }) => <OrderStatusBadge status={row.original.status} />,
      },
      {
        id: 'payment',
        accessorFn: (row) =>
          row.paymentStatus === 'succeeded' ? 'Paid' : row.paymentStatus,
        header: 'Payment status',
        cell: ({ row }) => <PaymentBadge status={row.original.paymentStatus} />,
      },
      {
        accessorKey: 'createdAt',
        header: 'Placed',
        cell: ({ row }) => <span className='whitespace-nowrap'>{formatDate(row.original.createdAt)}</span>,
      },
    ],
    [],
  );
  const waitlist = useMemo<ColumnDef<AdminWaitlistRow>[]>(
    () => [
      {
        id: 'name',
        accessorFn: (row) => `${row.firstName} ${row.lastName ?? ''}`.trim(),
        header: 'Name',
        cell: ({ getValue }) => <Person name={String(getValue())} />,
      },
      { accessorKey: 'email', header: 'Email' },
      {
        accessorKey: 'phone',
        header: 'Phone',
        cell: ({ getValue }) => getValue() ?? '—',
      },
      {
        accessorKey: 'category',
        header: 'Category',
        cell: ({ row }) => <CategoryBadge category={row.original.category} />,
      },
      {
        accessorKey: 'createdAt',
        header: 'Joined',
        cell: ({ row }) => <span className='whitespace-nowrap'>{formatDate(row.original.createdAt)}</span>,
      },
    ],
    [],
  );
  return (
    <div className='min-w-0 space-y-6'>
      <AdminDataTable title='Orders' kind='orders' columns={orders} />
      <AdminDataTable title='Waitlist' kind='waitlist' columns={waitlist} />
    </div>
  );
}
