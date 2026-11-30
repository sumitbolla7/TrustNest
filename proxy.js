import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
import { publicMarket } from './config/marketMode.mjs';

const authenticate = withAuth({ pages: { signIn: '/account' } });

export function proxy(request) {
  if (request.nextUrl.pathname === '/properties/demo') {
    return publicMarket() ? new NextResponse('Sample rentals are unavailable on the public marketplace.', { status: 404 }) : NextResponse.next();
  }
  if (!process.env.NEXTAUTH_SECRET || !process.env.MONGODB_URI) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  return authenticate(request);
}

export const config = {
  matcher: ['/properties/demo', '/properties/add', '/properties/:id/edit', '/profile', '/properties/saved', '/messages', '/owner/:path*', '/provider/:path*', '/services/quote/:path*', '/dashboard/:path*'],
};
