import { expect, test } from 'bun:test';
import { copiesSoldMilestone } from '../../app/lib/feedback/copies-sold';
import { defaultDisplayName, feedbackSubmissionSchema } from '../../app/lib/feedback/service';
import { buildFeedbackLinkEmail } from '../../app/lib/email/feedback-link';

test('copies sold is hidden below 50 and rounds down to friendly milestones', () => {
  for (const [copies, shown] of [
    [0, null],
    [49, null],
    [50, 50],
    [99, 50],
    [100, 100],
    [137, 100],
    [249, 100],
    [250, 250],
    [999, 500],
    [1000, 1000],
    [2600, 2500],
    [7400, 5000],
    [12_000, 10_000],
  ] as const)
    expect(copiesSoldMilestone(copies)).toBe(shown);
  expect(copiesSoldMilestone(Number.NaN)).toBeNull();
});

test('default display name shows first name and surname initial only', () => {
  expect(defaultDisplayName('Ada', 'obi')).toBe('Ada O.');
  expect(defaultDisplayName(' Ada ', '')).toBe('Ada');
});

test('feedback submissions validate rating, comment and display name', () => {
  const valid = { token: 'a'.repeat(64), rating: 5, comment: 'A brilliant, honest read.', displayName: 'Ada O.' };
  expect(feedbackSubmissionSchema.safeParse(valid).success).toBe(true);
  for (const change of [{ rating: 0 }, { rating: 6 }, { rating: 4.5 }, { comment: 'Too short' }, { comment: 'x'.repeat(1001) }, { displayName: '  ' }])
    expect(feedbackSubmissionSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  expect(feedbackSubmissionSchema.parse({ ...valid, comment: '  Trimmed and long enough  ' }).comment).toBe('Trimmed and long enough');
});

test('feedback link email carries the link and escapes the buyer name', () => {
  const url = 'https://ritna.test/feedback#token=abc';
  const email = buildFeedbackLinkEmail({ url, from: 'a@b.c', to: 'reader@example.com', firstName: '<b>Ada</b>', replyTo: 'help@example.com' });
  expect(email.to).toEqual(['reader@example.com']);
  expect(email.reply_to).toBe('help@example.com');
  expect(email.text).toContain(url);
  expect(email.html).toContain(`href="${url}"`);
  expect(email.html).not.toContain('<b>Ada</b>');
  expect(email.html).toContain('&lt;b&gt;Ada&lt;/b&gt;');
});
