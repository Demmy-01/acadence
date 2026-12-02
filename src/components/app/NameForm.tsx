"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";
import { updateProfileName } from "@/lib/auth/actions";
import { initialFormState } from "@/lib/auth/schemas";

export default function NameForm({ fullName }: { fullName: string }) {
  const [state, action, pending] = useActionState(updateProfileName, initialFormState);
  const error = state.fieldErrors?.full_name?.[0] ?? (state.status === "error" ? state.message : undefined);

  return (
    <form action={action} className="flex flex-col sm:flex-row sm:items-end gap-3">
      <label className="flex-1">
        <span className="block text-[11px] font-mono uppercase font-bold tracking-wider text-[#171717] mb-2">Full name</span>
        <input
          name="full_name"
          defaultValue={state.values?.full_name ?? fullName}
          autoComplete="name"
          aria-invalid={error ? true : undefined}
          className="w-full bg-white border border-[#E2DED3] rounded-xl py-3 px-4 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
        />
        {error && <span className="mt-1.5 block text-xs text-[#B4410C]">{error}</span>}
      </label>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full bg-[#171717] text-white text-sm font-semibold hover:bg-brand-950 transition-colors disabled:opacity-60 sm:mb-[1px]"
      >
        {pending ? "Saving…" : state.status === "success" ? (<><Check size={15} /> Saved</>) : "Save"}
      </button>
    </form>
  );
}
