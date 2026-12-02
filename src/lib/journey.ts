import type { ProjectStage } from "@/lib/academic";

/** The six stages of a project, mirroring "How it works" on the public site. */
export const JOURNEY = [
  { key: "profile", title: "Academic profile", desc: "University, course, level and session." },
  { key: "topic", title: "Topic", desc: "Find, test and agree a feasible topic." },
  { key: "brief", title: "Project brief", desc: "Title, aim, objectives, questions and method." },
  { key: "sections", title: "Chapters & review", desc: "Develop and approve each section in turn." },
  { key: "research", title: "Research & implementation", desc: "Real data, analysis or a working system." },
  { key: "export", title: "Final document & export", desc: "Assemble, check consistency, export DOCX/PDF." },
] as const;

export type JourneyStatus = "done" | "to_record" | "current" | "upcoming";

/** Which stage the student is on, based on what they told us in onboarding. */
export function currentStageIndex(stage: ProjectStage): number {
  switch (stage) {
    case "no_topic":
    case "has_topic":
      return 1;
    case "topic_approved":
      return 2;
    case "in_progress":
      return 3;
  }
}

export function journeyStatus(index: number, current: number): JourneyStatus {
  if (index === 0) return "done";
  if (index < current) return "to_record"; // reached outside Acadence; not yet recorded here
  if (index === current) return "current";
  return "upcoming";
}

/** The single most useful next step for each starting point. */
export const NEXT_STEP: Record<ProjectStage, { title: string; body: string; tasks: string[] }> = {
  no_topic: {
    title: "Find a feasible topic.",
    body: "Acadence will suggest topics that suit your department and level, and explain the aim, scope and likely method of each so you can choose with confidence.",
    tasks: ["Tell us what interests you", "Compare suggested topics side by side", "Save options to discuss with your supervisor"],
  },
  has_topic: {
    title: "Test your topic before you commit.",
    body: "Check whether your idea is too broad, too narrow or hard to carry out, and see what existing work says about it.",
    tasks: ["Write your topic in one sentence", "Get feedback on scope and feasibility", "Record your supervisor's decision"],
  },
  topic_approved: {
    title: "Build your project brief.",
    body: "Turn your approved topic into a clear brief — aim, objectives, research questions, scope and methodology — that every chapter will follow.",
    tasks: ["Record your approved title", "Draft your aim and objectives", "Agree your research questions and method"],
  },
  in_progress: {
    title: "Bring in what you've already written.",
    body: "Add your current draft and department guidelines so Acadence can see where you are and recommend what to work on next.",
    tasks: ["Upload your latest draft", "Add your department's guidelines", "Review the suggested next section"],
  },
};
