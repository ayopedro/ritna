'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { href: '/#story', label: 'The story' },
  { href: '/#author', label: 'Author' },
  { href: '/#reviews', label: 'Reviews' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/feedback', label: 'Leave feedback' },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className='fixed inset-x-0 top-0 z-40'>
      {/*
        A solid layer that fades in, with no backdrop-filter: Safari/WebKit
        renders a blurred translucent bar as see-through, so content showed
        through the header on iPhones.
      */}
      <div
        aria-hidden
        className={`absolute inset-0 -z-10 border-b border-white/10 bg-ink shadow-lg shadow-black/20 transition-opacity duration-300 ${
          scrolled || open ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div className='mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8'>
        <Link href='/' className='font-display text-lg font-semibold tracking-[0.18em] text-white' onClick={() => setOpen(false)}>
          RITNA
        </Link>
        <nav aria-label='Main' className='hidden items-center gap-8 md:flex'>
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className='text-sm text-white/70 transition-colors hover:text-white'>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className='flex items-center gap-2'>
          <Link
            href='/preorder'
            className='rounded-full bg-brass px-4 py-2 text-sm font-semibold text-ink shadow-lg shadow-brass/20 transition-colors hover:bg-[#e2b465]'
          >
            Grab your copy
          </Link>
          <button
            type='button'
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls='mobile-menu'
            onClick={() => setOpen((value) => !value)}
            className='grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10 md:hidden'
          >
            {open ? <X aria-hidden className='h-5 w-5' /> : <Menu aria-hidden className='h-5 w-5' />}
          </button>
        </div>
      </div>
      {open && (
        <nav id='mobile-menu' aria-label='Main (mobile)' className='border-t border-white/10 px-5 pb-5 md:hidden'>
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className='block border-b border-white/5 py-3 font-serif text-xl text-white/90'
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
