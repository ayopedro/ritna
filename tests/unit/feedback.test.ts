import { expect, test } from 'bun:test';
import { copiesSoldMilestone } from '../../app/lib/feedback/copies-sold';
import { feedbackSubmissionSchema } from '../../app/lib/feedback/service';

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

test('reviews validate rating, comment and name; email is optional', () => {
  const valid = { rating: 5, comment: 'A brilliant, honest read.', displayName: 'Ada O.' };
  expect(feedbackSubmissionSchema.parse(valid).email).toBeNull();
  for (const change of [{ rating: 0 }, { rating: 6 }, { rating: 4.5 }, { comment: 'Too short' }, { comment: 'x'.repeat(1001) }, { displayName: '  ' }, { email: 'not-an-email' }])
    expect(feedbackSubmissionSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  expect(feedbackSubmissionSchema.parse({ ...valid, comment: '  Trimmed and long enough  ' }).comment).toBe('Trimmed and long enough');
  expect(feedbackSubmissionSchema.parse({ ...valid, email: '' }).email).toBeNull();
  expect(feedbackSubmissionSchema.parse({ ...valid, email: ' Ada@Example.COM ' }).email).toBe('ada@example.com');
});
