-- Estrutura inicial do GitHub Wrapped para Supabase/Postgres.
create table if not exists public.wrapped (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  year integer not null,
  data jsonb not null,
  views integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (username, year)
);

create table if not exists public.reactions (
  id bigint generated always as identity primary key,
  wrapped_id uuid not null references public.wrapped(id) on delete cascade,
  kind text not null check (kind in ('fogo', 'palmas', 'uau')),
  created_at timestamptz not null default now()
);

alter table public.wrapped enable row level security;
alter table public.reactions enable row level security;

-- Visitantes podem consultar dados públicos. Escritas são feitas pelo servidor
-- Next.js usando a chave secreta do Supabase, que não é enviada ao navegador.
drop policy if exists "wrapped_public_read" on public.wrapped;
create policy "wrapped_public_read"
  on public.wrapped for select to anon, authenticated
  using (true);

drop policy if exists "reactions_public_read" on public.reactions;
create policy "reactions_public_read"
  on public.reactions for select to anon, authenticated
  using (true);

grant select on public.wrapped, public.reactions to anon, authenticated;
revoke insert, update, delete on public.wrapped, public.reactions
  from anon, authenticated;
grant all on public.wrapped, public.reactions to service_role;

-- Atualização atômica: chamadas concorrentes não sobrescrevem o contador.
create or replace function public.increment_views(p_wrapped_id uuid)
returns void
language sql
security invoker
set search_path = ''
as $$
  update public.wrapped
  set views = views + 1
  where id = p_wrapped_id;
$$;

revoke all on function public.increment_views(uuid) from public, anon, authenticated;
grant execute on function public.increment_views(uuid) to service_role;
