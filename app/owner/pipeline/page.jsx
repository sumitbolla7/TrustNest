import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Types } from 'mongoose';
import connectDB from '@/config/database';
import { Conversation } from '@/models/Marketplace';
import Property from '@/models/Property';
import { getSessionUser } from '@/utils/getSessionUser';
import { enquiryStage, enquiryStages, enquiryTransitions, validEnquiryStage } from '@/utils/crm.mjs';
import { literalSearch } from '@/utils/security.mjs';
import WorkspaceForm from '@/components/WorkspaceForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Enquiry pipeline | TrustNest', robots: { index: false, follow: false } };

function Record({ item, name }) {
  const stage = enquiryStage(item);
  return <article className='tn-panel grid gap-2 p-4'>
    <Link className='break-words font-semibold text-brand-700 underline' href={'/dashboard/conversations/' + item._id}>{name ?? 'Unavailable rental'}</Link>
    <p className='text-sm'>{enquiryStages[stage]} · {item.priority === 'high' ? 'High priority' : 'Normal priority'}</p>
    {item.followUp && <p className='text-sm'>Follow-up <time dateTime={item.followUp}>{item.followUp}</time></p>}
    <details><summary className='cursor-pointer text-sm font-semibold'>Update and history</summary>
      <WorkspaceForm action='enquiry-stage' data={{ id: String(item._id), from: stage }} label='Save pipeline update'>
        <label>Stage<select className='tn-field' name='stage' defaultValue={stage}>{[stage, ...enquiryTransitions(stage)].map(value => <option value={value} key={value}>{enquiryStages[value]}</option>)}</select></label>
        <label>Priority<select className='tn-field' name='priority' defaultValue={item.priority ?? 'normal'}><option value='normal'>Normal</option><option value='high'>High</option></select></label>
        <label>Follow-up date<input className='tn-field' type='date' name='followUp' defaultValue={item.followUp ?? ''} /></label>
        <label>Internal note<textarea className='tn-field' name='note' maxLength={400} /></label>
      </WorkspaceForm>
      <ol className='space-y-2 text-sm'>{(item.stageHistory ?? []).slice().reverse().map((event, index) => <li className='break-words' key={String(event.at) + index}>
        <time dateTime={new Date(event.at).toISOString()}>{new Date(event.at).toLocaleDateString('en-IE', { timeZone: 'Europe/Dublin' })}</time> · {enquiryStages[event.to]}{event.note && ' · ' + event.note}
      </li>)}</ol>
    </details>
  </article>;
}

export default async function OwnerPipeline({ searchParams }) {
  const session = await getSessionUser();
  if (!session) redirect('/account');
  if (session.user.role !== 'landlord') redirect('/unauthorized');
  const { q: raw, view: mode, stage: rawStage, page: rawPage } = await searchParams;
  const q = typeof raw === 'string' ? raw.trim().slice(0, 80) : '';
  const view = ['list', 'table'].includes(mode) ? mode : 'board';
  const stage = validEnquiryStage(rawStage) ? rawStage : '';
  const page = typeof rawPage === 'string' && /^\d{1,3}$/.test(rawPage) ? Math.min(100, Math.max(1, Number(rawPage))) : 1;
  const size = 24;
  let rows, names, counts, count;
  try {
    await connectDB();
    const landlord = new Types.ObjectId(session.userId);
    const match = { landlord };
    if (q) match.property = { $in: await Property.distinct('_id', { owner: landlord, name: literalSearch(q) }).maxTimeMS(3000) };
    const filtered = { ...match, ...(stage ? { enquiryStage: stage === 'new' ? { $in: ['new', null] } : stage } : {}) };
    const [enquiries, buildings, aggregates, total] = await Promise.all([
      Conversation.find(filtered).select('property enquiryStage priority followUp stageHistory').sort({ updatedAt: -1, _id: -1 }).skip((page - 1) * size).limit(size).lean().maxTimeMS(3000),
      Property.find({ owner: landlord }).select('name').lean().maxTimeMS(3000),
      Conversation.aggregate([{ $match: match }, { $group: { _id: { $ifNull: ['$enquiryStage', 'new'] }, count: { $sum: 1 } } }]).option({ maxTimeMS: 3000 }),
      Conversation.countDocuments(filtered).maxTimeMS(3000),
    ]);
    rows = enquiries;
    names = new Map(buildings.map(item => [String(item._id), item.name]));
    counts = Object.fromEntries(aggregates.map(item => [item._id, item.count]));
    count = total;
  } catch {
    return <p role='alert' className='p-8'>The enquiry pipeline is temporarily unavailable.</p>;
  }
  const renderRecord = item => <Record key={String(item._id)} item={item} name={names.get(String(item.property))} />;
  const href = next => '/owner/pipeline?' + new URLSearchParams({ q, view, stage, page: next });
  return <section className='mx-auto max-w-screen-2xl px-4 py-9 sm:px-8'>
    <Link href='/owner' className='text-brand-700 underline'>Back to owner centre</Link>
    <h1 className='my-4 text-3xl font-bold text-brand-800'>Rental enquiry pipeline</h1>
    <p className='mb-4 text-sm text-slate-600'>Track your enquiries and follow-ups. Notes are private to this owner workspace.</p>
    <form action='/owner/pipeline' className='tn-panel mb-5 flex flex-wrap items-end gap-3 p-4'>
      <label>Property search<input name='q' type='search' maxLength={80} defaultValue={q} className='tn-field' /></label>
      <label>Stage<select name='stage' className='tn-field' defaultValue={stage}><option value=''>All stages</option>{Object.entries(enquiryStages).map(([key,label]) => <option value={key} key={key}>{label}</option>)}</select></label>
      <label>View<select name='view' className='tn-field' defaultValue={view}><option value='board'>Board</option><option value='list'>List</option><option value='table'>Table</option></select></label>
      <button className='tn-button tn-primary'>Apply</button>
    </form>
    <p className='mb-3 text-sm'>{count} enquiries match</p>
    {view === 'board' ? <div className='flex max-w-full gap-3 overflow-x-auto pb-4' tabIndex={0} role='region' aria-label='Enquiry stage board'>
      {Object.entries(enquiryStages).filter(([key]) => !stage || key === stage).map(([key, label]) => <section className='w-64 shrink-0 rounded-xl bg-brand-100 p-3' key={key}>
        <h2 className='mb-3 font-semibold'>{label} ({counts[key] ?? 0})</h2>
        <div className='grid gap-3'>{rows.filter(item => enquiryStage(item) === key).map(renderRecord)}</div>
      </section>)}
    </div> : view === 'table' ? <div className='tn-panel overflow-x-auto'><table className='w-full text-left text-sm'>
      <caption className='sr-only'>Owner enquiry records</caption><thead><tr><th scope='col' className='p-3'>Stage</th><th scope='col' className='p-3'>Follow-up</th><th scope='col' className='p-3'>Enquiry</th></tr></thead>
      <tbody>{rows.map(item => <tr key={String(item._id)} className='border-t'><td className='p-3'>{enquiryStages[enquiryStage(item)]}</td><td className='p-3'>{item.followUp || '—'}</td><td className='p-3'>{renderRecord(item)}</td></tr>)}</tbody>
    </table></div> : <div className='grid gap-3 sm:grid-cols-2'>{rows.map(renderRecord)}</div>}
    {(page > 1 || count > page * size) && <nav className='mt-4 flex gap-3' aria-label='Enquiry pages'>
      {page > 1 && <Link className='tn-button tn-secondary' href={href(page - 1)}>Previous</Link>}
      {page < 100 && count > page * size && <Link className='tn-button tn-secondary' href={href(page + 1)}>Next</Link>}
    </nav>}
  </section>;
}
