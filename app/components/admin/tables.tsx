'use client';

import { useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import type { AdminCustomerRow, AdminOrderRow, AdminWaitlistRow } from '@/app/lib/types';
import { AdminDataTable } from './data-table';
import { DeliveryAction } from './delivery-action';
import { Avatar, CategoryBadge, CustomerStatusBadge, OrderStatusBadge, PaymentBadge, SourceBadge, formatDate, naira } from './ui';

function Person({ name }: { name: string }) {
  return (
    <span className='flex items-center gap-2.5'>
      <Avatar name={name} className='h-7 w-7 shrink-0 text-[11px]' />
      <span className='whitespace-nowrap font-medium text-slate-900'>{name}</span>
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
        meta: { wide: true },
        cell: ({ getValue }) => <Person name={String(getValue())} />,
      },
      {
        accessorKey: 'status',
        header: 'Order status',
        cell: ({ row }) => (
          <span className='flex flex-col items-start gap-1.5'>
            <OrderStatusBadge status={row.original.status} />
            <DeliveryAction order={row.original} />
          </span>
        ),
      },
      {
        id: 'payment',
        accessorFn: (row) =>
          row.paymentStatus === 'succeeded' ? 'Paid' : row.paymentStatus,
        header: 'Payment status',
        cell: ({ row }) => <PaymentBadge status={row.original.paymentStatus} />,
      },
      { accessorKey: 'email', header: 'Email' },
      {
        accessorKey: 'phone',
        header: 'Phone',
        cell: ({ getValue }) => getValue() ?? '—',
      },
      { accessorKey: 'address', header: 'Delivery address' },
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
        meta: { wide: true },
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
        id: 'customer',
        accessorKey: 'isCustomer',
        header: 'Status',
        cell: ({ row }) => <CustomerStatusBadge isCustomer={row.original.isCustomer} />,
      },
      {
        accessorKey: 'createdAt',
        header: 'Joined',
        cell: ({ row }) => <span className='whitespace-nowrap'>{formatDate(row.original.createdAt)}</span>,
      },
    ],
    [],
  );
  const customers = useMemo<ColumnDef<AdminCustomerRow>[]>(
    () => [
      {
        id: 'name',
        accessorFn: (row) => `${row.firstName} ${row.lastName}`.trim(),
        header: 'Name',
        meta: { wide: true },
        cell: ({ getValue }) => <Person name={String(getValue())} />,
      },
      { accessorKey: 'email', header: 'Email' },
      {
        accessorKey: 'phone',
        header: 'Phone',
        cell: ({ getValue }) => getValue() ?? '—',
      },
      {
        id: 'orders',
        accessorKey: 'orderCount',
        header: 'Orders',
        cell: ({ row }) => (
          <span className='whitespace-nowrap tabular-nums'>
            <span className='font-semibold text-slate-900'>{row.original.orderCount}</span>
            <span className='text-xs text-slate-500'> · {row.original.paidOrders} paid</span>
          </span>
        ),
      },
      {
        id: 'spent',
        accessorKey: 'totalSpent',
        header: 'Spent',
        cell: ({ row }) => <span className='whitespace-nowrap font-medium tabular-nums'>{naira(row.original.totalSpent)}</span>,
      },
      {
        id: 'source',
        accessorKey: 'fromWaitlist',
        header: 'Source',
        cell: ({ row }) => (
          <span className='flex flex-wrap items-center gap-1.5'>
            <SourceBadge fromWaitlist={row.original.fromWaitlist} />
            {row.original.waitlistCategory && <CategoryBadge category={row.original.waitlistCategory} />}
          </span>
        ),
      },
      {
        accessorKey: 'lastOrderAt',
        header: 'Last order',
        cell: ({ row }) => <span className='whitespace-nowrap'>{formatDate(row.original.lastOrderAt)}</span>,
      },
    ],
    [],
  );
  return (
    <div className='min-w-0 space-y-6'>
      <AdminDataTable
        title='Orders'
        kind='orders'
        columns={orders}
        segments={{ all: 'All', matched: 'To deliver', unmatched: 'Delivered' }}
      />
      <AdminDataTable
        title='Customers'
        kind='customers'
        columns={customers}
        description='Everyone who has placed an order, paid or not'
        segments={{ all: 'All', matched: 'From waitlist', unmatched: 'Direct' }}
      />
      <AdminDataTable
        title='Waitlist'
        kind='waitlist'
        columns={waitlist}
        segments={{ all: 'All', unmatched: 'Not yet customers', matched: 'Customers' }}
      />
    </div>
  );
}
