/** Site-wide facts used for SEO: canonical URL, names and copy. */
export const SITE_NAME = 'Rumbles in the New Academy';
export const SITE_SHORT_NAME = 'RITNA';
export const AUTHOR_NAME = 'Olufemi Akinwunmi';
export const SITE_TAGLINE = "An insider's account of the making of an officer at the Nigerian Defence Academy.";
export const SITE_DESCRIPTION =
  "Rumbles in the New Academy (RITNA) by Olufemi Akinwunmi: an insider's account of cadet life at the Nigerian Defence Academy. History, humour, discipline, camaraderie and indelible memories. Order your hardcover copy, delivered across Nigeria.";

/** The public origin: SITE_URL, else the app's own URL, else the production domain. */
export function siteUrl() {
  const raw = process.env.SITE_URL || process.env.ADMIN_APP_URL || 'https://ritna.olufemiakinwunmi.com';
  return new URL(raw).origin;
}

/**
 * Only the production deployment may be indexed. Railway sets
 * RAILWAY_ENVIRONMENT_NAME; staging, previews, local and CI stay out of search.
 */
export function isIndexable() {
  if (process.env.SITE_INDEXABLE) return process.env.SITE_INDEXABLE === 'true';
  return process.env.RAILWAY_ENVIRONMENT_NAME === 'production';
}
