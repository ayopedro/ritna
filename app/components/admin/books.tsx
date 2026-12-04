'use client';

import { useState } from 'react';
import { BookOpen, CheckCircle2, Library, Pencil } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useGetBooks } from '@/app/services/queries/book';
import { QUERY_KEYS } from '@/app/lib/constants';
import { formatPrice } from '@/app/lib/utils';
import type { Book } from '@/app/lib/types';
import { Modal } from '@/app/components/modal';

function BookEditor({ book, onSaved, onClose }: { book: Book; onSaved: () => void; onClose: () => void }) {
  const [title, setTitle] = useState(book.title);
  const [description, setDescription] = useState(book.description ?? '');
  const [type, setType] = useState<string>(book.type);
  const [image, setImage] = useState(book.image ?? '');
  const [price, setPrice] = useState(String(book.price));
  const [available, setAvailable] = useState(book.available);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const queryClient = useQueryClient();
  const fieldClass = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm transition-colors focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-500/10';

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/books/${book.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description: description.trim() || null, type, image: image.trim() || null, price: Number(price), available }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to save book.');
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.books });
      onSaved();
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to save book.'); }
    finally { setSaving(false); }
  }

  return <Modal isOpen onClose={() => { if (!saving) onClose(); }} title='Update book details' description={`Edit ${book.title}. Changes apply to new orders.`}>
    <form onSubmit={save} className='space-y-4 text-slate-900'>
      <label className='block text-sm font-medium text-slate-700'>Title<input required maxLength={255} value={title} onChange={(event) => setTitle(event.target.value)} className={fieldClass} /></label>
      <label className='block text-sm font-medium text-slate-700'>Description<textarea maxLength={1000} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} className={fieldClass} /></label>
      <div className='grid gap-4 sm:grid-cols-2'>
        <label className='block text-sm font-medium text-slate-700'>Edition<select value={type} onChange={(event) => setType(event.target.value)} className={fieldClass}><option value='hardcover'>Hardcover</option><option value='softcover'>Softcover</option><option value='institutional'>Institutional</option></select></label>
        <label className='block text-sm font-medium text-slate-700'>Price (NGN, whole naira)<input type='number' required min={available ? 1 : 0} max={2147483647} step={1} value={price} onChange={(event) => setPrice(event.target.value)} className={fieldClass} /></label>
      </div>
      <label className='block text-sm font-medium text-slate-700'>Cover image<input maxLength={255} placeholder='/assets/cover.jpg or https://…' value={image} onChange={(event) => setImage(event.target.value)} className={fieldClass} /></label>
      <label className='flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-700'><input type='checkbox' className='h-4 w-4 accent-blue-600' checked={available} onChange={(event) => setAvailable(event.target.checked)} />Available for preorder</label>
      {error && <p role='alert' className='text-sm text-red-700'>{error}</p>}
      <div className='flex justify-end gap-3 border-t border-slate-100 pt-4'>
        <button type='button' disabled={saving} onClick={onClose} className='rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-50'>Cancel</button>
        <button disabled={saving} className='rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-blue-600/30 hover:bg-blue-700 disabled:opacity-50'>{saving ? 'Saving…' : 'Save changes'}</button>
      </div>
    </form>
  </Modal>;
}

function BookCover({ book }: { book: Book }) {
  const [failed, setFailed] = useState(false);
  if (book.image && !failed)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={book.image} alt='' onError={() => setFailed(true)} className='h-14 w-10 shrink-0 rounded-md object-cover shadow-sm ring-1 ring-slate-900/10' />;
  return (
    <span aria-hidden className='grid h-14 w-10 shrink-0 place-items-center rounded-md bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-sm'>
      <BookOpen className='h-4 w-4' />
    </span>
  );
}

export function AdminBooks() {
  const { data: books = [], isLoading, isError, refetch } = useGetBooks<Book[]>();
  const [editing, setEditing] = useState<Book | null>(null);
  const [message, setMessage] = useState('');
  const availableCount = books.filter((book) => book.available).length;
  return <section id='books' aria-label='Book management' className='scroll-mt-32 min-w-0 rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)]'>
    <div className='flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-4 sm:p-6'>
      <div className='flex items-start gap-3'>
        <span className='grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600'><Library aria-hidden className='h-4.5 w-4.5' /></span>
        <div>
          <h2 className='text-base font-semibold tracking-tight'>Books</h2>
          <p className='mt-0.5 text-sm text-slate-500'>{isLoading ? 'Loading catalogue…' : `${books.length} ${books.length === 1 ? 'edition' : 'editions'} · ${availableCount} open for preorder`}</p>
        </div>
      </div>
    </div>
    {isLoading && <p role='status' className='p-6 text-sm text-slate-500'>Loading books…</p>}
    {isError && <p role='alert' className='p-6 text-sm text-red-700'>Unable to load books. <button onClick={() => void refetch()} className='underline'>Retry</button></p>}
    {message && <p role='status' className='mx-4 mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700 sm:mx-6'><CheckCircle2 aria-hidden className='h-4 w-4' />{message}</p>}
    {!isLoading && !isError && <div className='relative overflow-x-auto'>
      <table aria-label='Books' className='w-full text-left text-sm'>
        <thead className='bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500'><tr>{['Book', 'Edition', 'Price', 'Availability', 'Edit'].map((title) => <th key={title} scope='col' className={`px-4 py-3 font-medium sm:px-6 ${title === 'Edit' ? 'text-right' : ''}`}>{title === 'Edit' ? <span className='sr-only'>Edit</span> : title}</th>)}</tr></thead>
        <tbody className='divide-y divide-slate-100'>
          {books.map((book) => <tr key={book.id} className='transition-colors hover:bg-slate-50/60'>
            <td className='min-w-52 px-4 py-3 sm:px-6'><div className='flex items-center gap-3'><BookCover book={book} /><div className='min-w-0'><p className='font-medium text-slate-900'>{book.title}</p>{book.description && <p className='line-clamp-1 max-w-xs text-xs text-slate-500'>{book.description}</p>}</div></div></td>
            <td className='px-4 py-3 sm:px-6'><span className='inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-700'>{book.type}</span></td>
            <td className='whitespace-nowrap px-4 py-3 font-semibold tabular-nums sm:px-6'>{formatPrice(book.price)}</td>
            <td className='px-4 py-3 sm:px-6'><span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${book.available ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' : 'bg-slate-100 text-slate-600 ring-slate-500/20'}`}><span aria-hidden className={`h-1.5 w-1.5 rounded-full ${book.available ? 'bg-emerald-500' : 'bg-slate-400'}`} />{book.available ? 'Available' : 'Unavailable'}</span></td>
            <td className='px-4 py-3 text-right sm:px-6'><button type='button' aria-label={`Edit ${book.title}`} title='Edit book' onClick={() => { setMessage(''); setEditing(book); }} className='inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'><Pencil aria-hidden='true' className='h-3.5 w-3.5' /><span className='hidden text-xs font-medium sm:inline' aria-hidden>Edit</span></button></td>
          </tr>)}
          {books.length === 0 && <tr><td colSpan={5} className='px-6 py-10 text-center text-slate-500'>No books found.</td></tr>}
        </tbody>
      </table>
    </div>}
    {editing && <BookEditor key={editing.id} book={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); setMessage('Book details saved.'); }} />}
  </section>;
}
