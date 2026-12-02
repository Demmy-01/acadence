import { Suspense } from "react";
import type { Metadata } from "next";
import GlassLogo from "@/components/GlassLogo";
import OnboardingWizard, { type OnboardingValues } from "@/components/onboarding/OnboardingWizard";
import { firstNameOf, getViewer } from "@/lib/auth/dal";
import { signOut } from "@/lib/auth/actions";
import { academicSessions } from "@/lib/academic";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Set up your academic profile — Acadence",
  robots: { index: false },
};

async function OnboardingContent() {
  const { user, profile, academic } = await getViewer();
  const supabase = await createClient();
  const { data: institutions } = await supabase
    .from("institutions")
    .select("id, name, short_name, state")
    .order("name");

  const initial: OnboardingValues = {
    institution_id: academic?.institution_id ?? "",
    institution_other: academic?.institution_other ?? "",
    faculty: academic?.faculty ?? "",
    department: academic?.department ?? "",
    programme: academic?.programme ?? "",
    discipline_area: academic?.discipline_area ?? "",
    level: academic?.level ? String(academic.level) : "",
    academic_session: academic?.academic_session ?? "",
    project_stage: academic?.project_stage ?? "",
  };

  const sessions = academicSessions();
  if (initial.academic_session && !sessions.includes(initial.academic_session)) {
    sessions.unshift(initial.academic_session);
  }

  return (
    <OnboardingWizard
      institutions={institutions ?? []}
      initial={initial}
      sessions={sessions}
      firstName={firstNameOf(profile?.full_name, user.email)}
      isEdit={Boolean(profile?.onboarded_at && academic)}
    />
  );
}

function WizardSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 animate-pulse" aria-hidden="true">
      <div className="lg:col-span-5 space-y-4">
        <div className="h-3 w-32 rounded bg-[#E9E4D8]" />
        <div className="h-14 w-4/5 rounded-xl bg-[#E9E4D8]" />
        <div className="h-14 w-3/5 rounded-xl bg-[#EFEBE1]" />
      </div>
      <div className="lg:col-span-7 h-[380px] rounded-[28px] bg-white border border-[#E5E1D6]" />
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <div className="min-h-dvh bg-ivory text-[#171717]">
      <header className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between">
        <GlassLogo href="/" size="md" textColor="dark" />
        <form action={signOut}>
          <button type="submit" className="text-xs font-mono uppercase tracking-wider text-[#777777] hover:text-[#171717]">
            Sign out
          </button>
        </form>
      </header>
      <main className="max-w-6xl mx-auto px-5 sm:px-8 pt-6 sm:pt-12 pb-20">
        <Suspense fallback={<WizardSkeleton />}>
          <OnboardingContent />
        </Suspense>
      </main>
    </div>
  );
}
