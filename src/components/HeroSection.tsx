"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { m } from "framer-motion";
import {
  FileCheck2,
  Library,
  BookOpen,
  Compass,
  FilePenLine,
  Telescope,
  ArrowRight,
  Link2,
} from "lucide-react";

// Illustrative project states from the brief — these describe product capabilities,
// not real usage statistics.
const orbitalCards = [
  {
    id: 1,
    title: "Topic approved",
    meta: "Supervisor sign-off recorded",
    detail: "Feasibility, scope and objectives checked before you commit.",
    icon: <FileCheck2 className="w-4 h-4 text-emerald-600" />,
    iconBg: "bg-emerald-50 border-emerald-200",
    accentText: "text-emerald-700",
    dotColor: "bg-emerald-500",
    className: "card-orbit-0",
  },
  {
    id: 2,
    title: "12 sources reviewed",
    meta: "Each one linked & verifiable",
    detail: "Author, year, venue and DOI captured — gaps are clearly flagged.",
    icon: <Library className="w-4 h-4 text-blue-600" />,
    iconBg: "bg-blue-50 border-blue-200",
    accentText: "text-blue-700",
    dotColor: "bg-blue-500",
    className: "card-orbit-1",
  },
  {
    id: 3,
    title: "Chapter 01 · In progress",
    meta: "Background of the study",
    detail: "Built section by section, with your review at every step.",
    icon: <BookOpen className="w-4 h-4 text-brand-600" />,
    iconBg: "bg-brand-50 border-brand-200",
    accentText: "text-brand-700",
    dotColor: "bg-brand-500",
    className: "card-orbit-2",
  },
  {
    id: 4,
    title: "Methodology mapped",
    meta: "Survey design · Likert scale",
    detail: "Population, sampling and instruments explained in plain language.",
    icon: <Compass className="w-4 h-4 text-violet-600" />,
    iconBg: "bg-violet-50 border-violet-200",
    accentText: "text-violet-700",
    dotColor: "bg-violet-500",
    className: "card-orbit-3",
  },
  {
    id: 5,
    title: "Draft ready for review",
    meta: "2.1 Conceptual review",
    detail: "Nothing is treated as final until you read, edit and approve it.",
    icon: <FilePenLine className="w-4 h-4 text-amber-600" />,
    iconBg: "bg-amber-50 border-amber-200",
    accentText: "text-amber-700",
    dotColor: "bg-amber-500",
    className: "card-orbit-4",
  },
  {
    id: 6,
    title: "Research gap identified",
    meta: "Backed by 4 linked studies",
    detail: "Comparisons stay faithful to what each source actually found.",
    icon: <Telescope className="w-4 h-4 text-sky-700" />,
    iconBg: "bg-sky-50 border-sky-200",
    accentText: "text-sky-800",
    dotColor: "bg-sky-600",
    className: "card-orbit-5",
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

function OrbitCardBody({
  card,
  expandable,
}: {
  card: (typeof orbitalCards)[number];
  expandable: boolean;
}) {
  return (
    <div
      className={`bg-[#FFFFFF]/95 border border-[#E5E5E5] shadow-[0_10px_35px_rgba(0,0,0,0.07)] rounded-xl px-4 py-3 flex items-start gap-3 transition-all duration-300 ${
        expandable
          ? "w-[236px] group-hover/orbit:bg-white group-hover/orbit:border-[#171717]/25 group-hover/orbit:shadow-[0_18px_48px_rgba(23,23,23,0.16)] group-hover/orbit:scale-[1.06] group-focus-visible/orbit:scale-[1.06] group-focus-visible/orbit:bg-white"
          : "w-full h-full"
      }`}
    >
      <div
        className={`w-8 h-8 rounded-lg ${card.iconBg} border flex items-center justify-center shrink-0`}
      >
        {card.icon}
      </div>
      <div className="text-left min-w-0">
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${card.dotColor}`} />
          <p className="text-xs font-bold text-[#171717] tracking-tight leading-tight">
            {card.title}
          </p>
        </div>
        <p className={`text-[11px] ${card.accentText} font-medium tracking-tight mt-0.5`}>
          {card.meta}
        </p>
        {expandable ? (
          <p className="text-[11px] leading-snug text-[#555555] max-h-0 opacity-0 overflow-hidden transition-all duration-300 group-hover/orbit:max-h-16 group-hover/orbit:opacity-100 group-hover/orbit:mt-1.5 group-focus-visible/orbit:max-h-16 group-focus-visible/orbit:opacity-100 group-focus-visible/orbit:mt-1.5">
            {card.detail}
          </p>
        ) : (
          <p className="text-[11px] leading-snug text-[#555555] mt-1.5">{card.detail}</p>
        )}
      </div>
    </div>
  );
}

export default function HeroSection() {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <section
      id="hero"
      className="relative flex flex-col items-center justify-center pt-28 sm:pt-32 pb-16 sm:pb-20 overflow-hidden bg-ivory"
    >
      {/* Ambient glow + architectural grid */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(700px,100vw)] h-[450px] bg-gradient-to-tr from-brand-100/40 via-amber-50/30 to-blue-50/30 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#E5E5E5_1px,transparent_1px),linear-gradient(to_bottom,#E5E5E5_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40 pointer-events-none" />

      <div className="w-full max-w-6xl mx-auto px-5 sm:px-6 text-center relative z-10 flex flex-col items-center">
        <div
          style={{ animationDelay: "0ms" }}
          className="rise-in inline-flex flex-wrap items-center justify-center gap-2 px-4 py-1.5 rounded-full border border-brand-200 bg-brand-50/60 text-[11px] sm:text-xs font-medium tracking-wider text-brand-950 mb-6 sm:mb-8 uppercase shadow-sm max-w-full"
        >
          <span className="w-2 h-2 rounded-full bg-brand-600 animate-pulse" />
          <span>Built for Nigerian university students</span>
          <span className="text-[10px] font-mono font-bold bg-brand-600 text-white px-2 py-0.5 rounded-full">
            FREE AT LAUNCH
          </span>
        </div>

        {/* Oversized editorial headline (copy from the brief) */}
        <h1 className="font-extrabold tracking-tight text-[#171717] leading-[0.98] text-[clamp(2.9rem,11vw,8.5rem)]">
          <span className="rise-in block" style={{ animationDelay: "80ms" }}>
            Your final year.
          </span>
          <span
            className="rise-in block font-accent font-medium tracking-tight text-brand-600 pr-1"
            style={{ animationDelay: "200ms" }}
          >
            A clearer path.
          </span>
        </h1>

        <p
          style={{ animationDelay: "320ms" }}
          className="rise-in mt-6 sm:mt-8 text-base sm:text-lg md:text-xl text-[#333333] max-w-2xl font-normal leading-relaxed"
        >
          From your first research idea to a completed academic project. Get
          thoughtful guidance, credible research support and a workspace built
          around your university&apos;s requirements.
        </p>

        <div
          style={{ animationDelay: "420ms" }}
          className="rise-in mt-8 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto max-w-sm sm:max-w-none"
        >
          <Link
            href="/signup"
            className="px-8 py-4 rounded-full text-sm font-semibold tracking-wide bg-[#171717] text-[#FFFFFF] hover:bg-brand-950 hover:shadow-[0_12px_28px_-5px_rgba(63,93,136,0.3)] transition-all hover:scale-[1.02] flex items-center justify-center gap-2 group"
          >
            Start your project
            <ArrowRight size={16} className="text-brand-400 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/platform#how-it-works"
            className="px-8 py-4 rounded-full text-sm font-semibold tracking-wide bg-ivory-deep text-[#171717] border border-[#E5E5E5] hover:border-brand-400/50 hover:bg-[#FFFFFF] transition-all text-center"
          >
            See how it works
          </Link>
        </div>
      </div>

      {/* Central still-life + orbiting cards */}
      <div
        style={{ animationDelay: "450ms", animationDuration: "1s" }}
        className="rise-in relative w-full max-w-5xl h-[400px] sm:h-[480px] lg:h-[520px] mt-10 sm:mt-12 flex items-center justify-center"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
      >
        <div className="absolute w-[300px] sm:w-[500px] h-[50px] bg-[#171717]/14 rounded-[100%] blur-2xl translate-y-36 pointer-events-none" />
        <div className="absolute w-72 sm:w-88 h-72 sm:h-88 bg-gradient-to-tr from-brand-500/20 via-amber-400/15 to-blue-500/15 rounded-full blur-3xl pointer-events-none -translate-y-4" />

        {/* Layered academic folio built from real photography */}
        <div className="relative z-20 flex items-center justify-center perspective-[1200px]">
          <div className="relative w-64 sm:w-80 h-[350px] sm:h-[420px] transition-transform duration-700 ease-out hover:rotate-y-6">
            {/* Layer 1 — library */}
            <div className="absolute inset-0 bg-[#E5E5E5] rounded-2xl transform -rotate-6 translate-y-5 translate-x-4 shadow-xl border border-[#171717]/15 overflow-hidden">
              <Image
                src="/images/hero-library-architecture.jpg"
                alt=""
                fill
                sizes="(max-width: 640px) 256px, 320px"
                className="object-cover opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex justify-between items-center text-[10px] font-mono text-white/90">
                <span className="tracking-widest uppercase font-bold text-amber-300">REFERENCES</span>
                <span className="bg-brand-600 text-white px-2 py-0.5 rounded text-[9px] font-bold">APA 7</span>
              </div>
            </div>

            {/* Layer 2 — open volume */}
            <div className="absolute inset-0 bg-ivory-deep rounded-2xl transform rotate-3 translate-y-2.5 -translate-x-3 shadow-lg border border-[#E5E5E5] overflow-hidden">
              <Image
                src="/images/hero-book-vibrant.jpg"
                alt=""
                fill
                sizes="(max-width: 640px) 256px, 320px"
                className="object-cover opacity-65"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-transparent to-black/60 p-5 flex flex-col justify-between">
                <div className="flex justify-between items-center text-[10px] font-mono text-[#171717] font-bold">
                  <span className="bg-white/90 px-2 py-0.5 rounded border border-[#E5E5E5]">
                    FIG 3.1 — RESEARCH DESIGN
                  </span>
                  <span className="w-2 h-2 rounded-full bg-brand-600 ring-2 ring-white" />
                </div>
                <div className="bg-black/65 text-white p-2.5 rounded-lg text-[10px] font-mono flex items-center justify-between">
                  <span>METHODOLOGY</span>
                  <span className="text-emerald-400 font-bold">MAPPED</span>
                </div>
              </div>
            </div>

            {/* Layer 3 — primary project folio */}
            <div className="absolute inset-0 bg-[#FFFFFF] rounded-2xl shadow-[0_28px_70px_rgba(23,23,23,0.18)] border border-[#E5E5E5] flex flex-col justify-between overflow-hidden">
              <div className="relative h-[195px] sm:h-[235px] w-full overflow-hidden bg-[#171717]">
                <Image
                  src="/images/hero-red-journal.jpg"
                  alt="An open research journal on a desk"
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(max-width: 640px) 256px, 320px"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20" />

                {/* Ribbon bookmark */}
                <div className="absolute top-0 right-7 w-4 sm:w-5 h-20 bg-gradient-to-b from-brand-500 via-brand-600 to-brand-700 shadow-[0_4px_12px_rgba(63,93,136,0.4)] z-30">
                  <div className="absolute -bottom-2.5 left-0 w-0 h-0 border-l-[8px] sm:border-l-[10px] border-l-brand-700 border-r-[8px] sm:border-r-[10px] border-r-brand-700 border-b-[10px] border-b-transparent" />
                </div>

                <div className="relative z-10 p-4 sm:p-5 flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-brand-600/90 border border-brand-300 text-white flex items-center justify-center shadow-lg">
                      <span className="font-accent text-2xl font-normal leading-none pr-0.5">A.</span>
                    </div>
                    <span className="text-[11px] font-mono tracking-widest text-white/90 uppercase font-semibold">
                      Acadence
                    </span>
                  </div>
                </div>

                <div className="absolute bottom-3 left-4 right-4 z-10">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-brand-300 font-semibold block mb-0.5">
                    Final-year project
                  </span>
                  <p className="text-base sm:text-lg font-bold text-white tracking-tight leading-snug drop-shadow-sm">
                    Chapter One — Introduction
                  </p>
                </div>
              </div>

              <div className="p-4 sm:p-5 bg-gradient-to-b from-[#FFFFFF] to-ivory-deep flex-1 flex flex-col justify-between gap-3">
                <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[#E5E5E5] shadow-xs">
                  <div className="w-10 h-10 rounded-lg shrink-0 border border-brand-200 bg-brand-50 flex items-center justify-center">
                    <Link2 className="w-4 h-4 text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#171717] truncate">
                        Section 1.2 drafted
                      </span>
                      <span className="text-[9px] font-mono font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 shrink-0">
                        IN REVIEW
                      </span>
                    </div>
                    <p className="text-[10px] text-brand-600 font-medium truncate mt-0.5">
                      Every claim linked to its source
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#E5E5E5] pt-2.5 flex justify-between items-center gap-2 text-[10px] font-mono">
                  <span className="flex items-center gap-1.5 text-[#333333] font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    AUTOSAVED
                  </span>
                  <span className="text-brand-700 font-bold bg-brand-50 px-2 py-0.5 rounded border border-brand-200 truncate">
                    DEPT. TEMPLATE APPLIED
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop: orbiting cards. Hover/focus pauses the orbit and reveals detail. */}
        <ul className="hidden lg:contents" aria-label="What Acadence tracks for you">
          {orbitalCards.map((card) => (
            <li
              key={card.id}
              tabIndex={0}
              className={`group/orbit absolute z-30 rounded-xl outline-none hover:z-50! focus-visible:z-50! ${card.className}`}
              style={{ animationPlayState: isPaused ? "paused" : "running" }}
            >
              <OrbitCardBody card={card} expandable />
            </li>
          ))}
        </ul>
      </div>

      {/* Mobile & tablet: a calm, readable grid instead of a shrunken orbit */}
      <ul
        className="lg:hidden relative z-20 w-full max-w-2xl px-5 sm:px-6 mt-8 grid grid-cols-1 min-[480px]:grid-cols-2 gap-3"
        aria-label="What Acadence tracks for you"
      >
        {orbitalCards.map((card, i) => (
          <m.li
            key={card.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5, delay: (i % 2) * 0.08, ease: EASE }}
          >
            <OrbitCardBody card={card} expandable={false} />
          </m.li>
        ))}
      </ul>
    </section>
  );
}
