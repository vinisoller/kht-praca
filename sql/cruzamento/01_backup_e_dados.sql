-- Cruzamento: backup + dados novos (sexo, tier, identidade única) + tabelas + configuração
-- Idempotente: pode rodar de novo sem re-sortear o sexo de ninguém.

-- 1) Backup (tabelas e funções que serão alteradas)
insert into kht_backup.tab_backup(taken_at,label,tbl,data)
select now(),'cruzamento_v1','fm_anim',coalesce(jsonb_agg(to_jsonb(a)),'[]'::jsonb) from public.fm_anim a;
insert into kht_backup.tab_backup(taken_at,label,tbl,data)
select now(),'cruzamento_v1','fm_dec',coalesce(jsonb_agg(to_jsonb(d)),'[]'::jsonb) from public.fm_dec d;
insert into kht_backup.tab_backup(taken_at,label,tbl,data)
select now(),'cruzamento_v1','fm_cfg',coalesce(jsonb_agg(to_jsonb(c)),'[]'::jsonb) from public.fm_cfg c;
insert into kht_backup.fn_backup(taken_at,label,name,args,def)
select now(),'cruzamento_v1',p.proname,pg_get_function_arguments(p.oid),pg_get_functiondef(p.oid)
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('fm_animal_collect','fm_bld_collect','fm_bld_animal','fm_buy_animal','fm_buy_animal_in',
 'fm_move_animal_in','fm_remove','fm_get','fm_lay_j','fm_upgrade','fm_place_deco');

-- 2) Animais soltos no mapa: identidade, sexo (sorteado uma vez por linha), tier, fase e status
lock table public.fm_anim, public.fm_dec in share row exclusive mode;
alter table public.fm_anim
  add column if not exists u uuid not null default gen_random_uuid(),
  add column if not exists sx char(1) not null default (case when random()<0.5 then 'm' else 'f' end),
  add column if not exists tr smallint not null default 1,
  add column if not exists ad bigint,
  add column if not exists bs text;
do $$ begin
  if not exists(select 1 from pg_constraint where conname='fm_anim_sx_ck') then
    alter table public.fm_anim add constraint fm_anim_sx_ck check (sx in ('m','f'));
    alter table public.fm_anim add constraint fm_anim_tr_ck check (tr between 1 and 5);
    alter table public.fm_anim add constraint fm_anim_bs_ck check (bs is null or bs in ('breed'));
  end if;
end $$;
create unique index if not exists fm_anim_u_uq on public.fm_anim(u);

-- 3) Animais dentro das construções (jsonb): completa u/sx/tr só em quem ainda não tem
create or replace function public.fm_an_fill(a jsonb) returns jsonb language sql volatile set search_path to 'public' as $f$
  select coalesce(jsonb_agg(
    case when (e.j ? 'u') and (e.j ? 'sx') and (e.j ? 'tr') then e.j
    else e.j || jsonb_build_object(
      'u', coalesce(e.j->>'u', gen_random_uuid()::text),
      'sx', coalesce(e.j->>'sx', case when random()<0.5 then 'm' else 'f' end),
      'tr', coalesce((e.j->>'tr')::int, 1)) end
    order by e.ord),'[]'::jsonb)
  from jsonb_array_elements(case when jsonb_typeof(a)='array' then a else '[]'::jsonb end) with ordinality e(j,ord)
$f$;
create or replace function public.fm_dec_an_trg() returns trigger language plpgsql set search_path to 'public' as $f$
begin
  if jsonb_typeof(new.extra->'an')='array' and exists(
     select 1 from jsonb_array_elements(new.extra->'an') e(j) where not ((e.j ? 'u') and (e.j ? 'sx') and (e.j ? 'tr'))) then
    new.extra := jsonb_set(new.extra,'{an}',public.fm_an_fill(new.extra->'an'));
  end if;
  return new;
end $f$;
drop trigger if exists fm_dec_an_fill on public.fm_dec;
create trigger fm_dec_an_fill before insert or update of extra on public.fm_dec
  for each row execute function public.fm_dec_an_trg();
update public.fm_dec set extra=extra where jsonb_typeof(extra->'an')='array';

-- 4) Proteções: identidade/sexo/tier não mudam; animal em cruzamento não pode sumir
create or replace function public.fm_anim_guard() returns trigger language plpgsql set search_path to 'public' as $f$
begin
  if tg_op='DELETE' then
    if old.bs is not null and pg_trigger_depth()=1 then raise exception 'breeding'; end if;
    return old;
  end if;
  if new.u<>old.u or new.sx<>old.sx or new.tr<>old.tr then raise exception 'immutable'; end if;
  return new;
end $f$;
drop trigger if exists fm_anim_guard on public.fm_anim;
create trigger fm_anim_guard before update or delete on public.fm_anim for each row execute function public.fm_anim_guard();

-- 5) Tabelas novas (acesso só pelas funções do servidor)
create table if not exists public.fm_breed(
  id bigserial primary key, user_id uuid not null, cx int not null, cy int not null,
  aid text not null, tr smallint not null, um uuid not null, uf uuid not null,
  t0 bigint not null, t1 bigint not null, fee bigint not null default 0,
  roll jsonb not null, res jsonb, created timestamptz not null default now());
create unique index if not exists fm_breed_um_open on public.fm_breed(um) where res is null;
create unique index if not exists fm_breed_uf_open on public.fm_breed(uf) where res is null;
create index if not exists fm_breed_user on public.fm_breed(user_id, cx, cy) where res is null;

create table if not exists public.fm_pend(
  u uuid primary key, user_id uuid not null, id text not null, sx char(1) not null, tr smallint not null,
  ad bigint, t bigint not null, src text not null, created timestamptz not null default now());
create index if not exists fm_pend_user on public.fm_pend(user_id);

create table if not exists public.mk_an(
  id bigserial primary key, seller uuid not null, u uuid not null, aid text not null, tr smallint not null, sx char(1) not null,
  snap jsonb not null, price bigint not null, st text not null default 'open', buyer uuid, req uuid,
  created timestamptz not null default now(), expires timestamptz not null, closed timestamptz);
create unique index if not exists mk_an_u_open on public.mk_an(u) where st='open';
create index if not exists mk_an_open on public.mk_an(aid, tr) where st='open';

alter table public.fm_breed enable row level security;
alter table public.fm_pend enable row level security;
alter table public.mk_an enable row level security;
revoke all on public.fm_breed, public.fm_pend, public.mk_an from anon, authenticated;

-- 6) Configuração central (tempos em segundos)
insert into public.fm_cfg(k,v) values('breed', jsonb_build_object(
  't',      jsonb_build_array(3600,14400,43200,86400),
  'p',      jsonb_build_array(0.5,0.2,0.05,0.001),
  'grow',   jsonb_build_array(900,3600,14400,43200,86400),
  'mult',   jsonb_build_array(1,2,3,5,10),
  'sellf',  jsonb_build_array(1,1.5,2.5,4,8),
  'fee',    jsonb_build_array(0.5,0.75,1.25,2),
  'mklo',   jsonb_build_array(0,0.75,1.25,2,4),
  'mkhi',   jsonb_build_array(0,2,4,10,30),
  'cap',    jsonb_build_array(1,2,3),
  'upLvl',  jsonb_build_array(20,35),
  'upCost', jsonb_build_array(12000,40000),
  'mkmax',  5,
  'mklv',   5))
on conflict (k) do update set v=excluded.v;

insert into public.fm_deco(id,cost,lvl,w,h) values('centro',3000,8,5,5)
on conflict (id) do update set cost=excluded.cost,lvl=excluded.lvl,w=excluded.w,h=excluded.h;

update public.fm_cfg set v=jsonb_set(v,'{one}',(coalesce(v->'one','[]'::jsonb) || '["centro"]'::jsonb))
 where k='layout' and not (coalesce(v->'one','[]'::jsonb) ? 'centro');
