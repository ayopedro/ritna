import Link from 'next/link';

export function Footer() {
  return (
    <footer className='border-t border-white/10 bg-[#070c17] py-12 text-sm text-white/55'>
      <div className='mx-auto flex max-w-7xl flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-center md:justify-between'>
        <div>
          <p className='font-display text-base font-semibold tracking-[0.18em] text-white'>RITNA</p>
          <p className='mt-1 font-serif text-base italic text-white/60'>Rumbles in the New Academy</p>
        </div>
        <nav aria-label='Footer' className='flex flex-wrap gap-x-7 gap-y-3'>
          <Link href='/preorder' className='hover:text-white'>Grab your copy</Link>
          <Link href='/#story' className='hover:text-white'>The story</Link>
          <Link href='/#author' className='hover:text-white'>Author</Link>
          <Link href='/gallery' className='hover:text-white'>Gallery</Link>
          <Link href='/feedback' className='hover:text-white'>Leave feedback</Link>
        </nav>
        <p>© {new Date().getFullYear()} Olufemi Akinwunmi. All rights reserved.</p>
      </div>
    </footer>
  );
}
