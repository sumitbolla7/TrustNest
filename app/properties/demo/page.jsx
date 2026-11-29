import RentalCatalogue from '@/components/RentalCatalogue';
import { publicMarket } from '@/config/marketMode.mjs';
import { notFound } from 'next/navigation';

export const metadata = { title: 'Sample rentals | TrustNest', description: 'Explore fictional rentals created for the TrustNest academic demo.', robots: { index: false, follow: false } };

export default function SampleRentals({ searchParams }) {
  if (publicMarket()) notFound();
  return <RentalCatalogue searchParams={searchParams} sample />;
}
