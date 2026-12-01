import Link from 'next/link';
import { listRentals, findRental } from '@/utils/catalogue';
import { objectId } from '@/utils/security.mjs';
import { formatRent, rentalPrice } from '@/utils/ireland.mjs';
import { demoListings } from '@/config/demoListings.mjs';

export const metadata = { robots: { index: false, follow: true } };

const filters = { page: 1, pageSize: 50, sort: 'newest' };
const fields = [
  ['Monthly rent', item => item.rates?.monthly ? rentalPrice(item.rates) : null],
  ['Deposit', item => item.deposit == null ? null : '€' + item.deposit],
  ['Rent + deposit', item => item.deposit != null && item.rates?.monthly ? formatRent(item.rates.monthly + item.deposit) : null],
  ['Location', item => [item.location.city, item.location.county].filter(Boolean).join(', ')],
  ['Property type', item => item.type],
  ['Bedrooms', item => item.beds],
  ['Bathrooms', item => item.baths],
  ['Floor area', item => item.square_metres ? item.square_metres + ' m²' : null],
  ['BER', item => item.ber],
  ['Furnishing', item => item.furnishing],
  ['Amenities', item => item.amenities?.join(', ')],
  ['Available from', item => item.availability],
  ['Owner review', item => item.landlord?.verified ? 'TrustNest reviewed' : 'Unverified'],
  ['Source', item => item.is_demo ? 'TrustNest fictional demo' : 'TrustNest owner submission'],
];

export default async function ComparePage({ searchParams }) {
  const { property, demo } = await searchParams;
  const sample = demo === '1';
  const example = demoListings.slice(0, 3).map(item => item._id);
  const selected = [...new Set([property].flat().filter(value => typeof value === 'string' && objectId.test(value)))];
  const tooMany = selected.length > 4;
  const ids = sample && property === undefined ? example : selected.slice(0, 4);
  const reset = sample ? '/compare?demo=1&property=' : '/compare';
  let catalogue, properties, unavailable;
  try {
    if (sample) {
      catalogue = { properties: demoListings };
      properties = ids.map(id => demoListings.find(item => item._id === id));
    } else {
      [catalogue, properties] = await Promise.all([listRentals(filters, { includeTotal: false }), Promise.all(ids.map(id => findRental(id)))]);
    }
  } catch {
    unavailable = true;
    catalogue = { properties: [] };
    properties = [];
  }
  const available = properties.filter(Boolean);
  const options = new Map([...available, ...catalogue.properties].map(item => [item._id, item]));
  return <section className='mx-auto max-w-6xl px-4 py-12 sm:px-8'>
    <h1 className='text-4xl font-bold text-brand-800'>Compare rentals</h1>
    <p className='my-4 text-slate-600'>{sample ? 'Fictional practice rentals. These homes are unavailable for rent.' : 'Select up to four rentals from the recent catalogue.'}</p>
    <div className='mb-5 flex flex-wrap gap-3'>
      <Link className='tn-button tn-secondary' href={sample ? '/compare' : '/compare?demo=1'}>{sample ? 'Back to live comparison' : 'Try a sample comparison'}</Link>
      <Link className='tn-button tn-secondary' href='/properties'>Browse live rentals</Link>
      <Link className='tn-button tn-secondary' href='/budget'>Check your budget</Link>
    </div>
    {options.size ? <>
    <form key={ids.join(',')} action='/compare' className='tn-panel p-5'>
      {sample && <><input type='hidden' name='demo' value='1' /><input type='hidden' name='property' value='' /></>}
      <fieldset className='grid max-h-56 gap-2 overflow-auto sm:grid-cols-2'>
        <legend className='mb-2 font-semibold'>Rentals to compare</legend>
        {[...options].map(([id, item]) => <label key={id} className='flex gap-2'><input type='checkbox' name='property' value={id} defaultChecked={ids.includes(id)} /><span>{item.name} · {rentalPrice(item.rates)}</span></label>)}
      </fieldset>
      <div className='mt-4 flex flex-wrap gap-3'><button className='tn-button tn-primary'>Compare selected rentals</button><Link className='tn-button tn-secondary' href={reset}>Clear selection</Link></div>
    </form>
    {tooMany && <p className='mt-4' role='alert'>Showing the first four selected rentals.</p>}
    {ids.length > available.length && <p className='mt-4' role='status'>Some selected rentals are unavailable.</p>}
    {available.length ? <div className='mt-6 overflow-x-auto'><table className='w-full border-collapse bg-white text-left text-sm'>
      <caption className='sr-only'>{sample ? 'Fictional rental details' : 'Public rental details'}</caption>
      <thead><tr><th className='border p-3' scope='col'>Feature</th>{available.map(item => <th className='border p-3' key={item._id} scope='col'>{sample ? item.name : <Link className='underline' href={'/properties/' + item._id}>{item.name}</Link>}</th>)}</tr></thead>
      <tbody>{fields.map(([label, value]) => <tr key={label}><th className='border p-3' scope='row'>{label}</th>{available.map(item => <td className='border p-3' key={item._id}>{value(item) ?? 'Not supplied'}</td>)}</tr>)}</tbody>
    </table></div> : <p className='mt-5'>Choose rentals to see their details side by side.</p>}
    </> : <p className='tn-panel p-5' role='status'>{unavailable ? 'The live catalogue is temporarily unavailable.' : 'No live rentals are available to compare right now.'} You can try the sample comparison above.</p>}
  </section>;
}
