import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';

const mongo = process.env.TRUSTNEST_DEMO_MONGODB_URI;
const database = process.env.TRUSTNEST_DEMO_DATABASE;
if (!/^mongodb:\/\/127\.0\.0\.1:\d{1,5}$/.test(mongo ?? '') || !/^trustnest_demo(?:_[a-z0-9]+)+$/.test(database ?? '')) {
  throw new Error('Use a dedicated loopback demonstration database.');
}
const origin = 'http://localhost:3011';
const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', '3011'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    MONGODB_URI: mongo + '/' + database,
    NEXTAUTH_URL: origin,
    NEXTAUTH_URL_INTERNAL: origin,
    NEXT_PUBLIC_DOMAIN: origin,
    NEXTAUTH_SECRET: randomBytes(32).toString('base64'),
    TRUSTNEST_PUBLIC_MARKET: 'false',
    VERCEL_ENV: '',
    GOOGLE_CLIENT_ID: '',
    GOOGLE_CLIENT_SECRET: '',
    RESEND_API_KEY: '',
    TRUSTNEST_EMAIL_FROM: '',
    CLOUDINARY_CLOUD_NAME: '',
    CLOUDINARY_API_KEY: '',
    CLOUDINARY_API_SECRET: '',
  },
});
child.once('exit', code => { process.exitCode = code ?? 1; });
