import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication
const PROTECTED_ROUTES = ['/ask', '/questions'];

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    const isProtected = PROTECTED_ROUTES.some((route) =>
        pathname === route || pathname.startsWith(route + '/')
    );

    if (!isProtected) {
        return NextResponse.next();
    }

    // Read the token from the Zustand persist key in cookies or Authorization header.
    // Since Zustand uses localStorage (not cookies), we cannot access it server-side.
    // We fall back to reading a cookie named 'devbot-token' that login can set.
    const tokenFromCookie = request.cookies.get('devbot-token')?.value;

    if (!tokenFromCookie) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('from', pathname);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/ask',
        '/questions/:path*',
    ],
};
