import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    // Check for auth cookie
    const authToken = request.cookies.get('auth_token')
    const isAuthenticated = authToken?.value === 'valid'

    const isLoginPage = request.nextUrl.pathname === '/login'
    const isPublicAsset = request.nextUrl.pathname.startsWith('/_next') ||
        request.nextUrl.pathname.startsWith('/static') ||
        request.nextUrl.pathname.includes('favicon.ico')

    // If trying to access login page while authenticated, redirect to home
    if (isLoginPage && isAuthenticated) {
        return NextResponse.redirect(new URL('/', request.url))
    }

    // If protected route and not authenticated, redirect to login
    if (!isAuthenticated && !isLoginPage && !isPublicAsset) {
        // Also logic to verify if we are on a protected page. 
        // We want to protect root / and /remarks, /api/parse-job
        // But we need to allow /api/parse-job logic? 
        // Wait, /api/parse-job is called by the frontend server (server-side) or client?
        // It's called by client component `page.tsx` -> `fetch('/api/parse-job')`.
        // So the client (browser) calls this Next.js API route. 
        // We should protect this too. 
        // So "Blocked unless authenticated" applies to everything except login/assets.
        return NextResponse.redirect(new URL('/login', request.url))
    }

    return NextResponse.next()
}

// Configure which paths the middleware runs on
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api/health (in case we have one)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api/health|_next/static|_next/image|favicon.ico).*)',
    ],
}
