import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth/schemas";

/**
 * Landing point for links in auth emails (sign-up confirmation, password reset).
 *
 * Supports both link styles:
 *  - token_hash + type  → works on any device (recommended; set in Supabase email templates)
 *  - code (PKCE)        → Supabase's default links; must be opened in the same browser
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"), type === "recovery" ? "/reset-password" : "/onboarding");

  const supabase = await createClient();
  let ok = false;

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  if (ok) return NextResponse.redirect(new URL(next, origin));

  const failed = new URL("/login", origin);
  failed.searchParams.set("error", next === "/reset-password" ? "reset-link" : "link");
  return NextResponse.redirect(failed);
}
