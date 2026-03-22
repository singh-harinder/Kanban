// Middleware to protect the /dashboard route and its subroutes. If the user doesn't have a session cookie, they will be redirected to the sign-in page.
import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export async function middleware(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);

  //   If the user doesn't have a session cookie and is trying to access a protected route, then redirect them to the sign-in page
  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // ONLY run the middleware on routes starting with /dashboard
  matcher: ["/dashboard", "/dashboard/:path*"],
};
