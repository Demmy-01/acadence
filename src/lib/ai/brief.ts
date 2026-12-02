import "server-only";
import { z } from "zod";
import type { AcademicProfile } from "@/lib/auth/dal";
import { LIST_SECTIONS, TEXT_SECTIONS, briefGroups, isBuildProject, type BriefContent } from "@/lib/brief";
import { generateJson } from "./gemini";
import { SHARED_RULES, clean, profileBlock } from "./topics";
import { CITATION_RULES, sourcesBlock, type CandidateSource } from "./citing";

/* ── Output shapes ─────────────────────────────────────────────────────── */

export const briefDraftSchema = z.object({
  background: z.string().describe("Two or three paragraphs. Every factual claim ends with a citation marker from <sources>, or [cite a source] if none fits."),
  problem_statement: z.string(),
  aim: z.string().describe("One sentence beginning 'To ...'."),
  objectives: z.array(z.string()).min(3).max(6),
  research_questions: z.array(z.string()).min(2).max(6).describe("One for each main objective, in the same order."),
  hypotheses: z.array(z.string()).max(4).describe("Null hypotheses (H0) only if the design is quantitative and tests relationships; otherwise an empty list."),
  significance: z.string(),
  scope: z.string(),
  method_design: z.string(),
  method_population: z.string(),
  method_data_collection: z.string(),
  method_analysis: z.string(),
  method_tools: z.string(),
});

const SECTION_KEYS = [...TEXT_SECTIONS, ...LIST_SECTIONS, "overall"] as const;

export const briefCheckSchema = z.object({
  verdict: z.enum(["ready", "needs_work"]).describe("ready = a supervisor could approve it with at most minor edits."),
  summary: z.string().describe("Two or three sentences the student can act on."),
  strengths: z.array(z.string()).max(3),
  issues: z
    .array(
      z.object({
        section: z.enum(SECTION_KEYS),
        severity: z.enum(["fix", "consider"]).describe("fix = a supervisor would likely send it back for this; consider = would make it stronger."),
        problem: z.string(),
        suggestion: z.string().describe("A concrete change the student can make. Don't rewrite the whole section."),
      }),
    )
    .max(10),
});

/* ── Helpers ───────────────────────────────────────────────────────────── */

function sectionGuide(discipline: string) {
  return briefGroups(discipline)
    .flatMap((g) => g.sections)
    .map((s) => `- ${s.key} — "${s.label}": ${s.hint}`)
    .join("\n");
}

function briefAsText(discipline: string, b: BriefContent) {
  return briefGroups(discipline)
    .flatMap((g) => g.sections)
    .map((s) => {
      const value = s.kind === "list" ? (b[s.key as (typeof LIST_SECTIONS)[number]] as string[]).map((x, i) => `${i + 1}. ${x}`).join("\n") : (b[s.key as (typeof TEXT_SECTIONS)[number]] as string);
      return `## ${s.key} (${s.label})\n${clean(value) || "(empty)"}`;
    })
    .join("\n\n");
}

const BRIEF_RULES = `${SHARED_RULES}
- The brief must stay faithful to the approved topic and to the supervisor's comments.`;

/* ── Draft ─────────────────────────────────────────────────────────────── */

export function draftBrief(
  academic: AcademicProfile,
  input: { title: string; topicComments: string | null; ideaNotes: string | null; sources: CandidateSource[] },
) {
  const build = isBuildProject(academic.discipline_area);
  return generateJson({
    schema: briefDraftSchema,
    system: `${BRIEF_RULES}

Task: write a first-draft project brief for the student's approved topic. It is a starting point the student will
read, question and rewrite in their own words — be clear and specific, not padded. ${
      build
        ? "This is a build project: the method describes how the system is developed, tested and evaluated."
        : "This is an empirical study: the method describes the design, population, sampling, instruments and analysis."
    }
Every objective needs a matching research question, in the same order. Keep the scope achievable in one session.
Cite sources in the background, the problem statement and the significance, where the listed sources support the claims.

${CITATION_RULES}

Sections to write:
${sectionGuide(academic.discipline_area)}`,
    input: `Student's academic profile:
${profileBlock(academic)}

Approved project title:
<student_input>
${clean(input.title)}
</student_input>

Supervisor's comments on the topic (may be empty):
<student_input>
${clean(input.topicComments ?? "")}
</student_input>

Notes from when the topic was chosen (may be empty):
<student_input>
${clean(input.ideaNotes ?? "")}
</student_input>

${sourcesBlock(input.sources)}`,
  });
}

/* ── Check ─────────────────────────────────────────────────────────────── */

export function checkBrief(
  academic: AcademicProfile,
  input: { title: string; brief: BriefContent; supervisorComments: string | null; sources: CandidateSource[] },
) {
  return generateJson({
    schema: briefCheckSchema,
    system: `${BRIEF_RULES}

Task: review the student's project brief the way a careful supervisor would before approving it. Check that:
- the aim follows from the problem statement and fits the title;
- the objectives are specific and measurable and together achieve the aim;
- each research question matches an objective (and any hypotheses match the questions);
- the scope is realistic for one session and consistent with the method;
- the method can actually answer the questions (design, ${isBuildProject(academic.discipline_area) ? "users and requirements, testing and evaluation" : "population and sampling, instruments, analysis"});
- citations: factual claims in the background, problem statement and significance are cited with markers like
  [@key]; every key exists in <sources>; each cited source plausibly supports its claim (judge from its title and
  abstract); and no "[cite a source]" placeholders remain. Flag a mis-cited or uncited claim as "fix".
Also check every point in the supervisor's comments has been addressed. Report at most 10 issues, most important first.
Name each issue's section with its key. Don't rewrite the brief.`,
    input: `Student's academic profile:
${profileBlock(academic)}

Approved title:
<student_input>
${clean(input.title)}
</student_input>

Supervisor's comments on the brief (may be empty):
<student_input>
${clean(input.supervisorComments ?? "")}
</student_input>

The student's source library:
${sourcesBlock(input.sources)}

The brief:
<student_input>
${briefAsText(academic.discipline_area, input.brief)}
</student_input>`,
  });
}
