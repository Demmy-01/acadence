import "server-only";
import { cache } from "react";
import type { AcademicProfile } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { NEXT_STEP, currentStageIndex } from "@/lib/journey";
import { citationIssues, isBriefEmpty, missingSections } from "@/lib/brief";
import type { Source } from "@/lib/citations";
import {
  DECISION_LABEL,
  getActiveProject,
  getBrief,
  getLatestFeedback,
  isCheckCurrent,
  listSources,
  type Brief,
  type Project,
  type SupervisorFeedback,
} from "@/lib/projects";

/**
 * "What do I do next, and where do I go?" — one answer, used everywhere:
 * the dashboard, the Topic page, and the spaces that aren't open yet.
 */

export type GuideLink = { label: string; href: string };

export type Guide = {
  /** Journey stage index (see JOURNEY): 1 = Topic, 2 = Project brief, … */
  stage: number;
  /** Progress inside the stage, when the stage has sub-steps. */
  steps?: { labels: readonly string[]; current: number };
  title: string;
  body: string;
  tasks: string[];
  /** Where to go now. Null when the next stage hasn't been released yet. */
  primary: GuideLink | null;
  secondary?: GuideLink;
  /** Shown instead of a button when `primary` is null. */
  lockedNote?: string;
  /** Something the student must keep in mind, e.g. their supervisor's comments. */
  notice?: { label: string; text: string };
};

export const TOPIC_STEPS = ["Explore ideas", "Shortlist", "Choose", "Supervisor approval"] as const;

export type TopicProgress = {
  project: Project | null;
  ideas: number;
  shortlisted: number;
  feedback: SupervisorFeedback | null;
};

const TOPIC = "/topic";
const SUGGEST = `${TOPIC}?mode=suggest#tools`;
const REVIEW = `${TOPIC}?mode=review#tools`;
const IDEAS = `${TOPIC}#ideas`;
const RECORD = `${TOPIC}#record-decision`;
const BRIEF = "/brief";

function feedbackNotice(f: SupervisorFeedback): Guide["notice"] {
  return {
    label: `Your supervisor: ${DECISION_LABEL[f.decision].toLowerCase()} — “${f.topic_title}”`,
    text: f.comments ?? "No comments recorded.",
  };
}

/** The Topic stage, broken into small steps so the student always knows the next move. */
export function topicGuide(academic: AcademicProfile, p: TopicProgress): Guide {
  const guide = baseTopicGuide(academic, p);
  const f = p.feedback;
  // Keep the supervisor's latest words in view until they no longer apply.
  if (f && !guide.notice) {
    const status = p.project?.topic_status ?? "exploring";
    const relevant =
      (status === "approved" && f.decision === "approved_with_changes") || (status === "exploring" && f.decision === "rejected");
    if (relevant) guide.notice = feedbackNotice(f);
  }
  return guide;
}

function baseTopicGuide(academic: AcademicProfile, p: TopicProgress): Guide {
  const status = p.project?.topic_status ?? "exploring";
  const hasOwnTopic = academic.project_stage === "has_topic";

  if (status === "approved") {
    return {
      stage: 2, // the student is now at the Project brief stage
      steps: { labels: TOPIC_STEPS, current: TOPIC_STEPS.length },
      title: "Topic approved — on to your project brief.",
      body: `“${p.project?.title}” is now the foundation for everything else. Next, turn it into your project brief: the aim, objectives, research questions and method every chapter will follow.`,
      tasks: [
        "Re-read your supervisor's comments — Acadence uses them when drafting your brief",
        "Open the Project brief and draft it",
        "Make every section your own, then take it to your supervisor",
      ],
      primary: { label: "Build your project brief", href: BRIEF },
    };
  }

  if (status === "chosen" && p.feedback?.decision === "changes_requested" && p.feedback.topic_title === p.project?.title) {
    return {
      stage: 1,
      steps: { labels: TOPIC_STEPS, current: 3 },
      title: "Revise your topic with your supervisor's comments.",
      body: "Your supervisor wants changes before approving it. Test a revised wording — their comments are already filled in so the review takes them into account — then choose the new wording and take it back to them.",
      tasks: [
        "Read their comments below",
        "Open “Test my topic” — your topic and their comments are pre-filled; edit the topic, then review it",
        "Choose the revised wording, show it to your supervisor and record their new decision",
      ],
      primary: { label: "Revise my topic", href: REVIEW },
      secondary: { label: "Record their new decision", href: RECORD },
      notice: feedbackNotice(p.feedback),
    };
  }

  if (status === "chosen") {
    return {
      stage: 1,
      steps: { labels: TOPIC_STEPS, current: 3 },
      title: "Take your topic to your supervisor.",
      body: `You've chosen “${p.project?.title}”. Your supervisor has to agree it before you build on it. When they do, record it on the Topic page so Acadence can move you to the next stage.`,
      tasks: [
        "Show them the title, aim and method — open “Show full details” on your topic",
        "Ask whether the scope and the data you plan to use are realistic",
        "After the meeting, record their decision and comments here — Acadence will tell you what to do next",
      ],
      primary: { label: "Record your supervisor's decision", href: RECORD },
      secondary: { label: "Test a revised wording", href: REVIEW },
    };
  }

  if (p.ideas === 0) {
    return hasOwnTopic
      ? {
          stage: 1,
          steps: { labels: TOPIC_STEPS, current: 0 },
          title: "Start by testing the topic you have.",
          body: "Write your topic as a title. Acadence checks its scope, feasibility and wording the way a supervisor would, and suggests better phrasings that keep your idea.",
          tasks: [
            "Open “Test my topic” and type your topic",
            "Add anything your supervisor has already said",
            "Read the review, then choose your topic or a better wording",
          ],
          primary: { label: "Test my topic", href: REVIEW },
          secondary: { label: "Or get fresh suggestions", href: SUGGEST },
        }
      : {
          stage: 1,
          steps: { labels: TOPIC_STEPS, current: 0 },
          title: "Start by exploring topic ideas.",
          body: `Tell Acadence what interests you and get five feasible topics suited to ${academic.department} at ${academic.level} level, each with an aim, method and honest feasibility check.`,
          tasks: [
            "Write a few words about what interests you (or leave it blank)",
            "Click “Suggest 5 topics” and wait about 20 seconds",
            "Read each idea's full details below the form",
          ],
          primary: { label: "Get topic suggestions", href: SUGGEST },
          secondary: { label: "I already have a topic", href: REVIEW },
        };
  }

  if (p.shortlisted === 0) {
    return {
      stage: 1,
      steps: { labels: TOPIC_STEPS, current: 1 },
      title: "Shortlist the ideas worth keeping.",
      body: `You have ${p.ideas} idea${p.ideas === 1 ? "" : "s"}. Read each one properly, then bookmark the two or three you'd enjoy and could realistically get data for.`,
      tasks: [
        "Open “Show full details” on each idea",
        "Click “Shortlist” on the ones you like",
        "None fit? Ask for more suggestions with different interests",
      ],
      primary: { label: "Go to your ideas", href: IDEAS },
      secondary: { label: "Get more suggestions", href: SUGGEST },
    };
  }

  return {
    stage: 1,
    steps: { labels: TOPIC_STEPS, current: 2 },
    title: "Pick the one you'll take to your supervisor.",
    body: `Your ${p.shortlisted} shortlisted idea${p.shortlisted === 1 ? " is" : "s are"} at the top of your list. Compare them on interest, data access and time, then choose one.`,
    tasks: [
      "Compare your shortlisted ideas side by side",
      "Want to change the wording? Test it first in “Test my topic”",
      "Click “Choose this topic” on your favourite",
    ],
    primary: { label: "Compare your shortlist", href: IDEAS },
    secondary: { label: "Test a different wording", href: REVIEW },
  };
}

/** Counts for the Topic stage. */
export async function topicProgress(userId: string): Promise<TopicProgress> {
  const project = await getActiveProject(userId);
  if (!project) return { project: null, ideas: 0, shortlisted: 0, feedback: null };

  const supabase = await createClient();
  const [{ data }, feedback] = await Promise.all([
    supabase.from("topic_ideas").select("shortlisted").eq("project_id", project.id),
    getLatestFeedback(project.id),
  ]);
  const rows = data ?? [];
  return { project, ideas: rows.length, shortlisted: rows.filter((r) => r.shortlisted).length, feedback };
}

/* ── Stage 03 · Project brief ──────────────────────────────────────────── */

export const BRIEF_STEPS = ["Draft", "Review & refine", "Confirm", "Supervisor approval"] as const;

export type BriefProgress = {
  project: Project;
  brief: Brief | null;
  feedback: SupervisorFeedback | null; // latest supervisor decision on the brief
  sources: Source[];
};

export function briefGuide(academic: AcademicProfile, p: BriefProgress): Guide {
  const { brief, feedback } = p;
  const at = (current: number) => ({ labels: BRIEF_STEPS, current });
  const changesRequested = feedback?.decision === "changes_requested" && brief?.status === "draft";
  const notice = changesRequested && feedback ? feedbackNotice(feedback) : undefined;

  if (!brief || isBriefEmpty(brief)) {
    return {
      stage: 2,
      steps: at(0),
      title: "Draft your project brief.",
      body: `Acadence can write a first draft of the brief for “${p.project.title}”, using your supervisor's comments on the topic. Or start from a blank brief. Either way, you'll go through every section and make it your own.`,
      tasks: [
        "Click “Draft my brief” and wait about 30 seconds — or start blank",
        "Read the draft section by section",
        "Change anything that doesn't match what you'll actually do",
      ],
      primary: { label: "Draft my brief", href: `${BRIEF}#draft` },
    };
  }

  if (brief.status === "approved") {
    const withChanges = feedback?.decision === "approved_with_changes";
    return {
      stage: 3,
      steps: at(BRIEF_STEPS.length),
      title: "Brief approved — stage 03 is done.",
      body: "Your brief is the plan every chapter follows. Next comes writing your chapters, section by section, in the structure your department expects.",
      tasks: [
        withChanges ? "Make the changes your supervisor asked for as you write" : "Keep your approved brief to hand as you write",
        "Start gathering real sources for your literature review",
        "Come back to Home — chapters open here in the next release",
      ],
      primary: null,
      lockedNote: "Chapters open in the next release",
      secondary: { label: "Review your approved brief", href: BRIEF },
      notice: withChanges && feedback ? feedbackNotice(feedback) : undefined,
    };
  }

  if (brief.status === "ready") {
    return {
      stage: 2,
      steps: at(3),
      title: "Take your brief to your supervisor.",
      body: "You've confirmed the brief reflects your plan. Your supervisor needs to agree it before you start writing chapters.",
      tasks: [
        "Print it or show it on screen — use “Print brief” at the top of your brief",
        "Ask them to confirm your objectives, research questions and method",
        "After the meeting, record their decision and comments here",
      ],
      primary: { label: "Record your supervisor's decision", href: `${BRIEF}#record-decision` },
      secondary: { label: "Need changes first? Unlock the brief", href: `${BRIEF}#edit-again` },
    };
  }

  // Draft.
  const missing = missingSections(academic.discipline_area, brief);
  if (missing.length > 0) {
    const names = missing.map((m) => m.label);
    return {
      stage: 2,
      steps: at(1),
      title: "Complete your brief.",
      body: `${missing.length} section${missing.length === 1 ? " still needs" : "s still need"} content: ${names.slice(0, 4).join(", ")}${names.length > 4 ? ", …" : ""}. Lists need at least three objectives and two research questions.`,
      tasks: ["Fill in each empty section", "Write in your own words — it's your plan", "Save, then click “Check my brief”"],
      primary: { label: "Go to your brief", href: `${BRIEF}#brief-editor` },
      notice,
    };
  }

  const cites = citationIssues(brief, p.sources);
  if (cites.missing || cites.unknown.length || cites.unchecked.length) {
    const parts = [
      cites.missing && `${cites.missing} claim${cites.missing === 1 ? " still needs" : "s still need"} a source`,
      cites.unknown.length && `${cites.unknown.length} citation${cites.unknown.length === 1 ? " doesn't" : "s don't"} match a source in your library`,
      cites.unchecked.length && `${cites.unchecked.length} cited source${cites.unchecked.length === 1 ? " hasn't" : "s haven't"} been checked yet`,
    ].filter(Boolean);
    return {
      stage: 2,
      steps: at(1),
      title: cites.missing ? "Back up your claims with real sources." : "Check the sources you've cited.",
      body: `${parts.join("; ")}. Every citation must point to a real work you've looked at — your supervisor (and any plagiarism check) will expect it.`,
      tasks: [
        cites.missing ? "Click “Add citations to my brief”, or search and cite with [@key]" : "Open each cited source from your library",
        "Read its abstract or the paper — does it really support the sentence?",
        "Tick “I've checked it supports my claim” — or remove the citation if it doesn't",
      ],
      primary: { label: "Go to your sources", href: `${BRIEF}#sources` },
      secondary: { label: "Go to your brief", href: `${BRIEF}#brief-editor` },
      notice,
    };
  }

  if (!isCheckCurrent(brief)) {
    return {
      stage: 2,
      steps: at(1),
      title: changesRequested ? "Revise your brief with your supervisor's comments." : "Read every section and make it yours.",
      body: changesRequested
        ? "Make the changes your supervisor asked for, save, and run the check again — it looks at their comments too."
        : "A draft is only a starting point. Change anything that doesn't match what you'll actually do, then let Acadence check the whole brief for consistency.",
      tasks: [
        "Edit each section so it matches your real plan",
        "Replace every [cite a source] with a real reference you've read",
        "Save, then click “Check my brief”",
      ],
      primary: { label: "Go to your brief", href: `${BRIEF}#brief-editor` },
      secondary: { label: "Check my brief", href: `${BRIEF}#check` },
      notice,
    };
  }

  const fixes = brief.check_result?.issues.filter((i) => i.severity === "fix").length ?? 0;
  if (fixes > 0) {
    return {
      stage: 2,
      steps: at(1),
      title: `Fix the ${fixes} issue${fixes === 1 ? "" : "s"} the check found.`,
      body: "These are things a supervisor would likely send back. Each one names the section and suggests a change — the wording is up to you.",
      tasks: ["Read each issue in the check results", "Edit the named sections and save", "Run “Check my brief” again"],
      primary: { label: "See the issues", href: `${BRIEF}#check` },
      secondary: { label: "Go to your brief", href: `${BRIEF}#brief-editor` },
      notice,
    };
  }

  return {
    stage: 2,
    steps: at(2),
    title: "Confirm your brief is ready.",
    body: "The check found no major problems. Confirm the brief is your own plan, then take it to your supervisor.",
    tasks: ["Read the brief through once more", "Tick the confirmation and mark it ready", "Then take it to your supervisor"],
    primary: { label: "Confirm my brief", href: `${BRIEF}#confirm` },
    secondary: { label: "Go to your brief", href: `${BRIEF}#brief-editor` },
    notice,
  };
}

/** Students who said in onboarding their topic is already approved, but haven't recorded it yet. */
function recordTitleGuide(): Guide {
  return {
    stage: 2,
    title: "Record your approved topic.",
    body: "You told us your supervisor has approved your topic. Add the exact approved title — and anything they said — so Acadence can build your brief on it.",
    tasks: [
      "Copy the title exactly as your supervisor approved it",
      "Add their comments if they made any",
      "Then draft your project brief",
    ],
    primary: { label: "Record my approved title", href: `${BRIEF}#record-title` },
    secondary: { label: "Not approved yet? Update your stage", href: "/onboarding" },
  };
}

/** The student's single next step, wherever they are in the journey. */
export const getGuide = cache(async (userId: string, academic: AcademicProfile): Promise<Guide> => {
  const stage = academic.project_stage;
  const progress = await topicProgress(userId);
  const project = progress.project;

  // Topic approved in Acadence: the brief stage.
  if (project?.topic_status === "approved") {
    const [brief, feedback, sources] = await Promise.all([
      getBrief(project.id),
      getLatestFeedback(project.id, "brief"),
      listSources(project.id),
    ]);
    return briefGuide(academic, { project, brief, feedback, sources });
  }

  // Still on the Topic stage.
  if (stage === "no_topic" || stage === "has_topic") return topicGuide(academic, progress);

  // Approved outside Acadence: record the title first.
  if (stage === "topic_approved") return recordTitleGuide();

  // Started past the topic stage during onboarding: those stages aren't released yet.
  const step = NEXT_STEP[stage];
  return {
    stage: currentStageIndex(stage),
    title: step.title,
    body: step.body,
    tasks: step.tasks,
    primary: null,
    lockedNote: "Opens in the next release",
    secondary: { label: "Not where you are? Update your stage", href: "/onboarding" },
  };
});
