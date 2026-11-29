import React from "react";
import {
  ShieldCheck,
  UserCheck,
  Tags,
  Link2,
  Ban,
  Scale,
  Lock,
} from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";

// Principles taken directly from section 5 of the product brief.
const principles = [
  {
    icon: UserCheck,
    title: "You stay in charge",
    desc: "You approve the topic, make the research decisions, collect the data, interpret the findings and do the final review. Acadence supports your learning — it doesn't replace it or your supervisor.",
  },
  {
    icon: Tags,
    title: "Everything is clearly labelled",
    desc: "Sourced facts, AI suggestions, your own writing and unverified material are always distinguished, so you know exactly what you are submitting.",
  },
  {
    icon: Link2,
    title: "Traceable sources",
    desc: "Claims link to the sources behind them, with the evidence available to inspect. Missing or unverified details — author, year, DOI — are flagged, never filled in.",
  },
  {
    icon: Ban,
    title: "Nothing is fabricated",
    desc: "No invented citations, quotations, questionnaire responses, lab or test results — and no fake supervisor approvals.",
  },
  {
    icon: Scale,
    title: "Your university's rules come first",
    desc: "We encourage you to follow your institution's policies on AI use, authorship, research ethics, consent and plagiarism.",
  },
  {
    icon: Lock,
    title: "Your work stays private",
    desc: "Privacy-conscious data handling, secure sign-in and access controls protect your project files and research data.",
  },
];

export default function AcademicIntegritySection() {
  return (
    <section
      id="integrity"
      className="relative py-20 sm:py-28 md:py-36 bg-ivory border-t border-[#E5E5E5]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <Reveal className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full bg-ivory-deep border border-[#E5E5E5] shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-brand-600" />
              <span className="text-xs font-mono font-bold tracking-[0.2em] text-[#171717] uppercase">
                03 / ACADEMIC INTEGRITY
              </span>
            </div>
            <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#171717] leading-[1.08] mb-6 sm:mb-8">
              Guidance that{" "}
              <span className="font-accent font-medium tracking-tight text-brand-600">
                keeps you the author.
              </span>
            </h2>
            <p className="text-base sm:text-lg text-[#333333] font-normal leading-relaxed mb-6">
              Acadence is an academic project assistant, not a shortcut. It
              explains, suggests and checks — but the learning, the research and
              the final decisions remain yours.
            </p>

            <div className="mt-8 p-5 sm:p-6 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-emerald-600 text-[#FFFFFF] flex items-center justify-center shrink-0 shadow-md">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-emerald-950 tracking-tight">Our commitment</h3>
                <p className="text-xs sm:text-sm text-emerald-900 mt-1 leading-relaxed">
                  Acadence will never present fabricated research, references or
                  data as genuine. It does not guarantee topic originality or
                  academic approval — your supervisor and department decide that.
                </p>
              </div>
            </div>
          </Reveal>

          <RevealGroup className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4" stagger={0.07}>
            {principles.map(({ icon: Icon, title, desc }) => (
              <RevealItem
                key={title}
                className="p-5 sm:p-6 rounded-2xl bg-ivory-deep border border-[#E5E5E5] hover:border-emerald-300 hover:bg-[#FFFFFF] transition-colors group"
              >
                <div className="w-9 h-9 rounded-xl bg-white border border-[#E5E5E5] text-emerald-700 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Icon size={17} />
                </div>
                <h3 className="text-base font-bold text-[#171717] tracking-tight mb-1.5">{title}</h3>
                <p className="text-sm text-[#555555] leading-relaxed">{desc}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
