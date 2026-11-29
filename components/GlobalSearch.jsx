'use client';

import { useId, useState } from 'react';
import { Search } from 'lucide-react';
import { counties } from '@/utils/marketplace.mjs';

const storageKey = 'trustnest-searches';
const suggestions = [...counties, 'Student accommodation', 'Electrician', 'Rental safety', 'Moving', 'Cost rental'];

function readRecent() {
  try {
    const entries = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(entries) ? entries.filter(value => typeof value === 'string').slice(0, 5) : [];
  } catch {
    return [];
  }
}

export default function GlobalSearch({ initial = '', tab }) {
  const id = useId();
  const [recent, setRecent] = useState([]);
  function remember(event) {
    const value = new FormData(event.currentTarget).get('q')?.trim();
    if (!value) return;
    try { localStorage.setItem(storageKey, JSON.stringify([...new Set([value, ...readRecent()])].slice(0, 5))); } catch {}
  }

  return <form action='/search' className='flex w-full min-w-0 items-end gap-2' onSubmit={remember} role='search' aria-label='Search TrustNest'>
    {tab && <input type='hidden' name='tab' value={tab} />}
    <label className='min-w-0 grow'>
      <span className='sr-only'>Search TrustNest</span>
      <input className='tn-field' type='search' name='q' list={id} maxLength={100} defaultValue={initial} onFocus={() => setRecent(readRecent())} placeholder='Search rentals, trades, jobs or resources' />
    </label>
    <datalist id={id}>{[...new Set([...recent, ...suggestions])].map(value => <option key={value} value={value} />)}</datalist>
    <button className='tn-button tn-primary' aria-label='Search'><Search size={16} aria-hidden /><span className='hidden sm:inline'>Search</span></button>
  </form>;
}
