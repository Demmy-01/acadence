import Link from "next/link";
import { ArrowRight, Check, Compass, Lock } from "lucide-react";
import type { Guide } from "@/lib/guide";

/**
 * Links to a spot on this same page ("/topic#ideas") become plain hash anchors,
 * so the browser scrolls, highlights the target and fires `hashchange`.
 * Anything else (another page, or a different ?mode=) uses Next's <Link>.
 */
function GuideLink({ href, here, className, children }: { href: string; here: string; className: string; children: React.ReactNode }) {
  const [path, hash] = href.split("#");
  if (hash && path === here) {
    return (
      <a href={`#${hash}`} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

/** "Do this next" panel at the top of a stage page, with progress through the stage's steps. */
export default function GuidePanel({ guide, here }: { guide: Guide; here: string }) {
  const steps = guide.steps;

  return (
    <section
      id="next-step"
      aria-labelledby="guide-title"
      className="scroll-mt-6 rounded-[28px] border border-[#E0D9C8] bg-[#FFFDF7] overflow-hidden print:hidden"
    >
      {steps && (
        <ol className="grid grid-cols-2 sm:grid-cols-4 border-b border-[#EDE6D6]" aria-label="Stage progress">
          {steps.labels.map((label, i) => {
            const done = i < steps.current;
            const current = i === steps.current;
            return (
              <li
                key={label}
                aria-current={current ? "step" : undefined}
                className={`flex items-center gap-2.5 px-4 sm:px-5 py-3.5 text-xs font-semibold border-[#EDE6D6] [&:not(:last-child)]:border-r ${
                  current ? "bg-brand-50 text-brand-900" : done ? "text-[#171717]" : "text-[#A39E92]"
                }`}
              >
                <span
                  className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-[11px] font-mono ${
                    done ? "bg-[#171717] text-white" : current ? "bg-brand-600 text-white" : "border border-[#D6CFBE]"
                  }`}
                >
                  {done ? <Check size={12} /> : i + 1}
                </span>
                {label}
              </li>
            );
          })}
        </ol>
      )}

      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-brand-700">
            <Compass size={13} /> What to do next
          </p>
          <h2 id="guide-title" className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
            {guide.title}
          </h2>
          <p className="mt-3 text-sm text-[#555555] leading-relaxed">{guide.body}</p>

          {guide.notice && (
            <figure className="mt-5 rounded-2xl border-l-4 border-brand-500 bg-brand-50 px-4 py-3.5">
              <figcaption className="text-[11px] font-mono font-bold uppercase tracking-wider text-brand-800">{guide.notice.label}</figcaption>
              <blockquote className="mt-1.5 text-sm text-brand-950 leading-relaxed whitespace-pre-line">{guide.notice.text}</blockquote>
            </figure>
          )}

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
            {guide.primary ? (
              <GuideLink
                here={here}
                href={guide.primary.href}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#171717] text-white text-sm font-semibold hover:bg-brand-950 transition-colors"
              >
                {guide.primary.label} <ArrowRight size={15} className="text-brand-300" />
              </GuideLink>
            ) : (
              <span className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-[#E2DED3] text-sm font-semibold text-[#8A8578]">
                <Lock size={14} /> {guide.lockedNote ?? "Opens in the next release"}
              </span>
            )}
            {guide.secondary && (
              <GuideLink
                here={here}
                href={guide.secondary.href}
                className="text-sm font-semibold text-brand-800 hover:text-brand-950 underline underline-offset-4 decoration-brand-300"
              >
                {guide.secondary.label}
              </GuideLink>
            )}
          </div>
        </div>

        <ol className="lg:col-span-5 space-y-2.5 self-center">
          {guide.tasks.map((t, i) => (
            <li key={t} className="flex gap-3 rounded-2xl bg-white border border-[#EDE6D6] px-4 py-3 text-sm text-[#333333] leading-snug">
              <span className="font-mono text-[11px] text-brand-700 font-bold pt-0.5">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
