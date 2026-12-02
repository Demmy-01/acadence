import { Suspense } from "react";
import type { Metadata } from "next";
import { BadgeCheck, LockOpen } from "lucide-react";
import { requireOnboarded } from "@/lib/auth/dal";
import { isAiConfigured } from "@/lib/ai/gemini";
import { isBriefEmpty } from "@/lib/brief";
import { getGuide } from "@/lib/guide";
import {
  AI_DAILY_LIMIT,
  DECISION_LABEL,
  aiRequestsToday,
  getActiveProject,
  getBrief,
  getLatestFeedback,
  isCheckCurrent,
  listSources,
} from "@/lib/projects";
import GuidePanel from "@/components/topic/GuidePanel";
import ActionButton from "@/components/topic/ActionButton";
import SupervisorDecisionForm from "@/components/topic/SupervisorDecisionForm";
import { DraftPanel, RecordTitleForm } from "@/components/brief/StartPanels";
import BriefWorkspace from "@/components/brief/BriefWorkspace";
import BriefView from "@/components/brief/BriefView";
import { editBriefAgainAction, recordBriefDecisionAction } from "./actions";

export const metadata: Metadata = { title: "Project brief — Acadence" };

// Drafting and checking with AI can take up to ~40 seconds.
export const maxDuration = 60;

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }).format(new Date(iso));

async function BriefContent() {
  const { user, profile, academic } = await requireOnboarded();
  const [guide, project] = await Promise.all([getGuide(user.id, academic), getActiveProject(user.id)]);
  const approvedTopic = project?.topic_status === "approved" && project.title ? project : null;

  const header = (
    <>
      <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#8A8578] print:hidden">
        Stage 03 <span className="mx-2 text-[#CFC8B8]">/</span> Project brief
      </p>
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end print:hidden">
        <h1 className="lg:col-span-7 text-[clamp(2.5rem,6.5vw,5rem)] font-extrabold tracking-tight leading-[0.98]">
          The plan every{" "}
          <span className="font-accent font-medium tracking-tight text-brand-600">chapter follows.</span>
        </h1>
        <p className="lg:col-span-5 text-sm sm:text-base text-[#555555] leading-relaxed">
          Background, problem, aim, objectives, research questions, scope and method — drafted with you, checked for
          consistency, and agreed with your supervisor.
        </p>
      </div>
    </>
  );

  // No approved topic yet: either record one (approved outside Acadence) or go back to the Topic stage.
  if (!approvedTopic) {
    return (
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16">
        {header}
        <div className="mt-10 sm:mt-14 space-y-6">
          <GuidePanel guide={guide} here="/brief" />
          {academic.project_stage === "topic_approved" && <RecordTitleForm />}
        </div>
      </div>
    );
  }

  const [brief, topicFeedback, briefFeedback, used, sources] = await Promise.all([
    getBrief(approvedTopic.id),
    getLatestFeedback(approvedTopic.id, "topic"),
    getLatestFeedback(approvedTopic.id, "brief"),
    aiRequestsToday(user.id),
    listSources(approvedTopic.id),
  ]);
  const style = approvedTopic.citation_style;
  const remaining = Math.max(0, AI_DAILY_LIMIT - used);
  const aiReady = isAiConfigured();
  const studentLine = [profile.full_name, academic.department, `${academic.level} level`, academic.institution?.short_name]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16 print:p-0 print:max-w-none">
      {header}

      <div className="mt-10 sm:mt-14 space-y-6">
        <GuidePanel guide={guide} here="/brief" />

        {/* The approved topic the brief is built on */}
        <section aria-label="Approved topic" className="rounded-[24px] border border-brand-200 bg-brand-50 px-6 py-5 print:hidden">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-brand-700">
            <BadgeCheck size={13} /> Approved topic{approvedTopic.approved_at ? ` · ${formatDate(approvedTopic.approved_at)}` : ""}
          </p>
          <p className="mt-1.5 text-lg font-extrabold tracking-tight text-brand-950 leading-snug">{approvedTopic.title}</p>
          {topicFeedback?.comments && (
            <p className="mt-2 text-sm text-brand-900/80 leading-relaxed">
              <span className="font-semibold">Supervisor ({DECISION_LABEL[topicFeedback.decision].toLowerCase()}):</span>{" "}
              {topicFeedback.comments}
            </p>
          )}
        </section>

        {!brief || isBriefEmpty(brief) ? (
          brief ? (
            // Started blank: go straight to writing, but keep the AI option visible.
            <>
              <DraftPanel title={approvedTopic.title!} remaining={remaining} aiReady={aiReady} />
              <BriefWorkspace
                discipline={academic.discipline_area}
                brief={brief}
                aiDraftedOn={null}
                check={null}
                checkCurrent={false}
                checkedOn={null}
                remaining={remaining}
                aiReady={aiReady}
                sources={sources}
                style={style}
                version={brief.edited_at}
              />
            </>
          ) : (
            <DraftPanel title={approvedTopic.title!} remaining={remaining} aiReady={aiReady} />
          )
        ) : brief.status === "draft" ? (
          <BriefWorkspace
            discipline={academic.discipline_area}
            brief={brief}
            aiDraftedOn={brief.ai_drafted_at ? formatDate(brief.ai_drafted_at) : null}
            check={brief.check_result}
            checkCurrent={isCheckCurrent(brief)}
            checkedOn={brief.checked_at ? formatDate(brief.checked_at) : null}
            remaining={remaining}
            aiReady={aiReady}
            sources={sources}
            style={style}
            version={brief.edited_at}
          />
        ) : (
          <>
            <BriefView
              discipline={academic.discipline_area}
              title={approvedTopic.title!}
              brief={brief}
              studentLine={studentLine}
              sources={sources}
              style={style}
            />

            {brief.status === "ready" && (
              <SupervisorDecisionForm
                action={recordBriefDecisionAction}
                decisions={["approved", "approved_with_changes", "changes_requested"]}
                subjectLabel="your brief"
                placeholder="e.g. Merge objectives 3 and 4, and use a sample of 150 rather than 300."
                nextAfter={{
                  approved: "Next, Acadence moves you to stage 04: writing your chapters.",
                  approved_with_changes: "Next, Acadence moves you to stage 04 and keeps these changes in view as you write.",
                  changes_requested: "Next, Acadence reopens your brief so you can make the changes, then check it again.",
                }}
              />
            )}

            {brief.status === "approved" && briefFeedback && (
              <p className="text-sm text-[#555555] print:hidden">
                {DECISION_LABEL[briefFeedback.decision]} by your supervisor on {formatDate(briefFeedback.created_at)}.
              </p>
            )}

            <form id="edit-again" action={editBriefAgainAction} className="scroll-mt-6 print:hidden">
              <ActionButton
                className="px-5 py-3 rounded-full border border-[#E2DED3] bg-white text-sm font-semibold text-[#333333] hover:border-[#171717]"
                confirm={
                  brief.status === "approved"
                    ? "Reopen your approved brief? You'll need your supervisor to approve it again."
                    : "Unlock the brief to edit it? You'll confirm it again afterwards."
                }
              >
                <LockOpen size={14} /> Edit the brief again
              </ActionButton>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function BriefSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 sm:pt-16 animate-pulse" aria-hidden="true">
      <div className="h-3 w-48 rounded bg-[#E9E4D8]" />
      <div className="mt-5 h-16 w-2/3 rounded-xl bg-[#E9E4D8]" />
      <div className="mt-14 h-[260px] rounded-[28px] bg-[#EFEBE1]" />
      <div className="mt-6 h-[420px] rounded-[28px] bg-[#E2DCCD]" />
    </div>
  );
}

export default function BriefPage() {
  return (
    <Suspense fallback={<BriefSkeleton />}>
      <BriefContent />
    </Suspense>
  );
}
