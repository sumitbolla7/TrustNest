import Link from 'next/link';
import PropertyCard from '@/components/PropertyCard';
import { counties, furnishings, listingFilters } from '@/utils/marketplace.mjs';
import { rentalTypes } from '@/utils/ireland.mjs';
import { listRentals } from '@/utils/catalogue';
import { recommendation } from '@/utils/recommendations.mjs';
import { demoListings } from '@/config/demoListings.mjs';
import { rentalPrice } from '@/utils/ireland.mjs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Rental recommendations | TrustNest', robots: { index: false, follow: true } };

export default async function Recommendations({ searchParams }) {
  const values = await searchParams;
  const sample = values.demo === '1';
  const keys = ['county', 'town', 'maxRent', 'propertyType', 'beds', 'baths', 'furnishing', 'availableBy'];
  const parameters = new URLSearchParams(keys.flatMap(key => typeof values[key] === 'string' && values[key] ? [[key, values[key]]] : []));
  const amenities = ['Parking', 'Step-free access'];
  for (const item of [values.amenity].flat()) if (amenities.includes(item)) parameters.append('amenity', item);
  if (sample && !parameters.size) parameters.set('county', 'Dublin');
  let matches, error;
  if (parameters.size) {
    try {
      const filters = listingFilters(parameters);
      const { properties } = sample ? { properties: demoListings } : await listRentals({ page: 1, pageSize: 60, sort: 'newest' }, { includeTotal: false });
      matches = properties.map(item => ({ item, reasons: recommendation(item, filters) }))
        .filter(row => row.reasons.length)
        .sort((a, b) => b.reasons.length - a.reasons.length).slice(0, 12);
    } catch {
      error = 'Check your preferences or try again shortly.';
    }
  }
  const select = (name, label, options) => <label>{label}<select name={name} defaultValue={parameters.get(name) ?? ''} className='tn-field'><option value=''>Any</option>{options.map(value => <option key={value}>{value}</option>)}</select></label>;
  const entry = (name, label, type, maximum) => <label>{label}<input name={name} type={type} className='tn-field' defaultValue={parameters.get(name) ?? ''} {...(type === 'number' ? { min: 0, max: maximum } : { maxLength: 80 })} /></label>;
  return <section className='mx-auto max-w-7xl px-4 py-10 sm:px-8'>
    <h1 className='text-4xl font-bold text-brand-800'>Recommended for you</h1>
    <p className='my-4 text-slate-600'>Rank recent rentals by the preferences they match. The preferences are in this page URL and can be edited or cleared.</p>
    <Link className='mb-4 inline-block underline' href={sample ? '/recommendations' : '/recommendations?demo=1'}>{sample ? 'Back to live recommendations' : 'Try sample recommendations'}</Link>
    {sample && <p className='mb-4 font-semibold'>Fictional practice rentals. These homes are unavailable for rent.</p>}
    <form action='/recommendations' className='tn-panel grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4'>
      {sample && <input type='hidden' name='demo' value='1' />}
      {select('county', 'Preferred county', counties)}{entry('town', 'Town', 'text')}
      {entry('maxRent', 'Monthly budget (€)', 'number', 100000)}{select('propertyType', 'Property type', rentalTypes)}
      {entry('beds', 'Bedrooms', 'number', 100)}{entry('baths', 'Bathrooms', 'number', 100)}
      {select('furnishing', 'Furnishing', furnishings)}{entry('availableBy', 'Move-in date', 'date')}
      <fieldset className='flex flex-wrap gap-3 sm:col-span-2'><legend className='sr-only'>Amenities</legend>{amenities.map(item => <label key={item}><input type='checkbox' name='amenity' value={item} defaultChecked={parameters.getAll('amenity').includes(item)} /> {item}</label>)}</fieldset>
      <div className='flex flex-wrap gap-2 sm:col-span-2'><button className='tn-button tn-primary'>Show matches</button><Link className='tn-button tn-secondary' href={sample ? '/recommendations?demo=1' : '/recommendations'}>{sample ? 'Reset sample preferences' : 'Clear preferences'}</Link></div>
    </form>
    {error && <p className='mt-5' role='alert'>{error}</p>}
    {matches && (matches.length ? <ul className='mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>{matches.map(({ item, reasons }) => <li key={item._id}>
      {sample ? <article className='tn-panel p-4'><h2 className='font-semibold'>{item.name}</h2><p>{rentalPrice(item.rates)}</p><Link className='underline' href={'/compare?demo=1&property=' + item._id}>Compare sample rental</Link></article> : <PropertyCard property={item} />}
      <ul className='mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600'>{reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
    </li>)}</ul> : <p className='mt-5'>No recent rentals match these preferences.</p>)}
  </section>;
}
