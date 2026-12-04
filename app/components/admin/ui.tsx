import type { ReactNode } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  CircleDashed,
  Clock3,
  Minus,
  Shield,
  ShoppingBag,
  Sparkles,
  User,
  XCircle,
} from 'lucide-react';
import { cn } from '@/app/lib/utils';

export const naira = (amount: number) => `₦${Math.round(amount).toLocaleString('en-NG')}`;

export function compactNaira(amount: number) {
  if (Math.abs(amount) < 10_000) return naira(amount);
  return `₦${new Intl.NumberFormat('en-NG', { notation: 'compact', maximumFractionDigits: 1 }).format(amount)}`;
}

export const compactNumber = (value: number) =>
  new Intl.NumberFormat('en-NG', { notation: value >= 10_000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(value);

/** Formats a YYYY-MM-DD day key without shifting it through the local zone. */
export function formatDay(day: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) {
  return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
}

export function formatDate(date: string | null) {
  return date
    ? new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—';
}

export function timeAgo(date: string | null) {
  if (!date) return '—';
  const seconds = Math.round((Date.now() - new Date(date).getTime()) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['week', 604_800],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ];
  const format = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [unit, size] of units) {
    if (seconds >= size) return format.format(-Math.floor(seconds / size), unit);
  }
  return 'just now';
}

export function Card({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLElement> & { children: ReactNode }) {
  return (
    <section
      {...props}
      className={cn(
        'min-w-0 rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.08)]',
        className,
      )}
    >
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className='flex flex-wrap items-start justify-between gap-3'>
      <div className='flex min-w-0 items-start gap-3'>
        {icon && (
          <span className='grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600'>
            {icon}
          </span>
        )}
        <div className='min-w-0'>
          <h2 className='text-base font-semibold tracking-tight text-slate-900'>{title}</h2>
          {description && <p className='mt-0.5 text-sm text-slate-500'>{description}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

const PAYMENT_STYLES = {
  succeeded: { label: 'Paid', className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', Icon: CheckCircle2 },
  pending: { label: 'Pending', className: 'bg-amber-50 text-amber-800 ring-amber-600/25', Icon: Clock3 },
  failed: { label: 'Failed', className: 'bg-red-50 text-red-700 ring-red-600/20', Icon: XCircle },
  canceled: { label: 'Canceled', className: 'bg-slate-100 text-slate-600 ring-slate-500/20', Icon: Minus },
} as const;

const ORDER_STYLES = {
  completed: { label: 'Completed', className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', Icon: CheckCircle2 },
  pending: { label: 'Pending', className: 'bg-sky-50 text-sky-700 ring-sky-600/20', Icon: CircleDashed },
  canceled: { label: 'Canceled', className: 'bg-slate-100 text-slate-600 ring-slate-500/20', Icon: Minus },
} as const;

function Pill({
  label,
  className,
  Icon,
}: {
  label: string;
  className: string;
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        className,
      )}
    >
      <Icon aria-hidden className='h-3.5 w-3.5' />
      {label}
    </span>
  );
}

export function PaymentBadge({ status }: { status: string }) {
  const style = PAYMENT_STYLES[status as keyof typeof PAYMENT_STYLES];
  return style ? <Pill {...style} /> : <span className='capitalize'>{status}</span>;
}

export function OrderStatusBadge({ status }: { status: string }) {
  const style = ORDER_STYLES[status as keyof typeof ORDER_STYLES];
  return style ? <Pill {...style} /> : <span className='capitalize'>{status}</span>;
}

export function CategoryBadge({ category }: { category: string }) {
  return category === 'military' ? (
    <Pill label='Military' className='bg-orange-50 text-orange-700 ring-orange-600/20' Icon={Shield} />
  ) : (
    <Pill label='Civilian' className='bg-blue-50 text-blue-700 ring-blue-600/20' Icon={User} />
  );
}

/** Waitlist entry status: has this email placed an order (paid or not)? */
export function CustomerStatusBadge({ isCustomer }: { isCustomer: boolean }) {
  return isCustomer ? (
    <Pill label='Customer' className='bg-emerald-50 text-emerald-700 ring-emerald-600/20' Icon={ShoppingBag} />
  ) : (
    <Pill label='Not yet' className='bg-slate-100 text-slate-600 ring-slate-500/20' Icon={Clock3} />
  );
}

/** Where a customer came from. */
export function SourceBadge({ fromWaitlist }: { fromWaitlist: boolean }) {
  return fromWaitlist ? (
    <Pill label='Waitlist' className='bg-indigo-50 text-indigo-700 ring-indigo-600/20' Icon={Sparkles} />
  ) : (
    <Pill label='Direct' className='bg-slate-100 text-slate-600 ring-slate-500/20' Icon={ShoppingBag} />
  );
}

const AVATAR_TONES = [
  'bg-blue-100 text-blue-700',
  'bg-orange-100 text-orange-700',
  'bg-emerald-100 text-emerald-700',
  'bg-violet-100 text-violet-700',
  'bg-pink-100 text-pink-700',
  'bg-amber-100 text-amber-800',
];

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?';
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return (
    <span
      aria-hidden
      className={cn(
        'grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold',
        AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length],
        className,
      )}
    >
      {initials}
    </span>
  );
}

/** Period-over-period change. Neutral when there is no prior baseline. */
export function Delta({ current, previous }: { current: number; previous: number }) {
  if (previous === 0) {
    return (
      <span className='inline-flex items-center gap-0.5 rounded-full bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-600'>
        {current > 0 ? 'New' : 'No change'}
      </span>
    );
  }
  const change = ((current - previous) / previous) * 100;
  const up = change > 0;
  const flat = Math.abs(change) < 0.5;
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium',
        flat ? 'bg-slate-100 text-slate-600' : up ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700',
      )}
    >
      <Icon aria-hidden className='h-3.5 w-3.5' />
      <span>
        <span className='sr-only'>{flat ? 'Unchanged' : up ? 'Up' : 'Down'} </span>
        {flat ? '0%' : `${Math.abs(change).toFixed(change > -10 && change < 10 ? 1 : 0)}%`}
      </span>
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn('block animate-pulse rounded-md bg-slate-200/70', className)} />;
}
