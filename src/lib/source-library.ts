import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";
import { makeCiteKey, type Source } from "@/lib/citations";
import type { CandidateSource } from "@/lib/ai/citing";
import type { FoundSource } from "@/lib/scholarly";

export type KeyedFound = FoundSource & { cite_key: string };

/** Give found works cite keys that don't clash with the library, skipping works already in it. */
export function keyFoundSources(found: FoundSource[], library: Source[]): KeyedFound[] {
  const taken = new Set(library.map((s) => s.cite_key));
  const libraryDois = new Set(library.map((s) => s.doi?.toLowerCase()).filter(Boolean));
  const out: KeyedFound[] = [];
  for (const f of found) {
    if (f.doi && libraryDois.has(f.doi.toLowerCase())) continue;
    const cite_key = makeCiteKey(f, taken);
    taken.add(cite_key);
    out.push({ ...f, cite_key });
  }
  return out;
}

export const asCandidate = (s: Source | KeyedFound): CandidateSource => ({
  cite_key: s.cite_key,
  title: s.title,
  authors: s.authors,
  year: s.year,
  container: s.container,
  abstract: s.abstract,
});

/** Save registry works into the project's library. Returns how many were added. */
export async function addToLibrary(projectId: string, userId: string, works: KeyedFound[], addedBy: "search" | "student") {
  if (works.length === 0) return 0;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sources")
    .insert(
      works.map((w) => ({
        project_id: projectId,
        owner_id: userId,
        cite_key: w.cite_key,
        title: w.title,
        authors: w.authors as unknown as Json,
        year: w.year && w.year >= 1800 && w.year <= 2100 ? w.year : null,
        container: w.container?.slice(0, 400) ?? null,
        publisher: w.publisher?.slice(0, 300) ?? null,
        volume: w.volume?.slice(0, 40) ?? null,
        issue: w.issue?.slice(0, 40) ?? null,
        pages: w.pages?.slice(0, 40) ?? null,
        doi: w.doi && /^10\.\S+\/\S+$/.test(w.doi) ? w.doi : null,
        url: w.url?.slice(0, 1000) ?? null,
        work_type: w.work_type,
        abstract: w.abstract?.slice(0, 6000) ?? null,
        registry: w.registry,
        registry_id: w.registry_id,
        added_by: addedBy,
      })),
    )
    .select("id");
  if (error) console.error("[sources] insert failed", error.message);
  return data?.length ?? 0;
}
