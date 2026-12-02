import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { TopicAssessment, TopicSuggestion } from "@/lib/ai/topics";
import { EMPTY_BRIEF, TEXT_SECTIONS, type BriefCheck, type BriefContent } from "@/lib/brief";
import type { Author, CitationStyle, Source } from "@/lib/citations";

/** Data access for projects and topic ideas. RLS limits every query to the signed-in student. */

export type Project = {
  id: string;
  title: string | null;
  topic_status: "exploring" | "chosen" | "approved";
  chosen_idea_id: string | null;
  approved_at: string | null;
  citation_style: CitationStyle;
  created_at: string;
};

export type TopicIdea = {
  id: string;
  origin: "ai" | "student";
  title: string;
  details: Partial<TopicSuggestion>;
  assessment: TopicAssessment | null;
  interests: string | null;
  shortlisted: boolean;
  model: string | null;
  created_at: string;
};

const PROJECT_COLUMNS = "id, title, topic_status, chosen_idea_id, approved_at, citation_style, created_at";

/** The student's current (non-archived) project, or null if they haven't started one. */
export const getActiveProject = cache(async (userId: string): Promise<Project | null> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("owner_id", userId)
    .is("archived_at", null)
    .maybeSingle();
  return data;
});

/** Returns the current project, creating it on first use. */
export async function ensureActiveProject(userId: string): Promise<Project> {
  const existing = await getActiveProject(userId);
  if (existing) return existing;

  const supabase = await createClient();
  const { data, error } = await supabase.from("projects").insert({ owner_id: userId }).select(PROJECT_COLUMNS).single();
  if (data) return data;

  // Unique violation: another request created it a moment ago — read it back.
  if (error?.code === "23505") {
    const { data: again } = await supabase
      .from("projects")
      .select(PROJECT_COLUMNS)
      .eq("owner_id", userId)
      .is("archived_at", null)
      .single();
    if (again) return again;
  }
  throw new Error(`Could not create project: ${error?.message ?? "unknown error"}`);
}

export async function listTopicIdeas(projectId: string): Promise<TopicIdea[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("topic_ideas")
    .select("id, origin, title, details, assessment, interests, shortlisted, model, created_at")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(60);
  return (data ?? []) as unknown as TopicIdea[];
}

/* ── Supervisor feedback ───────────────────────────────────────────────── */

export type SupervisorDecision = "approved" | "approved_with_changes" | "changes_requested" | "rejected";

export type SupervisorFeedback = {
  id: string;
  topic_title: string;
  decision: SupervisorDecision;
  comments: string | null;
  created_at: string;
};

export const DECISION_LABEL: Record<SupervisorDecision, string> = {
  approved: "Approved",
  approved_with_changes: "Approved with changes",
  changes_requested: "Asked for changes",
  rejected: "Not approved",
};

/** The most recent supervisor decision on the project's topic or brief, if any. */
export const getLatestFeedback = cache(
  async (projectId: string, subject: "topic" | "brief" = "topic"): Promise<SupervisorFeedback | null> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("supervisor_feedback")
    .select("id, topic_title, decision, comments, created_at")
    .eq("project_id", projectId)
    .eq("subject", subject)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
  },
);

/* ── Project brief ─────────────────────────────────────────────────────── */

export type Brief = BriefContent & {
  status: "draft" | "ready" | "approved";
  edited_at: string;
  ai_drafted_at: string | null;
  check_result: BriefCheck | null;
  checked_at: string | null;
  confirmed_at: string | null;
  approved_at: string | null;
};

const asList = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

export const getBrief = cache(async (projectId: string): Promise<Brief | null> => {
  const supabase = await createClient();
  const { data } = await supabase.from("project_briefs").select("*").eq("project_id", projectId).maybeSingle();
  if (!data) return null;
  return {
    ...EMPTY_BRIEF,
    ...Object.fromEntries(TEXT_SECTIONS.map((k) => [k, data[k] ?? ""])),
    objectives: asList(data.objectives),
    research_questions: asList(data.research_questions),
    hypotheses: asList(data.hypotheses),
    status: data.status,
    edited_at: data.edited_at,
    ai_drafted_at: data.ai_drafted_at,
    check_result: (data.check_result as BriefCheck | null) ?? null,
    checked_at: data.checked_at,
    confirmed_at: data.confirmed_at,
    approved_at: data.approved_at,
  };
});

/* ── Source library ────────────────────────────────────────────────────── */

export const listSources = cache(async (projectId: string): Promise<Source[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("sources")
    .select("id, cite_key, title, authors, year, container, publisher, volume, issue, pages, doi, url, work_type, abstract, registry, added_by, checked_at")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });
  return (data ?? []).map((s) => ({ ...s, authors: (Array.isArray(s.authors) ? s.authors : []) as Author[] }));
});

/** True when the latest AI check was run on the brief as it is now. */
export function isCheckCurrent(brief: Brief) {
  return Boolean(brief.check_result && brief.checked_at && brief.checked_at >= brief.edited_at);
}

/* ── Fair-use limit on AI calls ────────────────────────────────────────── */

/** Successful AI calls a student may make per day (Lagos time). */
export const AI_DAILY_LIMIT = Math.max(1, Number(process.env.AI_DAILY_LIMIT_PER_STUDENT) || 15);

/** Start of today in Africa/Lagos (UTC+1, no daylight saving), as an ISO string. */
function startOfLagosDay(now = new Date()) {
  const lagos = new Date(now.getTime() + 60 * 60 * 1000);
  const midnightUtc = Date.UTC(lagos.getUTCFullYear(), lagos.getUTCMonth(), lagos.getUTCDate());
  return new Date(midnightUtc - 60 * 60 * 1000).toISOString();
}

export async function aiRequestsToday(userId: string): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("ai_requests")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("succeeded", true)
    .gte("created_at", startOfLagosDay());
  return count ?? 0;
}
