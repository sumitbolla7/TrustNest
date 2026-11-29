'use client';

import { useState } from 'react';
import { rentalSafetySources } from '@/config/discovery.mjs';

const checks = [
  'The advertiser wants payment before a viewing',
  'The advertiser refuses or cannot arrange a viewing',
  'The rent seems unusually low for comparable properties',
  'The website or contact details are difficult to verify',
  'The advertiser pressures me to act immediately',
  'The advertiser insists on moving the conversation to an unfamiliar channel',
  'The listing lacks basic details or proof of authority to advertise',
];

export default function TrustSafety() {
  const [signals, setSignals] = useState(null);
  function assess(event) {
    event.preventDefault();
    const selected = new FormData(event.currentTarget).getAll('signal');
    setSignals(checks.filter((_, index) => selected.includes(String(index))));
  }
  return <section className='mx-auto max-w-3xl px-4 py-12 sm:px-8'>
    <h1 className='text-4xl font-bold text-brand-800'>Rental scam checker</h1>
    <p className='mt-3 text-slate-600'>Review the warning signs you have noticed. This checklist cannot determine whether an offer is genuine. Your answers stay in this browser tab.</p>
    <form onSubmit={assess} className='tn-panel mt-6 p-6'>
      <fieldset className='grid gap-4'><legend className='mb-4 font-bold'>Which signs have you noticed?</legend>
      {checks.map((label, index) => <label key={label} className='flex gap-3'><input type='checkbox' name='signal' value={index} className='accent-brand-700' /><span>{label}</span></label>)}
      </fieldset>
      <button className='tn-button tn-primary mt-5'>Review selected signs</button>
    </form>
    {signals !== null && <section className='tn-panel mt-6 p-6' aria-live='polite'>
      <h2 className='text-xl font-bold'>{signals.length ? 'Pause and verify the offer' : 'No warning signs selected'}</h2>
      {signals.length > 0 && <ul className='my-2 list-disc pl-5'>{signals.map(signal => <li key={signal}>{signal}</li>)}</ul>}
      <p className='mt-3'>Check the original advertisement, arrange a viewing and verify who is authorised to let the property. TrustNest does not collect deposits.</p>
    </section>}
    <ul className='mt-6 flex flex-wrap gap-4'>{rentalSafetySources.map(([name, href]) => <li key={href}><a className='text-brand-700 underline' href={href} target='_blank' rel='noopener noreferrer'>{name}</a></li>)}</ul>
  </section>;
}
