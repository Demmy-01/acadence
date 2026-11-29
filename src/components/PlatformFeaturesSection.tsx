"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Compass,
  Library,
  Bot,
  ClipboardList,
  SquareCode,
  FileDown,
  ArrowRight,
  Check,
} from "lucide-react";
import { m, useScroll, useTransform } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/* Word-by-word reveal — used only for short headlines (cheap: opacity + translate, no blur). */
function AnimatedWords({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <m.span
      className="inline-flex flex-wrap"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.6 }}
      transition={{ staggerChildren: 0.05, delayChildren: delay }}
    >
      {text.split(" ").map((word, i) => (
        <m.span
          key={i}
          className="mr-[0.28em] inline-block"
          variants={{
            hidden: { opacity: 0, y: 18 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
          }}
        >
          {word}
        </m.span>
      ))}
    </m.span>
  );
}

/* ------------------------------------------------------------------ */
/*  Capabilities from the product brief                                */
/* ------------------------------------------------------------------ */
const features = [
  {
    num: "01",
    name: "Topic discovery",
    title: "Find a topic that is relevant, feasible and yours",
    desc: "Get topic suggestions based on your department, interests, resources and project type. Each one explains the problem area, aim, objectives, likely methodology and feasibility — and you can refine it if it is too broad or too narrow.",
    icon: <Compass className="w-5 h-5 text-emerald-600" />,
    iconBg: "bg-emerald-50 border-emerald-200",
    pill: "Feasibility check",
    dotColor: "bg-emerald-500",
    image: "/images/feature-discover.jpg",
    tagBg: "bg-emerald-50/60 border-emerald-200/60",
    tags: ["Save topic options", "Record supervisor approval", "No originality guarantees — just honest gap checks"],
  },
  {
    num: "02",
    name: "Research & sources",
    title: "Credible literature you can actually trace",
    desc: "Search scholarly sources, capture author, title, year, venue and DOI, and connect every claim to the source behind it. Anything that cannot be verified is clearly labelled — Acadence never invents authors, journals, DOIs or quotations.",
    icon: <Library className="w-5 h-5 text-brand-600" />,
    iconBg: "bg-brand-50 border-brand-200",
    pill: "Source-linked claims",
    dotColor: "bg-brand-500",
    image: "/images/feature-research.jpg",
    tagBg: "bg-brand-50/60 border-brand-200/60",
    tags: ["Literature themes", "Research gaps", "Unverified data flagged"],
  },
  {
    num: "03",
    name: "AI supervisor",
    title: "Guided chapter development, one section at a time",
    desc: "Your AI supervisor keeps the approved title, objectives and methodology in context, explains what each section must achieve, drafts it with you, and waits for your review and approval before anything becomes part of the project.",
    icon: <Bot className="w-5 h-5 text-violet-600" />,
    iconBg: "bg-violet-50 border-violet-200",
    pill: "Next step, always clear",
    dotColor: "bg-violet-500",
    image: "/images/feature-intelligence.jpg",
    tagBg: "bg-violet-50/60 border-violet-200/60",
    tags: ["Explain · improve · summarise", "Flags unsupported claims", "Discipline-aware structure"],
  },
  {
    num: "04",
    name: "Questionnaires & analysis",
    title: "Collect real data, then analyse it properly",
    desc: "Draft questionnaires, interview guides and consent wording, and understand sampling in plain language. Upload the genuine responses you collect, and get analysis with the calculations, assumptions, charts and interpretation shown.",
    icon: <ClipboardList className="w-5 h-5 text-blue-600" />,
    iconBg: "bg-blue-50 border-blue-200",
    pill: "Your real data only",
    dotColor: "bg-blue-500",
    image: "/images/feature-methodology.jpg",
    tagBg: "bg-blue-50/60 border-blue-200/60",
    tags: ["Descriptive & inferential", "Charts & tables", "Never fabricates respondents"],
  },
  {
    num: "05",
    name: "Practical projects",
    title: "Software and practical work, documented",
    desc: "For software projects: requirements, architecture, database design, diagrams, code and test plans — with generated code kept separate from verified, working software. Other disciplines get experiment planning, statistical work, simulations or case-study workflows.",
    icon: <SquareCode className="w-5 h-5 text-amber-600" />,
    iconBg: "bg-amber-50 border-amber-200",
    pill: "Implementation support",
    dotColor: "bg-amber-500",
    image: "/images/feature-studio.jpg",
    tagBg: "bg-amber-50/60 border-amber-200/60",
    tags: ["UML & system diagrams", "Test plans", "User guides"],
  },
  {
    num: "06",
    name: "Citations & export",
    title: "Formatted to your department, exported in one click",
    desc: "Reference in APA, IEEE, Harvard or your institution's variant. Acadence assembles approved chapters, preliminary pages, tables, figures and appendices, applies your department template, checks consistency, and exports to DOCX or PDF.",
    icon: <FileDown className="w-5 h-5 text-teal-700" />,
    iconBg: "bg-teal-50 border-teal-200",
    pill: "DOCX & PDF",
    dotColor: "bg-teal-500",
    image: "/images/stage-05-submission.jpg",
    tagBg: "bg-teal-50/60 border-teal-200/60",
    tags: ["Department templates", "Version history", "Final review checklist"],
  },
];

/* ------------------------------------------------------------------ */
/*  Single feature row — alternating layout with parallax image       */
/* ------------------------------------------------------------------ */
function FeatureRow({
  feature,
  index,
  isReversed,
}: {
  feature: (typeof features)[number];
  index: number;
  isReversed: boolean;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: rowRef, offset: ["start end", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [30, -30]);

  return (
    <div ref={rowRef} className="relative">
      {index < features.length - 1 && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full w-px h-12 md:h-20 bg-gradient-to-b from-[#D4D4D4] to-transparent z-0" />
      )}

      <m.article
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="group relative grid grid-cols-1 lg:grid-cols-2 items-stretch bg-white rounded-3xl border border-[#E8E5E0] overflow-hidden transition-shadow duration-500 hover:shadow-[0_30px_80px_rgba(23,23,23,0.08)]"
      >
        {/* Image */}
        <div
          className={`relative overflow-hidden min-h-[220px] sm:min-h-[320px] lg:min-h-[440px] ${
            isReversed ? "lg:order-2" : "lg:order-1"
          }`}
        >
          <m.div className="absolute -inset-y-8 inset-x-0" style={{ y: imageY }}>
            <Image
              src={feature.image}
              alt=""
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              sizes="(max-width: 1024px) 100vw, 560px"
            />
          </m.div>

          <m.div
            initial={{ opacity: 0, x: isReversed ? 20 : -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4, ease: EASE }}
            className={`absolute bottom-5 z-20 ${isReversed ? "right-5" : "left-5"}`}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-white/60 shadow-lg">
              <span className={`w-2 h-2 rounded-full ${feature.dotColor}`} />
              <span className="text-[11px] font-semibold tracking-wide text-[#333]">{feature.pill}</span>
            </div>
          </m.div>
        </div>

        {/* Content */}
        <div
          className={`relative flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-16 ${
            isReversed ? "lg:order-1" : "lg:order-2"
          }`}
        >
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <span className="font-mono text-5xl sm:text-7xl font-black text-[#F0EDE8] select-none leading-none" aria-hidden="true">
              {feature.num}
            </span>
            <m.div
              initial={{ opacity: 0, scale: 0.6, rotate: -45 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
              className={`w-12 h-12 rounded-2xl ${feature.iconBg} border flex items-center justify-center shadow-sm`}
            >
              {feature.icon}
            </m.div>
          </div>

          <h3 className="text-sm font-mono font-bold uppercase tracking-[0.15em] text-brand-600 mb-3">
            {feature.name}
          </h3>

          <p className="text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight leading-snug mb-4">
            <AnimatedWords text={feature.title} delay={0.15} />
          </p>

          <m.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.25, ease: EASE }}
            className="text-sm sm:text-base text-[#555555] leading-relaxed mb-6 sm:mb-8"
          >
            {feature.desc}
          </m.p>

          <m.ul
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.35, ease: EASE }}
            className="flex flex-wrap gap-2"
          >
            {feature.tags.map((tag) => (
              <li
                key={tag}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] sm:text-xs font-medium text-[#333333] ${feature.tagBg}`}
              >
                <Check size={12} className="text-[#171717]/60 shrink-0" />
                {tag}
              </li>
            ))}
          </m.ul>
        </div>
      </m.article>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main section component                                            */
/* ------------------------------------------------------------------ */
export default function PlatformFeaturesSection() {
  return (
    <section id="features" className="relative py-20 sm:py-28 md:py-36 bg-ivory overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.025] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#171717 1px, transparent 1px), linear-gradient(90deg, #171717 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      <div className="relative max-w-6xl mx-auto px-5 sm:px-6 md:px-12">
        <div className="max-w-3xl mb-14 md:mb-24">
          <m.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 mb-5 px-3 py-1 rounded-full bg-white border border-[#E5E5E5] shadow-xs"
          >
            <span className="w-2 h-2 rounded-full bg-brand-600" />
            <span className="text-xs font-mono font-bold tracking-[0.2em] text-[#171717] uppercase">
              01 / CAPABILITIES
            </span>
          </m.div>

          <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#171717] leading-[1.08] mb-6">
            <AnimatedWords text="Everything your project" delay={0.05} />
            <br />
            <span className="font-accent font-medium tracking-tight text-brand-600">
              <AnimatedWords text="needs to get done." delay={0.25} />
            </span>
          </h2>

          <m.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.35, ease: EASE }}
            className="text-base sm:text-lg text-[#555] font-normal leading-relaxed max-w-xl"
          >
            From choosing a topic to exporting your final document, each part of
            Acadence solves a specific step of the final-year project — while you
            stay in charge of the decisions, the research and the data.
          </m.p>

          <m.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, delay: 0.5, ease: "easeOut" }}
            className="mt-8 h-px w-full max-w-xs bg-gradient-to-r from-brand-500/40 via-[#D4D4D4] to-transparent origin-left"
          />
        </div>

        <div className="flex flex-col gap-12 md:gap-20">
          {features.map((feature, index) => (
            <FeatureRow key={feature.num} feature={feature} index={index} isReversed={index % 2 !== 0} />
          ))}
        </div>

        <m.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mt-14 md:mt-20 flex justify-center"
        >
          <Link
            href="/signup"
            className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#171717] text-white text-sm font-semibold hover:bg-brand-950 transition-colors"
          >
            Start your project — it&apos;s free
            <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </m.div>
      </div>
    </section>
  );
}
