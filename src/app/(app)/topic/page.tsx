import { Suspense } from "react";
import type { Metadata } from "next";
import { BadgeCheck, RotateCcw, ShieldCheck } from "lucide-react";
import { requireOnboarded } from "@/lib/auth/dal";
import { isAiConfigured } from "@/lib/ai/gemini";
import {
  AI_DAILY_LIMIT,
  DECISION_LABEL,
  aiRequestsToday,
  getActiveProject,
  getLatestFeedback,
  listTopicIdeas,
  type Project,
  type SupervisorFeedback,
} from "@/lib/projects";
import TopicTools from "@/components/topic/TopicTools";
import IdeaCard from "@/components/topic/IdeaCard";
import ActionButton from "@/components/topic/ActionButton";
import GuidePanel from "@/components/topic/GuidePanel";
import { topicGuide } from "@/lib/guide";
import SupervisorDecisionForm from "@/components/topic/SupervisorDecisionForm";
import { recordDecisionAction, reopenTopicAction } from "./actions";

export const metadata: Metadata = { title: "Topic — Acadence" };

// AI calls made by this page's Server Actions can take up to ~30 seconds.
export const maxDuration = 60;

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }).format(new Date(iso));

function ChosenTopic({ project, feedback }: { project: Project; feedback: SupervisorFeedback | null }) {
  if (project.topic_status === "exploring" || !project.title) return null;
  const approved = project.topic_status === "approved";
  // Comments that still apply to this exact title.
  const currentFeedback = feedback && feedback.topic_title === project.title ? feedback : null;

  return (
    <section
      id="chosen-topic"
      aria-labelledby="chosen-topic-title"
      className="scroll-mt-6 rounded-[28px] border border-brand-200 bg-brand-50 p-6 sm:p-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-start gap-6">
        <div className="flex-1 min-w-0">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-brand-700">
            {approved ? <BadgeCheck size={14} /> : <ShieldCheck size={14} />}
            {approved
              ? `${currentFeedback ? DECISION_LABEL[currentFeedback.decision] : "Approved"}${project.approved_at ? ` · ${formatDate(project.approved_at)}` : ""}`
              : currentFeedback?.decision === "changes_requested"
                ? "Chosen · your supervisor asked for changes"
                : "Chosen · awaiting your supervisor"}
          </p>
          <h2 id="chosen-topic-title" className="mt-2 text-xl sm:text-2xl font-extrabold tracking-tight leading-snug text-brand-950">
            {project.title}
          </h2>
          {currentFeedback?.comments && (
            <figure className="mt-4 rounded-2xl bg-white/70 border border-brand-200 px-4 py-3">
              <figcaption className="text-[10px] font-mono font-bold uppercase tracking-wider text-brand-700">
                Supervisor&apos;s comments · {formatDate(currentFeedback.created_at)}
              </figcaption>
              <blockquote className="mt-1 text-sm text-brand-950 leading-relaxed whitespace-pre-line">{currentFeedback.comments}</blockquote>
            </figure>
          )}
        </div>
        <form action={reopenTopicAction} className="shrink-0">
          <ActionButton
            className="px-5 py-3 rounded-full border border-brand-300 bg-white text-sm font-semibold text-brand-900 hover:border-brand-600"
            confirm={
              approved
                ? "Reopen your approved topic? You'll need your supervisor to approve the new one."
                : "Go back to your ideas and pick a different topic?"
            }
          >
            <RotateCcw size={14} /> Change topic
          </ActionButton>
        </form>
      </div>

      {!approved && (
        <div className="mt-6">
          <SupervisorDecisionForm
            action={recordDecisionAction}
            decisions={["approved", "approved_with_changes", "changes_requested", "rejected"]}
            subjectLabel="your topic"
            placeholder="e.g. Narrow it to SMEs in Ikeja only, and use a questionnaire rather than interviews."
            nextAfter={{
              approved: "Next, Acadence moves you to stage 03: your project brief.",
              approved_with_changes: "Next, Acadence moves you to stage 03 and uses these changes when drafting your brief.",
              changes_requested: "Next, Acadence helps you revise the topic using these comments.",
              rejected: "Next, Acadence takes you back to your ideas to pick another topic.",
            }}
          />
        </div>
      )}
    </section>
  );
}

type Mode = "suggest" | "review";

async function TopicContent({ searchParams }: { searchParams: Promise<{ mode?: string | string[] }> }) {
  const { user, academic } = await requireOnboarded();
  const { mode: modeParam } = await searchParams;
  const project = await getActiveProject(user.id);
  const [ideas, used, feedback] = await Promise.all([
    project ? listTopicIdeas(project.id) : [],
    aiRequestsToday(user.id),
    project ? getLatestFeedback(project.id) : null,
  ]);

  const locked = project?.topic_status === "approved";
  const rank = (i: (typeof ideas)[number]) => (i.id === project?.chosen_idea_id ? 0 : i.shortlisted ? 1 : 2);
  const sorted = [...ideas].sort((x, y) => rank(x) - rank(y));
  const guide = topicGuide(academic, {
    project,
    ideas: ideas.length,
    shortlisted: ideas.filter((i) => i.shortlisted).length,
    feedback,
  });
  // Revising after "asked for changes": pre-fill the review with the topic and the supervisor's words.
  const reviewPrefill =
    project?.topic_status === "chosen" && project.title && feedback?.decision === "changes_requested" && feedback.topic_title === project.title
      ? {
          topic: project.title,
          // The review's context field accepts up to 1,000 characters.
          context: `My supervisor asked for these changes: ${feedback.comments ?? ""}`.trim().slice(0, 1000),
        }
      : undefined;
  const mode: Mode =
    modeParam === "review" || modeParam === "suggest" ? modeParam : academic.project_stage === "has_topic" ? "review" : "suggest";

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16">
      <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#8A8578]">
        Stage 02 <span className="mx-2 text-[#CFC8B8]">/</span> Topic
      </p>
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
        <h1 className="lg:col-span-7 text-[clamp(2.5rem,6.5vw,5rem)] font-extrabold tracking-tight leading-[0.98]">
          A topic you can{" "}
          <span className="font-accent font-medium tracking-tight text-brand-600">actually finish.</span>
        </h1>
        <p className="lg:col-span-5 text-sm sm:text-base text-[#555555] leading-relaxed">
          Ideas suited to {academic.department} at {academic.level} level, each with an aim, method and honest feasibility
          check. You choose — your supervisor approves.
        </p>
      </div>

      <div className="mt-10 sm:mt-14 space-y-6">
        <GuidePanel guide={guide} here="/topic" />
        {project && <ChosenTopic project={project} feedback={feedback} />}
        <TopicTools
          key={mode}
          defaultMode={mode}
          remaining={Math.max(0, AI_DAILY_LIMIT - used)}
          limit={AI_DAILY_LIMIT}
          aiReady={isAiConfigured()}
          locked={locked}
          reviewPrefill={reviewPrefill}
        />
      </div>

      <section id="ideas" aria-labelledby="ideas-title" className="mt-14 sm:mt-20 scroll-mt-6">
        <div className="flex items-end justify-between gap-4 border-b-2 border-[#171717] pb-4">
          <h2 id="ideas-title" className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-none">
            Ideas
          </h2>
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#8A8578] text-right">
            {ideas.length} saved · {ideas.filter((i) => i.shortlisted).length} shortlisted
          </p>
        </div>

        {sorted.length === 0 ? (
          <p className="py-12 text-sm text-[#6B6B6B] max-w-xl leading-relaxed">
            Nothing here yet. Ask for suggestions or test a topic you already have — every idea and review is saved here so you
            can compare them and take the best to your supervisor.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            {sorted.map((idea) => (
              <IdeaCard key={idea.id} idea={idea} canChoose={!locked} isChosen={idea.id === project?.chosen_idea_id} />
            ))}
          </div>
        )}

        <p className="mt-10 text-xs text-[#8A8578] leading-relaxed max-w-2xl">
          Suggestions are a starting point, not sources. Acadence never invents references — check any claim against real
          literature before you rely on it. AI responses come from Google Gemini.
        </p>
      </section>
    </div>
  );
}

function TopicSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16 animate-pulse" aria-hidden="true">
      <div className="h-3 w-40 rounded bg-[#E9E4D8]" />
      <div className="mt-5 h-16 w-2/3 rounded-xl bg-[#E9E4D8]" />
      <div className="mt-14 h-[360px] rounded-[32px] bg-[#E2DCCD]" />
    </div>
  );
}

export default function TopicPage({ searchParams }: PageProps<"/topic">) {
  return (
    <Suspense fallback={<TopicSkeleton />}>
      <TopicContent searchParams={searchParams} />
    </Suspense>
  );
}
