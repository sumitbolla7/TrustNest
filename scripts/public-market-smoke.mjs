import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';
import { MongoClient, ObjectId } from 'mongodb';
import { demoListings } from '../config/demoListings.mjs';
import { demoCatalogue } from '../config/demoCatalogue.mjs';

const base = process.env.TRUSTNEST_TEST_MONGO;
if (!/^mongodb:\/\/127\.0\.0\.1:\d{1,5}$/.test(base ?? '')) throw new Error('Use a dedicated loopback MongoDB daemon.');
const database = 'trustnest_demo_market_' + new ObjectId().toHexString();
const port = process.env.TRUSTNEST_MARKET_TEST_PORT ?? '3197';
if (!/^\d{4,5}$/.test(port) || Number(port) > 65535) throw new Error('Use a valid loopback test port.');
const origin = 'http://127.0.0.1:' + port;
const starter = {
  name: 'Synthetic market regression', type: 'House', owner: new ObjectId(),
  location: { city: 'Dublin', county: 'Dublin', street: 'Private test street' }, rates: { monthly: 1250 },
};
const live = new ObjectId(), demo = new ObjectId(), pending = new ObjectId(), old = new ObjectId();
const dbClient = new MongoClient(base, { serverSelectionTimeoutMS: 3000 });
const collections = dbClient.db(database);
let server;

try {
  for (const connected of [false, true]) {
    if (connected) await collections.collection('properties').insertMany([
      { ...starter, _id: live, is_demo: false, status: 'active', marketApproved: true },
      { ...starter, _id: demo, is_demo: true, status: 'active', marketApproved: true },
      { ...starter, _id: pending, is_demo: false, status: 'pending', marketApproved: true },
      { ...starter, _id: old, is_demo: false, status: 'active' },
    ]);
    server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', port], {
      stdio: 'inherit',
      env: { ...process.env, MONGODB_URI: connected ? base + '/' + database : '', NEXTAUTH_SECRET: '', NEXTAUTH_URL: origin, TRUSTNEST_PUBLIC_MARKET: 'true' },
    });
    let home;
    for (let i = 0; i < 40; i++) {
      if (server.exitCode !== null) throw new Error('Market test server stopped unexpectedly.');
      home = await fetch(origin).catch(() => null);
      if (home) break;
      await wait(400);
    }
    assert.equal(home?.status, 200);
    const html = await home.text();
    assert.match(html, /Find your home. Discover your Ireland/);
    assert.doesNotMatch(html, /Listings and photographs are illustrative/);
    const api = await fetch(origin + '/api/properties').then(response => response.json());
    assert.equal(api.total, connected ? 1 : 0);
    for (const type of ['House', 'Private Room']) {
      const sample = await fetch(origin + '/properties/demo?' + new URLSearchParams({ propertyType: type }));
      assert.equal(sample.status, 200);
      assert.match((await sample.text()).replaceAll('<!-- -->', ''), /100 rentals found/);
    }
    const sampleId = demoCatalogue[0]._id;
    const sampleDetail = await fetch(origin + '/properties/' + sampleId + '?sample=1');
    assert.equal(sampleDetail.status, 200);
    assert.match(await sampleDetail.text(), /This sample cannot receive enquiries/);
    assert.equal((await fetch(origin + '/api/properties/' + sampleId)).status, 404);
    const compare = await (await fetch(origin + '/compare')).text();
    assert.match(compare, /Try a sample comparison/);
    assert.doesNotMatch(compare, /Fictional practice rentals/);
    if (!connected) assert.match(compare, /No live rentals are available to compare/);
    const sampleCompare = await (await fetch(origin + '/compare?demo=1')).text();
    assert.match(sampleCompare, /Fictional rental details/);
    assert.match(sampleCompare, /Rent \+ deposit/);
    const sampleSelection = new URLSearchParams({ demo: '1' });
    for (const item of demoListings.slice(0, 5)) sampleSelection.append('property', item._id);
    assert.match(await (await fetch(origin + '/compare?' + sampleSelection)).text(), /Showing the first four selected rentals/);
    const resetCompare = await (await fetch(origin + '/compare?demo=1&property=')).text();
    assert.doesNotMatch(resetCompare, /Fictional rental details/);
    const sampleMatches = await (await fetch(origin + '/recommendations?demo=1')).text();
    assert.match(sampleMatches, /Compare sample rental/);
    for (const id of [demoListings[0]._id, demo, pending, old]) assert.equal((await fetch(origin + '/api/properties/' + id)).status, 404);
    assert.match(await (await fetch(origin + '/account')).text(), /Account sign-in is currently unavailable/);
    assert.equal((await fetch(origin + '/trust-safety')).status, 200);
    if (connected) {
      assert.equal(api.properties[0]._id, live.toHexString());
      assert.equal(api.properties[0].location.street, undefined);
      assert.equal((await fetch(origin + '/api/properties/' + live)).status, 200);
      const liveComparison = await (await fetch(origin + '/compare?property=' + live.toHexString())).text();
      assert.match(liveComparison, /Public rental details/);
      assert.match(liveComparison, /Synthetic market regression/);
    }
    const done = new Promise(resolve => server.once('exit', resolve));
    server.kill();
    await done;
    server = null;
  }
  console.log('Public-market smoke passed: fixture exclusion with and without MongoDB, reviewed-listing isolation and account fallback.');
} finally {
  server?.kill();
  await dbClient.close();
}
