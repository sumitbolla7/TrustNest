import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/utils/getSessionUser';
import connectDB from '@/config/database';
import User from '@/models/User';
import Property from '@/models/Property';
import { Conversation, Viewing, Verification, ScamReport, LocalService, RentalApplication } from '@/models/Marketplace';
import { enquiryStages } from '@/utils/crm.mjs';
import { validCalendarDate } from '@/utils/marketplace.mjs';

export const dynamic = 'force-dynamic';

const ranges = { today: 'Today', week: 'Last seven days', month: 'Last 30 days', quarter: 'Last 90 days', custom: 'Custom' };
const metrics = [
  ['Registrations', User, '$role', { deleted: { $ne: true } }, 'tenant'],
  ['Owner properties', Property, '$status', { is_demo: { $ne: true } }, 'legacy'],
  ['Rental enquiries', Conversation, '$enquiryStage', {}, 'new'],
  ['Viewing requests', Viewing, '$status', {}, 'unknown'],
  ['Rental applications', RentalApplication, '$status', {}, 'unknown'],
  ['Owner verification', Verification, '$status', {}, 'unknown'],
  ['Service moderation', LocalService, '$status', {}, 'unknown'],
  ['Scam reports', ScamReport, '$status', {}, 'unknown'],
];

function day(value) {
  return typeof value === 'string' && validCalendarDate(value) ? new Date(value + 'T00:00:00Z') : null;
}

export default async function Operations({ searchParams }) {
  const session = await getSessionUser();
  if (!session) redirect('/account');
  if (session.user.role !== 'admin') redirect('/unauthorized');
  const { range: rawRange, from, to } = await searchParams;
  const range = typeof rawRange === 'string' && Object.hasOwn(ranges, rawRange) ? rawRange : 'month';
  const today = day(new Date().toISOString().slice(0, 10));
  const days = { today: 1, week: 7, month: 30, quarter: 90 };
  const start = range === 'custom' ? day(from) : new Date(today.getTime() - (days[range] - 1) * 86400000);
  const endDay = range === 'custom' ? day(to) : today;
  const end = endDay ? new Date(endDay.getTime() + 86400000) : null;
  const invalid = !start || !end || end <= start || end - start > 366 * 86400000;
  let rows, unavailable;
  if (!invalid) {
    try {
      await connectDB();
      rows = await Promise.all(metrics.map(async ([label, model, field, filter, defaultValue]) => ({
        label, stages: await model.aggregate([
          { $match: { ...filter, createdAt: { $gte: start, $lt: end } } },
          { $group: { _id: { $ifNull: [field, defaultValue] }, count: { $sum: 1 } } },
          { $sort: { count: -1, _id: 1 } },
        ]).option({ maxTimeMS: 3000 }),
      })));
    } catch {
      unavailable = true;
    }
  }
  return <section className='mx-auto max-w-6xl px-4 py-9 sm:px-8'>
    <Link href='/dashboard/admin' className='text-brand-700 underline'>Back to administration</Link>
    <h1 className='my-4 text-3xl font-bold text-brand-800'>Marketplace operations</h1>
    <p className='mb-4 text-sm text-slate-600'>Records created in the selected UTC date range, grouped by their current status. Totals exclude fictional property records.</p>
    <form action='/dashboard/admin/operations' className='tn-panel flex flex-wrap items-end gap-3 p-5'>
      <label>Period<select name='range' defaultValue={range} className='tn-field'>{Object.entries(ranges).map(([key,label]) => <option value={key} key={key}>{label}</option>)}</select></label>
      <label>Custom start<input className='tn-field' type='date' name='from' defaultValue={typeof from === 'string' ? from : ''} /></label>
      <label>Custom end<input className='tn-field' type='date' name='to' defaultValue={typeof to === 'string' ? to : ''} /></label>
      <button className='tn-button tn-primary'>Apply period</button>
    </form>
    {invalid && <p className='mt-4' role='alert'>Choose a valid custom date range of up to 366 days.</p>}
    {unavailable && <p className='mt-4' role='alert'>Operations data is temporarily unavailable.</p>}
    {rows && <div className='mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>{rows.map(({ label, stages }) => <article key={label} className='tn-panel p-5'>
      <h2 className='font-semibold text-brand-800'>{label}</h2>
      <p className='my-2 text-3xl font-bold'>{stages.reduce((sum, stage) => sum + stage.count, 0)}</p>
      {stages.length > 0 && <dl className='text-sm'>{stages.map(stage => <div key={stage._id} className='flex justify-between gap-2 border-t py-1'>
        <dt className='break-words capitalize'>{label === 'Rental enquiries' ? enquiryStages[stage._id] ?? stage._id : stage._id}</dt><dd>{stage.count}</dd>
      </div>)}</dl>}
    </article>)}</div>}
  </section>;
}
