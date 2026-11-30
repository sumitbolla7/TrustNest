import Link from 'next/link';
import { discovery, trades } from '@/config/discovery.mjs';
import { publicMarket } from '@/config/marketMode.mjs';
import connectDB from '@/config/database';
import { LocalService } from '@/models/Marketplace';
import { listRentals } from '@/utils/catalogue';
import { literalSearch } from '@/utils/security.mjs';
import { rentalPrice } from '@/utils/ireland.mjs';
import { businessWebsite } from '@/config/services.mjs';
import GlobalSearch from '@/components/GlobalSearch';
import { searchIntent } from '@/utils/intentSearch.mjs';
import { places } from '@/config/locations.mjs';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Search TrustNest', robots: { index: false, follow: true } };

const sections = { properties: 'Properties', rooms: 'Private rooms', services: 'Services', jobs: 'Job sources', resources: 'Resources' };
const sourceRows = rows => rows.map(([title, href, source, description]) => ({ title, href, source, description }));
const guides = [
  { title: 'Rental safety and scam checker', href: '/trust-safety', source: 'TrustNest guide', description: 'Review warning signs for a rental offer.' },
  { title: 'Student accommodation', href: '/discover/students', source: 'TrustNest guide', description: 'Student rentals and institutional resources.' },
  { title: 'Moving budget calculator', href: '/budget', source: 'TrustNest tool', description: 'Estimate rent and moving expenses.' },
  { title: 'Affordable housing and cost rental', href: '/discover/external', source: 'TrustNest guide', description: 'Browse the Land Development Agency and rental providers.' },
];
const toRental = item => ({
  title: item.name, href: '/properties/' + item._id, source: item.is_demo ? 'Fictional local demo' : 'TrustNest listing',
  description: [item.location.city, item.location.county, rentalPrice(item.rates)].filter(Boolean).join(' · '),
});

async function businesses(term, offset, size, category, county) {
  if (!process.env.MONGODB_URI) return { total: 0, rows: [] };
  await connectDB();
  const query = {
    status: 'approved',
    ...(publicMarket() ? { marketApproved: true } : {}),
    ...(category ? { category, ...(county ? { county } : {}) } : { $or: ['name', 'description', 'category', 'county'].map(key => ({ [key]: term })) }),
  };
  const [total, results] = await Promise.all([
    LocalService.countDocuments(query).maxTimeMS(3000),
    LocalService.find(query).select('name county category website description').sort({ name: 1, _id: 1 }).skip(offset).limit(size).lean().maxTimeMS(3000),
  ]);
  return { total, rows: results.map(row => ({
    title: row.name, href: businessWebsite(row.website), source: 'TrustNest business submission', description: row.category + ' · ' + row.county + ' · ' + row.description,
  })) };
}

function ResultLink({ item }) {
  return item.href
    ? <Link className='break-words font-semibold text-brand-700 underline' href={item.href} {...(item.href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{item.title}</Link>
    : <strong>{item.title}</strong>;
}

export default async function SearchPage({ searchParams }) {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  const tab = typeof params.tab === 'string' && Object.hasOwn(sections, params.tab) ? params.tab : 'all';
  const view = ['list', 'table'].includes(params.view) ? params.view : 'grid';
  const page = tab !== 'all' && /^\d{1,3}$/.test(params.page ?? '') ? Math.min(200, Math.max(1, Number(params.page))) : 1;
  const sort = params.sort === 'oldest' ? 'oldest' : 'newest';
  const size = tab === 'all' ? 4 : 12;
  const offset = (page - 1) * size;
  const term = literalSearch(q);
  const intent = searchIntent(q);
  const localMatches = rows => rows.filter(item => term.test([item.title, item.source, item.description].join(' ')));
  const all = {};
  let unavailable = false;
  if (q) {
    const directoryMatches = intent.service ? sourceRows(trades).filter(item => item.source === 'Commercial marketplace' || item.source === 'Commercial directory' || literalSearch(intent.service === 'Gas installation' ? 'gas' : intent.service).test(item.source)) : localMatches(sourceRows(trades));
    const jobMatches = intent.jobs ? sourceRows(discovery.jobs.entries) : localMatches(sourceRows(discovery.jobs.entries));
    const resourceMatches = localMatches([...sourceRows([...discovery.resources.entries, ...discovery.insights.entries, ...discovery.students.entries, ...discovery.external.entries]), ...guides, ...places.map(place => ({ title: place.title, source: 'Location', href: '/locations/' + place.slug, description: 'Browse rentals and official local resources.' }))]);
    const filters = { ...intent.filters, location: intent.service || intent.jobs ? q : intent.keyword, page, pageSize: size, sort };
    const results = await Promise.allSettled([
      listRentals(filters), listRentals({ ...filters, propertyType: 'Private Room' }),
      businesses(term, Math.max(0, offset - directoryMatches.length), size, intent.service, intent.filters.county),
    ]);
    unavailable = results.some(result => result.status === 'rejected');
    const rentalGroup = index => results[index].status === 'fulfilled' ? { total: results[index].value.total, rows: results[index].value.properties.map(toRental) } : { total: null, rows: [] };
    const local = results[2].status === 'fulfilled' ? results[2].value : { total: null, rows: [] };
    all.properties = rentalGroup(0);
    all.rooms = rentalGroup(1);
    all.services = { total: local.total === null ? null : local.total + directoryMatches.length, rows: [...directoryMatches.slice(offset, offset + size), ...local.rows].slice(0, size) };
    all.jobs = { total: jobMatches.length, rows: jobMatches.slice(offset, offset + size) };
    all.resources = { total: resourceMatches.length, rows: resourceMatches.slice(offset, offset + size) };
  }
  const hrefFor = changes => '/search?' + new URLSearchParams({ q, tab, view, sort, ...changes });
  return <section className='mx-auto max-w-7xl px-4 py-10 sm:px-8'>
    <h1 className='mb-5 text-4xl font-bold text-brand-800'>Search TrustNest</h1>
    <GlobalSearch initial={q} tab={tab === 'all' ? undefined : tab} />
    {intent.terms.length > 0 && <p className='mt-3 text-sm text-slate-600'>Recognised search filters: {intent.terms.join(' · ')}</p>}
    {intent.unsupported && <p className='mt-1 text-sm text-slate-600'>Proximity and bills included are unavailable as filters. Check those details in each listing.</p>}
    <nav className='my-5 flex flex-wrap gap-2' aria-label='Search categories'>
      {Object.entries({ all: 'All', ...sections }).map(([key, label]) => <Link href={hrefFor({ tab: key })} aria-current={tab === key ? 'page' : undefined} key={key} className={'tn-button ' + (tab === key ? 'tn-primary' : 'tn-secondary')}>{label}{all[key]?.total != null ? ' (' + all[key].total + ')' : ''}</Link>)}
    </nav>
    {q && <nav className='my-4 flex flex-wrap gap-2' aria-label='Search display options'>
      {['grid', 'list', 'table'].map(mode => <Link key={mode} aria-current={view === mode ? 'page' : undefined} className='tn-button tn-secondary capitalize' href={hrefFor({ view: mode, page })}>{mode}</Link>)}
      <Link className='tn-button tn-secondary' href={hrefFor({ sort: sort === 'newest' ? 'oldest' : 'newest' })}>{sort === 'newest' ? 'Oldest rentals first' : 'Newest rentals first'}</Link>
      <Link className='tn-button tn-secondary' href='/search'>Clear search</Link>
    </nav>}
    {unavailable && <p role='status'>Some database-backed results are temporarily unavailable.</p>}
    {!q && <p className='text-slate-600'>Enter a county, trade, property keyword or resource name.</p>}
    {q && Object.keys(sections).filter(key => tab === key || (tab === 'all' && key !== 'rooms')).map(key => {
      const group = all[key];
      return <section className='my-8' key={key}>
        <h2 className='mb-3 text-xl font-bold text-brand-800'>{sections[key]} {group.total !== null && '(' + group.total + ')'}</h2>
        {group.rows.length === 0 ? <p className='text-slate-600'>{group.total === null ? 'This search group is unavailable.' : 'No results on this page.'}</p> : view === 'table' ? (
          <div className='tn-panel overflow-x-auto'><table className='w-full text-left text-sm'><caption className='sr-only'>{sections[key]} search results</caption>
            <thead><tr>{['Result', 'Source', 'Details'].map(label => <th className='border-b p-3' key={label} scope='col'>{label}</th>)}</tr></thead>
            <tbody>{group.rows.map((item, index) => <tr className='border-b' key={item.title + index}><td className='p-3'><ResultLink item={item} /></td><td className='p-3'>{item.source}</td><td className='p-3'>{item.description}</td></tr>)}</tbody>
          </table></div>
        ) : <ul className={view === 'grid' ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3' : 'grid gap-3'}>{group.rows.map((item, index) => <li className='tn-panel break-words p-4' key={item.title + index}>
          <p className='mb-1 text-xs font-semibold text-slate-600'>{item.source}</p><ResultLink item={item} /><p className='mt-2 text-sm text-slate-600'>{item.description}</p>
        </li>)}</ul>}
        {tab === 'all' && group.total > size && <Link className='mt-3 inline-block text-brand-700 underline' href={hrefFor({ tab: key })}>See all {sections[key].toLowerCase()}</Link>}
      </section>;
    })}
    {q && tab !== 'all' && (page > 1 || all[tab].total > page * size) && <nav className='flex gap-3' aria-label='Search pages'>
      {page > 1 && <Link className='tn-button tn-secondary' href={hrefFor({ page: page - 1 })}>Previous</Link>}
      <span className='self-center'>Page {page}</span>
      {page < 200 && all[tab].total > page * size && <Link className='tn-button tn-secondary' href={hrefFor({ page: page + 1 })}>Next</Link>}
    </nav>}
  </section>;
}
