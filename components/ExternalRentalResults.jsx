import ExternalRental from '@/models/ExternalRental';
import connectDB from '@/config/database';
import { externalFreshness } from '@/utils/externalRental.mjs';
import { literalSearch } from '@/utils/security.mjs';
import { formatRent } from '@/utils/ireland.mjs';

export default async function ExternalRentalResults({ filters, featured = false }) {
  if (!process.env.MONGODB_URI || !filters) return null;
  const query = { status: 'active', ...externalFreshness() };
  if (filters.county) query.county = filters.county;
  if (filters.town) query.town = new RegExp('^' + literalSearch(filters.town).source + '$', 'i');
  if (filters.location) query.$and = [{ $or: ['title', 'county', 'town'].map(key => ({ [key]: literalSearch(filters.location) })) }];
  if (filters.student) query.type = 'Student Accommodation';
  else if (filters.shared) query.type = { $in: ['Private Room', 'Shared Accommodation'] };
  else if (filters.propertyType && filters.propertyType !== 'All') query.type = filters.propertyType;
  // Source records without these attributes cannot satisfy a selected constraint.
  if ([filters.beds, filters.baths, filters.furnishing, filters.ber, filters.availableBy].some(value => value !== undefined) || filters.verified || filters.amenities?.length) return null;
  if (filters.minRent !== undefined || filters.maxRent !== undefined) query.monthlyRent = {
    ...(filters.minRent !== undefined ? { $gte: filters.minRent } : {}), ...(filters.maxRent !== undefined ? { $lte: filters.maxRent } : {}),
  };
  const sort = filters.sort === 'rentAsc' ? { monthlyRent: 1 } : filters.sort === 'rentDesc' ? { monthlyRent: -1 } : filters.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
  let rows, total;
  try {
    await connectDB();
    [rows, total] = await Promise.all([
      ExternalRental.find(query).sort({ ...sort, _id: 1 }).limit(featured ? 3 : 12).lean().maxTimeMS(3000),
      ExternalRental.countDocuments(query).maxTimeMS(3000),
    ]);
  } catch {
    return <p className='mt-4 text-sm text-slate-600' role='status'>External listing records are temporarily unavailable.</p>;
  }
  if (!rows.length) return null;
  const table = filters.view === 'table';
  const content = row => <>
    <p className='font-semibold text-brand-800'>{row.title}</p>
    <p>{row.town}, {row.county} · {row.type}</p>
    <p>{formatRent(row.rent)} / {row.frequency} · {row.provider}</p>
    <p className='text-sm text-slate-600'>Source checked {row.checkedOn}. Confirm availability on the provider site.</p>
    <a className='mt-2 inline-block text-brand-700 underline' href={row.url} target='_blank' rel='noopener noreferrer'>View original listing</a>
  </>;
  return <section className='my-6' aria-labelledby='external-rental-results'>
    <h2 id='external-rental-results' className='mb-3 text-xl font-bold text-brand-800'>{featured ? 'Recently added external listings' : 'External listings'} ({total})</h2>
    {table ? <div className='overflow-x-auto'><table className='tn-panel w-full text-left'><caption className='sr-only'>External listings and source prices</caption><thead><tr><th className='p-4' scope='col'>Listing and source</th></tr></thead><tbody>
      {rows.map(row => <tr key={String(row._id)} className='border-t'><td className='p-4'>{content(row)}</td></tr>)}
    </tbody></table></div> : <ul className={'grid gap-3 ' + (filters.view === 'list' ? '' : 'sm:grid-cols-2 lg:grid-cols-3')}>{rows.map(row => <li key={String(row._id)} className='tn-panel space-y-1 p-4'>{content(row)}</li>)}</ul>}
    {total > rows.length && !featured && <p className='mt-2 text-sm text-slate-600'>Showing the first {rows.length} external matches. Narrow your filters to refine results.</p>}
  </section>;
}
