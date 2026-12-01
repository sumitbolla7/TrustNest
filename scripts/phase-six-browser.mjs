import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomBytes } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const { chromium } = require('../build/browser/node_modules/playwright-core');
const base = process.env.TRUSTNEST_BROWSER_ORIGIN || 'http://localhost:3000';
const db = process.env.TRUSTNEST_DEMO_DATABASE;
const mongo = process.env.TRUSTNEST_DEMO_MONGODB_URI;
if (!/^http:\/\/(?:localhost|127\.0\.0\.1):\d+$/.test(base) ||
    !/^trustnest_demo(?:_[a-z0-9]+)*$/.test(db ?? '') || !/^mongodb:\/\/127\.0\.0\.1:\d+$/.test(mongo ?? '')) {
  throw new Error('Use the loopback app and an explicitly named dedicated loopback demonstration database.');
}
const password = randomBytes(20).toString('base64');
const suffix = randomBytes(5).toString('hex');
const email = role => 'phase6-' + role + '-' + suffix + '@example.test';
const title = 'Fictional Phase 6 browser rental ' + suffix;
execFileSync(process.execPath, ['scripts/bootstrap-account.mjs', 'admin', '--confirm-demo'], {
  env: { ...process.env, TRUSTNEST_BOOTSTRAP_EMAIL: email('admin'), TRUSTNEST_BOOTSTRAP_PASSWORD: password },
  stdio: 'pipe',
});
const browser = await chromium.launch({ executablePath: process.env.TRUSTNEST_BROWSER_EXECUTABLE, headless: true });
const errors = [];
const evidence = process.argv.includes('--capture-evidence') ? 'docs/academic/evidence/website' : null;
if (evidence) await mkdir(evidence, { recursive: true });
async function capture(page, name) {
  if (!evidence) return;
  await page.screenshot({ path: evidence + '/' + name + '.png', animations: 'disabled', mask: [page.locator('input[type=email], input[type=password]')] });
}
async function browserPage(width, context) {
  const page = context ? await context.newPage() : await browser.newPage();
  await page.setViewportSize({ width, height: 900 });
  page.setDefaultTimeout(25000);
  page.on('pageerror', error => errors.push(error.message));
  return page;
}
const noOverflow = page => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const post = (page, path, data) => page.request.post(base + path, { headers: { origin: base }, data });

async function account(role, width) {
  const page = await browserPage(width);
  if (role !== 'admin') {
    await page.goto(base + '/account?mode=register&role=' + role);
    await page.getByRole('heading', { name: 'Create your account' }).waitFor();
    if (role === 'landlord') await capture(page, 'registration');
    await page.getByLabel('Name', { exact: true }).fill('Fictional ' + role);
    await page.getByLabel('Email', { exact: true }).fill(email(role));
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Show password' }).click();
    assert.equal(await page.locator('#account-password').getAttribute('type'), 'text');
    await page.getByRole('button', { name: 'Hide password' }).click();
    await page.getByRole('button', { name: 'Create your account' }).click();
    await page.getByText(/Registration submitted/).waitFor();
  }
  await page.goto(base + '/account');
  await page.getByRole('heading', { name: 'Sign in' }).waitFor();
  if (role === 'admin') await capture(page, 'login');
  await page.getByLabel('Email', { exact: true }).fill(email(role));
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.getByRole('heading', { name: (role === 'admin' ? 'Administrator' : role === 'tenant' ? 'Tenant' : 'Landlord') + ' dashboard', exact: true }).waitFor();
  assert.ok(await noOverflow(page));
  await capture(page, role + '-dashboard');
  return page;
}

try {
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    const page = await browserPage(width);
    assert.equal((await page.goto(base)).status(), 200);
    await page.getByRole('heading', { name: 'Find your next home in Ireland' }).waitFor();
    await page.locator('main figure img').first().evaluate(image => image.decode());
    if (width === 1440) await capture(page, 'homepage');
    if (width === 390) await capture(page, 'mobile');
    assert.ok(await noOverflow(page), 'home overflow at ' + width);
    if (width < 1024) {
      await page.locator('summary[aria-label="Open main menu"]').click();
      await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'Rent a Home' }).click();
    } else {
      await page.getByRole('navigation', { name: 'Rental navigation' }).getByRole('link', { name: 'Rent a Home' }).click();
    }
    await page.getByRole('heading', { name: 'Find a home', exact: true }).waitFor();
    if (width === 1440) await capture(page, 'marketplace');
    if (width < 1024) await page.getByRole('button', { name: 'Filters', exact: true }).click();
    const filters = width < 1024 ? page.getByRole('dialog') : page.getByRole('complementary');
    await filters.getByRole('combobox', { name: 'County', exact: true }).selectOption('Dublin');
    await filters.getByRole('button', { name: 'Apply filters' }).click();
    await page.waitForURL(/county=Dublin/);
    await page.getByRole('heading', { name: /rentals? found/ }).waitFor();
    assert.ok(await noOverflow(page), 'catalogue overflow at ' + width);
    const url = page.url();
    if (width === 1440) await capture(page, 'filters');
    await page.getByRole('link', { name: 'View details' }).first().click();
    await page.getByRole('button', { name: 'Open rental image 1' }).waitFor();
    await page.getByRole('button', { name: 'Open rental image 1' }).locator('img').evaluate(image => image.decode());
    if (width === 1440) await capture(page, 'property-details');
    await page.getByRole('button', { name: 'Open rental image 1' }).click();
    const gallery = page.getByRole('dialog', { name: 'Rental photo gallery' });
    await gallery.waitFor();
    if (width === 1440) await capture(page, 'gallery');
    if (width === 360) {
      await gallery.getByText('Photo 1 of 3').waitFor();
      const bounds = await gallery.locator('.touch-pan-y').boundingBox();
      const touch = await page.context().newCDPSession(page);
      await touch.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
      const y = Math.round(bounds.y + bounds.height / 2);
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 270, y }] });
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 110, y }] });
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await gallery.getByText('Photo 2 of 3').waitFor();
      await gallery.getByRole('button', { name: 'Previous photo' }).click();
      await gallery.getByText('Photo 1 of 3').waitFor();
      await page.keyboard.press('Escape');
    }
    else await gallery.getByRole('button', { name: 'Close gallery' }).click();
    await gallery.waitFor({ state: 'hidden' });
    await page.getByRole('link', { name: 'Back to rentals' }).click();
    await page.waitForURL(target => new URL(target).searchParams.get('county') === 'Dublin');
    assert.equal(new URL(page.url()).searchParams.get('view'), new URL(url).searchParams.get('view'));
    await page.close();
    console.log('Responsive homepage, navigation, filters, details and gallery passed at ' + width + 'px.');
  }

  const landlord = await account('landlord', 768);
  await landlord.getByRole('link', { name: 'Create a listing' }).click();
  await landlord.getByRole('heading', { name: 'Create a rental listing' }).waitFor();
  await capture(landlord, 'create-listing');
  await landlord.locator('input[name=name]').fill(title);
  await landlord.locator('select[name=type]').selectOption('Apartment');
  await landlord.locator('select[name="location.county"]').selectOption('Galway');
  await landlord.locator('input[name="location.city"]').fill('Galway');
  await landlord.locator('input[name="rates.monthly"]').fill('1450');
  await landlord.locator('input[name=beds]').fill('2');
  await landlord.locator('input[name=baths]').fill('1');
  await landlord.locator('input[name=square_metres]').fill('65');
  const image = await sharp({ create: { width: 24, height: 24, channels: 3, background: '#059669' } }).png().toBuffer();
  await landlord.locator('input[type=file]').setInputFiles({ name: 'synthetic.png', mimeType: 'image/png', buffer: image });
  await landlord.getByAltText('Selected photo preview').waitFor();
  await landlord.getByRole('button', { name: 'Remove selected photo 1' }).click();
  await landlord.getByRole('button', { name: 'Submit for approval' }).click();
  await landlord.getByText(/Private preview.*pending/).waitFor();
  const property = new URL(landlord.url()).pathname.split('/').pop();

  const admin = await account('admin', 1440);
  await admin.getByRole('button', { name: 'Listings', exact: true }).click();
  const listing = admin.getByRole('listitem').filter({ hasText: title });
  await listing.getByRole('button', { name: 'Approve', exact: true }).click();
  await listing.getByText(/active/).waitFor();
  await admin.getByRole('navigation', { name: 'Administration pages' }).waitFor();

  const tenant = await account('tenant', 390);
  await tenant.goto(base + '/properties/' + property);
  await tenant.getByRole('heading', { name: 'Approximate location' }).waitFor();
  const bookmark = tenant.getByRole('button', { name: 'Save ' + title, exact: true });
  await bookmark.click();
  await tenant.getByRole('button', { name: 'Remove ' + title + ' from saved rentals' }).waitFor();
  await tenant.getByText('Contact landlord', { exact: true }).click();
  await tenant.getByLabel('Message', { exact: true }).fill('Is a viewing available?');
  await tenant.getByRole('button', { name: 'Send enquiry' }).click();
  await tenant.getByText('Enquiry sent.', { exact: true }).waitFor();
  const threads = await landlord.request.get(base + '/api/notifications');
  const notice = (await threads.json()).items.find(item => item.label === 'New rental enquiry');
  assert.ok(notice);
  await landlord.goto(base + notice.href);
  await landlord.getByRole('navigation', { name: 'Conversations' }).waitFor();
  await landlord.getByText('Is a viewing available?').waitFor();
  await capture(landlord, 'messaging');
  await landlord.getByLabel('Message', { exact: true }).fill('Please request a time.');
  await landlord.getByRole('button', { name: 'Send message', exact: true }).click();
  await landlord.getByText('Please request a time.', { exact: true }).waitFor();
  await tenant.goto(base + '/dashboard');
  const notificationButton = tenant.locator('summary[aria-label^="Notifications"]');
  await notificationButton.click();
  await tenant.locator('header').getByRole('link', { name: 'New rental message' }).waitFor();
  await tenant.locator('header').getByRole('button', { name: 'Mark all as read', exact: true }).click();
  await notificationButton.getByText(/^[0-9]+$/).waitFor({ state: 'hidden' });
  assert.ok(await noOverflow(tenant));
  assert.equal((await post(tenant, '/api/workspace', { action: 'report', property, reason: 'Other suspicious activity', description: 'Synthetic report' })).status(), 201);
  await tenant.goto(base + '/budget');
  await tenant.getByLabel('Monthly income').fill('2500');
  await tenant.getByLabel('Monthly rent').fill('1000');
  await tenant.getByLabel('Deposit').fill('1000');
  await tenant.getByRole('button', { name: 'Calculate costs' }).click();
  await tenant.getByText('40.0%', { exact: true }).waitFor();
  assert.ok(await noOverflow(tenant));
  await tenant.goto(base + '/properties?county=Dublin&ber=B2');
  await tenant.getByLabel('Search name').fill('Fictional Dublin BER search');
  await tenant.getByRole('button', { name: 'Save this search' }).click();
  await tenant.getByText('Search saved.', { exact: true }).waitFor();
  await tenant.goto(base + '/dashboard');
  const savedSearch = tenant.getByRole('link', { name: 'Fictional Dublin BER search' });
  await savedSearch.waitFor();
  assert.equal(await savedSearch.getAttribute('href'), '/properties?ber=B2&county=Dublin');
  await tenant.getByRole('button', { name: 'Remove search' }).click();
  await savedSearch.waitFor({ state: 'hidden' });
  await admin.getByRole('button', { name: 'Users', exact: true }).click();
  const tenantRow = admin.getByRole('listitem').filter({ hasText: email('tenant') });
  await tenantRow.getByText('Respond to a compromised session').click();
  const reason = 'Browser incident response test';
  await tenantRow.getByLabel('Reason for revocation').fill(reason);
  admin.once('dialog', dialog => dialog.accept());
  await tenantRow.getByRole('button', { name: 'Revoke all sessions' }).click();
  await tenantRow.getByText('Moderation updated.').waitFor();
  assert.equal((await tenant.request.get(base + '/api/bookmarks')).status(), 401);
  await admin.getByRole('button', { name: 'Audit log', exact: true }).click();
  await admin.getByText('Reason: ' + reason, { exact: false }).waitFor();
  assert.deepEqual(errors, []);
  console.log('Browser role workflows passed: registration, moderation, saved search, conversation, reporting, session revocation and audit.');
} finally {
  await browser.close();
}
