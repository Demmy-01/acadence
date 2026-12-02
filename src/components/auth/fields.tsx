"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { LucideIcon } from "lucide-react";
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Info } from "lucide-react";

const inputBase =
  "w-full bg-white border rounded-xl py-3 text-sm text-[#171717] placeholder:text-[#8F8F8F] transition-colors outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20";

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  name: string;
  icon?: LucideIcon;
  error?: string[];
  hint?: ReactNode;
  trailing?: ReactNode;
};

export function Field({ label, name, icon: Icon, error, hint, trailing, className, ...input }: FieldProps) {
  const id = useId();
  const errId = `${id}-error`;
  const hasError = Boolean(error?.length);

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-2">
        <label htmlFor={id} className="block text-xs font-mono uppercase font-bold tracking-wider text-[#171717]">
          {label}
        </label>
        {hint}
      </div>
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8F8F8F]">
            <Icon size={16} />
          </div>
        )}
        <input
          id={id}
          name={name}
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? errId : undefined}
          className={`${inputBase} ${Icon ? "pl-10" : "pl-4"} ${trailing ? "pr-11" : "pr-4"} ${
            hasError ? "border-[#C2410C]/60" : "border-[#E2DED3]"
          }`}
          {...input}
        />
        {trailing}
      </div>
      {hasError && (
        <p id={errId} className="mt-1.5 text-xs text-[#B4410C]">
          {error![0]}
        </p>
      )}
    </div>
  );
}

export function PasswordField(props: Omit<FieldProps, "type" | "trailing">) {
  const [visible, setVisible] = useState(false);
  return (
    <Field
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#8F8F8F] hover:text-[#171717] transition-colors"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      }
    />
  );
}

export function SubmitButton({ children, pendingLabel }: { children: ReactNode; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full mt-2 py-3.5 px-6 rounded-full bg-[#171717] hover:bg-brand-950 text-white text-sm font-semibold tracking-wide transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait cursor-pointer"
    >
      {pending ? (
        <>
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
          <span>{pendingLabel}</span>
        </>
      ) : (
        <>
          <span>{children}</span>
          <ArrowRight size={16} className="text-brand-300" />
        </>
      )}
    </button>
  );
}

const tones = {
  error: { box: "bg-[#FFF4EE] border-[#F2C9B3] text-[#8A3412]", Icon: AlertCircle },
  success: { box: "bg-brand-50 border-brand-200 text-brand-900", Icon: CheckCircle2 },
  info: { box: "bg-ivory-deep border-[#E5E1D6] text-[#3A3A3A]", Icon: Info },
} as const;

export function FormAlert({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  const { box, Icon } = tones[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`mb-5 p-3.5 rounded-xl border text-sm flex gap-2.5 ${box}`}>
      <Icon size={16} className="shrink-0 mt-0.5" />
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}
