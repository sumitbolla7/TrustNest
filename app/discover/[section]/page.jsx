import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { discovery } from '@/config/discovery.mjs';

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
    {section === 'students' && <div className='mt-5 flex flex-wrap gap-3'><Link className='tn-button tn-primary' href='/properties?student=1'>Browse student rentals</Link><Link className='tn-button tn-secondary' href='/budget'>Estimate costs</Link></div>}
    {section === 'services' && <Link href='/services' className='tn-button tn-primary mt-5'>Browse TrustNest service providers</Link>}
    <div className='mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3'>
      {entries.map(([name, url, category, description, checked]) => <article key={url} className='tn-panel flex flex-col gap-3 p-6'>
        <p className='text-sm font-semibold text-brand-700'>{category}</p>
        <h2 className='text-xl font-bold'>{name}</h2>
        <p className='text-slate-600'>{description}</p>
        <p className='text-xs text-slate-600'>{checked === false ? 'Automated reachability unconfirmed' : 'Checked 29 November 2026'}</p>
        <a href={url} target='_blank' rel='noopener noreferrer' className='tn-button tn-secondary mt-auto self-start'>{section === 'external' ? 'Open provider website' : 'Open official website'}<ArrowUpRight size={16} aria-hidden /></a>
      </article>)}
    </div>
  </section>;
}
