-- Readar · Scanări și Favorite
-- Rulează o singură dată: Supabase → SQL Editor → New query → lipește tot → Run.
-- Fiecare cititor își vede și își modifică DOAR rândurile lui (Row Level Security).

-- Cărțile găsite (Acasă → „Găsite recent”)
create table if not exists public.scans (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  book_id    text not null,            -- ID-ul din Google Books
  title      text not null,
  authors    text[] not null default '{}',
  year       text,
  cover      text,                     -- link copertă (Google Books), poate lipsi
  passage    text,                     -- fragmentul citit / rândul scris
  source     text not null check (source in ('photo', 'text')),
  match      int,
  created_at timestamptz not null default now()
);
create index if not exists scans_user_created on public.scans (user_id, created_at desc);

-- Cărțile salvate (tabul Favorite)
create table if not exists public.favorites (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  book_id    text not null,
  title      text not null,
  authors    text[] not null default '{}',
  year       text,
  cover      text,
  passage    text,
  created_at timestamptz not null default now(),
  unique (user_id, book_id)
);

alter table public.scans enable row level security;
alter table public.favorites enable row level security;

drop policy if exists "scans: ale mele" on public.scans;
create policy "scans: ale mele" on public.scans
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "favorites: ale mele" on public.favorites;
create policy "favorites: ale mele" on public.favorites
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
