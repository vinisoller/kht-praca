/* ---------- Etapa 2B: recompensas (missões, baú, check-in, conquistas, jornada, coleção, colmeia) no servidor ---------- */
(function(){var E=SV.ERR;
E.noquest='Missão não encontrada.';E.claimed='Isto já foi resgatado.';E.done='Isto já foi feito hoje.';E.noach='Conquista não encontrada.';E.nothing='Não há nada para resgatar agora.';E.nopage='Página não encontrada.';E.noms='Marco não encontrado.';E.nohive='Colmeia não encontrada.';E.notcur='Esta ainda não é a missão atual.';})();
/* o servidor devolve vazio para o que ainda não existe: deixa tudo no formato que as telas esperam */
SV.norm=function(){
  if(!SV.on)return;
  S.enc=(S.enc&&typeof S.enc==='object')?S.enc:{};S.enc.pg=S.enc.pg||{};S.enc.ms=S.enc.ms||{};
  S.pg=(S.pg&&typeof S.pg==='object')?S.pg:{};S.pg.c=S.pg.c||{};
  S.ach=S.ach||{};S.col=S.col||{};S.ck=S.ck||{};S.lg=S.lg||{};S.pk=S.pk||0;
  if(!S.q||!S.q.list)S.q={day:'',list:[],chest:false};
  if(!S.wq||!S.wq.list)S.wq={wk:'',list:[],claimed:false};
};
SV.norm();
/* relógio do jogo = relógio do servidor (São Paulo): é ele que decide o dia, a semana e o mês dos resgates */
var NOWF=null;
function nowD(){
  if(SV.on){
    try{
      NOWF=NOWF||new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
      var p=NOWF.format(new Date(Date.now()+KHT.fm.skew));
      return new Date(+p.slice(0,4),+p.slice(5,7)-1,+p.slice(8,10),+p.slice(11,13),+p.slice(14,16),+p.slice(17,19));
    }catch(e){}
  }
  return new Date();
}
SV.rewFx=function(r,lv){
  r=r||{};sfx('claim');buzz([15,30,15]);rewardFx(r);if(lv)levelFx(level().l);
};
/* precisa pedir as missões de hoje ao servidor? (virou o dia ou a semana, ou ainda não vieram) */
SV.qNeed=function(){
  var n=Date.now();
  if(S.q&&S.q.list&&S.q.list.length&&S.q.day===today()&&S.wq&&S.wq.list&&S.wq.list.length&&S.wq.wk===weekKey())return false;
  if(n-(SV.qt||0)<8000)return false;
  SV.qt=n;return true;
};
SV.claimQuest=function(i){
  var k='q'+i;if(SV.bz[k])return;SV.bz[k]=1;
  SV.act('fm_quest_claim',{p_i:i},function(j){
    SV.bz[k]=0;var rw=j.rw||{};
    sfx('claim');rewardFx({c:rw.c},1);
    say('Recompensa: +'+rw.c+' Koins, +'+rw.xp+' XP.'+(j.lvUp?' Subiu para o nível '+level().l+'!':''));
    openToday();
  },function(){SV.bz[k]=0});
};
SV.chestTxt=function(r){
  var t=r.t;
  if(t==='pla'){var c=crop(r.crop);return (r.items&&r.items.length)?c.e+' '+r.n+'× '+c.n+' <small>(no estoque do galpão)</small>':c.e+' '+r.n+'× '+c.n+' <small>vendidas por</small> 🪙 '+r.c}
  if(t==='dec')return DECO[r.deco].e+' '+DECO[r.deco].n+' <small>(decoração)</small>';
  if(t==='rou'){var it=itemById(r.cloth);return '👕 '+(it?it.n:'Roupa nova')+' <small>(roupa nova)</small>'}
  if(t==='adu'){var P=PROD[r.items[0][0].slice(2)];return P.e+' '+P.n+' ×'+r.items[0][1]}
  if(t==='pk')return '💵 '+r.pk+' PKoin';
  return '🪙 '+r.c+' Koins';
};
/* o sorteio do baú acontece no servidor; a roleta só mostra o resultado que ele devolveu */
SV.chest=function(){
  if(SV.bz.chest)return;SV.bz.chest=1;
  SV.act('fm_chest',{p_g:S.g||'f'},function(j){
    SV.bz.chest=0;var rw=j.rw||{};
    var r={t:rw.t,c:rw.c||0,xp:rw.xp||0,items:rw.items||[],deco:rw.deco,cloth:rw.cloth,pk:rw.pk,crop:rw.crop,n:rw.n};
    r.txt=SV.chestTxt(r);
    if(r.deco){S.stor=S.stor||[];S.stor.push({id:r.deco})}
    chestShow(r,!!j.lvUp);
  },function(){SV.bz.chest=0});
};
SV.claimWeekly=function(){
  if(SV.bz.wk)return;SV.bz.wk=1;
  SV.act('fm_wq_claim',{p_g:S.g||'f'},function(j){
    SV.bz.wk=0;SV.rewFx(j.rw,j.lvUp);showRew('Baú da semana aberto!',j.rw,function(){openToday()});
  },function(){SV.bz.wk=0});
};
SV.claimDaily=function(){
  if(SV.bz.ck)return;SV.bz.ck=1;
  SV.act('fm_checkin',{p_g:S.g||'f'},function(j){
    SV.bz.ck=0;var r=j.rw||{},cb=DAILYCB;DAILYCB=null;
    SV.rewFx(r,j.lvUp);showRew('Check-in do dia '+(r.n||'')+'!',r,cb);
  },function(){SV.bz.ck=0});
};
SV.pgClaim=function(m){
  if(SV.bz.pg)return;SV.bz.pg=1;
  SV.act('fm_pg_claim',{p_id:m.id,p_g:S.g||'f'},function(j){
    SV.bz.pg=0;var fin=!!j.fin;
    SV.rewFx(j.rw,j.lvUp);
    showRew(fin?'Jornada completa! Você é um Mestre da Fazenda!':'Missão concluída: '+m.t+'!',j.rw,function(){if(fin)openQuests();else openProg()});
  },function(){SV.bz.pg=0});
};
SV.claimEncPage=function(p){
  if(SV.bz.ep)return;SV.bz.ep=1;
  SV.act('fm_enc_page_claim',{p_id:p.id,p_g:S.g||'f'},function(j){
    SV.bz.ep=0;SV.rewFx(j.rw,j.lvUp);showRew('Página completa: '+p.t+'!',j.rw,function(){openStats('e')});
  },function(){SV.bz.ep=0});
};
SV.claimEncMs=function(pct){
  if(SV.bz.em)return;SV.bz.em=1;
  SV.act('fm_enc_ms_claim',{p_pct:pct,p_g:S.g||'f'},function(j){
    SV.bz.em=0;SV.rewFx(j.rw,j.lvUp);showRew('Marco de '+pct+'% da enciclopédia!',j.rw,function(){openStats('e')});
  },function(){SV.bz.em=0});
};
/* conquistas: uma (k) ou todas (all). O servidor confere a meta e paga todos os níveis liberados */
SV.claimAch=function(k,all){
  if(SV.bz.ach)return 0;SV.bz.ach=1;
  SV.act('fm_ach_claim',{p_k:all?null:k},function(j){
    SV.bz.ach=0;sfx('claim');rewardFx({c:j.gn},1);
    var a=!all&&achList().filter(function(x){return x.k===k})[0],ti=a&&j.ach?(j.ach[k]||1)-1:-1;
    if(a&&j.n===1&&a.names[ti])say('🏅 '+a.names[ti]+' ('+TIERS[ti].n+'): +'+j.gn+' Koins, +'+j.gxp+' XP.'+(j.lvUp?' Subiu para o nível '+level().l+'!':''));
    else say('🏅 '+j.n+' conquista'+(j.n>1?'s':'')+' resgatada'+(j.n>1?'s':'')+': +'+j.gn+' Koins, +'+j.gxp+' XP.'+(j.lvUp?' Subiu para o nível '+level().l+'!':''));
    if(j.lvUp)levelFx(level().l);
    openStats('c');
  },function(){SV.bz.ach=0;openStats('c')});
  return 0;
};
SV.hive=function(d){
  var kb='h'+d.x+','+d.y;if(SV.bz[kb])return;SV.bz[kb]=1;
  SV.act('fm_hive_collect',{p_x:d.x,p_y:d.y},function(j){
    SV.bz[kb]=0;
    var k=j.k,P=PROD[k],hg=!!j.hg,gold=j.gn||0,xp=j.gxp||0,extra=j.extra||[],tx=[P.e+' '+P.n];
    extra.forEach(function(e){tx.push(PROD[e].e+' '+PROD[e].n)});
    d.t=SV.T(j.t);colAdd('p:'+k);extra.forEach(function(e){colAdd('p:'+e)});
    var o=fp(d),sc=w2s(d.x+o.w/2,.9,d.y+o.h/2);
    floatText(hg?'+'+xp+' XP':'+'+gold+' 🪙 <small>+'+xp+' XP</small>',sc.x,sc.y,'#ffd93b');
    burst(sc.x,sc.y+10,['#ffd93b','#fff3a0','#ffb300'],extra.length?14:8,extra.length?56:36);
    if(hg)itemFly('<span style="font-size:24px">'+P.e+'</span>',sc.x,sc.y);else coinsFly(sc.x,sc.y,Math.min(7,2+Math.floor(Math.log10(gold+1)*1.6)));
    sfx('harvest');buzz([12,30,12]);
    say('🐝 '+tx.join(' + ')+(hg?' guardado no galpão: +':' coletado: +'+gold+' Koins, +')+xp+' XP.');
    if(j.lvUp){lvlUpShow()}
  },function(){SV.bz[kb]=0});
};
/* --- plantar --- */
SV.plant=function(p,id){
  var c=crop(id),key=p.x+','+p.y;
  if(c.tree){say('Árvores são plantadas direto no chão: compre na loja (aba Plantas).');return false}
  if(c.lvl>level().l){say('Você precisa do nível '+c.lvl+' para plantar '+c.n+'.');return false}
  if(SV.bz[key])return true;
  if(p.c)return false;
  if(S.coins<c.cost){say('Koins insuficientes para '+c.n+'.');return false}
  SV.bz[key]=1;
  S.coins-=c.cost;p.c=c.id;p.t=Date.now();p.d=0;p.b=0;p.pn=0;p.fz=0;qAdd('plant',1);fxPlant(p,c);hud();
  SV.call('fm_plant',{p_req:SV.uuid(),p_x:p.x,p_y:p.y,p_crop:id}).then(function(j){
    SV.bz[key]=0;
    if(!j||!j.ok){p.c=null;p.t=0;S.coins+=c.cost;hud();SV.err(j);return}
    SV.plot(p,j.plot);var pa=j.prest;
    say(j.prestUp?(pa>=4?'🏆 Prestígio máximo em '+c.n+'! Troféu dourado liberado: Loja > Decoração > Troféus.':'⭐ Prestígio '+pa+' em '+c.n+'! Mais lucro e menos tempo.'):c.n+' plantada! Prestígio '+pa+(pa<4?' · '+S.pr[c.id]+'/'+PTH[pa]:' (máx.)'));
    save();hud();
  });
  return true;
};
/* --- colher --- */
SV.harvest=function(p){
  var key=p.x+','+p.y;if(SV.bz[key]||!p.c)return 0;SV.bz[key]=1;
  var id=p.c,c=crop(id);pAct('harvest',id,p.x,p.y,p.tree);tutAdv(2);
  SV.call('fm_harvest',{p_req:SV.uuid(),p_x:p.x,p_y:p.y}).then(function(j){
    SV.bz[key]=0;
    if(!j||!j.ok){if(j&&j.err==='notready'&&j.left){say('Ainda faltam '+fmtDur(j.left)+'.');SV.refresh()}else SV.err(j);return}
    SV.plot(p,j.plot);
    var xp=j.gxp,gn=j.gn,units=j.units,golden=j.golden,hasG=j.hg,tags=[];
    if(j.bee)tags.push('🐝 Polinização: +1 unidade!');
    if(j.worm)tags.push(stockIcon('p:isca_minhoca',20)+' Você achou uma minhoca!');
    qAdd('harvest',1);qAdd('crop',1,id);ordAdd(id);colAdd('c:'+id);if(!hasG)qAdd('earn',gn);
    actT=performance.now();
    var s=w2s(p.x+.5,.9,p.y+.5);
    floatText(hasG?'+'+xp+' XP':'+'+gn+' 🪙 <small>+'+xp+' XP</small>',s.x,s.y,golden?'#ffd93b':'#cfff9a');
    floatText('<span style="display:inline-flex;align-items:center;gap:3px;font-size:1.15em;text-shadow:0 1px 3px #000,0 0 5px #000">+'+units+' '+cicon(id,24)+'</span>',s.x,s.y-30,'#ffffff');
    tags.forEach(function(t,i){setTimeout(function(){floatText(t,s.x,s.y-54,'#ffe27a')},180+i*240)});
    burst(s.x,s.y+10,golden?['#ffd93b','#fff3a0','#ffb300']:[CCOL[c.cat]||'#a6e22e','#ffe27a','#ffffff'],golden?22:12,golden?72:44);xpFly(s.x,s.y);
    if(hasG)itemFly(cicon(id,26),s.x,s.y);else coinsFly(s.x,s.y,Math.min(7,2+Math.floor(Math.log10(gn+1)*1.6)));
    sfx(golden?'gold':'harvest');buzz([12,30,12]);
    if(j.lvUp){levelFx(level().l);say('Subiu para o nível '+level().l+'! Novas sementes liberadas.')}
    save();hud();
  });
  return 0;
};
/* --- vender do galpão --- */
SV.sell=function(k,n,cb,par){
  var have=(S.inv&&S.inv[k])||0;n=Math.min(n,have);if(n<=0){if(cb)cb(0);return}
  SV.call('fm_sell',{p_req:SV.uuid(),p_key:k,p_n:n},par).then(function(j){
    if(!j||!j.ok){SV.err(j);if(cb)cb(0);return}
    qAdd('earn',j.gold);save();hud();if(cb)cb(j.gold);
  });
};
SV.sellAll=function(cb){
  var ks=Object.keys(S.inv||{}).filter(function(k){return S.inv[k]>0}),tot=0,left=ks.length;if(!left){cb(0);return}
  ks.forEach(function(k){SV.sell(k,S.inv[k],function(g){tot+=g;if(--left===0)cb(tot)},true)});
};
/* --- animais soltos --- */
SV.animal=function(an,a){
  var key='a'+an.x+','+an.y;if(SV.bz[key])return;SV.bz[key]=1;
  SV.call('fm_animal_collect',{p_req:SV.uuid(),p_x:an.x,p_y:an.y}).then(function(j){
    SV.bz[key]=0;
    if(!j||!j.ok){SV.err(j);return}
    an.t=SV.T(j.t);qAdd('animal',1);colAdd('a:'+an.id);if(!j.hg)qAdd('earn',j.gn);sfx('a:'+an.id);
    say(((j.n||1)>1?j.n+'× ':'')+a.prod+' '+a.pn+(j.hg?' guardado no galpão: +':' coletado: +'+j.gn+' Koins, +')+j.gxp+' XP.');
    if(j.lvUp)lvlUpShow();
    save();hud();
  });
};
/* --- animais dentro de construções --- */
SV.bldTap=function(d){
  var now=Date.now(),rdy=(d.an||[]).some(function(a){return (now-a.t)/1000>=ANIMALS[a.id].time});
  if(!rdy){quickMenu(d,{manage:true,store:true});return}
  var key='b'+d.x+','+d.y;if(SV.bz[key])return;SV.bz[key]=1;
  SV.call('fm_bld_collect',{p_req:SV.uuid(),p_x:d.x,p_y:d.y}).then(function(j){
    SV.bz[key]=0;
    if(!j||!j.ok){SV.err(j);return}
    var an0=d.an||[];d.an=(j.an||[]).map(function(a,i){var o=an0[i]||{id:a.id},nt=SV.T(a.t);if(o.t!==nt){qAdd('animal',1);colAdd('a:'+a.id)}o.id=a.id;o.t=nt;if(a.u){o.u=a.u;o.sx=a.sx;o.tr=a.tr||1}return o});
    if(!j.hg)qAdd('earn',j.gn);
    sfx('a:'+((d.an||[])[0]||{}).id);
    say(j.hg?'Coletou '+j.units+' produto(s) para o galpão: +'+j.gxp+' XP.'+(j.lvUp?' Subiu para o nível '+level().l+'!':''):'Coletou '+j.cnt+' produto(s): +'+j.gn+' Koins, +'+j.gxp+' XP.'+(j.lvUp?' Subiu para o nível '+level().l+'!':''));
    save();hud();
  });
};
/* --- oficinas --- */
SV.jobs=function(d,cb){
  var done=(d.jobs||[]).filter(jobDone);if(!done.length)return 0;
  var key='w'+d.x+','+d.y;if(SV.bz[key])return done.length;SV.bz[key]=1;
  SV.call('fm_jobs_collect',{p_req:SV.uuid(),p_x:d.x,p_y:d.y}).then(function(j){
    SV.bz[key]=0;
    if(!j||!j.ok){SV.err(j);return}
    d.jobs=(j.jobs||[]).map(function(q){var o={r:q.r,t:SV.T(q.t)};if(q.d)o.d=+q.d;return o});
    var names=(j.done||[]).map(function(id){return PROD[id].e});qAdd('ws',names.length);
    var o=fp(d),s=w2s(d.x+o.w/2,1.4,d.y+o.h/2);floatText('+'+j.gxp+' XP',s.x,s.y,'#cfff9a');itemFly('<span style="font-size:24px">'+names[0]+'</span>',s.x,s.y);
    sfx('harvest');buzz([12,30,12]);say(names.join(' ')+' guardado no galpão: +'+j.gxp+' XP.'+(j.lvUp?' Subiu para o nível '+level().l+'!':''));
    if(j.lvUp)levelFx(level().l);
    save();hud();if(cb)cb();
  });
  return done.length;
};
SV.produce=function(d,rid,quiet){
  var r=recOf(rid);d.jobs=d.jobs||[];
  if(d.jobs.length>=wsMax(d)){say('Todos os espaços estão ocupados.');return}
  if(!recCan(r)){say('Faltam ingredientes no estoque.');return}
  var key='p'+d.x+','+d.y+rid;if(SV.bz[key])return;SV.bz[key]=1;
  SV.call('fm_produce',{p_req:SV.uuid(),p_x:d.x,p_y:d.y,p_rid:rid}).then(function(j){
    SV.bz[key]=0;
    if(!j||!j.ok){SV.err(j);return}
    d.jobs=(j.jobs||[]).map(function(q){var o={r:q.r,t:SV.T(q.t)};if(q.d)o.d=+q.d;return o});d.last=j.last||rid;
    save();hud();sfx('plant');buzz(12);
    if(quiet)say(PROD[rid].e+' '+PROD[rid].n+' em produção.');else wsDialog(d,true);
  });
};
/* --- adubo --- */
SV.fert=function(p,id){
  var key=p.x+','+p.y;if(SV.bz[key])return;SV.bz[key]=1;
  SV.call('fm_fert',{p_req:SV.uuid(),p_x:p.x,p_y:p.y,p_id:id}).then(function(j){
    SV.bz[key]=0;
    if(!j||!j.ok){SV.err(j);return}
    SV.plot(p,j.plot);actT=performance.now();
    var sc=w2s(p.x+.5,.9,p.y+.5);floatText(PROD[id].e+' '+(id==='adubo_dourado'?'+50%':id==='adubo_magico'?'Pronta!':'Cresce mais rápido'),sc.x,sc.y,'#cfff9a');
    burst(sc.x,sc.y+10,['#a6e22e','#ffe27a','#ffffff'],10,40);sfx('plant');save();hud();
  });
};
/* --- pedidos --- */
SV.orders=function(cb){
  SV.call('fm_orders',{}).then(function(j){
    if(!j||!j.ok){SV.err(j);return}
    SV.ordApply(j);save();hud();if(cb)cb();
  });
};
SV.deliver=function(i){
  var o=S.ord[i];if(!ordDone(o))return;
  var key='o'+i;if(SV.bz[key])return;SV.bz[key]=1;
  SV.call('fm_order_deliver',{p_req:SV.uuid(),p_i:i}).then(function(j){
    SV.bz[key]=0;
    if(!j||!j.ok){SV.err(j);return}
    SV.ordApply(j);qAdd('order',1);qAdd('earn',j.gn);save();hud();
    sfx('gold');buzz([15,30,15]);rewardFx({c:j.gn},1);say(o.av+' '+o.nm+' agradece: +'+j.gn+' Koins, +'+j.gxp+' XP!'+(j.lvUp?' Subiu para o nível '+level().l+'!':''));
    if(j.lvUp)levelFx(level().l);
    openOrders();
  });
};
SV.weekly=function(){
  if(!S.wo||S.wo.done||!ordDone(S.wo.o))return;
  if(SV.bz.wk)return;SV.bz.wk=1;
  SV.call('fm_weekly_deliver',{p_req:SV.uuid()}).then(function(j){
    SV.bz.wk=0;
    if(!j||!j.ok){SV.err(j);return}
    SV.ordApply(j);qAdd('order',1);qAdd('earn',j.gn);save();hud();sfx('claim');buzz([15,30,15]);
    var r={c:j.gn,xp:j.gxp,items:j.rw};rewardFx(r);if(j.lvUp)levelFx(level().l);
    showRew('Pedido da semana entregue!',r,openOrders);
  });
};
SV.reroll=function(i){
  var o=S.ord[i];if(!o||!o.items||o.rr)return;
  if(ordDay().rr>=RRMAX){say('Você já trocou '+RRMAX+' pedidos hoje.');return}
  var key='r'+i;if(SV.bz[key])return;SV.bz[key]=1;
  SV.call('fm_order_reroll',{p_req:SV.uuid(),p_i:i}).then(function(j){
    SV.bz[key]=0;
    if(!j||!j.ok){SV.err(j);return}
    SV.ordApply(j);save();sfx('plant');var n=S.ord[i]||{};
    say('🎲 Novo pedido: '+(n.av||'')+' '+(n.nm||'')+'. Trocas hoje: '+S.od.rr+'/'+RRMAX+'.');openOrders();
  });
};
var SAYOK=/^(Faltam|Koins|Precisa|Você|Não|Nenhum|Esvazie|Venda|Limite|Espaço|Área|Tire|Todas|Acabou|Nada|Esta |Esse |Este |Evoluir|Colete|Compre|Alguns|A fazenda|O lago|Para remover|Árvores são|Digite|Escolha|Toque|Pá:|Mover vários|Cancelado|Tutorial pulado)|cheio\./;
function toastHtml(t){
  t=String(t==null?'':t).trim();var ic='';
  var mm=t.match(/^((?:\p{Extended_Pictographic}\uFE0F?\u200D?)+)\s*/u);if(mm){ic=mm[1];t=t.slice(mm[0].length)}
  var p=t.match(/^([^.!?]{3,90}[.!?])\s+([\s\S]+)$/),ti=p?p[1]:t,de=p?p[2]:'';
  if(!ic)ic=/isca|pesc|lagoa|peix|anzol/i.test(t)?'🎣':/n[ãa]o |precisa|falta|sem |cheio|acabou|bloquead|nível|erro/i.test(t)?'⚠️':/pronto|parab|conclu|sucesso|entreg|resgat|coletad|colhid|vendid|comprad|✔/i.test(t)?'✅':/koin|moeda|pre[çc]o|vender|comprar/i.test(t)?'🪙':'ℹ️';
  return '<i class="tic">'+ic+'</i><div class="ttx"><b>'+esc(ti)+'</b>'+(de?' <span>'+esc(de)+'</span>':'')+'</div>';
}
var msgT;function say(t){if(!SAYOK.test(String(t)))return;var m=document.getElementById('msg');m.innerHTML=toastHtml(t);m.className='show';clearTimeout(msgT);msgT=setTimeout(function(){m.className=''},3500)}
function plotAt(x,y){return S.plots.filter(function(p){return p.x===x&&p.y===y})[0]}
function dist(p){return Math.hypot(S.px-(p.x+.5),S.py-(p.y+.5))}
