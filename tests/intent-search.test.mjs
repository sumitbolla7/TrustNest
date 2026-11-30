import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchIntent } from '../utils/intentSearch.mjs';
import { recommendation } from '../utils/recommendations.mjs';

test('natural-language search identifies budgets and recognised listing attributes', () => {
  const parsed = searchIntent('Two bedroom apartment in Dublin under 1800 euro');
  assert.deepEqual(parsed.filters, { county: 'Dublin', propertyType: 'Apartment', beds: 2, maxRent: 1800 });
  assert.equal(parsed.keyword, undefined);
  assert.equal(searchIntent('Cork Georgian').keyword, 'Georgian');
  assert.equal(searchIntent('Electrician in Cork').service, 'Electrical');
  assert.equal(searchIntent('Student accommodation with bills included').unsupported, true);
});

test('recommendations never infer missing rent, dates or amenities', () => {
  const rental = { location: { county: 'Galway' }, beds: 2, amenities: ['Parking'] };
  assert.deepEqual(recommendation(rental, { county: 'Galway', beds: 2, maxRent: 1500, availableBy: '2027-01-10', amenities: ['Parking', 'Step-free access'] }),
    ['Matches your preferred county', 'Matches your preferred bedrooms', 'Parking']);
});
