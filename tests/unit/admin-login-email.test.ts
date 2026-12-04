import { expect, test } from 'bun:test';
import { buildAdminLoginEmail } from '../../app/lib/email/admin-login';

const url = 'https://ritna.test/admin/login#token=abc123';
const email = buildAdminLoginEmail({ url, from: 'RITNA <admin@example.com>', to: 'admin@example.com' });

test('admin login email carries the link in text and HTML', () => {
  expect(email.to).toEqual(['admin@example.com']);
  expect(email.subject).toBe('Sign in to RITNA admin');
  expect(email.text).toContain(url);
  expect(email.text).toContain('expires in 5 minutes');
  expect(email.html).toContain(`href="${url}"`);
  expect(email.html).toContain('Expires in 5 minutes');
});

test('admin login email escapes the recipient and link', () => {
  const unsafe = buildAdminLoginEmail({ url: 'https://x.test/"><script>', from: 'a@b.c', to: '<img src=x>@example.com' });
  expect(unsafe.html).not.toContain('<script>');
  expect(unsafe.html).not.toContain('<img src=x>');
  expect(unsafe.html).toContain('&lt;img src=x&gt;');
});
