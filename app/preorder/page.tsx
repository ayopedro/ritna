import type { Metadata } from 'next';
import { getCopiesSoldMilestone } from '@/app/lib/feedback/copies-sold';
import { OrderPage } from '@/app/components/preorder/order-page';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Grab your copy',
  description: 'Order Rumbles in the New Academy by Olufemi Akinwunmi. Choose your edition, tell us where to send it, and pay securely online. Delivered across Nigeria.',
  alternates: { canonical: '/preorder' },
  openGraph: { url: '/preorder' },
};

export default async function Page() {
  return <OrderPage copiesSold={await getCopiesSoldMilestone()} />;
}
