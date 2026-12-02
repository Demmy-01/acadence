"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Lock, Mail, MailCheck } from "lucide-react";
import { requestPasswordReset, updatePassword } from "@/lib/auth/actions";
import { initialFormState, PASSWORD_MIN } from "@/lib/auth/schemas";
import { Field, FormAlert, PasswordField, SubmitButton } from "./fields";

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, initialFormState);

  if (state.code === "sent") {
    return (
      <div className="rounded-[24px] border border-[#E5E1D6] bg-ivory p-6 sm:p-8">
        <div className="w-12 h-12 rounded-2xl bg-white border border-brand-200 text-brand-700 flex items-center justify-center mb-5">
          <MailCheck size={22} />
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight">Check your inbox.</h2>
        <p className="mt-2 text-sm text-[#555555] leading-relaxed">
          If an account exists for <strong className="text-[#171717] break-all">{state.email}</strong>, we&apos;ve sent a
          link to choose a new password. It expires after one hour.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex px-5 py-3 rounded-full bg-[#171717] text-white text-sm font-semibold hover:bg-brand-950 transition-colors"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      {state.message && <FormAlert tone="error">{state.message}</FormAlert>}
      <form action={action} className="space-y-4" noValidate>
        <Field
          label="Email address"
          name="email"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          required
          defaultValue={state.values?.email}
          error={state.fieldErrors?.email}
        />
        <SubmitButton pendingLabel="Sending link…">Send reset link</SubmitButton>
      </form>
      <p className="mt-8 pt-6 border-t border-[#ECE8DE] text-center text-sm text-[#6B6B6B]">
        Remembered it?{" "}
        <Link href="/login" className="font-bold text-[#171717] hover:text-brand-700 transition-colors">
          Sign in →
        </Link>
      </p>
    </>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(updatePassword, initialFormState);
  const err = state.fieldErrors ?? {};

  return (
    <>
      {state.message && (
        <FormAlert tone="error">
          {state.message}{" "}
          <Link href="/forgot-password" className="font-semibold underline underline-offset-4">
            Request a new link
          </Link>
        </FormAlert>
      )}
      <form action={action} className="space-y-4" noValidate>
        <PasswordField
          label="New password"
          name="password"
          icon={Lock}
          autoComplete="new-password"
          placeholder={`At least ${PASSWORD_MIN} characters`}
          required
          minLength={PASSWORD_MIN}
          error={err.password}
        />
        <PasswordField
          label="Confirm new password"
          name="confirm"
          icon={Lock}
          autoComplete="new-password"
          placeholder="Type it again"
          required
          error={err.confirm}
        />
        <SubmitButton pendingLabel="Saving…">Save new password</SubmitButton>
      </form>
    </>
  );
}
