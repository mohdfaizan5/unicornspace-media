-- Video projects, assignment, and per-video copies of checklist and KPIs.

create type public.video_status as enum ('idea', 'scripting', 'editing', 'in_review', 'revisions', 'approved');

create table public.videos (
  id                uuid primary key default gen_random_uuid(),
  title             text not null check (btrim(title) <> ''),
  description       text not null default '',
  status            public.video_status not null default 'idea',
  primary_editor_id uuid not null references public.profiles (user_id),
  reference_links   text[] not null default '{}',
  sop_id            uuid references public.sops (id) on delete set null,
  sop_name          text not null default 'Custom checklist',
  estimate_minutes  integer not null check (estimate_minutes > 0),
  deadline          timestamptz not null,
  created_by        uuid not null references public.profiles (user_id),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  approved_at       timestamptz,
  check ((status = 'approved') = (approved_at is not null))
);

create index videos_status_idx on public.videos (status);
create index videos_primary_editor_idx on public.videos (primary_editor_id);
create index videos_approved_at_idx on public.videos (approved_at) where approved_at is not null;

-- Additional (non-primary) editors.
create table public.video_editors (
  video_id  uuid not null references public.videos (id) on delete cascade,
  editor_id uuid not null references public.profiles (user_id),
  primary key (video_id, editor_id)
);

create index video_editors_editor_idx on public.video_editors (editor_id);

create table public.video_checklist_items (
  id        uuid primary key default gen_random_uuid(),
  video_id  uuid not null references public.videos (id) on delete cascade,
  parent_id uuid,
  title     text not null check (btrim(title) <> ''),
  required  boolean not null default true,
  done      boolean not null default false,
  position  integer not null,
  unique (id, video_id),
  foreign key (parent_id, video_id) references public.video_checklist_items (id, video_id) on delete cascade
);

create index video_checklist_tree_idx on public.video_checklist_items (video_id, parent_id, position);

create table public.video_kpis (
  id             uuid primary key default gen_random_uuid(),
  video_id       uuid not null references public.videos (id) on delete cascade,
  library_kpi_id uuid references public.kpis (id) on delete set null,
  name           text not null,
  important      boolean not null default false, -- visual only, no weighting
  position       integer not null,
  unique (id, video_id)
);

create index video_kpis_video_idx on public.video_kpis (video_id);
