"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Lock, Mail, MailCheck, User } from "lucide-react";
import { resendConfirmation, signUp } from "@/lib/auth/actions";
import { initialFormState, PASSWORD_MIN } from "@/lib/auth/schemas";
import { Field, FormAlert, PasswordField, SubmitButton } from "./fields";

function strengthOf(pw: string) {
  const checks = [pw.length >= PASSWORD_MIN, /\d/.test(pw), /[A-Z]/.test(pw) && /[a-z]/.test(pw), /[^A-Za-z0-9]/.test(pw)];
  const score = checks.filter(Boolean).length;
  if (pw.length < PASSWORD_MIN) return { score: Math.min(score, 1), label: "Too short", bar: "bg-[#D97757]" };
  if (score <= 2) return { score, label: "Fair", bar: "bg-amber-500" };
  if (score === 3) return { score, label: "Good", bar: "bg-brand-500" };
  return { score, label: "Strong", bar: "bg-emerald-600" };
}

function PasswordMeter({ password }: { password: string }) {
  if (!password) return null;
  const s = strengthOf(password);
  return (
    <div className="mt-2 flex items-center gap-3" aria-live="polite">
      <div className="grid grid-cols-4 gap-1 flex-1">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={`h-1 rounded-full ${i <= s.score ? s.bar : "bg-[#ECE8DE]"}`} />
        ))}
      </div>
      <span className="text-[11px] font-mono text-[#6B6B6B] w-16 text-right">{s.label}</span>
    </div>
  );
}

function CheckEmail({ email, onRestart }: { email: string; onRestart: () => void }) {
  const [state, action, pending] = useActionState(resendConfirmation, initialFormState);

  return (
    <div className="rounded-[24px] border border-[#E5E1D6] bg-ivory p-6 sm:p-8">
      <div className="w-12 h-12 rounded-2xl bg-white border border-brand-200 text-brand-700 flex items-center justify-center mb-5">
        <MailCheck size={22} />
      </div>
      <h2 className="text-2xl font-extrabold tracking-tight text-[#171717]">Check your inbox.</h2>
      <p className="mt-2 text-sm text-[#555555] leading-relaxed">
        We sent a confirmation link to <strong className="text-[#171717] break-all">{email}</strong>. Open it on any
        device to confirm your email and set up your academic profile.
      </p>
      <p className="mt-3 text-xs text-[#777777] leading-relaxed">
        Can&apos;t find it? Check your spam or promotions folder. The link expires after 24 hours.
      </p>

      {state.message && (
        <div className="mt-5">
          <FormAlert tone={state.status === "error" ? "error" : "success"}>{state.message}</FormAlert>
        </div>
      )}

      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <form action={action}>
          <input type="hidden" name="email" value={email} />
          <button
            type="submit"
            disabled={pending || state.code === "sent"}
            className="w-full sm:w-auto px-5 py-3 rounded-full bg-[#171717] text-white text-sm font-semibold hover:bg-brand-950 transition-colors disabled:opacity-60"
          >
            {pending ? "Sending…" : state.code === "sent" ? "Link sent" : "Resend link"}
          </button>
        </form>
        <button
          type="button"
          onClick={onRestart}
          className="px-5 py-3 rounded-full border border-[#E2DED3] bg-white text-sm font-semibold text-[#171717] hover:border-brand-300 transition-colors"
        >
          Use a different email
        </button>
      </div>
    </div>
  );
}

function SignupFormInner({ onRestart }: { onRestart: () => void }) {
  const [state, action] = useActionState(signUp, initialFormState);
  const [password, setPassword] = useState("");
  const err = state.fieldErrors ?? {};

  if (state.code === "check_email" && state.email) {
    return <CheckEmail email={state.email} onRestart={onRestart} />;
  }

  return (
    <>
      {state.message && <FormAlert tone="error">{state.message}</FormAlert>}

      <form action={action} className="space-y-4" noValidate>
        <Field
          label="Full name"
          name="full_name"
          icon={User}
          autoComplete="name"
          placeholder="e.g. Tobi Adeyemi"
          required
          defaultValue={state.values?.full_name}
          error={err.full_name}
        />
        <Field
          label="Email address"
          name="email"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          required
          defaultValue={state.values?.email}
          error={err.email}
        />
        <div>
          <PasswordField
            label="Create a password"
            name="password"
            icon={Lock}
            autoComplete="new-password"
            placeholder={`At least ${PASSWORD_MIN} characters`}
            required
            minLength={PASSWORD_MIN}
            onChange={(e) => setPassword(e.target.value)}
            error={err.password}
          />
          <PasswordMeter password={password} />
        </div>

        <div className="pt-1">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              name="terms"
              required
              aria-invalid={err.terms ? true : undefined}
              className="w-4 h-4 mt-0.5 rounded accent-brand-600 cursor-pointer shrink-0"
            />
            <span className="text-xs text-[#444444] leading-relaxed">
              I agree to the{" "}
              <Link href="/terms" target="_blank" className="font-semibold text-[#171717] underline underline-offset-2">
                Terms of Use
              </Link>{" "}
              and{" "}
              <Link href="/privacy" target="_blank" className="font-semibold text-[#171717] underline underline-offset-2">
                Privacy Policy
              </Link>
              , and I&apos;ll follow my university&apos;s rules on AI use and academic integrity.
            </span>
          </label>
          {err.terms && <p className="mt-1.5 text-xs text-[#B4410C]">{err.terms[0]}</p>}
        </div>

        <SubmitButton pendingLabel="Creating your account…">Create free account</SubmitButton>
      </form>

      <p className="mt-8 pt-6 border-t border-[#ECE8DE] text-center text-sm text-[#6B6B6B]">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-[#171717] hover:text-brand-700 transition-colors">
          Sign in →
        </Link>
      </p>
    </>
  );
}

export default function SignupForm() {
  // Remounting with a new key resets the action state ("Use a different email").
  const [attempt, setAttempt] = useState(0);
  return <SignupFormInner key={attempt} onRestart={() => setAttempt((n) => n + 1)} />;
}
