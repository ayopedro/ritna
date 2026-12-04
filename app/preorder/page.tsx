import type { Metadata } from 'next';
import { getCopiesSoldMilestone } from '@/app/lib/feedback/copies-sold';
import { OrderPage } from '@/app/components/preorder/order-page';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Grab your copy — Rumbles in the New Academy',
  description: 'Choose your edition of Rumbles in the New Academy, tell us where to send it, and pay securely online.',
};

export default async function Page() {
  return <OrderPage copiesSold={await getCopiesSoldMilestone()} />;
}
