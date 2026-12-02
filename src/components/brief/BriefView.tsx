import { briefGroups, briefTexts, type BriefContent, type ListSection, type TextSection } from "@/lib/brief";
import {
  citedKeys,
  formatInText,
  formatReference,
  orderReferences,
  parseCitations,
  type CitationStyle,
  type CiteContext,
  type Source,
  CITATION_STYLES,
} from "@/lib/citations";
import PrintButton from "./PrintButton";

/** Text with its [@key] markers rendered as formatted in-text citations. */
function CitedText({ text, ctx }: { text: string; ctx: CiteContext }) {
  return (
    <>
      {parseCitations(text).map((seg, i) => {
        if (seg.type === "text") return <span key={i}>{seg.text}</span>;
        if (seg.type === "missing") {
          return (
            <mark key={i} className="bg-amber-100 text-amber-900 rounded px-1">
              [citation needed]
            </mark>
          );
        }
        const { label, unknown } = formatInText(seg.items, ctx);
        return unknown.length ? (
          <mark key={i} className="bg-[#FFE4D6] text-[#8A3412] rounded px-1" title={`Not in your sources: ${unknown.join(", ")}`}>
            {label}
          </mark>
        ) : (
          <span key={i}>{label}</span>
        );
      })}
    </>
  );
}

/** The brief as a document: for reading, the supervisor meeting and printing. */
export default function BriefView({
  discipline,
  title,
  brief,
  studentLine,
  sources,
  style,
}: {
  discipline: string;
  title: string;
  brief: BriefContent;
  studentLine: string;
  sources: Source[];
  style: CitationStyle;
}) {
  // IEEE numbers sources in order of first citation, reading the brief top to bottom.
  const order: string[] = [];
  for (const t of briefTexts(brief)) for (const k of citedKeys(t)) if (!order.includes(k)) order.push(k);
  const numbers = new Map(order.map((k, i) => [k, i + 1]));
  const ctx: CiteContext = { style, sources: new Map(sources.map((s) => [s.cite_key, s])), numbers };
  const references = orderReferences(
    sources.filter((s) => numbers.has(s.cite_key)),
    style,
    numbers,
  );

  return (
    <article
      id="brief-editor"
      aria-labelledby="brief-doc-title"
      className="scroll-mt-6 rounded-[28px] border border-[#E0D9C8] bg-white p-6 sm:p-10 print:border-0 print:p-0 print:rounded-none"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#8A8578]">Project brief · {studentLine}</p>
          <h2 id="brief-doc-title" className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug max-w-3xl">
            {title}
          </h2>
        </div>
        <PrintButton />
      </div>

      {briefGroups(discipline).map((group) => (
        <section key={group.title} className="mt-8 break-inside-avoid-page">
          <h3 className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-brand-700 border-b border-[#EDE6D6] pb-2">
            {group.title}
          </h3>
          {group.sections.map((s) => {
            const list = s.kind === "list" ? (brief[s.key as ListSection] as string[]) : null;
            const text = s.kind === "text" ? (brief[s.key as TextSection] as string) : "";
            if (!s.required && !(list?.length || text)) return null;
            return (
              <div key={s.key} className="mt-4">
                <h4 className="text-sm font-bold">{s.label.replace(" (optional)", "")}</h4>
                {list ? (
                  <ol className="mt-1 list-decimal pl-5 space-y-1 text-sm text-[#333333] leading-relaxed">
                    {list.map((item) => (
                      <li key={item}>
                        <CitedText text={item} ctx={ctx} />
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-1 text-sm text-[#333333] leading-relaxed whitespace-pre-line">
                    <CitedText text={text} ctx={ctx} />
                  </p>
                )}
              </div>
            );
          })}
        </section>
      ))}

      <section className="mt-10 break-inside-avoid-page">
        <h3 className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-brand-700 border-b border-[#EDE6D6] pb-2">
          References <span className="text-[#A39E92] font-normal normal-case tracking-normal">· {CITATION_STYLES.find((c) => c.value === style)?.label}</span>
        </h3>
        {references.length === 0 ? (
          <p className="mt-4 text-sm text-[#6B6B6B]">No sources cited yet.</p>
        ) : (
          <ol className={`mt-4 space-y-2.5 text-sm text-[#333333] leading-relaxed ${style === "ieee" ? "" : "[&>li]:pl-8 [&>li]:-indent-8"}`}>
            {references.map((s) => (
              <li key={s.id} className="break-words">
                {formatReference(s, style, numbers.get(s.cite_key)).map((p, i) => (p.italic ? <em key={i}>{p.text}</em> : <span key={i}>{p.text}</span>))}
              </li>
            ))}
          </ol>
        )}
      </section>
    </article>
  );
}
