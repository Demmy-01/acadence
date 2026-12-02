"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth/dal";
import {
  emailOnlySchema,
  fieldErrorsOf,
  newPasswordSchema,
  profileNameSchema,
  safeNext,
  signInSchema,
  signUpSchema,
  type FormState,
} from "@/lib/auth/schemas";

/** Origin used to build links in auth emails. Must be allow-listed in Supabase. */
async function siteOrigin() {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

const TRY_AGAIN = "Something went wrong on our side. Please try again in a moment.";
const RATE_LIMITED = "Too many attempts. Please wait a few minutes and try again.";

function isRateLimit(code: string | undefined) {
  return code === "over_email_send_rate_limit" || code === "over_request_rate_limit";
}

// ── Sign up ──────────────────────────────────────────────────────────────────
export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData);
  const parsed = signUpSchema.safeParse(raw);
  const values = { full_name: String(raw.full_name ?? ""), email: String(raw.email ?? "") };

  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const { full_name, email, password } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await siteOrigin()}/auth/confirm?next=/onboarding`,
      data: { full_name, terms_accepted: true },
    },
  });

  if (error) {
    if (isRateLimit(error.code)) return { status: "error", message: RATE_LIMITED, values };
    if (error.code === "weak_password") {
      return {
        status: "error",
        fieldErrors: { password: ["Choose a stronger password — mix letters, numbers and symbols."] },
        values,
      };
    }
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return { status: "error", message: "An account with this email already exists. Try signing in.", values };
    }
    return { status: "error", message: TRY_AGAIN, values };
  }

  // Email confirmation turned off in Supabase → the user is signed in already.
  if (data.session) redirect("/onboarding");

  // Supabase deliberately returns success for existing emails too, so we never
  // reveal whether an address is registered.
  return { status: "success", code: "check_email", email };
}

// ── Resend confirmation email ────────────────────────────────────────────────
export async function resendConfirmation(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = emailOnlySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", message: "Enter a valid email address." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: { emailRedirectTo: `${await siteOrigin()}/auth/confirm?next=/onboarding` },
  });

  if (error && isRateLimit(error.code)) return { status: "error", message: RATE_LIMITED };
  return { status: "success", code: "sent", message: "If that address needs confirming, a new link is on its way." };
}

// ── Sign in ──────────────────────────────────────────────────────────────────
export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData);
  const parsed = signInSchema.safeParse(raw);
  const values = { email: String(raw.email ?? "") };

  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        status: "error",
        code: "email_not_confirmed",
        email: parsed.data.email,
        message: "Please confirm your email address first. Check your inbox for the link we sent.",
        values,
      };
    }
    if (isRateLimit(error.code)) return { status: "error", message: RATE_LIMITED, values };
    if (error.code === "invalid_credentials") {
      return { status: "error", message: "Email or password is incorrect.", values };
    }
    return { status: "error", message: TRY_AGAIN, values };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarded_at")
    .eq("id", data.user.id)
    .maybeSingle();

  redirect(profile?.onboarded_at ? safeNext(raw.next) : "/onboarding");
}

// ── Forgot password ──────────────────────────────────────────────────────────
export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData);
  const parsed = emailOnlySchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values: { email: String(raw.email ?? "") } };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await siteOrigin()}/auth/confirm?next=/reset-password`,
  });

  if (error && isRateLimit(error.code)) return { status: "error", message: RATE_LIMITED };

  // Same response whether or not the account exists.
  return { status: "success", code: "sent", email: parsed.data.email };
}

// ── Set a new password (after following a reset link) ────────────────────────
export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = newPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsOf(parsed.error) };

  const user = await getUser();
  if (!user) {
    return {
      status: "error",
      message: "This reset link has expired or was already used.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) {
    if (error.code === "same_password") {
      return { status: "error", fieldErrors: { password: ["Choose a password you haven't used before."] } };
    }
    if (error.code === "weak_password") {
      return { status: "error", fieldErrors: { password: ["Choose a stronger password."] } };
    }
    return { status: "error", message: TRY_AGAIN };
  }

  redirect("/dashboard");
}

// ── Update display name (Settings) ───────────────────────────────────────────
export async function updateProfileName(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/login");

  const raw = Object.fromEntries(formData);
  const parsed = profileNameSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values: { full_name: String(raw.full_name ?? "") } };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ full_name: parsed.data.full_name }).eq("id", user.id);
  if (error) return { status: "error", message: TRY_AGAIN, values: parsed.data };

  return { status: "success", message: "Saved.", values: parsed.data };
}

// ── Sign out ─────────────────────────────────────────────────────────────────
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login?signed_out=1");
}
