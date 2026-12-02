import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, LogOut, PenLine } from "lucide-react";
import NameForm from "@/components/app/NameForm";
import { requireOnboarded } from "@/lib/auth/dal";
import { signOut } from "@/lib/auth/actions";
import { PROJECT_STAGES, disciplineLabel } from "@/lib/academic";

export const metadata: Metadata = { title: "Settings — Acadence" };

function Row({ number, title, desc, children }: { number: string; title: string; desc: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 py-8 sm:py-10 border-b border-[#E2DCCD]">
      <div className="lg:col-span-4">
        <p className="font-mono text-[11px] text-[#A39E92]">{number}</p>
        <h2 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight">{title}</h2>
        <p className="mt-1.5 text-sm text-[#6B6B6B] leading-relaxed">{desc}</p>
      </div>
      <div className="lg:col-span-8">{children}</div>
    </section>
  );
}

async function SettingsContent() {
  const { user, profile, academic } = await requireOnboarded();
  const stage = PROJECT_STAGES.find((s) => s.value === academic.project_stage)?.label ?? "—";
  const facts: [string, string][] = [
    ["University", academic.institution?.name ?? academic.institution_other ?? "—"],
    ["Faculty", academic.faculty],
    ["Department", academic.department],
    ["Programme", academic.programme],
    ["Field", disciplineLabel(academic.discipline_area)],
    ["Level & session", `${academic.level} Level · ${academic.academic_session}`],
    ["Project stage", stage],
  ];

  return (
    <div className="border-t-2 border-[#171717]">
      <Row number="01" title="Account" desc="Your name appears on your dashboard and, later, on exported title pages.">
        <div className="space-y-5 max-w-xl">
          <NameForm fullName={profile.full_name} />
          <div>
            <span className="block text-[11px] font-mono uppercase font-bold tracking-wider text-[#171717] mb-2">Email</span>
            <p className="text-sm text-[#333333] break-all">{user.email}</p>
          </div>
        </div>
      </Row>

      <Row number="02" title="Academic profile" desc="Used to tailor guidance to your university, department and stage.">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 rounded-2xl border border-[#E5E1D6] bg-white/60 px-5">
          {facts.map(([k, v]) => (
            <div key={k} className="py-3.5 border-b border-[#F0ECE3] last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0">
              <dt className="text-[10px] font-mono uppercase tracking-wider text-[#A39E92]">{k}</dt>
              <dd className="mt-0.5 text-sm font-semibold text-[#222222]">{v}</dd>
            </div>
          ))}
        </dl>
        <Link
          href="/onboarding"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 hover:text-brand-950"
        >
          <PenLine size={14} /> Edit academic profile
        </Link>
      </Row>

      <Row number="03" title="Data & privacy" desc="Your projects are private to your account.">
        <ul className="space-y-3 text-sm text-[#444444] max-w-xl">
          <li>
            <Link href="/privacy" className="inline-flex items-center gap-1 font-semibold text-brand-800 hover:text-brand-950">
              Read the Privacy Policy <ArrowUpRight size={13} />
            </Link>
          </li>
          <li className="leading-relaxed">
            Deleting your account from here is coming soon. Until then, send a request through the{" "}
            <Link href="/contact" className="font-semibold underline underline-offset-4">
              contact page
            </Link>{" "}
            using this account&apos;s email address.
          </li>
        </ul>
      </Row>

      <Row number="04" title="Session" desc="Sign out of Acadence on this device.">
        <form action={signOut}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#E2DED3] bg-white text-sm font-semibold hover:border-[#171717] transition-colors"
          >
            <LogOut size={15} /> Sign out
          </button>
        </form>
      </Row>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16">
      <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#8A8578]">
        06 <span className="mx-2 text-[#CFC8B8]">/</span> Settings
      </p>
      <h1 className="mt-4 mb-10 sm:mb-14 text-[clamp(2.5rem,6.5vw,5rem)] font-extrabold tracking-tight leading-[0.98]">
        Your account,{" "}
        <span className="font-accent font-medium tracking-tight text-brand-600">your terms.</span>
      </h1>
      <Suspense fallback={<div className="h-96 rounded-3xl bg-[#EFEBE1] animate-pulse" />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}
