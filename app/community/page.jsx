import Link from 'next/link';

export const metadata = { title: 'Community services | TrustNest', description: 'Browse local services, jobs and useful Irish resources.' };

const destinations = [
  ['/services', 'Local services directory'],
  ['/discover/jobs', 'Irish jobs directory'],
  ['/discover/resources', 'Official Irish resources'],
  ['/discover/students', 'Student accommodation'],
];

export default function CommunityPage() {
  return (
    <section className='mx-auto max-w-5xl px-6 py-14'>
      <h1 className='text-4xl font-bold text-brand-700'>Community services</h1>
      <ul className='mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {destinations.map(([href, label]) => (
          <li key={href}><Link className='tn-panel block p-5 font-semibold text-brand-700 hover:underline' href={href}>{label}</Link></li>
        ))}
      </ul>
      <p className='mt-6 text-slate-600'>Coming soon: individual job records and in-app service enquiries.</p>
    </section>
  );
}
