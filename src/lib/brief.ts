import { citedKeys, countMissing, type Source } from "@/lib/citations";

/**
 * The project brief's sections, shared by the editor, validation, the AI and the guide.
 * Keep keys and limits in sync with supabase/migrations/20261130000600_project_briefs.sql.
 */

export const TEXT_SECTIONS = [
  "background",
  "problem_statement",
  "aim",
  "significance",
  "scope",
  "method_design",
  "method_population",
  "method_data_collection",
  "method_analysis",
  "method_tools",
] as const;

export const LIST_SECTIONS = ["objectives", "research_questions", "hypotheses"] as const;

export type TextSection = (typeof TEXT_SECTIONS)[number];
export type ListSection = (typeof LIST_SECTIONS)[number];
export type SectionKey = TextSection | ListSection;

export type BriefContent = Record<TextSection, string> & Record<ListSection, string[]>;

export type SectionDef = {
  key: SectionKey;
  label: string;
  hint: string;
  kind: "text" | "list";
  max: number; // characters for text, items for lists
  min?: number; // minimum items for required lists
  rows?: number;
  required: boolean;
};

export type SectionGroup = { title: string; intro: string; sections: SectionDef[] };

/** Projects that build or test something (a system, a prototype) rather than study a population. */
export function isBuildProject(discipline: string) {
  return discipline === "computing" || discipline === "engineering";
}

export function briefGroups(discipline: string): SectionGroup[] {
  const build = isBuildProject(discipline);
  return [
    {
      title: "The problem",
      intro: "Why this project is needed.",
      sections: [
        {
          key: "background",
          label: "Background to the study",
          hint: "The context in two or three paragraphs. Cite every factual claim with a marker from your sources, e.g. [@okafor2021] — or write [cite a source] where you still need one.",
          kind: "text",
          max: 6000,
          rows: 8,
          required: true,
        },
        {
          key: "problem_statement",
          label: "Statement of the problem",
          hint: "The specific gap or problem this project addresses, and what happens if it isn't solved.",
          kind: "text",
          max: 4000,
          rows: 5,
          required: true,
        },
      ],
    },
    {
      title: "What you'll do",
      intro: "The aim, and the steps and questions that get you there.",
      sections: [
        { key: "aim", label: "Aim", hint: "One sentence, starting “To …”.", kind: "text", max: 600, rows: 2, required: true },
        {
          key: "objectives",
          label: "Objectives",
          hint: "One per line. Specific and measurable; together they achieve the aim.",
          kind: "list",
          max: 8,
          min: 3,
          rows: 5,
          required: true,
        },
        {
          key: "research_questions",
          label: "Research questions",
          hint: "One per line. Each should match an objective.",
          kind: "list",
          max: 8,
          min: 2,
          rows: 4,
          required: true,
        },
        {
          key: "hypotheses",
          label: "Hypotheses (optional)",
          hint: build
            ? "Usually not needed for a system project. One per line if your evaluation tests one."
            : "One per line, for quantitative studies. Leave blank if your study doesn't test hypotheses.",
          kind: "list",
          max: 8,
          rows: 3,
          required: false,
        },
      ],
    },
    {
      title: "Why it matters & its limits",
      intro: "Who benefits, and what the project does and doesn't cover.",
      sections: [
        {
          key: "significance",
          label: "Significance of the study",
          hint: "Who benefits from the findings or the system, and how.",
          kind: "text",
          max: 3000,
          rows: 4,
          required: true,
        },
        {
          key: "scope",
          label: "Scope of the study",
          hint: "What's in and out: place, population or users, period, features.",
          kind: "text",
          max: 3000,
          rows: 4,
          required: true,
        },
      ],
    },
    {
      title: "Methodology",
      intro: build ? "How you'll build the system and show that it works." : "How you'll collect and analyse your data.",
      sections: [
        {
          key: "method_design",
          label: build ? "Development methodology" : "Research design",
          hint: build
            ? "e.g. Agile, Waterfall or prototyping — and why it suits this project."
            : "e.g. descriptive survey, experimental, case study — and why it suits your questions.",
          kind: "text",
          max: 3000,
          rows: 3,
          required: true,
        },
        {
          key: "method_population",
          label: build ? "Users & requirements" : "Population, sample & sampling",
          hint: build
            ? "Who will use the system, and its main functional and non-functional requirements."
            : "Who you'll study, how many, and how you'll select them.",
          kind: "text",
          max: 3000,
          rows: 4,
          required: true,
        },
        {
          key: "method_data_collection",
          label: build ? "Requirements gathering & data" : "Data collection",
          hint: build
            ? "How you'll gather requirements (interviews, existing system review) and any data the system needs."
            : "Instruments (questionnaire, interview guide, records) and how you'll administer them.",
          kind: "text",
          max: 3000,
          rows: 4,
          required: true,
        },
        {
          key: "method_analysis",
          label: build ? "Testing & evaluation" : "Data analysis",
          hint: build
            ? "How you'll test the system and judge whether it meets the objectives."
            : "How you'll analyse the data (e.g. descriptive statistics, regression, thematic analysis) and with what.",
          kind: "text",
          max: 3000,
          rows: 4,
          required: true,
        },
        {
          key: "method_tools",
          label: build ? "Tools & technologies (optional)" : "Tools & ethics (optional)",
          hint: build
            ? "Languages, frameworks, databases and hardware."
            : "Software (e.g. SPSS, Excel), and how you'll get consent and protect participants.",
          kind: "text",
          max: 2000,
          rows: 3,
          required: false,
        },
      ],
    },
  ];
}

export function sectionLabel(discipline: string, key: string) {
  for (const g of briefGroups(discipline)) for (const s of g.sections) if (s.key === key) return s.label;
  return key === "overall" ? "Whole brief" : key;
}

export const EMPTY_BRIEF: BriefContent = {
  background: "",
  problem_statement: "",
  aim: "",
  significance: "",
  scope: "",
  method_design: "",
  method_population: "",
  method_data_collection: "",
  method_analysis: "",
  method_tools: "",
  objectives: [],
  research_questions: [],
  hypotheses: [],
};

/** Required sections that are still empty or too short. */
export function missingSections(discipline: string, b: BriefContent): SectionDef[] {
  return briefGroups(discipline)
    .flatMap((g) => g.sections)
    .filter((s) => {
      if (!s.required) return false;
      if (s.kind === "list") return b[s.key as ListSection].length < (s.min ?? 1);
      return b[s.key as TextSection].trim().length < 10;
    });
}

export function isBriefEmpty(b: BriefContent) {
  return TEXT_SECTIONS.every((k) => !b[k].trim()) && LIST_SECTIONS.every((k) => b[k].length === 0);
}

/** "One per line" textarea value → clean list. */
export function linesToList(value: string, maxItems: number) {
  return value
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim())
    .filter(Boolean)
    .slice(0, maxItems)
    .map((l) => l.slice(0, 600));
}

/** Section keys in the order they appear in the brief (same for every discipline). */
export const DISPLAY_ORDER: SectionKey[] = [
  "background",
  "problem_statement",
  "aim",
  "objectives",
  "research_questions",
  "hypotheses",
  "significance",
  "scope",
  "method_design",
  "method_population",
  "method_data_collection",
  "method_analysis",
  "method_tools",
];

/** All the brief's text, in reading order (list items one by one). */
export function briefTexts(b: BriefContent): string[] {
  return DISPLAY_ORDER.flatMap((k) => {
    const v = b[k];
    return Array.isArray(v) ? v : [v];
  });
}

/** Citation problems that must be resolved before the brief is ready. */
export function citationIssues(b: BriefContent, sources: Source[]) {
  const known = new Map(sources.map((s) => [s.cite_key, s]));
  const cited: string[] = [];
  let missing = 0;
  for (const text of briefTexts(b)) {
    missing += countMissing(text);
    for (const k of citedKeys(text)) if (!cited.includes(k)) cited.push(k);
  }
  return {
    cited, // keys in order of first use
    missing, // "[cite a source]" placeholders left
    unknown: cited.filter((k) => !known.has(k)), // markers that don't match any source
    unchecked: cited.map((k) => known.get(k)).filter((s): s is Source => Boolean(s) && !s!.checked_at),
  };
}

/** Sections whose factual claims should be cited. */
export const CITED_SECTIONS = ["background", "problem_statement", "significance"] as const satisfies readonly TextSection[];

/* ── AI check result ───────────────────────────────────────────────────── */

export type BriefIssue = { section: string; severity: "fix" | "consider"; problem: string; suggestion: string };
export type BriefCheck = { verdict: "ready" | "needs_work"; summary: string; strengths: string[]; issues: BriefIssue[] };
