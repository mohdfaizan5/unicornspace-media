-- Global KPI and SOP libraries. Videos copy from these and never join back for content.

create table public.kpis (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (btrim(name) <> ''),
  archived_at timestamptz,
  created_at  timestamptz not null default now()
);

create unique index kpis_name_key on public.kpis (lower(name));

create table public.sops (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (btrim(title) <> ''),
  description text not null default '',
  created_by  uuid references public.profiles (user_id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Section -> task -> subtask, as an adjacency list.
create table public.sop_items (
  id        uuid primary key default gen_random_uuid(),
  sop_id    uuid not null references public.sops (id) on delete cascade,
  parent_id uuid,
  title     text not null check (btrim(title) <> ''),
  required  boolean not null default true,
  position  integer not null,
  unique (id, sop_id),
  foreign key (parent_id, sop_id) references public.sop_items (id, sop_id) on delete cascade
);

create index sop_items_tree_idx on public.sop_items (sop_id, parent_id, position);
