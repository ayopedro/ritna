import type { Metadata, Viewport } from 'next';
import { Open_Sans, Fira_Mono, Cinzel, Cormorant_Garamond } from 'next/font/google';
import './globals.css';
import Provider from './provider';
import { AUTHOR_NAME, SITE_DESCRIPTION, SITE_NAME, SITE_SHORT_NAME, SITE_TAGLINE, isIndexable, siteUrl } from './lib/site';

const openSans = Open_Sans({
  variable: '--font-open-sans',
  subsets: ['latin'],
});

// Display caps echo the lettering on the book cover; Cormorant for editorial headings.
const cinzel = Cinzel({
  variable: '--font-cinzel',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
});

const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
});

const firaMono = Fira_Mono({
  variable: '--font-fira-mono',
  subsets: ['latin'],
  weight: '400',
});

export const viewport: Viewport = {
  themeColor: '#0b1220',
  colorScheme: 'dark light',
};

// Metadata depends on the deployment (indexing is production-only), so read it per request.
export async function generateMetadata(): Promise<Metadata> {
  const indexable = isIndexable();
  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: `${SITE_NAME} by ${AUTHOR_NAME} — ${SITE_SHORT_NAME}`,
      template: `%s — ${SITE_NAME}`,
    },
    description: SITE_DESCRIPTION,
    applicationName: SITE_SHORT_NAME,
    authors: [{ name: AUTHOR_NAME }],
    creator: AUTHOR_NAME,
    publisher: AUTHOR_NAME,
    keywords: [
      'Rumbles in the New Academy',
      'RITNA',
      AUTHOR_NAME,
      'Nigerian Defence Academy',
      'NDA',
      'NDA cadet',
      'Nigerian military book',
      'Nigerian Navy',
      'Nigerian Armed Forces',
      'military memoir',
      'Nigerian books',
    ],
    category: 'books',
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_NG',
      title: `${SITE_NAME} by ${AUTHOR_NAME}`,
      description: SITE_TAGLINE,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${SITE_NAME} by ${AUTHOR_NAME}`,
      description: SITE_TAGLINE,
    },
    robots: indexable
      ? { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } }
      : { index: false, follow: false },
    icons: {
      apple: '/apple-touch-icon.png',
      icon: [
        { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      ],
      shortcut: '/favicon.ico',
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en-NG'>
      <body className={`${openSans.variable} ${firaMono.variable} ${cinzel.variable} ${cormorant.variable} antialiased`}>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
