import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/utils/getSessionUser';
import { LocalService, ServiceQuote } from '@/models/Marketplace';
import { publicMarket } from '@/config/marketMode.mjs';
import WorkspaceForm from '@/components/WorkspaceForm';
import QuoteRecords from '@/components/QuoteRecords';
import StatusBadge from '@/components/StatusBadge';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Service provider centre | TrustNest', robots: { index: false, follow: false } };

export default async function ProviderCentre() {
  const session = await getSessionUser();
  if (!session) redirect('/account');
  if (!['tenant', 'landlord'].includes(session.user.role)) redirect('/unauthorized');
  const [services, quotes] = await Promise.all([
    LocalService.find({ owner: session.userId }).select('name category county status marketApproved acceptsQuotes').sort({ updatedAt: -1 }).limit(50).lean(),
    ServiceQuote.find({ provider: session.userId }).sort({ updatedAt: -1 }).limit(50).lean(),
  ]);
  const names = new Map(services.map(service => [String(service._id), service.name]));
  return <section className='mx-auto max-w-7xl px-4 py-10 sm:px-8'>
    <h1 className='text-4xl font-bold text-brand-800'>Service provider centre</h1>
    <Link href='/services#service-submission' className='tn-button tn-primary my-5'>Submit your business</Link>
    <h2 className='mb-3 text-2xl font-bold'>My business submissions</h2>
    {!services.length && <p className='text-slate-600'>Submit a business for review to receive requests.</p>}
    <ul className='grid gap-4 sm:grid-cols-2'>{services.map(service => <li className='tn-panel p-5' key={String(service._id)}>
      <h3 className='break-words font-bold'>{service.name}</h3>
      <p className='my-2 text-sm'>{service.category} · {service.county} <StatusBadge status={service.status} /></p>
      {service.status === 'approved' && (!publicMarket() || service.marketApproved) && <WorkspaceForm action='quote-setting' data={{ id: String(service._id), enabled: !service.acceptsQuotes }} label={service.acceptsQuotes ? 'Stop accepting new quotes' : 'Accept quote requests'} />}
    </li>)}</ul>
    <h2 id='quotes' className='mb-3 mt-9 text-2xl font-bold'>Received quote requests</h2>
    <QuoteRecords records={quotes} names={names} side='provider' />
  </section>;
}
