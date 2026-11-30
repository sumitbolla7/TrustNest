import { counties } from './marketplace.mjs';

const words = { one: 1, two: 2, three: 3, four: 4, five: 5 };
const towns = ['athlone', 'drogheda', 'dundalk'];
const propertyTypes = [
  [/\bprivate rooms?\b/i, 'Private Room'],
  [/\bshared (?:rooms?|accommodation)\b/i, 'Shared Accommodation'],
  [/\bstudent (?:rooms?|accommodation|housing)\b/i, 'Student Accommodation'],
  [/\b(?:apartments?|flats?)\b/i, 'Apartment'],
  [/\bhouses?\b/i, 'House'],
  [/\bstudios?\b/i, 'Studio'],
];
const services = [
  [/\b(?:electricians?|electrical)\b/i, 'Electrical'],
  [/\b(?:plumbers?|plumbing)\b/i, 'Plumbing'],
  [/\b(?:gas installers?|gas installation)\b/i, 'Gas installation'],
  [/\b(?:cleaners?|cleaning)\b/i, 'Cleaning'],
  [/\b(?:movers?|removals|moving)\b/i, 'Moving'],
  [/\b(?:locksmiths?)\b/i, 'Locksmith'],
];

export function searchIntent(q) {
  const filters = {};
  const terms = [];
  const county = counties.find(name => new RegExp('\\b' + name + '\\b', 'i').test(q));
  const town = towns.find(name => new RegExp('\\b' + name + '\\b', 'i').test(q));
  if (county) {
    filters.county = county;
    terms.push(county);
  } else if (town) {
    filters.town = town;
    terms.push(town);
  }
  const type = propertyTypes.find(([pattern]) => pattern.test(q));
  if (type) {
    filters.propertyType = type[1];
    terms.push(type[1]);
  }
  const beds = /\b(one|two|three|four|five|\d{1,2})[- ]+(?:bedrooms?|beds?)\b/i.exec(q);
  if (beds) {
    filters.beds = words[beds[1].toLowerCase()] ?? Number(beds[1]);
    terms.push(filters.beds + ' bedrooms');
  }
  const amount = /\b(?:under|up to|max(?:imum)?)\s*€?\s*(\d{1,3}(?:,\d{3})+|\d{1,6})\b/i.exec(q);
  if (amount) {
    const value = Number(amount[1].replaceAll(',', ''));
    if (value >= 1 && value <= 100000) {
      filters.maxRent = value;
      terms.push('Up to €' + value.toLocaleString('en-IE'));
    }
  }
  const service = services.find(([pattern]) => pattern.test(q))?.[1];
  if (service) terms.push(service);
  const jobs = /\b(?:jobs?|vacancies|employment)\b/i.test(q);
  const unsupported = /\bbills included\b|\bnear\b/i.test(q);
  let keyword = q;
  if (Object.keys(filters).length) {
    if (county || town) keyword = keyword.replace(new RegExp('\\b' + (county ?? town) + '\\b', 'i'), ' ');
    if (type) keyword = keyword.replace(type[0], ' ');
    if (beds) keyword = keyword.replace(beds[0], ' ');
    if (filters.maxRent && amount) keyword = keyword.replace(amount[0], ' ');
    keyword = keyword.replace(/\bnear\b.*/i, ' ').replace(/\bbills included\b/gi, ' ')
      .replace(/\b(?:in|with|euro|euros|eur|per month|monthly|rentals?)\b/gi, ' ').replace(/\s+/g, ' ').trim() || undefined;
  }
  return { filters, keyword, terms, service, jobs, unsupported };
}
