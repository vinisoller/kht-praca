-- Centro de Cruzamento: os cruzamentos abertos acompanham a construção quando ela muda de lugar
-- (mover, mover vários, expandir a fazenda). Guardar o Centro com casal cruzando fica bloqueado.

insert into kht_backup.fn_backup(taken_at,label,name,args,def)
select now(),'centro_mover_v1',p.proname,pg_get_function_identity_arguments(p.oid),pg_get_functiondef(p.oid)
  from pg_proc p where p.pronamespace='public'::regnamespace and p.proname='fm_store';

create or replace function public.fm_centro_follow() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  update public.fm_breed set cx=new.x, cy=new.y
   where user_id=new.user_id and cx=old.x and cy=old.y and res is null;
  return new;
end $$;
revoke all on function public.fm_centro_follow() from public, anon, authenticated;

drop trigger if exists fm_centro_follow on public.fm_dec;
create trigger fm_centro_follow after update of x,y on public.fm_dec
  for each row when (new.id='centro' and (old.x is distinct from new.x or old.y is distinct from new.y))
  execute function public.fm_centro_follow();

-- guardar no galpão: bloqueia o Centro com cruzamento aberto
create or replace function public.fm_store(p_req uuid, p_x integer, p_y integer)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; v_d public.fm_dec; v_lv int; v_l jsonb;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  v_l:=public.fm_cfgv('layout');
  select * into v_d from public.fm_dec_at(v_u,p_x,p_y);
  if not found then return public.fm_err('none'); end if;
  if v_d.id in ('lago','galpao') then return public.fm_err('nostore'); end if;
  if v_d.id='lagop' and jsonb_array_length(coalesce(v_d.extra->'fi','[]'::jsonb))>0 then return public.fm_err('pfish'); end if;
  if v_d.id='centro' and exists(select 1 from public.fm_breed where user_id=v_u and cx=v_d.x and cy=v_d.y and res is null) then return public.fm_err('breeding'); end if;
  if not public.fm_has_gal(v_u) then return public.fm_err('nogal'); end if;
  if jsonb_array_length(coalesce(v_d.jobs,'[]'::jsonb))>0 then return public.fm_err('jobs'); end if;
  if jsonb_array_length(coalesce(v_d.extra->'an','[]'::jsonb))>0 then return public.fm_err('animals'); end if;
  v_lv:=case when jsonb_exists(public.fm_cfgv('bld'),v_d.id) or jsonb_exists(v_l->'wslim',v_d.id) or v_d.id='lagop' then v_d.lv else 1 end;
  delete from public.fm_dec where user_id=v_u and x=v_d.x and y=v_d.y and id=v_d.id;
  insert into public.fm_stor(user_id,id,lv,qty) values(v_u,v_d.id,v_lv,1) on conflict (user_id,id,lv) do update set qty=public.fm_stor.qty+1;
  return public.fm_save(v_s,p_req,'store',0,0,jsonb_build_object('id',v_d.id),jsonb_build_object('lay',public.fm_lay_j(v_s)));
end $function$;

-- conserta cruzamentos que ficaram no lugar antigo (só um Centro por fazenda)
update public.fm_breed b set cx=d.x, cy=d.y
  from public.fm_dec d
 where d.user_id=b.user_id and d.id='centro' and b.res is null
   and not exists(select 1 from public.fm_dec d2 where d2.user_id=b.user_id and d2.id='centro' and d2.x=b.cx and d2.y=b.cy);
