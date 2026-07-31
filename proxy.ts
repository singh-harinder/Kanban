import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { auth } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = getSessionCookie(request);

  const isAuthPage = pathname === "/sign-in" || pathname === "/sign-up";
  const isLandingPage = pathname === "/";

  // 1. Handle Landing Page Separately
  if (isLandingPage) {
    if (sessionCookie) {
      try {
        // Double-check if the cookie holds a valid session
        const session = await auth.api.getSession({ headers: request.headers });
        if (session && session.user) {
          return NextResponse.redirect(new URL("/dashboard", request.url));
        }
      } catch (error) {
        // Fallback to sign-in if the session validation fails
        return NextResponse.redirect(new URL("/sign-in", request.url));
      }
    }
    // No cookie or invalid cookie? Send directly to sign-in
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  // 2. Fast Cookie Check (For all other protected routes)
  if (!sessionCookie) {
    if (isAuthPage) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  try {
    // 3. Validate active session for non-landing pages
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    const isAuthenticated = !!(session && session.user);

    // Block logged-in users from viewing sign-in/up pages
    if (isAuthenticated && isAuthPage) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Invalid cookie trying to access a protected route
    if (!isAuthenticated && !isAuthPage) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
  } catch (error) {
    // Fallback if the database/network check completely fails
    if (!isAuthPage) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/sign-in",
    "/sign-up",
  ],
};
