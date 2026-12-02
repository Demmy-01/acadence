"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** Submit button for small server-action forms; dims while the action runs. */
export default function ActionButton({
  children,
  className = "",
  ariaLabel,
  confirm,
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  confirm?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={ariaLabel}
      onClick={confirm ? (e) => !window.confirm(confirm) && e.preventDefault() : undefined}
      className={`inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-wait ${className}`}
    >
      {children}
    </button>
  );
}
