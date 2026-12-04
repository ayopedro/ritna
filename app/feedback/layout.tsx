import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Leave feedback',
  description: 'Bought Rumbles in the New Academy? Rate the book and share a few words. Verified buyers only.',
  alternates: { canonical: '/feedback' },
  openGraph: { url: '/feedback' },
};

export default function FeedbackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
