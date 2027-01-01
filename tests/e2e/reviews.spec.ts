import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { adminSession } from './helpers/admin-session';

function removeReviews(marker: string) {
  execFileSync('bun', ['--env-file=.env.local', '-e', `
    import { like } from 'drizzle-orm';
    import { db } from './app/lib/db';
    import { feedback } from './app/lib/db/schema';
    await db.delete(feedback).where(like(feedback.comment, '%' + process.argv[1] + '%'));
    await db.$client.end();
  `, marker], { stdio: 'pipe' });
}

test('anyone can leave a review; it shows on the site only after an admin approves it', async ({ page, context }) => {
  test.setTimeout(90_000);
  const marker = `e2e-review-${Date.now()}`;
  const comment = `An honest, gripping account of cadet life. ${marker}`;
  try {
    await page.goto('/feedback');
    await page.getByRole('radio', { name: '4 stars' }).check({ force: true });
    await page.getByRole('textbox', { name: 'Your review' }).fill(comment);
    await page.getByRole('textbox', { name: 'Your name' }).fill('Tunde A.');
    await page.getByRole('button', { name: 'Submit review' }).click();
    await expect(page.getByRole('status')).toContainText('Thank you!');

    await page.goto('/');
    await expect(page.getByText(marker)).toHaveCount(0);

    const cleanup = await adminSession(context);
    try {
      await page.goto('/admin');
      const reviews = page.getByRole('region', { name: 'Reader feedback' });
      const item = reviews.getByRole('listitem').filter({ hasText: marker });
      await expect(item).toContainText('No matching order');
      await expect(item).toContainText('No email given');
      await item.getByRole('button', { name: /Approve/ }).click();
      await expect(item).toHaveCount(0);
    } finally {
      cleanup();
    }

    await page.goto('/');
    const card = page.getByRole('listitem').filter({ hasText: marker });
    await expect(card).toContainText('Tunde A.');
    // No email matched a paid order, so no verified badge.
    await expect(card.getByText('Verified buyer')).toHaveCount(0);
  } finally {
    removeReviews(marker);
  }
});

test('review spam controls: honeypot is ignored silently and one email cannot post twice in a row', async ({ request, baseURL }) => {
  const marker = `e2e-spam-${Date.now()}`;
  const headers = { origin: new URL(baseURL!).origin, 'x-real-ip': `10.9.${Date.now() % 250}.1` };
  const review = { rating: 5, comment: `Wonderful book, truly. ${marker}`, displayName: 'Bot' };
  try {
    const bot = await request.post('/api/feedback', { headers, data: { ...review, website: 'http://spam.example' } });
    expect(bot.status()).toBe(200);
    const email = `${marker}@example.com`;
    expect((await request.post('/api/feedback', { headers, data: { ...review, email } })).status()).toBe(200);
    expect((await request.post('/api/feedback', { headers, data: { ...review, email } })).status()).toBe(429);
  } finally {
    removeReviews(marker);
  }
});
