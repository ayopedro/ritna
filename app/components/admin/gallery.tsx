'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, ImagePlus, Images, Loader2, Pencil, Trash2, UploadCloud, X } from 'lucide-react';
import { resizePhoto } from '@/app/lib/gallery/resize';
import type { GalleryImage } from '@/app/lib/gallery/service';
import { cn } from '@/app/lib/utils';
import { Card, CardHeader, Skeleton, timeAgo } from './ui';

type Album = { album: string; count: number };
type QueueItem = { key: string; file: File; preview: string; caption: string; state: 'waiting' | 'uploading' | 'done' | 'error'; error?: string };

const SUGGESTED_ALBUMS = ['Book launch', 'Readers', 'Academy life', 'Behind the book'];
const fieldClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10';
const thumbUrl = (id: string) => `/api/gallery/${id}/thumb`;

function useGallery() {
  return useQuery({
    queryKey: ['adminGallery'],
    queryFn: async ({ signal }) => {
      const response = await fetch('/api/admin/gallery', { signal });
      if (!response.ok) throw new Error('Unable to load the gallery.');
      return (await response.json()).data as { images: GalleryImage[]; albums: Album[] };
    },
  });
}

function Uploader({ albums, onUploaded }: { albums: Album[]; onUploaded: () => Promise<void> }) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [album, setAlbum] = useState('');
  const [consent, setConsent] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const queueRef = useRef(queue);
  queueRef.current = queue;
  useEffect(() => () => queueRef.current.forEach((item) => URL.revokeObjectURL(item.preview)), []);

  const albumOptions = [...new Set([...albums.map((entry) => entry.album), ...SUGGESTED_ALBUMS])];
  const pending = queue.filter((item) => item.state !== 'done');
  const patch = (key: string, change: Partial<QueueItem>) =>
    setQueue((current) => current.map((item) => (item.key === key ? { ...item, ...change } : item)));

  function add(files: FileList | File[]) {
    const images = [...files].filter((file) => file.type.startsWith('image/'));
    if (images.length < [...files].length) setError('Some files were skipped because they are not images.');
    else setError('');
    setQueue((current) => [
      ...current.filter((item) => item.state !== 'done'),
      ...images.map((file) => ({ key: crypto.randomUUID(), file, preview: URL.createObjectURL(file), caption: '', state: 'waiting' as const })),
    ]);
  }

  function remove(item: QueueItem) {
    URL.revokeObjectURL(item.preview);
    setQueue((current) => current.filter((entry) => entry.key !== item.key));
  }

  async function upload() {
    if (!album.trim()) return setError('Choose or type an album first.');
    if (!consent) return setError('Confirm you have permission to publish these photos.');
    setError('');
    setUploading(true);
    let uploaded = 0;
    // One at a time: keeps each request small and lets a single failure be retried.
    for (const item of queueRef.current.filter((entry) => entry.state !== 'done')) {
      patch(item.key, { state: 'uploading', error: undefined });
      try {
        const photo = await resizePhoto(item.file);
        const form = new FormData();
        form.set('full', photo.full, 'full.jpg');
        form.set('thumb', photo.thumb, 'thumb.jpg');
        form.set('width', String(photo.width));
        form.set('height', String(photo.height));
        form.set('album', album);
        form.set('caption', item.caption);
        form.set('consent', 'true');
        const response = await fetch('/api/admin/gallery', { method: 'POST', body: form });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.message || 'Upload failed.');
        patch(item.key, { state: 'done' });
        uploaded++;
      } catch (failure) {
        patch(item.key, { state: 'error', error: failure instanceof Error ? failure.message : 'Upload failed.' });
      }
    }
    setUploading(false);
    if (uploaded) {
      await onUploaded();
      setConsent(false);
      // Everything went up: clear the list. Failures stay so they can be retried.
      setQueue((current) => {
        if (current.some((item) => item.state !== 'done')) return current;
        current.forEach((item) => URL.revokeObjectURL(item.preview));
        return [];
      });
    }
  }

  return (
    <div className='space-y-4 p-4 sm:p-6'>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          add(event.dataTransfer.files);
        }}
        className={cn(
          'flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors',
          dragging ? 'border-blue-500 bg-blue-50/60' : 'border-slate-200 bg-slate-50/60',
        )}
      >
        <UploadCloud aria-hidden className='h-7 w-7 text-slate-400' />
        <p className='text-sm text-slate-600'>
          Drag photos here, or{' '}
          <button type='button' onClick={() => inputRef.current?.click()} className='font-semibold text-blue-600 hover:underline'>
            choose photos
          </button>
        </p>
        <p className='text-xs text-slate-500'>Resized in your browser to 2400px. Location data is removed.</p>
        <input
          ref={inputRef}
          type='file'
          accept='image/*'
          multiple
          aria-label='Choose photos to upload'
          className='sr-only'
          onChange={(event) => {
            if (event.target.files) add(event.target.files);
            event.target.value = '';
          }}
        />
      </div>

      {queue.length > 0 && (
        <>
          <ul className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
            {queue.map((item) => (
              <li key={item.key} className='flex gap-3 rounded-xl border border-slate-200 p-2.5'>
                {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
                <img src={item.preview} alt='' className='h-16 w-16 shrink-0 rounded-lg object-cover' />
                <div className='min-w-0 flex-1 space-y-1.5'>
                  <input
                    value={item.caption}
                    maxLength={200}
                    disabled={item.state === 'uploading' || item.state === 'done'}
                    onChange={(event) => patch(item.key, { caption: event.target.value })}
                    placeholder='Caption (optional)'
                    aria-label={`Caption for ${item.file.name}`}
                    className={fieldClass}
                  />
                  <p className={cn('flex items-center gap-1.5 truncate text-xs', item.state === 'error' ? 'text-red-700' : 'text-slate-500')}>
                    {item.state === 'uploading' && <Loader2 aria-hidden className='h-3 w-3 animate-spin' />}
                    {item.state === 'done' && <Check aria-hidden className='h-3 w-3 text-emerald-600' />}
                    {item.state === 'error' ? item.error : item.state === 'uploading' ? 'Uploading…' : item.state === 'done' ? 'Uploaded' : item.file.name}
                  </p>
                </div>
                {item.state !== 'uploading' && item.state !== 'done' && (
                  <button
                    type='button'
                    onClick={() => remove(item)}
                    aria-label={`Remove ${item.file.name}`}
                    className='self-start rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                  >
                    <X aria-hidden className='h-4 w-4' />
                  </button>
                )}
              </li>
            ))}
          </ul>

          <div className='flex flex-col gap-3 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-end'>
            <label className='block flex-1 text-sm font-medium text-slate-700'>
              Album
              <input
                value={album}
                onChange={(event) => setAlbum(event.target.value)}
                list={listId}
                maxLength={60}
                placeholder='e.g. Book launch'
                className={cn(fieldClass, 'mt-1.5')}
              />
              <datalist id={listId}>
                {albumOptions.map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
            </label>
            <button
              type='button'
              disabled={uploading || pending.length === 0}
              onClick={() => void upload()}
              className='inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50'
            >
              {uploading ? <Loader2 aria-hidden className='h-4 w-4 animate-spin' /> : <ImagePlus aria-hidden className='h-4 w-4' />}
              {uploading ? 'Uploading…' : `Upload ${pending.length} ${pending.length === 1 ? 'photo' : 'photos'}`}
            </button>
          </div>
          <label className='flex items-start gap-2.5 text-sm text-slate-600'>
            <input type='checkbox' checked={consent} onChange={(event) => setConsent(event.target.checked)} className='mt-0.5 h-4 w-4 rounded' />
            I have permission to publish these photos, including from the readers or anyone else pictured in them.
          </label>
        </>
      )}
      {error && (
        <p role='alert' className='text-sm text-red-700'>
          {error}
        </p>
      )}
    </div>
  );
}

function PhotoTile({ image, albums, onChanged }: { image: GalleryImage; albums: Album[]; onChanged: () => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [album, setAlbum] = useState(image.album);
  const [caption, setCaption] = useState(image.caption ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const listId = useId();

  async function send(init: RequestInit, failure: string) {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/gallery/${image.id}`, init);
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || failure);
      await onChanged();
      setEditing(false);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : failure);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className='overflow-hidden rounded-xl border border-slate-200 bg-white'>
      {/* eslint-disable-next-line @next/next/no-img-element -- served from our own media route */}
      <img src={thumbUrl(image.id)} alt={image.caption ?? `Photo in ${image.album}`} loading='lazy' className='aspect-[4/3] w-full bg-slate-100 object-cover' />
      <div className='space-y-2 p-3'>
        {editing ? (
          <>
            <input value={album} onChange={(event) => setAlbum(event.target.value)} list={listId} maxLength={60} aria-label='Album' className={fieldClass} />
            <datalist id={listId}>
              {albums.map((entry) => (
                <option key={entry.album} value={entry.album} />
              ))}
            </datalist>
            <input
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              maxLength={200}
              placeholder='Caption (optional)'
              aria-label='Caption'
              className={fieldClass}
            />
            <div className='flex gap-2'>
              <button
                type='button'
                disabled={busy}
                onClick={() =>
                  void send(
                    { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ album, caption }) },
                    'Unable to save.',
                  )
                }
                className='rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60'
              >
                Save
              </button>
              <button type='button' onClick={() => setEditing(false)} className='rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100'>
                Cancel
              </button>
            </div>
          </>
        ) : (
          <>
            <div className='flex items-center justify-between gap-2'>
              <span className='truncate rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700'>{image.album}</span>
              <span className='shrink-0 text-xs text-slate-400'>{timeAgo(image.createdAt)}</span>
            </div>
            <p className={cn('line-clamp-2 text-sm', image.caption ? 'text-slate-700' : 'italic text-slate-400')}>{image.caption ?? 'No caption'}</p>
            <div className='flex gap-1'>
              <button
                type='button'
                onClick={() => {
                  setAlbum(image.album);
                  setCaption(image.caption ?? '');
                  setEditing(true);
                }}
                aria-label={`Edit photo ${image.caption ?? image.id}`}
                className='inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100'
              >
                <Pencil aria-hidden className='h-3.5 w-3.5' /> Edit
              </button>
              <button
                type='button'
                disabled={busy}
                onClick={() => {
                  if (window.confirm('Delete this photo from the gallery? This cannot be undone.')) void send({ method: 'DELETE' }, 'Unable to delete.');
                }}
                aria-label={`Delete photo ${image.caption ?? image.id}`}
                className='inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60'
              >
                <Trash2 aria-hidden className='h-3.5 w-3.5' /> Delete
              </button>
            </div>
          </>
        )}
        {error && (
          <p role='alert' className='text-xs text-red-700'>
            {error}
          </p>
        )}
      </div>
    </li>
  );
}

export function AdminGallery() {
  const query = useGallery();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<string | null>(null);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['adminGallery'] });
  const images = query.data?.images ?? [];
  const albums = query.data?.albums ?? [];
  const shown = filter ? images.filter((image) => image.album === filter) : images;

  return (
    <Card id='gallery' aria-label='Gallery' className='scroll-mt-32'>
      <div className='border-b border-slate-100 p-4 sm:p-6'>
        <CardHeader
          icon={<Images aria-hidden className='h-4.5 w-4.5' />}
          title='Gallery'
          description={`Photos on the public gallery page · ${images.length} ${images.length === 1 ? 'photo' : 'photos'}`}
        />
      </div>
      <Uploader albums={albums} onUploaded={refresh} />
      <div className='border-t border-slate-100 p-4 sm:p-6'>
        {albums.length > 0 && (
          <div role='group' aria-label='Album filter' className='mb-4 flex flex-wrap gap-2'>
            {[{ album: null as string | null, count: images.length }, ...albums].map((entry) => (
              <button
                key={entry.album ?? 'all'}
                type='button'
                aria-pressed={filter === entry.album}
                onClick={() => setFilter(entry.album)}
                className={cn(
                  'rounded-full px-3 py-1 text-sm font-medium transition-colors',
                  filter === entry.album ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                )}
              >
                {entry.album ?? 'All'} <span className='tabular-nums opacity-60'>{entry.count}</span>
              </button>
            ))}
          </div>
        )}
        {query.isLoading && (
          <div className='grid gap-3 sm:grid-cols-3'>
            <Skeleton className='h-48' />
            <Skeleton className='h-48' />
            <Skeleton className='h-48' />
          </div>
        )}
        {query.isError && (
          <p role='alert' className='text-sm text-red-700'>
            Unable to load the gallery.{' '}
            <button type='button' onClick={() => void query.refetch()} className='underline'>
              Retry
            </button>
          </p>
        )}
        {!query.isLoading && !query.isError && images.length === 0 && (
          <p className='py-8 text-center text-sm text-slate-500'>No photos yet. Upload the first ones above.</p>
        )}
        <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {shown.map((image) => (
            <PhotoTile key={image.id} image={image} albums={albums} onChanged={refresh} />
          ))}
        </ul>
      </div>
    </Card>
  );
}
