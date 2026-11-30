import { counties, validCalendarDate } from './marketplace.mjs';
import { rentalTypes } from './ireland.mjs';

const sources = {
  daft: { name: 'Daft.ie', host: 'www.daft.ie', path: /^\/(?:for-rent|sharing)\/[a-z0-9-]+\/\d+\/?$/i },
  rent: { name: 'Rent.ie', host: 'www.rent.ie', path: /^\/(?:houses-to-let|rooms-to-rent)\/[a-z0-9-]+\/\d+\/?$/i },
};
const fields = ['source', 'sourceId', 'url', 'title', 'county', 'town', 'type', 'rent', 'frequency', 'checkedOn', 'permission', 'expiresOn'];
const text = (input, limit) => typeof input === 'string' && input.trim().length <= limit ? input.trim() : '';

export function externalRental(value, today = new Date().toISOString().slice(0, 10)) {
  if (!value || Array.isArray(value) || typeof value !== 'object' || Object.keys(value).some(key => !fields.includes(key))) return null;
  const { source, county, type, rent, frequency, checkedOn, expiresOn } = value;
  if (typeof source !== 'string' || !Object.hasOwn(sources, source) || !counties.includes(county) || !rentalTypes.includes(type)) return null;
  const rule = sources[source];
  const sourceId = text(value.sourceId, 20);
  const title = text(value.title, 150), town = text(value.town, 80), permission = text(value.permission, 300);
  const address = text(value.url, 500);
  if (!/^\d+$/.test(sourceId) || !title || !town || !permission || !address ||
      !Number.isFinite(rent) || rent <= 0 || rent > 100000 || !['week', 'month'].includes(frequency) ||
      typeof checkedOn !== 'string' || !validCalendarDate(checkedOn) || checkedOn > today ||
      (expiresOn !== undefined && (typeof expiresOn !== 'string' || !validCalendarDate(expiresOn) || expiresOn <= checkedOn))) return null;
  try {
    const url = new URL(address);
    if (url.protocol !== 'https:' || url.hostname !== rule.host || url.username || url.password || url.port || url.search || url.hash ||
        !rule.path.test(url.pathname) || url.pathname.replace(/\/$/, '').split('/').at(-1) !== sourceId) return null;
    return { source, sourceId, provider: rule.name, url: url.href, title, county, town, type, rent, frequency, currency: 'EUR',
      monthlyRent: Math.round(rent * (frequency === 'week' ? 52 / 12 : 1) * 100) / 100, checkedOn, permission, ...(expiresOn ? { expiresOn } : {}) };
  } catch {
    return null;
  }
}

export function externalFreshness(now = new Date()) {
  return {
    checkedOn: { $gte: new Date(now.getTime() - 14 * 86400000).toISOString().slice(0, 10), $lte: now.toISOString().slice(0, 10) },
    $or: [{ expiresOn: { $exists: false } }, { expiresOn: { $gte: now.toISOString().slice(0, 10) } }],
  };
}
