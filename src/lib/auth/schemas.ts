import { z } from "zod";
import { DISCIPLINE_AREAS, LEVELS, PROJECT_STAGES } from "@/lib/academic";

/** Shape returned by every form Server Action (used with useActionState). */
export type FormState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
  /** Non-secret values echoed back so the form keeps them after an error. */
  values?: Record<string, string>;
  /** Extra signal for the UI, e.g. show the "check your inbox" panel. */
  code?: "check_email" | "email_not_confirmed" | "sent";
  email?: string;
  /** Where the student should go next after this action. */
  next?: { label: string; href: string };
};

export const initialFormState: FormState = { status: "idle" };

const email = z.email("Enter a valid email address.").trim().toLowerCase().max(254);

export const PASSWORD_MIN = 8;
const password = z
  .string()
  .min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters.`)
  .max(72, "Use 72 characters or fewer.");

export const signUpSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name.").max(120, "That name is too long."),
  email,
  password,
  terms: z.literal("on", { error: "Please accept the Terms of Use and Privacy Policy to continue." }),
});

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const emailOnlySchema = z.object({ email });

export const newPasswordSchema = z
  .object({ password, confirm: z.string() })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords don't match." });

export const profileNameSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name.").max(120, "That name is too long."),
});

const disciplineValues = DISCIPLINE_AREAS.map((d) => d.value) as [string, ...string[]];
const stageValues = PROJECT_STAGES.map((s) => s.value) as [
  (typeof PROJECT_STAGES)[number]["value"],
  ...(typeof PROJECT_STAGES)[number]["value"][],
];

export const onboardingSchema = z
  .object({
    institution_id: z.union([z.uuid(), z.literal("")]).default(""),
    institution_other: z.string().trim().max(160, "That name is too long.").default(""),
    faculty: z.string().trim().min(2, "Enter your faculty.").max(120),
    department: z.string().trim().min(2, "Enter your department.").max(120),
    programme: z.string().trim().min(2, "Enter your programme.").max(120),
    discipline_area: z.enum(disciplineValues, { error: "Choose the area closest to your course." }),
    level: z.coerce
      .number()
      .refine((n) => (LEVELS as readonly number[]).includes(n), { message: "Choose your level." }),
    academic_session: z
      .string()
      .regex(/^\d{4}\/\d{4}$/, "Choose your academic session.")
      .refine((s) => Number(s.slice(5)) === Number(s.slice(0, 4)) + 1, "Choose your academic session."),
    project_stage: z.enum(stageValues, { error: "Tell us where you are with your project." }),
  })
  .refine((d) => d.institution_id !== "" || d.institution_other.length >= 2, {
    path: ["institution_id"],
    message: "Choose your university, or enter its name if it isn't listed.",
  });

export type OnboardingInput = z.infer<typeof onboardingSchema>;

/** Collapse zod issues into { field: [messages] }. */
export function fieldErrorsOf(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as Partial<Record<string, string[]>>;
}

/** Only allow same-site relative redirects (prevents open redirects). */
export function safeNext(value: unknown, fallback = "/dashboard") {
  if (typeof value !== "string" || value.length === 0) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
