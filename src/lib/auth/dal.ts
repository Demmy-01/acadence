import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/**
 * Data Access Layer — the single place pages and actions ask "who is this?".
 * Every protected page and Server Action must go through these helpers.
 */

export type SessionUser = { id: string; email: string };

/** The verified signed-in user, or null. Memoised per request. */
export const getUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();
  // getClaims() compares the token's expiry with the current time. With
  // partial prefetching, cookies are available while Next prerenders the App
  // Shell, so mark this as request-time work: everything after io() (and every
  // page that checks the user) renders per request instead of being prerendered.
  await io();
  const { data, error } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (error || !sub) return null;
  const email = typeof data.claims.email === "string" ? data.claims.email : "";
  return { id: sub, email };
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

/** The signed-in user with their profile and academic profile. */
export const getViewer = cache(async () => {
  const user = await requireUser();
  const supabase = await createClient();

  const [profileRes, academicRes] = await Promise.all([
    supabase.from("profiles").select("full_name, onboarded_at, created_at").eq("id", user.id).maybeSingle(),
    supabase
      .from("academic_profiles")
      .select(
        "institution_id, institution_other, faculty, department, programme, discipline_area, level, academic_session, project_stage, institution:institutions(name, short_name)",
      )
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  return { user, profile: profileRes.data, academic: academicRes.data };
});

export type Viewer = Awaited<ReturnType<typeof getViewer>>;
export type AcademicProfile = NonNullable<Viewer["academic"]>;

/** Like getViewer, but sends anyone who hasn't finished onboarding to /onboarding. */
export async function requireOnboarded() {
  const viewer = await getViewer();
  if (!viewer.profile?.onboarded_at || !viewer.academic) redirect("/onboarding");
  return { ...viewer, profile: viewer.profile, academic: viewer.academic };
}

export function firstNameOf(fullName: string | null | undefined, email: string) {
  const first = fullName?.trim().split(/\s+/)[0];
  return first || email.split("@")[0];
}

export function initialsOf(fullName: string | null | undefined, email: string) {
  const parts = (fullName ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return email.slice(0, 2).toUpperCase();
  return ((parts[0][0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
