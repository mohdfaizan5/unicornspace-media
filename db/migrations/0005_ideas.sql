create type public.idea_status as enum ('backlog', 'discussing', 'approved', 'rejected', 'converted');

create table public.ideas (
  id              uuid primary key default gen_random_uuid(),
  title           text not null check (btrim(title) <> ''),
  description     text not null default '',
  reference_links text[] not null default '{}',
  status          public.idea_status not null default 'backlog',
  created_by      uuid not null references public.profiles (user_id),
  created_at      timestamptz not null default now(),
  video_id        uuid unique references public.videos (id),
  check ((status = 'converted') = (video_id is not null))
);

create table public.idea_comments (
  id         uuid primary key default gen_random_uuid(),
  idea_id    uuid not null references public.ideas (id) on delete cascade,
  author_id  uuid not null references public.profiles (user_id),
  body       text not null check (btrim(body) <> ''),
  created_at timestamptz not null default now()
);

create index idea_comments_idea_idx on public.idea_comments (idea_id, created_at);
