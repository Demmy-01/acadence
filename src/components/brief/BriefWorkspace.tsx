"use client";

import { useActionState, useEffect, useId, useState } from "react";
import { useFormStatus } from "react-dom";
import { AlertTriangle, CheckCircle2, Lightbulb, Save, ScanSearch, ShieldCheck, Sparkles } from "lucide-react";
import { checkBriefAction, confirmBriefAction, saveBriefAction } from "@/app/(app)/brief/actions";
import FormMessage from "@/components/app/FormMessage";
import { initialFormState } from "@/lib/auth/schemas";
import { citedKeys, countMissing, formatInText, type CitationStyle, type Source } from "@/lib/citations";
import SourcesPanel from "./SourcesPanel";
import {
  briefGroups,
  citationIssues,
  missingSections,
  sectionLabel,
  type BriefCheck,
  type BriefContent,
  type ListSection,
  type SectionDef,
  type TextSection,
} from "@/lib/brief";

type Props = {
  discipline: string;
  brief: BriefContent;
  aiDraftedOn: string | null;
  check: BriefCheck | null;
  checkCurrent: boolean;
  checkedOn: string | null;
  remaining: number;
  aiReady: boolean;
  sources: Source[];
  style: CitationStyle;
  /** Changes whenever the saved content changes (save, AI citations), so the fields reload it. */
  version: string;
};

function Busy({ label }: { label: string }) {
  return (
    <>
      <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" aria-hidden="true" />
      {label}
    </>
  );
}

/** Editing, checking and confirming a draft brief. */
export default function BriefWorkspace(props: Props) {
  const [dirty, setDirty] = useState(false);
  const missing = missingSections(props.discipline, props.brief);
  const cites = citationIssues(props.brief, props.sources);

  return (
    <div className="space-y-6">
      <BriefEditor {...props} dirty={dirty} setDirty={setDirty} />
      <SourcesPanel
        sources={props.sources}
        style={props.style}
        cited={cites.cited}
        missing={cites.missing}
        unknown={cites.unknown}
        dirty={dirty}
        aiReady={props.aiReady}
        remaining={props.remaining}
      />
      <CheckPanel {...props} dirty={dirty} incomplete={missing.length > 0} />
      <ConfirmPanel
        dirty={dirty}
        missing={missing}
        checkCurrent={props.checkCurrent}
        citeProblem={
          cites.missing || cites.unknown.length || cites.unchecked.length
            ? "Resolve your citations first: no [cite a source] left, every key in your sources, and every cited source checked."
            : null
        }
      />
    </div>
  );
}

/* ── Editor ────────────────────────────────────────────────────────────── */
function BriefEditor({
  discipline,
  brief,
  aiDraftedOn,
  sources,
  style,
  version,
  dirty,
  setDirty,
}: Props & { dirty: boolean; setDirty: (d: boolean) => void }) {
  const [state, action] = useActionState(saveBriefAction, initialFormState);
  const sourceMap = new Map(sources.map((s) => [s.cite_key, s]));

  // A successful save means what's on screen is stored.
  useEffect(() => {
    if (state.status === "success") setDirty(false);
  }, [state, setDirty]);

  // Don't lose unsaved writing.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <section id="brief-editor" aria-labelledby="editor-title" className="scroll-mt-6 rounded-[28px] border border-[#E0D9C8] bg-[#FFFDF7]">
      <div className="p-6 sm:p-8 border-b border-[#EDE6D6]">
        <h2 id="editor-title" className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Your brief
        </h2>
        {aiDraftedOn ? (
          <p className="mt-2 flex gap-2 text-sm text-[#7A5A1E] bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 leading-relaxed">
            <Sparkles size={15} className="shrink-0 mt-0.5" />
            Acadence wrote the first draft on {aiDraftedOn}. Read every section and rewrite it in your own words — it&apos;s
            your plan, and your supervisor will ask you to explain it. Citations point to real sources in your library
            below — open each one and confirm it supports the sentence that cites it.
          </p>
        ) : (
          <p className="mt-2 text-sm text-[#555555]">Write each section in your own words. The hint under each heading says what it needs.</p>
        )}
      </div>

      <form action={action} onChange={() => setDirty(true)}>
        {/* Remount the fields when the saved content changes, so they show it. */}
        <div key={version}>
        {briefGroups(discipline).map((group, gi) => (
          <fieldset key={group.title} className="px-6 sm:px-8 py-7 border-b border-[#EDE6D6]">
            <legend className="sr-only">{group.title}</legend>
            <p className="font-mono text-[11px] text-[#A39E92]">{String(gi + 1).padStart(2, "0")}</p>
            <h3 className="text-lg font-extrabold tracking-tight">{group.title}</h3>
            <p className="text-sm text-[#6B6B6B]">{group.intro}</p>
            <div className="mt-5 space-y-6">
              {group.sections.map((s) => (
                <SectionField
                  key={s.key}
                  section={s}
                  brief={brief}
                  sources={sourceMap}
                  style={style}
                  error={state.fieldErrors?.[s.key]?.[0]}
                />
              ))}
            </div>
          </fieldset>
        ))}
        </div>

        <div className="sticky bottom-24 md:bottom-28 z-10 px-6 sm:px-8 py-4 bg-[#FFFDF7]/95 backdrop-blur rounded-b-[28px] border-t border-[#EDE6D6]">
          <FormMessage state={state} />
          <div className="flex flex-wrap items-center gap-3">
            <SaveButton />
            <span className={`text-xs ${dirty ? "text-[#8A3412] font-semibold" : "text-[#8A8578]"}`} aria-live="polite">
              {dirty ? "Unsaved changes" : "All changes saved"}
            </span>
          </div>
        </div>
      </form>
    </section>
  );
}

function SectionField({
  section: s,
  brief,
  sources,
  style,
  error,
}: {
  section: SectionDef;
  brief: BriefContent;
  sources: Map<string, Source>;
  style: CitationStyle;
  error?: string;
}) {
  const id = useId();
  const initial = s.kind === "list" ? (brief[s.key as ListSection] as string[]).join("\n") : (brief[s.key as TextSection] as string);
  const [value, setValue] = useState(initial);
  const length = value.length;
  const keys = citedKeys(value);
  const known = keys.filter((k) => sources.has(k));
  const unknown = keys.filter((k) => !sources.has(k));
  const missing = countMissing(value);
  // Author–year preview even for IEEE, so the student can see who they're citing.
  const preview = (k: string) => formatInText([{ key: k, locator: null }], { style: style === "ieee" ? "apa" : style, sources, numbers: new Map() }).label;

  return (
    <div id={`section-${s.key}`} className="scroll-mt-28">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-bold text-[#171717]">
          {s.label}
          {s.required && <span className="text-brand-700"> *</span>}
        </label>
        {s.kind === "text" && (
          <span className={`text-[11px] font-mono ${length > s.max ? "text-[#B4410C]" : "text-[#A39E92]"}`}>
            {length.toLocaleString()}/{s.max.toLocaleString()}
          </span>
        )}
      </div>
      <p id={`${id}-hint`} className="mt-0.5 text-xs text-[#6B6B6B] leading-relaxed">
        {s.hint}
        {s.kind === "list" && ` Up to ${s.max}.`}
      </p>
      <textarea
        id={id}
        name={s.key}
        rows={s.rows ?? 4}
        defaultValue={initial}
        onInput={(e) => setValue(e.currentTarget.value)}
        aria-describedby={`${id}-hint`}
        className="mt-2 w-full rounded-xl border border-[#E2DED3] bg-white px-4 py-3 text-sm leading-relaxed text-[#171717] placeholder:text-[#8F8F8F] outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 resize-y"
        placeholder={s.kind === "list" ? "One per line" : undefined}
      />
      {(keys.length > 0 || missing > 0) && (
        <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] leading-relaxed">
          {known.length > 0 && <span className="text-[#6B6B6B]">Cites: {known.map(preview).join(" ")}</span>}
          {missing > 0 && <span className="font-semibold text-amber-700">{missing} × [cite a source] to resolve</span>}
          {unknown.length > 0 && (
            <span className="font-semibold text-[#B4410C]">Not in your sources: {unknown.map((k) => `@${k}`).join(", ")}</span>
          )}
        </p>
      )}
      {error && <p className="mt-1.5 text-xs text-[#B4410C]">{error}</p>}
    </div>
  );
}

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#171717] text-white text-sm font-semibold hover:bg-brand-950 transition-colors disabled:opacity-60"
    >
      {pending ? <Busy label="Saving…" /> : (
        <>
          <Save size={15} className="text-brand-300" /> Save brief
        </>
      )}
    </button>
  );
}

/* ── AI consistency check ──────────────────────────────────────────────── */
function CheckPanel({
  discipline,
  check,
  checkCurrent,
  checkedOn,
  remaining,
  aiReady,
  dirty,
  incomplete,
}: Props & { dirty: boolean; incomplete: boolean }) {
  const [state, action] = useActionState(checkBriefAction, initialFormState);
  const blocked = dirty || incomplete || !aiReady || remaining <= 0;
  const fixes = check?.issues.filter((i) => i.severity === "fix") ?? [];
  const considers = check?.issues.filter((i) => i.severity === "consider") ?? [];

  return (
    <section id="check" aria-labelledby="check-title" className="scroll-mt-6 rounded-[28px] bg-[#171717] text-white p-6 sm:p-8">
      <div className="flex flex-col lg:flex-row lg:items-end gap-5 lg:gap-10">
        <div className="flex-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-brand-300">
            <ScanSearch size={13} /> Consistency check
          </p>
          <h2 id="check-title" className="mt-2 text-2xl font-extrabold tracking-tight">
            Check my brief
          </h2>
          <p className="mt-2 text-sm text-neutral-400 leading-relaxed max-w-2xl">
            Acadence reads the whole brief the way a supervisor would: does the aim fit the problem, does each research question
            match an objective, can the method answer the questions — and have your supervisor&apos;s comments been addressed?
          </p>
        </div>
        <form action={action} className="shrink-0">
          <CheckButton disabled={blocked} />
          <p className="mt-2 text-xs text-neutral-500">
            {dirty
              ? "Save your changes first."
              : incomplete
                ? "Complete every required section first."
                : aiReady
                  ? `${remaining} AI requests left today`
                  : "AI not configured"}
          </p>
        </form>
      </div>

      {state.status !== "idle" && (
        <div className="mt-5 text-[#171717]">
          <FormMessage state={state} />
        </div>
      )}

      {check && (
        <div id="check-results" className="scroll-mt-6 mt-7 rounded-2xl bg-white text-[#171717] p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            {check.verdict === "ready" ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold bg-emerald-50 text-emerald-800 border-emerald-200">
                <CheckCircle2 size={12} /> Ready for your supervisor
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold bg-amber-50 text-amber-800 border-amber-200">
                <AlertTriangle size={12} /> Needs work
              </span>
            )}
            <span className="text-[11px] font-mono text-[#8A8578]">
              {checkedOn ? `Checked ${checkedOn}` : ""}
              {!checkCurrent && " · you've edited the brief since — check again"}
            </span>
          </div>
          <p className="mt-3 text-sm text-[#333333] leading-relaxed">{check.summary}</p>

          {fixes.length > 0 && <IssueList title="Fix before your supervisor sees it" issues={fixes} discipline={discipline} tone="fix" />}
          {considers.length > 0 && <IssueList title="Worth considering" issues={considers} discipline={discipline} tone="consider" />}

          {check.strengths.length > 0 && (
            <div className="mt-6">
              <p className="text-[10px] font-mono uppercase tracking-wider text-[#8A8578]">What&apos;s working</p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#333333]">
                {check.strengths.map((s) => (
                  <li key={s} className="flex gap-2">
                    <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-700" /> {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function IssueList({
  title,
  issues,
  discipline,
  tone,
}: {
  title: string;
  issues: BriefCheck["issues"];
  discipline: string;
  tone: "fix" | "consider";
}) {
  return (
    <div className="mt-6">
      <p className="text-[10px] font-mono uppercase tracking-wider text-[#8A8578]">{title}</p>
      <ol className="mt-2 space-y-2.5">
        {issues.map((issue, i) => (
          <li
            key={`${issue.section}-${i}`}
            className={`rounded-xl border px-4 py-3 ${tone === "fix" ? "border-[#F2C9B3] bg-[#FFF8F3]" : "border-[#EDE6D6] bg-[#FFFDF7]"}`}
          >
            <a
              href={issue.section === "overall" ? "#brief-editor" : `#section-${issue.section}`}
              className="text-[11px] font-mono font-bold uppercase tracking-wider text-brand-800 hover:underline"
            >
              {sectionLabel(discipline, issue.section)} →
            </a>
            <p className="mt-1 text-sm font-semibold text-[#2A2A2A] leading-snug">{issue.problem}</p>
            <p className="mt-1 flex gap-1.5 text-sm text-[#555555] leading-relaxed">
              <Lightbulb size={14} className="shrink-0 mt-0.5 text-brand-600" /> {issue.suggestion}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function CheckButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#171717] text-sm font-semibold hover:bg-brand-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {pending ? <Busy label="Checking… (up to 30s)" /> : (
        <>
          <ScanSearch size={15} /> Check my brief
        </>
      )}
    </button>
  );
}

/* ── Confirm ───────────────────────────────────────────────────────────── */
function ConfirmPanel({
  dirty,
  missing,
  checkCurrent,
  citeProblem,
}: {
  dirty: boolean;
  missing: SectionDef[];
  checkCurrent: boolean;
  citeProblem: string | null;
}) {
  const [state, action] = useActionState(confirmBriefAction, initialFormState);
  const blocked = dirty || missing.length > 0 || Boolean(citeProblem);

  return (
    <section id="confirm" aria-labelledby="confirm-title" className="scroll-mt-6 rounded-[28px] border border-brand-200 bg-brand-50 p-6 sm:p-8">
      <p className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-brand-700">
        <ShieldCheck size={13} /> Confirm
      </p>
      <h2 id="confirm-title" className="mt-2 text-2xl font-extrabold tracking-tight text-brand-950">
        Mark your brief ready for your supervisor
      </h2>
      <p className="mt-2 text-sm text-brand-900/80 leading-relaxed max-w-2xl">
        Nothing counts as your brief until you&apos;ve read and accepted it. Once you confirm, the brief is locked for your
        supervisor meeting — you can still unlock it to edit.
        {!checkCurrent && !blocked && " Tip: run “Check my brief” first — it often catches things a supervisor would send back."}
      </p>

      <form action={action} className="mt-5">
        <FormMessage state={state} />
        <label className="flex items-start gap-3 text-sm text-brand-950 leading-relaxed max-w-2xl cursor-pointer">
          <input type="checkbox" name="own_plan" className="mt-1 w-4 h-4 accent-brand-700" />
          I&apos;ve read every section, changed what didn&apos;t fit, and this brief reflects what I actually plan to do. I can
          explain each part to my supervisor.
        </label>
        {state.fieldErrors?.own_plan && <p className="mt-1.5 text-xs text-[#B4410C]">{state.fieldErrors.own_plan[0]}</p>}
        <ConfirmButton disabled={blocked} />
        {blocked && (
          <p className="mt-2 text-xs text-brand-900/70">
            {dirty
              ? "Save your changes first."
              : missing.length
                ? `Complete first: ${missing.map((m) => m.label).join(", ")}.`
                : citeProblem}
          </p>
        )}
      </form>
    </section>
  );
}

function ConfirmButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="mt-5 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#171717] text-white text-sm font-semibold hover:bg-brand-950 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {pending ? <Busy label="Saving…" /> : (
        <>
          <ShieldCheck size={15} className="text-brand-300" /> My brief is ready
        </>
      )}
    </button>
  );
}
