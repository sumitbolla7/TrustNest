import { notFound, redirect } from 'next/navigation';
import { getSessionUser } from '@/utils/getSessionUser';
import { LocalService } from '@/models/Marketplace';
import { eligibleService } from '@/utils/quoteActions';
import { validId } from '@/utils/workspace';
import { counties } from '@/utils/marketplace.mjs';
import WorkspaceForm from '@/components/WorkspaceForm';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Request a service quote | TrustNest', robots: { index: false, follow: false } };

export default async function RequestQuote({ params }) {
  const { id } = await params;
  if (!validId(id)) notFound();
  const session = await getSessionUser();
  if (!session) redirect('/account');
  if (!['tenant', 'landlord'].includes(session.user.role)) redirect('/unauthorized');
  const service = await LocalService.findOne({ _id: id, owner: { $ne: session.userId }, acceptsQuotes: true, ...eligibleService() }).select('name county category').lean();
  if (!service) notFound();
  return <section className='mx-auto max-w-2xl px-4 py-10 sm:px-8'>
    <h1 className='text-3xl font-bold text-brand-800'>Request a quote from {service.name}</h1>
    <p className='mt-3 text-slate-600'>{service.category} · {service.county}. Describe the work without sharing payment details or a private address. Requests do not create a paid booking.</p>
    <WorkspaceForm action='quote-request' data={{ id }} label='Submit quote request'>
      <label>County<select className='tn-field' name='county' defaultValue={service.county} required>{counties.map(county => <option key={county}>{county}</option>)}</select></label>
      <label>Town<input className='tn-field' name='town' maxLength={80} /></label>
      <label>Work description<textarea className='tn-field' name='detail' maxLength={1200} required /></label>
      <label>Preferred date<input className='tn-field' name='preferredDate' type='date' /></label>
      <label>Estimated budget (€)<input className='tn-field' name='budget' type='number' min='0.01' max='99999.99' step='0.01' /></label>
    </WorkspaceForm>
    <Link href='/dashboard/quotes' className='text-brand-700 underline'>View my quote requests</Link>
  </section>;
}
