-- Submission rounds, reviews and history. All append-only.

create type public.review_decision as enum ('approved', 'revisions');

create table public.submissions (
  id              uuid primary key default gen_random_uuid(),
  video_id        uuid not null references public.videos (id) on delete restrict,
  round           integer not null check (round > 0),
  link            text not null check (btrim(link) <> ''),
  notes           text not null default '',
  link_recognised boolean not null,
  submitted_by    uuid not null references public.profiles (user_id),
  submitted_at    timestamptz not null default now(),
  unique (video_id, round),
  unique (id, video_id)
);

create table public.reviews (
  id            uuid primary key default gen_random_uuid(),
  video_id      uuid not null,
  submission_id uuid not null unique,
  reviewer_id   uuid not null references public.profiles (user_id),
  decision      public.review_decision not null,
  feedback      text not null default '',
  created_at    timestamptz not null default now(),
  unique (id, video_id),
  foreign key (submission_id, video_id) references public.submissions (id, video_id)
);

create index reviews_video_idx on public.reviews (video_id);

-- Composite keys guarantee a rating's KPI belongs to the reviewed video.
create table public.review_ratings (
  review_id    uuid not null,
  video_id     uuid not null,
  video_kpi_id uuid not null,
  score        smallint not null check (score between 1 and 10),
  improve      boolean not null default false,
  primary key (review_id, video_kpi_id),
  foreign key (review_id, video_id) references public.reviews (id, video_id),
  foreign key (video_kpi_id, video_id) references public.video_kpis (id, video_id)
);

create table public.review_comments (
  id        uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews (id),
  timecode  text not null check (timecode ~ '^([0-9]{1,2}:)?[0-5]?[0-9]:[0-5][0-9]$'),
  body      text not null check (btrim(body) <> ''),
  position  integer not null
);

-- The only mutable review data: the editor ticks these off.
create table public.revision_items (
  id        uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews (id),
  title     text not null check (btrim(title) <> ''),
  done      boolean not null default false,
  position  integer not null
);

create table public.video_history (
  id       uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos (id) on delete restrict,
  actor_id uuid references public.profiles (user_id),
  kind     text not null check (kind in ('created', 'assignment', 'status', 'checklist', 'submission', 'review')),
  message  text not null,
  at       timestamptz not null default now()
);

create index video_history_video_idx on public.video_history (video_id, at);

create function public.forbid_change() returns trigger language plpgsql as $$
begin
  raise exception '% is append-only', tg_table_name;
end $$;

create trigger submissions_append_only before update or delete on public.submissions
  for each row execute function public.forbid_change();
create trigger reviews_append_only before update or delete on public.reviews
  for each row execute function public.forbid_change();
create trigger review_ratings_append_only before update or delete on public.review_ratings
  for each row execute function public.forbid_change();
create trigger review_comments_append_only before update or delete on public.review_comments
  for each row execute function public.forbid_change();
create trigger video_history_append_only before update or delete on public.video_history
  for each row execute function public.forbid_change();
