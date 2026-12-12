-- Testes do cruzamento: rodam com 2 jogadores de teste e DESFAZEM tudo no final (raise exception com o relatório).
create or replace function kht_backup.t_cruzamento() returns void language plpgsql security definer set search_path to 'public' as $f$
declare
  a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); rr jsonb; rep jsonb:='{}'::jsonb; cx int; cy int; i int; n int; nm int:=0; nevo int:=0; c0 bigint; c1 bigint;
  um uuid; uf uuid; bid bigint; kid uuid; v public.fm_anim; nt int:=0; nok int:=0; fails text[]:='{}';
  begin
  insert into auth.users(id,email,aud,role,instance_id) values(a,'t_'||a||'@teste.kht','authenticated','authenticated','00000000-0000-0000-0000-000000000000'),
                                                          (b,'t_'||b||'@teste.kht','authenticated','authenticated','00000000-0000-0000-0000-000000000000');
  insert into public.fm_state select (jsonb_populate_record(null::public.fm_state, to_jsonb(s)||jsonb_build_object('user_id',a,'coins',5000000,'xp',50000000))).* from public.fm_state s limit 1;
  insert into public.fm_state select (jsonb_populate_record(null::public.fm_state, to_jsonb(s)||jsonb_build_object('user_id',b,'coins',5000000,'xp',50000000))).* from public.fm_state s limit 1;

  perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'role','authenticated')::text,true);
  perform set_config('request.jwt.claim.sub',a::text,true);

  -- acha um lugar 5x5 livre e coloca o Centro
  select gx,gy into cx,cy from generate_series(0,40) gx, generate_series(0,40) gy, public.fm_state s
   where s.user_id=a and public.fm_area_ok(s,gx,gy,5,5,0) order by gy,gx limit 1;
  rr:=public.fm_place_deco(gen_random_uuid(),'centro',cx,cy,0,false,1);
  nt:=nt+1; if coalesce((rr->>'ok')::boolean,true) and exists(select 1 from fm_dec where user_id=a and id='centro') then nok:=nok+1; else fails:=fails||('centro: '||rr::text); end if;
  rep:=rep||jsonb_build_object('centro_xy',jsonb_build_array(cx,cy));

  -- animais de teste soltos no mapa (fora do Centro)
  insert into fm_anim(user_id,x,y,id,t,u,sx,tr,ad) values
   (a,cx+6,cy,'galinha',0,gen_random_uuid(),'m',1,null),(a,cx+6,cy+1,'galinha',0,gen_random_uuid(),'f',1,null),
   (a,cx+7,cy,'vaca',0,gen_random_uuid(),'f',1,null),(a,cx+7,cy+1,'galinha',0,gen_random_uuid(),'f',2,null),
   (a,cx+8,cy,'galinha',0,gen_random_uuid(),'m',5,null),(a,cx+8,cy+1,'galinha',0,gen_random_uuid(),'f',5,null),
   (a,cx+9,cy,'galinha',0,gen_random_uuid(),'f',1,null),(a,cx+9,cy+1,'galinha',0,gen_random_uuid(),'m',1,public.fm_now()+999999999),
   (a,cx+10,cy,'galinha',0,gen_random_uuid(),'m',4,null),(a,cx+10,cy+1,'galinha',0,gen_random_uuid(),'f',4,null),
   (a,cx+11,cy,'galinha',0,gen_random_uuid(),'m',2,null),(a,cx+11,cy+1,'galinha',0,gen_random_uuid(),'f',2,null);
  select u into um from fm_anim where user_id=a and x=cx+6 and y=cy; select u into uf from fm_anim where user_id=a and x=cx+6 and y=cy+1;

  -- 2,3,4,5: bloqueios de espécie, tier, sexo, T5, bebê
  rr:=public.fm_breed_start(gen_random_uuid(),cx,cy,um,(select u from fm_anim where user_id=a and x=cx+7 and y=cy));
  nt:=nt+1; if rr->>'err' in ('raca','sexo') then nok:=nok+1; else fails:=fails||('especie: '||rr::text); end if;
  rr:=public.fm_breed_start(gen_random_uuid(),cx,cy,um,(select u from fm_anim where user_id=a and x=cx+7 and y=cy+1));
  nt:=nt+1; if rr->>'err'='tier' then nok:=nok+1; else fails:=fails||('tier: '||rr::text); end if;
  rr:=public.fm_breed_start(gen_random_uuid(),cx,cy,uf,(select u from fm_anim where user_id=a and x=cx+9 and y=cy));
  nt:=nt+1; if rr->>'err'='sexo' then nok:=nok+1; else fails:=fails||('sexo: '||rr::text); end if;
  rr:=public.fm_breed_start(gen_random_uuid(),cx,cy,(select u from fm_anim where user_id=a and x=cx+8 and y=cy),(select u from fm_anim where user_id=a and x=cx+8 and y=cy+1));
  nt:=nt+1; if rr->>'err'='t5' then nok:=nok+1; else fails:=fails||('t5: '||rr::text); end if;
  rr:=public.fm_breed_start(gen_random_uuid(),cx,cy,(select u from fm_anim where user_id=a and x=cx+9 and y=cy+1),(select u from fm_anim where user_id=a and x=cx+9 and y=cy));
  nt:=nt+1; if rr->>'err'='baby' then nok:=nok+1; else fails:=fails||('bebe cruza: '||rr::text); end if;

  -- 1: cruzamento válido, taxa cobrada, pais indisponíveis
  select coins into c0 from fm_state where user_id=a;
  rr:=public.fm_breed_start('11111111-1111-1111-1111-111111111111',cx,cy,um,uf); bid:=(rr->>'id')::bigint;
  select coins into c1 from fm_state where user_id=a;
  nt:=nt+1; if bid is not null and c0-c1=75 and (select count(*) from fm_anim where user_id=a and u in (um,uf) and bs='breed')=2 then nok:=nok+1; else fails:=fails||('start: '||rr::text||' taxa='||(c0-c1)); end if;
  -- idempotência (mesmo pedido) e dois cruzamentos ao mesmo tempo
  rr:=public.fm_breed_start('11111111-1111-1111-1111-111111111111',cx,cy,um,uf);
  nt:=nt+1; if (rr->>'id')::bigint=bid and (select count(*) from fm_breed where user_id=a)=1 then nok:=nok+1; else fails:=fails||('idem start: '||rr::text); end if;
  rr:=public.fm_breed_start(gen_random_uuid(),cx,cy,(select u from fm_anim where user_id=a and x=cx+11 and y=cy),(select u from fm_anim where user_id=a and x=cx+11 and y=cy+1));
  nt:=nt+1; if rr->>'err'='slot' then nok:=nok+1; else fails:=fails||('slot: '||rr::text); end if;
  -- pai em cruzamento não pode ser vendido, movido para construção, anunciado, nem coletar
  rr:=public.fm_remove(gen_random_uuid(),'a',cx+6,cy);
  nt:=nt+1; if rr->>'err'='breeding' then nok:=nok+1; else fails:=fails||('vender pai: '||rr::text); end if;
  rr:=public.mk_an_create(gen_random_uuid(),um,100);
  nt:=nt+1; if rr->>'err'='breeding' then nok:=nok+1; else fails:=fails||('anunciar pai: '||rr::text); end if;
  rr:=public.fm_remove(gen_random_uuid(),'d',cx,cy);
  nt:=nt+1; if rr->>'err'='breeding' then nok:=nok+1; else fails:=fails||('remover centro: '||rr::text); end if;
  -- 6: tempo de reprodução
  nt:=nt+1; if (select t1-t0 from fm_breed where id=bid)=3600000 then nok:=nok+1; else fails:=fails||'tempo T1->T2'; end if;
  rr:=public.fm_breed_claim(gen_random_uuid(),bid);
  nt:=nt+1; if rr->>'err'='notready' then nok:=nok+1; else fails:=fails||('claim cedo: '||rr::text); end if;
  -- 9,11,13: nascimento obrigatório, pais liberados, filhote bebê
  update fm_breed set t1=public.fm_now()-1000 where id=bid;
  rr:=public.fm_breed_claim('22222222-2222-2222-2222-222222222222',bid); kid:=(rr->'res'->>'u')::uuid;
  nt:=nt+1; if kid is not null and (select count(*) from fm_anim where u=kid)+(select count(*) from fm_pend where u=kid)=1 then nok:=nok+1; else fails:=fails||('nasceu: '||rr::text); end if;
  nt:=nt+1; if (select count(*) from fm_anim where u in (um,uf) and bs is null)=2 then nok:=nok+1; else fails:=fails||'pais liberados'; end if;
  nt:=nt+1; if (select ad from fm_anim where u=kid)>public.fm_now() then nok:=nok+1; else fails:=fails||'filhote bebe'; end if;
  nt:=nt+1; if (select ad-(select t1 from fm_breed where id=bid) from fm_anim where u=kid)=(case when (rr->'res'->>'tr')::int=2 then 3600000 else 900000 end) then nok:=nok+1; else fails:=fails||'tempo de crescimento'; end if;
  -- claim repetido não duplica
  rr:=public.fm_breed_claim(gen_random_uuid(),bid);
  nt:=nt+1; if (rr->'res'->>'u')::uuid=kid and (select count(*) from fm_anim where user_id=a)=13 then nok:=nok+1; else fails:=fails||('claim duplo: '||rr::text); end if;
  -- 16,17,18: bebê não produz, não cruza, não vende, não vai ao mercado
  select * into v from fm_anim where u=kid;
  update fm_anim set t=0 where u=kid;
  rr:=public.fm_animal_collect(gen_random_uuid(),v.x,v.y);
  nt:=nt+1; if rr->>'err'='baby' then nok:=nok+1; else fails:=fails||('bebe produz: '||rr::text); end if;
  rr:=public.fm_remove(gen_random_uuid(),'a',v.x,v.y);
  nt:=nt+1; if rr->>'err'='baby' then nok:=nok+1; else fails:=fails||('bebe vende: '||rr::text); end if;
  rr:=public.mk_an_create(gen_random_uuid(),kid,1000);
  nt:=nt+1; if rr->>'err'='baby' then nok:=nok+1; else fails:=fails||('bebe mercado: '||rr::text); end if;
  -- 12: pais podem cruzar de novo
  delete from fm_rate where user_id=a;
  rr:=public.fm_breed_start(gen_random_uuid(),cx,cy,um,uf);
  nt:=nt+1; if rr->>'id' is not null then nok:=nok+1; else fails:=fails||('reusar pais: '||rr::text); end if;
  update fm_breed set t1=public.fm_now()-1000 where id=(rr->>'id')::bigint;
  rr:=public.fm_breed_claim(gen_random_uuid(),(rr->>'id')::bigint);

  -- 8: T4 com evolução garantida vira T5, nunca T6
  delete from fm_rate where user_id=a;
  rr:=public.fm_breed_start(gen_random_uuid(),cx,cy,(select u from fm_anim where user_id=a and x=cx+10 and y=cy),(select u from fm_anim where user_id=a and x=cx+10 and y=cy+1));
  update fm_breed set t1=public.fm_now()-1000, roll=jsonb_set(roll,'{evo}','true') where id=(rr->>'id')::bigint;
  nt:=nt+1; if (select t1-t0 from fm_breed where id=(rr->>'id')::bigint)<=86400000 then nok:=nok+1; else fails:=fails||'tempo T4->T5'; end if;
  rr:=public.fm_breed_claim(gen_random_uuid(),(rr->>'id')::bigint);
  nt:=nt+1; if (rr->'res'->>'tr')::int=5 and not exists(select 1 from fm_anim where tr>5) then nok:=nok+1; else fails:=fails||('t5 max: '||rr::text); end if;
  -- 14,19: crescimento do T5 é 24h
  nt:=nt+1; if ((rr->'res'->>'ad')::bigint - (select t1 from fm_breed where id=(select max(id) from fm_breed where user_id=a)))=86400000 then nok:=nok+1; else fails:=fails||'crescimento T5'; end if;
  -- 15,19: depois do tempo (offline), vira adulto sozinho; 21: T5 produz 10x
  kid:=(rr->'res'->>'u')::uuid;
  update fm_anim set ad=public.fm_now()-1000, t=0 where u=kid; select * into v from fm_anim where u=kid;
  select coins into c0 from fm_state where user_id=a;
  rr:=public.fm_animal_collect(gen_random_uuid(),v.x,v.y);
  select coins into c1 from fm_state where user_id=a;
  nt:=nt+1; if (rr->>'n')::int=10 and (not coalesce((rr->>'hg')::boolean,false) and c1-c0=600 or coalesce((rr->>'hg')::boolean,false)) then nok:=nok+1; else fails:=fails||('t5 10x: '||rr::text||' '||(c1-c0)); end if;
  -- 20: T5 adulto nunca cruza
  rr:=public.fm_breed_start(gen_random_uuid(),cx,cy,kid,(select u from fm_anim where user_id=a and x=cx+8 and y=cy+1));
  nt:=nt+1; if rr->>'err' in ('t5','sexo') then nok:=nok+1; else fails:=fails||('t5 adulto cruza: '||rr::text); end if;

  -- 7,10: 300 cruzamentos T1: chance ~50% e sexo ~50%
  n:=300;
  for i in 1..n loop
    delete from fm_rate where user_id=a;
    update fm_state set coins=5000000 where user_id=a;
    rr:=public.fm_breed_start(gen_random_uuid(),cx,cy,um,uf);
    update fm_breed set t1=public.fm_now()-1 where id=(rr->>'id')::bigint;
    rr:=public.fm_breed_claim(gen_random_uuid(),(rr->>'id')::bigint);
    if rr->'res'->>'sx'='m' then nm:=nm+1; end if;
    if (rr->'res'->>'evo')::boolean then nevo:=nevo+1; end if;
    delete from fm_anim where u=(rr->'res'->>'u')::uuid; delete from fm_pend where u=(rr->'res'->>'u')::uuid;
  end loop;
  rep:=rep||jsonb_build_object('machos_de_300',nm,'evoluiu_de_300',nevo);
  nt:=nt+1; if nm between 105 and 195 then nok:=nok+1; else fails:=fails||('sexo 50/50: '||nm); end if;
  nt:=nt+1; if nevo between 105 and 195 then nok:=nok+1; else fails:=fails||('chance 50%: '||nevo); end if;

  -- 22,23,24: mercado — T1 bloqueado, T2 vende para outro jogador, animal anunciado sai do vendedor
  rr:=public.mk_an_create(gen_random_uuid(),(select u from fm_anim where user_id=a and x=cx+9 and y=cy),100);
  nt:=nt+1; if rr->>'err'='tier1' then nok:=nok+1; else fails:=fails||('t1 mercado: '||rr::text); end if;
  select * into v from fm_anim where user_id=a and x=cx+7 and y=cy+1; -- galinha T2 fêmea
  rr:=public.mk_an_create(gen_random_uuid(),v.u,50);
  nt:=nt+1; if rr->>'err'='preco' then nok:=nok+1; else fails:=fails||('preco baixo: '||rr::text); end if;
  rr:=public.mk_an_create(gen_random_uuid(),v.u,200); bid:=(rr->>'id')::bigint;
  nt:=nt+1; if bid is not null and not exists(select 1 from fm_anim where u=v.u) then nok:=nok+1; else fails:=fails||('anunciar t2: '||rr::text); end if;
  rr:=public.mk_an_buy(gen_random_uuid(),bid);
  nt:=nt+1; if rr->>'err'='proprio' then nok:=nok+1; else fails:=fails||('comprar proprio: '||rr::text); end if;
  perform set_config('request.jwt.claims',jsonb_build_object('sub',b,'role','authenticated')::text,true);
  perform set_config('request.jwt.claim.sub',b::text,true);
  rr:=public.mk_an_buy(gen_random_uuid(),bid);
  nt:=nt+1; if (select count(*) from fm_pend where user_id=b and u=v.u and sx=v.sx and tr=v.tr)=1 and (select coins from mk_box where user_id=a)=190 then nok:=nok+1; else fails:=fails||('compra: '||rr::text); end if;
  rr:=public.mk_an_buy(gen_random_uuid(),bid);
  nt:=nt+1; if rr->>'err'='indisp' and (select count(*) from fm_pend where u=v.u)=1 then nok:=nok+1; else fails:=fails||('compra dupla: '||rr::text); end if;
  -- comprador coloca o animal no mapa com a mesma identidade
  select gx,gy into cx,cy from generate_series(0,40) gx, generate_series(0,40) gy, public.fm_state s where s.user_id=b and public.fm_area_ok(s,gx,gy,1,1,0) order by gy,gx limit 1;
  rr:=public.fm_pend_place(gen_random_uuid(),v.u,cx,cy,0);
  nt:=nt+1; if exists(select 1 from fm_anim where user_id=b and u=v.u and tr=2) and not exists(select 1 from fm_pend where u=v.u) then nok:=nok+1; else fails:=fails||('colocar: '||rr::text); end if;

  -- 25: nenhum animal duplicado em lugar nenhum
  nt:=nt+1; if (select count(*)-count(distinct u) from (select u from fm_anim union all select u from fm_pend union all select u from mk_an where st='open'
      union all select (e->>'u')::uuid from fm_dec d, jsonb_array_elements(case when jsonb_typeof(d.extra->'an')='array' then d.extra->'an' else '[]' end) e) z)=0 then nok:=nok+1; else fails:=fails||'duplicados'; end if;

  -- 28: compatibilidade — carga da fazenda traz os campos novos
  rr:=public.fm_get();
  nt:=nt+1; if rr ? 'brd' and rr ? 'pend' and (rr->'animals'->0) ? 'sx' then nok:=nok+1; else fails:=fails||'fm_get'; end if;

  raise exception 'RELATORIO %', jsonb_build_object('total',nt,'ok',nok,'falhas',to_jsonb(fails))||rep;
end $f$;
