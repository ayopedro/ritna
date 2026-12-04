import type { MetadataRoute } from 'next';
import { isIndexable, siteUrl } from '@/app/lib/site';

// Read the environment at request time, not build time.
export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/api/gallery/'],
      disallow: ['/admin', '/api/', '/preorder/payment'],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
