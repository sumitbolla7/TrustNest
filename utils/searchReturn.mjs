import { listingFilters } from './marketplace.mjs';

export function searchReturn(value, fallback = '/properties') {
  if (typeof value !== 'string' || value.length > 2000 || !value.startsWith('/') || value.startsWith('//')) return fallback;
  try {
    const url = new URL(value, 'https://trustnest.invalid');
    if (url.origin !== 'https://trustnest.invalid' || !['/properties', '/properties/demo'].includes(url.pathname) || url.hash) return fallback;
    listingFilters(url.searchParams);
    return url.pathname + url.search;
  } catch {
    return fallback;
  }
}

export function savedSearchHref(value) {
  const path = searchReturn(value, null);
  if (!path) return null;
  const url = new URL(path, 'https://trustnest.invalid');
  if (url.pathname !== '/properties') return null;
  url.searchParams.delete('page');
  url.searchParams.delete('pageSize');
  for (const [key, input] of [...url.searchParams]) {
    if (key !== 'amenity' && !input.trim()) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.pathname + url.search;
}
