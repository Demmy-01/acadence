-- ─────────────────────────────────────────────────────────────────────────────
-- 0007 · Sources and citations
-- Every citation in a student's work points at a real, checkable source in their
-- project library. Metadata comes from scholarly registries (OpenAlex, Crossref),
-- never from the AI, and the student confirms each source before relying on it.
-- ─────────────────────────────────────────────────────────────────────────────

-- Referencing style for the whole project.
alter table public.projects
  add column citation_style text not null default 'apa' check (citation_style in ('apa', 'harvard', 'ieee'));

grant update (citation_style) on public.projects to authenticated;

create table public.sources (
  id                 uuid primary key default gen_random_uuid(),
  project_id         uuid not null references public.projects (id) on delete cascade,
  owner_id           uuid not null references public.profiles (id) on delete cascade,
  cite_key           text not null check (cite_key ~ '^[a-z0-9]{2,40}$'),   -- used in text as [@cite_key]

  -- Bibliographic metadata, as returned by the registry.
  title              text not null check (char_length(title) between 2 and 600),
  authors            jsonb not null default '[]'::jsonb,                    -- [{ "given": "...", "family": "..." }]
  year               smallint check (year is null or year between 1800 and 2100),
  container          text check (container is null or char_length(container) <= 400),  -- journal / book / proceedings
  publisher          text check (publisher is null or char_length(publisher) <= 300),
  volume             text check (volume is null or char_length(volume) <= 40),
  issue              text check (issue is null or char_length(issue) <= 40),
  pages              text check (pages is null or char_length(pages) <= 40),
  doi                text check (doi is null or doi ~ '^10\.\S+/\S+$'),
  url                text check (url is null or char_length(url) <= 1000),
  work_type          text,                                                  -- article, book, book-chapter, report, …
  abstract           text check (abstract is null or char_length(abstract) <= 6000),

  registry           text not null check (registry in ('openalex', 'crossref')),
  registry_id        text,
  added_by           text not null check (added_by in ('search', 'student')),
  checked_at         timestamptz,                                           -- student confirmed they read it and it supports their use
  created_at         timestamptz not null default now(),

  unique (project_id, cite_key)
);

comment on table public.sources is 'A project''s source library. Every [@cite_key] in the student''s writing must resolve to a row here.';

create unique index sources_project_doi_key on public.sources (project_id, lower(doi)) where doi is not null;
create index sources_owner_id_idx on public.sources (owner_id);

alter table public.sources enable row level security;

create policy "Users can view their own sources"
  on public.sources for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Users can add sources to their own projects"
  on public.sources for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.owner_id = (select auth.uid())
    )
  );

create policy "Users can update their own sources"
  on public.sources for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "Users can remove their own sources"
  on public.sources for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

revoke all on public.sources from anon, authenticated;
grant select, delete on public.sources to authenticated;
grant insert (
  project_id, owner_id, cite_key, title, authors, year, container, publisher, volume, issue, pages,
  doi, url, work_type, abstract, registry, registry_id, added_by
) on public.sources to authenticated;
grant update (checked_at) on public.sources to authenticated;

-- ── New AI feature: adding citations to existing text ───────────────────────
alter table public.ai_requests drop constraint ai_requests_feature_check;
alter table public.ai_requests
  add constraint ai_requests_feature_check
  check (feature in ('topic_suggestions', 'topic_review', 'brief_draft', 'brief_check', 'brief_cite'));
