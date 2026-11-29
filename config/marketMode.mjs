export function publicMarket() {
  return process.env.VERCEL_ENV === 'production' || process.env.TRUSTNEST_PUBLIC_MARKET === 'true';
}

export function publicRentalScope() {
  return publicMarket()
    ? { status: 'active', is_demo: false, marketApproved: true }
    : { status: { $in: ['active', null] } };
}

export function credentialsConfigured() {
  return Boolean(process.env.MONGODB_URI && process.env.NEXTAUTH_SECRET && process.env.NEXTAUTH_URL);
}

export function registrationOpen() {
  return credentialsConfigured() && process.env.TRUSTNEST_ACADEMIC_DEMO !== 'true'
    && (!publicMarket() || (process.env.TRUSTNEST_REQUIRE_VERIFIED_EMAIL === 'true' && Boolean(process.env.RESEND_API_KEY && process.env.TRUSTNEST_EMAIL_FROM)));
}
