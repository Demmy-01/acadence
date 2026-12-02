import { Bookmark, BookmarkCheck, Check, Trash2 } from "lucide-react";
import { chooseTopicAction, deleteIdeaAction, toggleShortlistAction } from "@/app/(app)/topic/actions";
import type { TopicIdea } from "@/lib/projects";
import ActionButton from "./ActionButton";

const FEASIBILITY = {
  high: { label: "High feasibility", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  medium: { label: "Medium feasibility", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  low: { label: "Low feasibility", cls: "bg-[#FFF4EE] text-[#8A3412] border-[#F2C9B3]" },
} as const;

const VERDICT = {
  ready: { label: "Ready to propose", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  refine: { label: "Refine before proposing", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  rethink: { label: "Rethink this topic", cls: "bg-[#FFF4EE] text-[#8A3412] border-[#F2C9B3]" },
} as const;

const pill = "inline-flex items-center px-2.5 py-1 rounded-full border text-[11px] font-semibold";
const ghostBtn =
  "px-3.5 py-2 rounded-full border border-[#E2DED3] bg-white text-xs font-semibold text-[#333333] hover:border-[#171717]";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[9rem_1fr] gap-1 sm:gap-4 py-3 border-t border-[#EDE6D6]">
      <dt className="text-[10px] font-mono uppercase tracking-wider text-[#8A8578] pt-0.5">{label}</dt>
      <dd className="text-sm text-[#333333] leading-relaxed">{children}</dd>
    </div>
  );
}

function List({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return (
    <ol className="list-decimal pl-5 space-y-1">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ol>
  );
}

export default function IdeaCard({ idea, canChoose, isChosen }: { idea: TopicIdea; canChoose: boolean; isChosen: boolean }) {
  const d = idea.details;
  const a = idea.assessment;
  const feasibility = d.feasibility ? FEASIBILITY[d.feasibility] : null;
  const verdict = a?.verdict ? VERDICT[a.verdict] : null;

  return (
    <article
      className={`rounded-[24px] border bg-[#FFFDF7] p-5 sm:p-7 ${
        isChosen ? "border-brand-500 ring-2 ring-brand-500/20" : "border-[#E0D9C8]"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-brand-700">
          {idea.origin === "ai" ? "Suggested" : "Your topic · reviewed"}
        </span>
        {feasibility && <span className={`${pill} ${feasibility.cls}`}>{feasibility.label}</span>}
        {verdict && <span className={`${pill} ${verdict.cls}`}>{verdict.label}</span>}
        {isChosen && (
          <span className={`${pill} bg-[#171717] text-white border-[#171717]`}>
            <Check size={12} className="mr-1" /> Your topic
          </span>
        )}
      </div>

      <h3 className="mt-3 text-lg sm:text-xl font-extrabold tracking-tight leading-snug">{idea.title}</h3>
      {(d.summary || a?.summary) && <p className="mt-2 text-sm text-[#555555] leading-relaxed">{d.summary ?? a?.summary}</p>}

      <details className="group mt-4">
        <summary className="cursor-pointer list-none text-xs font-semibold text-brand-800 hover:text-brand-950 select-none">
          <span className="group-open:hidden">Show full details</span>
          <span className="hidden group-open:inline">Hide details</span>
        </summary>
        <dl className="mt-3">
          {idea.origin === "ai" ? (
            <>
              {d.aim && <Row label="Aim">{d.aim}</Row>}
              {d.objectives && <Row label="Objectives"><List items={d.objectives} /></Row>}
              {d.research_questions && <Row label="Research questions"><List items={d.research_questions} /></Row>}
              {d.methodology && <Row label="Method">{d.methodology}</Row>}
              {d.data_and_tools && <Row label="Data & tools">{d.data_and_tools}</Row>}
              {d.scope && <Row label="Scope">{d.scope}</Row>}
              {d.feasibility_reason && <Row label="Feasibility">{d.feasibility_reason}</Row>}
              {idea.interests && <Row label="Based on">&ldquo;{idea.interests}&rdquo;</Row>}
            </>
          ) : a ? (
            <>
              <Row label="Scope">{a.scope}</Row>
              <Row label="Feasibility">{a.feasibility}</Row>
              <Row label="Clarity">{a.clarity}</Row>
              <Row label="Data & method">{a.data_and_method}</Row>
              <Row label="Ask your supervisor"><List items={a.questions_for_supervisor} /></Row>
            </>
          ) : null}
        </dl>
      </details>

      {a?.improved_titles?.length ? (
        <div className="mt-5">
          <p className="text-[10px] font-mono uppercase tracking-wider text-[#8A8578]">Better wordings of your idea</p>
          <ul className="mt-2 space-y-2">
            {a.improved_titles.map((t) => (
              <li key={t} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 rounded-xl bg-white border border-[#EDE6D6] px-4 py-3">
                <span className="flex-1 text-sm font-semibold text-[#2A2A2A]">{t}</span>
                {canChoose && (
                  <form action={chooseTopicAction}>
                    <input type="hidden" name="id" value={idea.id} />
                    <input type="hidden" name="title" value={t} />
                    <ActionButton className={ghostBtn}>Use this title</ActionButton>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {canChoose && !isChosen && (
          <form action={chooseTopicAction}>
            <input type="hidden" name="id" value={idea.id} />
            <input type="hidden" name="title" value={idea.title} />
            <ActionButton className="px-4 py-2 rounded-full bg-[#171717] text-white text-xs font-semibold hover:bg-brand-950">
              <Check size={13} className="text-brand-300" /> Choose this topic
            </ActionButton>
          </form>
        )}
        <form action={toggleShortlistAction}>
          <input type="hidden" name="id" value={idea.id} />
          <ActionButton className={ghostBtn} ariaLabel={idea.shortlisted ? "Remove from shortlist" : "Add to shortlist"}>
            {idea.shortlisted ? <BookmarkCheck size={13} className="text-brand-700" /> : <Bookmark size={13} />}
            {idea.shortlisted ? "Shortlisted" : "Shortlist"}
          </ActionButton>
        </form>
        {!isChosen && (
          <form action={deleteIdeaAction} className="ml-auto">
            <input type="hidden" name="id" value={idea.id} />
            <ActionButton
              className="p-2 rounded-full text-[#8A8578] hover:text-[#8A3412] hover:bg-[#FFF4EE]"
              ariaLabel="Remove this idea"
              confirm="Remove this topic idea?"
            >
              <Trash2 size={15} />
            </ActionButton>
          </form>
        )}
      </div>
    </article>
  );
}
