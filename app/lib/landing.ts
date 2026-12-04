import { asc, eq } from 'drizzle-orm';
import { db } from '@/app/lib/db';
import { books, reviews } from '@/app/lib/db/schema';
import { getCopiesSoldMilestone } from '@/app/lib/feedback/copies-sold';
import { listApprovedFeedback } from '@/app/lib/feedback/service';

async function safely<T>(load: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await load();
  } catch {
    return fallback;
  }
}

/** Everything the landing page renders from the database, each part fail-safe. */
export async function getLandingData() {
  const [copiesSold, editions, buyerFeedback, earlyReviews] = await Promise.all([
    getCopiesSoldMilestone(),
    safely(
      () =>
        db
          .select({ id: books.id, title: books.title, type: books.type, price: books.price, image: books.image })
          .from(books)
          .where(eq(books.available, true))
          .orderBy(asc(books.price)),
      [],
    ),
    listApprovedFeedback(6),
    safely(() => db.select().from(reviews).orderBy(asc(reviews.displayOrder)), []),
  ]);
  return {
    copiesSold,
    editions,
    fromPrice: editions.length ? editions[0].price : null,
    buyerFeedback,
    earlyReviews,
  };
}

export type LandingData = Awaited<ReturnType<typeof getLandingData>>;
