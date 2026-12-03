import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require authentication
const PROTECTED_ROUTES = ['/ask', '/profile'];

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    const isProtected = PROTECTED_ROUTES.some((route) =>
        pathname === route || pathname.startsWith(route + '/')
    );

    if (!isProtected) {
        return NextResponse.next();
    }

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
        '/profile',
        '/profile/:path*',
    ],
};
