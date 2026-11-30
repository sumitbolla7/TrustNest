import { normaliseTown } from './marketplace.mjs';

export function recommendation(item, preferences) {
  const reasons = [];
  if (preferences.county && item.location?.county === preferences.county) reasons.push('Matches your preferred county');
  if (preferences.town && normaliseTown(item.location?.city ?? '') === preferences.town) reasons.push('Matches your preferred town');
  if (preferences.maxRent && item.rates?.monthly > 0 && item.rates.monthly <= preferences.maxRent) reasons.push('Within your monthly budget');
  if (preferences.propertyType && preferences.propertyType === item.type) reasons.push('Matches your preferred property type');
  if (preferences.beds !== undefined && item.beds === preferences.beds) reasons.push('Matches your preferred bedrooms');
  if (preferences.baths !== undefined && item.baths === preferences.baths) reasons.push('Matches your preferred bathrooms');
  if (preferences.furnishing && item.furnishing === preferences.furnishing) reasons.push('Matches your furnishing preference');
  if (preferences.availableBy && item.availability && item.availability <= preferences.availableBy) reasons.push('Available by your move-in date');
  for (const amenity of preferences.amenities ?? []) if (item.amenities?.includes(amenity)) reasons.push(amenity);
  return reasons;
}
