'use client';

import { useAdminRecords } from '@/app/services/queries/admin';
import { useEffect, useRef, useState } from 'react';
import { CheckSquare, ChevronLeft, ChevronRight, Inbox, ListChecks, Search, ShoppingBag, UserRound } from 'lucide-react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import type { PaginationState, SortingState } from '@tanstack/react-table';
import type {
  AdminBulkSelection,
  AdminDataTableProps,
  AdminSegment,
  AdminTableRecord,
  SelectionCheckboxProps,
} from '@/app/lib/types';

function SelectionCheckbox({
  label,
  checked,
  mixed,
  onChange,
}: SelectionCheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = Boolean(mixed);
  }, [mixed]);
  return (
    <input
      ref={ref}
      type='checkbox'
      aria-label={label}
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      className='h-4 w-4 shrink-0 cursor-pointer rounded accent-blue-600'
    />
  );
}

/** `wide`: the cell keeps its content on one line instead of being capped and wrapped (names). */
export type AdminColumnMeta = { wide?: boolean };

export function AdminDataTable<T extends AdminTableRecord>({
  title,
  kind,
  columns,
  description,
  segments,
}: AdminDataTableProps<T>) {
  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState<AdminSegment>('all');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [selection, setSelection] = useState<AdminBulkSelection>({ mode: 'explicit', records: {} });
  const query = useAdminRecords<T>({ kind, search, segment, page: pagination.pageIndex, pageSize: pagination.pageSize as 10 | 25 | 50, sort: sorting[0]?.id ?? 'createdAt', direction: sorting[0] ? (sorting[0].desc ? 'desc' : 'asc') : 'desc' });
  const data = query.data?.rows ?? [];
  const matches = query.data?.totalCount ?? (selection.mode === 'all' ? selection.totalCount : 0);
  const busy = query.isFetching;
  useEffect(() => {
    if (query.data && !query.isPlaceholderData && query.data.page !== pagination.pageIndex) setPagination((current) => ({ ...current, pageIndex: query.data.page }));
  }, [query.data, query.isPlaceholderData, pagination.pageIndex]);
  const isSelected = (id: string) => selection.mode === 'all' ? !selection.excluded[id] : id in selection.records;
  const toggleRows = (records: T[], checked: boolean) => setSelection((current) => {
    if (current.mode === 'all') {
      const excluded = { ...current.excluded };
      for (const row of records) { if (checked) delete excluded[row.id]; else excluded[row.id] = true; }
      return { ...current, excluded };
    }
    const selected = { ...current.records };
    for (const row of records) { if (checked) selected[row.id] = row.email; else delete selected[row.id]; }
    return { mode: 'explicit', records: selected };
  });
  const clearSelection = () => setSelection({ mode: 'explicit', records: {} });
  const table = useReactTable({
    data, columns,
    state: { sorting, pagination },
    onSortingChange: (updater) => { setSorting(updater); setPagination((current) => ({ ...current, pageIndex: 0 })); },
    onPaginationChange: setPagination,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    enableMultiSort: false,
    rowCount: matches,
  });
  const rows = table.getRowModel().rows;
  const selectedCount = selection.mode === 'all' ? Math.max(0, matches - Object.keys(selection.excluded).length) : Object.keys(selection.records).length;
  const recipients = selection.mode === 'explicit' ? [...new Set(Object.values(selection.records).map((email) => email.trim().toLowerCase()))] : [];
  const selectedOnPage = () => (
    <SelectionCheckbox
      label={`Select all ${title.toLowerCase()} on this page`}
      checked={data.length > 0 && data.every((row) => isSelected(row.id))}
      mixed={data.some((row) => isSelected(row.id)) && !data.every((row) => isSelected(row.id))}
      onChange={(checked) => { if (!busy) toggleRows(data, checked); }}
    />
  );
  const pageIndex = table.getState().pagination.pageIndex;
  const pageSize = table.getState().pagination.pageSize;
  const firstRow = matches ? pageIndex * pageSize + 1 : 0;
  const lastRow = Math.min(matches, (pageIndex + 1) * pageSize);
  const Icon = kind === 'orders' ? ShoppingBag : kind === 'customers' ? UserRound : ListChecks;
  return (
    <section
      id={kind}
      aria-label={title}
      className='scroll-mt-32 min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)]'
    >
      <div className='space-y-4 border-b border-slate-100 p-4 sm:p-6'>
        <div className='flex flex-wrap items-start justify-between gap-3'>
          <div className='flex items-start gap-3'>
            <span className='grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600'>
              <Icon aria-hidden className='h-4.5 w-4.5' />
            </span>
            <div>
              <h2 className='text-base font-semibold tracking-tight'>{title}</h2>
              <p className='mt-0.5 text-sm text-slate-500'>
                {description && <>{description} · </>}
                {query.isLoading ? 'Loading…' : `${matches.toLocaleString()} ${search || segment !== 'all' ? 'matching' : 'total'} ${matches === 1 ? 'record' : 'records'}`}
              </p>
            </div>
          </div>
        </div>
        {segments && (
          <div role='group' aria-label={`Filter ${title.toLowerCase()}`} className='inline-flex max-w-full overflow-x-auto rounded-xl bg-slate-100 p-1 text-sm'>
            {(Object.keys(segments) as AdminSegment[]).map((key) => (
              <button
                key={key}
                type='button'
                aria-pressed={segment === key}
                onClick={() => {
                  setSegment(key);
                  clearSelection();
                  table.setPageIndex(0);
                }}
                className={`shrink-0 rounded-lg px-3 py-1.5 font-medium transition-colors ${segment === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                {segments[key]}
              </button>
            ))}
          </div>
        )}
        <div className='flex flex-col gap-2 sm:flex-row'>
          <div className='relative min-w-0 flex-1'>
            <Search aria-hidden className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400' />
            <input
              type='search'
              aria-label={`Search ${title.toLowerCase()}`}
              placeholder='Search name, email, status…'
              maxLength={200}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                clearSelection();
                table.setPageIndex(0);
              }}
              className='w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-9 pr-3 text-sm transition-colors placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10'
            />
          </div>
          <div className='flex gap-2'>
            <select
              aria-label={`Sort ${title.toLowerCase()}`}
              value={sorting[0]?.id ?? ''}
              onChange={(event) => {
                table.setPageIndex(0);
                setSorting(
                  event.target.value
                    ? [{ id: event.target.value, desc: false }]
                    : [],
                );
              }}
              className='min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 sm:flex-none'
            >
              <option value=''>Newest first</option>
              {table
                .getAllLeafColumns()
                .filter((column) => column.getCanSort())
                .map((column) => (
                  <option key={column.id} value={column.id}>
                    {String(column.columnDef.header)}
                  </option>
                ))}
            </select>
            <button
              type='button'
              disabled={!sorting.length}
              onClick={() =>
                setSorting((current) =>
                  current.map((sort) => ({ ...sort, desc: !sort.desc })),
                )
              }
              className='inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40'
            >
              {sorting[0]?.desc ? 'Descending ↓' : 'Ascending ↑'}
            </button>
          </div>
        </div>
        {selectedCount > 0 && (
          <div className='flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2.5 text-sm text-blue-900'>
            <span className='inline-flex items-center gap-2 font-medium'>
              <CheckSquare aria-hidden className='h-4 w-4 text-blue-600' />
              <span role='status'>
                {selection.mode === 'all' ? `${selectedCount} matching rows selected across all pages` : `${selectedCount} selected · ${recipients.length} unique email addresses`}
              </span>
            </span>
            <span className='flex flex-wrap gap-3'>
              <button
                type='button'
                disabled={!matches || busy}
                onClick={() => setSelection({ mode: 'all', search, totalCount: matches, excluded: {} })}
                className='font-medium text-blue-700 underline-offset-2 hover:underline disabled:opacity-40'
              >
                Select all {matches} matching rows
              </button>
              <button
                type='button'
                disabled={!selectedCount}
                onClick={clearSelection}
                className='font-medium text-slate-600 underline-offset-2 hover:underline disabled:opacity-40'
              >
                Clear selection
              </button>
            </span>
          </div>
        )}
        {recipients.length > 0 && (
          <details className='text-sm'>
            <summary className='cursor-pointer text-slate-600 hover:text-slate-900'>
              Review selected email addresses
            </summary>
            <ul className='mt-2 flex max-h-40 flex-wrap gap-1.5 overflow-auto'>
              {recipients.map((email) => (
                <li key={email} className='break-all rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700'>
                  {email}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
      {query.isLoading && <p role='status' className='p-6 text-sm text-slate-500'>Loading records…</p>}
      {query.isError && <div role='alert' className='p-6 text-sm text-red-700'>Unable to load records. <button type='button' onClick={() => void query.refetch()} className='underline'>Retry</button></div>}
      <div className={`hidden overflow-x-auto transition-opacity md:block ${busy && !query.isLoading ? 'opacity-60' : ''}`}>
        <table aria-label={title} className='w-full text-left text-sm'>
          <thead className='bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500'>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                <th scope='col' className='w-10 py-3 pl-6 pr-2'>
                  {selectedOnPage()}
                </th>
                {group.headers.map((header) => (
                  <th
                    key={header.id}
                    scope='col'
                    aria-sort={
                      header.column.getIsSorted() === 'asc'
                        ? 'ascending'
                        : header.column.getIsSorted() === 'desc'
                          ? 'descending'
                          : 'none'
                    }
                    className='whitespace-nowrap px-4 py-3 font-medium'
                  >
                    <button
                      type='button'
                      disabled={!header.column.getCanSort()}
                      onClick={header.column.getToggleSortingHandler()}
                      className='group inline-flex items-center gap-1 uppercase tracking-wide transition-colors hover:text-slate-900'
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                      <span aria-hidden className={header.column.getIsSorted() ? 'text-blue-600' : 'text-slate-300 opacity-0 group-hover:opacity-100'}>
                        {header.column.getIsSorted() === 'desc' ? '↓' : '↑'}
                      </span>
                    </button>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className='divide-y divide-slate-100'>
            {rows.map((row) => (
              <tr
                key={row.id}
                className={`transition-colors ${isSelected(row.id) ? 'bg-blue-50/70' : 'hover:bg-slate-50/70'}`}
              >
                <td className='py-3 pl-6 pr-2'>
                  <SelectionCheckbox
                    label={`Select ${row.original.email} (${row.id})`}
                    checked={isSelected(row.id)}
                    onChange={(checked) => { if (!busy) toggleRows([row.original], checked); }}
                  />
                </td>
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={`px-4 py-3 text-slate-700 ${(cell.column.columnDef.meta as AdminColumnMeta | undefined)?.wide ? 'whitespace-nowrap' : 'max-w-64 wrap-break-word'}`}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className='md:hidden'>
        <label className='flex items-center gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-3 text-sm font-medium text-slate-600'>
          {selectedOnPage()} Select this page
        </label>
        <ul className='divide-y divide-slate-100'>
          {rows.map((row) => (
            <li
              key={row.id}
              className={`p-4 ${isSelected(row.id) ? 'bg-blue-50/70' : ''}`}
            >
              <label className='mb-3 flex items-center gap-3 text-sm font-medium'>
                <SelectionCheckbox
                  label={`Select ${row.original.email} (${row.id})`}
                  checked={isSelected(row.id)}
                  onChange={(checked) => { if (!busy) toggleRows([row.original], checked); }}
                />
                <span className='min-w-0 break-all'>{row.original.email}</span>
              </label>
              <dl className='space-y-2 rounded-xl bg-slate-50/80 p-3'>
                {row.getVisibleCells().map((cell) => (
                  <div
                    key={cell.id}
                    className='grid grid-cols-[6rem_minmax(0,1fr)] gap-3 text-sm'
                  >
                    <dt className='text-slate-500'>
                      {String(cell.column.columnDef.header)}
                    </dt>
                    <dd className='min-w-0 wrap-break-word text-slate-800'>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </div>
      {!query.isLoading && !query.isError && rows.length === 0 && (
        <div className='flex flex-col items-center gap-2 px-6 py-12 text-center'>
          <span className='grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-400'>
            <Inbox aria-hidden className='h-5 w-5' />
          </span>
          <p className='text-sm font-medium text-slate-700'>{search || segment !== 'all' ? 'No matching records.' : 'No records yet.'}</p>
          {(search || segment !== 'all') && <p className='text-xs text-slate-500'>Try a different search or filter.</p>}
        </div>
      )}
      <div className='flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-4 py-3 text-sm text-slate-600 sm:px-6'>
        <label className='flex items-center'>
          Rows per page
          <select
            aria-label={`${title} rows per page`}
            value={pageSize}
            onChange={(event) => table.setPageSize(Number(event.target.value))}
            className='ml-2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-700'
          >
            {[10, 25, 50].map((size) => (
              <option key={size}>{size}</option>
            ))}
          </select>
        </label>
        <span className='tabular-nums'>
          {firstRow}–{lastRow} of {matches.toLocaleString()} · Page {matches ? pageIndex + 1 : 0} of{' '}
          {table.getPageCount()}
        </span>
        <div className='flex gap-2'>
          <button
            type='button'
            onClick={() => table.previousPage()}
            disabled={busy || !table.getCanPreviousPage()}
            className='inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 disabled:opacity-40'
          >
            <ChevronLeft aria-hidden className='h-4 w-4' />
            Previous
          </button>
          <button
            type='button'
            onClick={() => table.nextPage()}
            disabled={busy || !table.getCanNextPage()}
            className='inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50 disabled:opacity-40'
          >
            Next
            <ChevronRight aria-hidden className='h-4 w-4' />
          </button>
        </div>
      </div>
    </section>
  );
}
