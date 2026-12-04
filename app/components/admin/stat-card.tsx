import type { ReactNode } from 'react';
import { Card, Delta, Skeleton } from './ui';

function Sparkline({ values, color }: { values: number[]; color: string }) {
  if (values.length < 2) return null;
  const width = 120;
  const height = 36;
  const max = Math.max(...values, 1);
  const step = width / (values.length - 1);
  const points = values.map((value, index) => [index * step, height - 2 - (value / max) * (height - 6)] as const);
  const line = points.map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const [lastX, lastY] = points[points.length - 1];
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className='h-9 w-28 overflow-visible' aria-hidden preserveAspectRatio='none'>
      <path d={`${line} L${width},${height} L0,${height} Z`} fill={color} opacity={0.12} />
      <path d={line} fill='none' stroke={color} strokeWidth={2} strokeLinejoin='round' strokeLinecap='round' vectorEffect='non-scaling-stroke' />
      <circle cx={lastX} cy={lastY} r={3} fill={color} stroke='#fff' strokeWidth={2} />
    </svg>
  );
}

export function StatCard({
  label,
  value,
  icon,
  accent,
  hint,
  current,
  previous,
  trend,
  loading,
}: {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  /** Tailwind classes for the icon chip, plus the sparkline hex. */
  accent: { chip: string; hex: string };
  hint?: ReactNode;
  current?: number;
  previous?: number;
  trend?: number[];
  loading?: boolean;
}) {
  return (
    <Card className='group relative overflow-hidden p-4 transition-shadow hover:shadow-[0_1px_2px_rgba(15,23,42,0.04),0_16px_32px_-16px_rgba(15,23,42,0.18)] sm:p-5'>
      <div className='flex items-start justify-between gap-3'>
        <p className='text-sm font-medium text-slate-500'>{label}</p>
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${accent.chip}`}>{icon}</span>
      </div>
      <div className='mt-3 flex items-end justify-between gap-2'>
        <div className='min-w-0'>
          {loading ? (
            <Skeleton className='h-8 w-24' />
          ) : (
            <p className='truncate text-2xl font-semibold tracking-tight text-slate-900 sm:text-[1.75rem]'>{value}</p>
          )}
          <div className='mt-1.5 flex min-h-5 flex-wrap items-center gap-1.5 text-xs text-slate-500'>
            {current !== undefined && previous !== undefined && <Delta current={current} previous={previous} />}
            {hint}
          </div>
        </div>
        {trend && (
          <div className='hidden shrink-0 sm:block'>
            <Sparkline values={trend} color={accent.hex} />
          </div>
        )}
      </div>
    </Card>
  );
}
