'use client';

import { useState } from 'react';
import { formatRent } from '@/utils/ireland.mjs';

const stores = ['Aldi', 'Lidl', 'Tesco', 'Dunnes Stores', 'SuperValu'];

export default function GroceryBasket() {
  const [totals, setTotals] = useState([]);
  function compare(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setTotals(stores.flatMap(store => {
      const value = form.get(store);
      return value === '' ? [] : [{ store, cents: Math.round(Number(value) * 100) }];
    }).sort((a, b) => a.cents - b.cents));
  }
  const cheapest = totals.filter(item => item.cents === totals[0]?.cents);
  return <section className='tn-panel mt-6 p-6'>
    <h2 className='text-2xl font-bold'>Compare your basket</h2>
    <p className='my-3'>Enter the checkout total for the same items and quantities at two or more stores. Include delivery or travel costs and discounts you can actually use.</p>
    <form onSubmit={compare} onReset={() => setTotals([])} className='grid gap-3 sm:grid-cols-3 lg:grid-cols-5'>
      {stores.map(store => <label key={store}>{store} (€)<input name={store} className='tn-field' type='number' inputMode='decimal' min='0' max='10000' step='0.01' /></label>)}
      <div className='flex flex-wrap gap-2 sm:col-span-3 lg:col-span-5'><button className='tn-button tn-primary'>Compare totals</button><button type='reset' className='tn-button tn-secondary'>Clear totals</button></div>
    </form>
    <div aria-live='polite'>
      {totals.length === 1 && <p className='mt-3'>Enter at least two totals to compare.</p>}
      {totals.length > 1 && <><p className='mt-3 font-semibold'>Lowest entered total: {cheapest.map(item => item.store).join(' and ')}</p>
        <ol className='mt-2 list-decimal pl-5'>{totals.map(({ store, cents }) => <li key={store}>{store} · {formatRent(cents / 100)}</li>)}</ol></>}
    </div>
  </section>;
}
