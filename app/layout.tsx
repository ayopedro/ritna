import type { Metadata } from 'next';
import { Open_Sans, Fira_Mono, Cinzel, Cormorant_Garamond } from 'next/font/google';
import './globals.css';
import Provider from './provider';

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

export const metadata: Metadata = {
  title: 'Rumbles in the New Academy — RITNA',
  description: 'Rumbles In The New Academy.',
  icons: {
    apple: '/apple-touch-icon.png',
    icon: '/favicon-32x32.png',
    shortcut: '/favicon-16x16.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body className={`${openSans.variable} ${firaMono.variable} ${cinzel.variable} ${cormorant.variable} antialiased`}>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
