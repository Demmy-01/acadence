"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireOnboarded } from "@/lib/auth/dal";
import { fieldErrorsOf, type FormState } from "@/lib/auth/schemas";
import { createClient } from "@/lib/supabase/server";
import { runAi } from "@/lib/ai/run";
import { assessTopic, suggestTopics } from "@/lib/ai/topics";
import { ensureActiveProject, getActiveProject } from "@/lib/projects";
import type { Json } from "@/lib/supabase/database.types";

const suggestSchema = z.object({
  interests: z.string().trim().max(1000, "Keep this under 1,000 characters.").default(""),
});

const reviewSchema = z.object({
  topic: z.string().trim().min(10, "Write your topic in a full sentence or title.").max(300, "Keep the topic under 300 characters."),
  context: z.string().trim().max(1000, "Keep this under 1,000 characters.").default(""),
});

const idSchema = z.object({ id: z.uuid() });

const WHILE_WAITING = {
  text: "Meanwhile, compare and shortlist the ideas you already have.",
  next: { label: "Go to your ideas", href: "#ideas" },
};

/* ── Suggest topics ────────────────────────────────────────────────────── */
export async function suggestTopicsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, academic } = await requireOnboarded();
  const parsed = suggestSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsOf(parsed.error) };
  const { interests } = parsed.data;

  const project = await ensureActiveProject(user.id);
  const supabase = await createClient();

  // Don't repeat topics the student has already been shown.
  const { data: seen } = await supabase
    .from("topic_ideas")
    .select("title")
    .eq("project_id", project.id)
    .eq("origin", "ai")
    .order("created_at", { ascending: false })
    .limit(20);

  const outcome = await runAi(
    user.id,
    "topic_suggestions",
    () => suggestTopics(academic, interests, (seen ?? []).map((s) => s.title)),
    WHILE_WAITING,
  );
  if ("error" in outcome) return { ...outcome.error, values: { interests } };

  const { data, model } = outcome.result;
  const { error } = await supabase.from("topic_ideas").insert(
    data.suggestions.map(({ title, ...details }) => ({
      project_id: project.id,
      owner_id: user.id,
      origin: "ai" as const,
      title: title.slice(0, 300),
      details: details as Json,
      interests: interests || null,
      model,
    })),
  );
  if (error) return { status: "error", message: "We got your topics but couldn't save them. Please try again.", values: { interests } };

  refresh();
  return {
    status: "success",
    message: `${data.suggestions.length} new topic ideas are ready. Open “Show full details” on each, then shortlist the ones you'd enjoy and could get data for.`,
    next: { label: "Read and shortlist them", href: "#ideas" },
  };
}

/* ── Review the student's own topic ────────────────────────────────────── */
export async function reviewTopicAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, academic } = await requireOnboarded();
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  const values = { topic: String(formData.get("topic") ?? ""), context: String(formData.get("context") ?? "") };
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), values };
  const { topic, context } = parsed.data;

  const project = await ensureActiveProject(user.id);
  const outcome = await runAi(user.id, "topic_review", () => assessTopic(academic, topic, context), WHILE_WAITING);
  if ("error" in outcome) return { ...outcome.error, values };

  const supabase = await createClient();
  const { error } = await supabase.from("topic_ideas").insert({
    project_id: project.id,
    owner_id: user.id,
    origin: "student",
    title: topic,
    details: context ? { context } : {},
    assessment: outcome.result.data as Json,
    model: outcome.result.model,
  });
  if (error) return { status: "error", message: "We reviewed your topic but couldn't save the review. Please try again.", values };

  refresh();
  const verdict = outcome.result.data.verdict;
  const message = {
    ready: "Your topic looks ready to propose. Read the review, then choose it — or one of the better wordings — and take it to your supervisor.",
    refine: "Good idea, but it needs refining. Read the review, then choose one of the better wordings — or edit your topic and test it again.",
    rethink: "This topic has serious problems. Read why in the review, then try a reworked version — or switch to “Suggest topics” for fresh ideas.",
  }[verdict];
  return { status: "success", message, next: { label: "Read your review", href: "#ideas" } };
}

/* ── Shortlist / remove ────────────────────────────────────────────────── */
export async function toggleShortlistAction(formData: FormData) {
  const { user } = await requireOnboarded();
  const parsed = idSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  const supabase = await createClient();
  const { data: idea } = await supabase.from("topic_ideas").select("shortlisted").eq("id", parsed.data.id).eq("owner_id", user.id).maybeSingle();
  if (!idea) return;
  await supabase.from("topic_ideas").update({ shortlisted: !idea.shortlisted }).eq("id", parsed.data.id);
  refresh();
}

export async function deleteIdeaAction(formData: FormData) {
  const { user } = await requireOnboarded();
  const parsed = idSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  const supabase = await createClient();
  await supabase.from("topic_ideas").delete().eq("id", parsed.data.id).eq("owner_id", user.id);
  refresh();
}

/* ── Choose a topic, record approval, reopen ───────────────────────────── */
const chooseSchema = z.object({ id: z.uuid(), title: z.string().trim().default("") });

export async function chooseTopicAction(formData: FormData) {
  const { user, academic } = await requireOnboarded();
  const parsed = chooseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  const project = await getActiveProject(user.id);
  if (!project || project.topic_status === "approved") return;

  const supabase = await createClient();
  const { data: idea } = await supabase
    .from("topic_ideas")
    .select("id, title, assessment")
    .eq("id", parsed.data.id)
    .eq("project_id", project.id)
    .maybeSingle();
  if (!idea) return;

  // The student may pick the idea's title or one of the AI's improved wordings of it — nothing else.
  const improved = ((idea.assessment as { improved_titles?: unknown } | null)?.improved_titles ?? []) as unknown[];
  const allowed = [idea.title, ...improved.filter((t): t is string => typeof t === "string")];
  const title = allowed.includes(parsed.data.title) ? parsed.data.title : idea.title;

  await supabase
    .from("projects")
    .update({ title: title.slice(0, 300), topic_status: "chosen", chosen_idea_id: idea.id, approved_at: null })
    .eq("id", project.id);

  if (academic.project_stage === "no_topic") {
    await supabase.from("academic_profiles").update({ project_stage: "has_topic" }).eq("user_id", user.id);
  }
  redirect("/topic#next-step"); // show the student their next step: supervisor approval
}

const decisionSchema = z
  .object({
    decision: z.enum(["approved", "approved_with_changes", "changes_requested", "rejected"], {
      error: "Choose what your supervisor decided.",
    }),
    comments: z.string().trim().max(4000, "Keep the comments under 4,000 characters.").default(""),
  })
  .refine((d) => d.decision === "approved" || d.comments.length >= 3, {
    path: ["comments"],
    message: "Write down what your supervisor said, so you can act on it.",
  });

/** Records what the supervisor decided (and said), then moves the project on. */
export async function recordDecisionAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user } = await requireOnboarded();
  const values = { decision: String(formData.get("decision") ?? ""), comments: String(formData.get("comments") ?? "") };
  const parsed = decisionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsOf(parsed.error), message: "Please complete the highlighted fields.", values };
  }
  const { decision, comments } = parsed.data;

  const project = await getActiveProject(user.id);
  if (!project?.title || project.topic_status !== "chosen") {
    return { status: "error", message: "Choose a topic first, then record your supervisor's decision on it.", values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("supervisor_feedback").insert({
    project_id: project.id,
    owner_id: user.id,
    topic_title: project.title,
    decision,
    comments: comments || null,
  });
  if (error) return { status: "error", message: "We couldn't save that. Please try again.", values };

  if (decision === "approved" || decision === "approved_with_changes") {
    await supabase
      .from("projects")
      .update({ topic_status: "approved", approved_at: new Date().toISOString() })
      .eq("id", project.id);
    await supabase.from("academic_profiles").update({ project_stage: "topic_approved" }).eq("user_id", user.id);
  } else if (decision === "rejected") {
    await supabase
      .from("projects")
      .update({ topic_status: "exploring", chosen_idea_id: null, approved_at: null })
      .eq("id", project.id);
  }
  // changes_requested: the topic stays chosen; the guide walks the student through revising it.

  redirect("/topic#next-step");
}

export async function reopenTopicAction() {
  const { user } = await requireOnboarded();
  const project = await getActiveProject(user.id);
  if (!project || project.topic_status === "exploring") return;

  const supabase = await createClient();
  await supabase
    .from("projects")
    .update({ topic_status: "exploring", chosen_idea_id: null, approved_at: null })
    .eq("id", project.id);
  await supabase.from("academic_profiles").update({ project_stage: "has_topic" }).eq("user_id", user.id);
  redirect("/topic#next-step");
}
