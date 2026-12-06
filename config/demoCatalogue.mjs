import { demoListings } from './demoListings.mjs';

const categories = [
  { type: 'House', label: 'House', baseRent: 1050 },
  { type: 'Private Room', label: 'Private room', baseRent: 490 },
];

export const demoCatalogue = categories.flatMap(({ type, label, baseRent }, group) => {
  const references = demoListings.filter(item => item.type === type);
  return Array.from({ length: 100 }, (_, index) => {
    const reference = references[index % references.length];
    const location = demoListings[index % demoListings.length].location;
    const number = index + 1;
    return {
      ...reference,
      _id: 'ad14' + (group * 100 + number).toString(16).padStart(20, '0'),
      demoKey: 'catalogue-' + group + '-' + number,
      location,
      name: `Demo ${label.toLowerCase()} ${number} in ${location.city}`,
      description: 'Fictional rental for TrustNest testing. Rent, availability and photographs are illustrative.',
      rates: { monthly: baseRent + (index * 47) % 700 + (location.county === 'Dublin' ? 250 : 0) },
      is_featured: index < 3,
    };
  });
});
