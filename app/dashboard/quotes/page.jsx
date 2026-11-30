import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/utils/getSessionUser';
import { LocalService, ServiceQuote } from '@/models/Marketplace';
import QuoteRecords from '@/components/QuoteRecords';

export const dynamic = 'force-dynamic';

export default async function MyQuotes() {
  const session = await getSessionUser();
  if (!session) redirect('/account');
  if (!['tenant', 'landlord'].includes(session.user.role)) redirect('/unauthorized');
  const quotes = await ServiceQuote.find({ customer: session.userId }).sort({ updatedAt: -1 }).limit(50).lean();
  const services = await LocalService.find({ _id: { $in: quotes.map(item => item.service) } }).select('name').lean();
  return <section className='mx-auto max-w-7xl px-4 py-10 sm:px-8'>
    <Link href='/dashboard' className='text-brand-700 underline'>Back to dashboard</Link>
    <h1 className='my-5 text-4xl font-bold text-brand-800'>My service quotes</h1>
    <QuoteRecords records={quotes} names={new Map(services.map(item => [String(item._id), item.name]))} side='customer' />
  </section>;
}
