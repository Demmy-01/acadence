import React from "react";
import {
  FileText,
  Sparkles,
  CheckCircle2,
  FolderKanban,
  Send,
  AlertTriangle,
  Link2,
  Maximize2,
  SlidersHorizontal,
} from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

// Typical Nigerian undergraduate chapter structure (configurable per department in the product).
const chapters = [
  { name: "Chapter One — Introduction", status: "Approved", state: "done" },
  { name: "Chapter Two — Literature Review", status: "In review", state: "active" },
  { name: "Chapter Three — Methodology", status: "Drafting", state: "todo" },
  { name: "Chapter Four — Data Analysis", status: "Not started", state: "todo" },
  { name: "Chapter Five — Summary & Conclusion", status: "Not started", state: "todo" },
] as const;

function SourceChip({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 align-baseline px-1.5 py-px mx-0.5 rounded bg-blue-50 border border-blue-200 text-[10px] font-mono font-bold text-blue-800">
      <Link2 size={9} />S{n}
    </span>
  );
}

export default function SolutionWorkspaceSection() {
  return (
    <section
      id="solution"
      className="relative py-20 sm:py-28 md:py-36 bg-ivory overflow-hidden border-t border-[#E5E5E5]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-12">
        <Reveal className="max-w-3xl mb-12 md:mb-16">
          <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full bg-white border border-[#E5E5E5] shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-brand-600" />
            <span className="text-xs font-mono font-bold tracking-[0.2em] text-[#171717] uppercase">
              02 / THE SOLUTION
            </span>
          </div>
          <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#171717] leading-[1.08] mb-6">
            One workspace that{" "}
            <span className="font-accent font-medium tracking-tight text-brand-600">
              knows your project.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-[#333333] font-normal leading-relaxed">
            Not another chatbot. Acadence gives you a structured project
            workspace — chapter navigation, a document editor, your research
            library and an AI supervisor that keeps your whole project in
            context and tells you what to do next.
          </p>
        </Reveal>

        <Reveal distance={48} duration={0.9} amount={0.1}>
          <figure>
            {/* Illustrative mockup — decorative controls are not interactive */}
            <div
              className="relative rounded-2xl border border-[#171717]/15 bg-[#FFFFFF] shadow-[0_30px_90px_rgba(23,23,23,0.12)] overflow-hidden"
              inert
            >
              {/* Window chrome */}
              <div className="h-12 bg-ivory-deep border-b border-[#E5E5E5] px-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-3 h-3 rounded-full bg-brand-500 shrink-0" />
                  <div className="w-3 h-3 rounded-full bg-amber-400 shrink-0" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
                  <span className="ml-3 text-xs font-mono text-[#777777] hidden sm:inline truncate">
                    acadence / my-final-year-project
                  </span>
                </div>
                <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF] border border-brand-200 text-[11px] font-medium text-[#171717]">
                  <span className="w-2 h-2 rounded-full bg-brand-600" />
                  Next step: tighten your research gap in 2.4
                </div>
                <div className="flex items-center gap-3 text-[#777777]">
                  <SlidersHorizontal size={14} />
                  <Maximize2 size={14} />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[580px]">
                {/* Chapter navigation */}
                <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-[#E5E5E5] p-5 bg-[#FFFFFF] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="flex items-center gap-2">
                        <FolderKanban size={16} className="text-brand-600" />
                        <span className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                          Chapters
                        </span>
                      </div>
                      <span className="text-[10px] font-mono bg-brand-50 text-brand-700 border border-brand-200 font-bold px-2 py-0.5 rounded">
                        1 of 5 approved
                      </span>
                    </div>

                    <ul className="space-y-1">
                      {chapters.map((chapter) => {
                        const active = chapter.state === "active";
                        return (
                          <li
                            key={chapter.name}
                            className={`p-3 rounded-lg text-xs font-medium flex items-center justify-between gap-2 ${
                              active
                                ? "bg-[#171717] text-[#FFFFFF] shadow-md"
                                : "text-[#333333]"
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {chapter.state === "done" ? (
                                <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                              ) : (
                                <span
                                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                    active ? "bg-brand-400" : "bg-[#777777]"
                                  }`}
                                />
                              )}
                              <span className="truncate">{chapter.name}</span>
                            </div>
                            <span
                              className={`text-[9px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                                active
                                  ? "bg-brand-600 text-white font-bold"
                                  : "bg-[#EDEDED] text-[#666666]"
                              }`}
                            >
                              {chapter.status}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="pt-5 border-t border-[#E5E5E5] mt-6">
                    <p className="text-[10px] font-mono uppercase text-[#777777] mb-2">
                      Source check
                    </p>
                    <div className="p-3 rounded-lg bg-[#FAFAF8] border border-[#E5E5E5] space-y-2 text-xs">
                      <div className="flex justify-between font-medium text-[#171717]">
                        <span className="flex items-center gap-1.5">
                          <CheckCircle2 size={12} className="text-emerald-600" />
                          Metadata verified
                        </span>
                        <span className="font-mono font-bold text-emerald-700">14</span>
                      </div>
                      <div className="flex justify-between font-medium text-[#171717]">
                        <span className="flex items-center gap-1.5">
                          <AlertTriangle size={12} className="text-amber-600" />
                          Needs checking
                        </span>
                        <span className="font-mono font-bold text-amber-700">2</span>
                      </div>
                      <p className="text-[10px] text-[#666666] leading-snug">
                        Unverified details are labelled, never guessed.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Document editor */}
                <div className="lg:col-span-5 p-5 sm:p-8 bg-[#FFFFFF] border-b lg:border-b-0 lg:border-r border-[#E5E5E5] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E5E5E5] mb-6">
                      <div className="flex items-center gap-2 text-xs text-[#777777] min-w-0">
                        <FileText size={14} className="text-brand-600 shrink-0" />
                        <span className="font-semibold text-[#171717] truncate">
                          CHAPTER TWO — LITERATURE REVIEW
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 shrink-0">
                        DRAFT
                      </span>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-lg sm:text-2xl font-bold tracking-tight text-[#171717]">
                        2.3 Mobile Money Adoption among Small Businesses in Nigeria
                      </h3>
                      <p className="text-xs sm:text-sm text-[#333333] leading-relaxed">
                        Studies in this review link adoption to perceived
                        usefulness and trust in agents<SourceChip n={3} />
                        <SourceChip n={7} />, while others highlight network
                        reliability as a barrier for traders outside major
                        cities<SourceChip n={9} />.
                      </p>

                      <div className="p-4 rounded-xl bg-brand-50/70 border-l-4 border-brand-600 my-4">
                        <div className="flex items-center gap-2 mb-1.5">
                          <Sparkles size={14} className="text-brand-600" />
                          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-950">
                            Supervisor note · AI suggestion
                          </span>
                        </div>
                        <p className="text-xs text-[#333333] leading-relaxed">
                          This paragraph makes a claim about rural traders that
                          only one source supports. Add evidence or soften the
                          wording before you approve this section.
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm text-[#333333] leading-relaxed">
                        Taken together, these findings suggest a gap in
                        evidence from smaller towns, which this study addresses
                        through a survey of traders in…
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 mt-6 border-t border-[#E5E5E5] flex items-center justify-between gap-3 text-[11px] text-[#777777]">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Autosaved · version history on
                    </span>
                    <span className="font-mono text-[#171717] bg-ivory-deep px-2 py-0.5 rounded">
                      APA 7th
                    </span>
                  </div>
                </div>

                {/* AI supervisor panel */}
                <div className="lg:col-span-4 p-5 bg-ivory-deep flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-[#E5E5E5] mb-5">
                      <div className="flex items-center gap-2">
                        <Sparkles size={15} className="text-brand-600" />
                        <span className="text-xs font-bold uppercase tracking-wider text-[#171717]">
                          AI Supervisor
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-[#777777]">Project context on</span>
                    </div>

                    <div className="space-y-4">
                      <div className="bg-[#FFFFFF] p-3.5 rounded-xl border border-[#E5E5E5] text-xs text-[#171717] ml-6 shadow-sm">
                        <p className="font-medium">
                          How do I explain my research gap so my supervisor accepts it?
                        </p>
                      </div>

                      <div className="p-4 rounded-xl border border-brand-200/80 text-xs text-[#171717] mr-2 shadow-sm bg-gradient-to-b from-white to-brand-50/30">
                        <p className="text-[#333333] leading-relaxed mb-3">
                          Build it in three moves, using your own sources:
                        </p>
                        <ol className="list-decimal pl-4 space-y-1 text-[#333333]">
                          <li>
                            <strong>What is known:</strong> summarise S3 and S7.
                          </li>
                          <li>
                            <strong>What is missing:</strong> no study covers
                            traders outside major cities.
                          </li>
                          <li>
                            <strong>Your contribution:</strong> how your survey
                            fills that gap.
                          </li>
                        </ol>
                        <div className="mt-3 pt-2 border-t border-[#E5E5E5] flex items-center justify-between gap-2">
                          <span className="text-[10px] text-[#777777]">
                            Based on your department guideline
                          </span>
                          <span className="text-[10px] font-bold text-brand-600">
                            Draft with me →
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E5E5E5]">
                    <div className="relative w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-full py-2.5 pl-4 pr-10 text-xs text-[#777777]">
                      Ask about this section…
                      <span className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 bg-brand-600 text-[#FFFFFF] rounded-full flex items-center justify-center">
                        <Send size={11} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <figcaption className="mt-4 text-xs text-[#777777] text-center">
              Illustrative preview of the Acadence project workspace. Sources
              are shown as S-numbers; the project content is an example.
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
