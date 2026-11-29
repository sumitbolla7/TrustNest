import Link from 'next/link';
import PropertyImage from './PropertyImage';
import { formatAvailability } from '@/utils/marketplace.mjs';
import { formatRent } from '@/utils/ireland.mjs';

export default function PropertyTable({ properties, sample, from }) {
  return <div className='tn-panel overflow-x-auto'>
    <table className='w-full text-left text-sm'><caption className='sr-only'>Rental properties</caption>
      <thead><tr>{['Photo', 'Property', 'Location', 'Monthly rent', 'Beds', 'Type', 'Source', 'Availability', 'Action'].map(label => <th className='border-b p-3' key={label} scope='col'>{label}</th>)}</tr></thead>
      <tbody>{properties.map(property => {
        const query = new URLSearchParams({ from, ...(sample ? { sample: '1' } : {}) });
        return <tr key={property._id} className='border-b align-middle'>
          <td className='p-3'><PropertyImage src={property.images?.[0]} alt={property.imageAlt ?? 'Rental photo'} width={96} height={64} className='h-16 w-24 min-w-24 rounded object-cover' /></td>
          <th scope='row' className='min-w-36 p-3'>{property.name}</th><td className='p-3'>{[property.location.city, property.location.county].filter(Boolean).join(', ')}</td>
          <td className='whitespace-nowrap p-3'>{property.rates?.monthly ? formatRent(property.rates.monthly) : 'Not supplied'}</td><td className='p-3'>{property.beds ?? '—'}</td><td className='p-3'>{property.type}</td>
          <td className='p-3'>{property.is_demo ? 'Fictional demo' : 'TrustNest listing'}</td><td className='p-3'>{formatAvailability(property.availability)}</td>
          <td className='p-3'><Link className='whitespace-nowrap text-brand-700 underline' href={'/properties/' + property._id + '?' + query}>View details</Link></td>
        </tr>;
      })}</tbody>
    </table>
  </div>;
}
