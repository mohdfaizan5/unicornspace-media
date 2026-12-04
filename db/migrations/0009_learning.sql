-- Notes, lesson plans and the links between them.

create type public.doc_kind as enum ('note', 'lesson');

create table public.docs (
  id         uuid primary key default gen_random_uuid(),
  kind       public.doc_kind not null,
  title      text not null check (btrim(title) <> ''),
  summary    text not null default '',
  content    jsonb not null default '{"type":"doc","content":[]}', -- Tiptap JSON
  tags       text[] not null default '{}',
  created_by uuid not null references public.profiles (user_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index docs_tags_idx on public.docs using gin (tags);

create table public.doc_steps (
  id              uuid primary key default gen_random_uuid(),
  doc_id          uuid not null references public.docs (id) on delete cascade,
  position        integer not null,
  title           text not null check (btrim(title) <> ''),
  target_doc_id   uuid references public.docs (id) on delete set null,
  target_style_id uuid references public.styles (id) on delete set null,
  check (target_doc_id is null or target_style_id is null),
  unique (doc_id, position)
);

-- "@" mentions, rewritten from the JSON on every save. Powers "Linked from".
create table public.doc_links (
  id              uuid primary key default gen_random_uuid(),
  source_doc_id   uuid references public.docs (id) on delete cascade,
  source_style_id uuid references public.styles (id) on delete cascade,
  target_doc_id   uuid references public.docs (id) on delete cascade,
  target_style_id uuid references public.styles (id) on delete cascade,
  check (num_nonnulls(source_doc_id, source_style_id) = 1),
  check (num_nonnulls(target_doc_id, target_style_id) = 1)
);

create index doc_links_target_doc_idx on public.doc_links (target_doc_id) where target_doc_id is not null;
create index doc_links_target_style_idx on public.doc_links (target_style_id) where target_style_id is not null;

create view public.all_tags as
  select distinct unnest(tags) as tag from public.styles
  union select distinct unnest(tags) from public.style_references where status = 'approved'
  union select distinct unnest(tags) from public.docs;
