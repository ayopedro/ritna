'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import type { AdminTimelinePoint } from '@/app/lib/types';
import { cn } from '@/app/lib/utils';
import { Card, CardHeader, compactNaira, compactNumber, formatDay, naira } from './ui';

type Metric = 'revenue' | 'orders' | 'signups';

const METRICS: Record<Metric, { label: string; color: string; format: (value: number) => string; axis: (value: number) => string }> = {
  revenue: { label: 'Revenue', color: '#257de0', format: naira, axis: compactNaira },
  orders: { label: 'Paid orders', color: '#257de0', format: (value) => value.toLocaleString(), axis: compactNumber },
  signups: { label: 'Waitlist signups', color: '#257de0', format: (value) => value.toLocaleString(), axis: compactNumber },
};

const HEIGHT = 260;
const PAD = { top: 16, right: 12, bottom: 28, left: 56 };

function niceTicks(max: number, count = 4) {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * magnitude).find((candidate) => candidate >= raw) ?? raw;
  const ticks = [];
  for (let value = 0; value <= max + step * 0.001; value += step) ticks.push(value);
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

export function TrendChart({ timeline, loading, dimmed }: { timeline?: AdminTimelinePoint[]; loading?: boolean; dimmed?: boolean }) {
  const [metric, setMetric] = useState<Metric>('revenue');
  const [active, setActive] = useState<number | null>(null);
  const [width, setWidth] = useState(640);
  const frame = useRef<HTMLDivElement>(null);
  const gradientId = useId();
  const config = METRICS[metric];
  const points = useMemo(() => timeline ?? [], [timeline]);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(260, entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const values = points.map((point) => point[metric]);
  const total = values.reduce((sum, value) => sum + value, 0);
  const ticks = niceTicks(Math.max(...values, 0));
  const yMax = ticks[ticks.length - 1] || 1;
  const innerWidth = width - PAD.left - PAD.right;
  const innerHeight = HEIGHT - PAD.top - PAD.bottom;
  const x = (index: number) => PAD.left + (points.length > 1 ? (index / (points.length - 1)) * innerWidth : innerWidth / 2);
  const y = (value: number) => PAD.top + innerHeight - (value / yMax) * innerHeight;
  const line = values.map((value, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)},${y(value).toFixed(1)}`).join(' ');
  const area = values.length ? `${line} L${x(values.length - 1)},${y(0)} L${x(0)},${y(0)} Z` : '';
  const labelEvery = Math.max(1, Math.ceil(points.length / Math.max(2, Math.floor(innerWidth / 72))));
  const peak = values.length ? values.indexOf(Math.max(...values)) : -1;

  function pick(clientX: number) {
    const rect = frame.current?.getBoundingClientRect();
    if (!rect || !points.length) return;
    const ratio = (clientX - rect.left - PAD.left) / innerWidth;
    setActive(Math.min(points.length - 1, Math.max(0, Math.round(ratio * (points.length - 1)))));
  }

  const activePoint = active !== null ? points[active] : null;
  const tooltipLeft = active !== null ? Math.min(Math.max(x(active), 80), width - 80) : 0;

  return (
    <Card aria-label='Performance trend' className={cn('p-4 transition-opacity sm:p-6', dimmed && 'opacity-60')}>
      <CardHeader
        icon={<TrendingUp aria-hidden className='h-4.5 w-4.5' />}
        title={config.label}
        description={
          points.length
            ? `${config.format(total)} over the last ${points.length} days`
            : 'Daily performance for the selected range'
        }
        action={
          <div role='group' aria-label='Chart metric' className='inline-flex rounded-xl bg-slate-100 p-1 text-sm'>
            {(Object.keys(METRICS) as Metric[]).map((key) => (
              <button
                key={key}
                type='button'
                aria-pressed={metric === key}
                onClick={() => setMetric(key)}
                className={cn(
                  'rounded-lg px-3 py-1.5 font-medium transition-colors',
                  metric === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800',
                )}
              >
                {key === 'signups' ? 'Signups' : METRICS[key].label.replace('Paid orders', 'Orders')}
              </button>
            ))}
          </div>
        }
      />

      <div
        ref={frame}
        className='relative mt-4 select-none'
        onPointerMove={(event) => pick(event.clientX)}
        onPointerLeave={() => setActive(null)}
      >
        {loading && !points.length ? (
          <div className='h-[260px] animate-pulse rounded-xl bg-slate-100' />
        ) : !points.length ? (
          <div className='grid h-[260px] place-items-center rounded-xl border border-dashed border-slate-200 text-sm text-slate-500'>
            No trend data for this range yet.
          </div>
        ) : (
          <svg
            width={width}
            height={HEIGHT}
            viewBox={`0 0 ${width} ${HEIGHT}`}
            role='img'
            tabIndex={0}
            aria-label={`${config.label} per day. Use arrow keys to inspect each day.`}
            className='block max-w-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600'
            onFocus={() => setActive((current) => current ?? points.length - 1)}
            onBlur={() => setActive(null)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft') setActive((current) => Math.max(0, (current ?? points.length) - 1));
              else if (event.key === 'ArrowRight') setActive((current) => Math.min(points.length - 1, (current ?? -1) + 1));
              else if (event.key === 'Home') setActive(0);
              else if (event.key === 'End') setActive(points.length - 1);
              else return;
              event.preventDefault();
            }}
          >
            <defs>
              <linearGradient id={gradientId} x1='0' x2='0' y1='0' y2='1'>
                <stop offset='0%' stopColor={config.color} stopOpacity={0.22} />
                <stop offset='100%' stopColor={config.color} stopOpacity={0} />
              </linearGradient>
            </defs>
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke={tick === 0 ? '#c2c2c2' : '#e7e7e7'} strokeWidth={1} />
                <text x={PAD.left - 10} y={y(tick)} dy='0.32em' textAnchor='end' className='fill-slate-500 text-[11px] tabular-nums'>
                  {config.axis(tick)}
                </text>
              </g>
            ))}
            {points.map((point, index) =>
              index % labelEvery === 0 || index === points.length - 1 ? (
                index !== points.length - 1 && points.length - 1 - index < labelEvery / 2 ? null : (
                  <text key={point.date} x={x(index)} y={HEIGHT - 8} textAnchor={index === 0 ? 'start' : index === points.length - 1 ? 'end' : 'middle'} className='fill-slate-500 text-[11px]'>
                    {formatDay(point.date)}
                  </text>
                )
              ) : null,
            )}
            <path d={area} fill={`url(#${gradientId})`} />
            <path d={line} fill='none' stroke={config.color} strokeWidth={2} strokeLinejoin='round' strokeLinecap='round' />
            {peak >= 0 && values[peak] > 0 && active === null && (
              <g>
                <circle cx={x(peak)} cy={y(values[peak])} r={4} fill={config.color} stroke='#fff' strokeWidth={2} />
                <text
                  x={Math.min(Math.max(x(peak), PAD.left + 30), width - PAD.right - 30)}
                  y={y(values[peak]) - 10}
                  textAnchor='middle'
                  className='fill-slate-700 text-[11px] font-semibold'
                >
                  Peak {config.axis(values[peak])}
                </text>
              </g>
            )}
            {active !== null && (
              <g>
                <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} stroke='#94a3b8' strokeWidth={1} strokeDasharray='3 3' />
                <circle cx={x(active)} cy={y(values[active])} r={5} fill={config.color} stroke='#fff' strokeWidth={2} />
              </g>
            )}
          </svg>
        )}
        {points.length > 0 && total === 0 && (
          <div className='pointer-events-none absolute inset-x-0 top-1/3 flex justify-center'>
            <p className='rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 shadow-sm'>
              No {config.label.toLowerCase()} in this range yet
            </p>
          </div>
        )}
        {activePoint && (
          <div
            aria-live='polite'
            className='pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur'
            style={{ left: tooltipLeft }}
          >
            <p className='text-slate-500'>{formatDay(activePoint.date, { weekday: 'short', day: 'numeric', month: 'short' })}</p>
            <p className='mt-0.5 flex items-center gap-2 text-sm font-semibold text-slate-900'>
              <span aria-hidden className='h-0.5 w-3 rounded-full' style={{ background: config.color }} />
              {config.format(activePoint[metric])}
            </p>
            <p className='mt-1 text-slate-500'>
              {activePoint.orders} paid {activePoint.orders === 1 ? 'order' : 'orders'} · {activePoint.signups}{' '}
              {activePoint.signups === 1 ? 'signup' : 'signups'}
            </p>
          </div>
        )}
      </div>

      {points.length > 0 && (
        <details className='mt-3 text-sm'>
          <summary className='cursor-pointer text-slate-500 hover:text-slate-800'>View data as table</summary>
          <div className='mt-2 max-h-64 overflow-auto rounded-lg border border-slate-100'>
            <table aria-label='Daily trend' className='w-full text-left text-sm'>
              <thead className='sticky top-0 bg-slate-50 text-xs text-slate-500'>
                <tr>
                  <th scope='col' className='px-3 py-2 font-medium'>Day</th>
                  <th scope='col' className='px-3 py-2 text-right font-medium'>Revenue</th>
                  <th scope='col' className='px-3 py-2 text-right font-medium'>Paid</th>
                  <th scope='col' className='px-3 py-2 text-right font-medium'>Signups</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100 tabular-nums'>
                {[...points].reverse().map((point) => (
                  <tr key={point.date}>
                    <td className='px-3 py-1.5'>{formatDay(point.date, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td className='px-3 py-1.5 text-right'>{naira(point.revenue)}</td>
                    <td className='px-3 py-1.5 text-right'>{point.orders}</td>
                    <td className='px-3 py-1.5 text-right'>{point.signups}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </Card>
  );
}
