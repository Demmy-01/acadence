import React, { type ReactNode } from "react";
import Link from "next/link";
import Navigation from "@/components/Navigation";
import FinalCTAAndFooter from "@/components/FinalCTAAndFooter";
import { Reveal } from "@/components/motion/Reveal";
import { SITE, hasContactEmail } from "@/lib/site";

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

/** Contact line used inside legal documents — never shows a made-up address. */
export function ContactLine() {
  return hasContactEmail ? (
    <>
      email us at{" "}
      <a href={`mailto:${SITE.contactEmail}`} className="text-brand-700 underline underline-offset-4">
        {SITE.contactEmail}
      </a>{" "}
      or use our <Link href="/contact" className="text-brand-700 underline underline-offset-4">contact page</Link>
    </>
  ) : (
    <>
      use our <Link href="/contact" className="text-brand-700 underline underline-offset-4">contact page</Link>{" "}
      (a dedicated email address is coming soon)
    </>
  );
}

/** Shared editorial layout for Terms and Privacy: header, sticky contents list, readable prose. */
export default function LegalPage({
  eyebrow,
  title,
  intro,
  sections,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <main className="min-h-screen bg-ivory text-[#171717] selection:bg-[#171717] selection:text-white">
      <Navigation />

      <header className="pt-32 sm:pt-40 pb-12 sm:pb-16 border-b border-[#E5E1D6]">
        <Reveal className="max-w-5xl mx-auto px-5 sm:px-6 md:px-12">
          <div className="inline-flex items-center gap-2 mb-5 px-3 py-1 rounded-full bg-white border border-[#E5E1D6]">
            <span className="w-2 h-2 rounded-full bg-brand-600" />
            <span className="text-xs font-mono font-bold tracking-[0.2em] uppercase">{eyebrow}</span>
          </div>
          <h1 className="text-[clamp(2.5rem,7vw,5rem)] font-extrabold tracking-tight leading-[1.02]">{title}</h1>
          <p className="mt-5 text-sm font-mono text-[#777777]">Last updated: {SITE.legalLastUpdated}</p>
          <div className="mt-6 max-w-2xl text-base sm:text-lg text-[#444444] leading-relaxed">{intro}</div>
        </Reveal>
      </header>

      <div className="max-w-5xl mx-auto px-5 sm:px-6 md:px-12 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        <nav aria-label="On this page" className="lg:col-span-4">
          <div className="lg:sticky lg:top-28 rounded-2xl bg-white border border-[#E5E1D6] p-5">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#777777] mb-3">On this page</p>
            <ol className="space-y-1.5 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="flex gap-2 text-[#444444] hover:text-brand-700 transition-colors">
                    <span className="font-mono text-[#999999] w-5 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className="lg:col-span-8 space-y-12">
          {sections.map((s, i) => (
            <Reveal as="section" key={s.id} amount={0.1} distance={18}>
              <div id={s.id} className="scroll-mt-28">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">
                  <span className="font-mono text-base text-brand-600 mr-3 align-middle">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.title}
                </h2>
                <div className="legal-prose">{s.body}</div>
              </div>
            </Reveal>
          ))}
        </article>
      </div>

      <FinalCTAAndFooter showCTA={false} />
    </main>
  );
}
