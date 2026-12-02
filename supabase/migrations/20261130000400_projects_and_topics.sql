-- ─────────────────────────────────────────────────────────────────────────────
-- 0004 · Projects, topic ideas and AI usage
-- Stage 02 of the journey: find, test and agree a feasible topic.
-- ─────────────────────────────────────────────────────────────────────────────

create type public.topic_status as enum (
  'exploring',  -- still looking at ideas
  'chosen',     -- student has picked a topic, supervisor hasn't approved it yet
  'approved'    -- supervisor has approved the topic
);

-- ── Projects (one active project per student) ───────────────────────────────
create table public.projects (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null references public.profiles (id) on delete cascade,
  title         text check (title is null or char_length(title) between 5 and 300),
  topic_status  public.topic_status not null default 'exploring',
  chosen_idea_id uuid,                       -- FK added below, once topic_ideas exists
  approved_at   timestamptz,
  archived_at   timestamptz,                 -- null = the student's current project
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  constraint projects_title_when_chosen check (topic_status = 'exploring' or title is not null),
  constraint projects_approved_at_matches check ((topic_status = 'approved') = (approved_at is not null))
);

comment on table public.projects is 'A student''s final-year project. At most one is active (archived_at is null) per student.';

create unique index projects_one_active_per_owner on public.projects (owner_id) where archived_at is null;

create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

create policy "Users can view their own projects"
  on public.projects for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Users can create their own projects"
  on public.projects for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Users can update their own projects"
  on public.projects for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

revoke all on public.projects from anon, authenticated;
grant select on public.projects to authenticated;
grant insert (owner_id) on public.projects to authenticated;
grant update (title, topic_status, chosen_idea_id, approved_at, archived_at) on public.projects to authenticated;

-- ── Topic ideas (AI suggestions and the student's own topics) ───────────────
create table public.topic_ideas (
  id             uuid primary key default gen_random_uuid(),
  project_id     uuid not null references public.projects (id) on delete cascade,
  owner_id       uuid not null references public.profiles (id) on delete cascade,
  origin         text not null check (origin in ('ai', 'student')),
  title          text not null check (char_length(title) between 5 and 300),
  -- AI suggestion: aim, objectives, research questions, method, data, scope, feasibility.
  details        jsonb not null default '{}'::jsonb,
  -- Student topic: the AI's review of scope, feasibility and clarity.
  assessment     jsonb,
  interests      text check (interests is null or char_length(interests) <= 1000),
  shortlisted    boolean not null default false,
  model          text,                       -- which AI model produced it, for transparency
  created_at     timestamptz not null default now()
);

comment on table public.topic_ideas is 'Topic ideas for a project: AI suggestions (origin=ai) and topics the student wrote and had reviewed (origin=student).';

create index topic_ideas_project_id_created_at_idx on public.topic_ideas (project_id, created_at desc);
create index topic_ideas_owner_id_idx on public.topic_ideas (owner_id);

alter table public.projects
  add constraint projects_chosen_idea_id_fkey
  foreign key (chosen_idea_id) references public.topic_ideas (id) on delete set null;

create index projects_chosen_idea_id_idx on public.projects (chosen_idea_id);

alter table public.topic_ideas enable row level security;

create policy "Users can view their own topic ideas"
  on public.topic_ideas for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Users can add topic ideas to their own projects"
  on public.topic_ideas for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

create policy "Users can update their own topic ideas"
  on public.topic_ideas for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Users can delete their own topic ideas"
  on public.topic_ideas for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

revoke all on public.topic_ideas from anon, authenticated;
grant select, insert, delete on public.topic_ideas to authenticated;
grant update (shortlisted) on public.topic_ideas to authenticated;

-- ── AI usage log (per-student daily limits and transparency) ────────────────
-- The free Gemini quota is shared by every student, so each student gets a
-- fair daily allowance. Rows can't be edited or deleted by users, so the
-- count can't be reset from the browser.
create table public.ai_requests (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  feature       text not null check (feature in ('topic_suggestions', 'topic_review')),
  model         text,
  succeeded     boolean not null,
  input_tokens  integer,
  output_tokens integer,
  created_at    timestamptz not null default now()
);

comment on table public.ai_requests is 'One row per AI call a student makes. Used for fair-use daily limits.';

create index ai_requests_user_id_created_at_idx on public.ai_requests (user_id, created_at desc);

alter table public.ai_requests enable row level security;

create policy "Users can view their own AI requests"
  on public.ai_requests for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can log their own AI requests"
  on public.ai_requests for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

revoke all on public.ai_requests from anon, authenticated;
grant select on public.ai_requests to authenticated;
grant insert (user_id, feature, model, succeeded, input_tokens, output_tokens) on public.ai_requests to authenticated;
