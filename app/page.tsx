import type { Metadata } from 'next';
import { Hero } from '@/app/components/hero';
import { AboutAuthor } from '@/app/components/about-author';
import { AboutBook } from '@/app/components/about-book';
import { Reviews } from '@/app/components/reviews';
import { Footer } from '@/app/components/footer';
import { SiteHeader } from '@/app/components/landing/site-header';
import { ClosingCta } from '@/app/components/landing/closing-cta';
import { getLandingData } from '@/app/lib/landing';
import { GalleryStrip } from '@/app/components/landing/gallery-strip';
import { StructuredData } from '@/app/components/landing/structured-data';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { alternates: { canonical: '/' }, openGraph: { url: '/' } };

export default async function Home() {
  const data = await getLandingData();
  return (
    <>
      <StructuredData editions={data.editions} rating={data.rating} />
      <SiteHeader />
      <main className='flex min-h-screen flex-col bg-ink'>
        <Hero copiesSold={data.copiesSold} editions={data.editions} fromPrice={data.fromPrice} />
        <AboutBook />
        <AboutAuthor copiesSold={data.copiesSold} />
        <ClosingCta editions={data.editions} copiesSold={data.copiesSold} />
        <Reviews buyerFeedback={data.buyerFeedback} earlyReviews={data.earlyReviews} />
        <GalleryStrip images={data.galleryPreview} />
      </main>
      <Footer />
    </>
  );
}
