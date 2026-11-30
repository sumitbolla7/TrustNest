import Link from 'next/link';
import { getSessionUser } from '@/utils/getSessionUser';
import connectDB from '@/config/database';
import { LocalService } from '@/models/Marketplace';
import { counties } from '@/utils/marketplace.mjs';
import { businessWebsite, serviceCategories } from '@/config/services.mjs';
import WorkspaceForm from '@/components/WorkspaceForm';
import { publicMarket } from '@/config/marketMode.mjs';
import { trades } from '@/config/discovery.mjs';
import { literalSearch } from '@/utils/security.mjs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Local services directory | TrustNest' };

export default async function ServicesPage({ searchParams }) {
  const { county, category, q, view } = await searchParams;
  const keyword = typeof q === 'string' ? q.trim().slice(0, 100) : '';
  const table = view === 'table';
  const filter = { status: 'approved', ...(publicMarket() ? { marketApproved: true } : {}) };
  if (counties.includes(county)) filter.county = county;
  if (serviceCategories.includes(category)) filter.category = category;
  if (keyword) {
    const term = literalSearch(keyword);
    filter.$or = ['name', 'description', 'county', 'category'].map(key => ({ [key]: term }));
  }
  let records = [], unavailable = !process.env.MONGODB_URI, session;
  if (!unavailable) {
    try {
      await connectDB();
      [session, records] = await Promise.all([
        getSessionUser(),
        LocalService.find(filter).select('name county category website description acceptsQuotes owner').sort({ name: 1, _id: 1 }).limit(50).lean().maxTimeMS(3000),
      ]);
    } catch {
      unavailable = true;
    }
  }
  const options = values => values.map(value => <option key={value}>{value}</option>);
  const canRequest = record => record.acceptsQuotes && session?.user?.role !== 'admin' && String(record.owner) !== session?.userId;
  return <section className='mx-auto max-w-7xl px-4 py-12 sm:px-8'>
    <header className='mb-6 rounded-2xl bg-brand-800 p-7 text-white sm:p-12'>
      <p className='mb-3 text-sm font-semibold text-gold'>Irish trades and home services</p>
      <h1 className='text-4xl font-bold'>Local services directory</h1>
      <p className='mt-3 max-w-xl text-slate-200'>Find local listings or search nationwide directories and contractor registers.</p>
    </header>
    <form action='/services' className='tn-panel flex flex-wrap items-end gap-4 p-5'>
      <label className='min-w-0 grow'>Search services<input name='q' type='search' maxLength={100} defaultValue={keyword} placeholder='Trade, business or location' className='tn-field' /></label>
      <label>County<select name='county' className='tn-field' defaultValue={filter.county ?? ''}><option value=''>All counties</option>{options(counties)}</select></label>
      <label>Category<select name='category' className='tn-field' defaultValue={filter.category ?? ''}><option value=''>All services</option>{options(serviceCategories)}</select></label>
      <label>View<select name='view' className='tn-field' defaultValue={table ? 'table' : 'grid'}><option value='grid'>Grid</option><option value='table'>Table</option></select></label>
      <button className='tn-button tn-primary'>Filter services</button>
      <Link className='tn-button tn-secondary' href='/services'>Clear</Link>
    </form>
    <div className='my-5 flex flex-wrap gap-2' aria-label='Popular service categories'>
      {['Plumbing', 'Electrical', 'Gas installation', 'Cleaning', 'Moving', 'Locksmith'].map(value => <Link key={value} className='tn-button tn-secondary' href={'/services?' + new URLSearchParams({ category: value, ...(filter.county ? { county: filter.county } : {}) })}>{value}</Link>)}
    </div>
    <h2 className='text-2xl font-bold text-brand-800'>Local business listings</h2>
    <p className='mt-2 text-slate-600'>TrustNest moderates submissions. Check registration and contact the business on its own website.</p>
    {unavailable ? <p className='my-4' role='status'>Local business listings are temporarily unavailable. Use the nationwide sources below.</p> : !records.length ? <p className='my-4'>No approved local businesses match this search. Use the nationwide sources below.</p> : table ? <div className='tn-panel my-6 overflow-x-auto'>
      <table className='w-full text-left text-sm'><caption className='sr-only'>Approved local businesses</caption>
        <thead><tr>{['Business', 'Category', 'County', 'Coverage', 'Registration', 'Website'].map(label => <th key={label} scope='col' className='border-b p-3'>{label}</th>)}</tr></thead>
        <tbody>{records.map(record => <tr key={String(record._id)} className='border-b'>
          <td className='p-3 font-semibold'>{record.name}</td><td className='p-3'>{record.category}</td><td className='p-3'>{record.county}</td><td className='p-3'>County submitted by business</td><td className='p-3'>Check with the relevant register</td>
          <td className='grid gap-1 p-3'>{businessWebsite(record.website) && <a href={businessWebsite(record.website)} target='_blank' rel='noopener noreferrer' className='text-brand-700 underline'>Visit website</a>}
            {canRequest(record) && <Link className='text-brand-700 underline' href={'/services/quote/' + record._id}>Request quote</Link>}</td>
        </tr>)}</tbody>
      </table></div> : <div className='my-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
      {records.map(record => <article key={String(record._id)} className='tn-panel p-5'>
        <p className='text-sm text-brand-700'>{record.category} · {record.county}</p>
        <h2 className='mt-2 break-words text-xl font-bold'>{record.name}</h2>
        <p className='my-3 break-words text-slate-600'>{record.description}</p>
        <p className='mb-3 text-xs text-slate-600'>Source: TrustNest business submission</p>
        {businessWebsite(record.website) && <a className='tn-button tn-secondary' href={businessWebsite(record.website)} target='_blank' rel='noopener noreferrer'>Contact on provider website</a>}
        {canRequest(record) && <Link className='tn-button tn-primary mt-2 sm:ml-2' href={'/services/quote/' + record._id}>Request quote</Link>}
      </article>)}
    </div>}
    <section className='my-8' aria-labelledby='nationwide-services'>
      <h2 id='nationwide-services' className='text-2xl font-bold text-brand-800'>Nationwide directories and registers</h2>
      <p className='mt-2 text-slate-600'>Search these external sources by trade or location on their own websites.</p>
      <div className='mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>{trades.map(([name, href, kind, description, checked]) => <article className='tn-panel flex flex-col gap-2 p-5' key={href}>
        <p className='text-sm font-semibold text-brand-700'>{kind}</p>
        <h3 className='text-xl font-bold'>{name}</h3>
        <p className='mb-2 text-slate-600'>{description}</p>
        <p className='text-xs text-slate-600'>{checked === false ? 'Automated reachability unconfirmed' : 'Source checked 29 November 2026'}</p>
        <a className='tn-button tn-secondary mt-auto self-start' href={href} target='_blank' rel='noopener noreferrer'>Open source website</a>
      </article>)}</div>
    </section>
    {session && session.user.role !== 'admin' ? <section id='service-submission' className='tn-panel my-6 max-w-2xl p-5'>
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
