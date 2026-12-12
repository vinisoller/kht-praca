-- Cruzamento: funções do servidor (todas com fm_lock + fm_prev/fm_save)

-- ===== auxiliares =====
create or replace function public.fm_brd_j(p_u uuid) returns jsonb language sql stable set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'cx',cx,'cy',cy,'a',aid,'tr',tr,'um',um,'uf',uf,'t0',t0,'t1',t1,'fee',fee) order by id),'[]'::jsonb)
  from public.fm_breed where user_id=p_u and res is null
$f$;
create or replace function public.fm_pend_j(p_u uuid) returns jsonb language sql stable set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('u',u,'id',id,'sx',sx,'tr',tr,'ad',ad,'t',t,'src',src) order by created),'[]'::jsonb)
  from public.fm_pend where user_id=p_u
$f$;
create or replace function public.fm_an_j(p_u uuid) returns jsonb language sql stable set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('x',x,'y',y,'id',id,'t',t,'r',r,'u',u,'sx',sx,'tr',tr,'ad',ad,'bs',bs) order by y,x),'[]'::jsonb)
  from public.fm_anim where user_id=p_u
$f$;
create or replace function public.fm_tmult(p_tr int) returns numeric language sql stable set search_path to 'public' as $f$
  select coalesce((public.fm_cfgv('breed')->'mult'->>(greatest(1,least(5,coalesce(p_tr,1)))-1))::numeric,1)
$f$;
create or replace function public.fm_sellf(p_tr int) returns numeric language sql stable set search_path to 'public' as $f$
  select coalesce((public.fm_cfgv('breed')->'sellf'->>(greatest(1,least(5,coalesce(p_tr,1)))-1))::numeric,1)
$f$;

-- ===== layout e carga: animais com identidade, sexo, tier, fase; cruzamentos e filhotes a colocar =====
create or replace function public.fm_lay_j(p_s fm_state, p_plots boolean default false, p_tiles boolean default false)
returns jsonb language sql stable set search_path to 'public' as $f$
 select jsonb_build_object(
    'deco',coalesce((select jsonb_agg(jsonb_build_object('id',id,'x',x,'y',y,'r',r,'lv',lv,'t',t,'last',last,'jobs',jobs,'extra',extra) order by y,x) from public.fm_dec where user_id=p_s.user_id),'[]'::jsonb),
    'stor',coalesce((select jsonb_agg(jsonb_build_object('id',id,'lv',lv,'qty',qty)) from public.fm_stor where user_id=p_s.user_id),'[]'::jsonb),
    'animals',public.fm_an_j(p_s.user_id),
    'brd',public.fm_brd_j(p_s.user_id),
    'pend',public.fm_pend_j(p_s.user_id),
    'world',jsonb_build_object('exp',p_s.exp,'fw',p_s.fw,'fh',p_s.fh,'tox',p_s.tox,'toy',p_s.toy,'rem',p_s.rem,'own',p_s.own,'hx',p_s.hx,'fb',p_s.fb))
  || case when p_plots then jsonb_build_object('plots',coalesce((select jsonb_agg(jsonb_build_object('x',x,'y',y,'c',c,'t',t,'d',d,'b',b,'pn',pn,'fz',fz,'tree',tree,'re',re) order by y,x) from public.fm_plot where user_id=p_s.user_id),'[]'::jsonb)) else '{}'::jsonb end
  || case when p_tiles then jsonb_build_object('tiles',p_s.tiles) else '{}'::jsonb end
$f$;

create or replace function public.fm_get() returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare u uuid:=auth.uid(); s public.fm_state;
begin
  if u is null then raise exception 'auth'; end if;
  select * into s from public.fm_state where user_id=u;
  if not found then return jsonb_build_object('ok',true,'empty',true,'now',public.fm_now()); end if;
  return jsonb_build_object('ok',true,'now',public.fm_now(),'rev',s.rev,'coins',s.coins,'xp',s.xp,'lv',public.fm_level(s.xp),
    'inv',s.inv,'pr',s.pr,'st',s.st,'ord',s.ord,'wo',s.wo,'od',s.od,'exp',s.exp,'fw',s.fw,'fh',s.fh,'tox',s.tox,'toy',s.toy,'rem',s.rem,'tiles',s.tiles,'own',s.own,'fb',s.fb,'hx',s.hx,
    'q',s.q,'wq',s.wq,'ck',s.ck,'lg',s.lg,'col',s.col,'ach',s.ach,'enc',s.enc,'pg',s.pg,'pk',s.pk,
    'plots',coalesce((select jsonb_agg(jsonb_build_object('x',x,'y',y,'c',c,'t',t,'d',d,'b',b,'pn',pn,'fz',fz,'tree',tree,'re',re) order by y,x) from public.fm_plot where user_id=u),'[]'::jsonb),
    'animals',public.fm_an_j(u),
    'brd',public.fm_brd_j(u),
    'pend',public.fm_pend_j(u),
    'breedcfg',public.fm_cfgv('breed'),
    'deco',coalesce((select jsonb_agg(jsonb_build_object('id',id,'x',x,'y',y,'r',r,'lv',lv,'t',t,'last',last,'jobs',jobs,'extra',extra) order by y,x) from public.fm_dec where user_id=u),'[]'::jsonb),
    'stor',coalesce((select jsonb_agg(jsonb_build_object('id',id,'lv',lv,'qty',qty)) from public.fm_stor where user_id=u),'[]'::jsonb));
end $f$;

-- ===== produção com multiplicador do tier =====
create or replace function public.fm_animal_collect(p_req uuid, p_x integer, p_y integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; v_an public.fm_anim; v_a public.fm_animal; v_hg boolean; v_lv0 int; v_now bigint:=public.fm_now(); v_g bigint:=0; v_m int;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  select * into v_an from public.fm_anim where user_id=v_u and x=p_x and y=p_y for update;
  if not found then return public.fm_err('noanimal'); end if;
  if v_an.bs is not null then return public.fm_err('breeding'); end if;
  if v_an.ad is not null and v_an.ad>v_now then return public.fm_err('baby'); end if;
  select * into v_a from public.fm_animal where id=v_an.id;
  if (v_now-v_an.t)/1000.0<v_a.time-0.5 then return public.fm_err('notready'); end if;
  v_m:=public.fm_tmult(v_an.tr)::int;
  v_lv0:=public.fm_level(v_s.xp); v_hg:=public.fm_has_gal(v_u);
  v_s.xp:=v_s.xp+v_a.xp; v_s.st:=public.fm_st_add(v_s.st,'prod',1);
  if v_hg then v_s.inv:=public.fm_inv_add(v_s.inv,'a:'||v_a.id,v_m);
  else v_g:=v_a.sell*v_m; v_s.coins:=v_s.coins+v_g; v_s.st:=public.fm_st_add(v_s.st,'earned',v_g); end if;
  update public.fm_anim set t=v_now where user_id=v_u and x=p_x and y=p_y;
  return public.fm_save(v_s,p_req,'animal',v_g,v_a.xp,jsonb_build_object('a',v_a.id,'tr',v_an.tr,'n',v_m),jsonb_build_object('t',v_now,'gn',v_g,'gxp',v_a.xp,'hg',v_hg,'n',v_m,'lvUp',public.fm_level(v_s.xp)>v_lv0));
end $f$;

create or replace function public.fm_bld_collect(p_req uuid, p_x integer, p_y integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; v_d public.fm_dec; v_an public.fm_animal; v_a jsonb; v_new jsonb:='[]'::jsonb; v_hg boolean; v_lv0 int;
  v_now bigint:=public.fm_now(); v_mult numeric; v_m2 numeric; v_tx bigint:=0; v_cnt int:=0; v_un int:=0; v_g bigint:=0; v_u2 int; v_cfg jsonb:=(select v from public.fm_cfg where k='bld'); v_ids jsonb:='[]'::jsonb;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  select * into v_d from public.fm_dec where user_id=v_u and x=p_x and y=p_y and (v_cfg->id) is not null for update;
  if not found then return public.fm_err('nobld'); end if;
  v_mult:=(v_cfg->v_d.id->'mult'->>(v_d.lv-1))::numeric;
  v_lv0:=public.fm_level(v_s.xp); v_hg:=public.fm_has_gal(v_u);
  for v_a in select value from jsonb_array_elements(coalesce(v_d.extra->'an','[]'::jsonb)) loop
    select * into v_an from public.fm_animal where id=v_a->>'id';
    if found and (v_now-(v_a->>'t')::bigint)/1000.0>=v_an.time-0.5 then
      /* bônus somado: multiplicador do tier + (bônus da construção - 1) */
      v_m2:=public.fm_tmult((v_a->>'tr')::int)+(v_mult-1);
      v_tx:=v_tx+v_an.xp; v_cnt:=v_cnt+1; v_a:=jsonb_set(v_a,'{t}',to_jsonb(v_now)); v_ids:=v_ids||to_jsonb(v_an.id);
      v_s.st:=public.fm_st_add(v_s.st,'prod',1);
      if v_hg then
        v_u2:=greatest(1,floor(v_m2)::int+(case when random()<(v_m2-floor(v_m2)) then 1 else 0 end));
        v_s.inv:=public.fm_inv_add(v_s.inv,'a:'||v_an.id,v_u2); v_un:=v_un+v_u2;
      else
        v_g:=v_g+round(v_an.sell*v_m2)::bigint;
      end if;
    end if;
    v_new:=v_new||jsonb_build_array(v_a);
  end loop;
  if v_cnt=0 then return public.fm_err('notready'); end if;
  v_s.xp:=v_s.xp+v_tx; v_s.coins:=v_s.coins+v_g; if v_g>0 then v_s.st:=public.fm_st_add(v_s.st,'earned',v_g); end if;
  update public.fm_dec set extra=jsonb_set(coalesce(extra,'{}'::jsonb),'{an}',v_new) where user_id=v_u and x=p_x and y=p_y and id=v_d.id;
  return public.fm_save(v_s,p_req,'bld_collect',v_g,v_tx,jsonb_build_object('bld',v_d.id,'cnt',v_cnt,'units',v_un,'ids',v_ids),
    jsonb_build_object('an',v_new,'cnt',v_cnt,'units',v_un,'gn',v_g,'gxp',v_tx,'hg',v_hg,'lvUp',public.fm_level(v_s.xp)>v_lv0));
end $f$;

-- ===== construção <-> mapa: mantém identidade, sexo e tier; bloqueia bebê e animal cruzando =====
create or replace function public.fm_move_animal_in(p_req uuid, p_x integer, p_y integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; v_a public.fm_anim; v_h text; v_b public.fm_dec; v_bld jsonb;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  v_bld:=public.fm_cfgv('bld');
  select * into v_a from public.fm_anim where user_id=v_u and x=p_x and y=p_y for update;
  if not found then return public.fm_err('noanimal'); end if;
  if v_a.bs is not null then return public.fm_err('breeding'); end if;
  if v_a.ad is not null and v_a.ad>public.fm_now() then return public.fm_err('baby'); end if;
  select home into v_h from public.fm_animal where id=v_a.id;
  if not exists(select 1 from public.fm_dec where user_id=v_u and id=v_h) then return public.fm_err('nobld'); end if;
  select * into v_b from public.fm_dec d where d.user_id=v_u and d.id=v_h
     and coalesce(jsonb_array_length(d.extra->'an'),0)<(v_bld->v_h->'cap'->>(d.lv-1))::int order by d.y,d.x limit 1;
  if not found then return public.fm_err('full'); end if;
  delete from public.fm_anim where user_id=v_u and x=p_x and y=p_y;
  update public.fm_dec set extra=jsonb_set(coalesce(extra,'{}'::jsonb),'{an}',coalesce(extra->'an','[]'::jsonb)||jsonb_build_object('id',v_a.id,'t',v_a.t,'u',v_a.u,'sx',v_a.sx,'tr',v_a.tr))
   where user_id=v_u and x=v_b.x and y=v_b.y and id=v_b.id;
  return public.fm_save(v_s,p_req,'animal_move_in',0,0,jsonb_build_object('id',v_a.id,'u',v_a.u),jsonb_build_object('lay',public.fm_lay_j(v_s)));
end $f$;

create or replace function public.fm_bld_animal(p_req uuid, p_x integer, p_y integer, p_aid text, p_sell boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; v_d public.fm_dec; v_i int; v_an jsonb; v_el jsonb; v_cx numeric; v_cy numeric; v_bx int; v_by int; v_rf int; v_cost int;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  select * into v_d from public.fm_dec_at(v_u,p_x,p_y);
  if not found or not jsonb_exists(public.fm_cfgv('bld'),v_d.id) then return public.fm_err('nobld'); end if;
  v_an:=coalesce(v_d.extra->'an','[]'::jsonb);
  /* p_aid pode ser a raça (cliente antigo) ou o identificador único do animal */
  select max(ord) into v_i from jsonb_array_elements(v_an) with ordinality e(j,ord) where e.j->>'u'=p_aid;
  if v_i is null then select max(ord) into v_i from jsonb_array_elements(v_an) with ordinality e(j,ord) where e.j->>'id'=p_aid; end if;
  if v_i is null then return public.fm_err('noanimal'); end if;
  v_el:=v_an->(v_i-1);
  if p_sell then
    select cost into v_cost from public.fm_animal where id=v_el->>'id';
    v_rf:=round(v_cost/2*public.fm_sellf((v_el->>'tr')::int))::int; v_s.coins:=v_s.coins+v_rf; v_s.st:=public.fm_st_add(v_s.st,'spent',-v_rf);
  else
    v_cx:=v_d.x+public.fm_fw(v_d.id,v_d.r)/2.0-.5; v_cy:=v_d.y+public.fm_fh(v_d.id,v_d.r)/2.0-.5;
    select gx,gy into v_bx,v_by from generate_series(0,v_s.fw-1) gx, generate_series(0,v_s.fh-1) gy
     where public.fm_tile_ok(v_s,gx,gy) and public.fm_occ(v_u,gx,gy)=0 order by (gx-v_cx)^2+(gy-v_cy)^2, gx, gy limit 1;
    if v_bx is null then return public.fm_err('nospace'); end if;
    insert into public.fm_anim(user_id,x,y,id,t,u,sx,tr)
    values(v_u,v_bx,v_by,v_el->>'id',(v_el->>'t')::bigint,coalesce((v_el->>'u')::uuid,gen_random_uuid()),
           coalesce(v_el->>'sx',case when random()<0.5 then 'm' else 'f' end),coalesce((v_el->>'tr')::int,1));
  end if;
  update public.fm_dec set extra=jsonb_set(extra,'{an}',coalesce((select jsonb_agg(e.j order by e.ord) from jsonb_array_elements(v_an) with ordinality e(j,ord) where e.ord<>v_i),'[]'::jsonb))
   where user_id=v_u and x=v_d.x and y=v_d.y and id=v_d.id;
  return public.fm_save(v_s,p_req,case when p_sell then 'animal_sell_in' else 'animal_release' end,coalesce(v_rf,0),0,jsonb_build_object('id',v_el->>'id','u',v_el->>'u'),jsonb_build_object('lay',public.fm_lay_j(v_s)));
end $f$;

-- ===== remover/vender: preço sobe com o tier; bloqueia bebê, animal cruzando e Centro com casal =====
create or replace function public.fm_remove(p_req uuid, p_k text, p_x integer, p_y integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; v_d public.fm_dec; v_p public.fm_plot; v_a public.fm_anim; v_rf int; v_cost int; v_o public.fm_deco;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  if p_k='d' then
    select * into v_d from public.fm_dec_at(v_u,p_x,p_y);
    if not found then return public.fm_err('none'); end if;
    if v_d.id='lago' then return public.fm_err('lago'); end if;
    if v_d.id='lagop' and jsonb_array_length(coalesce(v_d.extra->'fi','[]'::jsonb))>0 then return public.fm_err('pfish'); end if;
    if jsonb_exists(public.fm_cfgv('layout')->'wslim',v_d.id) and jsonb_array_length(coalesce(v_d.jobs,'[]'::jsonb))>0 then return public.fm_err('jobs'); end if;
    if v_d.id='galpao' and (exists(select 1 from public.fm_stor where user_id=v_u) or exists(select 1 from jsonb_each(v_s.inv))) then return public.fm_err('galpao'); end if;
    if jsonb_exists(public.fm_cfgv('bld'),v_d.id) and jsonb_array_length(coalesce(v_d.extra->'an','[]'::jsonb))>0 then return public.fm_err('animals'); end if;
    if v_d.id='centro' and exists(select 1 from public.fm_breed where user_id=v_u and cx=v_d.x and cy=v_d.y and res is null) then return public.fm_err('breeding'); end if;
    select * into v_o from public.fm_deco where id=v_d.id; v_rf:=v_o.cost/2;
    delete from public.fm_dec where user_id=v_u and x=v_d.x and y=v_d.y and id=v_d.id;
  elsif p_k='p' then
    select * into v_p from public.fm_plot where user_id=v_u and x=p_x and y=p_y;
    if not found then return public.fm_err('none'); end if;
    if v_p.tree then select cost into v_cost from public.fm_crop where id=v_p.c; v_rf:=coalesce(v_cost,(public.fm_cfgv('layout')->>'plot')::int)/2;
    else v_rf:=(public.fm_cfgv('layout')->>'plot')::int/2; end if;
    delete from public.fm_plot where user_id=v_u and x=p_x and y=p_y;
  elsif p_k='a' then
    select * into v_a from public.fm_anim where user_id=v_u and x=p_x and y=p_y for update;
    if not found then return public.fm_err('none'); end if;
    if v_a.bs is not null then return public.fm_err('breeding'); end if;
    if v_a.ad is not null and v_a.ad>public.fm_now() then return public.fm_err('baby'); end if;
    select cost into v_cost from public.fm_animal where id=v_a.id;
    v_rf:=round(v_cost/2*public.fm_sellf(v_a.tr))::int;
    delete from public.fm_anim where user_id=v_u and x=p_x and y=p_y;
  else return public.fm_err('bad'); end if;
  v_s.coins:=v_s.coins+v_rf; v_s.st:=public.fm_st_add(v_s.st,'spent',-v_rf);
  return public.fm_save(v_s,p_req,'remove',v_rf,0,jsonb_build_object('k',p_k,'x',p_x,'y',p_y),jsonb_build_object('lay',public.fm_lay_j(v_s,p_k='p'),'refund',v_rf));
end $f$;

-- ===== melhoria do Centro de Cruzamento =====
create or replace function public.fm_upgrade(p_req uuid, p_x integer, p_y integer)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; v_d public.fm_dec; v_l jsonb; v_bld jsonb; v_rq int; v_c int; v_o public.fm_deco; v_br jsonb;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  v_l:=public.fm_cfgv('layout'); v_bld:=public.fm_cfgv('bld');
  select * into v_d from public.fm_dec_at(v_u,p_x,p_y);
  if not found then return public.fm_err('none'); end if;
  select * into v_o from public.fm_deco where id=v_d.id;
  if jsonb_exists(v_bld,v_d.id) then
    if v_d.lv>=jsonb_array_length(v_bld->v_d.id->'cap') then return public.fm_err('max'); end if;
    v_rq:=(v_bld->v_d.id->'upLvl'->>(v_d.lv-1))::int; v_c:=(v_bld->v_d.id->'upCost'->>(v_d.lv-1))::int;
  elsif v_d.id='centro' then
    v_br:=public.fm_cfgv('breed');
    if v_d.lv>=jsonb_array_length(v_br->'cap') then return public.fm_err('max'); end if;
    v_rq:=(v_br->'upLvl'->>(v_d.lv-1))::int; v_c:=(v_br->'upCost'->>(v_d.lv-1))::int;
  elsif jsonb_exists(v_l->'wsupl',v_d.id) then
    if v_d.lv>=3 then return public.fm_err('max'); end if;
    v_rq:=(v_l->'wsupl'->v_d.id->>(v_d.lv-1))::int; v_c:=(round(v_o.cost*(case when v_d.lv=1 then 1 else 2.2 end)/50)*50)::int;
  else return public.fm_err('noup'); end if;
  if public.fm_level(v_s.xp)<v_rq then return public.fm_err('lvl'); end if;
  if v_s.coins<v_c then return public.fm_err('coins'); end if;
  begin
    update public.fm_dec set lv=lv+1 where user_id=v_u and x=v_d.x and y=v_d.y and id=v_d.id;
    if v_d.id='lagop' and not public.fm_area_ok(v_s,v_d.x,v_d.y,public.fm_fwl(v_d.id,v_d.r,v_d.lv+1),public.fm_fhl(v_d.id,v_d.r,v_d.lv+1),1) then raise exception 'busy'; end if;
  exception when others then
    if sqlerrm='busy' then return public.fm_err('busy'); end if;
    raise;
  end;
  v_s.coins:=v_s.coins-v_c; v_s.st:=public.fm_st_add(v_s.st,'spent',v_c);
  return public.fm_save(v_s,p_req,'upgrade',-v_c,0,jsonb_build_object('id',v_d.id,'lv',v_d.lv+1),jsonb_build_object('lay',public.fm_lay_j(v_s)));
end $f$;

-- ===== cruzamento =====
create or replace function public.fm_breed_start(p_req uuid, p_cx integer, p_cy integer, p_um uuid, p_uf uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; v_c jsonb; v_d public.fm_dec; v_m public.fm_anim; v_f public.fm_anim; v_a public.fm_animal;
  v_now bigint:=public.fm_now(); v_cap int; v_open int; v_fee bigint; v_evo boolean; v_sx text; v_id bigint; v_t1 bigint;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  perform public.fm_rl(v_u,'breed',30,60);
  v_c:=public.fm_cfgv('breed');
  select * into v_d from public.fm_dec where user_id=v_u and x=p_cx and y=p_cy and id='centro';
  if not found then return public.fm_err('nocentro'); end if;
  v_cap:=(v_c->'cap'->>(least(v_d.lv,jsonb_array_length(v_c->'cap'))-1))::int;
  select count(*) into v_open from public.fm_breed where user_id=v_u and cx=p_cx and cy=p_cy and res is null;
  if v_open>=v_cap then return public.fm_err('slot'); end if;
  if p_um is null or p_uf is null or p_um=p_uf then return public.fm_err('par'); end if;
  select * into v_m from public.fm_anim where user_id=v_u and u=p_um for update;
  if not found then return public.fm_err('noanimal'); end if;
  select * into v_f from public.fm_anim where user_id=v_u and u=p_uf for update;
  if not found then return public.fm_err('noanimal'); end if;
  if v_m.sx<>'m' or v_f.sx<>'f' then return public.fm_err('sexo'); end if;
  if v_m.id<>v_f.id then return public.fm_err('raca'); end if;
  if v_m.tr<>v_f.tr then return public.fm_err('tier'); end if;
  if v_m.tr>=5 then return public.fm_err('t5'); end if;
  if (v_m.ad is not null and v_m.ad>v_now) or (v_f.ad is not null and v_f.ad>v_now) then return public.fm_err('baby'); end if;
  if v_m.bs is not null or v_f.bs is not null then return public.fm_err('breeding'); end if;
  select * into v_a from public.fm_animal where id=v_m.id;
  v_fee:=round(v_a.cost*(v_c->'fee'->>(v_m.tr-1))::numeric)::bigint;
  if v_s.coins<v_fee then return public.fm_err('coins'); end if;
  /* sorteio feito agora no servidor e guardado; o resultado só é revelado no nascimento */
  v_evo:=random()<(v_c->'p'->>(v_m.tr-1))::numeric;
  v_sx:=case when random()<0.5 then 'm' else 'f' end;
  v_t1:=v_now+(v_c->'t'->>(v_m.tr-1))::bigint*1000;
  insert into public.fm_breed(user_id,cx,cy,aid,tr,um,uf,t0,t1,fee,roll)
  values(v_u,p_cx,p_cy,v_m.id,v_m.tr,p_um,p_uf,v_now,v_t1,v_fee,jsonb_build_object('evo',v_evo,'sx',v_sx)) returning id into v_id;
  update public.fm_anim set bs='breed' where user_id=v_u and u in (p_um,p_uf);
  v_s.coins:=v_s.coins-v_fee; v_s.st:=public.fm_st_add(v_s.st,'spent',v_fee); v_s.st:=public.fm_st_add(v_s.st,'brs',1);
  return public.fm_save(v_s,p_req,'breed_start',-v_fee,0,jsonb_build_object('id',v_id,'a',v_m.id,'tr',v_m.tr,'fee',v_fee),
    jsonb_build_object('id',v_id,'fee',v_fee,'t1',v_t1,'lay',public.fm_lay_j(v_s)));
end $f$;

create or replace function public.fm_breed_claim(p_req uuid, p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; v_c jsonb; v_b public.fm_breed; v_d public.fm_dec; v_now bigint:=public.fm_now();
  v_tr int; v_ad bigint; v_cu uuid:=gen_random_uuid(); v_x int; v_y int; v_cx numeric; v_cy numeric; v_res jsonb; v_evo boolean;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  select * into v_b from public.fm_breed where id=p_id and user_id=v_u for update;
  if not found then return public.fm_err('none'); end if;
  if v_b.res is not null then return public.fm_out(v_s,jsonb_build_object('res',v_b.res,'lay',public.fm_lay_j(v_s))); end if;
  if v_now<v_b.t1 then return public.fm_err('notready'); end if;
  v_c:=public.fm_cfgv('breed'); v_evo:=coalesce((v_b.roll->>'evo')::boolean,false);
  v_tr:=least(5,v_b.tr+case when v_evo then 1 else 0 end);
  /* o crescimento começa no nascimento (fim do cruzamento), mesmo que o jogador abra o jogo depois */
  v_ad:=v_b.t1+(v_c->'grow'->>(v_tr-1))::bigint*1000;
  update public.fm_anim set bs=null where user_id=v_u and u in (v_b.um,v_b.uf) and bs='breed';
  select * into v_d from public.fm_dec where user_id=v_u and x=v_b.cx and y=v_b.cy and id='centro';
  if found then v_cx:=v_d.x+public.fm_fw(v_d.id,v_d.r)/2.0-.5; v_cy:=v_d.y+public.fm_fh(v_d.id,v_d.r)/2.0-.5;
  else v_cx:=v_b.cx; v_cy:=v_b.cy; end if;
  select gx,gy into v_x,v_y from generate_series(0,v_s.fw-1) gx, generate_series(0,v_s.fh-1) gy
   where public.fm_tile_ok(v_s,gx,gy) and public.fm_occ(v_u,gx,gy)=0 order by (gx-v_cx)^2+(gy-v_cy)^2, gx, gy limit 1;
  if v_x is not null then
    insert into public.fm_anim(user_id,x,y,id,t,r,u,sx,tr,ad) values(v_u,v_x,v_y,v_b.aid,v_ad,0,v_cu,v_b.roll->>'sx',v_tr,v_ad);
  else
    insert into public.fm_pend(u,user_id,id,sx,tr,ad,t,src) values(v_cu,v_u,v_b.aid,v_b.roll->>'sx',v_tr,v_ad,v_ad,'breed');
  end if;
  v_res:=jsonb_build_object('u',v_cu,'id',v_b.aid,'tr',v_tr,'ptr',v_b.tr,'sx',v_b.roll->>'sx','evo',v_evo,'ad',v_ad,'x',v_x,'y',v_y,'pend',v_x is null);
  update public.fm_breed set res=v_res where id=v_b.id;
  v_s.st:=public.fm_st_add(v_s.st,'born',1);
  if v_evo then v_s.st:=public.fm_st_add(v_s.st,'evo',1); end if;
  return public.fm_save(v_s,p_req,'breed_claim',0,0,jsonb_build_object('id',v_b.id,'res',v_res),jsonb_build_object('res',v_res,'lay',public.fm_lay_j(v_s)));
end $f$;

-- ===== filhote (ou animal comprado) esperando um lugar no mapa =====
create or replace function public.fm_pend_place(p_req uuid, p_u uuid, p_x integer, p_y integer, p_r integer default 0)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; v_p public.fm_pend;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  select * into v_p from public.fm_pend where user_id=v_u and u=p_u for update;
  if not found then return public.fm_err('none'); end if;
  if not public.fm_area_ok(v_s,p_x,p_y,1,1,0) then return public.fm_err('busy'); end if;
  insert into public.fm_anim(user_id,x,y,id,t,r,u,sx,tr,ad) values(v_u,p_x,p_y,v_p.id,v_p.t,((coalesce(p_r,0)%4)+4)%4,v_p.u,v_p.sx,v_p.tr,v_p.ad);
  delete from public.fm_pend where u=v_p.u;
  return public.fm_save(v_s,p_req,'pend_place',0,0,jsonb_build_object('u',v_p.u,'id',v_p.id),jsonb_build_object('lay',public.fm_lay_j(v_s)));
end $f$;

-- ===== mercado de animais (preço fixo, um animal único por anúncio) =====
create or replace function public.mk_an_sweep(p_u uuid default null) returns integer language plpgsql security definer set search_path to 'public' as $f$
declare o public.mk_an; n int:=0;
begin
  for o in select * from public.mk_an where st='open' and expires<=now() and (p_u is null or seller=p_u) order by id limit 200 for update skip locked loop
    update public.mk_an set st='exp', closed=now() where id=o.id;
    insert into public.fm_pend(u,user_id,id,sx,tr,ad,t,src)
    values(o.u,o.seller,o.aid,o.sx,o.tr,(o.snap->>'ad')::bigint,coalesce((o.snap->>'t')::bigint,public.fm_now()),'mk_exp') on conflict (u) do nothing;
    n:=n+1;
  end loop;
  return n;
end $f$;

create or replace function public.mk_an_create(p_req uuid, p_u uuid, p_price bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; v_c jsonb; v_an public.fm_anim; v_a public.fm_animal; v_lo bigint; v_hi bigint; v_n int; v_vol bigint; v_id bigint;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  perform public.fm_rl(v_u,'mkan',20,60);
  v_c:=public.fm_cfgv('breed');
  if public.fm_level(v_s.xp)<(v_c->>'mklv')::int then return public.fm_err('nivel'); end if;
  select * into v_an from public.fm_anim where user_id=v_u and u=p_u for update;
  if not found then return public.fm_err('noanimal'); end if;
  if v_an.bs is not null then return public.fm_err('breeding'); end if;
  if v_an.ad is not null and v_an.ad>public.fm_now() then return public.fm_err('baby'); end if;
  if v_an.tr<2 then return public.fm_err('tier1'); end if;
  select count(*) into v_n from public.mk_an where seller=v_u and st='open';
  if v_n>=(v_c->>'mkmax')::int then return public.fm_err('limite'); end if;
  select * into v_a from public.fm_animal where id=v_an.id;
  v_lo:=ceil(v_a.cost*(v_c->'mklo'->>(v_an.tr-1))::numeric)::bigint; v_hi:=floor(v_a.cost*(v_c->'mkhi'->>(v_an.tr-1))::numeric)::bigint;
  if p_price is null or p_price<v_lo or p_price>v_hi then
    perform public.fm_aud(v_u,'mkan_preco',jsonb_build_object('a',v_an.id,'tr',v_an.tr,'p',p_price,'lo',v_lo,'hi',v_hi)); return public.fm_err('preco'); end if;
  insert into public.mk_daily(user_id,day,vol) values(v_u,current_date,0) on conflict do nothing;
  select d.vol into v_vol from public.mk_daily d where d.user_id=v_u and d.day=current_date for update;
  if v_vol+p_price>5000000 then return public.fm_err('cota'); end if;
  update public.mk_daily d set vol=d.vol+p_price where d.user_id=v_u and d.day=current_date;
  delete from public.fm_anim where user_id=v_u and u=p_u;
  insert into public.mk_an(seller,u,aid,tr,sx,snap,price,req,expires)
  values(v_u,v_an.u,v_an.id,v_an.tr,v_an.sx,to_jsonb(v_an),p_price,p_req,now()+interval '48 hours') returning id into v_id;
  perform public.fm_aud(v_u,'mkan_create',jsonb_build_object('id',v_id,'a',v_an.id,'tr',v_an.tr,'p',p_price));
  return public.fm_save(v_s,p_req,'mkan_create',0,0,jsonb_build_object('id',v_id,'u',v_an.u,'p',p_price),jsonb_build_object('id',v_id,'lay',public.fm_lay_j(v_s)));
end $f$;

create or replace function public.mk_an_cancel(p_req uuid, p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; o public.mk_an;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  select * into o from public.mk_an where id=p_id and seller=v_u for update;
  if not found then return public.fm_err('none'); end if;
  if o.st<>'open' then return public.fm_err('fechado'); end if;
  update public.mk_an set st='cancel', closed=now() where id=o.id;
  insert into public.fm_pend(u,user_id,id,sx,tr,ad,t,src)
  values(o.u,v_u,o.aid,o.sx,o.tr,(o.snap->>'ad')::bigint,coalesce((o.snap->>'t')::bigint,public.fm_now()),'mk_back');
  return public.fm_save(v_s,p_req,'mkan_cancel',0,0,jsonb_build_object('id',o.id,'u',o.u),jsonb_build_object('lay',public.fm_lay_j(v_s)));
end $f$;

create or replace function public.mk_an_buy(p_req uuid, p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state; v_prev jsonb; v_c jsonb; o public.mk_an; v_net bigint; v_vol bigint;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  v_prev:=public.fm_prev(v_u,p_req); if v_prev is not null then return v_prev; end if;
  perform public.fm_rl(v_u,'mkan',20,60);
  v_c:=public.fm_cfgv('breed');
  if public.fm_level(v_s.xp)<(v_c->>'mklv')::int then return public.fm_err('nivel'); end if;
  select * into o from public.mk_an where id=p_id for update;
  if not found then return public.fm_err('none'); end if;
  if o.st<>'open' or o.expires<=now() then return public.fm_err('indisp'); end if;
  if o.seller=v_u then return public.fm_err('proprio'); end if;
  if v_s.coins<o.price then return public.fm_err('coins'); end if;
  insert into public.mk_daily(user_id,day,vol) values(v_u,current_date,0) on conflict do nothing;
  select d.vol into v_vol from public.mk_daily d where d.user_id=v_u and d.day=current_date for update;
  if v_vol+o.price>5000000 then return public.fm_err('cota'); end if;
  update public.mk_daily d set vol=d.vol+o.price where d.user_id=v_u and d.day=current_date;
  v_s.coins:=v_s.coins-o.price; v_s.st:=public.fm_st_add(v_s.st,'spent',o.price);
  v_net:=floor(o.price*0.95)::bigint;
  perform public.mk_boxadd(o.seller,v_net,v_net,null,0);
  update public.mk_an set st='sold', buyer=v_u, closed=now() where id=o.id;
  insert into public.fm_pend(u,user_id,id,sx,tr,ad,t,src) values(o.u,v_u,o.aid,o.sx,o.tr,null,public.fm_now(),'mk');
  insert into public.mk_trades(item,qty,price,buyer,seller) values('an:'||o.aid||':'||o.tr,1,o.price::int,v_u,o.seller);
  perform public.fm_aud(v_u,'mkan_buy',jsonb_build_object('id',o.id,'seller',o.seller,'p',o.price));
  return public.fm_save(v_s,p_req,'mkan_buy',-o.price,0,jsonb_build_object('id',o.id,'u',o.u,'p',o.price),jsonb_build_object('lay',public.fm_lay_j(v_s)));
end $f$;

create or replace function public.mk_an_list()
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare v_u uuid:=auth.uid(); v_s public.fm_state;
begin
  if v_u is null then raise exception 'auth'; end if;
  v_s:=public.fm_lock(v_u);
  perform public.mk_an_sweep(v_u);
  return jsonb_build_object('ok',true,
    'list',coalesce((select jsonb_agg(jsonb_build_object('id',id,'a',aid,'tr',tr,'sx',sx,'p',price,'exp',extract(epoch from expires)*1000,'mine',seller=v_u) order by aid,tr desc,price)
             from (select * from public.mk_an where st='open' and expires>now() order by created desc limit 300) z),'[]'::jsonb),
    'mine',coalesce((select jsonb_agg(jsonb_build_object('id',id,'a',aid,'tr',tr,'sx',sx,'p',price,'st',st,'at',extract(epoch from coalesce(closed,created))*1000) order by id desc)
             from (select * from public.mk_an where seller=v_u and (st='open' or closed>now()-interval '7 days') order by id desc limit 30) z),'[]'::jsonb),
    'pend',public.fm_pend_j(v_u));
end $f$;

-- limpeza diária também devolve anúncios de animais vencidos
create or replace function kht_backup.limpeza() returns void language sql security definer set search_path to 'public' as $f$
  delete from public.fm_op where created<now()-interval '7 days';
  delete from public.mk_ops where created<now()-interval '7 days';
  delete from public.fm_log where at<now()-interval '30 days';
  delete from public.fm_rate where w<floor(extract(epoch from now())/3600)-48;
  select public.mk_an_sweep(null);
$f$;

-- ===== permissões: só o jogador logado chama as funções de jogo =====
revoke all on function public.fm_breed_start(uuid,integer,integer,uuid,uuid), public.fm_breed_claim(uuid,bigint), public.fm_pend_place(uuid,uuid,integer,integer,integer),
  public.mk_an_create(uuid,uuid,bigint), public.mk_an_cancel(uuid,bigint), public.mk_an_buy(uuid,bigint), public.mk_an_list() from public, anon;
grant execute on function public.fm_breed_start(uuid,integer,integer,uuid,uuid), public.fm_breed_claim(uuid,bigint), public.fm_pend_place(uuid,uuid,integer,integer,integer),
  public.mk_an_create(uuid,uuid,bigint), public.mk_an_cancel(uuid,bigint), public.mk_an_buy(uuid,bigint), public.mk_an_list() to authenticated;
revoke all on function public.mk_an_sweep(uuid), public.fm_brd_j(uuid), public.fm_pend_j(uuid), public.fm_an_j(uuid), public.fm_tmult(integer), public.fm_sellf(integer),
  public.fm_an_fill(jsonb) from public, anon, authenticated;
