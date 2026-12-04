import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { AUTHOR_NAME, SITE_TAGLINE } from '@/app/lib/site';

export const alt = `Rumbles in the New Academy by ${AUTHOR_NAME}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** The link preview for WhatsApp, X, LinkedIn and friends: ink, brass and the book. */
export default async function OpengraphImage() {
  const book = await readFile(join(process.cwd(), 'public/assets/book-blue.png'));
  const bookSrc = `data:image/png;base64,${book.toString('base64')}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          background: 'radial-gradient(circle at 85% 10%, rgba(214,163,79,0.35), transparent 55%), #0b1220',
          color: 'white',
          padding: '0 64px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', width: 620 }}>
          <div style={{ fontSize: 22, letterSpacing: 8, color: '#d6a34f', textTransform: 'uppercase' }}>Out now</div>
          <div style={{ fontSize: 34, letterSpacing: 10, marginTop: 28, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase' }}>
            Rumbles in the
          </div>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1, marginTop: 8, color: '#f0cf8a' }}>New Academy</div>
          <div style={{ fontSize: 30, lineHeight: 1.35, marginTop: 30, color: 'rgba(255,255,255,0.85)' }}>{SITE_TAGLINE}</div>
          <div style={{ fontSize: 24, marginTop: 36, color: 'rgba(255,255,255,0.6)', letterSpacing: 4, textTransform: 'uppercase' }}>
            {AUTHOR_NAME}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
        <img src={bookSrc} width={520} height={390} alt='' style={{ marginLeft: 'auto' }} />
      </div>
    ),
    size,
  );
}
