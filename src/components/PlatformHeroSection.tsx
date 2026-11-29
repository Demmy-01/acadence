"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import {
  m,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

interface MarqueeItem {
  id: number;
  image: string;
  title: string;
  category: string;
}

// Each card names a capability from the product brief.
const marqueeItems: MarqueeItem[] = [
  { id: 1, image: "/images/stage-01-onboarding.jpg", title: "Academic Profile", category: "DEPARTMENT SETUP" },
  { id: 2, image: "/images/feature-discover.jpg", title: "Topic Discovery", category: "FEASIBILITY CHECK" },
  { id: 3, image: "/images/stage-02-discovery.jpg", title: "Project Brief", category: "AIM & OBJECTIVES" },
  { id: 4, image: "/images/feature-research.jpg", title: "Literature Review", category: "SOURCE-LINKED" },
  { id: 5, image: "/images/stage-03-foundation.jpg", title: "Methodology", category: "GUIDED CHOICES" },
  { id: 6, image: "/images/feature-intelligence.jpg", title: "AI Supervisor", category: "NEXT-STEP GUIDANCE" },
  { id: 7, image: "/images/feature-workspace.jpg", title: "Structured Editor", category: "AUTOSAVE & HISTORY" },
  { id: 8, image: "/images/stage-04-develop.jpg", title: "Chapter Drafting", category: "REVIEW & APPROVE" },
  { id: 9, image: "/images/problem-methodology.jpg", title: "Data Analysis", category: "YOUR REAL DATA" },
  { id: 10, image: "/images/feature-studio.jpg", title: "Software Projects", category: "IMPLEMENTATION" },
  { id: 11, image: "/images/hero-library-architecture.jpg", title: "Citations", category: "APA · IEEE · HARVARD" },
  { id: 12, image: "/images/stage-05-submission.jpg", title: "Final Export", category: "DOCX & PDF" },
];

const displayItems = [...marqueeItems, ...marqueeItems, ...marqueeItems];
const BASE_SPEED = 1.1; // px per 60fps frame
const EASE = [0.22, 1, 0.36, 1] as const;

export default function PlatformHeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // Animation state lives in refs / motion values so the loop never re-renders React.
  const offset = useMotionValue(0);
  const setWidth = useRef(0);
  const speed = useRef(1);
  const drag = useRef<{ active: boolean; startX: number; startOffset: number }>({
    active: false,
    startX: 0,
    startOffset: 0,
  });

  const inView = useInView(containerRef, { margin: "100px" });
  const reduceMotion = useReducedMotion();

  // Width of one set of cards (the track renders three) — measured, so it stays seamless at every breakpoint.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      setWidth.current = track.scrollWidth / 3;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, []);

  const x = useTransform(offset, (v) => {
    const w = setWidth.current || 1;
    return -(((v % w) + w) % w) - w; // start on the middle set so dragging either way never shows a gap
  });

  useAnimationFrame((_, delta) => {
    if (!inView || reduceMotion || drag.current.active) return;
    offset.set(offset.get() + BASE_SPEED * speed.current * (delta / 16.67));
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    drag.current = { active: true, startX: e.clientX, startOffset: offset.get() };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current.active) {
      offset.set(drag.current.startOffset - (e.clientX - drag.current.startX) * 1.2);
      return;
    }
    if (e.pointerType !== "mouse" || !containerRef.current) return;
    // Cursor position steers speed: centre = normal, right = faster, left = reverse.
    const rect = containerRef.current.getBoundingClientRect();
    const fromCenter = (e.clientX - rect.left) / rect.width - 0.5;
    speed.current = fromCenter > 0 ? 1 + fromCenter * 6 : -1 + fromCenter * 6;
  };

  const endDrag = () => {
    drag.current.active = false;
  };

  const handlePointerLeave = () => {
    endDrag();
    speed.current = 1;
  };

  // Horizontal trackpad swipes scrub the carousel; vertical wheel keeps scrolling the page.
  const handleWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) offset.set(offset.get() + e.deltaX * 0.8);
  };

  return (
    <section className="relative pt-28 pb-20 sm:pt-32 md:pt-40 md:pb-32 bg-ivory overflow-hidden select-none border-b border-[#EAE7DF]">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[min(1000px,100vw)] h-[500px] bg-gradient-to-b from-brand-100/40 via-ivory-deep/40 to-transparent blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-12 relative z-10 text-center">
        <m.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="inline-flex flex-wrap items-center justify-center gap-2 mb-6 px-4 py-1.5 rounded-full bg-brand-50 border border-brand-200 shadow-2xs"
        >
          <span className="w-2 h-2 rounded-full bg-brand-600 animate-pulse" />
          <span className="text-[11px] sm:text-xs font-mono font-bold tracking-wider text-brand-900 uppercase">
            Free at launch · Every faculty
          </span>
        </m.div>

        <m.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
          className="text-[clamp(2.4rem,7.5vw,4.75rem)] font-extrabold tracking-tight text-[#171717] leading-[1.05] mb-6 max-w-4xl mx-auto"
        >
          Every stage of your project,{" "}
          <span className="font-accent font-medium tracking-tight text-brand-600">
            one guided workspace.
          </span>
        </m.h1>

        <m.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
          className="text-base sm:text-lg md:text-xl text-[#444444] font-normal leading-relaxed max-w-2xl mx-auto mb-10 sm:mb-12"
        >
          Topic discovery, source-backed research, chapter-by-chapter guidance,
          questionnaires and analysis of your own data, software project
          support, citations and DOCX/PDF export.
        </m.p>
      </div>

      {/* Curved marquee — drag, swipe or steer with the cursor */}
      <m.div
        ref={containerRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.3 }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={handlePointerLeave}
        onWheel={handleWheel}
        className="relative w-full my-4 py-8 overflow-hidden cursor-grab active:cursor-grabbing touch-pan-y"
        style={{
          maskImage: "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
        }}
        aria-label="Acadence capabilities"
        role="region"
      >
        <m.div ref={trackRef} className="flex gap-5 w-max will-change-transform" style={{ x }}>
          {displayItems.map((item, idx) => {
            // Gentle concave arc: edge cards lift and tilt slightly
            const positionInSet = idx % marqueeItems.length;
            const centerDistance = Math.abs(positionInSet - marqueeItems.length / 2);
            const verticalLift = centerDistance * 3.5;
            const tilt = (positionInSet - marqueeItems.length / 2) * 1.2;
            const isDuplicate = idx < marqueeItems.length || idx >= marqueeItems.length * 2;

            return (
              <div
                key={`${item.id}-${idx}`}
                aria-hidden={isDuplicate || undefined}
                style={{ transform: `translateY(${verticalLift}px) rotate(${tilt}deg)` }}
                className="group relative w-52 sm:w-64 h-72 sm:h-88 rounded-2xl sm:rounded-3xl overflow-hidden shrink-0 shadow-lg border border-black/10 bg-[#171717]"
              >
                <Image
                  src={item.image}
                  alt=""
                  fill
                  draggable={false}
                  sizes="(max-width: 640px) 208px, 256px"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10 z-10" />
                <div className="absolute top-4 left-4 right-4 z-20">
                  <span className="inline-block text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider text-white/90 bg-black/50 px-2.5 py-1 rounded-full border border-white/20">
                    {item.category}
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 right-4 z-20">
                  <p className="text-base sm:text-lg font-bold text-white tracking-tight leading-snug drop-shadow-sm">
                    {item.title}
                  </p>
                </div>
              </div>
            );
          })}
        </m.div>
      </m.div>

      {/* CTA with handwritten annotations */}
      <div className="max-w-md mx-auto px-5 sm:px-6 text-center mt-6 relative z-20">
        <div className="relative inline-block">
          <div className="absolute -left-24 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1.5 pointer-events-none">
            <span className="font-accent text-base text-[#555555] rotate-[-8deg]">
              It&apos;s free
            </span>
            <svg className="w-6 h-6 text-brand-500 rotate-[-20deg]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </div>

          <Link
            href="/signup"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm tracking-wide shadow-[0_12px_32px_rgba(63,93,136,0.35)] hover:shadow-[0_16px_40px_rgba(63,93,136,0.45)] hover:scale-105 transition-all duration-300"
          >
            <span>Start your project</span>
            <ArrowRight size={16} />
          </Link>

          <div className="absolute -right-40 top-1/2 -translate-y-1/2 hidden md:flex items-center gap-2 pointer-events-none">
            <svg className="w-8 h-8 text-brand-500 -scale-x-100 rotate-[-45deg]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span className="font-accent text-base text-[#555555] rotate-[6deg] text-left">
              No payment needed
            </span>
          </div>
        </div>

        <p className="text-[11px] font-mono text-[#888888] mt-4 flex items-center justify-center gap-1.5">
          <Sparkles size={12} className="text-brand-400" />
          <span className="hidden md:inline">Drag the carousel, or move your cursor across it to change speed</span>
          <span className="md:hidden">Swipe the carousel to explore</span>
        </p>
      </div>
    </section>
  );
}
