-- ─────────────────────────────────────────────────────────────────────────────
-- 0002 · Institutions and academic profiles
-- ─────────────────────────────────────────────────────────────────────────────

create type public.institution_ownership as enum ('federal', 'state', 'private');

create type public.project_stage as enum (
  'no_topic',        -- needs topic ideas
  'has_topic',       -- has a topic, not yet approved
  'topic_approved',  -- supervisor has approved the topic
  'in_progress'      -- already writing chapters
);

-- ── Institutions (reference list, read-only for users) ──────────────────────
create table public.institutions (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,
  short_name text,
  ownership  public.institution_ownership not null,
  state      text not null,
  created_at timestamptz not null default now()
);

comment on table public.institutions is 'Reference list of Nigerian universities. Managed by admins only.';

alter table public.institutions enable row level security;

create policy "Signed-in users can read institutions"
  on public.institutions for select
  to authenticated
  using (true);

revoke all on public.institutions from anon, authenticated;
grant select on public.institutions to authenticated;

-- ── Academic profile (one per user) ─────────────────────────────────────────
create table public.academic_profiles (
  user_id           uuid primary key references public.profiles (id) on delete cascade,
  institution_id    uuid references public.institutions (id) on delete set null,
  institution_other text check (institution_other is null or char_length(institution_other) between 2 and 160),
  faculty           text not null check (char_length(faculty) between 2 and 120),
  department        text not null check (char_length(department) between 2 and 120),
  programme         text not null check (char_length(programme) between 2 and 120),
  discipline_area   text not null check (discipline_area in (
                      'computing', 'engineering', 'sciences', 'health', 'agriculture', 'environmental',
                      'management', 'social_sciences', 'arts_humanities', 'education', 'law', 'other'
                    )),
  level             smallint not null check (level in (100, 200, 300, 400, 500, 600)),
  academic_session  text not null check (
                      case when academic_session ~ '^\d{4}/\d{4}$'
                        then split_part(academic_session, '/', 2)::int = split_part(academic_session, '/', 1)::int + 1
                        else false
                      end
                    ),
  project_stage     public.project_stage not null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  constraint academic_profiles_institution_present
    check (institution_id is not null or institution_other is not null)
);

comment on table public.academic_profiles is 'Academic context collected during onboarding. Drives guidance and future standards.';

create index academic_profiles_institution_id_idx on public.academic_profiles (institution_id);

create trigger academic_profiles_set_updated_at
  before update on public.academic_profiles
  for each row execute function public.set_updated_at();

alter table public.academic_profiles enable row level security;

create policy "Users can view their own academic profile"
  on public.academic_profiles for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own academic profile"
  on public.academic_profiles for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own academic profile"
  on public.academic_profiles for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.academic_profiles from anon, authenticated;
grant select, insert, update on public.academic_profiles to authenticated;
