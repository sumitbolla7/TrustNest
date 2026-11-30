import { rentalDirectoryMatches } from '@/config/rentalSources.mjs';

export default function RentalSourceCards({ filters }) {
  const items = rentalDirectoryMatches(filters);
  if (!items.length) return null;
  return <section className='mt-6' aria-labelledby='rental-sources'>
    <h2 id='rental-sources' className='text-xl font-bold text-brand-800'>Browse provider searches and guides</h2>
    <p className='my-2 text-sm text-slate-600'>These links open the source website. Check its current listings and availability there.</p>
    <ul className='grid gap-3 sm:grid-cols-2'>{items.map(([name, label, href]) => <li className='tn-panel flex flex-col gap-2 p-4' key={href}>
      <h3 className='font-semibold text-brand-800'>{name}</h3><p className='text-sm'>{label}</p>
      <a href={href} target='_blank' rel='noopener noreferrer' className='tn-button tn-secondary mt-auto self-start'>Browse provider</a>
    </li>)}</ul>
  </section>;
}
