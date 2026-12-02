-- ─────────────────────────────────────────────────────────────────────────────
-- 0006 · Project briefs
-- Stage 03 of the journey: turn the approved topic into the plan every chapter
-- follows — background, problem, aim, objectives, questions, scope and method.
-- ─────────────────────────────────────────────────────────────────────────────

create type public.brief_status as enum (
  'draft',     -- the student is writing or revising it
  'ready',     -- the student confirmed it reflects their plan; awaiting the supervisor
  'approved'   -- the supervisor approved it
);

create or replace function public.is_text_array(value jsonb, max_items int)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(value) = 'array'
     and jsonb_array_length(value) <= max_items
     and not exists (
       select 1 from jsonb_array_elements(value) e
       where jsonb_typeof(e) <> 'string' or char_length(e #>> '{}') > 600
     );
$$;

create table public.project_briefs (
  project_id             uuid primary key references public.projects (id) on delete cascade,
  owner_id               uuid not null references public.profiles (id) on delete cascade,

  background             text not null default '' check (char_length(background) <= 6000),
  problem_statement      text not null default '' check (char_length(problem_statement) <= 4000),
  aim                    text not null default '' check (char_length(aim) <= 600),
  objectives             jsonb not null default '[]'::jsonb check (public.is_text_array(objectives, 8)),
  research_questions     jsonb not null default '[]'::jsonb check (public.is_text_array(research_questions, 8)),
  hypotheses             jsonb not null default '[]'::jsonb check (public.is_text_array(hypotheses, 8)),
  significance           text not null default '' check (char_length(significance) <= 3000),
  scope                  text not null default '' check (char_length(scope) <= 3000),
  method_design          text not null default '' check (char_length(method_design) <= 3000),
  method_population      text not null default '' check (char_length(method_population) <= 3000),
  method_data_collection text not null default '' check (char_length(method_data_collection) <= 3000),
  method_analysis        text not null default '' check (char_length(method_analysis) <= 3000),
  method_tools           text not null default '' check (char_length(method_tools) <= 2000),

  status                 public.brief_status not null default 'draft',
  edited_at              timestamptz not null default now(),  -- last change to the content itself
  ai_drafted_at          timestamptz,                         -- when Acadence wrote the first draft, if it did
  ai_model               text,
  check_result           jsonb,                               -- latest AI consistency check
  checked_at             timestamptz,
  confirmed_at           timestamptz,                         -- student confirmed it reflects their own plan
  approved_at            timestamptz,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),

  constraint project_briefs_confirmed_when_ready check (status = 'draft' or confirmed_at is not null),
  constraint project_briefs_approved_at_matches check ((status = 'approved') = (approved_at is not null))
);

comment on table public.project_briefs is 'The project brief (stage 03): one per project. Content is written or edited by the student.';

create index project_briefs_owner_id_idx on public.project_briefs (owner_id);

create trigger project_briefs_set_updated_at
  before update on public.project_briefs
  for each row execute function public.set_updated_at();

alter table public.project_briefs enable row level security;

create policy "Users can view their own briefs"
  on public.project_briefs for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Users can create briefs for their own projects"
  on public.project_briefs for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

create policy "Users can update their own briefs"
  on public.project_briefs for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

revoke all on public.project_briefs from anon, authenticated;
grant select on public.project_briefs to authenticated;
grant insert (
  project_id, owner_id,
  background, problem_statement, aim, objectives, research_questions, hypotheses, significance, scope,
  method_design, method_population, method_data_collection, method_analysis, method_tools,
  edited_at, ai_drafted_at, ai_model
) on public.project_briefs to authenticated;
grant update (
  background, problem_statement, aim, objectives, research_questions, hypotheses, significance, scope,
  method_design, method_population, method_data_collection, method_analysis, method_tools,
  status, edited_at, ai_drafted_at, ai_model, check_result, checked_at, confirmed_at, approved_at
) on public.project_briefs to authenticated;

-- ── Supervisor feedback now covers the brief as well as the topic ───────────
alter table public.supervisor_feedback
  add column subject text not null default 'topic' check (subject in ('topic', 'brief'));

create index supervisor_feedback_project_subject_created_idx
  on public.supervisor_feedback (project_id, subject, created_at desc);

grant insert (subject) on public.supervisor_feedback to authenticated;

-- ── New AI features ─────────────────────────────────────────────────────────
alter table public.ai_requests drop constraint ai_requests_feature_check;
alter table public.ai_requests
  add constraint ai_requests_feature_check
  check (feature in ('topic_suggestions', 'topic_review', 'brief_draft', 'brief_check'));
