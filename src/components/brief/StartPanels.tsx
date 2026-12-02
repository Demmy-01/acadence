"use client";

import { useActionState, useId } from "react";
import { useFormStatus } from "react-dom";
import { FilePlus2, PenLine, Sparkles } from "lucide-react";
import { draftBriefAction, recordApprovedTitleAction, startBlankBriefAction } from "@/app/(app)/brief/actions";
import FormMessage from "@/components/app/FormMessage";
import { initialFormState } from "@/lib/auth/schemas";

function Pending({ idle, busy, className, disabled }: { idle: React.ReactNode; busy: string; className: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={disabled || pending} className={`${className} disabled:opacity-60 disabled:cursor-not-allowed`}>
      {pending ? (
        <>
          <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" aria-hidden="true" />
          {busy}
        </>
      ) : (
        idle
      )}
    </button>
  );
}

/** First step of the brief: let Acadence draft it, or start blank. */
export function DraftPanel({ title, remaining, aiReady }: { title: string; remaining: number; aiReady: boolean }) {
  const [state, action] = useActionState(draftBriefAction, initialFormState);

  return (
    <section id="draft" aria-labelledby="draft-title" className="scroll-mt-6 rounded-[32px] bg-[#171717] text-white p-6 sm:p-10 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_100%_0%,rgba(86,116,159,0.28),transparent_70%)]" aria-hidden="true" />
      <div className="relative max-w-3xl">
        <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/50">
          {aiReady ? `${remaining} AI requests left today` : "AI not configured"}
        </p>
        <h2 id="draft-title" className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
          Start your brief for “{title}”.
        </h2>
        <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
          Acadence drafts every section from your approved topic and your supervisor&apos;s comments. The draft is a starting
          point — you&apos;ll read and rewrite it in your own words, and it marks where real sources are needed instead of
          inventing them.
        </p>

        <div className="mt-5">
          <FormMessage state={state} />
        </div>

        <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-3">
          <form action={action}>
            <Pending
              disabled={!aiReady || remaining <= 0}
              idle={
                <>
                  <Sparkles size={15} /> Draft my brief
                </>
              }
              busy="Drafting your brief… (up to 40s)"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#171717] text-sm font-semibold hover:bg-brand-100 transition-colors"
            />
          </form>
          <form action={startBlankBriefAction}>
            <Pending
              idle={
                <>
                  <FilePlus2 size={15} /> Start with a blank brief
                </>
              }
              busy="Opening…"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-white/20 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            />
          </form>
        </div>
      </div>
    </section>
  );
}

/** For students whose topic was approved before they joined Acadence. */
export function RecordTitleForm() {
  const [state, action] = useActionState(recordApprovedTitleAction, initialFormState);
  const titleId = useId();
  const commentsId = useId();
  const field =
    "w-full rounded-xl border border-[#E2DED3] bg-white px-4 py-3 text-sm text-[#171717] placeholder:text-[#8F8F8F] outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20";

  return (
    <section id="record-title" aria-labelledby="record-title-heading" className="scroll-mt-6 rounded-[28px] border border-[#E0D9C8] bg-[#FFFDF7] p-6 sm:p-8">
      <p className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-brand-700">
        <PenLine size={13} /> Your approved topic
      </p>
      <h2 id="record-title-heading" className="mt-2 text-2xl font-extrabold tracking-tight">
        What title did your supervisor approve?
      </h2>
      <form action={action} className="mt-5 max-w-3xl space-y-4">
        <FormMessage state={state} />
        <div>
          <label htmlFor={titleId} className="block text-[11px] font-mono uppercase font-bold tracking-wider mb-2">
            Approved title
          </label>
          <textarea id={titleId} name="title" rows={2} maxLength={300} required defaultValue={state.values?.title ?? ""} className={field} />
          {state.fieldErrors?.title && <p className="mt-1.5 text-xs text-[#B4410C]">{state.fieldErrors.title[0]}</p>}
        </div>
        <div>
          <label htmlFor={commentsId} className="block text-[11px] font-mono uppercase font-bold tracking-wider mb-2">
            Supervisor&apos;s comments (optional)
          </label>
          <textarea
            id={commentsId}
            name="comments"
            rows={3}
            maxLength={4000}
            defaultValue={state.values?.comments ?? ""}
            placeholder="Anything they asked you to change or focus on."
            className={field}
          />
        </div>
        <Pending
          idle="Save and continue"
          busy="Saving…"
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#171717] text-white text-sm font-semibold hover:bg-brand-950 transition-colors"
        />
      </form>
    </section>
  );
}
