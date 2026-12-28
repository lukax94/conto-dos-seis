-- Mapa hexagonal da mesa (Conto dos Seis) — rodar no SQL Editor do Supabase
create table if not exists public.mapas_mesa (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  imagem_url text,
  orientacao text not null default 'ponta',
  tamanho int not null default 40,
  offset_x int not null default 0,
  offset_y int not null default 0,
  ativo boolean not null default false,
  criado_em timestamptz not null default now()
);

create table if not exists public.tokens_mapa (
  id uuid primary key default gen_random_uuid(),
  mapa_id uuid not null references public.mapas_mesa(id) on delete cascade,
  ficha_id uuid,
  nome text not null,
  avatar_url text,
  q int not null default 2,
  r int not null default 2,
  atualizado_em timestamptz not null default now()
);

alter table public.mapas_mesa enable row level security;
alter table public.tokens_mapa enable row level security;

-- Leitura para usuários logados; escrita liberada para logados nesta fase
-- (restringir por papel MESTRE/ADMIN numa próxima revisão de políticas).
drop policy if exists "mapas leitura" on public.mapas_mesa;
create policy "mapas leitura" on public.mapas_mesa for select to authenticated using (true);
drop policy if exists "mapas escrita" on public.mapas_mesa;
create policy "mapas escrita" on public.mapas_mesa for all to authenticated using (true) with check (true);

drop policy if exists "tokens leitura" on public.tokens_mapa;
create policy "tokens leitura" on public.tokens_mapa for select to authenticated using (true);
drop policy if exists "tokens escrita" on public.tokens_mapa;
create policy "tokens escrita" on public.tokens_mapa for all to authenticated using (true) with check (true);

-- Realtime
alter publication supabase_realtime add table public.mapas_mesa;
alter publication supabase_realtime add table public.tokens_mapa;

-- Bucket de imagens dos mapas (criar também pela UI se preferir)
insert into storage.buckets (id, name, public) values ('mapas', 'mapas', true)
on conflict (id) do nothing;

drop policy if exists "mapas leitura publica" on storage.objects;
create policy "mapas leitura publica" on storage.objects
  for select using (bucket_id = 'mapas');
drop policy if exists "mapas upload logado" on storage.objects;
create policy "mapas upload logado" on storage.objects
  for insert to authenticated with check (bucket_id = 'mapas');
drop policy if exists "mapas update logado" on storage.objects;
create policy "mapas update logado" on storage.objects
  for update to authenticated using (bucket_id = 'mapas');

-- Avatar da ficha (personagens e criaturas)
alter table public.fichas add column if not exists avatar_url text;
