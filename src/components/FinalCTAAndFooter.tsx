import React from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, GraduationCap, ShieldCheck } from "lucide-react";
import GlassLogo from "@/components/GlassLogo";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";

const promises = [
  { icon: BadgeCheck, label: "Free at launch" },
  { icon: GraduationCap, label: "Every faculty and department" },
  { icon: ShieldCheck, label: "No fabricated sources or data" },
];

const footerColumns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/platform#features" },
      { label: "Workspace", href: "/#solution" },
      { label: "How it works", href: "/platform#how-it-works" },
      { label: "Academic coverage", href: "/#disciplines" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQ", href: "/platform#faq" },
      { label: "Academic integrity", href: "/platform#integrity" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Create account", href: "/signup" },
      { label: "Sign in", href: "/login" },
    ],
  },
];

const legalLinks = [
  { label: "Terms of Use", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

/** Closing call to action (optional) followed by the site footer. */
export default function FinalCTAAndFooter({ showCTA = true }: { showCTA?: boolean }) {
  return (
    <>
      {showCTA && (
        <section
          id="get-started"
          aria-labelledby="final-cta-heading"
          className="relative bg-ivory border-t border-[#E5E1D6] py-24 sm:py-32 md:py-40 overflow-hidden"
        >
          {/* Quiet architectural grid, faded at the edges */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#E7E2D6_1px,transparent_1px),linear-gradient(to_bottom,#E7E2D6_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_55%_60%_at_50%_50%,#000_40%,transparent_100%)] opacity-60 pointer-events-none" />

          <div className="relative max-w-4xl mx-auto px-5 sm:px-6 text-center">
            <Reveal>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-brand-200 bg-white/80 text-xs font-mono font-bold tracking-wider text-brand-900 mb-6 uppercase">
                <span className="w-2 h-2 rounded-full bg-brand-600" />
                Start your project
              </div>
              <h2
                id="final-cta-heading"
                className="text-[clamp(2.5rem,7vw,5.5rem)] font-extrabold tracking-tight text-[#171717] leading-[1.02]"
              >
                Stop guessing what&apos;s next.
                <span className="block font-accent font-medium tracking-tight text-brand-600">
                  Start with a clear plan.
                </span>
              </h2>
              <p className="mt-6 sm:mt-8 text-base sm:text-lg text-[#444444] max-w-xl mx-auto leading-relaxed">
                Set up your academic profile in minutes. Acadence meets you
                where you are — no topic yet, a topic waiting for approval, or
                chapters already in progress.
              </p>
            </Reveal>

            <Reveal
              delay={0.1}
              className="mt-9 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 max-w-sm sm:max-w-none mx-auto"
            >
              <Link
                href="/signup"
                className="group px-8 py-4 rounded-full text-sm font-semibold tracking-wide bg-[#171717] text-white hover:bg-brand-950 transition-colors flex items-center justify-center gap-2"
              >
                Start your project
                <ArrowRight size={16} className="text-brand-300 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/platform#how-it-works"
                className="px-8 py-4 rounded-full text-sm font-semibold tracking-wide bg-white text-[#171717] border border-[#E2DDD1] hover:border-brand-300 transition-colors text-center"
              >
                See how it works
              </Link>
            </Reveal>

            <RevealGroup
              as="ul"
              className="mt-10 sm:mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-3"
              stagger={0.08}
            >
              {promises.map(({ icon: Icon, label }) => (
                <RevealItem as="li" key={label} className="flex items-center gap-2 text-sm text-[#555555]">
                  <Icon size={16} className="text-brand-600 shrink-0" />
                  {label}
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
      )}

      {/* Floating card footer with large watermark */}
      <footer className="relative bg-ivory-deep pt-12 sm:pt-16 pb-0 px-4 sm:px-6 md:px-10 overflow-hidden">
        <Reveal
          distance={20}
          amount={0.1}
          className="max-w-6xl mx-auto bg-white rounded-[28px] sm:rounded-[36px] p-7 sm:p-12 md:p-14 border border-black/[0.04] shadow-[0_4px_30px_rgba(0,0,0,0.03)] relative z-10"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
            <div className="md:col-span-5 flex flex-col items-start md:pr-6">
              <div className="mb-4">
                <GlassLogo href="/" size="md" textColor="dark" />
              </div>
              <p className="text-sm text-[#666666] leading-relaxed max-w-sm">
                A guided project workspace for Nigerian university students —
                from your first research idea to a completed, properly
                documented final-year project. Free at launch.
              </p>
            </div>

            <nav aria-label="Footer" className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8">
              {footerColumns.map((col) => (
                <div key={col.title}>
                  <h4 className="text-xs font-semibold text-[#171717] mb-3 sm:mb-4">{col.title}</h4>
                  <ul className="space-y-2.5 text-sm text-[#666666]">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link href={link.href} className="hover:text-brand-700 transition-colors">
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="border-t border-[#F0EEE8] my-8 sm:my-10" />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#777777] text-center sm:text-left">
            <p>© 2026 Acadence. All rights reserved.</p>
            <ul className="flex items-center gap-6">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="hover:text-[#171717] underline-offset-4 hover:underline transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <div
          className="relative w-full overflow-hidden select-none pointer-events-none mt-4 sm:mt-6 -mb-4 sm:-mb-8 md:-mb-14"
          aria-hidden="true"
        >
          <p className="text-[15vw] sm:text-[16vw] md:text-[17vw] lg:text-[18vw] font-black text-[#E4DFD2] tracking-tighter leading-none text-center whitespace-nowrap">
            Acadence
          </p>
        </div>
      </footer>
    </>
  );
}
