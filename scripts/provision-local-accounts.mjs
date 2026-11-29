import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { MongoClient } from 'mongodb';
import { passwordHash } from '../utils/passwords.mjs';

const uri = process.env.TRUSTNEST_DEMO_MONGODB_URI;
const database = process.env.TRUSTNEST_DEMO_DATABASE;
if (!/^mongodb:\/\/127\.0\.0\.1:\d{1,5}$/.test(uri ?? '') || !/^trustnest_demo(?:_[a-z0-9]+)+$/.test(database ?? '') ||
    !process.argv.includes('--confirm-local')) {
  console.error('Specify a dedicated loopback demonstration database and --confirm-local.');
  process.exit(1);
}
const accounts = [['tenant', 'tenant'], ['owner', 'landlord'], ['provider', 'tenant'], ['admin', 'admin']].map(([name, role]) => ({
  email: name + '@trustnest.test', username: 'Local ' + name, role, password: randomBytes(24).toString('base64url'),
}));
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 3000 });
const directory = 'build/local-accounts';
const handover = directory + '/' + database + '.txt';
try {
  const users = client.db(database).collection('users');
  await users.createIndex({ email: 1 }, { unique: true });
  if (await users.findOne({ email: { $in: accounts.map(account => account.email) } })) {
    throw new Error('Existing account');
  }
  const now = new Date();
  const records = await Promise.all(accounts.map(async ({ password, ...account }) => ({
    ...account, passwordHash: await passwordHash(password), emailVerified: true, sessionVersion: 0, createdAt: now, updatedAt: now,
  })));
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await writeFile(handover, ['Loopback testing only', 'Database ' + database, ...accounts.map(({ email, role, password }) => email + '  ' + role + '  ' + password)].join('\n') + '\n', { flag: 'wx', mode: 0o600 });
  await users.insertMany(records);
  console.log('Provisioned four local accounts. Read the private handover at ' + handover);
} catch {
  console.error('Provisioning failed. Check the dedicated database and private handover file for existing records.');
  process.exitCode = 1;
} finally {
  await client.close();
}
