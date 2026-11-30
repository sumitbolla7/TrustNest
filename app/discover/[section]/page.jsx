import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { discovery, rentIndex } from '@/config/discovery.mjs';
import RentalSourceCards from '@/components/RentalSourceCards';
import ExternalRentalResults from '@/components/ExternalRentalResults';

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return Object.keys(discovery).map(section => ({ section }));
}

export default async function DiscoveryPage({ params }) {
  const { section } = await params;
  if (!Object.hasOwn(discovery, section)) notFound();
  const { title, summary, entries } = discovery[section];
  return <section className='mx-auto max-w-7xl px-4 py-12 sm:px-8'>
    <h1 className='text-4xl font-bold tracking-tight text-brand-800'>{title}</h1>
    <p className='mt-3 max-w-2xl text-slate-600'>{summary}</p>
    {section === 'students' && <><ExternalRentalResults filters={{ student: true }} /><RentalSourceCards filters={{ student: true }} /></>}
    {section === 'external' && <ExternalRentalResults filters={{ sort: 'newest' }} />}
    {section === 'insights' && <section className='tn-panel mt-6 p-6'>
      <h2 className='text-2xl font-bold'>New registered tenancies · {rentIndex.period}</h2>
      <p className='mt-2 text-slate-600'>Standardised monthly rents from the RTB/ESRI report published in {rentIndex.published}. These figures measure registered tenancies. Advertised asking rents are a separate measure.</p>
      <dl className='my-5 grid gap-4 sm:grid-cols-3'>{rentIndex.figures.map(([place, amount]) => <div key={place}><dt>{place}</dt><dd className='text-2xl font-bold text-brand-800'>{amount.toLocaleString('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })}</dd></div>)}</dl>
      <a className='tn-button tn-secondary' href={rentIndex.url} target='_blank' rel='noopener noreferrer'>Read the original report</a>
    </section>}
    {section === 'students' && <div className='mt-5 flex flex-wrap gap-3'><Link className='tn-button tn-primary' href='/properties?student=1'>Browse student rentals</Link><Link className='tn-button tn-secondary' href='/budget'>Estimate costs</Link></div>}
    {section === 'services' && <Link href='/services' className='tn-button tn-primary mt-5'>Browse TrustNest service providers</Link>}
    <div className='mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3'>
      {entries.map(([name, url, category, description, checked]) => <article key={url} className='tn-panel flex flex-col gap-3 p-6'>
        <p className='text-sm font-semibold text-brand-700'>{category}</p>
        <h2 className='text-xl font-bold'>{name}</h2>
        <p className='text-slate-600'>{description}</p>
        <p className='text-xs text-slate-600'>{checked === false ? 'Automated reachability unconfirmed' : 'Checked 29 November 2026'}</p>
        <a href={url} target='_blank' rel='noopener noreferrer' className='tn-button tn-secondary mt-auto self-start'>{section === 'external' ? name === 'Land Development Agency' ? 'View cost rental schemes' : 'Browse properties' : section === 'jobs' ? 'Open job source' : 'Open source website'}<ArrowUpRight size={16} aria-hidden /></a>
      </article>)}
    </div>
  </section>;
}
