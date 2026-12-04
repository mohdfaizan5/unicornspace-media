-- Studio profiles on top of Neon Auth (Managed Better Auth).
-- Requires Auth to be enabled on the branch first, so neon_auth."user" exists.

create type public.studio_role as enum ('admin', 'manager', 'editor');
create type public.account_status as enum ('pending', 'approved', 'rejected');

create table public.profiles (
  user_id    uuid primary key references neon_auth."user" (id) on delete restrict,
  name       text not null check (btrim(name) <> ''),
  email      text not null,
  title      text not null default 'Video Editor',
  role       public.studio_role not null default 'editor',
  status     public.account_status not null default 'pending',
  joined_at  timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index profiles_email_key on public.profiles (lower(email));
create index profiles_status_idx on public.profiles (status);
