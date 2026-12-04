-- Style library: guides, reference boards, and the copies attached to videos.
-- Image bytes live in a private Neon Object Storage bucket; only keys are stored here.

create type public.style_format as enum ('long_form', 'short_form', 'ad');
create type public.reference_kind as enum ('image', 'video');
create type public.reference_status as enum ('approved', 'suggested');

create table public.styles (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (btrim(name) <> ''),
  format     public.style_format not null,
  summary    text not null check (btrim(summary) <> ''),
  guide      jsonb not null default '{"type":"doc","content":[]}', -- Tiptap JSON
  do_list    text[] not null default '{}',
  avoid_list text[] not null default '{}',
  tags       text[] not null default '{}', -- free tags, anyone with edit rights creates them
  sop_id     uuid references public.sops (id) on delete set null,
  created_by uuid not null references public.profiles (user_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index styles_tags_idx on public.styles using gin (tags);

create table public.style_references (
  id           uuid primary key default gen_random_uuid(),
  style_id     uuid not null references public.styles (id) on delete cascade,
  kind         public.reference_kind not null,
  title        text not null check (btrim(title) <> ''),
  caption      text not null check (btrim(caption) <> ''),
  tags         text[] not null default '{}',
  object_key   text unique,
  content_type text,
  byte_size    integer check (byte_size > 0 and byte_size <= 10485760), -- 10 MB
  video_url    text check (video_url ~* '^https?://'),
  status       public.reference_status not null default 'suggested',
  added_by     uuid not null references public.profiles (user_id),
  approved_by  uuid references public.profiles (user_id),
  created_at   timestamptz not null default now(),
  check (
    (kind = 'image' and object_key is not null and content_type like 'image/%' and byte_size is not null and video_url is null)
    or (kind = 'video' and video_url is not null and object_key is null)
  )
);

create index style_references_style_idx on public.style_references (style_id, status, created_at);
create index style_references_tags_idx on public.style_references using gin (tags);

-- A video keeps its own copy, so library edits never change an existing brief.
-- Before deleting a storage object, check that no snapshot still contains its key.
create table public.video_styles (
  id          uuid primary key default gen_random_uuid(),
  video_id    uuid not null references public.videos (id) on delete cascade,
  style_id    uuid references public.styles (id) on delete set null,
  snapshot    jsonb not null,
  partial     boolean not null default false,
  attached_by uuid not null references public.profiles (user_id),
  attached_at timestamptz not null default now(),
  unique (video_id, style_id)
);

create index video_styles_video_idx on public.video_styles (video_id);

-- Studying is not mandatory; we only record the first time an assigned editor opened it.
create table public.video_style_opens (
  video_style_id uuid not null references public.video_styles (id) on delete cascade,
  editor_id      uuid not null references public.profiles (user_id),
  opened_at      timestamptz not null default now(),
  primary key (video_style_id, editor_id)
);

alter table public.video_history drop constraint video_history_kind_check;
alter table public.video_history add constraint video_history_kind_check
  check (kind in ('created', 'assignment', 'status', 'checklist', 'submission', 'review', 'style'));
