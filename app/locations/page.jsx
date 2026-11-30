import Link from 'next/link';
import { places } from '@/config/locations.mjs';

export const metadata = { title: 'Explore Irish neighbourhoods | TrustNest' };

export default function Locations() {
  return <section className='mx-auto max-w-7xl px-4 py-10 sm:px-8'>
    <h1 className='text-4xl font-bold text-brand-800'>Explore Irish neighbourhoods</h1>
    <p className='my-4 text-slate-600'>Browse rental listings, transport, libraries and health resources by location.</p>
    <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5'>{places.map(place => <li key={place.slug}><Link className='tn-panel block p-4 font-bold text-brand-700 hover:underline' href={'/locations/' + place.slug}>{place.title}</Link></li>)}</ul>
  </section>;
}
