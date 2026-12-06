import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';

const port = process.env.TRUSTNEST_SMOKE_PORT ?? '3187';
const url = `http://127.0.0.1:${port}`;
const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', port], {
  stdio: 'inherit',
  env: { ...process.env, MONGODB_URI: '', GOOGLE_CLIENT_ID: '', GOOGLE_CLIENT_SECRET: '', NEXTAUTH_SECRET: '', NEXTAUTH_URL: url, TRUSTNEST_ACADEMIC_DEMO: 'true' },
});
try {
  let response;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (child.exitCode !== null) throw new Error('Next.js stopped before tests ran');
    response = await fetch(url).catch(() => null);
    if (response) break;
    await wait(500);
  }
  assert.equal(response?.status, 200);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  const home = await response.text();
  assert.match(home, /Find your next home in Ireland/);
  assert.match(home, /Sign in with a demo account/);
  assert.doesNotMatch(home, /Register as a tenant|Register as a landlord/);
  assert.match(home, /Explore external listings/);
  const external = await fetch(url + '/discover/external');
  assert.equal(external.status, 200);
  assert.match(await external.text(), /https:\/\/www\.daft\.ie\/homes-to-rent/);
  assert.equal((await fetch(url + '/discover/resources')).status, 200);
  assert.equal((await fetch(url + '/budget')).status, 200);
  const arrival = await (await fetch(url + '/discover/arrival')).text();
  for (const id of ['52KPo6UFR7k', 'Z8XN7PyXhUU', 'f1B1X2yDjxU']) assert.match(arrival, new RegExp('https://www.youtube.com/watch\\?v=' + id));
  assert.match(arrival, /Open official IRP booking guide/);
  assert.match(await (await fetch(url + '/discover/groceries')).text(), /Compare your basket/);
  assert.match(await (await fetch(url + '/discover/jobs')).text(), /Basic hourly pay/);
  const resultsPage = await fetch(url + '/search?q=Galway&tab=properties&view=table');
  assert.equal(resultsPage.status, 200);
  assert.ok(/Properties(?:<!-- -->)? search results/.test(await resultsPage.text()), 'property search table renders');
  assert.match(await (await fetch(url + '/search?q=Electric&tab=services')).text(), /Safe Electric/);
  assert.match(await (await fetch(url + '/properties?view=table')).text(), /Rental properties/);
  assert.match(await (await fetch(url + '/search?q=two+bedroom+apartment+in+Dublin+under+1800+euro')).text(), /Recognised search filters/);
  assert.match(await (await fetch(url + '/locations/athlone')).text(), /transportforireland\.ie\/plan-a-journey/);
  assert.match(await (await fetch(url + '/recommendations?county=Galway')).text(), /Matches your preferred county/);
  const demo = await fetch(url + '/properties/demo');
  assert.equal(demo.status, 200);
  assert.match((await demo.text()).replaceAll('<!-- -->', ''), /200 rentals found/);
  const community = await fetch(url + '/community');
  assert.equal(community.status, 200);
  assert.match(await community.text(), /Coming soon/);
  const catalogue = await fetch(url + '/api/properties');
  const first = await catalogue.json();
  assert.equal(first.total, 45);
  assert.equal(first.properties.length, 9);
  const filters = await (await fetch(url + '/api/properties?county=Dublin&minRent=600&maxRent=3000&sort=rentAsc')).json();
  assert.equal(filters.total, 2);
  assert.ok(filters.properties.every(item => item.location.county === 'Dublin' && item.rates.monthly >= 600 && item.rates.monthly <= 3000));
  assert.ok(filters.properties[0].rates.monthly <= filters.properties[1].rates.monthly);
  const second = await (await fetch(url + '/api/properties?page=2')).json();
  assert.ok(second.properties.every(item => !first.properties.find(other => other._id === item._id)));
  const id = first.properties[0]._id;
  assert.match(await (await fetch(url + '/compare?property=' + id)).text(), /TrustNest fictional demo/);
  const details = await fetch(url + '/properties/' + id);
  assert.equal(details.status, 200);
  assert.match(await details.text(), /Fictional sample listing/);
  const detail = await (await fetch(url + '/api/properties/' + id)).json();
  assert.equal(detail.location.street, undefined);
  assert.equal(detail.seller_info, undefined);
  assert.equal((await fetch(url + '/api/properties?county%5B%24ne%5D=Dublin')).status, 400);
  assert.equal((await fetch(url + '/api/properties?availableBy=2027-02-30')).status, 400);
  assert.equal((await fetch(url + '/api/properties?ber=invalid')).status, 400);
  const energy = await (await fetch(url + '/api/properties?ber=B2')).json();
  assert.equal(energy.total, 0);
  assert.equal((await fetch(url + '/api/bookmarks')).status, 401);
  assert.equal((await fetch(url + '/api/bookmarks', { method: 'POST', headers: { origin: url } })).status, 401);
  assert.equal((await fetch(url + '/api/properties/' + id + '?edit=1')).status, 401);
  assert.equal((await fetch(url + '/api/properties/' + id, { method: 'DELETE', headers: { origin: url } })).status, 401);
  const search = await fetch(url + '/api/properties/search?location=Dublin');
  assert.ok((await search.json()).length >= 2);
  assert.equal((await fetch(url + '/api/properties?pageSize=51')).status, 400);
  assert.equal((await fetch(url + '/api/properties/invalid')).status, 400);
  assert.equal((await fetch(url + '/api/properties', { method: 'POST' })).status, 403);
  assert.deepEqual(await (await fetch(url + '/api/auth/session')).json(), {});
  assert.equal((await fetch(url + '/properties/add', { redirect: 'manual' })).status, 307);
  assert.equal((await fetch(url + '/icon.svg')).status, 200);
  const robots = await (await fetch(url + '/robots.txt')).text();
  assert.match(robots, /Disallow: \/dashboard/);
  const sitemap = await (await fetch(url + '/sitemap.xml')).text();
  assert.match(sitemap, /<loc>[^<]+\/properties<\/loc>/);
  assert.doesNotMatch(sitemap, /\/dashboard|\/account/);
  assert.equal((await fetch(url + '/account')).headers.get('x-robots-tag'), 'noindex, nofollow');
  const register = await fetch(url + '/account?mode=register');
  assert.match(await register.text(), /Public registration is closed/);
  for (const role of ['tenant', 'landlord']) {
    const response = await fetch(url + '/api/account', {
      method: 'POST',
      headers: { origin: url, 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'register', role }),
    });
    assert.equal(response.status, 403);
  }
  console.log('TN-08 provider-free HTTP and search indexing smoke checks passed');
} finally {
  child.kill();
}
