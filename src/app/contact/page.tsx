import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Bug, HelpCircle, Landmark, Lock, Mail } from "lucide-react";
import Navigation from "@/components/Navigation";
import FinalCTAAndFooter from "@/components/FinalCTAAndFooter";
import ContactForm from "@/components/ContactForm";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { SITE, hasContactEmail } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact — Acadence",
  description:
    "Get in touch with the Acadence team about your account, a problem, a privacy request or using Acadence in your department.",
  alternates: { canonical: "/contact" },
};

const reasons = [
  {
    icon: HelpCircle,
    title: "Questions",
    desc: "How Acadence works, what it can help with, and how to get started.",
  },
  {
    icon: Bug,
    title: "Report a problem",
    desc: "Something not saving, exporting or loading as expected? Tell us what happened.",
  },
  {
    icon: Lock,
    title: "Privacy requests",
    desc: "Access, correct, export or delete your data under the NDPA.",
  },
  {
    icon: Landmark,
    title: "Departments & supervisors",
    desc: "Interested in Acadence for your department? We'd like to hear from you.",
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-ivory text-[#171717] selection:bg-[#171717] selection:text-white">
      <Navigation />

      <section className="relative pt-32 sm:pt-40 pb-12 sm:pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#E7E2D6_1px,transparent_1px),linear-gradient(to_bottom,#E7E2D6_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_70%_at_30%_30%,#000_30%,transparent_100%)] opacity-60 pointer-events-none" />
        <Reveal className="relative max-w-6xl mx-auto px-5 sm:px-6 md:px-12">
          <div className="inline-flex items-center gap-2 mb-5 px-3 py-1 rounded-full bg-white border border-[#E5E1D6]">
            <span className="w-2 h-2 rounded-full bg-brand-600" />
            <span className="text-xs font-mono font-bold tracking-[0.2em] uppercase">Contact</span>
          </div>
          <h1 className="text-[clamp(2.75rem,8vw,6rem)] font-extrabold tracking-tight leading-[1]">
            Talk to a person,
            <span className="block font-accent font-medium tracking-tight text-brand-600">not a template.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base sm:text-lg text-[#444444] leading-relaxed">
            Questions, problems, feedback or privacy requests — send us a message and we&apos;ll get
            back to you. Many answers are already in the{" "}
            <Link href="/platform#faq" className="text-brand-700 underline underline-offset-4">
              FAQ
            </Link>
            .
          </p>
        </Reveal>
      </section>

      <section className="pb-20 sm:pb-28">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <RevealGroup className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4" stagger={0.07}>
            {reasons.map(({ icon: Icon, title, desc }) => (
              <RevealItem key={title} className="flex gap-4 rounded-2xl border border-[#E5E1D6] bg-white/70 p-5">
                <div className="w-10 h-10 shrink-0 rounded-xl border border-brand-200 bg-brand-50 text-brand-700 flex items-center justify-center">
                  <Icon size={18} />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight">{title}</h2>
                  <p className="mt-1 text-sm text-[#555555] leading-relaxed">{desc}</p>
                </div>
              </RevealItem>
            ))}

            <RevealItem className="flex items-center gap-3 rounded-2xl border border-dashed border-[#D9D3C4] p-5 text-sm text-[#555555]">
              <Mail size={18} className="text-brand-600 shrink-0" />
              {hasContactEmail ? (
                <span>
                  Prefer email? Write to{" "}
                  <a href={`mailto:${SITE.contactEmail}`} className="font-semibold text-brand-700 underline underline-offset-4">
                    {SITE.contactEmail}
                  </a>
                </span>
              ) : (
                <span>A direct email address is coming soon.</span>
              )}
            </RevealItem>
          </RevealGroup>

          <Reveal delay={0.1} className="lg:col-span-7 rounded-[28px] border border-[#E5E1D6] bg-white p-6 sm:p-10 shadow-[0_20px_60px_rgba(23,23,23,0.05)]">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Send a message</h2>
            <p className="mt-2 mb-7 text-sm text-[#666666]">
              For data requests, please use the email address linked to your Acadence account. See our{" "}
              <Link href="/privacy" className="text-brand-700 underline underline-offset-4 inline-flex items-center gap-0.5">
                Privacy Policy <ArrowUpRight size={12} />
              </Link>
              .
            </p>
            <ContactForm />
          </Reveal>
        </div>
      </section>

      <FinalCTAAndFooter showCTA={false} />
    </main>
  );
}
