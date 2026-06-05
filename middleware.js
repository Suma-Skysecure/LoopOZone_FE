import { NextResponse } from 'next/server';

const protectedRoutes = ['/dashboard', '/profile', '/sign_in/verification-payout'];

export function middleware(request) {
  const pathname = request.nextUrl.pathname;
  const requiresAuth = protectedRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  const hasToken = Boolean(request.cookies.get('loz_token')?.value);

  if (requiresAuth && !hasToken) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/profile/:path*', '/sign_in/verification-payout/:path*'],
};
