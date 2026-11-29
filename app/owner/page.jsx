import { redirect } from 'next/navigation';
import { getSessionUser } from '@/utils/getSessionUser';
import { Verification } from '@/models/Marketplace';
import WorkspaceForm from '@/components/WorkspaceForm';
import StatusBadge from '@/components/StatusBadge';
import OwnerDashboard from '@/app/dashboard/page';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Property owner centre | TrustNest', robots: { index: false, follow: false } };

export default async function OwnerCentre() {
  const session = await getSessionUser();
  if (!session) redirect('/account');
  if (session.user.role === 'landlord') return <OwnerDashboard />;
  if (session.user.role !== 'tenant') redirect('/unauthorized');
  const request = await Verification.findOne({ landlord: session.userId }).select('status reviewNote').lean();
  return <section className='mx-auto max-w-2xl px-4 py-12 sm:px-8'>
    <h1 className='text-3xl font-bold text-brand-800'>Become a property owner</h1>
    <p className='my-4 text-slate-600'>Use your current account to request landlord access. An administrator reviews your declaration. Use fictional details and leave out identity documents and financial information.</p>
    <StatusBadge status={request?.status ?? 'Not submitted'} />
    {request?.reviewNote && <p className='my-3 break-words text-sm'>Reviewer feedback: {request.reviewNote}</p>}
    {(!request || ['rejected', 'needs-info'].includes(request.status)) && <div className='tn-panel mt-5 p-6'>
      <WorkspaceForm action='verification' label='Request property owner access'>
        <label>Public letting name<input name='name' required maxLength={100} className='tn-field' /></label>
        <label>Capacity<select name='capacity' required className='tn-field'><option value='owner'>Owner</option><option value='authorized-agent'>Authorised agent</option></select></label>
        <label>Authority to advertise<textarea name='statement' required maxLength={600} className='tn-field' /></label>
      </WorkspaceForm>
    </div>}
  </section>;
}
