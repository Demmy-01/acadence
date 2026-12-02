"use client";

import { useActionState, useMemo, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Landmark, MapPin, Search, X } from "lucide-react";
import { saveAcademicProfile } from "@/app/onboarding/actions";
import { initialFormState } from "@/lib/auth/schemas";
import { DISCIPLINE_AREAS, LEVELS, PROJECT_STAGES, type ProjectStage } from "@/lib/academic";

export type InstitutionOption = { id: string; name: string; short_name: string | null; state: string };

export type OnboardingValues = {
  institution_id: string;
  institution_other: string;
  faculty: string;
  department: string;
  programme: string;
  discipline_area: string;
  level: string;
  academic_session: string;
  project_stage: ProjectStage | "";
};

const STEPS = [
  {
    key: "university",
    title: "Your university",
    lead: "Where are you studying?",
    why: "Universities set different rules for project structure, formatting and referencing.",
    fields: ["institution_id", "institution_other"],
  },
  {
    key: "course",
    title: "Your course",
    lead: "What are you studying?",
    why: "Chapter conventions and methods differ between disciplines — this keeps guidance relevant.",
    fields: ["faculty", "department", "programme", "discipline_area"],
  },
  {
    key: "level",
    title: "Level & session",
    lead: "Where are you in your degree?",
    why: "So we know which session's requirements apply and how much time you have.",
    fields: ["level", "academic_session"],
  },
  {
    key: "stage",
    title: "Your project",
    lead: "Where are you with your project?",
    why: "Acadence starts from where you actually are — not from page one.",
    fields: ["project_stage"],
  },
] as const;

type Errors = Partial<Record<string, string>>;

function validateStep(step: number, v: OnboardingValues): Errors {
  const e: Errors = {};
  const len = (s: string) => s.trim().length;
  if (step === 0 && !v.institution_id && len(v.institution_other) < 2)
    e.institution_id = "Choose your university, or enter its name if it isn't listed.";
  if (step === 1) {
    if (len(v.faculty) < 2) e.faculty = "Enter your faculty.";
    if (len(v.department) < 2) e.department = "Enter your department.";
    if (len(v.programme) < 2) e.programme = "Enter your programme.";
    if (!v.discipline_area) e.discipline_area = "Choose the area closest to your course.";
  }
  if (step === 2) {
    if (!v.level) e.level = "Choose your level.";
    if (!v.academic_session) e.academic_session = "Choose your academic session.";
  }
  if (step === 3 && !v.project_stage) e.project_stage = "Tell us where you are with your project.";
  return e;
}

const chip = (active: boolean) =>
  `px-4 py-2.5 rounded-full border text-sm font-semibold transition-colors ${
    active ? "bg-[#171717] border-[#171717] text-white" : "bg-white border-[#E2DED3] text-[#333333] hover:border-[#171717]"
  }`;

function ErrorText({ children }: { children?: string }) {
  if (!children) return null;
  return <p className="mt-2 text-xs text-[#B4410C]">{children}</p>;
}

function TextInput({
  label,
  value,
  onChange,
  placeholder,
  error,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  error?: string;
  autoFocus?: boolean;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-mono uppercase font-bold tracking-wider text-[#171717] mb-2">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        aria-invalid={error ? true : undefined}
        className={`w-full bg-white border rounded-xl py-3 px-4 text-sm text-[#171717] placeholder:text-[#8F8F8F] outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 ${
          error ? "border-[#C2410C]/60" : "border-[#E2DED3]"
        }`}
      />
      <ErrorText>{error}</ErrorText>
    </label>
  );
}

function UniversityPicker({
  institutions,
  values,
  set,
  error,
}: {
  institutions: InstitutionOption[];
  values: OnboardingValues;
  set: (patch: Partial<OnboardingValues>) => void;
  error?: string;
}) {
  const [query, setQuery] = useState("");
  const [notListed, setNotListed] = useState(Boolean(values.institution_other) && !values.institution_id);
  const selected = institutions.find((i) => i.id === values.institution_id);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return institutions
      .filter((i) => i.name.toLowerCase().includes(q) || i.short_name?.toLowerCase().startsWith(q) || i.state.toLowerCase() === q)
      .slice(0, 6);
  }, [institutions, query]);

  if (selected) {
    return (
      <div className="flex items-center gap-4 rounded-2xl border border-brand-200 bg-brand-50/60 p-4 sm:p-5">
        <div className="w-11 h-11 shrink-0 rounded-xl bg-white border border-brand-200 text-brand-700 flex items-center justify-center">
          <Landmark size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-[#171717] leading-snug">{selected.name}</p>
          <p className="text-xs text-[#555555] mt-0.5 flex items-center gap-1">
            <MapPin size={12} /> {selected.state}
            {selected.short_name && <span className="font-mono"> · {selected.short_name}</span>}
          </p>
        </div>
        <button
          type="button"
          onClick={() => set({ institution_id: "" })}
          className="text-xs font-semibold text-brand-800 underline underline-offset-4 shrink-0"
        >
          Change
        </button>
      </div>
    );
  }

  if (notListed) {
    return (
      <div className="space-y-3">
        <TextInput
          label="University name"
          value={values.institution_other}
          onChange={(v) => set({ institution_other: v })}
          placeholder="Full name of your university"
          error={error}
          autoFocus
        />
        <button
          type="button"
          onClick={() => {
            setNotListed(false);
            set({ institution_other: "" });
          }}
          className="text-xs font-semibold text-brand-800 underline underline-offset-4"
        >
          Search the list instead
        </button>
      </div>
    );
  }

  return (
    <div>
      <label className="block">
        <span className="sr-only">Search universities</span>
        <div className="relative">
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8F8F8F] pointer-events-none" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Start typing, e.g. UNILAG or Covenant"
            autoFocus
            aria-invalid={error ? true : undefined}
            className={`w-full bg-white border rounded-2xl py-4 pl-11 pr-10 text-base text-[#171717] placeholder:text-[#8F8F8F] outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 ${
              error ? "border-[#C2410C]/60" : "border-[#E2DED3]"
            }`}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8F8F8F] hover:text-[#171717]"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </label>

      {results.length > 0 && (
        <ul className="mt-2 rounded-2xl border border-[#E2DED3] bg-white overflow-hidden divide-y divide-[#F0ECE3]" aria-label="Matching universities">
          {results.map((i) => (
            <li key={i.id}>
              <button
                type="button"
                onClick={() => {
                  set({ institution_id: i.id, institution_other: "" });
                  setQuery("");
                }}
                className="w-full text-left px-4 py-3 hover:bg-ivory focus-visible:bg-ivory flex items-center justify-between gap-3"
              >
                <span className="text-sm font-semibold text-[#171717]">{i.name}</span>
                <span className="text-[11px] font-mono text-[#8A8578] shrink-0">{i.short_name ?? i.state}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {query.trim() && results.length === 0 && (
        <p className="mt-3 text-sm text-[#666666]">No match in our list yet.</p>
      )}

      <ErrorText>{error}</ErrorText>

      <button
        type="button"
        onClick={() => setNotListed(true)}
        className="mt-4 text-sm font-semibold text-brand-800 underline underline-offset-4"
      >
        My university isn&apos;t listed
      </button>
    </div>
  );
}

export default function OnboardingWizard({
  institutions,
  initial,
  sessions,
  firstName,
  isEdit,
}: {
  institutions: InstitutionOption[];
  initial: OnboardingValues;
  sessions: string[];
  firstName: string;
  isEdit: boolean;
}) {
  const [state, action, pending] = useActionState(saveAcademicProfile, initialFormState);
  const [values, setValues] = useState<OnboardingValues>(initial);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});

  // When the server rejects the form, jump to the first step with a problem.
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    const serverErrors: Errors = Object.fromEntries(
      Object.entries(state.fieldErrors ?? {}).map(([k, v]) => [k, v?.[0]]),
    );
    setErrors(serverErrors);
    const first = STEPS.findIndex((s) => s.fields.some((f) => serverErrors[f]));
    if (first >= 0) setStep(first);
  }

  const set = (patch: Partial<OnboardingValues>) => {
    setValues((v) => ({ ...v, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      Object.keys(patch).forEach((k) => delete next[k]);
      if ("institution_other" in patch) delete next.institution_id;
      return next;
    });
  };

  const isLast = step === STEPS.length - 1;
  const current = STEPS[step];

  const goNext = () => {
    const e = validateStep(step, values);
    setErrors(e);
    if (Object.keys(e).length === 0) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  return (
    <form
      action={action}
      onSubmit={(ev) => {
        const e = validateStep(step, values);
        if (!isLast || Object.keys(e).length) {
          ev.preventDefault();
          if (!isLast) goNext();
          else setErrors(e);
        }
      }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16"
      noValidate
    >
      {Object.entries(values).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}

      {/* Left: progress & context */}
      <div className="lg:col-span-5 lg:sticky lg:top-10 self-start">
        <p className="text-xs font-mono font-bold tracking-[0.2em] uppercase text-[#8A8578]">
          {isEdit ? "Academic profile" : `Welcome, ${firstName}`}
        </p>
        <h1 className="mt-3 text-[clamp(2.25rem,4vw,3.25rem)] font-extrabold tracking-tight leading-[1.02] text-[#171717]">
          {isEdit ? "Update your" : "Set up your"}
          <span className="block font-accent font-medium tracking-tight text-brand-600">academic profile.</span>
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#555555] leading-relaxed max-w-md">
          Four short questions. You can change any of this later in Settings.
        </p>

        {/* Step index */}
        <ol className="mt-8 hidden lg:block border-t border-[#E5E1D6]">
          {STEPS.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <li key={s.key} className="border-b border-[#E5E1D6]">
                <button
                  type="button"
                  disabled={i > step}
                  onClick={() => setStep(i)}
                  className="w-full flex items-center gap-4 py-3.5 text-left disabled:cursor-default"
                  aria-current={active ? "step" : undefined}
                >
                  <span className={`font-mono text-xs w-6 ${active ? "text-brand-700 font-bold" : "text-[#A39E92]"}`}>
                    0{i + 1}
                  </span>
                  <span className={`flex-1 text-sm ${active ? "font-bold text-[#171717]" : done ? "text-[#333333]" : "text-[#A39E92]"}`}>
                    {s.title}
                  </span>
                  {done && <Check size={15} className="text-brand-600" />}
                  {active && <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />}
                </button>
              </li>
            );
          })}
        </ol>

        {/* Mobile progress */}
        <div className="mt-6 lg:hidden">
          <div className="flex gap-1.5" aria-hidden="true">
            {STEPS.map((s, i) => (
              <span key={s.key} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-brand-600" : "bg-[#E5E1D6]"}`} />
            ))}
          </div>
          <p className="mt-2 text-xs font-mono text-[#8A8578]">
            Step {step + 1} of {STEPS.length} · {current.title}
          </p>
        </div>
      </div>

      {/* Right: the current question */}
      <div className="lg:col-span-7">
        <div className="rounded-[28px] border border-[#E5E1D6] bg-white p-5 sm:p-9 shadow-[0_24px_60px_-30px_rgba(23,23,23,0.18)] min-h-[380px] flex flex-col">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={current.key}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1"
            >
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171717]">{current.lead}</h2>
              <p className="mt-1.5 mb-7 text-sm text-[#6B6B6B] leading-relaxed">{current.why}</p>

              {step === 0 && (
                <UniversityPicker institutions={institutions} values={values} set={set} error={errors.institution_id} />
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextInput
                      label="Faculty"
                      value={values.faculty}
                      onChange={(v) => set({ faculty: v })}
                      placeholder="e.g. Management Sciences"
                      error={errors.faculty}
                    />
                    <TextInput
                      label="Department"
                      value={values.department}
                      onChange={(v) => set({ department: v })}
                      placeholder="e.g. Accounting"
                      error={errors.department}
                    />
                  </div>
                  <TextInput
                    label="Programme"
                    value={values.programme}
                    onChange={(v) => set({ programme: v })}
                    placeholder="e.g. B.Sc. Accounting"
                    error={errors.programme}
                  />
                  <fieldset>
                    <legend className="block text-xs font-mono uppercase font-bold tracking-wider text-[#171717] mb-3">
                      Closest field
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {DISCIPLINE_AREAS.map((d) => (
                        <button
                          key={d.value}
                          type="button"
                          aria-pressed={values.discipline_area === d.value}
                          onClick={() => set({ discipline_area: d.value })}
                          className={`${chip(values.discipline_area === d.value)} py-2! px-3.5! text-[13px]`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                    <ErrorText>{errors.discipline_area}</ErrorText>
                  </fieldset>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-8">
                  <fieldset>
                    <legend className="block text-xs font-mono uppercase font-bold tracking-wider text-[#171717] mb-3">
                      Current level
                    </legend>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {LEVELS.map((l) => (
                        <button
                          key={l}
                          type="button"
                          aria-pressed={values.level === String(l)}
                          onClick={() => set({ level: String(l) })}
                          className={`${chip(values.level === String(l))} rounded-2xl! py-4! flex flex-col items-center`}
                        >
                          <span className="text-lg font-extrabold leading-none">{l}</span>
                          <span className="text-[10px] font-mono uppercase tracking-wider opacity-70 mt-1">Level</span>
                        </button>
                      ))}
                    </div>
                    <ErrorText>{errors.level}</ErrorText>
                  </fieldset>
                  <fieldset>
                    <legend className="block text-xs font-mono uppercase font-bold tracking-wider text-[#171717] mb-3">
                      Academic session
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {sessions.map((s) => (
                        <button
                          key={s}
                          type="button"
                          aria-pressed={values.academic_session === s}
                          onClick={() => set({ academic_session: s })}
                          className={`${chip(values.academic_session === s)} font-mono`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <ErrorText>{errors.academic_session}</ErrorText>
                  </fieldset>
                </div>
              )}

              {step === 3 && (
                <fieldset>
                  <legend className="sr-only">Project stage</legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PROJECT_STAGES.map((s, i) => {
                      const active = values.project_stage === s.value;
                      return (
                        <button
                          key={s.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => set({ project_stage: s.value })}
                          className={`text-left rounded-2xl border p-4 sm:p-5 transition-colors ${
                            active ? "border-[#171717] bg-[#171717] text-white" : "border-[#E2DED3] bg-white hover:border-[#171717]"
                          }`}
                        >
                          <span className={`font-mono text-[11px] ${active ? "text-brand-300" : "text-[#A39E92]"}`}>0{i + 1}</span>
                          <span className="block mt-2 font-bold leading-snug">{s.label}</span>
                          <span className={`block mt-1 text-xs leading-relaxed ${active ? "text-neutral-300" : "text-[#6B6B6B]"}`}>
                            {s.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <ErrorText>{errors.project_stage}</ErrorText>
                </fieldset>
              )}
            </m.div>
          </AnimatePresence>

          {state.status === "error" && state.message && (
            <p role="alert" className="mt-6 text-sm text-[#8A3412] bg-[#FFF4EE] border border-[#F2C9B3] rounded-xl px-4 py-3">
              {state.message}
            </p>
          )}

          <div className="mt-8 pt-6 border-t border-[#F0ECE3] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className={`inline-flex items-center gap-1.5 px-4 py-3 rounded-full text-sm font-semibold text-[#333333] hover:bg-ivory transition-colors ${
                step === 0 ? "invisible" : ""
              }`}
            >
              <ArrowLeft size={15} /> Back
            </button>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#171717] hover:bg-brand-950 text-white text-sm font-semibold transition-colors disabled:opacity-70"
            >
              {pending ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : (
                <>
                  {isLast ? (isEdit ? "Save changes" : "Finish setup") : "Continue"}
                  <ArrowRight size={16} className="text-brand-300" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
