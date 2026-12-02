"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOnboarded } from "@/lib/auth/dal";
import { fieldErrorsOf, type FormState } from "@/lib/auth/schemas";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";
import { runAi } from "@/lib/ai/run";
import { checkBrief, draftBrief } from "@/lib/ai/brief";
import { findSourcesForTopic, keepKnownCitations } from "@/lib/ai/citing";
import { addToLibrary, asCandidate, keyFoundSources } from "@/lib/source-library";
import {
  EMPTY_BRIEF,
  LIST_SECTIONS,
  TEXT_SECTIONS,
  briefGroups,
  citationIssues,
  isBriefEmpty,
  linesToList,
  missingSections,
  type BriefContent,
} from "@/lib/brief";
import { ensureActiveProject, getActiveProject, getBrief, getLatestFeedback, listSources } from "@/lib/projects";

const now = () => new Date().toISOString();

/** The approved project, or null. Every brief action needs one. */
async function approvedProject(userId: string) {
  const project = await getActiveProject(userId);
  return project?.topic_status === "approved" && project.title ? project : null;
}

type BriefWrite = Partial<BriefContent> & { edited_at?: string; ai_drafted_at?: string; ai_model?: string };

/**
 * Write brief content: update the row if it exists, otherwise create it.
 * (Not an upsert: that would need UPDATE rights on project_id/owner_id, which students don't have.)
 */
async function writeBrief(projectId: string, userId: string, fields: BriefWrite) {
  const supabase = await createClient();
  const { data: existing } = await supabase.from("project_briefs").select("project_id").eq("project_id", projectId).maybeSingle();
  if (existing) return supabase.from("project_briefs").update(fields).eq("project_id", projectId);
  return supabase.from("project_briefs").insert({ project_id: projectId, owner_id: userId, ...fields });
}

const NO_TOPIC: FormState = {
  status: "error",
  message: "Your topic needs to be approved first.",
  next: { label: "Go to your topic", href: "/topic" },
};

/* ── Approved outside Acadence: record the title ───────────────────────── */
const titleSchema = z.object({
  title: z.string().trim().min(10, "Enter the full approved title.").max(300, "Keep the title under 300 characters."),
  comments: z.string().trim().max(4000, "Keep the comments under 4,000 characters.").default(""),
});

export async function recordApprovedTitleAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, academic } = await requireOnboarded();
  const values = { title: String(formData.get("title") ?? ""), comments: String(formData.get("comments") ?? "") };
  const parsed = titleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values };

  const project = await ensureActiveProject(user.id);
  const supabase = await createClient();
  const { error } = await supabase
    .from("projects")
    .update({ title: parsed.data.title, topic_status: "approved", approved_at: now() })
    .eq("id", project.id);
  if (error) return { status: "error", message: "We couldn't save that. Please try again.", values };

  await supabase.from("supervisor_feedback").insert({
    project_id: project.id,
    owner_id: user.id,
    subject: "topic",
    topic_title: parsed.data.title,
    decision: parsed.data.comments ? "approved_with_changes" : "approved",
    comments: parsed.data.comments || null,
  });
  if (academic.project_stage !== "topic_approved") {
    await supabase.from("academic_profiles").update({ project_stage: "topic_approved" }).eq("user_id", user.id);
  }
  redirect("/brief#next-step");
}

/* ── Draft ─────────────────────────────────────────────────────────────── */

/** Start with a blank brief the student writes themselves. */
export async function startBlankBriefAction() {
  const { user } = await requireOnboarded();
  const project = await approvedProject(user.id);
  if (!project) redirect("/topic");

  if (!(await getBrief(project.id))) await writeBrief(project.id, user.id, {});
  redirect("/brief#brief-editor");
}

/** Ask the AI for a first draft. Only allowed while the brief is empty, so it never overwrites the student's work. */
export async function draftBriefAction(): Promise<FormState> {
  const { user, academic } = await requireOnboarded();
  const project = await approvedProject(user.id);
  if (!project?.title) return NO_TOPIC;

  const existing = await getBrief(project.id);
  if (existing && !isBriefEmpty(existing)) {
    return { status: "error", message: "Your brief already has content, so Acadence won't overwrite it.", next: { label: "Go to your brief", href: "#brief-editor" } };
  }

  const supabase = await createClient();
  const [feedback, ideaRes] = await Promise.all([
    getLatestFeedback(project.id, "topic"),
    project.chosen_idea_id
      ? supabase.from("topic_ideas").select("details, assessment").eq("id", project.chosen_idea_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const ideaNotes = ideaRes.data ? JSON.stringify({ ...(ideaRes.data.details as object), assessment: ideaRes.data.assessment }).slice(0, 4000) : null;

  const library = await listSources(project.id);

  // One student request: find real literature for the topic, then draft the brief citing only those works.
  const outcome = await runAi(
    user.id,
    "brief_draft",
    async () => {
      const { found, usage } = await findSourcesForTopic(academic, project.title!, feedback?.comments ?? "");
      const fresh = keyFoundSources(found, library);
      const sources = [...library.map(asCandidate), ...fresh.map(asCandidate)];
      const draft = await draftBrief(academic, { title: project.title!, topicComments: feedback?.comments ?? null, ideaNotes, sources });
      return {
        ...draft,
        data: { draft: draft.data, fresh },
        inputTokens: (draft.inputTokens ?? 0) + (usage.inputTokens ?? 0),
        outputTokens: (draft.outputTokens ?? 0) + (usage.outputTokens ?? 0),
      };
    },
    { text: "Meanwhile, you can start a blank brief and write it yourself." },
  );
  if ("error" in outcome) return outcome.error;

  const { draft: d, fresh } = outcome.result.data;
  const allowed = new Set([...library.map((s) => s.cite_key), ...fresh.map((s) => s.cite_key)]);
  const used = new Set<string>();
  const cite = (text: string, max: number) => {
    const r = keepKnownCitations(text.slice(0, max), allowed);
    r.used.forEach((k) => used.add(k));
    return r.text;
  };
  const content = {
    ...Object.fromEntries(TEXT_SECTIONS.map((k) => [k, cite(d[k], sectionMax(k))])),
    objectives: d.objectives.slice(0, 8).map((x) => x.slice(0, 600)),
    research_questions: d.research_questions.slice(0, 8).map((x) => x.slice(0, 600)),
    hypotheses: d.hypotheses.slice(0, 8).map((x) => x.slice(0, 600)),
  } as BriefContent;

  // Keep only the works the draft actually cites.
  await addToLibrary(project.id, user.id, fresh.filter((f) => used.has(f.cite_key)), "search");

  const { error } = await writeBrief(project.id, user.id, {
    ...content,
    edited_at: now(),
    ai_drafted_at: now(),
    ai_model: outcome.result.model,
  });
  if (error) return { status: "error", message: "We drafted your brief but couldn't save it. Please try again." };

  redirect("/brief#next-step");
}

function sectionMax(key: string) {
  for (const g of briefGroups("other")) for (const s of g.sections) if (s.key === key) return s.max;
  return 3000;
}

/* ── Save ──────────────────────────────────────────────────────────────── */
export async function saveBriefAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, academic } = await requireOnboarded();
  const project = await approvedProject(user.id);
  if (!project) return NO_TOPIC;

  const brief = await getBrief(project.id);
  if (brief && brief.status !== "draft") {
    return { status: "error", message: "Your brief is marked ready. Click “Edit the brief again” to make changes." };
  }

  const content: BriefContent = { ...EMPTY_BRIEF };
  const tooLong: string[] = [];
  for (const g of briefGroups(academic.discipline_area)) {
    for (const s of g.sections) {
      const raw = String(formData.get(s.key) ?? "");
      if (s.kind === "list") {
        content[s.key as (typeof LIST_SECTIONS)[number]] = linesToList(raw, s.max);
      } else {
        const v = raw.trim();
        if (v.length > s.max) tooLong.push(s.label);
        content[s.key as (typeof TEXT_SECTIONS)[number]] = v.slice(0, s.max);
      }
    }
  }
  if (tooLong.length) return { status: "error", message: `These sections are too long: ${tooLong.join(", ")}.` };

  const { error } = await writeBrief(project.id, user.id, { ...content, edited_at: now() });
  if (error) return { status: "error", message: "We couldn't save your brief. Please try again." };

  refresh();
  const missing = missingSections(academic.discipline_area, content);
  return missing.length
    ? {
        status: "success",
        message: `Saved. Still to complete: ${missing.map((m) => m.label).join(", ")}.`,
      }
    : {
        status: "success",
        message: "Saved. When you're happy with every section, let Acadence check the whole brief for consistency.",
        next: { label: "Check my brief", href: "#check" },
      };
}

/* ── AI consistency check ──────────────────────────────────────────────── */
export async function checkBriefAction(): Promise<FormState> {
  const { user, academic } = await requireOnboarded();
  const project = await approvedProject(user.id);
  if (!project?.title) return NO_TOPIC;

  const brief = await getBrief(project.id);
  if (!brief) return { status: "error", message: "Write your brief first." };
  const missing = missingSections(academic.discipline_area, brief);
  if (missing.length) {
    return {
      status: "error",
      message: `Complete these sections first: ${missing.map((m) => m.label).join(", ")}.`,
      next: { label: "Go to your brief", href: "#brief-editor" },
    };
  }

  const [feedback, library] = await Promise.all([getLatestFeedback(project.id, "brief"), listSources(project.id)]);
  const outcome = await runAi(
    user.id,
    "brief_check",
    () => checkBrief(academic, { title: project.title!, brief, supervisorComments: feedback?.comments ?? null, sources: library.map(asCandidate) }),
    { text: "Meanwhile, read your brief against the questions in each section's hint." },
  );
  if ("error" in outcome) return outcome.error;

  const supabase = await createClient();
  await supabase
    .from("project_briefs")
    .update({ check_result: outcome.result.data as Json, checked_at: now() })
    .eq("project_id", project.id);

  refresh();
  const fixes = outcome.result.data.issues.filter((i) => i.severity === "fix").length;
  return fixes
    ? {
        status: "success",
        message: `Check complete: ${fixes} thing${fixes === 1 ? "" : "s"} to fix before your supervisor sees it. Edit the named sections, save, and check again.`,
        next: { label: "See the issues", href: "#check-results" },
      }
    : {
        status: "success",
        message: "Check complete: no major problems. Read any suggestions, then confirm your brief is ready.",
        next: { label: "Confirm my brief", href: "#confirm" },
      };
}

/* ── Confirm, edit again ───────────────────────────────────────────────── */
const confirmSchema = z.object({
  own_plan: z.literal("on", { error: "Tick the box to confirm the brief reflects your own plan." }),
});

export async function confirmBriefAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, academic } = await requireOnboarded();
  const parsed = confirmSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsOf(parsed.error) };

  const project = await approvedProject(user.id);
  if (!project) return NO_TOPIC;
  const brief = await getBrief(project.id);
  if (!brief || brief.status !== "draft") return { status: "error", message: "There's no draft brief to confirm." };

  const missing = missingSections(academic.discipline_area, brief);
  if (missing.length) {
    return { status: "error", message: `Complete these sections first: ${missing.map((m) => m.label).join(", ")}.`, next: { label: "Go to your brief", href: "#brief-editor" } };
  }

  const cites = citationIssues(brief, await listSources(project.id));
  if (cites.missing || cites.unknown.length || cites.unchecked.length) {
    const problems = [
      cites.missing && `${cites.missing} “[cite a source]” placeholder${cites.missing === 1 ? "" : "s"} still to resolve`,
      cites.unknown.length && `citation${cites.unknown.length === 1 ? "" : "s"} to sources not in your library (${cites.unknown.map((k) => `@${k}`).join(", ")})`,
      cites.unchecked.length && `${cites.unchecked.length} cited source${cites.unchecked.length === 1 ? "" : "s"} you haven't checked yet`,
    ].filter(Boolean);
    return {
      status: "error",
      message: `Your citations need attention first: ${problems.join("; ")}.`,
      next: { label: "Go to your sources", href: "#sources" },
    };
  }

  const supabase = await createClient();
  await supabase.from("project_briefs").update({ status: "ready", confirmed_at: now() }).eq("project_id", project.id);
  redirect("/brief#next-step");
}

export async function editBriefAgainAction() {
  const { user } = await requireOnboarded();
  const project = await approvedProject(user.id);
  if (!project) redirect("/topic");

  const supabase = await createClient();
  await supabase
    .from("project_briefs")
    .update({ status: "draft", confirmed_at: null, approved_at: null })
    .eq("project_id", project.id);
  redirect("/brief#brief-editor");
}

/* ── Supervisor decision on the brief ──────────────────────────────────── */
const decisionSchema = z
  .object({
    decision: z.enum(["approved", "approved_with_changes", "changes_requested"], { error: "Choose what your supervisor decided." }),
    comments: z.string().trim().max(4000, "Keep the comments under 4,000 characters.").default(""),
  })
  .refine((d) => d.decision === "approved" || d.comments.length >= 3, {
    path: ["comments"],
    message: "Write down what your supervisor said, so you can act on it.",
  });

export async function recordBriefDecisionAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireOnboarded();
  const values = { decision: String(formData.get("decision") ?? ""), comments: String(formData.get("comments") ?? "") };
  const parsed = decisionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), message: "Please complete the highlighted fields.", values };
  }

  const project = await approvedProject(user.id);
  if (!project?.title) return NO_TOPIC;
  const brief = await getBrief(project.id);
  if (!brief || brief.status !== "ready") {
    return { status: "error", message: "Confirm your brief is ready before recording your supervisor's decision.", values };
  }

  const { decision, comments } = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from("supervisor_feedback").insert({
    project_id: project.id,
    owner_id: user.id,
    subject: "brief",
    topic_title: project.title,
    decision,
    comments: comments || null,
  });
  if (error) return { status: "error", message: "We couldn't save that. Please try again.", values };

  await supabase
    .from("project_briefs")
    .update(
      decision === "changes_requested"
        ? { status: "draft", confirmed_at: null }
        : { status: "approved", approved_at: now() },
    )
    .eq("project_id", project.id);

  redirect("/brief#next-step");
}
