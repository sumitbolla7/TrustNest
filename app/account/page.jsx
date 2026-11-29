import { Suspense } from 'react';
import AccountForm from '@/components/AccountForm';

export const metadata = { title: 'Sign in or register | TrustNest', description: 'Access your private TrustNest account.', robots: { index: false, follow: false } };

export const dynamic = 'force-dynamic';

export default function AccountPage() {
  return <Suspense fallback={<p>Loading account form…</p>}><AccountForm registrationOpen={process.env.TRUSTNEST_ACADEMIC_DEMO !== 'true'} emailAvailable={Boolean(process.env.RESEND_API_KEY && process.env.TRUSTNEST_EMAIL_FROM)} /></Suspense>;
}
