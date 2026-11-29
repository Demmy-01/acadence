"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { AnimatePresence, m } from "framer-motion";
import { Reveal } from "@/components/motion/Reveal";

const faqs = [
  {
    q: "What is Acadence?",
    a: "Acadence is a guided project workspace for undergraduate students in Nigerian universities. It brings topic discovery, research and citation support, chapter-by-chapter writing guidance, data analysis, practical project support and DOCX/PDF export together, with an AI supervisor that keeps your whole project in context and recommends the next step.",
  },
  {
    q: "Is Acadence free?",
    a: "Yes. Acadence is free at launch, with no payment needed to start your project. Optional paid plans may come later, but the core student experience will not sit behind a paywall at launch.",
  },
  {
    q: "Can students from any department use it?",
    a: "Yes. Acadence is designed for all faculties — sciences, arts, social sciences, management, engineering, health-related disciplines and technology. Chapter structures, methods and referencing adapt to your discipline; it is not just for Computer Science.",
  },
  {
    q: "Can Acadence help me find a project topic?",
    a: "Yes. It suggests feasible topics based on your discipline, interests, resources and project type, explains each one (problem, aim, objectives, possible methodology, feasibility) and helps you refine your own idea. It checks existing work for possible gaps, but never claims a topic is guaranteed to be original.",
  },
  {
    q: "Will Acadence write my whole project for me?",
    a: "No. Your project is developed section by section. Acadence explains what each section needs, drafts with you and presents drafts for your review — nothing counts as accepted until you have read, edited and approved it. You stay involved in every decision, every source and every piece of data.",
  },
  {
    q: "Will it make up sources, quotes or data?",
    a: "No. Acadence never invents authors, journals, DOIs, quotations, page numbers, survey respondents, lab results or test results. Sources are linked so you can check them, and anything it cannot verify is clearly labelled. For data analysis, you collect the real responses and upload them.",
  },
  {
    q: "Can I upload my department's project guidelines?",
    a: "Yes. Upload your department guideline, supervisor instructions or an approved template. Acadence extracts the requirements — chapter structure, formatting, referencing style, required pages — shows you what it understood, and asks you to confirm when instructions conflict or are unclear.",
  },
  {
    q: "Can I export my work to Word or PDF?",
    a: "Yes. Export individual sections or the complete project — chapters, preliminary pages, references, tables, figures and appendices — to DOCX or PDF, formatted to your department's template.",
  },
  {
    q: "Can it help with software and practical projects?",
    a: "Yes. For software projects it helps with requirements, architecture, database design, diagrams, code, test plans and documentation, and keeps generated code separate from verified working software. Other disciplines get practical workflows such as experiment planning, statistical work or case-study analysis.",
  },
  {
    q: "Is using Acadence allowed by my university?",
    a: "Policies differ between universities and departments. Check your institution's rules on AI use and authorship, and talk to your supervisor. Acadence is built to support those rules: it keeps you the author, labels AI suggestions, and makes your sources traceable.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative py-20 sm:py-28 md:py-36 bg-ivory-deep border-t border-[#E5E5E5]"
    >
      <div className="max-w-4xl mx-auto px-5 sm:px-6 md:px-12">
        <Reveal className="mb-12 sm:mb-16 text-center">
          <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full bg-white border border-[#E5E5E5] shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-brand-600" />
            <span className="text-xs font-mono font-bold tracking-[0.2em] text-[#171717] uppercase">
              04 / FAQ
            </span>
          </div>
          <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#171717] leading-[1.08] mb-6">
            A few things{" "}
            <span className="font-accent font-medium tracking-tight text-brand-600">worth knowing.</span>
          </h2>
          <p className="text-base sm:text-lg text-[#666666] max-w-xl mx-auto leading-relaxed">
            Straight answers about what Acadence does, what it won&apos;t do,
            and how you can use it.
          </p>
        </Reveal>

        <Reveal amount={0.05} className="divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-button-${index}`;
            return (
              <div key={faq.q} className="py-5 sm:py-7">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="w-full flex items-center justify-between gap-4 text-left group rounded-md"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                  >
                    <span
                      className={`text-base sm:text-xl font-bold tracking-tight transition-colors ${
                        isOpen ? "text-brand-950" : "text-[#171717] group-hover:text-brand-600"
                      }`}
                    >
                      {faq.q}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isOpen
                          ? "bg-brand-600 border-brand-600 text-white rotate-45"
                          : "border-[#D9D9D9] text-[#171717] group-hover:border-brand-400"
                      }`}
                      aria-hidden="true"
                    >
                      <Plus size={14} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <m.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 pr-2 sm:pr-12 border-l-2 border-brand-600 pl-4 py-1">
                        <p className="text-sm sm:text-base text-[#333333] leading-relaxed">{faq.a}</p>
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
