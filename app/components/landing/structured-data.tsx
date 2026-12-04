import type { LandingData } from '@/app/lib/landing';
import { AUTHOR_NAME, SITE_DESCRIPTION, SITE_NAME, siteUrl } from '@/app/lib/site';

const FORMATS: Record<string, string> = {
  hardcover: 'https://schema.org/Hardcover',
  softcover: 'https://schema.org/Paperback',
};

/**
 * schema.org data for search engines: the book, its author, its editions with
 * prices, and, once readers have left approved feedback, its rating.
 */
export function StructuredData({ editions, rating }: { editions: LandingData['editions']; rating: { count: number; average: number } | null }) {
  const base = siteUrl();
  const author = { '@type': 'Person', '@id': `${base}/#author`, name: AUTHOR_NAME, url: `${base}/#author` };
  const book = {
    '@type': 'Book',
    '@id': `${base}/#book`,
    name: SITE_NAME,
    alternateName: 'RITNA',
    description: SITE_DESCRIPTION,
    url: `${base}/`,
    image: `${base}/assets/book-blue.png`,
    inLanguage: 'en',
    genre: ['Military', 'Memoir', 'Historical fiction'],
    about: { '@type': 'EducationalOrganization', name: 'Nigerian Defence Academy' },
    author,
    workExample: editions.map((edition) => ({
      '@type': 'Book',
      name: edition.title,
      bookFormat: FORMATS[edition.type],
      author,
      offers: {
        '@type': 'Offer',
        price: edition.price,
        priceCurrency: 'NGN',
        availability: 'https://schema.org/InStock',
        url: `${base}/preorder`,
        areaServed: { '@type': 'Country', name: 'Nigeria' },
      },
    })),
    ...(rating && {
      aggregateRating: { '@type': 'AggregateRating', ratingValue: rating.average, ratingCount: rating.count, bestRating: 5, worstRating: 1 },
    }),
  };
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [{ '@type': 'WebSite', '@id': `${base}/#website`, name: SITE_NAME, alternateName: 'RITNA', url: `${base}/`, inLanguage: 'en-NG' }, author, book],
  };
  return (
    <script
      type='application/ld+json'
      // JSON.stringify output with "<" escaped cannot break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }}
    />
  );
}
