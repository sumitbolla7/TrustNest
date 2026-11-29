'use client';

import { useState } from 'react';

const fields = ['Monthly income', 'Monthly rent', 'Electricity', 'Heating', 'Internet', 'Transport', 'Food', 'Other expenses', 'Deposit'];
const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });

export default function BudgetPage() {
  const [estimate, setEstimate] = useState(null);
  function calculate(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const [income, rent, ...costs] = fields.map(field => Math.round(Number(form.get(field)) * 100));
    const deposit = costs.pop();
    const monthly = rent + costs.reduce((total, cost) => total + cost, 0);
    setEstimate({ monthly, remaining: income - monthly, upfront: rent + deposit, percentage: income ? (rent / income * 100).toFixed(1) + '%' : 'Unavailable with zero income' });
  }
  return <section className='mx-auto max-w-3xl px-4 py-12 sm:px-8'>
    <h1 className='text-4xl font-bold text-brand-800'>Rental affordability calculator</h1>
    <p className='mt-3 text-slate-600'>Estimate your own costs in euros. Values stay on this page. Results are estimates and do not constitute financial advice.</p>
    <form onSubmit={calculate} className='tn-panel mt-6 grid gap-4 p-6 sm:grid-cols-2'>
      {fields.map(field => <label key={field}>{field}<input className='tn-field' type='number' name={field} min='0' max='1000000' step='0.01' placeholder='0.00' /></label>)}
      <button className='tn-button tn-primary self-end'>Calculate costs</button>
    </form>
    {estimate && <dl className='tn-panel mt-6 grid gap-4 p-6 sm:grid-cols-2' aria-live='polite'>{[
      ['Monthly expenditure', euro.format(estimate.monthly / 100)], ['Remaining monthly income', euro.format(estimate.remaining / 100)],
      ['Upfront rent and deposit', euro.format(estimate.upfront / 100)], ['Income spent on rent', estimate.percentage],
    ].map(([label, value]) => <div key={label}><dt className='text-slate-600'>{label}</dt><dd className='text-xl font-bold'>{value}</dd></div>)}</dl>}
  </section>;
}
