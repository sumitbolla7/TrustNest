import { Suspense } from 'react';
import AccountForm from '@/components/AccountForm';
import { credentialsConfigured, registrationOpen } from '@/config/marketMode.mjs';

export const metadata = { title: 'Sign in or register | TrustNest', description: 'Access your private TrustNest account.', robots: { index: false, follow: false } };

export const dynamic = 'force-dynamic';

export default function AccountPage() {
  return <Suspense fallback={<p>Loading account form…</p>}><AccountForm credentialsAvailable={credentialsConfigured()} registrationOpen={registrationOpen()} emailAvailable={credentialsConfigured() && Boolean(process.env.RESEND_API_KEY && process.env.TRUSTNEST_EMAIL_FROM)} /></Suspense>;
}
