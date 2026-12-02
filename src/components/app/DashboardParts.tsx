import Link from "next/link";
import { ArrowRight, Check, Lock, PenLine } from "lucide-react";
import type { AcademicProfile } from "@/lib/auth/dal";
import { disciplineLabel } from "@/lib/academic";
import type { Guide } from "@/lib/guide";
import { JOURNEY, journeyStatus, type JourneyStatus } from "@/lib/journey";

/* ── Next step ──────────────────────────────────────────────────────────── */
export function NextStep({ guide }: { guide: Guide }) {
  const index = guide.stage;

  return (
    <section
      aria-labelledby="next-step"
      className="relative overflow-hidden rounded-[32px] bg-[#171717] text-white p-7 sm:p-10 lg:p-12"
    >
      {/* Oversized stage numeral — editorial anchor */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-4 -bottom-16 sm:-bottom-24 font-accent font-semibold tracking-tighter leading-none text-[11rem] sm:text-[16rem] text-white/[0.05]"
      >
        0{index + 1}
      </span>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_0%_0%,rgba(86,116,159,0.28),transparent_70%)]" aria-hidden="true" />

      <div className="relative">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-mono uppercase tracking-[0.2em]">
          <span className="text-brand-300 font-bold">Your next step</span>
          <span className="text-white/40">
            Stage {String(index + 1).padStart(2, "0")} of {String(JOURNEY.length).padStart(2, "0")} · {JOURNEY[index]?.title}
          </span>
          {guide.steps && guide.steps.current < guide.steps.labels.length && (
            <span className="text-white/40">
              Step {guide.steps.current + 1} of {guide.steps.labels.length} · {guide.steps.labels[guide.steps.current]}
            </span>
          )}
        </div>

        <h2 id="next-step" className="mt-5 text-[clamp(1.9rem,4.2vw,3.25rem)] font-extrabold tracking-tight leading-[1.04] max-w-2xl">
          {guide.title}
        </h2>
        <p className="mt-4 text-sm sm:text-base text-neutral-300 leading-relaxed max-w-xl">{guide.body}</p>

        {guide.notice && (
          <figure className="mt-6 max-w-2xl rounded-2xl border-l-4 border-brand-400 bg-white/[0.06] px-4 py-3.5">
            <figcaption className="text-[11px] font-mono font-bold uppercase tracking-wider text-brand-300">{guide.notice.label}</figcaption>
            <blockquote className="mt-1.5 text-sm text-neutral-200 leading-relaxed whitespace-pre-line line-clamp-4">{guide.notice.text}</blockquote>
          </figure>
        )}

        <ol className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-3xl">
          {guide.tasks.map((t, i) => (
            <li key={t} className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-neutral-200 leading-snug">
              <span className="font-mono text-[11px] text-brand-300 pt-0.5">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
          {guide.primary ? (
            <Link
              href={guide.primary.href}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#171717] text-sm font-semibold hover:bg-brand-100 transition-colors"
            >
              {guide.primary.label} <ArrowRight size={15} className="text-brand-600" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white/10 border border-white/15 text-sm font-semibold text-white/70 cursor-not-allowed"
            >
              <Lock size={14} /> {guide.lockedNote ?? "Opens in the next release"}
            </span>
          )}
          {guide.secondary && (
            <Link href={guide.secondary.href} className="text-sm text-neutral-300 hover:text-white underline underline-offset-4 decoration-white/30">
              {guide.secondary.label}
            </Link>
          )}
          {guide.secondary?.href !== "/onboarding" && (
            <Link href="/onboarding" className="text-xs text-neutral-500 hover:text-white underline-offset-4 hover:underline sm:ml-auto">
              Not where you are? Update your stage
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

/* ── Academic card (library index-card motif) ───────────────────────────── */
export function AcademicCard({ academic }: { academic: AcademicProfile }) {
  const university = academic.institution?.name ?? academic.institution_other ?? "—";
  const rows: [string, string][] = [
    ["Faculty", academic.faculty],
    ["Department", academic.department],
    ["Programme", academic.programme],
    ["Level", `${academic.level} Level`],
    ["Session", academic.academic_session],
    ["Field", disciplineLabel(academic.discipline_area)],
  ];

  return (
    <section
      aria-labelledby="academic-card"
      className="relative rounded-[24px] border border-[#E0D9C8] bg-[#FFFDF7] shadow-[0_1px_0_#E0D9C8,0_18px_40px_-28px_rgba(23,23,23,0.35)] overflow-hidden"
    >
      {/* Index-card margin rule */}
      <span className="absolute inset-y-0 left-7 w-px bg-brand-200" aria-hidden="true" />
      <div className="relative pl-11 pr-5 pt-6 pb-5 border-b-2 border-brand-200/70">
        <p className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-brand-700">Academic card</p>
        <h2 id="academic-card" className="mt-2 text-lg font-extrabold tracking-tight leading-snug text-[#171717]">
          {university}
        </h2>
      </div>
      <dl className="relative pl-11 pr-5 py-2 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_43px,#EDE6D6_43px,#EDE6D6_44px)]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline gap-3 h-11">
            <dt className="w-[4.75rem] shrink-0 text-[10px] font-mono uppercase tracking-wider text-[#A39E92]">{k}</dt>
            <dd className="text-sm font-semibold text-[#2A2A2A] truncate min-w-0" title={v}>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="relative pl-11 pr-5 pb-5 pt-2">
        <Link
          href="/onboarding"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800 hover:text-brand-950"
        >
          <PenLine size={13} /> Edit details
        </Link>
      </div>
    </section>
  );
}

/* ── Contents (the project path, set like a thesis contents page) ───────── */
const STATUS_TEXT: Record<JourneyStatus, string> = {
  done: "Done",
  to_record: "To record",
  current: "You are here",
  upcoming: "—",
};

export function Contents({ current }: { current: number }) {

  return (
    <section aria-labelledby="contents" className="mt-16 sm:mt-24">
      <div className="flex items-end justify-between gap-4 border-b-2 border-[#171717] pb-4">
        <h2 id="contents" className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-none">
          Contents
        </h2>
        <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#8A8578] text-right">Your project, in order</p>
      </div>

      <ol>
        {JOURNEY.map((s, i) => {
          const status = journeyStatus(i, current);
          const isCurrent = status === "current";
          return (
            <li
              key={s.key}
              aria-current={isCurrent ? "step" : undefined}
              className={`group relative grid grid-cols-[2.5rem_1fr_auto] sm:grid-cols-[4rem_1fr_auto] items-baseline gap-x-3 py-5 sm:py-6 border-b border-[#E2DCCD] ${
                isCurrent ? "before:absolute before:-left-3 sm:before:-left-5 before:top-6 before:bottom-6 before:w-1 before:rounded-full before:bg-brand-600" : ""
              }`}
            >
              <span className={`font-mono text-xs sm:text-sm ${isCurrent ? "text-brand-700 font-bold" : "text-[#A39E92]"}`}>
                {String(i + 1).padStart(2, "0")}
              </span>

              <div className="min-w-0">
                <div className="flex items-baseline gap-3">
                  <span
                    className={`text-lg sm:text-2xl tracking-tight shrink-0 ${
                      isCurrent
                        ? "font-accent font-semibold text-brand-700"
                        : status === "upcoming"
                          ? "font-bold text-[#9C978B]"
                          : "font-bold text-[#171717]"
                    }`}
                  >
                    {s.title}
                  </span>
                  {/* Dotted leader */}
                  <span className="hidden sm:block flex-1 border-b-2 border-dotted border-[#D6CFBE] translate-y-[-0.3em]" aria-hidden="true" />
                </div>
                <p className={`mt-1 text-xs sm:text-sm ${status === "upcoming" ? "text-[#AAA597]" : "text-[#6B6B6B]"}`}>{s.desc}</p>
              </div>

              <span
                className={`text-[11px] sm:text-xs font-mono uppercase tracking-wider whitespace-nowrap inline-flex items-center gap-1.5 ${
                  status === "done"
                    ? "text-[#171717]"
                    : isCurrent
                      ? "text-brand-700 font-bold"
                      : status === "to_record"
                        ? "text-[#8A6A2E]"
                        : "text-[#B5B0A3]"
                }`}
              >
                {status === "done" && <Check size={13} />}
                {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-brand-600 animate-pulse" />}
                {STATUS_TEXT[status]}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
