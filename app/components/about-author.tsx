import Image from 'next/image';
import { Anchor, BookMarked, GraduationCap, TrendingUp } from 'lucide-react';

/** Every fact here comes from the author's own bio; keep it that way. */
export function AboutAuthor({ copiesSold }: { copiesSold: number | null }) {
  const facts = [
    { Icon: BookMarked, label: 'Debut work' },
    { Icon: Anchor, label: 'Serving Nigerian Navy officer' },
    { Icon: GraduationCap, label: 'Trained at the NDA' },
    ...(copiesSold ? [{ Icon: TrendingUp, label: `${copiesSold.toLocaleString()}+ copies sold` }] : []),
  ];
  return (
    <section id='author' className='scroll-mt-16 overflow-hidden bg-paper py-20 sm:py-28'>
      <div className='mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20'>
        <div className='relative mx-auto w-full max-w-md'>
          <div aria-hidden className='absolute -inset-3 -rotate-3 rounded-[2rem] bg-brass/20' />
          <Image
            src='/assets/Lt-kupid-pic.png'
            alt='Olufemi Akinwunmi, author of Rumbles in the New Academy'
            width={600}
            height={720}
            sizes='(max-width: 1024px) 90vw, 40vw'
            className='relative aspect-[5/6] h-auto w-full rounded-[1.75rem] object-cover shadow-2xl shadow-ink/20'
          />
        </div>

        <div>
          <p className='text-xs font-semibold tracking-[0.3em] text-brass-deep uppercase'>About the author</p>
          <h2 className='mt-4 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl'>Olufemi Akinwunmi</h2>
          <div className='mt-8 space-y-5 text-[15px] leading-[1.85] text-slate-700'>
            <p>
              Olufemi Akinwunmi is a serving officer of the Nigerian Navy and a creative whose works sit at the
              intersection of shared experience and reflective storytelling.
            </p>
            <p>
              A native of Oyo State raised in Mushin, Lagos, he was formed at the Nigerian Navy Secondary School,
              Abeokuta, and then proceeded to the prestigious Nigerian Defence Academy (NDA), following a brief
              academic stint at Obafemi Awolowo University.
            </p>
            <p>
              His writing draws on the accounts of notable NDA alumni and of cadets who have trained since the
              Academy moved to its permanent site in 2007, capturing the defining moments that shape an officer of the
              Nigerian Armed Forces. <em>Rumbles in the New Academy</em>, his debut work, was developed through
              extensive research and a collaborative effort with the RITNA team: Ugochukwu Ernest Nwama, Ahmad Nazifi
              Muktar and Ayomide Adedokun.
            </p>
            <p>
              Blending fact with fiction, the book preserves the culture, evolution and enduring spirit of the NDA,
              offering military and civilian readers a rare, unfiltered look inside West Africa&apos;s premier military
              training institution.
            </p>
          </div>

          <ul className='mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4'>
            {facts.map(({ Icon, label }) => (
              <li
                key={label}
                className='flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white/70 p-4 text-sm font-semibold leading-snug text-ink shadow-sm'
              >
                <Icon aria-hidden className='h-5 w-5 text-brass-deep' />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
