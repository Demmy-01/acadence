import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AcademicCard, Contents, NextStep } from "@/components/app/DashboardParts";
import { firstNameOf, requireOnboarded } from "@/lib/auth/dal";
import { getGuide } from "@/lib/guide";

export const metadata: Metadata = { title: "Home — Acadence" };

const LAGOS = "Africa/Lagos";

function greeting(now: Date) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: LAGOS }).format(now));
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/* ── Page ───────────────────────────────────────────────────────────────── */
async function DashboardContent() {
  const { user, profile, academic } = await requireOnboarded();
  const guide = await getGuide(user.id, academic);
  const now = new Date();
  const dateLine = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: LAGOS }).format(now);
  const firstName = firstNameOf(profile.full_name, user.email);

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16">
      <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#8A8578]">
        {dateLine} <span className="mx-2 text-[#CFC8B8]">/</span> {academic.academic_session} session
      </p>
      <h1 className="mt-4 text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold tracking-tight leading-[0.98]">
        {greeting(now)},
        <span className="block font-accent font-medium tracking-tight text-brand-600">{firstName}.</span>
      </h1>

      <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-8">
          <NextStep guide={guide} />
        </div>
        <div className="lg:col-span-4 space-y-4">
          <AcademicCard academic={academic} />
          <Link
            href="/platform#integrity"
            className="flex items-start gap-3 rounded-2xl border border-[#E5E1D6] px-5 py-4 text-xs text-[#555555] leading-relaxed hover:border-brand-300 transition-colors"
          >
            <span className="flex-1">
              Acadence guides — you decide. You stay in charge of your topic, research, data and final review.
            </span>
            <ArrowUpRight size={14} className="text-brand-600 shrink-0 mt-0.5" />
          </Link>
        </div>
      </div>

      <Contents current={guide.stage} />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16 animate-pulse" aria-hidden="true">
      <div className="h-3 w-56 rounded bg-[#E9E4D8]" />
      <div className="mt-5 h-16 w-2/3 rounded-xl bg-[#E9E4D8]" />
      <div className="mt-3 h-16 w-1/3 rounded-xl bg-[#EFEBE1]" />
      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 h-[420px] rounded-[32px] bg-[#E2DCCD]" />
        <div className="lg:col-span-4 h-[420px] rounded-[24px] bg-[#EFEBE1]" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
