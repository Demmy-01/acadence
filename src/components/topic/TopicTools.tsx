"use client";

import { useActionState, useId, useState, type TextareaHTMLAttributes } from "react";
import { useFormStatus } from "react-dom";
import { ArrowDown, Lightbulb, ScanSearch, Sparkles } from "lucide-react";
import type { FormState } from "@/lib/auth/schemas";
import { reviewTopicAction, suggestTopicsAction } from "@/app/(app)/topic/actions";
import { FormAlert } from "@/components/auth/fields";
import { initialFormState } from "@/lib/auth/schemas";

type Mode = "suggest" | "review";

const TABS: { key: Mode; label: string; icon: typeof Lightbulb }[] = [
  { key: "suggest", label: "Suggest topics", icon: Lightbulb },
  { key: "review", label: "Test my topic", icon: ScanSearch },
];

export default function TopicTools({
  defaultMode,
  remaining,
  limit,
  aiReady,
  locked,
  reviewPrefill,
}: {
  reviewPrefill?: { topic: string; context: string };
  defaultMode: Mode;
  remaining: number;
  limit: number;
  aiReady: boolean;
  locked: boolean;
}) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const disabled = !aiReady || remaining <= 0 || locked;

  return (
    <section id="tools" aria-labelledby="topic-tools" className="scroll-mt-6 rounded-[32px] bg-[#171717] text-white p-6 sm:p-10 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_100%_0%,rgba(86,116,159,0.28),transparent_70%)]" aria-hidden="true" />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="topic-tools" className="sr-only">Topic tools</h2>
          <div role="tablist" aria-label="Topic tools" className="inline-flex p-1 rounded-full bg-white/[0.06] border border-white/10">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                role="tab"
                type="button"
                aria-selected={mode === key}
                onClick={() => setMode(key)}
                className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
                  mode === key ? "bg-white text-[#171717]" : "text-white/70 hover:text-white"
                }`}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/50">
            {aiReady ? `${remaining} of ${limit} AI requests left today` : "AI not configured"}
          </p>
        </div>

        <div className="mt-7">
          {locked ? (
            <p className="text-sm text-neutral-300 leading-relaxed max-w-xl">
              Your topic is approved, so new suggestions are switched off. Reopen your topic below if you need to change it.
            </p>
          ) : mode === "suggest" ? (
            <SuggestForm key="suggest" disabled={disabled} />
          ) : (
            <ReviewForm key="review" disabled={disabled} prefill={reviewPrefill} />
          )}
          {!aiReady && !locked && (
            <p className="mt-4 text-xs text-amber-200/90">
              The server has no GEMINI_API_KEY yet. Add it to .env.local and restart to turn AI features on.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function SuggestForm({ disabled }: { disabled: boolean }) {
  const [state, action] = useActionState(suggestTopicsAction, initialFormState);

  return (
    <form action={action} className="max-w-3xl">
      <p className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">What would you enjoy working on?</p>
      <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
        Interests, a problem you&apos;ve noticed, a place or organisation you can reach, a method you like — or leave it blank for
        typical topics in your department.
      </p>
      {state.status !== "idle" && state.message && (
        <div className="mt-5">
          <FormAlert tone={state.status === "error" ? "error" : "success"}>
            {state.message}
            <NextLink next={state.next} />
          </FormAlert>
        </div>
      )}
      <TextArea
        label="Your interests"
        name="interests"
        rows={4}
        maxLength={1000}
        defaultValue={state.values?.interests ?? ""}
        placeholder="e.g. mobile money fraud among small traders in Ibadan; I can survey traders at Bodija market"
        error={state.fieldErrors?.interests}
      />
      <DarkSubmit disabled={disabled} pendingLabel="Thinking through topics… (up to 30s)">
        <Sparkles size={15} /> Suggest 5 topics
      </DarkSubmit>
    </form>
  );
}

function ReviewForm({ disabled, prefill }: { disabled: boolean; prefill?: { topic: string; context: string } }) {
  const [state, action] = useActionState(reviewTopicAction, initialFormState);

  return (
    <form action={action} className="max-w-3xl">
      <p className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">Test your topic before you commit.</p>
      <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
        Get an honest read on scope, feasibility and wording — and better phrasings that keep your idea.
      </p>
      {state.status !== "idle" && state.message && (
        <div className="mt-5">
          <FormAlert tone={state.status === "error" ? "error" : "success"}>
            {state.message}
            <NextLink next={state.next} />
          </FormAlert>
        </div>
      )}
      <TextArea
        label="Your topic"
        name="topic"
        rows={2}
        maxLength={300}
        required
        defaultValue={state.values?.topic ?? prefill?.topic ?? ""}
        placeholder="e.g. Design and implementation of a hostel allocation system for Covenant University"
        error={state.fieldErrors?.topic}
      />
      <TextArea
        label="Anything else? (optional)"
        name="context"
        rows={3}
        maxLength={1000}
        defaultValue={state.values?.context ?? prefill?.context ?? ""}
        placeholder="What your supervisor said, data you can access, deadlines…"
        error={state.fieldErrors?.context}
      />
      <DarkSubmit disabled={disabled} pendingLabel="Reviewing your topic… (up to 30s)">
        <ScanSearch size={15} /> Review my topic
      </DarkSubmit>
    </form>
  );
}

function TextArea({
  label,
  error,
  ...props
}: { label: string; error?: string[] } & TextareaHTMLAttributes<HTMLTextAreaElement> & { name: string }) {
  const id = useId();
  return (
    <div className="mt-5">
      <label htmlFor={id} className="block text-[11px] font-mono uppercase font-bold tracking-wider text-white/70 mb-2">
        {label}
      </label>
      <textarea
        id={id}
        aria-invalid={error?.length ? true : undefined}
        aria-describedby={error?.length ? `${id}-error` : undefined}
        className="w-full rounded-2xl bg-white/[0.06] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-300/20 resize-y"
        {...props}
      />
      {error?.length ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-amber-200">
          {error[0]}
        </p>
      ) : null}
    </div>
  );
}

function DarkSubmit({ children, pendingLabel, disabled }: { children: React.ReactNode; pendingLabel: string; disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="mt-6 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#171717] text-sm font-semibold hover:bg-brand-100 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {pending ? (
        <>
          <span className="w-4 h-4 border-2 border-[#171717]/20 border-t-[#171717] rounded-full animate-spin" aria-hidden="true" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}

function NextLink({ next }: { next: FormState["next"] }) {
  if (!next) return null;
  return (
    <a href={next.href} className="mt-2 flex w-fit items-center gap-1.5 font-semibold underline underline-offset-4">
      Next: {next.label} <ArrowDown size={14} />
    </a>
  );
}
