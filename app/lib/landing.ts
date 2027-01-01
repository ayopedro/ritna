import { asc, eq } from 'drizzle-orm';
import { db } from '@/app/lib/db';
import { logError } from '@/app/lib/logger';
import { books, reviews } from '@/app/lib/db/schema';
import { getCopiesSoldMilestone } from '@/app/lib/feedback/copies-sold';
import { approvedRatingSummary, listApprovedFeedback } from '@/app/lib/feedback/service';
import { listGallery } from '@/app/lib/gallery/service';

async function safely<T>(event: string, load: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await load();
  } catch (error) {
    logError(event, error);
    return fallback;
  }
}

/** Everything the landing page renders from the database, each part fail-safe. */
export async function getLandingData() {
  const [copiesSold, editions, buyerFeedback, earlyReviews, galleryPreview, rating] = await Promise.all([
    getCopiesSoldMilestone(),
    safely(
      'landing.editions_failed',
      () =>
        db
          .select({ id: books.id, title: books.title, type: books.type, price: books.price, image: books.image })
          .from(books)
          .where(eq(books.available, true))
          .orderBy(asc(books.price)),
      [],
    ),
    listApprovedFeedback(6),
    safely('landing.early_reviews_failed', () => db.select().from(reviews).orderBy(asc(reviews.displayOrder)), []),
    safely('landing.gallery_failed', () => listGallery(6), []),
    approvedRatingSummary(),
  ]);
  return {
    copiesSold,
    editions,
    fromPrice: editions.length ? editions[0].price : null,
    buyerFeedback,
    earlyReviews,
    galleryPreview,
    rating,
  };
}

export type LandingData = Awaited<ReturnType<typeof getLandingData>>;
