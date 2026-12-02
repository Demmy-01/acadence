/**
 * Citations: how sources are referenced in a student's text and formatted.
 *
 * In the text, a citation is a marker: [@okafor2021], several at once
 * [@okafor2021; @bello2019], or with a page: [@okafor2021, p. 14].
 * Markers point at sources in the project library, so in-text citations and the
 * reference list are always generated from real metadata — never typed by the AI.
 * "[cite a source]" marks a claim that still needs one.
 */

export type CitationStyle = "apa" | "harvard" | "ieee";

export const CITATION_STYLES: { value: CitationStyle; label: string; example: string }[] = [
  { value: "apa", label: "APA 7th", example: "(Okafor & Bello, 2021)" },
  { value: "harvard", label: "Harvard", example: "(Okafor and Bello, 2021)" },
  { value: "ieee", label: "IEEE", example: "[1]" },
];

export type Author = { given: string; family: string };

export type SourceMeta = {
  title: string;
  authors: Author[];
  year: number | null;
  container: string | null;
  publisher: string | null;
  volume: string | null;
  issue: string | null;
  pages: string | null;
  doi: string | null;
  url: string | null;
  work_type: string | null;
};

export type Source = SourceMeta & {
  id: string;
  cite_key: string;
  abstract: string | null;
  registry: "openalex" | "crossref";
  added_by: "search" | "student";
  checked_at: string | null;
};

export const MISSING_CITATION = "[cite a source]";

/* ── Markers in text ───────────────────────────────────────────────────── */

const MARKER = /\[(@[^\]\n]+)\]/g;
const ITEM = /^@([a-z0-9]{2,40})(?:\s*,\s*(.{1,40}))?$/;

export type CiteItem = { key: string; locator: string | null };

export type Segment =
  | { type: "text"; text: string }
  | { type: "cite"; items: CiteItem[]; raw: string }
  | { type: "missing" };

/** Split text into plain text, citation markers and "[cite a source]" placeholders. */
export function parseCitations(text: string): Segment[] {
  const out: Segment[] = [];
  const pattern = new RegExp(`${MARKER.source}|\\[cite a source\\]`, "gi");
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index! > last) out.push({ type: "text", text: text.slice(last, m.index) });
    if (m[1]) {
      const items = m[1]
        .split(";")
        .map((part) => ITEM.exec(part.trim()))
        .filter((x): x is RegExpExecArray => x !== null)
        .map((x) => ({ key: x[1], locator: x[2]?.trim() || null }));
      out.push(items.length ? { type: "cite", items, raw: m[0] } : { type: "text", text: m[0] });
    } else {
      out.push({ type: "missing" });
    }
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push({ type: "text", text: text.slice(last) });
  return out;
}

/** Every cite key used in the text, in order of first appearance. */
export function citedKeys(text: string): string[] {
  const keys: string[] = [];
  for (const seg of parseCitations(text)) {
    if (seg.type === "cite") for (const i of seg.items) if (!keys.includes(i.key)) keys.push(i.key);
  }
  return keys;
}

export function countMissing(text: string) {
  return parseCitations(text).filter((s) => s.type === "missing").length;
}

/** Text with every citation marker removed — used to prove the AI changed nothing else. */
export function stripCitations(text: string) {
  return text
    .replace(new RegExp(MARKER.source, "g"), "")
    .replace(/\[cite a source\]/gi, "")
    .replace(/\s+([.,;:!?)])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/* ── Names ─────────────────────────────────────────────────────────────── */

const initials = (given: string) =>
  given
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((part) => part.split("-").map((p) => `${p[0]?.toUpperCase()}.`).join("-"))
    .join(" ");

/** "Olufemi Aladejebi" → { given: "Olufemi", family: "Aladejebi" }. */
export function splitName(display: string): Author {
  const clean = display.replace(/^(dr|prof|mr|mrs|ms|engr)\.?\s+/i, "").trim();
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return { given: "", family: parts[0] };
  return { given: parts.slice(0, -1).join(" "), family: parts[parts.length - 1] };
}

/* ── In-text citations ─────────────────────────────────────────────────── */

function authorShort(s: SourceMeta, style: CitationStyle): string {
  const a = s.authors;
  const and = style === "apa" ? "&" : "and";
  if (a.length === 0) return s.container || s.title.split(/\s+/).slice(0, 4).join(" ");
  if (a.length === 1) return a[0].family;
  if (a.length === 2) return `${a[0].family} ${and} ${a[1].family}`;
  if (style === "harvard" && a.length === 3) return `${a[0].family}, ${a[1].family} ${and} ${a[2].family}`;
  return `${a[0].family} et al.`;
}

const yearOf = (s: SourceMeta) => (s.year ? String(s.year) : "n.d.");

export type CiteContext = {
  style: CitationStyle;
  sources: Map<string, Source>;
  /** IEEE: number for each key, in order of first citation in the document. */
  numbers: Map<string, number>;
};

/** The visible in-text citation for one marker, e.g. "(Okafor & Bello, 2021, p. 14)" or "[1], [3]". */
export function formatInText(items: CiteItem[], ctx: CiteContext): { label: string; unknown: string[] } {
  const unknown = items.filter((i) => !ctx.sources.has(i.key)).map((i) => i.key);
  const known = items.filter((i) => ctx.sources.has(i.key));
  if (known.length === 0) return { label: "[source not found]", unknown };

  if (ctx.style === "ieee") {
    const label = known
      .map((i) => `[${ctx.numbers.get(i.key) ?? "?"}${i.locator ? `, ${i.locator}` : ""}]`)
      .join(", ");
    return { label, unknown };
  }

  const parts = known.map((i) => {
    const s = ctx.sources.get(i.key)!;
    return `${authorShort(s, ctx.style)}, ${yearOf(s)}${i.locator ? `, ${i.locator}` : ""}`;
  });
  return { label: `(${parts.join("; ")})`, unknown };
}

/* ── Reference list ────────────────────────────────────────────────────── */

export type RefPart = { text: string; italic?: boolean };

const doiUrl = (doi: string) => `https://doi.org/${doi}`;
const isBook = (s: SourceMeta) => s.work_type === "book" || s.work_type === "monograph";
const end = (t: string) => (/[.?!]$/.test(t) ? t : `${t}.`);

function apaAuthors(a: Author[]) {
  const names = a.map((x) => (x.given ? `${x.family}, ${initials(x.given)}` : x.family));
  if (names.length <= 1) return names[0] ?? "";
  if (names.length <= 20) return `${names.slice(0, -1).join(", ")}, & ${names[names.length - 1]}`;
  return `${names.slice(0, 19).join(", ")}, … ${names[names.length - 1]}`;
}

function harvardAuthors(a: Author[]) {
  const names = a.map((x) => (x.given ? `${x.family}, ${initials(x.given)}` : x.family));
  if (names.length <= 1) return names[0] ?? "";
  if (names.length <= 3) return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return `${names[0]} et al.`;
}

function ieeeAuthors(a: Author[]) {
  const names = a.map((x) => (x.given ? `${initials(x.given)} ${x.family}` : x.family));
  if (names.length <= 1) return names[0] ?? "";
  if (names.length > 6) return `${names[0]} et al.`;
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

const SMALL_WORDS = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "nor", "of", "on", "or", "the", "to", "up", "via", "with"]);

/**
 * Registries sometimes store titles in ALL CAPS. Turn those into title case; leave
 * every other title exactly as published (we can't safely guess proper nouns).
 */
export function tidyTitle(title: string) {
  const letters = title.replace(/[^A-Za-z]/g, "");
  if (letters.length < 8 || letters !== letters.toUpperCase()) return title;
  const words = title.toLowerCase().split(/\s+/);
  return words
    .map((word, i) => {
      const afterBreak = i === 0 || /[:—–-]$/.test(words[i - 1]);
      if (!afterBreak && SMALL_WORDS.has(word.replace(/[^a-z]/g, ""))) return word;
      return word.replace(/[a-z]/, (c) => c.toUpperCase());
    })
    .join(" ");
}

/** A full reference-list entry, as parts so titles can be italicised. */
export function formatReference(source: SourceMeta, style: CitationStyle, n?: number): RefPart[] {
  const s = { ...source, title: tidyTitle(source.title), container: source.container ? tidyTitle(source.container) : null };
  const link = s.doi ? doiUrl(s.doi) : s.url;

  if (style === "apa") {
    const who = s.authors.length ? end(apaAuthors(s.authors)) : "";
    const head = who ? `${who} (${yearOf(s)}). ` : "";
    if (isBook(s)) {
      return [
        { text: head || "" },
        { text: end(s.title), italic: true },
        { text: `${s.publisher ? ` ${end(s.publisher)}` : ""}${link ? ` ${link}` : ""}` },
      ];
    }
    const vol = s.volume ? `, ` : "";
    return [
      { text: head || `${end(s.title)} (${yearOf(s)}). ` },
      ...(head ? [{ text: `${end(s.title)} ` }] : []),
      ...(s.container ? [{ text: s.container, italic: true }] : []),
      ...(s.volume ? [{ text: vol }, { text: s.volume, italic: true }] : []),
      { text: `${s.issue ? `(${s.issue})` : ""}${s.pages ? `, ${s.pages}` : ""}${s.container || s.volume ? "." : ""}${link ? ` ${link}` : ""}` },
    ];
  }

  if (style === "harvard") {
    const who = s.authors.length ? harvardAuthors(s.authors) : "";
    const head = `${who ? `${who} ` : ""}(${yearOf(s)}) `;
    if (isBook(s)) {
      return [
        { text: head },
        { text: end(s.title), italic: true },
        { text: `${s.publisher ? ` ${end(s.publisher)}` : ""}${link ? ` Available at: ${link}` : ""}` },
      ];
    }
    return [
      { text: `${head}‘${s.title}’${s.container ? ", " : "."}` },
      ...(s.container ? [{ text: s.container, italic: true }] : []),
      {
        text: `${s.volume ? `, ${s.volume}` : ""}${s.issue ? `(${s.issue})` : ""}${s.pages ? `, pp. ${s.pages}` : ""}${s.container ? "." : ""}${
          link ? ` Available at: ${link}` : ""
        }`,
      },
    ];
  }

  // IEEE
  const who = s.authors.length ? `${ieeeAuthors(s.authors)}, ` : "";
  const num = n ? `[${n}] ` : "";
  if (isBook(s)) {
    return [
      { text: `${num}${who}` },
      { text: s.title, italic: true },
      { text: `. ${s.publisher ? `${s.publisher}, ` : ""}${yearOf(s)}.${s.doi ? ` doi: ${s.doi}.` : link ? ` [Online]. Available: ${link}` : ""}` },
    ];
  }
  return [
    { text: `${num}${who}“${s.title},” ` },
    ...(s.container ? [{ text: s.container, italic: true }] : []),
    {
      text: `${s.container ? ", " : ""}${s.volume ? `vol. ${s.volume}, ` : ""}${s.issue ? `no. ${s.issue}, ` : ""}${
        s.pages ? `pp. ${s.pages}, ` : ""
      }${yearOf(s)}${s.doi ? `, doi: ${s.doi}.` : link ? `. [Online]. Available: ${link}` : "."}`,
    },
  ];
}

export const referenceText = (parts: RefPart[]) => parts.map((p) => p.text).join("");

/** Sort for the reference list: alphabetical (APA/Harvard) or by citation number (IEEE). */
export function orderReferences(sources: Source[], style: CitationStyle, numbers: Map<string, number>) {
  if (style === "ieee") return [...sources].sort((a, b) => (numbers.get(a.cite_key) ?? 999) - (numbers.get(b.cite_key) ?? 999));
  const sortKey = (s: Source) => `${s.authors[0]?.family ?? s.title} ${s.year ?? 0}`.toLowerCase();
  return [...sources].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
}

/* ── Cite keys ─────────────────────────────────────────────────────────── */

const ascii = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

/** "okafor2021", then "okafor2021b" … if taken. */
export function makeCiteKey(meta: SourceMeta, taken: Set<string>) {
  const base = (ascii(meta.authors[0]?.family ?? "") || ascii(meta.title.split(/\s+/)[0] ?? "") || "source").slice(0, 30) + (meta.year ?? "nd");
  if (!taken.has(base)) return base;
  for (const letter of "bcdefghijklmnopqrstuvwxyz") if (!taken.has(base + letter)) return base + letter;
  return base + Math.random().toString(36).slice(2, 6);
}
