/**
 * Academic reference values shared by onboarding, the dashboard and validation.
 * Keep these in sync with the CHECK constraints in
 * supabase/migrations/20261130000200_academic_profiles.sql.
 */

export const DISCIPLINE_AREAS = [
  { value: "computing", label: "Computing & IT" },
  { value: "engineering", label: "Engineering & Technology" },
  { value: "sciences", label: "Physical & Life Sciences" },
  { value: "health", label: "Health & Medical Sciences" },
  { value: "agriculture", label: "Agriculture" },
  { value: "environmental", label: "Environmental Sciences & Design" },
  { value: "management", label: "Management, Business & Accounting" },
  { value: "social_sciences", label: "Social Sciences" },
  { value: "arts_humanities", label: "Arts & Humanities" },
  { value: "education", label: "Education" },
  { value: "law", label: "Law" },
  { value: "other", label: "Something else" },
] as const;

export type DisciplineArea = (typeof DISCIPLINE_AREAS)[number]["value"];

export const LEVELS = [100, 200, 300, 400, 500, 600] as const;
export type Level = (typeof LEVELS)[number];

export const PROJECT_STAGES = [
  {
    value: "no_topic",
    label: "I need a topic",
    hint: "You'll get feasible topic ideas suited to your department.",
  },
  {
    value: "has_topic",
    label: "I have a topic idea",
    hint: "We'll help you test and refine it before you commit.",
  },
  {
    value: "topic_approved",
    label: "My topic is approved",
    hint: "Start building your project brief and chapters.",
  },
  {
    value: "in_progress",
    label: "I've already started writing",
    hint: "Bring in what you have and pick up from there.",
  },
] as const;

export type ProjectStage = (typeof PROJECT_STAGES)[number]["value"];

/** Academic sessions around today, e.g. ["2025/2026", "2026/2027", "2027/2028"]. */
export function academicSessions(now = new Date()): string[] {
  const y = now.getFullYear();
  return [y - 1, y, y + 1].map((start) => `${start}/${start + 1}`);
}

export function disciplineLabel(value: string) {
  return DISCIPLINE_AREAS.find((d) => d.value === value)?.label ?? "Other";
}
