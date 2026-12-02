import "server-only";
import { z } from "zod";
import type { AcademicProfile } from "@/lib/auth/dal";
import { MISSING_CITATION, parseCitations, stripCitations, type Author } from "@/lib/citations";
import { searchMany, type FoundSource } from "@/lib/scholarly";
import { generateJson, type AiResult } from "./gemini";
import { SHARED_RULES, clean, profileBlock } from "./topics";

/** A source offered to the AI, under the key it must cite it by. */
export type CandidateSource = {
  cite_key: string;
  title: string;
  authors: Author[];
  year: number | null;
  container: string | null;
  abstract: string | null;
};

export const CITATION_RULES = `
Citations — follow exactly:
- You may cite ONLY the sources listed under <sources>, using their key in a marker like [@okafor2021].
  Several sources: [@okafor2021; @bello2019]. Never write author names, years or reference entries yourself.
- Cite a source only where its title or abstract directly supports the claim. Do not stretch what a source says.
- If a claim needs a reference and no listed source supports it, write [cite a source] instead.
- Don't cite anything for statements about the student's own planned study.
- Put the marker just before the sentence's final full stop.
`.trim();

export function sourcesBlock(sources: CandidateSource[]) {
  if (sources.length === 0) return "<sources>\n(none available)\n</sources>";
  return `<sources>\n${sources
    .map((s) => {
      const who = s.authors.length ? s.authors.slice(0, 3).map((a) => a.family).join(", ") + (s.authors.length > 3 ? " et al." : "") : "Unknown author";
      return `[@${s.cite_key}] ${who} (${s.year ?? "n.d."}). ${s.title}.${s.container ? ` ${s.container}.` : ""}\nAbstract: ${clean(s.abstract ?? "(no abstract — cite only if the title alone clearly supports the claim)").slice(0, 1200)}`;
    })
    .join("\n\n")}\n</sources>`;
}

/** Replace markers that point at keys the AI wasn't given with [cite a source]. Returns the keys it really used. */
export function keepKnownCitations(text: string, allowed: Set<string>): { text: string; used: Set<string> } {
  const used = new Set<string>();
  const out = parseCitations(text)
    .map((seg) => {
      if (seg.type === "text") return seg.text;
      if (seg.type === "missing") return MISSING_CITATION;
      const ok = seg.items.filter((i) => allowed.has(i.key));
      ok.forEach((i) => used.add(i.key));
      if (ok.length === 0) return MISSING_CITATION;
      return `[${ok.map((i) => `@${i.key}${i.locator ? `, ${i.locator}` : ""}`).join("; ")}]`;
    })
    .join("");
  return { text: out, used };
}

/* ── Finding sources for a topic ───────────────────────────────────────── */

const queriesSchema = z.object({
  queries: z
    .array(z.string())
    .min(2)
    .max(4)
    .describe("Short scholarly search queries (3–7 words each), in English, covering the topic's core concepts and context."),
});

/** Turns the topic into search queries, then searches the registries. Returns real works with abstracts. */
export async function findSourcesForTopic(
  academic: AcademicProfile,
  title: string,
  context: string,
): Promise<{ found: FoundSource[]; usage: Pick<AiResult<unknown>, "model" | "inputTokens" | "outputTokens"> }> {
  const q = await generateJson({
    schema: queriesSchema,
    system: `${SHARED_RULES}

Task: write search queries to find peer-reviewed literature for this project in a scholarly database (OpenAlex).
Mix: (1) the core concepts together, (2) the core concept with the setting (e.g. Nigeria or Africa),
(3) the main theory or method the study is likely to use. Plain keywords only — no quotes or operators.`,
    input: `Student's academic profile:
${profileBlock(academic)}

Project title:
<student_input>
${clean(title)}
</student_input>

Context (may be empty):
<student_input>
${clean(context).slice(0, 1500)}
</student_input>`,
  });
  const found = await searchMany(q.data.queries);
  return { found, usage: { model: q.model, inputTokens: q.inputTokens, outputTokens: q.outputTokens } };
}

/* ── Adding citations to text the student already has ─────────────────── */

const citedSectionsSchema = z.object({
  sections: z.array(
    z.object({
      key: z.string(),
      text: z.string().describe("The section's text, word for word, with citation markers added or [cite a source] replaced."),
    }),
  ),
});

export type CiteOutcome = {
  sections: Record<string, string>;
  unchanged: string[]; // sections we kept as they were because the AI altered the wording
  used: Set<string>;
};

/**
 * Adds citation markers to the student's own text without changing a word of it.
 * Each section's wording is compared before and after; if anything but markers changed, that section is left alone.
 */
export async function citeSections(
  academic: AcademicProfile,
  title: string,
  sections: { key: string; label: string; text: string }[],
  sources: CandidateSource[],
): Promise<AiResult<CiteOutcome>> {
  const result = await generateJson({
    schema: citedSectionsSchema,
    system: `${SHARED_RULES}

Task: add citations to the student's own writing. Return every section you were given, with the same key.
Do NOT change, add, remove or reorder any words or punctuation of the student's text — only insert citation markers,
and replace "[cite a source]" with a marker when a listed source supports that claim (otherwise leave it).
Add "[cite a source]" after factual claims that need a reference but have none.

${CITATION_RULES}`,
    input: `Student's academic profile:
${profileBlock(academic)}

Project title: ${clean(title)}

${sourcesBlock(sources)}

Sections:
${sections.map((s) => `<section key="${s.key}" label="${s.label}">\n<student_input>\n${clean(s.text)}\n</student_input>\n</section>`).join("\n\n")}`,
  });

  const allowed = new Set(sources.map((s) => s.cite_key));
  const out: CiteOutcome = { sections: {}, unchanged: [], used: new Set() };
  for (const original of sections) {
    const returned = result.data.sections.find((s) => s.key === original.key)?.text;
    if (!returned || stripCitations(returned) !== stripCitations(original.text)) {
      out.unchanged.push(original.key);
      continue;
    }
    const { text, used } = keepKnownCitations(returned, allowed);
    used.forEach((k) => out.used.add(k));
    out.sections[original.key] = text;
  }
  return { ...result, data: out };
}
