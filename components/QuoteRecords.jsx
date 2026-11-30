import WorkspaceForm from './WorkspaceForm';
import { quoteStages, quoteTransitions } from '@/utils/quotes.mjs';
import { formatRent } from '@/utils/ireland.mjs';

export default function QuoteRecords({ records, names, side }) {
  if (!records.length) return <p className='text-slate-600'>No quote requests yet.</p>;
  return <ul className='grid gap-4 sm:grid-cols-2'>{records.map(item => <li key={String(item._id)} className='tn-panel grid gap-2 p-5'>
    <h3 className='text-xl font-bold text-brand-800'>{names.get(String(item.service)) ?? 'Business unavailable'}</h3>
    <p className='text-sm font-semibold'>{quoteStages[item.status]}</p>
    <p className='break-words text-sm'>{[item.town, item.county].filter(Boolean).join(', ')}</p>
    <p className='whitespace-pre-line break-words'>{item.detail}</p>
    {item.preferredDate && <p>Preferred date <time dateTime={item.preferredDate}>{item.preferredDate}</time></p>}
    {item.appointmentDate && <p>Scheduled date <time dateTime={item.appointmentDate}>{item.appointmentDate}</time></p>}
    {item.budgetCents > 0 && <p>Budget estimate {formatRent(item.budgetCents / 100)}</p>}
    {item.amountCents > 0 && <p>Provider quote {formatRent(item.amountCents / 100)}</p>}
    {!!item.activity?.length && <details>
      <summary className='cursor-pointer font-semibold'>Shared activity</summary>
      <ol className='mt-2 grid gap-2 text-sm'>{[...item.activity].reverse().map((entry, index) => <li className='break-words' key={index}>{quoteStages[entry.status]} · {entry.side}{entry.note && ' · ' + entry.note}</li>)}</ol>
    </details>}
    {quoteTransitions(side, item.status).map(stage => <details key={stage}>
      <summary className='cursor-pointer text-sm font-semibold'>{quoteStages[stage]}</summary>
      <WorkspaceForm action='quote-update' data={{ id: String(item._id), side, from: item.status, stage }} label={stage === 'accepted' ? 'Accept quote' : 'Save update'}>
        {stage === 'quote-submitted' && <label>Amount (€)<input className='tn-field' name='amount' type='number' min='0.01' max='99999.99' step='0.01' required /></label>}
        {stage === 'scheduled' && <label>Appointment date<input className='tn-field' name='appointmentDate' type='date' required /></label>}
        <label>Optional note<textarea className='tn-field' name='note' maxLength={600} /></label>
      </WorkspaceForm>
    </details>)}
  </li>)}</ul>;
}
