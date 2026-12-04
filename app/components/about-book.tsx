'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import data from '@/lib/data.json';

export function AboutBook() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id='story' className='relative scroll-mt-16 overflow-hidden bg-ink py-20 text-white sm:py-28'>
      <div aria-hidden className='absolute top-1/3 -left-40 h-96 w-96 rounded-full bg-brass/10 blur-[120px]' />
      <div className='relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20'>
        <div className='lg:sticky lg:top-28 lg:self-start'>
          <p className='text-xs font-semibold tracking-[0.3em] text-brass uppercase'>A glimpse inside</p>
          <h2 className='mt-4 font-serif text-5xl font-semibold leading-[1.05] sm:text-6xl'>The story within</h2>
          <p className='mt-5 max-w-md text-white/65'>
            From the march to the permanent site to the first term&apos;s drills, boxing and restrictions: a taste of
            what&apos;s inside.
          </p>
          <div className='mt-10 hidden overflow-hidden rounded-3xl ring-1 ring-white/10 lg:block'>
            <Image
              src='/assets/ritna3.jpg'
              alt='The book lying open at its title page'
              width={900}
              height={1100}
              sizes='35vw'
              className='aspect-[4/5] h-auto w-full object-cover opacity-90'
            />
          </div>
        </div>

        <ol className='space-y-3'>
          {data.chapters.map((chapter, index) => {
            const isOpen = openIndex === index;
            const [label, ...rest] = chapter.title.split(':');
            const name = rest.join(':').trim() || label;
            return (
              <li
                key={chapter.title}
                className={`overflow-hidden rounded-2xl border transition-colors ${
                  isOpen ? 'border-brass/40 bg-white/[0.06]' : 'border-white/10 bg-white/[0.03] hover:border-white/20'
                }`}
              >
                <h3>
                  <button
                    type='button'
                    aria-expanded={isOpen}
                    aria-controls={`chapter-${index}`}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className='flex w-full items-center gap-5 px-5 py-5 text-left sm:px-7'
                  >
                    <span className='font-display text-sm font-semibold tracking-[0.2em] text-brass'>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className='flex-1'>
                      <span className='block text-[11px] font-semibold tracking-[0.22em] text-white/45 uppercase'>
                        {label.trim()}
                      </span>
                      <span className='mt-0.5 block font-serif text-2xl font-semibold text-white'>{name}</span>
                    </span>
                    <Plus
                      aria-hidden
                      className={`h-5 w-5 shrink-0 text-white/60 transition-transform duration-300 ${isOpen ? 'rotate-45 text-brass' : ''}`}
                    />
                  </button>
                </h3>
                <div
                  id={`chapter-${index}`}
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                >
                  <div className='overflow-hidden'>
                    <ul className='flex flex-wrap gap-2 px-5 pb-6 sm:px-7 sm:pl-[4.6rem]'>
                      {chapter.items.map((item) => (
                        <li key={item} className='rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-serif text-[15px] text-white/80 italic'>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
