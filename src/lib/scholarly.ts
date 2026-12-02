import "server-only";
import { splitName, type Author, type SourceMeta } from "@/lib/citations";

/**
 * Real, checkable sources from scholarly registries:
 * - OpenAlex (https://openalex.org) — primary; includes abstracts. Free. Set
 *   OPENALEX_API_KEY (free at https://openalex.org/settings/api) for a larger daily allowance.
 * - Crossref (https://crossref.org) — fallback, and for DOI lookups OpenAlex doesn't know.
 * Metadata is taken exactly as the registry returns it. Nothing here is generated.
 */

export type FoundSource = SourceMeta & {
  abstract: string | null;
  registry: "openalex" | "crossref";
  registry_id: string | null;
  cited_by: number | null;
};

const TIMEOUT_MS = 10_000;
const HEADERS = { "User-Agent": "Acadence/1.0 (academic project assistant)" };

export function normalizeDoi(input: string): string | null {
  const m = input.trim().match(/10\.\d{4,9}\/\S+/);
  return m ? m[0].replace(/[.,;]+$/, "") : null;
}

async function getJson(url: string): Promise<unknown | null> {
  try {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/* ── OpenAlex ──────────────────────────────────────────────────────────── */

const OA_SELECT = "id,doi,display_name,publication_year,authorships,primary_location,biblio,type,cited_by_count,abstract_inverted_index";

type OAWork = {
  id: string;
  doi: string | null;
  display_name: string | null;
  publication_year: number | null;
  authorships?: { author?: { display_name?: string } }[];
  primary_location?: { landing_page_url?: string | null; source?: { display_name?: string; host_organization_name?: string } | null } | null;
  biblio?: { volume?: string | null; issue?: string | null; first_page?: string | null; last_page?: string | null };
  type?: string | null;
  cited_by_count?: number;
  abstract_inverted_index?: Record<string, number[]> | null;
};

function oaUrl(path: string, params: Record<string, string>) {
  const url = new URL(`https://api.openalex.org${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("select", OA_SELECT);
  if (process.env.OPENALEX_API_KEY) url.searchParams.set("api_key", process.env.OPENALEX_API_KEY);
  return url.toString();
}

function rebuildAbstract(index: Record<string, number[]> | null | undefined) {
  if (!index) return null;
  const words: string[] = [];
  for (const [word, positions] of Object.entries(index)) for (const p of positions) words[p] = word;
  const text = words.filter(Boolean).join(" ").trim();
  return text ? text.slice(0, 6000) : null;
}

function fromOpenAlex(w: OAWork): FoundSource | null {
  if (!w.display_name) return null;
  const pages = w.biblio?.first_page ? [w.biblio.first_page, w.biblio.last_page].filter(Boolean).join("–") : null;
  const authors: Author[] = (w.authorships ?? [])
    .map((a) => a.author?.display_name)
    .filter((n): n is string => Boolean(n))
    .slice(0, 25)
    .map(splitName);
  return {
    title: w.display_name.slice(0, 600),
    authors,
    year: w.publication_year ?? null,
    container: w.primary_location?.source?.display_name ?? null,
    publisher: w.primary_location?.source?.host_organization_name ?? null,
    volume: w.biblio?.volume ?? null,
    issue: w.biblio?.issue ?? null,
    pages,
    doi: w.doi ? normalizeDoi(w.doi) : null,
    url: w.primary_location?.landing_page_url ?? null,
    work_type: w.type ?? null,
    abstract: rebuildAbstract(w.abstract_inverted_index),
    registry: "openalex",
    registry_id: w.id,
    cited_by: w.cited_by_count ?? null,
  };
}

/* ── Crossref ──────────────────────────────────────────────────────────── */

type CRWork = {
  DOI: string;
  title?: string[];
  author?: { given?: string; family?: string; name?: string }[];
  issued?: { "date-parts"?: number[][] };
  "container-title"?: string[];
  publisher?: string;
  volume?: string;
  issue?: string;
  page?: string;
  type?: string;
  abstract?: string;
  URL?: string;
  "is-referenced-by-count"?: number;
};

const CR_TYPES: Record<string, string> = { "journal-article": "article", "book-chapter": "book-chapter", monograph: "book", "edited-book": "book" };

function fromCrossref(w: CRWork): FoundSource | null {
  const title = w.title?.[0];
  if (!title) return null;
  return {
    title: title.slice(0, 600),
    authors: (w.author ?? [])
      .slice(0, 25)
      .map((a) => (a.family ? { given: a.given ?? "", family: a.family } : splitName(a.name ?? "")))
      .filter((a) => a.family),
    year: w.issued?.["date-parts"]?.[0]?.[0] ?? null,
    container: w["container-title"]?.[0] ?? null,
    publisher: w.publisher ?? null,
    volume: w.volume ?? null,
    issue: w.issue ?? null,
    pages: w.page?.replace("-", "–") ?? null,
    doi: normalizeDoi(w.DOI),
    url: w.URL ?? null,
    work_type: CR_TYPES[w.type ?? ""] ?? w.type ?? null,
    abstract: w.abstract ? w.abstract.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 6000) : null,
    registry: "crossref",
    registry_id: w.DOI,
    cited_by: w["is-referenced-by-count"] ?? null,
  };
}

/* ── Public API ────────────────────────────────────────────────────────── */

/** Search for scholarly works. `withAbstract` keeps only works the AI can actually read. */
export async function searchSources(query: string, { limit = 8, withAbstract = false } = {}): Promise<FoundSource[]> {
  const q = query.trim().slice(0, 200);
  if (q.length < 3) return [];

  const filter = ["type:article|book|book-chapter|review|report|dissertation", withAbstract ? "has_abstract:true" : null]
    .filter(Boolean)
    .join(",");
  const oa = (await getJson(oaUrl("/works", { search: q, filter, "per-page": String(limit) }))) as { results?: OAWork[] } | null;
  const fromOa = (oa?.results ?? []).map(fromOpenAlex).filter((s): s is FoundSource => s !== null);
  if (fromOa.length) return withAbstract ? fromOa.filter((s) => s.abstract) : fromOa;

  const url = new URL("https://api.crossref.org/works");
  url.searchParams.set("query.bibliographic", q);
  url.searchParams.set("rows", String(limit));
  url.searchParams.set("filter", "type:journal-article,type:book,type:book-chapter,type:monograph,type:report");
  const cr = (await getJson(url.toString())) as { message?: { items?: CRWork[] } } | null;
  const fromCr = (cr?.message?.items ?? []).map(fromCrossref).filter((s): s is FoundSource => s !== null);
  return withAbstract ? fromCr.filter((s) => s.abstract) : fromCr;
}

/** Look up one work by DOI. */
export async function lookupDoi(input: string): Promise<FoundSource | null> {
  const doi = normalizeDoi(input);
  if (!doi) return null;
  const oa = (await getJson(oaUrl(`/works/doi:${encodeURIComponent(doi)}`, {}))) as OAWork | null;
  const fromOa = oa ? fromOpenAlex(oa) : null;
  if (fromOa) return fromOa;
  const cr = (await getJson(`https://api.crossref.org/works/${encodeURIComponent(doi)}`)) as { message?: CRWork } | null;
  return cr?.message ? fromCrossref(cr.message) : null;
}

/** Fetch one work again from its registry, so saved metadata never comes from the browser. */
export async function lookupWork(registry: "openalex" | "crossref", id: string): Promise<FoundSource | null> {
  if (registry === "crossref") return lookupDoi(id);
  const m = id.match(/W\d{4,12}$/);
  if (!m) return null;
  const oa = (await getJson(oaUrl(`/works/${m[0]}`, {}))) as OAWork | null;
  return oa ? fromOpenAlex(oa) : null;
}

/** Run several searches and merge the results, best-cited first, without duplicates. */
export async function searchMany(queries: string[], perQuery = 6, max = 14): Promise<FoundSource[]> {
  const batches = await Promise.all(queries.slice(0, 4).map((q) => searchSources(q, { limit: perQuery, withAbstract: true })));
  const seen = new Set<string>();
  const merged: FoundSource[] = [];
  // Interleave so every query contributes its best results.
  for (let i = 0; i < perQuery; i++) {
    for (const batch of batches) {
      const s = batch[i];
      if (!s) continue;
      const id = (s.doi ?? s.title).toLowerCase();
      if (seen.has(id)) continue;
      seen.add(id);
      merged.push(s);
    }
  }
  return merged.slice(0, max);
}
