"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  UserCircle,
  Compass,
  ScrollText,
  FilePenLine,
  FlaskConical,
  FileDown,
} from "lucide-react";
import {
  m,
  AnimatePresence,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";

/* ================================================================== */
/*  The six steps from the product brief                               */
/* ================================================================== */
const steps = [
  {
    num: "01",
    title: "Create your academic profile",
    subtitle: "University, department and project stage",
    tag: "ACADEMIC PROFILE",
    image: "/images/stage-01-onboarding.jpg",
    icon: UserCircle,
    desc: "Tell Acadence your university, faculty, department, level and session, and whether you already have a topic. Only the questions that matter — no long forms.",
    detail:
      "Upload your department's project guideline, supervisor instructions or approved template. Acadence shows you what it understood and asks when instructions conflict.",
  },
  {
    num: "02",
    title: "Choose or refine your topic",
    subtitle: "Feasible, relevant, clearly scoped",
    tag: "TOPIC DISCOVERY",
    image: "/images/stage-02-discovery.jpg",
    icon: Compass,
    desc: "Explore topic suggestions for your discipline, or test your own idea. See the problem area, aim, objectives, likely methodology and whether it is too broad, too narrow or hard to execute.",
    detail:
      "Save your options and record your supervisor's approval or requested changes — Acadence never claims a topic is guaranteed to be original.",
  },
  {
    num: "03",
    title: "Build your project brief",
    subtitle: "One source of truth for your project",
    tag: "PROJECT BRIEF",
    image: "/images/stage-03-foundation.jpg",
    icon: ScrollText,
    desc: "Lock in your approved title, aim, objectives, research questions, scope and methodology. Every chapter that follows is written against this brief.",
    detail:
      "When a key decision changes, Acadence flags the sections that depend on it and proposes revisions — it never silently rewrites approved work.",
  },
  {
    num: "04",
    title: "Develop and review sections",
    subtitle: "Chapter by chapter, with your approval",
    tag: "GUIDED WRITING",
    image: "/images/stage-04-develop.jpg",
    icon: FilePenLine,
    desc: "Work through each chapter in the editor with your AI supervisor beside you. It explains what each section should achieve, drafts with you, and flags unsupported claims.",
    detail:
      "Drafts are only treated as accepted once you have reviewed, edited and approved them. Autosave and version history keep earlier drafts recoverable.",
  },
  {
    num: "05",
    title: "Complete research & implementation",
    subtitle: "Real data, real results",
    tag: "DATA & PRACTICAL WORK",
    image: "/images/feature-methodology.jpg",
    icon: FlaskConical,
    desc: "Create questionnaires or interview guides, collect genuine responses and upload them for analysis — or design, build and test your software or practical project.",
    detail:
      "Analysis shows calculations, assumptions, charts and interpretation. Acadence never fabricates respondents, survey results, lab results or test outcomes.",
  },
  {
    num: "06",
    title: "Review and export",
    subtitle: "Formatted to your department",
    tag: "FINAL DOCUMENT",
    image: "/images/stage-05-submission.jpg",
    icon: FileDown,
    desc: "Assemble approved chapters, preliminary pages, references, tables, figures and appendices, formatted to your department's template.",
    detail:
      "Run consistency checks across title, objectives, methodology, findings and conclusion, work through a final checklist, then export to DOCX or PDF.",
  },
];

const STEP_COUNT = steps.length;
const CARD_HEIGHT = 68;
const CARD_GAP = 10;
const EASE = [0.22, 1, 0.36, 1] as const;

/* ================================================================== */
/*  Curly SVG path — drawn with a motion value (no React re-renders)  */
/* ================================================================== */
function CurlyPath({
  progress,
  nodePositions,
  activeStep,
}: {
  progress: ReturnType<typeof useSpring>;
  nodePositions: number[];
  activeStep: number;
}) {
  const pathD = useMemo(() => {
    const xCenter = 22;
    const amplitude = 14;
    const pts = nodePositions.map((y, i) => ({
      x: xCenter + (i % 2 === 0 ? -amplitude : amplitude) * (i === 0 ? 0 : 1),
      y,
    }));
    let d = `M ${xCenter} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const midY = (prev.y + curr.y) / 2;
      d += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`;
    }
    return d;
  }, [nodePositions]);

  return (
    <svg
      className="absolute left-0 top-0 w-12 pointer-events-none overflow-visible"
      style={{ height: nodePositions[nodePositions.length - 1] + 20 }}
      aria-hidden="true"
    >
      <path d={pathD} fill="none" stroke="#E2E0D8" strokeWidth={2.5} strokeLinecap="round" />
      <m.path
        d={pathD}
        fill="none"
        stroke="#3f5d88"
        strokeWidth={3}
        strokeLinecap="round"
        style={{ pathLength: progress }}
      />
      {nodePositions.map((y, i) => {
        const reached = i <= activeStep;
        return (
          <circle
            key={i}
            cx={22}
            cy={y}
            r={reached ? 6.5 : 4.5}
            fill={reached ? "#3f5d88" : "#FFFFFF"}
            stroke={reached ? "#3f5d88" : "#C4C2BA"}
            strokeWidth={reached ? 0 : 2}
            style={{ transition: "all 0.25s ease" }}
          />
        );
      })}
    </svg>
  );
}

/* ================================================================== */
/*  Desktop detail panel                                              */
/* ================================================================== */
function DetailPanel({ stepIndex }: { stepIndex: number }) {
  const step = steps[stepIndex];
  const progressPercent = ((stepIndex + 1) / STEP_COUNT) * 100;

  return (
    <div className="bg-ivory-deep border border-brand-200/80 rounded-3xl p-6 lg:p-8 shadow-[0_20px_60px_rgba(23,23,23,0.06)] relative overflow-hidden w-full max-w-2xl mx-auto">
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#E5E5E5]">
        <m.div
          className="h-full bg-gradient-to-r from-brand-600 to-brand-400"
          initial={false}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        />
      </div>

      <div className="relative h-48 xl:h-56 w-full rounded-2xl overflow-hidden shadow-md mb-5 border border-[#171717]/10 bg-[#171717]">
        <AnimatePresence initial={false}>
          <m.div
            key={stepIndex}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <Image src={step.image} alt="" fill sizes="650px" className="object-cover" />
          </m.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20 z-10" />

        <div className="absolute top-3.5 left-4 right-4 flex justify-between items-center z-20">
          <span className="inline-flex items-center gap-1.5 bg-brand-600/95 text-white text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
            STEP {step.num} · {step.tag}
          </span>
          <span className="text-2xl font-mono font-extrabold text-white/50">
            {step.num} / {String(STEP_COUNT).padStart(2, "0")}
          </span>
        </div>

        <div className="absolute bottom-3.5 left-4 right-4 z-20">
          <h3 className="text-2xl font-bold text-white tracking-tight drop-shadow-sm mb-0.5">{step.title}</h3>
          <p className="text-sm text-brand-200 font-medium">{step.subtitle}</p>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={`desc-${stepIndex}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          <p className="text-base text-[#171717] font-medium leading-relaxed mb-4">{step.desc}</p>
          <div className="bg-[#FFFFFF] border border-brand-200/80 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-brand-600" />
              <span className="text-[11px] font-mono uppercase text-brand-950 tracking-wider font-bold">
                How Acadence helps
              </span>
            </div>
            <p className="text-sm text-[#333333] leading-relaxed">{step.detail}</p>
          </div>
        </m.div>
      </AnimatePresence>

      <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#E5E5E5]">
        <span className="text-xs font-mono font-bold text-[#171717]">
          Step {stepIndex + 1} of {STEP_COUNT}
        </span>
        <div className="flex gap-1.5">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i <= stepIndex ? "w-5 bg-brand-500" : "w-1.5 bg-[#D4D4D4]"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Desktop: pinned, scroll-driven timeline                           */
/* ================================================================== */
function PinnedTimeline() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const [activeStep, setActiveStep] = useState(0);

  // Only re-render when the step actually changes, not on every scroll tick.
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = Math.max(0, Math.min(STEP_COUNT - 1, Math.floor(latest * STEP_COUNT)));
    setActiveStep((prev) => (prev === next ? prev : next));
  });

  const nodePositions = useMemo(
    () => steps.map((_, i) => i * (CARD_HEIGHT + CARD_GAP) + CARD_HEIGHT / 2),
    []
  );

  return (
    <div ref={trackRef} style={{ height: `${STEP_COUNT * 75}vh` }} className="relative hidden lg:block">
      <div className="sticky top-0 h-screen w-full bg-ivory overflow-hidden flex items-center">
        <div className="max-w-7xl mx-auto px-12 w-full pt-16">
          <div className="grid grid-cols-12 gap-12 xl:gap-14 items-center">
            <div className="col-span-5 relative">
              <div className="absolute left-0 top-0 w-12 h-full">
                <CurlyPath progress={smoothProgress} nodePositions={nodePositions} activeStep={activeStep} />
              </div>

              <ol className="pl-12" style={{ display: "grid", gap: CARD_GAP }}>
                {steps.map((step, idx) => {
                  const isActive = idx === activeStep;
                  const isPassed = idx < activeStep;
                  const Icon = step.icon;
                  return (
                    <m.li
                      key={step.num}
                      initial={false}
                      animate={{ x: isActive ? 6 : 0, scale: isActive ? 1.02 : 1 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      style={{ height: CARD_HEIGHT }}
                      aria-current={isActive ? "step" : undefined}
                      className={`px-3 rounded-2xl border transition-colors duration-300 flex items-center gap-3.5 ${
                        isActive
                          ? "bg-[#171717] text-[#FFFFFF] border-brand-500/60 shadow-[0_12px_32px_rgba(63,93,136,0.18)]"
                          : isPassed
                          ? "bg-white text-[#171717] border-emerald-300/80"
                          : "bg-ivory-deep text-[#171717] border-[#E5E5E5]"
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center border ${
                          isActive
                            ? "bg-brand-600 border-brand-500 text-white"
                            : isPassed
                            ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                            : "bg-white border-[#E5E5E5] text-[#555555]"
                        }`}
                      >
                        <Icon className="w-[18px] h-[18px]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span
                          className={`text-[9px] font-mono font-bold uppercase tracking-wider block mb-0.5 ${
                            isActive ? "text-brand-400" : isPassed ? "text-emerald-700" : "text-brand-600"
                          }`}
                        >
                          {step.num} · {step.tag}
                        </span>
                        <h3 className={`text-sm font-bold tracking-tight truncate ${isActive ? "text-white" : "text-[#171717]"}`}>
                          {step.title}
                        </h3>
                        <p className={`text-[11px] truncate ${isActive ? "text-brand-100/80" : "text-[#666666]"}`}>
                          {step.subtitle}
                        </p>
                      </div>
                    </m.li>
                  );
                })}
              </ol>
            </div>

            <div className="col-span-7">
              <DetailPanel stepIndex={activeStep} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/*  Mobile & tablet: simple stacked steps that fade in on scroll      */
/* ================================================================== */
function StackedSteps() {
  return (
    <ol className="lg:hidden max-w-2xl mx-auto px-5 sm:px-6 pb-20 sm:pb-28 relative">
      <div className="absolute left-[39px] sm:left-[43px] top-2 bottom-24 w-px bg-gradient-to-b from-brand-300 via-[#E2E0D8] to-transparent" aria-hidden="true" />
      {steps.map((step) => {
        const Icon = step.icon;
        return (
          <m.li
            key={step.num}
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative pl-14 pb-10 last:pb-0"
          >
            <div className="absolute left-0 top-0 w-10 h-10 rounded-xl bg-[#171717] text-white flex items-center justify-center shadow-md">
              <Icon className="w-[18px] h-[18px]" />
            </div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-brand-600 block mb-1 pt-0.5">
              Step {step.num} · {step.tag}
            </span>
            <h3 className="text-xl font-bold tracking-tight text-[#171717] mb-2">{step.title}</h3>
            <div className="relative h-40 sm:h-52 rounded-2xl overflow-hidden mb-4 border border-[#171717]/10 bg-[#E5E5E5]">
              <Image src={step.image} alt="" fill sizes="(max-width: 672px) 90vw, 600px" className="object-cover" />
            </div>
            <p className="text-sm sm:text-base text-[#333333] leading-relaxed mb-3">{step.desc}</p>
            <p className="text-sm text-[#555555] leading-relaxed bg-ivory-deep border border-[#E5E5E5] rounded-xl p-3.5">
              {step.detail}
            </p>
          </m.li>
        );
      })}
    </ol>
  );
}

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative border-t border-[#E5E5E5] bg-ivory">
      <div className="pt-20 pb-12 sm:pt-24 md:pt-32 md:pb-16 max-w-7xl mx-auto px-5 sm:px-6 md:px-12">
        <m.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full bg-white border border-[#E5E5E5] shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-brand-600" />
            <span className="text-xs font-mono font-bold tracking-[0.2em] text-[#171717] uppercase">
              02 / HOW IT WORKS
            </span>
          </div>
          <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#171717] leading-[1.08] mb-6">
            From your first idea to your{" "}
            <span className="font-accent font-medium tracking-tight text-brand-600">final document.</span>
          </h2>
          <p className="text-base sm:text-lg text-[#333333] font-normal leading-relaxed">
            Six clear steps. At every point Acadence recommends the next useful
            action — and you stay involved in every decision, every source and
            every piece of data.
          </p>
        </m.div>
      </div>

      <PinnedTimeline />
      <StackedSteps />
    </section>
  );
}
