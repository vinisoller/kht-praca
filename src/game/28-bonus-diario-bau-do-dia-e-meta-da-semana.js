/* ===== bônus diário, baú do dia e meta da semana ===== */
function ckMonth(){var d=nowD();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)}
function ckEnsure(){
  var m=ckMonth(),dn=nowD().getDate();
  if(!S.ck||S.ck.m!==m)S.ck={m:m,d:[]};
  if(S.lg&&S.lg.last===today()&&S.ck.d.indexOf(dn)<0)S.ck.d.push(dn);
  return S.ck;
}
function lgState(){var c=ckEnsure(),dn=nowD().getDate();return c.d.indexOf(dn)>-1?{st:'done',n:dn}:{st:'new',n:dn}}
function nextCloth(){
  var g=S.g||'f',own=S.own||[],a=ITEMS.filter(function(i){return i.cost>0&&own.indexOf(i.id)<0&&(i.g==='u'||i.g===g)}).sort(function(x,y){return x.cost-y.cost});
  return a.length?a[0].id:null;
}
function dailyRew(n){
  var L=Math.min(90,level().l),k=(n-1)%7,w=Math.floor((n-1)/7),m=1+.2*Math.min(w,5),b=60+30*L;
  var T=[[1,0,[]],[1.2,0,[['p:adubo_simples',2]]],[1.5,L*8,[]],[1.5,0,[['p:adubo_rico',1]]],[2,0,[['p:adubo_simples',3]]],[2.5,0,[['p:adubo_rico',2]]],[3,L*15,[['p:adubo_dourado',1]]]][k];
  return{n:n,k:k,c:r5(b*T[0]*m),xp:Math.round(T[1]*m),items:T[2],cloth:k===6?nextCloth():null};
}
function grantRew(r){if(SV.on)return SV.rewFx(r);
  var before=level().l;
  S.coins+=r.c||0;S.st.earned+=r.c||0;S.xp+=r.xp||0;S.pk=(S.pk||0)+(r.pk||0);
  (r.items||[]).forEach(function(it){invAdd(it[0],it[1])});
  S.own=S.own||[];if(r.cloth&&S.own.indexOf(r.cloth)<0)S.own.push(r.cloth);
  save();hud();sfx('claim');buzz([15,30,15]);rewardFx(r);
  if(level().l>before)levelFx(level().l);
}
function rewHTML(r){
  var a=[];if(r.c)a.push('🪙 '+r.c);if(r.xp)a.push('⭐ '+r.xp+' XP');
  (r.items||[]).forEach(function(it){var P=PROD[it[0].slice(2)];a.push(P.e+' '+P.n+' ×'+it[1])});
  if(r.cloth){var c=itemById(r.cloth);if(c)a.push('👕 '+c.n)}
  if(r.pk)a.push('💵 '+r.pk+' PKoin');
  return a.join('<br>');
}
function showRew(title,r,cb){
  var tl=[];
  if(r.c)tl.push({e:'🪙',l:'Koins',v:NF(r.c)});
  if(r.xp)tl.push({e:'⭐',l:'XP',v:NF(r.xp)});
  (r.items||[]).forEach(function(it){var Q=PROD[it[0].slice(2)];tl.push({e:Q.e,l:Q.n,v:'×'+it[1]})});
  if(r.cloth){var c=itemById(r.cloth);if(c)tl.push({e:'👕',l:'Roupa',v:c.n})}
  if(r.pk)tl.push({e:'💵',l:'PKoin',v:NF(r.pk)});
  showInfo(ic2({ic:'<span>🎁</span>',name:title,tags:['Recompensa'],cols:Math.min(3,tl.length)||1,tiles:tl}),cb?[{t:'Continuar',f:cb}]:[]);
}
var DAILYCB=null;
/* prêmio do check-in segue a sequência de check-ins do mês (como no servidor) */
function ckSeq(d){var c=S.ck||{d:[]},a=(c.d||[]).slice().sort(function(x,y){return x-y}),i=a.indexOf(d);if(i>-1)return i+1;var dn=nowD().getDate();if(d>=dn)return a.length+1+(d-dn)-(a.indexOf(dn)>-1?1:0);return 1}
function claimDaily(){
  var s=lgState();if(s.st==='done')return;
  if(SV.on)return SV.claimDaily();
  var n=s.n,c=S.ck;S.st.ci=(S.st.ci||0)+1;c.d.push(n);S.lg=S.lg||{last:'',n:0,best:0};S.lg.last=today();S.lg.n=c.d.length;S.lg.best=Math.max(S.lg.best||0,c.d.length);
  var r=dailyRew(c.d.length);grantRew(r);var cb=DAILYCB;DAILYCB=null;
  showRew('Check-in do dia '+n+'!',r,cb);
}
var CKSEL=0,CKMN=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
function ckIcon(r){return r.cloth?'👕':(r.items&&r.items.length?PROD[r.items[0][0].slice(2)].e:'🪙')}
function openDaily(after){
  if(after!==undefined){DAILYCB=after;CKSEL=0}
  var c=ckEnsure(),now=nowD(),y=now.getFullYear(),mo=now.getMonth(),dn=now.getDate(),dim=new Date(y,mo+1,0).getDate(),off=new Date(y,mo,1).getDay(),s=lgState();
  var sel=CKSEL&&CKSEL<=dim?CKSEL:dn;
  var h=qTabs('d')+'<div class="ckl"><div class="ckL"><div class="dhead"><b>Check-in de '+CKMN[mo]+'</b><small>'+c.d.length+' de '+dim+' dias</small></div>';
  h+='<div class="ckw">'+['D','S','T','Q','Q','S','S'].map(function(x){return '<span>'+x+'</span>'}).join('')+'</div><div class="ckg">';
  for(var i=0;i<off;i++)h+='<i></i>';
  var fst=c.d.length?Math.min.apply(null,c.d):dn;
  for(var d=1;d<=dim;d++){
    var r=dailyRew(ckSeq(d)),done=c.d.indexOf(d)>-1,cls='ckc'+(done?' done':'')+(d===dn&&!done?' today':'')+(d<dn&&!done?(d<fst?' pre':' miss'):'')+(d>dn?' fut':'')+(d===sel?' sel':'')+(r.k===6?' big':'');
    h+='<button class="'+cls+'" data-d="'+d+'"><small>'+d+'</small><span>'+ckIcon(r)+'</span>'+(done?'<em>✔</em>':'')+'</button>';
  }
  h+='</div></div><div class="ckR">';
  var rs=dailyRew(ckSeq(sel)),dst=c.d.indexOf(sel)>-1?'✅ Resgatado':(sel===dn?'Hoje':(sel<dn?(sel<fst?'Antes do seu começo':'Dia perdido'):'Em breve'));
  var cs0=c.d.indexOf(sel)>-1?'ok':(sel===dn?'hoje':(sel<dn?'perdido':'breve')),caps=rewHTML(rs).split('<br>').map(function(x){return '<span class="ckp">'+x+'</span>'}).join(''),nxt=(function(){for(var x=dn;x<=dim;x++){if(c.d.indexOf(x)<0&&ckSeq(x)%7===0)return x}})(),nl='';
  if(nxt===dn)nl='<div class="cknx"><div class="nt"><b>👕 Hoje tem roupa de prêmio!</b></div></div>';
  else if(nxt)nl='<div class="cknx"><div class="nt"><b>👕 Próxima roupa no dia '+nxt+'</b><small>falta'+(nxt-dn>1?'m':'')+' '+(nxt-dn)+' dia'+(nxt-dn>1?'s':'')+'</small></div><div class="nb"><i style="width:'+Math.max(4,Math.min(100,(dn-(nxt-7))/7*100))+'%"></i></div></div>';
  h+='<div class="ckd2 '+cs0+'"><div class="ckpd">'+ckIcon(rs)+'<em>Dia '+sel+'</em></div><div class="ckin"><div class="ckt"><b>Prêmio do dia</b><span class="cks">'+dst+'</span></div><div class="ckcs">'+caps+'</div></div></div>'+nl;
  if(s.st!=='done')h+='<button class="act" id="dgo">🎁 Fazer check-in do dia '+dn+'</button>';
  else h+='<div class="dnote">✅ Check-in de hoje feito! Volte amanhã para o dia '+Math.min(dn+1,dim)+(dn>=dim?' (o próximo mês começa com novo calendário)':'')+'.</div>';
  h+='<div class="ckinfo">Os prêmios melhoram a cada check-in seguido no mês. A cada 7 check-ins você ganha uma <b>roupa</b>. Dias perdidos não podem ser resgatados depois.</div>';
  h+='<div class="ckleg"><span><i class="g"></i>Resgatado</span><span><i class="l"></i>Perdido</span><span><i class="n"></i>A resgatar</span><span><i class="c"></i>Dia de roupa</span></div></div></div>';
  showModal('',h,[]);var mq=document.getElementById('modal');mq.classList.add('q');mq.classList.add('pn');mq.setAttribute('data-gw','880x472');bindQT();
  document.querySelectorAll('#mb .ckc').forEach(function(b){b.onclick=function(){CKSEL=+b.getAttribute('data-d');openDaily()}});
  var a=document.getElementById('dgo');if(a)a.onclick=function(){claimDaily()};
}
/* baú do dia */
var RWT=['coin','adu','coin','pla','dec','coin','adu','rou','pla','pk'],RWE={coin:'🪙',adu:'🍂',pla:'🌾',dec:'🪑',rou:'👕',pk:'💵'};
function chestRoll(){
  var L=level().l,base=80+50*L,w=Math.random()*100,t=w<46?'coin':w<63?'adu':w<79?'pla':w<89?'dec':w<97?'rou':'pk',r={t:t,c:0,xp:10+5*L,items:[]};
  if(t==='pla'){
    var pool=CROPS.filter(function(c){return c.lvl<=L&&!c.tree&&c.sell>0});
    if(!pool.length)t='coin';else{
      var c=pool[Math.floor(Math.random()*pool.length)],n=Math.max(3,Math.min(40,Math.round(base*1.6/c.sell)));
      if(hasGalpao()){r.items.push(['c:'+c.id,n]);r.txt=c.e+' '+n+'× '+c.n+' <small>(no estoque do galpão)</small>'}
      else{r.c=n*c.sell;r.txt=c.e+' '+n+'× '+c.n+' <small>vendidas por</small> 🪙 '+r.c}
    }
  }
  if(t==='dec'){
    var dp=(CAT.mobilia||[]).filter(function(k){var o=DECO[k];return o&&o.cost>0&&o.cost<=600&&(!o.lvl||o.lvl<=L)});
    if(!dp.length)t='coin';else{var k=dp[Math.floor(Math.random()*dp.length)];r.deco=k;r.txt=DECO[k].e+' '+DECO[k].n+' <small>(decoração)</small>'}
  }
  if(t==='rou'){
    var g=S.g||'f',own=S.own||[],cl=ITEMS.filter(function(i){return i.cost>0&&own.indexOf(i.id)<0&&(i.g==='u'||i.g===g)}).sort(function(a,b){return a.cost-b.cost}).slice(0,6);
    if(!cl.length)t='coin';else{var it=cl[Math.floor(Math.random()*cl.length)];r.cloth=it.id;r.txt='👕 '+it.n+' <small>(roupa nova)</small>'}
  }
  if(t==='adu'){
    if(L>=15&&Math.random()<.2)r.items.push(['p:adubo_dourado',1]);else if(L>=10)r.items.push(['p:adubo_rico',2]);else r.items.push(['p:adubo_simples',4]);
    var P=PROD[r.items[0][0].slice(2)];r.txt=P.e+' '+P.n+' ×'+r.items[0][1]
  }
  if(t==='pk'){r.pk=1+Math.floor(Math.random()*3);r.txt='💵 '+r.pk+' PKoin'}
  if(t==='coin'){r.c=r5(base*(1+Math.random()*.8));r.txt='🪙 '+r.c+' Koins'}
  r.t=t;return r;
}
function chestApply(r){if(SV.on)return false;
  var before=level().l;S.coins+=r.c||0;S.st.earned+=r.c||0;S.xp+=r.xp||0;S.pk=(S.pk||0)+(r.pk||0);
  (r.items||[]).forEach(function(it){invAdd(it[0],it[1])});
  S.own=S.own||[];if(r.cloth&&S.own.indexOf(r.cloth)<0)S.own.push(r.cloth);
  if(r.deco){S.stor=S.stor||[];S.stor.push({id:r.deco})}
  save();hud();return level().l>before;
}
function claimChest(){
  ensureQuests();if(S.q.chest||!S.q.list.every(function(q){return q.claimed}))return;
  if(SV.on)return SV.chest();
  var r=chestRoll(),lv=chestApply(r);S.q.chest=true;save();
  chestShow(r,lv);
}
function chestShow(r,lv){
  var seg=[];RWT.forEach(function(t,i){if(t===r.t)seg.push(i)});var si=seg[Math.floor(Math.random()*seg.length)];
  var cols=['#ffe7a0','#fff6df'],bg=[],lab='';
  for(var i=0;i<10;i++){bg.push(cols[i%2]+' '+(i*36-18+360)%360+'deg '+((i+1)*36-18+360)%360+'deg')}
  var cg='conic-gradient(from -18deg,'+RWT.map(function(t,i){return cols[i%2]+' '+(i*36)+'deg '+((i+1)*36)+'deg'}).join(',')+')';
  RWT.forEach(function(t,i){lab+='<span class="rl" style="transform:rotate('+(i*36)+'deg) translateY(-92px) rotate('+(-i*36)+'deg)">'+RWE[t]+'</span>'});
  var h='<div class="rwrap"><div class="rt">🎁 Baú do dia</div><div class="rbox"><div class="rptr">▼</div><div class="rwheel" id="rwheel" style="background:'+cg+'">'+lab+'<div class="rhub">🎁</div></div></div><div id="rres" class="rres"><span class="rsp">Girando a roleta...</span></div></div>';
  showModal('',h,[]);document.getElementById('modal').classList.add('q');
  var wh=document.getElementById('rwheel'),total=360*6+(360-si*36)+(Math.random()*18-9),dur=5200;
  setTimeout(function(){if(wh){wh.style.transition='transform '+dur+'ms cubic-bezier(.12,.62,.08,1)';wh.style.transform='rotate('+total+'deg)'}},60);
  var last=-1,iv=setInterval(function(){
    var w2=document.getElementById('rwheel');if(!w2){clearInterval(iv);return}
    var m=getComputedStyle(w2).transform,a=0;if(m&&m!=='none'){var v=m.match(/matrix\(([^)]+)\)/);if(v){var q=v[1].split(',');a=Math.atan2(+q[1],+q[0])*180/Math.PI}}
    var seg2=Math.floor((((-a+18)%360)+360)%360/36);if(seg2!==last){last=seg2;try{sfx('coin')}catch(e){}}
  },45);
  setTimeout(function(){
    clearInterval(iv);var res=document.getElementById('rres');if(!res)return;
    sfx('claim');buzz([15,30,15]);rewardFx(r);if(lv)levelFx(level().l);
    var btns='<button class="act" id="rok">Continuar</button>';
    if(r.deco)btns='<button class="act" id="rplace">📍 Colocar agora</button><button class="act sec" id="rok" style="margin-top:6px">Guardar para depois</button>';
    res.innerHTML='<div class="rwin">🎉 Você ganhou</div><div class="rprize">'+r.txt+'</div><div class="rxp">⭐ '+r.xp+' XP'+(r.deco?'<br><small>Guardada nos seus itens (abra o Galpão para usar depois)</small>':'')+'</div>'+btns;
    var ok=document.getElementById('rok');if(ok)ok.onclick=function(){openToday()};
    var pl=document.getElementById('rplace');if(pl)pl.onclick=function(){document.getElementById('modal').hidden=true;var it=S.stor.filter(function(x){return x.id===r.deco}).pop();setMode({type:'deco',id:r.deco,stored:it});say('Escolha onde colocar: '+DECO[r.deco].n+'.')};
  },dur+250);
}
/* meta da semana */
function weekKey(){var d=nowD(),dd=(d.getDay()+6)%7,m=new Date(d.getFullYear(),d.getMonth(),d.getDate()-dd);return m.getFullYear()+'-'+('0'+(m.getMonth()+1)).slice(-2)+'-'+('0'+m.getDate()).slice(-2)}
function genWeekly(){
  var L=level().l,t=['harvest','plant','earn'];if(L>=ORDLV)t.push('order');
  if(S.animals.length||S.deco.some(function(d){return d.an&&d.an.length}))t.push('animal');
  if(S.deco.some(function(d){return WS[d.id]}))t.push('ws');
  var ty=t[Math.floor(Math.random()*t.length)],n;
  if(ty==='harvest')n=Math.min(600,60+25*L);
  if(ty==='plant')n=Math.min(500,50+20*L);
  if(ty==='earn')n=Math.round(5*(40*L+5*L*L)/50)*50;
  if(ty==='order')n=Math.min(25,10+L);
  if(ty==='animal')n=Math.min(80,12+3*L);
  if(ty==='ws')n=Math.min(70,10+3*L);
  return[{type:ty,target:n,prog:0}];
}
function ensureWeekly(){if(SV.on)return;var k=weekKey();if(!S.wq||S.wq.wk!==k||(!S.wq.claimed&&S.wq.list[0]&&S.wq.list[0].type==='order'&&!ordOn()))S.wq={wk:k,list:genWeekly(),claimed:false}}
function wAdd(type,n){if(SV.on)return;ensureWeekly();var q=S.wq.list[0];if(q&&q.type===type&&!S.wq.claimed)q.prog=Math.min(q.target,q.prog+n)}
function wText(q){
  return {harvest:'🌾 Colher '+q.target+' plantações',plant:'🌱 Plantar '+q.target+' sementes',earn:'🪙 Ganhar '+q.target+' Koins',order:'🧑‍🌾 Atender '+q.target+' pedidos de clientes',animal:'🐔 Coletar '+q.target+' produtos de animais',ws:'🏭 Produzir '+q.target+' itens nas oficinas'}[q.type];
}
function wReward(){var L=level().l;return{c:r5(400+200*L),xp:60+30*L,items:[['p:adubo_rico',2],['p:adubo_dourado',1]]}}
function claimWeekly(){
  ensureWeekly();var q=S.wq.list[0];if(S.wq.claimed||!q||q.prog<q.target)return;
  if(SV.on)return SV.claimWeekly();
  var r=wReward();S.wq.claimed=true;grantRew(r);showRew('Baú da semana aberto!',r,function(){openToday()});
}
