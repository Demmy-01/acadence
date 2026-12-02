"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FormAlert } from "@/components/auth/fields";
import type { FormState } from "@/lib/auth/schemas";

/** A form action's result, plus where to go next when the action says so. */
export default function FormMessage({ state }: { state: FormState }) {
  if (state.status === "idle" || !state.message) return null;
  const next = state.next;
  return (
    <FormAlert tone={state.status === "error" ? "error" : "success"}>
      {state.message}
      {next &&
        (next.href.startsWith("#") ? (
          <a href={next.href} className="mt-2 flex w-fit items-center gap-1.5 font-semibold underline underline-offset-4">
            Next: {next.label} <ArrowRight size={14} />
          </a>
        ) : (
          <Link href={next.href} className="mt-2 flex w-fit items-center gap-1.5 font-semibold underline underline-offset-4">
            Next: {next.label} <ArrowRight size={14} />
          </Link>
        ))}
    </FormAlert>
  );
}
