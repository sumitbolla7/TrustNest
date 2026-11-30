import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSessionUser } from '@/utils/getSessionUser';
import ExternalRental from '@/models/ExternalRental';
import WorkspaceForm from '@/components/WorkspaceForm';

export const dynamic = 'force-dynamic';
const endpoint = '/api/admin/external-rentals';

export default async function ExternalImport() {
  const session = await getSessionUser();
  if (!session) redirect('/account');
  if (session.user.role !== 'admin') redirect('/unauthorized');
  const rows = await ExternalRental.find().select('+permission').sort({ createdAt: -1 }).limit(50).lean().maxTimeMS(3000).catch(() => null);
  return <section className='mx-auto max-w-5xl px-4 py-10 sm:px-8'>
    <Link href='/dashboard/admin' className='text-brand-700 underline'>Back to administration</Link>
    <h1 className='my-4 text-3xl font-bold text-brand-800'>External rental import</h1>
    <p className='text-slate-600'>Stage one authorized JSON record. Verify the original listing, rent, type, location and permission before publication.</p>
    <div className='tn-panel my-5 p-5'><WorkspaceForm action='stage' endpoint={endpoint} label='Validate and stage'>
      <label>Authorized listing JSON<textarea className='tn-field' name='record' rows={8} maxLength={10000} required /></label>
    </WorkspaceForm></div>
    {rows === null ? <p role='alert'>Import history is temporarily unavailable.</p> : !rows.length ? <p>No import records yet.</p> : <ul className='grid gap-3'>
      {rows.map(row => <li className='tn-panel p-4' key={String(row._id)}>
        <h2 className='font-semibold'>{row.title}</h2><p>{row.provider} · {row.town}, {row.county} · {row.type} · €{row.rent}/{row.frequency}</p>
        <p>Source checked {row.checkedOn} · {row.status}</p><p className='break-words'>Permission: {row.permission}</p>
        <a className='text-brand-700 underline' href={row.url} target='_blank' rel='noopener noreferrer'>Review original listing</a>
        {row.status === 'pending' && <WorkspaceForm endpoint={endpoint} action='publish' data={{ id: String(row._id), confirmed: true }} label='Publish reviewed listing' confirmText='Confirm the exact advert, listing details and permission were checked.' />}
        {row.status !== 'archived' && <WorkspaceForm endpoint={endpoint} action='archive' data={{ id: String(row._id), confirmed: true }} label='Archive listing' confirmText='Archive and remove this listing from public results?' />}
      </li>)}
    </ul>}
  </section>;
}
