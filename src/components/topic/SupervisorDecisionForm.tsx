"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { BadgeCheck, MessageSquareText } from "lucide-react";
import { FormAlert } from "@/components/auth/fields";
import { initialFormState, type FormState } from "@/lib/auth/schemas";

const ALL_DECISIONS = [
  { value: "approved", label: "Approved", hint: "Approved as it is." },
  { value: "approved_with_changes", label: "Approved with changes", hint: "Approved, but with changes to make." },
  { value: "changes_requested", label: "Asked for changes", hint: "Revise it and bring it back." },
  { value: "rejected", label: "Not approved", hint: "Find a different topic." },
] as const;

export type Decision = (typeof ALL_DECISIONS)[number]["value"];

/** Where the student records what their supervisor decided and said — about the topic or the brief. */
export default function SupervisorDecisionForm({
  action: serverAction,
  decisions,
  nextAfter,
  subjectLabel,
  placeholder,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  decisions: Decision[];
  /** What happens after each decision, shown before the student saves. */
  nextAfter: Partial<Record<Decision, string>>;
  subjectLabel: string;
  placeholder: string;
}) {
  const DECISIONS = ALL_DECISIONS.filter((d) => decisions.includes(d.value));
  const [state, action] = useActionState(serverAction, initialFormState);
  const [decision, setDecision] = useState(state.values?.decision ?? "");
  const commentsId = useId();
  const boxRef = useRef<HTMLDivElement>(null);

  // Arriving from a "Record your supervisor's decision" link: bring the form into focus.
  useEffect(() => {
    const focusIfTargeted = () => {
      if (window.location.hash === "#record-decision") {
        boxRef.current?.querySelector<HTMLInputElement>("input[name=decision]")?.focus({ preventScroll: true });
      }
    };
    focusIfTargeted();
    window.addEventListener("hashchange", focusIfTargeted);
    return () => window.removeEventListener("hashchange", focusIfTargeted);
  }, []);

  const needsComments = decision !== "" && decision !== "approved";

  return (
    <div
      ref={boxRef}
      id="record-decision"
      className="scroll-mt-6 rounded-2xl bg-white border border-brand-200 p-5 sm:p-6 target:ring-4 target:ring-brand-500/25 target:border-brand-500 transition-shadow"
    >
      <p className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-brand-700">
        <MessageSquareText size={13} /> Record your supervisor&apos;s decision
      </p>
      <p className="mt-1.5 text-sm text-[#555555] leading-relaxed">
        After you&apos;ve shown your supervisor {subjectLabel}, note what they decided and what they said. Their comments are saved with your project.
      </p>

      <form action={action} className="mt-5">
        {state.status === "error" && state.message && <FormAlert tone="error">{state.message}</FormAlert>}

        <fieldset>
          <legend className="block text-[11px] font-mono uppercase font-bold tracking-wider text-[#171717] mb-2">
            What did they decide?
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DECISIONS.map((d) => (
              <label
                key={d.value}
                className={`flex items-start gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-colors ${
                  decision === d.value ? "border-[#171717] bg-[#171717] text-white" : "border-[#E2DED3] bg-white hover:border-[#171717]"
                }`}
              >
                <input
                  type="radio"
                  name="decision"
                  value={d.value}
                  checked={decision === d.value}
                  onChange={() => setDecision(d.value)}
                  className="mt-1 accent-brand-600"
                />
                <span>
                  <span className="block text-sm font-semibold">{d.label}</span>
                  <span className={`block text-xs ${decision === d.value ? "text-white/70" : "text-[#6B6B6B]"}`}>{d.hint}</span>
                </span>
              </label>
            ))}
          </div>
          {state.fieldErrors?.decision && <p className="mt-1.5 text-xs text-[#B4410C]">{state.fieldErrors.decision[0]}</p>}
        </fieldset>

        <div className="mt-5">
          <label htmlFor={commentsId} className="block text-[11px] font-mono uppercase font-bold tracking-wider text-[#171717] mb-2">
            Supervisor&apos;s comments {needsComments ? "" : "(optional)"}
          </label>
          <textarea
            id={commentsId}
            name="comments"
            rows={4}
            maxLength={4000}
            defaultValue={state.values?.comments ?? ""}
            required={needsComments}
            aria-invalid={state.fieldErrors?.comments ? true : undefined}
            placeholder={placeholder}
            className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#171717] placeholder:text-[#8F8F8F] outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 resize-y ${
              state.fieldErrors?.comments ? "border-[#C2410C]/60" : "border-[#E2DED3]"
            }`}
          />
          {state.fieldErrors?.comments && <p className="mt-1.5 text-xs text-[#B4410C]">{state.fieldErrors.comments[0]}</p>}
        </div>

        {decision && nextAfter[decision as Decision] && (
          <p className="mt-4 text-sm text-brand-900 leading-relaxed">{nextAfter[decision as Decision]}</p>
        )}

        <SaveButton disabled={!decision} />
      </form>
    </div>
  );
}

function SaveButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="mt-5 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#171717] text-white text-sm font-semibold hover:bg-brand-950 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {pending ? (
        <>
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
          Saving…
        </>
      ) : (
        <>
          <BadgeCheck size={15} className="text-brand-300" /> Save decision
        </>
      )}
    </button>
  );
}
