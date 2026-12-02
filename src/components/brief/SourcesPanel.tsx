"use client";

import { useActionState, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { BookMarked, Check, CheckCircle2, Copy, ExternalLink, Plus, Quote, Search, Sparkles, Trash2 } from "lucide-react";
import {
  addByDoiAction,
  addSearchResultAction,
  citeBriefAction,
  removeSourceAction,
  searchSourcesAction,
  setCitationStyleAction,
  toggleSourceCheckedAction,
  type SearchState,
} from "@/app/(app)/brief/source-actions";
import FormMessage from "@/components/app/FormMessage";
import ActionButton from "@/components/topic/ActionButton";
import { initialFormState } from "@/lib/auth/schemas";
import { CITATION_STYLES, formatReference, type CitationStyle, type Source } from "@/lib/citations";

type Props = {
  sources: Source[];
  style: CitationStyle;
  cited: string[];
  missing: number;
  unknown: string[];
  dirty: boolean;
  aiReady: boolean;
  remaining: number;
};

function Spinner() {
  return <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" aria-hidden="true" />;
}

export default function SourcesPanel({ sources, style, cited, missing, unknown, dirty, aiReady, remaining }: Props) {
  const unchecked = sources.filter((s) => cited.includes(s.cite_key) && !s.checked_at).length;
  const ordered = [...sources].sort((a, b) => {
    const ai = cited.indexOf(a.cite_key);
    const bi = cited.indexOf(b.cite_key);
    return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
  });
  const ieeeNumbers = new Map(cited.map((k, i) => [k, i + 1]));

  return (
    <section id="sources" aria-labelledby="sources-title" className="scroll-mt-6 rounded-[28px] border border-[#E0D9C8] bg-[#FFFDF7]">
      {/* Header */}
      <div className="p-6 sm:p-8 border-b border-[#EDE6D6]">
        <div className="flex flex-col lg:flex-row lg:items-end gap-5 lg:gap-10">
          <div className="flex-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-brand-700">
              <BookMarked size={13} /> Sources & citations
            </p>
            <h2 id="sources-title" className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Cite real sources — and check them
            </h2>
            <p className="mt-2 text-sm text-[#555555] leading-relaxed max-w-2xl">
              Every source here comes from OpenAlex or Crossref, with its real authors, year, journal and DOI. Cite one by
              typing its key in your text, like <code className="px-1 rounded bg-ivory-deep text-[13px]">[@okafor2021]</code>, or
              with a page: <code className="px-1 rounded bg-ivory-deep text-[13px]">[@okafor2021, p. 14]</code>. Your reference
              list is built from these automatically.
            </p>
          </div>
          <StyleSelect style={style} />
        </div>

        <ul className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
          <Stat ok={cited.length > 0} text={`${cited.length} source${cited.length === 1 ? "" : "s"} cited`} />
          <Stat ok={missing === 0} text={missing ? `${missing} “[cite a source]” left` : "No placeholders left"} />
          <Stat ok={unchecked === 0} text={unchecked ? `${unchecked} cited source${unchecked === 1 ? "" : "s"} to check` : "All cited sources checked"} />
          {unknown.length > 0 && <Stat ok={false} text={`Unknown: ${unknown.map((k) => `@${k}`).join(", ")}`} />}
        </ul>

        <CiteWithAi dirty={dirty} aiReady={aiReady} remaining={remaining} />
      </div>

      {/* Library */}
      <div className="p-6 sm:p-8 border-b border-[#EDE6D6]">
        <h3 className="text-lg font-extrabold tracking-tight">Your sources ({sources.length})</h3>
        {sources.length === 0 ? (
          <p className="mt-2 text-sm text-[#6B6B6B]">No sources yet. Let Acadence find and cite some, or search below.</p>
        ) : (
          <ol className="mt-4 space-y-3">
            {ordered.map((s) => (
              <SourceRow key={s.id} source={s} style={style} isCited={cited.includes(s.cite_key)} number={ieeeNumbers.get(s.cite_key)} />
            ))}
          </ol>
        )}
      </div>

      {/* Find more */}
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3">
          <SearchBox />
        </div>
        <div className="lg:col-span-2">
          <DoiForm />
        </div>
      </div>
    </section>
  );
}

function Stat({ ok, text }: { ok: boolean; text: string }) {
  return (
    <li
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${
        ok ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-amber-50 text-amber-800 border-amber-200"
      }`}
    >
      {ok ? <CheckCircle2 size={12} /> : <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />} {text}
    </li>
  );
}

function StyleSelect({ style }: { style: CitationStyle }) {
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <form ref={formRef} action={setCitationStyleAction} className="shrink-0">
      <label className="block text-[11px] font-mono uppercase font-bold tracking-wider text-[#171717] mb-2" htmlFor="citation-style">
        Referencing style
      </label>
      <select
        id="citation-style"
        name="style"
        defaultValue={style}
        onChange={() => formRef.current?.requestSubmit()}
        className="rounded-xl border border-[#E2DED3] bg-white px-4 py-2.5 text-sm font-semibold outline-none focus:border-brand-500"
      >
        {CITATION_STYLES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label} — {s.example}
          </option>
        ))}
      </select>
      <p className="mt-1 text-[11px] text-[#8A8578]">Use the style your department asks for.</p>
    </form>
  );
}

function CiteWithAi({ dirty, aiReady, remaining }: { dirty: boolean; aiReady: boolean; remaining: number }) {
  const [state, action] = useActionState(citeBriefAction, initialFormState);
  return (
    <form action={action} className="mt-6">
      <FormMessage state={state} />
      <div className="flex flex-wrap items-center gap-3">
        <CiteButton disabled={dirty || !aiReady || remaining <= 0} />
        <span className="text-xs text-[#8A8578]">
          {dirty
            ? "Save your brief first."
            : "Finds real literature for your topic and adds citations to your background, problem statement and significance — without changing your words."}
        </span>
      </div>
    </form>
  );
}

function CiteButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#171717] text-white text-sm font-semibold hover:bg-brand-950 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {pending ? (
        <>
          <Spinner /> Finding sources and citing… (up to 45s)
        </>
      ) : (
        <>
          <Sparkles size={15} className="text-brand-300" /> Add citations to my brief
        </>
      )}
    </button>
  );
}

function SourceRow({ source: s, style, isCited, number }: { source: Source; style: CitationStyle; isCited: boolean; number?: number }) {
  const [copied, setCopied] = useState(false);
  const parts = formatReference(s, style, style === "ieee" ? number : undefined);
  const link = s.doi ? `https://doi.org/${s.doi}` : s.url;

  return (
    <li className={`rounded-2xl border p-4 sm:p-5 ${s.checked_at ? "border-emerald-200 bg-white" : isCited ? "border-amber-200 bg-white" : "border-[#EDE6D6] bg-white"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(`[@${s.cite_key}]`);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#171717] text-white text-[11px] font-mono hover:bg-brand-950"
          aria-label={`Copy citation key @${s.cite_key}`}
        >
          {copied ? <Check size={11} /> : <Copy size={11} />} [@{s.cite_key}]
        </button>
        <span className={`text-[11px] font-semibold ${isCited ? "text-brand-800" : "text-[#8A8578]"}`}>{isCited ? "Cited in your brief" : "Not cited yet"}</span>
        <span className="text-[11px] text-[#8A8578]">· metadata from {s.registry === "openalex" ? "OpenAlex" : "Crossref"}</span>
      </div>

      <p className="mt-2.5 text-sm text-[#2A2A2A] leading-relaxed">
        {parts.map((p, i) => (p.italic ? <em key={i}>{p.text}</em> : <span key={i}>{p.text}</span>))}
      </p>

      {s.abstract && (
        <details className="mt-2 group">
          <summary className="cursor-pointer list-none text-xs font-semibold text-brand-800 hover:text-brand-950 select-none">
            <span className="group-open:hidden">Read the abstract</span>
            <span className="hidden group-open:inline">Hide abstract</span>
          </summary>
          <p className="mt-2 text-xs text-[#555555] leading-relaxed">{s.abstract}</p>
        </details>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {link && (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E2DED3] text-xs font-semibold hover:border-[#171717]"
          >
            <ExternalLink size={12} /> Open source
          </a>
        )}
        <form action={toggleSourceCheckedAction}>
          <input type="hidden" name="id" value={s.id} />
          <ActionButton
            className={`px-3.5 py-2 rounded-full border text-xs font-semibold ${
              s.checked_at ? "bg-emerald-50 border-emerald-300 text-emerald-800" : "border-[#E2DED3] hover:border-[#171717]"
            }`}
          >
            {s.checked_at ? <CheckCircle2 size={12} /> : <Quote size={12} />}
            {s.checked_at ? "Checked — supports my use" : "I've checked it supports my claim"}
          </ActionButton>
        </form>
        {!isCited && (
          <form action={removeSourceAction} className="ml-auto">
            <input type="hidden" name="id" value={s.id} />
            <ActionButton className="p-2 rounded-full text-[#8A8578] hover:text-[#8A3412] hover:bg-[#FFF4EE]" ariaLabel="Remove source" confirm="Remove this source?">
              <Trash2 size={14} />
            </ActionButton>
          </form>
        )}
      </div>
    </li>
  );
}

function SearchBox() {
  const [state, action] = useActionState<SearchState, FormData>(searchSourcesAction, initialFormState);
  return (
    <div>
      <h3 className="text-lg font-extrabold tracking-tight">Search for sources</h3>
      <form action={action} className="mt-3 flex gap-2">
        <label htmlFor="source-q" className="sr-only">
          Search scholarly works
        </label>
        <input
          id="source-q"
          name="q"
          defaultValue={state.query ?? ""}
          placeholder="e.g. tax compliance SMEs Nigeria"
          className="flex-1 min-w-0 rounded-full border border-[#E2DED3] bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
        <SearchButton />
      </form>
      {state.status === "error" && state.message && <p className="mt-2 text-xs text-[#B4410C]">{state.message}</p>}
      {state.results && state.results.length > 0 && (
        <ul className="mt-4 space-y-2">
          {state.results.map((r) => (
            <li key={r.id} className="flex items-start gap-3 rounded-xl border border-[#EDE6D6] bg-white px-4 py-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#2A2A2A] leading-snug">{r.title}</p>
                <p className="mt-0.5 text-xs text-[#6B6B6B] truncate">{r.byline}</p>
                {!r.hasAbstract && <p className="mt-0.5 text-[11px] text-amber-700">No abstract available — open it before citing.</p>}
              </div>
              {r.inLibrary ? (
                <span className="text-xs font-semibold text-emerald-700 shrink-0 pt-1">In your sources</span>
              ) : (
                <form action={addSearchResultAction} className="shrink-0">
                  <input type="hidden" name="registry" value={r.registry} />
                  <input type="hidden" name="id" value={r.id} />
                  <ActionButton className="px-3 py-1.5 rounded-full border border-[#E2DED3] text-xs font-semibold hover:border-[#171717]">
                    <Plus size={12} /> Add
                  </ActionButton>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SearchButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#171717] text-white text-sm font-semibold hover:bg-brand-950 disabled:opacity-60"
    >
      {pending ? <Spinner /> : <Search size={14} />} Search
    </button>
  );
}

function DoiForm() {
  const [state, action] = useActionState(addByDoiAction, initialFormState);
  return (
    <div>
      <h3 className="text-lg font-extrabold tracking-tight">Add by DOI</h3>
      <p className="mt-1 text-xs text-[#6B6B6B]">Have a specific paper? Paste its DOI or doi.org link.</p>
      <form action={action} className="mt-3">
        <FormMessage state={state} />
        <div className="flex gap-2">
          <label htmlFor="doi" className="sr-only">
            DOI
          </label>
          <input
            id="doi"
            name="doi"
            defaultValue={state.status === "error" ? state.values?.doi : ""}
            placeholder="10.15640/ijat.v6n2a4"
            className="flex-1 min-w-0 rounded-full border border-[#E2DED3] bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          />
          <AddDoiButton />
        </div>
      </form>
    </div>
  );
}

function AddDoiButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#171717] text-sm font-semibold hover:bg-[#171717] hover:text-white disabled:opacity-60"
    >
      {pending ? <Spinner /> : <Plus size={14} />} Add
    </button>
  );
}
