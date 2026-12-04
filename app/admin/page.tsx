'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Images,
  MessageSquareHeart,
  MessageSquareQuote,
  Package,
  RefreshCw,
  ShoppingBag,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react';
import { AdminBooks } from '@/app/components/admin/books';
import { AdminTables } from '@/app/components/admin/tables';
import { AdminFeedback } from '@/app/components/admin/feedback';
import { AdminGallery } from '@/app/components/admin/gallery';
import { StatCard } from '@/app/components/admin/stat-card';
import { TrendChart } from '@/app/components/admin/trend-chart';
import { AudienceBreakdown, PaymentBreakdown, RecentOrders, TopBooks } from '@/app/components/admin/insights';
import { compactNaira, naira } from '@/app/components/admin/ui';
import { useGetAdminStats } from '@/app/services/queries/admin';
import type { AdminRangeDays, AdminStats } from '@/app/lib/types';
import { cn } from '@/app/lib/utils';

const NAV = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'books', label: 'Books', Icon: BookOpen },
  { id: 'feedback', label: 'Feedback', Icon: MessageSquareHeart },
  { id: 'gallery', label: 'Gallery', Icon: Images },
  { id: 'orders', label: 'Orders', Icon: ShoppingBag },
  { id: 'customers', label: 'Customers', Icon: UserRound },
  { id: 'waitlist', label: 'Waitlist', Icon: ListChecks },
] as const;

const RANGES: AdminRangeDays[] = [7, 30, 90];

function useActiveSection(ready: boolean) {
  const [active, setActive] = useState<string>('overview');
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-20% 0px -65% 0px' },
    );
    for (const { id } of NAV) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [ready]);
  return active;
}

export default function AdminPage() {
  const [days, setDays] = useState<AdminRangeDays>(30);
  const { data, isLoading, isError, isFetching, isPlaceholderData, refetch, dataUpdatedAt } = useGetAdminStats<AdminStats>(days);
  const active = useActiveSection(Boolean(data));

  const [logoutError, setLogoutError] = useState('');
  async function logout() {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error();
      window.location.assign('/admin/login');
    } catch {
      setLogoutError('Unable to sign out. Please try again.');
    }
  }

  const range = data?.range;
  const timeline = data?.timeline;
  const paidOrders = data?.orderCount ?? 0;
  const averageOrder = paidOrders && data?.revenue !== undefined ? data.revenue / paidOrders : undefined;
  const stale = isFetching && isPlaceholderData;
  const today = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  return (
    <div className='min-h-screen bg-[#f6f7fb] text-slate-900'>
      {/* Sidebar */}
      <aside className='fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200/80 bg-white lg:flex'>
        <div className='flex h-16 items-center gap-3 px-6'>
          <span className='grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-md shadow-blue-600/30'>
            R
          </span>
          <div>
            <p className='text-sm font-semibold tracking-wide'>RITNA</p>
            <p className='text-xs text-slate-500'>Admin console</p>
          </div>
        </div>
        <nav aria-label='Dashboard sections' className='mt-4 flex-1 space-y-1 px-3'>
          <p className='px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400'>Manage</p>
          {NAV.map(({ id, label, Icon }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? 'location' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                active === id ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )}
            >
              <Icon aria-hidden className='h-4.5 w-4.5' />
              {label}
            </a>
          ))}
        </nav>
        <div className='m-3 rounded-2xl bg-linear-to-br from-slate-900 to-slate-800 p-4 text-white'>
          <p className='text-xs text-slate-300'>All-time revenue</p>
          <p className='mt-1 text-xl font-semibold tracking-tight'>{data?.revenue !== undefined ? naira(data.revenue) : '—'}</p>
          <Link href='/' className='mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-blue-300 hover:text-blue-200'>
            Open storefront <ExternalLink aria-hidden className='h-3.5 w-3.5' />
          </Link>
        </div>
      </aside>

      <div className='lg:pl-64'>
        {/* Top bar */}
        <header className='sticky top-0 z-20 border-b border-slate-200/70 bg-white'>
          <div className='mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8'>
            <div className='flex items-center gap-2 lg:hidden'>
              <span className='grid h-8 w-8 place-items-center rounded-lg bg-linear-to-br from-blue-600 to-indigo-600 text-xs font-bold text-white'>R</span>
              <span className='text-sm font-semibold tracking-wide'>RITNA</span>
            </div>
            <p className='hidden text-sm text-slate-500 lg:block'>{today}</p>
            <div className='flex items-center gap-2'>
              <Link
                href='/'
                className='inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:bg-slate-50'
              >
                <ExternalLink aria-hidden className='h-4 w-4' />
                <span className='hidden sm:inline'>View site</span>
              </Link>
              <button
                type='button'
                onClick={() => void logout()}
                className='inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800'
              >
                <LogOut aria-hidden className='h-4 w-4' />
                Sign out
              </button>
            </div>
          </div>
          <nav aria-label='Dashboard sections (compact)' className='flex gap-1 overflow-x-auto px-4 pb-2 sm:px-6 lg:hidden'>
            {NAV.map(({ id, label, Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? 'location' : undefined}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium',
                  active === id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600',
                )}
              >
                <Icon aria-hidden className='h-3.5 w-3.5' />
                {label}
              </a>
            ))}
          </nav>
        </header>

        <main className='mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8'>
          {/* Page heading + filters */}
          <div id='overview' className='scroll-mt-32 flex flex-wrap items-end justify-between gap-4'>
            <div>
              <p className='text-xs font-semibold uppercase tracking-widest text-blue-600'>RITNA</p>
              <h1 className='mt-1 text-2xl font-semibold tracking-tight sm:text-3xl'>Admin dashboard</h1>
              <p className='mt-1 text-sm text-slate-500'>Sales, readers and catalogue at a glance.</p>
            </div>
            <div className='flex items-center gap-2'>
              <div role='group' aria-label='Date range' className='inline-flex rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-xs'>
                {RANGES.map((value) => (
                  <button
                    key={value}
                    type='button'
                    aria-pressed={days === value}
                    onClick={() => setDays(value)}
                    className={cn(
                      'rounded-lg px-3 py-1.5 font-medium transition-colors',
                      days === value ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100',
                    )}
                  >
                    {value}d
                  </button>
                ))}
              </div>
              <button
                type='button'
                onClick={() => void refetch()}
                aria-label='Refresh dashboard'
                title={dataUpdatedAt ? `Updated ${new Date(dataUpdatedAt).toLocaleTimeString()}` : 'Refresh'}
                className='grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs transition-colors hover:bg-slate-50'
              >
                <RefreshCw aria-hidden className={cn('h-4 w-4', isFetching && 'animate-spin')} />
              </button>
            </div>
          </div>

          {logoutError && (
            <p role='alert' className='rounded-xl bg-red-50 p-4 text-sm text-red-700'>
              {logoutError}
            </p>
          )}
          {isLoading && <p role='status' className='sr-only'>Loading dashboard...</p>}
          {isError && (
            <div role='alert' className='flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700'>
              Unable to load the dashboard.
              <button type='button' onClick={() => void refetch()} className='rounded-lg bg-white px-3 py-1.5 font-medium shadow-xs'>
                Retry
              </button>
            </div>
          )}

          {/* KPIs */}
          <section aria-label='Overview' className={cn('grid grid-cols-1 gap-3 transition-opacity min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4', stale && 'opacity-60')}>
            <StatCard
              label='Revenue'
              loading={isLoading}
              value={data?.revenue !== undefined ? compactNaira(data.revenue) : '—'}
              icon={<Wallet aria-hidden className='h-4.5 w-4.5' />}
              accent={{ chip: 'bg-blue-50 text-blue-600', hex: '#257de0' }}
              current={range?.current.revenue}
              previous={range?.previous.revenue}
              hint={range && <span>vs prior {days}d</span>}
              trend={timeline?.map((point) => point.revenue)}
            />
            <StatCard
              label='Paid orders'
              loading={isLoading}
              value={data?.orderCount?.toLocaleString()}
              icon={<Package aria-hidden className='h-4.5 w-4.5' />}
              accent={{ chip: 'bg-emerald-50 text-emerald-600', hex: '#0aac23' }}
              current={range?.current.orders}
              previous={range?.previous.orders}
              hint={averageOrder !== undefined ? <span>avg {naira(averageOrder)}</span> : null}
              trend={timeline?.map((point) => point.orders)}
            />
            <StatCard
              label='Waitlist'
              loading={isLoading}
              value={data?.waitlistCount?.toLocaleString()}
              icon={<Users aria-hidden className='h-4.5 w-4.5' />}
              accent={{ chip: 'bg-orange-50 text-orange-600', hex: '#f47230' }}
              current={range?.current.signups}
              previous={range?.previous.signups}
              hint={range && <span>+{range.current.signups.toLocaleString()} this period</span>}
              trend={timeline?.map((point) => point.signups)}
            />
            <StatCard
              label='Reviews'
              loading={isLoading}
              value={data?.reviewCount?.toLocaleString()}
              icon={<MessageSquareQuote aria-hidden className='h-4.5 w-4.5' />}
              accent={{ chip: 'bg-violet-50 text-violet-600', hex: '#6a4ce2' }}
              hint={data?.copiesSold !== undefined ? <span>{data.copiesSold.toLocaleString()} {data.copiesSold === 1 ? 'copy' : 'copies'} sold</span> : null}
            />
          </section>

          {/* Charts */}
          <div className='grid gap-4 xl:grid-cols-3'>
            <div className='min-w-0 xl:col-span-2'>
              <TrendChart timeline={timeline} loading={isLoading} dimmed={stale} />
            </div>
            <PaymentBreakdown stats={data} loading={isLoading} />
          </div>

          <div className='grid gap-4 lg:grid-cols-2 xl:grid-cols-3'>
            <RecentOrders stats={data} loading={isLoading} />
            <TopBooks stats={data} />
            <div className='lg:col-span-2 xl:col-span-1'>
              <AudienceBreakdown stats={data} />
            </div>
          </div>

          <AdminBooks />

          <AdminFeedback />

          <AdminGallery />

          {data && <AdminTables />}

          <footer className='pb-4 pt-2 text-center text-xs text-slate-400'>RITNA admin · Daily figures use Lagos time (WAT)</footer>
        </main>
      </div>
    </div>
  );
}
