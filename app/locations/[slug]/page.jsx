import Link from 'next/link';
import { notFound } from 'next/navigation';
import { places, locationSources } from '@/config/locations.mjs';

export function generateStaticParams() {
  return places.map(place => ({ slug: place.slug }));
}

export default async function Location({ params }) {
  const { slug } = await params;
  const place = places.find(record => record.slug === slug);
  if (!place) notFound();
  const search = new URLSearchParams(place.town ? { town: place.town } : { county: place.county });
  return <section className='mx-auto max-w-6xl px-4 py-10 sm:px-8'>
    <Link href='/locations' className='text-brand-700 underline'>All locations</Link>
    <h1 className='my-4 text-4xl font-bold text-brand-800'>Explore {place.title}</h1>
    <div className='flex flex-wrap gap-3'>
      <Link className='tn-button tn-primary' href={'/properties?' + search}>Browse rentals in {place.title}</Link>
      {place.county && <Link className='tn-button tn-secondary' href={'/services?' + new URLSearchParams({ county: place.county })}>Local services</Link>}
    </div>
    <h2 className='mb-3 mt-8 text-2xl font-bold'>Official resources</h2>
    <p className='mb-4 text-sm text-slate-600'>Enter your destination on the official site for current routes or services.</p>
    <ul className='grid gap-3 sm:grid-cols-2'>{locationSources.map(([name, href, description]) => <li className='tn-panel p-5' key={href}>
      <a href={href} target='_blank' rel='noopener noreferrer' className='font-semibold text-brand-700 underline'>{name}</a>
      <p className='mt-2 text-sm text-slate-600'>{description}</p>
    </li>)}</ul>
  </section>;
}
