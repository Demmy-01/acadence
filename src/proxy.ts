import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

// Only run on app and auth routes, so marketing pages stay fully static and fast.
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/onboarding/:path*",
    "/chapters/:path*",
    "/research/:path*",
    "/supervisor/:path*",
    "/files/:path*",
    "/settings/:path*",
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/auth/:path*",
  ],
};
