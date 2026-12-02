"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireOnboarded } from "@/lib/auth/dal";
import type { FormState } from "@/lib/auth/schemas";
import { createClient } from "@/lib/supabase/server";
import { runAi } from "@/lib/ai/run";
import { citeSections, findSourcesForTopic } from "@/lib/ai/citing";
import { CITED_SECTIONS, briefGroups, citationIssues } from "@/lib/brief";
import { CITATION_STYLES, citedKeys } from "@/lib/citations";
import { getActiveProject, getBrief, listSources } from "@/lib/projects";
import { lookupDoi, lookupWork, searchSources } from "@/lib/scholarly";
import { addToLibrary, asCandidate, keyFoundSources } from "@/lib/source-library";

async function projectFor(userId: string) {
  const p = await getActiveProject(userId);
  return p?.topic_status === "approved" && p.title ? p : null;
}

const NO_PROJECT: FormState = { status: "error", message: "Your topic needs to be approved first.", next: { label: "Go to your topic", href: "/topic" } };

/* ── Search the registries (no AI) ─────────────────────────────────────── */

export type SearchResult = {
  registry: "openalex" | "crossref";
  id: string;
  title: string;
  byline: string;
  doi: string | null;
  hasAbstract: boolean;
  inLibrary: boolean;
};

export type SearchState = FormState & { results?: SearchResult[]; query?: string };

export async function searchSourcesAction(_prev: SearchState, formData: FormData): Promise<SearchState> {
  const { user } = await requireOnboarded();
  const project = await projectFor(user.id);
  if (!project) return NO_PROJECT;

  const query = String(formData.get("q") ?? "").trim().slice(0, 200);
  if (query.length < 3) return { status: "error", message: "Type at least a few words to search.", query };

  const [found, library] = await Promise.all([searchSources(query, { limit: 10 }), listSources(project.id)]);
  const dois = new Set(library.map((s) => s.doi?.toLowerCase()).filter(Boolean));
  const results: SearchResult[] = found
    .filter((f) => f.registry_id)
    .map((f) => ({
      registry: f.registry,
      id: f.registry_id!,
      title: f.title,
      byline: [
        f.authors.length ? `${f.authors.slice(0, 3).map((a) => a.family).join(", ")}${f.authors.length > 3 ? " et al." : ""}` : null,
        f.year,
        f.container,
      ]
        .filter(Boolean)
        .join(" · "),
      doi: f.doi,
      hasAbstract: Boolean(f.abstract),
      inLibrary: Boolean(f.doi && dois.has(f.doi.toLowerCase())),
    }));

  return results.length
    ? { status: "success", results, query }
    : { status: "error", message: "No scholarly works found. Try fewer or different words.", results: [], query };
}

/** Add a search result — metadata is fetched again from the registry, never taken from the browser. */
export async function addSearchResultAction(formData: FormData) {
  const { user } = await requireOnboarded();
  const project = await projectFor(user.id);
  if (!project) return;
  const parsed = z.object({ registry: z.enum(["openalex", "crossref"]), id: z.string().min(3).max(300) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  const work = await lookupWork(parsed.data.registry, parsed.data.id);
  if (!work) return;
  const library = await listSources(project.id);
  await addToLibrary(project.id, user.id, keyFoundSources([work], library), "student");
  refresh();
}

export async function addByDoiAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireOnboarded();
  const project = await projectFor(user.id);
  if (!project) return NO_PROJECT;

  const input = String(formData.get("doi") ?? "");
  const work = await lookupDoi(input);
  if (!work) {
    return { status: "error", message: "We couldn't find that DOI in OpenAlex or Crossref. Check it and try again.", values: { doi: input } };
  }
  const library = await listSources(project.id);
  const keyed = keyFoundSources([work], library);
  if (keyed.length === 0) return { status: "error", message: "That work is already in your sources.", values: { doi: input } };

  await addToLibrary(project.id, user.id, keyed, "student");
  refresh();
  return {
    status: "success",
    message: `Added “${work.title}”. Cite it in your text as [@${keyed[0].cite_key}].`,
  };
}

/* ── Checking, removing, style ─────────────────────────────────────────── */

export async function toggleSourceCheckedAction(formData: FormData) {
  const { user } = await requireOnboarded();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const supabase = await createClient();
  const { data } = await supabase.from("sources").select("checked_at").eq("id", id.data).eq("owner_id", user.id).maybeSingle();
  if (!data) return;
  await supabase
    .from("sources")
    .update({ checked_at: data.checked_at ? null : new Date().toISOString() })
    .eq("id", id.data);
  refresh();
}

export async function removeSourceAction(formData: FormData) {
  const { user } = await requireOnboarded();
  const project = await projectFor(user.id);
  const id = z.uuid().safeParse(formData.get("id"));
  if (!project || !id.success) return;

  // Never remove a source the brief still cites — that would leave a broken citation.
  const [brief, library] = await Promise.all([getBrief(project.id), listSources(project.id)]);
  const source = library.find((s) => s.id === id.data);
  if (!source) return;
  if (brief && citationIssues(brief, library).cited.includes(source.cite_key)) return;

  const supabase = await createClient();
  await supabase.from("sources").delete().eq("id", id.data).eq("owner_id", user.id);
  refresh();
}

export async function setCitationStyleAction(formData: FormData) {
  const { user } = await requireOnboarded();
  const project = await projectFor(user.id);
  const style = z.enum(CITATION_STYLES.map((s) => s.value) as ["apa", "harvard", "ieee"]).safeParse(formData.get("style"));
  if (!project || !style.success) return;
  const supabase = await createClient();
  await supabase.from("projects").update({ citation_style: style.data }).eq("id", project.id);
  refresh();
}

/* ── AI: add citations to the student's own text ───────────────────────── */

export async function citeBriefAction(): Promise<FormState> {
  const { user, academic } = await requireOnboarded();
  const project = await projectFor(user.id);
  if (!project?.title) return NO_PROJECT;

  const [brief, library] = await Promise.all([getBrief(project.id), listSources(project.id)]);
  if (!brief || brief.status !== "draft") return { status: "error", message: "Your brief needs to be in draft to add citations." };

  const labels = new Map(briefGroups(academic.discipline_area).flatMap((g) => g.sections).map((s) => [s.key, s.label]));
  const sections = CITED_SECTIONS.filter((k) => brief[k].trim().length >= 20).map((k) => ({ key: k, label: labels.get(k) ?? k, text: brief[k] }));
  if (sections.length === 0) {
    return { status: "error", message: "Write your background and problem statement first, then add citations.", next: { label: "Go to your brief", href: "#brief-editor" } };
  }

  // One student request: find more literature for the topic, then cite from it and the existing library.
  const outcome = await runAi(
    user.id,
    "brief_cite",
    async () => {
      const { found, usage } = await findSourcesForTopic(academic, project.title!, `${brief.aim}\n${brief.problem_statement}`);
      const fresh = keyFoundSources(found, library);
      const result = await citeSections(academic, project.title!, sections, [...library.map(asCandidate), ...fresh.map(asCandidate)]);
      return {
        ...result,
        data: { ...result.data, fresh },
        inputTokens: (result.inputTokens ?? 0) + (usage.inputTokens ?? 0),
        outputTokens: (result.outputTokens ?? 0) + (usage.outputTokens ?? 0),
      };
    },
    { text: "Meanwhile, search for sources below and cite them by hand with [@key]." },
  );
  if ("error" in outcome) return outcome.error;

  const { sections: cited, unchanged, used, fresh } = outcome.result.data;
  const changedKeys = Object.keys(cited).filter((k) => cited[k] !== brief[k as (typeof CITED_SECTIONS)[number]]);
  if (changedKeys.length === 0) {
    return {
      status: "error",
      message: unchanged.length
        ? "Acadence couldn't add citations without changing your wording, so it left your text alone. Search for sources below and cite them by hand."
        : "No suitable sources were found for your claims. Search below with your own keywords, or add sources by DOI.",
    };
  }

  const added = await addToLibrary(project.id, user.id, fresh.filter((f) => used.has(f.cite_key)), "search");
  const supabase = await createClient();
  await supabase
    .from("project_briefs")
    .update({ ...Object.fromEntries(changedKeys.map((k) => [k, cited[k]])), edited_at: new Date().toISOString() })
    .eq("project_id", project.id);

  refresh();
  const total = changedKeys.reduce((n, k) => n + citedKeys(cited[k]).length, 0);
  const skipped = unchanged.map((k) => labels.get(k as never) ?? k);
  return {
    status: "success",
    message: `Added citations to ${changedKeys.length} section${changedKeys.length === 1 ? "" : "s"}, citing ${total} source${total === 1 ? "" : "s"}${
      added ? ` (${added} new in your library)` : ""
    }.${skipped.length ? ` Left ${skipped.join(", ")} unchanged to keep your wording.` : ""} Now open each source and tick “I've checked it” once you've confirmed it supports the sentence that cites it.`,
    next: { label: "Check your sources", href: "#sources" },
  };
}
