/* ===== fazenda ao vivo: o dono e quem visita se veem andando e conversam ===== */
var FM={on:false,room:'',av:{},me:null,sent:{},tSend:0,dirty:false,sub:null,chat:false,peers:0,owner:0,away:0,hidT:0};
function fmName(){return pzClean(VISIT?((VISIT.me&&VISIT.me.fn)||'Visitante'):(S.fn||'Fazendeiro'),14)||'Visitante'}
function fmLvl(){
  if(!VISIT)return level().l;
  var x=(VISIT.me&&+VISIT.me.xp)||0,l=1;while(x>=need(l)){x-=need(l);l++}return l;
}
function fmIdent(){
  var o={fm:1,v:1,ow:VISIT?0:1,n:fmName(),g:S.g==='m'?'m':'f',hr:pHR(),eq:S.eq||{},lv:fmLvl(),x:Math.round(S.px*50)/50,y:Math.round(S.py*50)/50};
  if(!VISIT&&window.KHT&&KHT.code)o.fr=KHT.code;
  return o;
}
function fmRoom(){
  if(VISIT)return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(VISIT.uid))?'f-'+String(VISIT.uid).toLowerCase():'';
  if(!frOn()||PZ.on||FM.away||!S.g)return '';
  var u=KHT.uid;if(!u||!FR.list.some(function(f){return f.st==='friend'}))return '';
  return 'f-'+u;
}
function fmSync(){
  if(BOOTING){setTimeout(fmSync,500);return}
  var w=fmRoom();
  if(w===FM.room)return;
  if(FM.room)fmStop();
  if(w)fmStart(w);
}
function fmStart(w){
  if(!PZ_WS||FM.room||MPT.mode!=='none'||MPT.busy)return;
  FM.room=w;FM.on=true;MPT.room=w;MPT.busy=true;MPT.q=null;
  MPT.mine=fmIdent();FM.sent={};FM.tSend=0;FM.dirty=true;
  FM.me={el:pzNewEl(true),bub:null,bubUntil:0,h2:0};FM.me.el.firstChild.textContent=fmName();FM.me.el.style.display='none';
  FM.sub=function(){FM.dirty=true};MPT.subs.push(FM.sub);
  document.body.classList.add('fmlive');
  PZLOG.length=0;pzChatRender();
  if(VISIT){FM.chat=true;fmChatUI();pzLog('sys',null,'Você está na fazenda de '+(VISIT.name||'seu amigo')+'. Converse aqui embaixo. /ajuda mostra os gestos.')}
  fmBanner();
  mpWsOpen(function(){MPT.busy=false;FM.dirty=true});
}
function fmRemoveAv(id){var a=FM.av[id];if(!a)return;pzFree(a);if(a.el.parentNode)a.el.parentNode.removeChild(a.el);delete FM.av[id]}
function fmStop(){
  if(!FM.room)return;
  var i=MPT.subs.indexOf(FM.sub);if(i>-1)MPT.subs.splice(i,1);FM.sub=null;
  MPT.closing=1;try{if(MPT.ws)MPT.ws.close()}catch(e){}
  MPT.ws=null;MPT.mode='none';MPT.state='';MPT.wp={};MPT.q=null;clearTimeout(MPT.qt);MPT.qt=0;MPT.mine={};MPT.peers=[];MPT.busy=false;MPT.room='';MPT.gen=(MPT.gen||0)+1;
  Object.keys(FM.av).forEach(fmRemoveAv);
  if(FM.me&&FM.me.el.parentNode)FM.me.el.parentNode.removeChild(FM.me.el);FM.me=null;
  FM.room='';FM.on=false;FM.chat=false;FM.peers=0;FM.owner=0;
  document.body.classList.remove('fmlive','fmchat');
}
function fmChatUI(){document.body.classList.toggle('fmchat',!!FM.chat);if(FM.chat)pzChatApply()}
function fmBanner(){
  var e=document.getElementById('vsst');if(!e||!VISIT)return;
  var nm=VISIT.name||'Seu amigo';
  e.textContent=MPT.state==='ok'?(FM.owner?'🟢 '+nm+' está na fazenda agora':'⚪ '+nm+' não está na fazenda agora'):(MPT.state==='full'?'Fazenda cheia: só dá para olhar':'Conectando…');
}
function fmSyncPeers(){
  var seen={},n=0,ow=0;
  MPT.peers.forEach(function(pe){
    var p=pe.p;if(pe.me||!p||p.fm!==1)return;if(!VISIT&&p.ow===1)return;
    var x=pzNum(p.x,0,W),y=pzNum(p.y,0,H);if(x===null||y===null)return;
    var a=FM.av[pe.id],fresh=!a;
    if(fresh){a=FM.av[pe.id]=pzNewAv(pe.id);a.cont=scene;a.ek=p.em&&typeof p.em==='object'?p.em.k:null;a.sk=p.sy&&typeof p.sy==='object'?p.sy.k:null}
    seen[pe.id]=1;n++;if(p.ow===1)ow=1;
    a.tx=x;a.ty=y;if(!a.init){a.x=x;a.y=y;a.init=1}
    a.ow=p.ow===1?1:0;a.lv=(+p.lv>0)?Math.round(+p.lv):0;
    var nm=pzClean(p.n,14)||'Visitante',lb=(a.ow?'🏡 ':'')+nm;
    if(nm!==a.n||fresh){a.n=nm;a.el.firstChild.textContent=lb}
    if(fresh){
      pzLog('sys',null,a.ow?nm+' está na fazenda':nm+' entrou na fazenda');
      if(!VISIT&&!a.ow)say('Você tem visita: '+nm+' entrou na sua fazenda!');
    }
    pzRig(a,p);
    var em=p.em;if(em&&typeof em==='object'&&em.k!==a.ek){a.ek=em.k;if(PZE.indexOf(em.e)>-1)pzShowEmote(a,em.e)}
    var sy=p.sy;if(sy&&typeof sy==='object'&&sy.k!==a.sk){a.sk=sy.k;var t0=pzClean(sy.t,100);pzShowBubble(a,t0);if(t0)pzLog('msg',a.n||nm,t0)}
  });
  Object.keys(FM.av).forEach(function(id){if(!seen[id]){var a0=FM.av[id];pzLog('sys',null,((a0&&a0.n)||'Visitante')+' saiu da fazenda');fmRemoveAv(id)}});
  FM.peers=n;FM.owner=ow;
  var ch=!!VISIT||n>0;if(ch!==FM.chat){FM.chat=ch;fmChatUI()}
  fmBanner();
  if(VISIT)visitWatch();
}
function fmGy(x,y){var g=0;try{g=TVX.ground(S.tiles||{},x,y)||0}catch(e){}return g}
function fmFrame(ts,dt){
  if(FM.dirty){FM.dirty=false;fmSyncPeers()}
  var ids=Object.keys(FM.av),i,a;
  for(i=0;i<ids.length;i++){
    a=FM.av[ids[i]];a.t+=dt;pzAvFrame(a,ts,dt);
    if(a.R){a.gy=fmGy(a.x,a.y);a.R.root.position.y+=a.gy}
    pzPlace(a,a.x,a.y,a.h+.05+(a.gy||0),ts);
  }
  var m=FM.me;
  if(m){
    if(!FM.peers&&!m.bub){if(m.el.style.display!=='none')m.el.style.display='none'}
    else{
      if(!m.h2&&VX.R){try{var b=new THREE.Box3().setFromObject(VX.R.root);m.h2=Math.max(1.5,b.max.y)+.1}catch(e){m.h2=2}}
      pzPlace(m,S.px,S.py,(m.h2||2)+.05+PGY,ts);
    }
  }
  fmSend(ts);
}
function fmSend(ts){
  if(ts<FM.tSend||MPT.mode!=='ws')return;FM.tSend=ts+110;
  var cur={x:Math.round(S.px*50)/50,y:Math.round(S.py*50)/50},patch={},ch=false;
  for(var k in cur)if(FM.sent[k]!==cur[k]){patch[k]=cur[k];FM.sent[k]=cur[k];ch=true}
  if(ch)mpPres(patch);
}
document.addEventListener('visibilitychange',function(){
  clearTimeout(FM.hidT);
  if(document.hidden){if(!VISIT)FM.hidT=setTimeout(function(){if(document.hidden){FM.away=1;fmSync()}},45000)}
  else if(FM.away){FM.away=0;fmSync()}
});
setInterval(function(){try{fmSync()}catch(e){}},15000);

/* ===== visita: a fazenda do dono se atualiza sozinha enquanto você olha ===== */
var VRF={busy:0,rv:null,sg:null};
function visitSecs(o){
  var f=function(k){try{return JSON.stringify(o[k]===undefined?null:o[k])}catch(e){return ''}};
  return {plots:f('plots'),deco:f('deco'),animals:f('animals'),tiles:f('tiles'),rem:f('rem'),world:[o.fw,o.fh,o.tox,o.toy,o.exp].join(',')};
}
if(VISIT){try{VRF.sg=visitSecs(JSON.parse(VISIT.data))}catch(e){}}
function visitApply(o){
  var n=visitSecs(o),c={},any=false,old=VRF.sg||{};
  Object.keys(n).forEach(function(k){c[k]=n[k]!==old[k];if(c[k])any=true});
  VRF.sg=n;
  if(!any)return;
  var oldK={};S.plots.forEach(function(p){oldK[p.x+','+p.y]=1});
  var LOC={g:1,hair:1,bg:1,face:1,eq:1,own:1,px:1,py:1,tut:1,ls:1};
  Object.keys(o).forEach(function(k){if(!LOC[k]&&k!=='__proto__'&&k!=='constructor'&&k!=='prototype')S[k]=o[k]});
  S.deco=S.deco||[];S.rem=S.rem||[];S.animals=S.animals||[];S.pr=S.pr||{};S.stor=S.stor||[];S.pk=S.pk||0;S.plots=S.plots||[];
  if(!S.deco.some(function(d){return d.id==='lago'}))S.deco.push({id:'lago',x:11,y:1,r:0});
  S.exp=S.exp||0;S.st=S.st||{time:0,harv:0,earned:0,spent:0};S.fw=S.fw||14+S.exp;S.fh=S.fh||10+S.exp;S.tox=S.tox||0;S.toy=S.toy||0;
  S.fn=o.fn||VISIT.name||'Fazendeiro';S.fz=o.fz||'Fazenda';
  W=S.fw;H=S.fh;
  S.px=Math.max(.6,Math.min(W-.6,S.px));S.py=Math.max(.6,Math.min(H-.6,S.py));
  if(c.world||c.rem){applyWorld();clearPlots();rebuildTiles();rebuildDeco();rebuildAnimals();buildTrees()}
  else{
    if(c.plots){clearPlots();var t0=performance.now();S.plots.forEach(function(p){var k=p.x+','+p.y;if(!oldK[k])PNEW[k]=t0})}
    if(c.tiles)rebuildTiles();
    if(c.deco)rebuildDeco();
    if(c.animals)rebuildAnimals();
  }
  COLR=null;
  try{hud()}catch(e){}
}
function visitRefresh(){
  if(!VISIT||VRF.busy||BOOTING||!window.KHT||!KHT.rpc)return;
  VRF.busy=1;
  KHT.rpc('kht_visit',{p_uid:VISIT.uid}).then(function(r){
    VRF.busy=0;
    var j=r&&r.j;if(!r||!r.ok||!j||!j.ok||typeof j.data!=='string'||j.data===VISIT.data)return;
    var o=null;try{o=JSON.parse(j.data)}catch(e){}
    if(!o||typeof o!=='object')return;
    VISIT.data=j.data;
    try{visitApply(o)}catch(e){reportErr(e)}
  },function(){VRF.busy=0});
}
function visitWatch(){
  var pe=null;MPT.peers.forEach(function(q){if(!q.me&&q.p&&q.p.fm===1&&q.p.ow===1)pe=q});
  if(!pe)return;
  var rv=pe.p.rv;
  if(VRF.rv===null){VRF.rv=rv;return}
  if(rv!==VRF.rv){VRF.rv=rv;visitRefresh()}
}
if(VISIT)setInterval(function(){if(!document.hidden)visitRefresh()},20000);
else if(window.KHT){
  FM.rv=Math.floor(Math.random()*1000000);
  KHT.onpush=function(){if(FM.on&&MPT.mode==='ws'){FM.rv=(FM.rv+1)%1000000;mpPres({rv:FM.rv})}};
}
setInterval(save,5000);setInterval(function(){ensureQuests();hud()},20000);

