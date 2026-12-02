-- ─────────────────────────────────────────────────────────────────────────────
-- 0005 · Supervisor feedback
-- What the student's supervisor decided about a topic, and what they said.
-- Kept as a history so later stages (brief, chapters) can build on it.
-- ─────────────────────────────────────────────────────────────────────────────

create type public.supervisor_decision as enum (
  'approved',               -- approved as it is
  'approved_with_changes',  -- approved, with changes to make
  'changes_requested',      -- revise and bring it back
  'rejected'                -- find a different topic
);

create table public.supervisor_feedback (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.projects (id) on delete cascade,
  owner_id    uuid not null references public.profiles (id) on delete cascade,
  topic_title text not null check (char_length(topic_title) between 5 and 300),
  decision    public.supervisor_decision not null,
  comments    text check (comments is null or char_length(comments) <= 4000),
  created_at  timestamptz not null default now()
);

comment on table public.supervisor_feedback is 'Each supervisor decision on a project topic, with their comments, as recorded by the student.';

create index supervisor_feedback_project_id_created_at_idx on public.supervisor_feedback (project_id, created_at desc);
create index supervisor_feedback_owner_id_idx on public.supervisor_feedback (owner_id);

alter table public.supervisor_feedback enable row level security;

create policy "Users can view their own supervisor feedback"
  on public.supervisor_feedback for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Users can record supervisor feedback on their own projects"
  on public.supervisor_feedback for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

revoke all on public.supervisor_feedback from anon, authenticated;
grant select on public.supervisor_feedback to authenticated;
grant insert (project_id, owner_id, topic_title, decision, comments) on public.supervisor_feedback to authenticated;
