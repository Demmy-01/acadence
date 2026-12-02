"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth/dal";
import { fieldErrorsOf, onboardingSchema, type FormState } from "@/lib/auth/schemas";

export async function saveAcademicProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/login?next=/onboarding");

  const parsed = onboardingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), message: "Please check the highlighted answers." };
  }

  const d = parsed.data;
  const supabase = await createClient();

  const { error } = await supabase.from("academic_profiles").upsert(
    {
      user_id: user.id,
      institution_id: d.institution_id || null,
      institution_other: d.institution_id ? null : d.institution_other,
      faculty: d.faculty,
      department: d.department,
      programme: d.programme,
      discipline_area: d.discipline_area,
      level: d.level,
      academic_session: d.academic_session,
      project_stage: d.project_stage,
    },
    { onConflict: "user_id" },
  );

  if (error) {
    return { status: "error", message: "We couldn't save your profile. Please try again in a moment." };
  }

  // Mark onboarding finished the first time only.
  await supabase
    .from("profiles")
    .update({ onboarded_at: new Date().toISOString() })
    .eq("id", user.id)
    .is("onboarded_at", null);

  redirect("/dashboard");
}
