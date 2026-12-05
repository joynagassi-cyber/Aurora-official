-- Conteneur .miracraft sur Supabase : la ligne est le point de commit,
-- l'objet de stockage est immuable et adressé par son empreinte.
-- Voir docs/miracraft/integration/supabase-projects.md.

create table if not exists public.miracraft_projects (
  id text primary key check (id ~ '^prj_[A-Za-z0-9-]{4,64}$'),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  updated_at text not null,
  revision integer not null default 1 check (revision > 0),
  object_path text not null,
  bytes integer not null check (bytes > 0),
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  manifest jsonb not null,
  created_at timestamptz not null default now()
);

comment on column public.miracraft_projects.updated_at is
  'Horodatage du manifeste, normalisé en UTC (ISO-8601). Sert de jeton de version pour le CAS.';
comment on column public.miracraft_projects.object_path is
  'Chemin de l''objet immuable : {project_id}/{sha256}.miracraft dans le bucket miracraft-projects.';

create index if not exists miracraft_projects_owner_updated_idx
  on public.miracraft_projects (owner, updated_at desc);

alter table public.miracraft_projects enable row level security;

drop policy if exists "owner reads projects" on public.miracraft_projects;
create policy "owner reads projects" on public.miracraft_projects
  for select using (owner = auth.uid());

drop policy if exists "owner inserts projects" on public.miracraft_projects;
create policy "owner inserts projects" on public.miracraft_projects
  for insert with check (owner = auth.uid());

drop policy if exists "owner updates projects" on public.miracraft_projects;
create policy "owner updates projects" on public.miracraft_projects
  for update using (owner = auth.uid()) with check (owner = auth.uid());

drop policy if exists "owner deletes projects" on public.miracraft_projects;
create policy "owner deletes projects" on public.miracraft_projects
  for delete using (owner = auth.uid());

insert into storage.buckets (id, name, public)
values ('miracraft-projects', 'miracraft-projects', false)
on conflict (id) do nothing;

drop policy if exists "owner reads project objects" on storage.objects;
create policy "owner reads project objects" on storage.objects
  for select using (bucket_id = 'miracraft-projects' and owner = auth.uid());

drop policy if exists "owner inserts project objects" on storage.objects;
create policy "owner inserts project objects" on storage.objects
  for insert with check (bucket_id = 'miracraft-projects' and owner = auth.uid());

drop policy if exists "owner updates project objects" on storage.objects;
create policy "owner updates project objects" on storage.objects
  for update using (bucket_id = 'miracraft-projects' and owner = auth.uid());

drop policy if exists "owner deletes project objects" on storage.objects;
create policy "owner deletes project objects" on storage.objects
  for delete using (bucket_id = 'miracraft-projects' and owner = auth.uid());
