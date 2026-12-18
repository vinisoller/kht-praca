/* ===== Missões dos NPCs da praça (história + diárias) ===== */
var MQ={d:null,cat:null,prog:{},inv:{},lv:1,skew:0,ld:0};
var MQNPC={
 marta:{nm:'Dona Marta',e:'👵',role:'Padeira da praça',g:'f',hr:{s:'coques',c:'castanho'},eq:{camisa:'camisa_manga_laranja',calca:'calca_jeans',calcado:'botina_marrom'},x:14.5,y:20.5,yaw:.7,hi:'Hoje a padaria precisa de uma mãozinha sua.'},
 beto:{nm:'Chef Beto',e:'👨‍🍳',role:'Chef do restaurante',g:'m',hr:{},eq:{camisa:'camiseta_azul',calca:'calca_cargo_verde',casaco:'colete_marrom'},x:20.5,y:16.8,yaw:-.7,hi:'A cozinha está a mil hoje! Pode me ajudar?'},
 tiao:{nm:'Vovô Tião',e:'🧓',role:'Velho fazendeiro',g:'m',hr:{},eq:{camisa:'camisa_manga_laranja',calca:'calca_cargo_verde',chapeu:'chapeu_palha_verde',luvas:'luvas_pretas'},x:17,y:18.2,yaw:.2,hi:'Tenho um servicinho para você, jovem.'}
};
var MQS={
 s1:['Primeira colheita','Minha padaria da praça anda vazia e sem ideias… Dizem que você acabou de chegar na fazenda! Que tal começar colhendo 10 plantas? Assim eu vejo se você leva jeito.'],
 s2:['Horta maior','Gostei do seu capricho! Mas uma horta pequena não alimenta uma cidade. Prepare 4 canteiros e a gente conversa de novo.'],
 s3:['Um galinheiro para o restaurante','Sou o Chef Beto, e meu restaurante vive atrás de ovos fresquinhos. Construa um galinheiro na sua fazenda e eu garanto que você terá um freguês fiel.'],
 s4:['Primeiros lucros','Cozinha boa se paga sozinha. Quero ver você ganhando 1.000 Koins com a sua produção; aí eu sei que posso confiar nos seus ingredientes.'],
 s5:['Uma casa de verdade','Já fui o maior fazendeiro desta região, sabia? Hoje só dou conselhos. O primeiro: ninguém é fazendeiro de verdade sem uma casa de campo para voltar no fim do dia.'],
 s6:['Mais terra','Terra é patrimônio, jovem! Expanda a sua fazenda uma vez e eu te passo um adubo especial que guardei para quem tem ambição.'],
 s7:['Safra grande','A padaria está lotada e o povo quer mais! Colha 100 plantas e eu te mostro o que consigo fazer com tanta fartura.'],
 s8:['Um galpão para guardar tudo','Meu estoque não aguenta mais as suas colheitas! Construa um galpão. Daqui para a frente eu vou querer encomendas grandes de você.'],
 s9:['Cenouras para o ensopado','Hoje é dia de ensopado de domingo e a minha panela está vazia! Preciso de 20 cenouras da sua horta. Passe aqui e entregue.'],
 s10:['Fornada especial','Vou assar a fornada especial da praça: 30 milhos e 20 alfaces dão conta. Entregue para mim e a padaria será sua amiga para sempre.']
};
var MQOBJ={'st:harv':function(t){return 'Colher '+t+' plantas'},'plots':function(t){return 'Ter '+t+' canteiros'},'st:earned':function(t){return 'Ganhar '+NF(t)+' Koins'},'exp':function(t){return 'Expandir a fazenda '+t+(t>1?' vezes':' vez')},'has:galinheiro':function(){return 'Construir um galinheiro'},'has:casacampo':function(){return 'Construir uma casa de campo'},'has:galpao':function(){return 'Construir o galpão'}};
function mqNow(){return Date.now()+MQ.skew}
function mqDef(id){var c=MQ.cat||[],i;for(i=0;i<c.length;i++)if(c[i].id===id)return c[i];var dl=(MQ.d&&MQ.d.dl)||{},k;for(k in dl)if(dl[k]&&dl[k].id===id)return dl[k];return null}
function mqHave(m){return (m.items||[]).every(function(it){return ((MQ.inv||{})[it[0]]||0)>=it[1]})}
function mqReadyM(m){return m.k==='obj'?((MQ.prog||{})[m.id]||0)>=m.tg:mqHave(m)}
function mqEntries(npc){
  var d=MQ.d,out=[];if(!d)return out;
  var act=d.act||{},dec=d.dec||{},done=d.done||{},cat=MQ.cat||[],cur=null,i;
  for(i=0;i<cat.length;i++)if(!done[cat[i].id]){cur=cat[i];break}
  function st(m,daily){
    if(act[m.id])return mqReadyM(m)?'ready':'act';
    if(daily&&m.st==='done')return 'done';
    if(daily&&MQ.lv<2)return 'lock';
    if(!daily&&MQ.lv<m.l)return 'lock';
    if((dec[m.id]||0)>mqNow())return 'wait';
    return 'offer';
  }
  if(cur&&cur.n===npc)out.push({m:cur,daily:false,st:st(cur,false)});
  var dl=(d.dl||{})[npc];if(dl)out.push({m:dl,daily:true,st:st(dl,true)});
  return out;
}
function mqMark(npc){
  var es=mqEntries(npc),r=null;
  es.forEach(function(e){if(e.st==='ready')r='ok'});
  if(!r)es.forEach(function(e){if(e.st==='offer')r='q'});
  if(!r)es.forEach(function(e){if(e.st==='act')r='act'});
  return r;
}
function mqReady(){var n=0;if(!MQ.d)return 0;Object.keys(MQNPC).forEach(function(k){mqEntries(k).forEach(function(e){if(e.st==='ready')n++})});return n}
function mqMarks(){
  if(PZ.area==='lagoa')return;
  Object.keys(PZ.npc||{}).forEach(function(id){
    var a=PZ.npc[id],r=mqMark(id),mk=a.mk;
    if(!r){if(mk){mk.remove();a.mk=null}return}
    if(!mk){mk=a.mk=document.createElement('div');a.el.appendChild(mk)}
    mk.className='pzm'+(r==='ok'?' ok':r==='act'?' act':'');mk.textContent=r==='ok'?'OK':r==='act'?'!':'?';
  });
}
function mqLoad(cb){
  if(!SV.on){if(cb)cb(null);return}
  SV.call('fm_mq_state',{}).then(function(j){
    if(j&&j.ok){MQ.d=j.mq;MQ.cat=j.cat;MQ.prog=j.prog||{};MQ.inv=j.inv||S.inv||{};MQ.lv=j.lv||level().l;MQ.skew=(j.now||Date.now())-Date.now();try{mqMarks()}catch(e){}}
    else if(j&&j.err!=='net')SV.err(j);
    if(cb)cb(j&&j.ok?j:null);
  });
}
function mqApply(j){if(j.mq)MQ.d=j.mq;if(j.prog)MQ.prog=j.prog;if(S.inv)MQ.inv=S.inv;if(j.skew!==undefined)MQ.skew=j.skew;try{mqMarks()}catch(e){}}
function mqObjHtml(m){
  if(m.k==='obj'){var f=MQOBJ[m.m],t=f?f(m.tg):'Cumprir o objetivo';return '<span>🎯 '+esc(t)+'</span>'}
  return (m.items||[]).map(function(it){var hv=Math.min(it[1],(MQ.inv||{})[it[0]]||0);return '<span class="oc'+(hv>=it[1]?' ok':'')+'" title="'+esc(stockName(it[0]))+'">'+stockIcon(it[0],20)+'<b>'+hv+'/'+it[1]+'</b></span>'}).join('')
}
function mqTitle(e,np){return e.daily?'Pedido do dia':(MQS[e.m.id]||['Missão'])[0]}
function mqStory(e,np){return e.daily?(e.m.k==='del'?'Preciso destes ingredientes para hoje. Consegue entregar?':'Hoje preciso de ajuda na lida. Dá uma mão?'):(MQS[e.m.id]||['',''])[1]}
function mqTalk(npc){
  var N=MQNPC[npc];if(!N)return;PZ.talk=npc;
  if(!SV.on){say('As missões dos NPCs precisam da sua conta online.');return}
  mqLoad(function(j){if(!j){say('Não foi possível falar com '+N.nm+' agora.');return}mqDialog(npc)});
}
function mqDialog(npc){
  var N=MQNPC[npc],es=mqEntries(npc),h='<div class="mqh"><div class="mqe">'+N.e+'</div><div><b>'+esc(N.nm)+'</b><small>'+esc(N.role)+'</small></div></div>';
  if(!es.length)h+='<div class="mqc"><p>'+esc(N.hi)+' Mas, por enquanto, não tenho nada para você. Volte depois!</p></div>';
  es.forEach(function(e,i){
    var m=e.m,rw=mqRw(m.r),btn='';
    h+='<div class="mqc"><h4>'+esc(mqTitle(e,npc))+'</h4>';
    if(e.st==='offer'||e.st==='wait'||e.st==='lock')h+='<p>'+esc(mqStory(e,npc))+'</p>';
    h+='<div class="mqo">'+mqObjHtml(m)+'</div>'+rw;
    if(e.st==='offer')btn='<button class="act" data-mqa="'+m.id+'">Aceitar</button><button class="act" style="background:#9a6a3c!important;border-color:#5a3a1a!important;box-shadow:0 3px 0 #5a3a1a!important" data-mqd="'+m.id+'">Recusar</button>';
    else if(e.st==='act'){var pr=Math.min(m.tg||0,(MQ.prog||{})[m.id]||0);btn='<div class="ohint2">Em andamento'+(m.k==='obj'?' · '+pr+'/'+m.tg:' · junte os itens no estoque')+'</div>'}
    else if(e.st==='ready')btn='<button class="act obt" data-mqe="'+m.id+'">Entregar</button>';
    else if(e.st==='wait'){var mn=Math.max(1,Math.ceil(((MQ.d.dec||{})[m.id]-mqNow())/60000));btn='<div class="ohint2">Pensando… volte em '+mn+' min</div>'}
    else if(e.st==='lock')btn='<div class="ohint2">🔒 '+(e.daily?'Nível 2':'Nível '+m.l)+'</div>';
    else if(e.st==='done')btn='<div class="ap">✅ Concluída hoje</div>';
    h+='<div class="mqb">'+btn+'</div></div>';
  });
  showModal('',h,[]);var mqm=document.getElementById('modal');mqm.classList.add('q');mqm.classList.add('nq');mqm.setAttribute('data-gw','460x'+Math.min(620,118+Math.max(1,es.length)*(es.length&&es[0].st==='offer'?170:116)));
  document.querySelectorAll('#mb button[data-mqa]').forEach(function(b){b.onclick=function(){mqDo('fm_mq_accept',b.getAttribute('data-mqa'),npc)}});
  document.querySelectorAll('#mb button[data-mqd]').forEach(function(b){b.onclick=function(){mqDo('fm_mq_decline',b.getAttribute('data-mqd'),npc)}});
  document.querySelectorAll('#mb button[data-mqe]').forEach(function(b){b.onclick=function(){mqDeliver(b.getAttribute('data-mqe'),npc)}});
}
var MQBZ=0;
function mqDo(fn,id,npc){
  if(MQBZ)return;MQBZ=1;
  SV.act(fn,{p_id:id},function(j){MQBZ=0;mqApply(j);sfx('plant');mqDialog(npc)},function(){MQBZ=0});
}
function mqDeliver(id,npc){
  if(MQBZ)return;MQBZ=1;
  SV.act('fm_mq_deliver',{p_id:id},function(j){
    MQBZ=0;mqApply(j);SV.rewFx(j.rw,j.lvUp);
    showRew('Missão concluída!',j.rw,function(){mqLoad(function(){mqDialog(npc)})});
  },function(){MQBZ=0});
}

function mqRw(r){
  var a=['<span class="mqp">🪙 '+NF(r.c||0)+'</span>'];
  if(r.xp)a.push('<span class="mqp">⭐ '+NF(r.xp)+'</span>');
  (r.items||[]).forEach(function(it){var P=PROD[it[0].slice(2)];if(P)a.push('<span class="mqp">'+P.e+' ×'+it[1]+'</span>')});
  if(r.cloth)a.push('<span class="mqp">👕</span>');if(r.pk)a.push('<span class="mqp">💵 '+r.pk+'</span>');
  return '<div class="mqrw"><small>RECOMPENSA</small>'+a.join('')+'</div>';
}
function pzNpcBench(i,id){var f=false;Object.keys(PZ.npc||{}).forEach(function(k){var o=PZ.npc[k];if(k!==id&&o.ai&&o.ai.bi===i&&(o.ai.m==='walk'||o.ai.m==='sit'))f=true});return f}
/* NPCs da praça são do servidor: o primeiro jogador da sala (anfitrião) move os NPCs e os outros só acompanham */
function pzNpcFollow(){return PZ.area==='praca'&&PZ.nReady&&MPT.mode==='ws'&&MPT.state==='ok'&&MPT.room==='praca'&&!MPT.host}
/* anda pelo caminho até a posição do servidor (2,2 casas/s) e depois volta a acompanhar */
function pzNpcRoute(x,y,tx,ty){   /* caminho até o ponto; se o ponto for um banco, até a casa livre do lado */
  var p=null,D=[[0,0],[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]];
  for(var i=0;i<D.length&&!p;i++){try{p=pzPath(x,y,tx+D[i][0],ty+D[i][1])}catch(e){}}
  return p&&p.length?p:null;
}
function pzNpcCatch(a,id,dt){
  var wp=a.cp[0];
  if(wp){var dx=wp.x-a.tx,dy=wp.y-a.ty,d=Math.hypot(dx,dy),sp=Math.min(4,2.2+a.cp.length*.08)*dt;
    if(d>sp){a.tx+=dx/d*sp;a.ty+=dy/d*sp;return}
    a.tx=wp.x;a.ty=wp.y;a.cp.shift();if(a.cp.length)return}
  a.cp=null;var v=MPT.npcS&&MPT.npcS[id];
  if(v){var p=Math.hypot(a.tx-v[0],a.ty-v[1])>1.5?pzNpcRoute(a.tx,a.ty,v[0],v[1]):null;
    if(p&&p.length){a.cp=p;return}
    a.tx=v[0];a.ty=v[1];a.sit=v[2]>=0&&PZ.benches[v[2]]?v[2]:-1}
}
function pzNpcSrv(snap){
  if(PZ.area!=='praca')return;
  if(snap)PZ.nReady=1;   /* a sala da praça respondeu: já dá para mostrar os NPCs */
  if(!MPT.npcS||MPT.host)return;
  Object.keys(MPT.npcS).forEach(function(id){var a=PZ.npc[id],v=MPT.npcS[id];if(!a||!v)return;
    if(a.cp)return;   /* ainda andando até onde o servidor diz: segue o caminho */
    if(snap&&!a.hid&&Math.hypot(a.x-v[0],a.y-v[1])>3){   /* já estava aparecendo: anda até lá, nunca teleporta */
      var p=pzNpcRoute(a.x,a.y,v[0],v[1]);
      if(p&&p.length){a.sit=-1;a.ai=null;a.tx=a.x;a.ty=a.y;a.cp=p;return}
    }
    a.tx=v[0];a.ty=v[1];a.sit=v[2]>=0&&PZ.benches[v[2]]?v[2]:-1;a.ai=null;if(snap){a.x=a.tx;a.y=a.ty}});
}
/* ao entrar na praça os NPCs só aparecem depois que o servidor diz onde eles estão (assim ninguém "teleporta") */
function pzNpcShow(a,dt){
  var ok=PZ.nReady||(PZ.nWait=(PZ.nWait||0)+dt/Math.max(1,Object.keys(PZ.npc).length))>6;
  if(ok){a.hid=0;a.x=a.tx;a.y=a.ty;if(a.el)a.el.style.visibility='';return true}
  if(a.R)a.R.root.visible=false;if(a.el)a.el.style.visibility='hidden';return false;
}
function pzNpcTake(){   /* virou anfitrião: continua de onde os NPCs estão */
  Object.keys(PZ.npc||{}).forEach(function(id){var a=PZ.npc[id];a.cp=null;
    if(a.sit>=0&&PZ.benches[a.sit]){var b=PZ.benches[a.sit],yw=-(b.r||0)*Math.PI/2,ap=[b.x+.5+Math.sin(yw)*.95,b.y+.5+Math.cos(yw)*.95];if(pzHit(ap[0],ap[1]))ap=[a.x,a.y];a.ai={m:'sit',t:2+Math.random()*8,bi:a.sit,ap:ap}}
    else a.ai=null});
  PZ.nSent={};
}
function pzNpcSync(dt){
  if(PZ.area!=='praca'||MPT.mode!=='ws'||MPT.state!=='ok'||!MPT.host||!MPT.ws||MPT.ws.readyState!==1)return;
  PZ.nT=(PZ.nT||0)+dt;if(PZ.nT<.25)return;PZ.nT=0;
  var o={},n=0,S=PZ.nSent||(PZ.nSent={});
  Object.keys(PZ.npc).forEach(function(id){var a=PZ.npc[id],v=[Math.round(a.tx*100)/100,Math.round(a.ty*100)/100,a.sit>=0?a.sit:-1],w=S[id];
    if(!w||w[0]!==v[0]||w[1]!==v[1]||w[2]!==v[2]){o[id]=S[id]=v;n++}});
  if(n)try{MPT.ws.send(JSON.stringify({t:'n',n:o}))}catch(e){}
}
function pzNpcAi(a,id,dt){
  if(PZ.area==='lagoa'){a.tx=a.x;a.ty=a.y;return}
  if(pzNpcFollow()){if(a.cp)pzNpcCatch(a,id,dt);return}
  var ai=a.ai||(a.ai={m:'idle',t:1+Math.random()*3,path:null,bi:-1}),md=document.getElementById('modal');
  if(PZ.talk===id&&md&&!md.hidden){a.tx=a.x;a.ty=a.y;return}
  if(ai.m==='idle'){
    ai.t-=dt;a.tx=a.x;a.ty=a.y;if(ai.t>0)return;
    var go=null,bi=-1,k,t;
    if(Math.random()<.35){
      var fr=[];PZ.benches.forEach(function(b,i){if(!pzBenchBusy(i)&&!pzNpcBench(i,id)&&!(SIT&&SIT.d===b))fr.push(i)});
      if(fr.length){bi=fr[Math.floor(Math.random()*fr.length)];var b=PZ.benches[bi],yw=-(b.r||0)*Math.PI/2,C=[[b.x+.5+Math.sin(yw)*.95,b.y+.5+Math.cos(yw)*.95],[b.x+1.5,b.y+.5],[b.x-.5,b.y+.5],[b.x+.5,b.y+1.5],[b.x+.5,b.y-.5]];for(k=0;k<C.length&&!go;k++)if(!pzHit(C[k][0],C[k][1]))go=C[k]}
    }
    if(!go){bi=-1;for(t=0;t<14&&!go;t++){var gx=3+Math.random()*(PW-6),gy=3+Math.random()*(PH-6);if(!pzHit(gx,gy))go=[gx,gy]}}
    if(!go){ai.t=3;return}
    var p=pzPath(a.x,a.y,go[0],go[1]);if(!p){ai.t=2;return}
    ai.path=p;ai.bi=bi;ai.m='walk';ai.cx=a.x;ai.cy=a.y;return;
  }
  if(ai.m==='walk'){
    var wp=ai.path&&ai.path[0];if(!wp){ai.m='idle';ai.t=2;return}
    var dx=wp.x-ai.cx,dy=wp.y-ai.cy,d=Math.hypot(dx,dy),sp=1.15*dt;
    if(d<=sp||d<1e-6){
      ai.cx=wp.x;ai.cy=wp.y;ai.path.shift();
      if(!ai.path.length){
        if(ai.bi>=0){var b2=PZ.benches[ai.bi],y2=-(b2.r||0)*Math.PI/2;a.sit=ai.bi;a.tx=b2.x+.5+Math.sin(y2)*.03;a.ty=b2.y+.5+Math.cos(y2)*.03;ai.m='sit';ai.t=8+Math.random()*14;ai.ap=[wp.x,wp.y]}
        else{ai.m='idle';ai.t=2+Math.random()*5}
      }
    }else{ai.cx+=dx/d*sp;ai.cy+=dy/d*sp}
    if(ai.m==='walk'){a.tx=ai.cx;a.ty=ai.cy}
    return;
  }
  if(ai.m==='sit'){ai.t-=dt;if(ai.t<=0){a.sit=-1;a.x=a.tx=ai.ap[0];a.y=a.ty=ai.ap[1];ai.m='idle';ai.t=2+Math.random()*4;ai.bi=-1}}
}
/* NPCs na praça */
PZ.npc={};
function pzNpcInit(){
  pzNpcFree();
  var NPCS=PZ.area==='lagoa'?LGNPC:MQNPC;
  Object.keys(NPCS).forEach(function(id){
    var N=NPCS[id],a=pzNewAv('npc:'+id);a.x=a.tx=N.x;a.y=a.ty=N.y;a.init=1;a.yaw=a.yt=N.yaw||0;a.n=N.nm;
    a.el.classList.add('npc');a.el.firstChild.textContent=N.e+' '+N.nm;
    pzRig(a,{g:N.g,hr:N.hr,eq:N.eq});
    PZ.npc[id]=a;
  });
  /* praça: cada vez que entra os NPCs estão em lugares diferentes (se a sala já tem gente, o servidor manda onde eles estão) */
  if(PZ.area==='praca'){Object.keys(PZ.npc).forEach(function(id){var a=PZ.npc[id];for(var q=0;q<80;q++){var px=3+Math.floor(Math.random()*(PW-6)),py=3+Math.floor(Math.random()*(PH-6));if(!PZ.solid[py*PW+px]&&pzTile(px,py)){a.x=a.tx=px+.5;a.y=a.ty=py+.5;break}}a.sit=-1;a.ai={m:'idle',t:Math.random()*3}});PZ.nSent={};PZ.nWait=0;PZ.nReady=0;Object.keys(PZ.npc).forEach(function(id){PZ.npc[id].hid=1});try{pzNpcSrv(true)}catch(e){}}
  if(PZ.area==='lagoa'){fshLoad(function(){fshMarks()})}else{mqMarks();mqLoad()}
}
function pzNpcFree(){
  Object.keys(PZ.npc||{}).forEach(function(id){var a=PZ.npc[id];try{pzFree(a)}catch(e){}if(a.el&&a.el.parentNode)a.el.parentNode.removeChild(a.el);});
  PZ.npc={};
}
/* painel de missões do menu */
function openQuests(){
  document.getElementById('shop').hidden=true;
  function show(h){showModal('',h,[]);var mq=document.getElementById('modal');mq.classList.add('q');mq.classList.add('pn');mq.setAttribute('data-gw','480x'+Math.min(640,Math.max(360,(window.__qn||2)*138+190)));mq.classList.add('qcp');bindQT()}
  if(!SV.on){show(qTabs('q')+'<div class="mqc"><p>As missões dos NPCs precisam da sua conta online.</p></div>');return}
  mqLoad(function(j){
    if(!j){say('Não foi possível carregar as missões agora.');return}
    var cards=[],nr=0,na=0;
    Object.keys(MQNPC).forEach(function(id){
      mqEntries(id).forEach(function(e){
        if(e.st!=='act'&&e.st!=='ready')return;
        var m=e.m,N=MQNPC[id],ok=e.st==='ready',obj,pct,tx;if(ok)nr++;else na++;
        if(m.k==='obj'){var pr=Math.min(m.tg,(MQ.prog||{})[m.id]||0);obj='<div class="qvo">🎯 '+esc((MQOBJ[m.m]||function(){return 'Cumprir o objetivo'})(m.tg))+'</div>';pct=Math.round(pr/m.tg*100);tx=pr+'/'+m.tg}
        else{var hv=0,nd=0;(m.items||[]).forEach(function(it){nd+=it[1];hv+=Math.min(it[1],(MQ.inv||{})[it[0]]||0)});obj='<div class="qvo">'+mqObjHtml(m)+'</div>';pct=nd?Math.round(hv/nd*100):0;tx=hv+'/'+nd}
        if(ok){pct=100}
        var r=m.r||{},ch=['<span class="qrp">🪙 '+NF(r.c||0)+'</span>'];
        if(r.xp)ch.push('<span class="qrp">⭐ '+NF(r.xp)+'</span>');
        (r.items||[]).forEach(function(it){var P=PROD[it[0].slice(2)];if(P)ch.push('<span class="qrp">'+P.e+' ×'+it[1]+'</span>')});
        if(r.cloth)ch.push('<span class="qrp">👕</span>');if(r.pk)ch.push('<span class="qrp">💵 '+r.pk+'</span>');
        cards.push({ok:ok,h:'<div class="qv'+(ok?' ok':'')+'"><div class="qvh"><div class="qva">'+N.e+'</div><div class="qvt"><b>'+esc(mqTitle(e,id))+'</b><small>'+esc(N.nm)+' · '+esc(N.role)+'</small></div><span class="qvs">'+(ok?'✅ Pronta':'⏳ Em andamento')+'</span></div>'+obj+'<div class="mqpb"><i style="width:'+pct+'%"></i><span>'+tx+'</span></div><div class="qvr">'+ch.join('')+'</div><div class="qvf">'+(ok?'Entregue para '+esc(N.nm)+' na praça':'Entregue para '+esc(N.nm)+' na praça quando terminar')+'</div></div>'});
      });
    });
    cards.sort(function(x,y){return (y.ok?1:0)-(x.ok?1:0)});
    window.__qn=cards.length;
    var h=qTabs('q')+'<div class="qvhd"><div class="qvhi">📜</div><div><b>Suas missões</b><small>Converse com os NPCs na praça para pegar novas missões</small></div><div class="qvcn"><span class="qvc ok">✅ '+nr+' pronta'+(nr===1?'':'s')+'</span><span class="qvc">⏳ '+na+' em andamento</span></div></div>';
    if(cards.length)h+='<div class="qvg">'+cards.map(function(c){return c.h}).join('')+'</div>';
    else h+='<div class="qve"><div class="qvem">👵 👨‍🍳 🧓</div><b>Nenhuma missão ativa</b><p>Converse com os NPCs na praça para ver o que eles precisam.</p></div>';
    show(h);
  });
}

function qTabs(a){
  var n=mqReady();function T(k,ic,t,b){return '<button class="tab'+(a===k?' on':'')+'" data-qt="'+k+'"><span>'+ic+'</span>'+t+(b?'<em>'+b+'</em>':'')+'</button>'}
  var hn=0;try{if(S.q&&S.q.list){hn=S.q.list.filter(function(q){return !q.claimed&&q.prog>=q.target}).length;if(!S.q.chest&&S.q.list.length&&S.q.list.every(function(q){return q.claimed}))hn++}if(S.wq&&S.wq.list&&S.wq.list[0]&&!S.wq.claimed&&S.wq.list[0].prog>=S.wq.list[0].target)hn++}catch(e){}
  return '<div class="tabs mt4">'+T('q','📜','Missões',n)+T('h','☀️','Hoje',hn)+T('d','📅','Check-in',lgState().st!=='done'?1:0)+'</div>';
}
function openOrders(){openToday()}
function openProg(){openQuests()}

function pzTap(e){
  pzCardClose();
  if(PZ.area==='lagoa'&&FSH.st!=='idle'){fshTap();return}
  FSH.pend=null;
  var ni=null,nd=44;Object.keys(PZ.npc||{}).forEach(function(id){var a=PZ.npc[id];if(!a||!a.R)return;var s2=w2s(a.x,Math.max(.9,(a.h||1.9)*.5),a.y),d2=Math.hypot(e.clientX-s2.x,e.clientY-s2.y);if(d2<nd){nd=d2;ni=id}});
  if(ni){if(PZ.area==='lagoa')fshTalk(ni);else mqTalk(ni);return}
  var ai=null,ad=34;Object.keys(PZ.av).forEach(function(id){var a=PZ.av[id];if(!a||!a.R)return;var s=w2s(a.x,Math.max(.9,(a.h||1.9)*.5),a.y),d=Math.hypot(e.clientX-s.x,e.clientY-s.y);if(d<ad){ad=d;ai=a}});
  if(ai){pzCard(ai);return}
  var r=renderer.domElement.getBoundingClientRect(),bi=-1,bd=38;
  PZ.benches.forEach(function(b,i){var s=w2s(b.x+.5,.35,b.y+.5),d=Math.hypot(e.clientX-s.x,e.clientY-s.y);if(d<bd){bd=d;bi=i}});
  if(bi>=0){pzGoSit(bi);return}
  ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),cam);
  if(!ray.ray.intersectPlane(plane,pt))return;
  var fx=pt.x,fy=pt.z;if(fx<0||fy<0||fx>=PW||fy>=PH)return;
  if(PZ.area==='lagoa'&&pzTile(Math.floor(fx),Math.floor(fy))===3){fshWater(fx,fy);return}
  if(SIT)pzStand();
  PZ.wsit=null;
  var p=pzPath(S.px,S.py,fx,fy);
  if(p)PZ.path=p;else pzMsg('Não dá para ir até lá.');
}
function pzLocal(ts,dt){
  var sx=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),sy=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0);
  var sp=3.2*dt,vx=0,vz=0,fx=0,fz=0,moving=false;
  if(sx||sy){
    PZ.path=null;PZ.wsit=null;FSH.pend=null;if(SIT)pzStand();
    vx=sx+sy;vz=sy-sx;var m=Math.hypot(vx,vz);vx/=m;vz/=m;
    var dA=camAng-Math.PI/4,c0=Math.cos(dA),s0=Math.sin(dA),rx=vx*c0-vz*s0,rz=vx*s0+vz*c0;vx=rx;vz=rz;fx=vx;fz=vz;moving=true;
  }else if(PZ.path&&PZ.path.length){
    var wp=PZ.path[0],dx=wp.x-S.px,dz=wp.y-S.py,d=Math.hypot(dx,dz);
    if(d<=sp||d<1e-6){
      S.px=wp.x;S.py=wp.y;PZ.path.shift();
      if(!PZ.path.length){PZ.path=null;if(PZ.wsit){var b=PZ.wsit;PZ.wsit=null;pzSit(b)}else if(FSH.pend){var fp0=FSH.pend;FSH.pend=null;fshWater(fp0.x,fp0.y)}}
    }else{vx=dx/d;vz=dz/d;fx=vx;fz=vz;moving=true}
  }
  if(SIT){var sq=sitPos(),su=vxSm((performance.now()-SIT.t0)/380);S.px=SIT.fx+(sq.x-SIT.fx)*su;S.py=SIT.fy+(sq.y-SIT.fy)*su;moving=false;vx=0;vz=0}
  if(moving){
    var ox=S.px,oy=S.py,nx=S.px+vx*sp,ny=S.py+vz*sp;
    if(!pzHit(nx,S.py))S.px=nx;
    if(!pzHit(S.px,ny))S.py=ny;
    if(PZ.path&&Math.hypot(S.px-ox,S.py-oy)<sp*.3){PZ.stuck=(PZ.stuck||0)+dt;if(PZ.stuck>.5){PZ.stuck=0;PZ.path=null;PZ.wsit=null}}else PZ.stuck=0;
  }
  S.px=Math.min(PW-.4,Math.max(.4,S.px));S.py=Math.min(PH-.5,Math.max(.4,S.py));
  PZ.moving=moving;PGY=0;
  player.position.set(S.px,0,S.py);
  if(vxOn()){try{vxFrame(ts,dt,moving,fx,fz)}catch(e){VX.fail=true;vxOff();reportErr(e)}}
}

/* ---- envio (só o que mudou) ---- */
function pzIdent(){return {pz:1,ar:PZ.area==='lagoa'?'lagoa':'praca',v:1,fr:(window.KHT&&KHT.code)||undefined,n:pzClean(S.fn||'Visitante',14)||'Visitante',g:S.g==='m'?'m':'f',hr:pHR(),eq:S.eq||{},lv:level().l}}
function pzSend(ts){
  if(ts<PZ.tSend)return;PZ.tSend=ts+110;
  var cur={x:Math.round(S.px*50)/50,y:Math.round(S.py*50)/50,s:SIT?PZ.benches.indexOf(SIT.d):-1},patch={},ch=false;
  for(var k in cur)if(PZ.sent[k]!==cur[k]){patch[k]=cur[k];PZ.sent[k]=cur[k];ch=true}
  if(ch)mpPres(patch);
}
function pzEmote(e){
  if(PZE.indexOf(e)<0||!(PZ.me||FM.me))return;var nw=performance.now();if(nw<(PZ.lastEm||0))return;PZ.lastEm=nw+600;
  pzShowEmote(PZ.me||FM.me,e);mpPres({em:{e:e,k:Date.now()}});
}
function pzSay(t){
  t=pzClean(t,100);if(!t||!(PZ.me||FM.me))return false;
  var now=performance.now();if(now<PZ.lastTx){pzLog('sys',null,'Calma! Espere um instante para falar de novo.');return false}PZ.lastTx=now+700;
  pzShowBubble(PZ.me||FM.me,t);mpPres({sy:{t:t,k:Date.now()}});pzLog('me','Você',t);return true;
}
function pzCount(){pzCount0();var el0=document.getElementById('pzcnt');if(el0&&PZ.area==='lagoa')el0.textContent=el0.textContent.replace('🏛️ Praça','🎣 Lagoa')}
function pzCount0(){
  var el=document.getElementById('pzcnt');if(!el)return;
  var n=MPT.peers.filter(function(pe){return pe.p&&pe.p.pz===1&&!pe.me}).length;
  el.textContent=PZ.mode==='conn'||(MPT.mode==='ws'&&MPT.state==='conn')?'🏛️ Praça · conectando…':(MPT.state==='full'?'🏛️ Praça cheia · só você':(PZ.mode==='none'?'🏛️ Praça · sem conexão (só você)':(n?'🏛️ Praça · '+(n+1)+' jogadores':'🏛️ Praça · você está sozinho(a)')));
}

/* ---- entrar / sair ---- */
function pzHideFarm(){
  scene.children.forEach(function(o){
    if(o===PZ.g||o===outer||o===sun||o===sun.target||o.isLight||(VX.R&&o===VX.R.root))return;
    if(o.visible){PZ.hid.push(o);o.visible=false}
  });
}
function pzClima(on){
  try{
    if(on){
      PZ.rain=RAIN.int;RAIN.int=0;
      ['rain','fly'].forEach(function(id){var c=document.getElementById(id);if(c&&c.getContext){var x=c.getContext('2d');x.clearRect(0,0,c.width,c.height)}});
      RAIN.shown=false;GL.shown=false;
      for(var k in GL.ch)if(GL.ch[k]&&GL.ch[k].m)GL.ch[k].m.visible=false;
      BFS.forEach(function(b){b.s.visible=false});if(BIRD&&BIRD.s)BIRD.s.visible=false;
    }else{
      if(PZ.rain!=null){RAIN.int=PZ.rain;PZ.rain=null}
      tintT=0;GL.shown=true;
      (PZ.lamps||[]).forEach(function(l){l.mat.color.setScalar(1)});
    }
  }catch(e){}
}
/* ===================== PESCA: Lagoa, peixes, minigame, balde, varas e missões ===================== */
var LW=46,LH=36;
var FSH={st:'idle',d:null,sp:{},spl:[],rd:[],cat:[],prog:{},lvl:1,cap:50,now:0,skew:0,pend:null,fish:null,g:null,rod:null,line:null,bob:null,rip:null,sh:null,hold:0,busy:0,msgT:0,ld:0};
var FERR={nobait:'Você precisa de iscas para pescar! Ache minhocas ao colher (nível 10 + galpão), produza iscas na composteira ou compre no mercado.',lv10:'A pesca é liberada no nível 10.',norod:'Converse com o Mestre Zeca para ganhar a sua vara!',full:'Seu balde está cheio! Venda peixes ao Mestre Zeca.',fast:'O peixe se soltou…',lvl:'Seu nível de pesca ainda não chega para isso.',coins:'Você não tem Koins suficientes.',have:'Você já tem esta vara.',empty:'Não há peixes para vender.',wait:'O Mestre Zeca está pensando… volte mais tarde.',notcur:'Esta missão ainda não está disponível.',already:'Esta missão já foi aceita.',incomplete:'A missão ainda não está completa.',nopend:'A pescaria já terminou.',nogal:'Você precisa de um galpão na fazenda para guardar peixes.'};
var LGNPC={zeca:{nm:'Mestre Zeca',e:'🎣',role:'Pescador da lagoa',g:'m',hr:{},eq:{camisa:'camisa_manga_laranja',calca:'calca_cargo_verde',chapeu:'chapeu_pescador',calcado:'botina_marrom'},x:16.5,y:28.3,yaw:Math.PI*.82,hi:'A lagoa está cheia de peixe hoje!'}};