import Link from 'next/link';
import { getSessionUser } from '@/utils/getSessionUser';
import connectDB from '@/config/database';
import { LocalService } from '@/models/Marketplace';
import { counties } from '@/utils/marketplace.mjs';
import { businessWebsite, serviceCategories } from '@/config/services.mjs';
import WorkspaceForm from '@/components/WorkspaceForm';
import { publicMarket } from '@/config/marketMode.mjs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Local services directory | TrustNest' };

export default async function ServicesPage({ searchParams }) {
  const { county, category } = await searchParams;
  const filter = { status: 'approved', ...(publicMarket() ? { marketApproved: true } : {}) };
  if (counties.includes(county)) filter.county = county;
  if (serviceCategories.includes(category)) filter.category = category;
  let records = [], unavailable = !process.env.MONGODB_URI, session;
  if (!unavailable) {
    try {
      await connectDB();
      [session, records] = await Promise.all([
        getSessionUser(),
        LocalService.find(filter).select('name county category website description').sort({ name: 1, _id: 1 }).limit(50).lean().maxTimeMS(3000),
      ]);
    } catch {
      unavailable = true;
    }
  }
  const options = values => values.map(value => <option key={value}>{value}</option>);
  return <section className='mx-auto max-w-7xl px-4 py-12 sm:px-8'>
    <h1 className='text-4xl font-bold text-brand-800'>Local services directory</h1>
    <p className='my-4 text-slate-600'>Directory approval is a TrustNest moderation decision. Check credentials and contact the provider on its own website.</p>
    <form action='/services' className='tn-panel flex flex-wrap items-end gap-4 p-5'>
      <label>County<select name='county' className='tn-field' defaultValue={filter.county ?? ''}><option value=''>All counties</option>{options(counties)}</select></label>
      <label>Category<select name='category' className='tn-field' defaultValue={filter.category ?? ''}><option value=''>All categories</option>{options(serviceCategories)}</select></label>
      <button className='tn-button tn-primary'>Filter services</button>
    </form>
    {unavailable ? <p className='my-6' role='status'>The directory is temporarily unavailable.</p> : records.length ? <div className='my-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
      {records.map(record => <article key={String(record._id)} className='tn-panel p-5'>
        <p className='text-sm text-brand-700'>{record.category} · {record.county}</p>
        <h2 className='mt-2 break-words text-xl font-bold'>{record.name}</h2>
        <p className='my-3 break-words text-slate-600'>{record.description}</p>
        {businessWebsite(record.website) && <a className='tn-button tn-secondary' href={businessWebsite(record.website)} target='_blank' rel='noopener noreferrer'>Contact on provider website</a>}
      </article>)}
    </div> : <p className='my-6'>No approved services match the filters.</p>}
    {session && session.user.role !== 'admin' ? <section className='tn-panel my-6 max-w-2xl p-5'>
      <h2 className='text-2xl font-bold'>Submit a service for review</h2>
      <p className='mt-2 text-sm text-slate-600'>Submit only business details you have authority to publish. Academic testing uses fictional details.</p>
      <WorkspaceForm action='service-submit' label='Submit service'>
        <label>Business name<input name='name' maxLength={100} required className='tn-field' /></label>
        <label>Category<select name='category' required className='tn-field'>{options(serviceCategories)}</select></label>
        <label>County<select name='county' required className='tn-field'>{options(counties)}</select></label>
        <label>Business website<input name='website' type='url' maxLength={300} required className='tn-field' /></label>
        <label>Description<textarea name='description' maxLength={600} required className='tn-field' /></label>
      </WorkspaceForm>
    </section> : !session && !unavailable && <Link className='tn-button tn-secondary' href='/account'>Sign in to submit a service</Link>}
    <Link className='block w-fit text-brand-700 underline' href='/discover/services'>Find official contractor resources</Link>
  </section>;
}
