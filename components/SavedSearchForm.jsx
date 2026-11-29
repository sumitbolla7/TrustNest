'use client';

import { useSession } from 'next-auth/react';
import WorkspaceForm from './WorkspaceForm';

export default function SavedSearchForm({ href }) {
  const { data: session } = useSession();
  if (!session?.user || session.user.role === 'admin') return null;
  return <WorkspaceForm action='search-save' data={{ href }} label='Save this search'>
    <label className='text-sm'>Search name<input className='tn-field' name='name' maxLength={60} required placeholder='e.g. Galway apartments' /></label>
  </WorkspaceForm>;
}
