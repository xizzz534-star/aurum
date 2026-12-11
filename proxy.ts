import { NextResponse } from "next/server";

/**
 * AURUM runs as a self-contained app inside a larger workspace whose own
 * `middleware.ts` protects `/admin` with NextAuth. This local proxy shadows
 * that file for this app and leaves routing to the app's own guards.
 */
export function proxy() {
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login", "/register"],
};
