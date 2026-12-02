"use client";

import { Suspense, useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { resendConfirmation, signIn } from "@/lib/auth/actions";
import { initialFormState } from "@/lib/auth/schemas";
import { Field, FormAlert, PasswordField, SubmitButton } from "./fields";

const NOTICES: Record<string, { tone: "error" | "info"; text: string }> = {
  link: { tone: "error", text: "That confirmation link has expired or was already used. Sign in, or create your account again to get a new link." },
  "reset-link": { tone: "error", text: "That password reset link has expired or was already used. Request a new one below." },
};

/** Reads ?next=, ?error= and ?signed_out= — isolated so the form itself prerenders. */
function UrlState() {
  const params = useSearchParams();
  const error = params.get("error");
  const notice = error ? NOTICES[error] : null;
  return (
    <>
      <input type="hidden" name="next" value={params.get("next") ?? ""} />
      {notice && <FormAlert tone={notice.tone}>{notice.text}</FormAlert>}
      {params.get("signed_out") && <FormAlert tone="info">You&apos;ve been signed out.</FormAlert>}
    </>
  );
}

function ResendConfirmation({ email }: { email: string }) {
  const [state, action, pending] = useActionState(resendConfirmation, initialFormState);
  return (
    <form action={action} className="mt-2">
      <input type="hidden" name="email" value={email} />
      {state.status === "idle" ? (
        <button
          type="submit"
          disabled={pending}
          className="font-semibold underline underline-offset-4 hover:text-[#171717] disabled:opacity-60"
        >
          {pending ? "Sending…" : "Resend the confirmation email"}
        </button>
      ) : (
        <p className="font-medium">{state.message}</p>
      )}
    </form>
  );
}

export default function LoginForm() {
  const [state, action] = useActionState(signIn, initialFormState);
  const err = state.fieldErrors ?? {};

  return (
    <>
      {state.message && (
        <FormAlert tone="error">
          {state.message}
          {state.code === "email_not_confirmed" && state.email && <ResendConfirmation email={state.email} />}
        </FormAlert>
      )}

      <form action={action} className="space-y-4" noValidate>
        <Suspense fallback={null}>
          <UrlState />
        </Suspense>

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

        <PasswordField
          label="Password"
          name="password"
          icon={Lock}
          autoComplete="current-password"
          placeholder="Your password"
          required
          error={err.password}
          hint={
            <Link href="/forgot-password" className="text-xs font-medium text-brand-700 hover:text-brand-900 transition-colors">
              Forgot password?
            </Link>
          }
        />

        <SubmitButton pendingLabel="Signing in…">Sign in</SubmitButton>
      </form>

      <p className="mt-8 pt-6 border-t border-[#ECE8DE] text-center text-sm text-[#6B6B6B]">
        New to Acadence?{" "}
        <Link href="/signup" className="font-bold text-[#171717] hover:text-brand-700 transition-colors">
          Create your free account →
        </Link>
      </p>
    </>
  );
}
