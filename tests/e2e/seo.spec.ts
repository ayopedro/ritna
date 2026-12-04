import { expect, test } from '@playwright/test';

test('home page has title, description, social cards and valid book structured data', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Rumbles in the New Academy by Olufemi Akinwunmi/);
  const meta = (selector: string) => page.locator(selector).first().getAttribute('content');
  expect(await meta('meta[name="description"]')).toContain('Nigerian Defence Academy');
  expect(await meta('meta[property="og:title"]')).toContain('Rumbles in the New Academy');
  expect(await meta('meta[name="twitter:card"]')).toBe('summary_large_image');
  expect(new URL((await page.locator('link[rel="canonical"]').getAttribute('href'))!).pathname).toBe('/');

  const ogImage = await meta('meta[property="og:image"]');
  const image = await request.get(new URL(ogImage!).pathname + new URL(ogImage!).search);
  expect(image.status()).toBe(200);
  expect(image.headers()['content-type']).toBe('image/png');

  const graph = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)['@graph'];
  const book = graph.find((node: { '@type': string }) => node['@type'] === 'Book');
  expect(book.author.name).toBe('Olufemi Akinwunmi');
  expect(book.workExample.length).toBeGreaterThan(0);
  expect(book.workExample[0].offers.priceCurrency).toBe('NGN');
});

test('non-production deployments are kept out of search; sitemap, manifest and icons are served', async ({ page, request }) => {
  // CI and local runs are not the production deployment.
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
  await page.goto('/');
  expect(await page.locator('meta[name="robots"]').getAttribute('content')).toContain('noindex');

  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of ['/</loc>', '/preorder</loc>', '/gallery</loc>']) expect(sitemap).toContain(path);
  expect((await (await request.get('/manifest.webmanifest')).json()).short_name).toBe('RITNA');
  for (const icon of ['/favicon.ico', '/favicon-32x32.png', '/apple-touch-icon.png', '/android-chrome-192x192.png'])
    expect((await request.get(icon)).status(), icon).toBe(200);
});

test('pages carry their own canonical URL and admin pages are never indexed', async ({ page }) => {
  await page.goto('/gallery');
  expect(new URL((await page.locator('link[rel="canonical"]').getAttribute('href'))!).pathname).toBe('/gallery');
  await page.goto('/admin/login');
  expect(await page.locator('meta[name="robots"]').getAttribute('content')).toContain('noindex');
});
