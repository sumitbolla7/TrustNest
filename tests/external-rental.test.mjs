import { test } from 'node:test';
import assert from 'node:assert/strict';
import { externalRental, externalFreshness } from '../utils/externalRental.mjs';

const row = { source: 'daft', sourceId: '123456789', url: 'https://www.daft.ie/for-rent/apartment-synthetic/123456789', title: 'Synthetic unit test', county: 'Dublin', town: 'Dublin', type: 'Apartment', rent: 350, frequency: 'week', checkedOn: '2026-12-01', permission: 'Synthetic test reference' };

test('external import validates exact hosts, advertisement paths and provenance', () => {
  const normalize = value => externalRental(value, '2026-12-01');
  assert.equal(normalize(row).monthlyRent, 1516.67);
  for (const change of [{ url: 'https://www.daft.ie/property-for-rent/ireland' }, { url: 'https://www.daft.ie.example.org/for-rent/apartment-synthetic/123456789' }, { sourceId: '456' }, { permission: '' }, { status: 'active' }, { frequency: 'day' }, { checkedOn: '2026-12-02' }]) {
    assert.equal(normalize({ ...row, ...change }), null);
  }
});

test('public freshness excludes checks older than 14 days and expired advertisements', () => {
  const query = externalFreshness(new Date('2026-12-01T10:00:00Z'));
  assert.deepEqual(query.checkedOn, { $gte: '2026-11-17', $lte: '2026-12-01' });
  assert.deepEqual(query.$or[1], { expiresOn: { $gte: '2026-12-01' } });
});
