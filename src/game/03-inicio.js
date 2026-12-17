var CROPCAT={};
var BASM={cenoura:'rai',alface:'fol',milho:'gra',morango:'fru',tomate:'leg',abobora:'leg',melancia:'fru',girassol:'flo'};
CROPS.forEach(function(c,i){c.cat=BASM[c.id]||'bas';c._i=i});
NEWC.forEach(function(c,i){c._i=100+i;CROPS.push(c)});
CROPS.sort(function(a,b){return a.lvl-b.lvl||a._i-b._i});
var CROPM={};CROPS.forEach(function(c){CROPM[c.id]=c;CROPCAT[c.id]=c.cat});
var TREES=[[0,0],[1,0],[13,0],[12,9],[0,8],[13,5],[7,0],[6,9],[4,3],[9,6],[10,3],[3,6],[2,4],[11,7],[1,2],[12,5]];
var ZONES=[{x0:3,y0:2,x1:10,y1:7},{x0:2,y0:1,x1:11,y1:8},{x0:1,y0:0,x1:12,y1:9},{x0:0,y0:0,x1:13,y1:9}];
var COSTS=[null],MAXEXP=30,TREE_COST=25;for(var ci=1;ci<=MAXEXP;ci++)COSTS.push({gold:500*ci*ci,lvl:ci<=10?5*ci:50+3*(ci-10)});
function inZone(tx,ty){return tx>=0&&ty>=0&&tx<W&&ty<H}
var BLOCK={};
TREES.forEach(function(t){BLOCK[t[0]+','+t[1]]=1});


function fresh(){return{gt:2,xpc:2,coins:40,xp:0,plots:[{x:6,y:4,c:null,t:0},{x:7,y:4,c:null,t:0},{x:6,y:5,c:null,t:0},{x:7,y:5,c:null,t:0}],px:5,py:4,deco:[{id:'lago',x:11,y:1,r:0}],rem:['4,3','9,6','10,3','3,6'],animals:[],exp:0,mv:3,st:{time:0,harv:0,earned:0,spent:0}}}
function load(k){try{var r=localStorage.getItem(k);return r?JSON.parse(r):null}catch(e){return null}}
var PZ={on:false};
function save(){try{if(VISIT||window.KHT&&KHT.block)return;S.ls=Date.now();var _pz=PZ.on,_a,_b;if(_pz){_a=S.px;_b=S.py;S.px=PZ.fx;S.py=PZ.fy}try{var _raw=JSON.stringify(S);if(window.KHT&&KHT.on)KHT.mem=_raw;else localStorage.setItem(KEY,_raw)}finally{if(_pz){S.px=_a;S.py=_b}}if(window.KHT)KHT.saved()}catch(e){}}
function cloudLoad(){try{return window.KHT&&KHT.mem?JSON.parse(KHT.mem):null}catch(e){return null}}
var VISIT=window.__KHTVISIT||null;
function visitLoad(){
  try{
    var o=JSON.parse(VISIT.data);if(!o||typeof o!=='object')return null;
    var m=VISIT.me;if(m&&typeof m==='object'){o.cfg=(m.cfg&&typeof m.cfg==='object')?m.cfg:undefined;o.mute=m.mute?1:0}
    if(m&&typeof m==='object')['g','hair','bg','face','eq','own'].forEach(function(k){if(m[k]!==undefined)o[k]=m[k]});
    VISIT.fp=[+o.px||5,+o.py||5];VISIT.fo={g:o.g,hair:o.hair,bg:o.bg,face:o.face,eq:o.eq,own:o.own};
    var fw=+o.fw||14,fh=+o.fh||10;o.px=Math.max(.6,Math.min(fw-.6,VISIT.fp[0]+1.5));o.py=Math.max(.6,Math.min(fh-.6,VISIT.fp[1]+1.1));
    o.tut='done';if(o.g!=='m'&&o.g!=='f')o.g='f';o.fn=o.fn||VISIT.name||'Fazendeiro';o.fz=o.fz||'Fazenda';
    return o;
  }catch(e){return null}
}
var S=(VISIT&&visitLoad())||(VISIT?fresh():null)||(window.KHT&&KHT.on?(cloudLoad()||fresh()):null)||load(KEY)||load(OLD)||fresh(),mode=null,openPlot=null,target=null,pending=null,keys={};S.deco=S.deco||[];S.rem=S.rem||[];S.animals=S.animals||[];S.pr=S.pr||{};S.stor=S.stor||[];S.pk=S.pk||0;var OFF0=S.ls||0,FDT=.016;
if(!S.deco.some(function(d){return d.id==='lago'}))S.deco.push({id:'lago',x:11,y:1,r:0});S.exp=S.exp||0;S.st=S.st||{time:0,harv:0,earned:0,spent:0};
if(S.mv!==3){var oldC=[0,500,1500,4000],rfd=0;for(var oi=1;oi<=S.exp&&oi<4;oi++)rfd+=oldC[oi];S.coins+=rfd;S.st.spent=Math.max(0,S.st.spent-rfd);S.exp=0;S.mv=3}
S.fw=S.fw||14+S.exp;S.fh=S.fh||10+S.exp;S.tox=S.tox||0;S.toy=S.toy||0;W=S.fw;H=S.fh;
var XPN=[45,430,1200,2200,5200,7100,9600,13000,16000,21000,27000,34000,43000,53000,67000,83000,100000,130000,160000,190000,220000,250000,280000,310000,350000,390000,430000,470000,520000,570000,620000,680000,730000,800000,850000,890000,930000,970000,1000000,1100000,1100000,1100000,1200000,1200000,1300000,1300000,1400000,1400000,1500000,1500000,1600000,1600000,1700000,1700000,1800000,1800000,1900000,1900000,2000000,2000000,2100000,2200000,2200000,2300000,2300000,2400000,2500000,2500000,2600000,2600000,2700000,2800000,2800000,2900000,3000000,3000000,3100000,3200000,3200000,3300000,3400000,3400000,3500000,3600000,3600000,3700000,3800000,3900000,3900000,4000000,4100000,4200000,4200000,4300000,4400000,4500000,4500000,4600000,4700000];
function need(l){return l<=99?XPN[Math.max(1,l)-1]:Math.round(4700000*Math.pow(1.02,l-99))}
/* conversão do XP salvo para a curva nova (mantém o nível) */
/* porteira passou a ocupar 2 espaços: as antigas voltam para o estoque de decorações */
function gateMigrate(){if(S.gt===2)return;S.stor=S.stor||[];S.deco=(S.deco||[]).filter(function(d){if(d.id==='porteira'){S.stor.push({id:'porteira'});return false}return true});S.gt=2}
function xpMigrate(){if(S.xpc===2)return;var x=Math.max(0,S.xp||0),lo=Math.max(1,Math.floor((1+Math.sqrt(1+x/5))/2)),fr=(x-20*lo*(lo-1))/(40*lo),n=0;for(var i=1;i<lo;i++)n+=need(i);S.xp=Math.round(n+fr*need(lo));S.xpc=2}
function level(){var l=1,x=S.xp;while(x>=need(l)){x-=need(l);l++}return{l:l,cur:x,max:need(l)}}
function crop(id){return CROPM[id]}
/* ---------- Fazenda no servidor (anti-fraude): o jogo só envia intenções e mostra o que o servidor devolve ---------- */
var SV={on:!!(window.KHT&&KHT.on&&KHT.fm&&KHT.fm.on&&!VISIT),q:Promise.resolve(),bz:{},dead:false,lt:0};
SV.uuid=function(){try{if(window.crypto&&crypto.randomUUID)return crypto.randomUUID()}catch(e){}return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)})};
SV.T=function(t){return t?KHT.fm.T(t):t};
SV.later=function(){var n=Date.now();if(n-SV.lt>4000){SV.lt=n;say('Esta parte do jogo ainda está sendo levada para o servidor. Em breve!')}return false};
SV.ERR={wait:'Volte daqui a pouco: você recusou essa missão agora há pouco.',notcur:'Essa missão da história ainda não está disponível.',stale:'As missões do dia mudaram. Fale com o NPC de novo.',nogal:'Você precisa do galpão para entregar itens.',notact:'Aceite a missão primeiro.',nomq:'Missão não encontrada.',coins:'Koins insuficientes.',lvl:'Seu nível ainda não permite isso.',busy:'Este canteiro já está ocupado.',crop:'Planta inválida.',noplot:'Canteiro não encontrado.',notready:'Ainda não está pronto.',empty:'Não há nada plantado aqui.',item:'Item inválido.',none:'Você não tem esse item.',nobld:'Construção não encontrada.',recipe:'Receita inválida.',full:'Todos os espaços estão ocupados.',ingredients:'Faltam ingredientes no estoque.',fert:'Adubo inválido.',already:'Esta planta já foi adubada neste ciclo.',ready:'Esta planta já está pronta.',noplant:'Toque numa planta que esteja crescendo.',noanimal:'Animal não encontrado.',incomplete:'O pedido ainda está incompleto.',limit:'Limite de hoje atingido.',done:'Já entregue nesta semana.',noorder:'Pedido indisponível.',idx:'Pedido inválido.',net:'Sem conexão com o servidor. Tente de novo.',auth:'Sua sessão expirou. Entre de novo.'};
SV.ERR.rate='Muitas ações em pouco tempo. Espere alguns segundos.';
SV.fatal=function(m){if(SV.dead)return;SV.dead=true;try{KHT.block=true}catch(e){}say(m);setTimeout(function(){location.reload()},2500)};
SV.err=function(j){
  var e=(j&&j.err)||'net';say(SV.ERR[e]||'Não foi possível concluir agora.');
  if(e==='busy'||e==='empty'||e==='notready'||e==='noplot'||e==='already'||e==='ready'||e==='noplant'||e==='incomplete')SV.refresh();
};
SV.rpc=function(fn,args){
  var n=0;
  function go(){return KHT.rpc(fn,args).then(function(r){
    if(r.ok)return r.j;
    if(r.err==='auth'){SV.fatal('Sua sessão expirou. Entre de novo.');return{ok:false,err:'auth'}}
    if(r.msg==='nostate'){SV.fatal('Sua fazenda precisa ser recarregada.');return{ok:false,err:'net'}}
    if(r.msg==='rate')return{ok:false,err:'rate'};
    if(++n<3)return new Promise(function(ok){setTimeout(ok,600*n)}).then(go);
    return{ok:false,err:'net'};
  })}
  return go();
};
/* v272: ignora itens que esta versao do jogo ainda nao conhece (nao quebra a conta) */
function invKnown(o){var r={};Object.keys(o||{}).forEach(function(k){var p=k.slice(0,2),id=k.slice(2);
  if(p==='c:'&&typeof crop==='function'&&!crop(id))return;
  if(p==='a:'&&!ANIMALS[id])return;
  if(p==='p:'&&!PROD[id])return;
  r[k]=o[k]});return r}
SV.apply=function(j,par){
  var f=KHT.fm;
  if(j.rev!=null){
    if(!par&&f.rev>0&&j.rev>f.rev+1){SV.fatal('Seu jogo foi alterado em outro aparelho. Recarregando…');return false}
    if(j.rev<f.rev)return false;
    f.rev=j.rev;
  }
  if(j.coins!=null)S.coins=j.coins;
  if(j.xp!=null&&j.caught===undefined)S.xp=j.xp;   /* resposta da pesca (caught): xp é de pesca, não da conta */
  if(j.inv)S.inv=invKnown(j.inv);
  if(j.fv)S.fv=j.fv;
  if(j.pr)S.pr=j.pr;
  if(j.q&&j.q.list)S.q=j.q;
  if(j.wq&&j.wq.list)S.wq=j.wq;
  if(j.pk!=null)S.pk=j.pk;
  ['ck','lg','ach','enc','pg','col'].forEach(function(k){if(j[k]&&typeof j[k]==='object')S[k]=j[k]});
  if(j.own&&j.own.length)S.own=j.own;
  SV.norm();
  if(j.st){S.st=S.st||{};['earned','spent','harv','prod','cr','fz','ordn','bt','ab','abk','hb','ci','hv'].forEach(function(k){if(j.st[k]!=null)S.st[k]=j.st[k]})}
  return true;
};
SV.call=function(fn,args,par){
  var run=function(){return SV.rpc(fn,args||{}).then(function(j){if(j&&j.ok)SV.apply(j,par);return j})};
  if(par)return run();
  var p=SV.q.then(run);SV.q=p.catch(function(){});return p;
};
SV.plot=function(p,sp){
  if(!sp)return;
  var kc=sp.c&&(typeof crop!=='function'||crop(sp.c))?sp.c:null;p.c=kc;p.t=kc?SV.T(sp.t):0;p.d=sp.d||0;p.b=sp.b||0;p.pn=sp.pn||0;p.fz=sp.fz||0;
  if(sp.tree)p.tree=1;p.re=sp.re?1:0;
};
SV.ordApply=function(j){
  if(j.ord)S.ord=j.ord.map(function(o){if(o&&o.wait)o.wait=SV.T(o.wait);return o});
  if(j.wo)S.wo=j.wo;
  if(j.od)S.od=j.od;
};
SV.refresh=function(){
  if(SV.rf)return;SV.rf=1;
  SV.call('fm_get',{},true).then(function(j){
    SV.rf=0;if(!j||!j.ok||j.empty)return;
    var P={};S.plots.forEach(function(p){P[p.x+','+p.y]=p});
    (j.plots||[]).forEach(function(sp){var p=P[sp.x+','+sp.y];if(p)SV.plot(p,sp)});
    var A={};S.animals.forEach(function(a){A[a.x+','+a.y+','+a.id]=a});
    (j.animals||[]).forEach(function(sa){var a=A[sa.x+','+sa.y+','+sa.id];if(a)anX(sa,SV.T,a)});if(j.brd)S.brd=brdX(j.brd,SV.T);if(j.pend)S.pend=pendX(j.pend,SV.T);
    var D={};S.deco.forEach(function(d){D[d.id+'|'+d.x+'|'+d.y]=d});
    (j.deco||[]).forEach(function(sd){var d=D[sd.id+'|'+sd.x+'|'+sd.y];if(!d)return;
      if(sd.jobs&&(sd.jobs.length||d.jobs))d.jobs=sd.jobs.map(function(q){var o={r:q.r,t:SV.T(q.t)};if(q.d)o.d=+q.d;return o});
      if(sd.extra&&sd.extra.an)d.an=sd.extra.an.map(function(a){return anX(a,SV.T)});if(sd.id==='lagop')pondApply(d,(sd.extra&&sd.extra.fi)||[])});
    SV.ordApply(j);save();hud();
  });
};
/* ---------- Etapa 2A: compras e layout no servidor ---------- */
(function(){var E=SV.ERR;
E.stor='Este item não está guardado.';E.have='Você já tem este item.';E.limit='Limite atingido (nível ou quantidade).';E.trophy='Chegue ao prestígio máximo na planta para liberar este troféu.';E.nogal='Você precisa de um galpão.';E.max='Já está no máximo.';E.noup='Este item não pode ser evoluído.';E.jobs='Colete a produção antes.';E.animals='Tire os animais antes.';E.galpao='Esvazie o galpão antes.';E.pfull='O lago está cheio. Melhore o lago de pesca para caberem mais peixes.';E.nopond='Não achei o lago de pesca.';E.pfish='Retire os peixes do lago de pesca antes.';E.nofish='Esse peixe não está mais no balde.';E.empty='Não há peixes para isso.';E.notready='Ainda não está pronto.';E.lago='O lago não pode ser vendido nem guardado.';E.nostore='Não dá para guardar este item.';E.notree='Não há árvore aí.';E.owned='Você já tem isso.';E.bad='Ação inválida.';E.nobld='Você precisa da construção certa para este animal.';E.item='Item inválido.';})();
SV.fd=function(id,x,y){return S.deco.filter(function(q){return q.id===id&&q.x===x&&q.y===y})[0]};
SV.reopen=function(x,y){var nd=S.deco.filter(function(q){return q.x===x&&q.y===y&&BLD[q.id]})[0];if(nd)bldDialog(nd)};
SV.mapDeco=function(d){
  var e={id:d.id,x:d.x,y:d.y,r:d.r||0};
  if(d.lv>1||BLD[d.id]||WSLIM[d.id]||d.id==='galpao')e.lv=d.lv||1;
  if(d.t)e.t=SV.T(d.t);if(d.last)e.last=d.last;
  if(WS[d.id]||(d.jobs&&d.jobs.length))e.jobs=(d.jobs||[]).map(function(q){var o={r:q.r,t:SV.T(q.t)};if(q.d)o.d=+q.d;return o});
  if(d.id==='porteira'&&d.extra&&d.extra.open)e.open=1;
  if(BLD[d.id])e.an=((d.extra&&d.extra.an)||[]).map(function(a){return anX(a,SV.T)});
  if(d.id==='lagop')e.fi=((d.extra&&d.extra.fi)||[]).map(function(f){return{s:f.s,l:+f.l,w:+f.w,v:+f.v,t:SV.T(f.t)}});
  return e;
};
/* aplica o retrato do mundo devolvido pelo servidor e refaz o que aparece na tela */
SV.applyLay=function(l){
  if(!l)return;var w=l.world,chg=false;
  if(w){
    chg=(S.fw!==w.fw||S.fh!==w.fh||S.tox!==w.tox||S.toy!==w.toy||JSON.stringify(S.rem||[])!==JSON.stringify(w.rem||[]));
    S.exp=w.exp;S.fw=w.fw;S.fh=w.fh;S.tox=w.tox;S.toy=w.toy;S.rem=w.rem||[];if(w.own)S.own=w.own;S.hx=w.hx||{};S.fb=w.fb||{};W=S.fw;H=S.fh;
  }
  if(l.deco)S.deco=l.deco.filter(function(d){return DECO[d.id]}).map(SV.mapDeco);
  if(l.stor){S.stor=[];l.stor.forEach(function(q){if(!DECO[q.id])return;for(var i=0;i<q.qty;i++)S.stor.push(q.lv>1?{id:q.id,lv:q.lv}:{id:q.id})})}
  if(l.animals)S.animals=l.animals.filter(function(a){return ANIMALS[a.id]}).map(function(a){var e=anX(a,SV.T,{x:a.x,y:a.y});if(a.r!=null)e.r=a.r;return e});
  if(l.brd)S.brd=brdX(l.brd,SV.T);if(l.pend){S.pend=pendX(l.pend,SV.T);if(typeof pendBtn==='function')pendBtn()}
  if(l.plots){S.plots=l.plots.map(function(p){var e={x:p.x,y:p.y};SV.plot(e,p);return e});TRP=S.plots.some(function(p){return p.tree})}
  if(l.tiles)S.tiles=l.tiles;
  if(chg){applyWorld();buildTrees()}
  if(l.plots||chg)clearPlots();
  if(l.tiles||chg)rebuildTiles();
  rebuildDeco();rebuildAnimals();COLR=null;
};
SV.resync=function(){
  if(SV.rs)return;SV.rs=1;
  SV.call('fm_get',{},true).then(function(j){
    SV.rs=0;if(!j||!j.ok||j.empty)return;
    SV.applyLay({world:{exp:j.exp,fw:j.fw,fh:j.fh,tox:j.tox,toy:j.toy,rem:j.rem,own:j.own,hx:j.hx,fb:j.fb},deco:j.deco,stor:j.stor,animals:j.animals,plots:j.plots,tiles:j.tiles,brd:j.brd,pend:j.pend});
    SV.ordApply(j);save();hud();
  });
};
SV.lerr=function(j){
  var e=j&&j.err;
  if(e==='busy')say('Espaço ocupado ou fora do mapa.');
  else if(e==='none')say('Não encontrei isso aí. Atualizando o mapa…');
  else SV.err(j);
  if(e!=='coins'&&e!=='lvl'&&e!=='auth'&&e!=='net'&&e!=='skill'&&e!=='dormant'&&e!=='link'&&e!=='pts'&&e!=='cool'&&e!=='have')SV.resync();
};
/* chama o servidor, aplica saldo e retrato do mundo e só então executa o que for visual */
SV.act=function(fn,args,ok,fail){
  args.p_req=SV.uuid();
  return SV.call(fn,args).then(function(j){
    if(!j||!j.ok){SV.lerr(j);if(fail)fail(j);return j}
    if(j.lay)SV.applyLay(j.lay);
    if(ok)ok(j);save();hud();return j;
  });
};
/* arrastar para pintar: junta as células e manda em lotes */
SV.buf={};
SV.flush=function(kind,cell){
  var b=SV.buf[kind]=SV.buf[kind]||{c:[],t:0};b.c.push(cell);if(b.t)clearTimeout(b.t);
  b.t=setTimeout(function(){var cells=b.c;b.c=[];b.t=0;SV.sendCells(kind,cells)},220);
};
SV.sendCells=function(kind,cells){
  if(kind==='plot')SV.act('fm_buy_plots',{p_cells:cells});
  else if(kind.indexOf('tile:')===0)SV.act('fm_tiles',{p_t:kind.slice(5),p_cells:cells});
  else if(kind==='rm'){
    var bad=0,n=cells.length;
    cells.forEach(function(c,i){
      SV.call('fm_remove',{p_req:SV.uuid(),p_k:'p',p_x:c[0],p_y:c[1]}).then(function(j){
        if(!j||!j.ok)bad++;else if(i===n-1&&j.lay&&!bad)SV.applyLay(j.lay);
        if(i===n-1){if(bad){SV.lerr(j&&j.ok?{err:'none'}:j)}save();hud()}
      });
    });
  }
};
SV.paintPlot=function(tx,ty){
  if(!mode||mode.type!=='plot'||!canPlace(tx,ty))return;
  if(S.coins<PLOT_COST){say('Faltam '+(PLOT_COST-S.coins)+' Koins para criar canteiros.');return}
  S.coins-=PLOT_COST;S.st.spent+=PLOT_COST;var np={x:tx,y:ty,c:null,t:0};S.plots.push(np);plotIn(np);sfx('plant');hud();SPT.n++;SPT.rf+=PLOT_COST;say('Canteiros criados: '+SPT.n+' (−'+SPT.rf+' Koins)');
  SV.flush('plot',[tx,ty]);
};
SV.paintTile=function(tx,ty){
  if(!mode||mode.type!=='tile'||!inZone(tx,ty))return;
  S.tiles=S.tiles||{};var k=tx+','+ty,t=mode.t;
  if(t==='clear'){
    if(!S.tiles[k])return;var rf=Math.floor(TILET[S.tiles[k]].cost/2),told=S.tiles[k];tileFx(tx,ty,told,true);delete S.tiles[k];S.coins+=rf;S.st.spent=Math.max(0,S.st.spent-rf);rebuildTiles(tx,ty);hud();SV.flush('tile:clear',[tx,ty]);return;
  }
  if(S.tiles[k]===t||!isFree(tx,ty))return;
  var c=TILET[t].cost;if(S.coins<c){say('Faltam '+(c-S.coins)+' Koins.');return}
  S.coins-=c;S.st.spent+=c;S.tiles[k]=t;tileFx(tx,ty,t,false);rebuildTiles(tx,ty);hud();sfx('plant');SV.flush('tile:'+t,[tx,ty]);
};
SV.spade=function(p){
  var i=S.plots.indexOf(p);if(i<0)return;
  var rf=Math.floor(PLOT_COST/2);S.plots.splice(i,1);S.coins+=rf;S.st.spent=Math.max(0,S.st.spent-rf);
  plotOut(p);SPT.n++;SPT.rf+=rf;sfx('plant');hud();drawGhost();say('Canteiros removidos: '+SPT.n+' (+'+SPT.rf+' Koins)');
  SV.flush('rm',[p.x,p.y]);
};
SV.removePlot=function(p){
  var tree=p.tree;
  SV.act('fm_remove',{p_k:'p',p_x:p.x,p_y:p.y},function(j){say((tree?'Árvore removida: +':'Canteiro removido: +')+(j.refund||0)+' Koins.')});
};
SV.sellDeco=function(d){
  if(d.id==='lago')return;
  if(WS[d.id]&&(d.jobs||[]).length){say('Colete a produção antes de vender.');return}
  if(d.id==='galpao'&&((S.stor||[]).length||invTotal())){say('Esvazie o galpão (itens e estoque) antes de vendê-lo.');return}
  if(BLD[d.id]&&(d.an||[]).length){say('Venda os animais antes de vender a construção.');return}
  var o=DECO[d.id],gOut=DG[S.deco.indexOf(d)];
  SV.act('fm_remove',{p_k:'d',p_x:d.x,p_y:d.y},function(j){try{if(gOut)decoOut(gOut,d)}catch(e){}say(o.n+' vendida: +'+(j.refund||0)+' Koins.')});
};
SV.sellAnimal=function(an){
  var a=ANIMALS[an.id];
  SV.act('fm_remove',{p_k:'a',p_x:an.x,p_y:an.y},function(j){say(a.n+' vendida: +'+(j.refund||0)+' Koins.')});
};
SV.rotate=function(k,o){SV.act('fm_rotate',{p_k:k,p_x:o.x,p_y:o.y})};
SV.store=function(d){
  var nm=DECO[d.id].n;
  SV.act('fm_store',{p_x:d.x,p_y:d.y},function(){say(nm+' guardado no galpão.')});
};
SV.bldAnimal=function(d,id,sell){
  var x=d.x,y=d.y,ea=(d.an||[]).filter(function(q){return q.u===id})[0],A=ANIMALS[ea?ea.id:id],pr=Math.round(Math.floor(A.cost/2)*anSellF(ea));
  SV.act('fm_bld_animal',{p_x:x,p_y:y,p_aid:id,p_sell:!!sell},function(){
    say(sell?A.n+' vendido: +'+NF(pr)+' Koins.':A.n+' solto no mapa, perto da construção. Toque nele para mover.');
    SV.reopen(x,y);
  });
};
SV.moveIn=function(an){
  var A=ANIMALS[an.id],bs=S.deco.filter(function(d){return d.id===A.home}),bn=DECO[A.home].n;
  if(!bs.length){say('Você precisa de um '+bn+'. Compre na aba Construções.');return}
  if(!bs.some(function(d){return (d.an||[]).length<BLD[d.id].cap[(d.lv||1)-1]})){say(bn+' cheio. Evolua a construção ou compre outro.');return}
  SV.act('fm_move_animal_in',{p_x:an.x,p_y:an.y},function(){say(A.n+' agora mora no '+bn+'.')});
};
SV.buyAnimalIn=function(k){
  var a=ANIMALS[k];
  if(level().l<a.lvl){say('Precisa do nível '+a.lvl+'.');return}
  var bs=S.deco.filter(function(d){return d.id===a.home});
  if(!bs.length){say('Você precisa de um '+DECO[a.home].n+'. Compre na aba Construções.');return}
  if(!bs.some(function(d){return (d.an||[]).length<BLD[d.id].cap[(d.lv||1)-1]})){say(DECO[a.home].n+' cheio. Evolua a construção ou compre outro.');return}
  if(S.coins<a.cost){say('Faltam '+(a.cost-S.coins)+' Koins para '+a.n+'.');return}
  SV.act('fm_buy_animal_in',{p_id:k},function(){shopUI();say(a.n+' comprado! Mora no '+DECO[a.home].n+'.')});
};
SV.upgrade=function(d,msg){
  var id=d.id,x=d.x,y=d.y;
  SV.act('fm_upgrade',{p_x:x,p_y:y},function(){var nd=SV.fd(id,x,y),gu=nd&&DG[S.deco.indexOf(nd)];if(gu)buildFx(nd,gu);if(msg)say(msg)});
};
SV.upgradeBld=function(d){
  var b=BLD[d.id],lv=d.lv||1;if(lv>=b.cap.length)return;
  if(level().l<b.upLvl[lv-1]){say('Evoluir exige o nível '+b.upLvl[lv-1]+'.');return}
  if(S.coins<b.upCost[lv-1]){say('Faltam '+(b.upCost[lv-1]-S.coins)+' Koins para evoluir.');return}
  SV.upgrade(d,DECO[d.id].n+' evoluído! Agora cabem '+b.cap[lv]+' animais.');
};
SV.treeRemove=function(tx,ty){SV.act('fm_tree_remove',{p_x:tx,p_y:ty},function(){say('Árvore removida.')})};
SV.fertBuy=function(id,q){
  var F=FBUY[id],left=F.lim-fbUsed(id);q=Math.min(q,left);
  if(!hasGalpao()){say('Você precisa de um galpão para guardar os adubos.');return}
  if(level().l<F.lvl){say('Precisa do nível '+F.lvl+'.');return}
  if(q<1){say('Limite diário de '+PROD[id].n+' atingido. Volta amanhã!');return}
  if(S.coins<F.p*q){say('Faltam '+(F.p*q-S.coins)+' Koins.');return}
  SV.act('fm_fert_buy',{p_id:id,p_q:q},function(j){if(j.fb)S.fb=j.fb;sfx('plant');say(PROD[id].e+' '+(j.bought||q)+'× '+PROD[id].n+' comprado'+((j.bought||q)>1?'s':'')+' (−'+(F.p*(j.bought||q))+' Koins).')});
};
SV.buyItem=function(id){
  var it=itemById(id);
  if(it.g!=='u'&&it.g!==(S.g||'f')){say('Este item não está disponível para o seu personagem.');return}
  if(S.own.indexOf(id)>-1){wearItem(id);return}
  if(level().l<it.lvl){say('Precisa do nível '+it.lvl+'.');return}
  if(S.coins<it.cost){say('Faltam '+(it.cost-S.coins)+' Koins.');return}
  var k='c'+id;if(SV.bz[k])return;SV.bz[k]=1;
  SV.act('fm_buy_cloth',{p_id:id,p_g:S.g||'f'},function(j){SV.bz[k]=0;if(j.own)S.own=j.own;window.RPTRY=null;S.eq[it.slot]=id;applyChar();shopUI();say(it.n+' comprado e vestido!')},function(){SV.bz[k]=0});
};
SV.buySet=function(id){
  var s=setFind(id),g=S.g||'f',pcs=setPieces(s,g),miss=setMiss(pcs);
  if(!miss.length){wearSet(id);return}
  var pr=setPrice(pcs),lv=setLvl(pcs);
  if(level().l<lv){say('Precisa do nível '+lv+'.');return}
  if(S.coins<pr){say('Faltam '+(pr-S.coins)+' Koins.');return}
  if(SV.bz.set)return;SV.bz.set=1;
  SV.act('fm_buy_set',{p_id:id,p_g:g},function(j){SV.bz.set=0;if(j.own)S.own=j.own;S.eq=setEq(pcs);applyChar();shopUI();say('Conjunto '+s.n+' comprado e vestido!')},function(){SV.bz.set=0});
};
SV.expand=function(side){
  var nx=COSTS[S.exp+1],sd=expSides(),add=sd[side];
  if(!nx||!(add>0))return;
  if(level().l<nx.lvl){say('Você precisa do nível '+nx.lvl+' para expandir.');return}
  if(S.coins<nx.gold){say('Faltam '+(nx.gold-S.coins)+' Koins para expandir.');return}
  SV.act('fm_expand',{p_side:side},function(){
    var dx=side==='w'?add:0,dy=side==='n'?add:0;
    if(dx||dy){
      try{if(typeof VIS!=='undefined')VIS.forEach(function(v){v.x+=dx;v.y+=dy;if(v.tx!==undefined){v.tx+=dx;v.ty+=dy}})}catch(e){}
      S.px+=dx;S.py+=dy;target=null;ppath=null;ppathFor=null;pending=null;lastT=null;
    }
    setMode(null);say('Fazenda expandida para '+W+'×'+H+'!');
  });
};
SV.msMove=function(dx,dy){
  var items=MS.sel.map(function(it){return {k:it.k,x:it.o.x,y:it.o.y}}),n=items.length;
  SV.act('fm_move_many',{p_items:items,p_dx:dx,p_dy:dy},function(){MS.sel=[];setMode(null);say(n+' iten'+(n>1?'s movidos':' movido')+'!')});
};
/* toque no mapa com um modo ativo: animal, árvore, mover, remover, canteiro, construção/decoração */
SV.placeMode=function(tx,ty){
  var m=mode,t=m.type;
  if(SV.bz.pm)return;
  var done=function(){SV.bz.pm=0};
  if(t==='animal'){
    var an=ANIMALS[m.id];
    if(level().l<an.lvl){say('Precisa do nível '+an.lvl+'.');return}
    if(!canPlace(tx,ty)){say('Espaço ocupado ou fora do mapa.');return}
    if(S.coins<an.cost){say('Faltam '+(an.cost-S.coins)+' Koins para '+an.n+'.');return}
    SV.bz.pm=1;
    SV.act('fm_buy_animal',{p_id:m.id,p_x:tx,p_y:ty,p_r:curRot},function(){done();say(an.n+' comprada! Produz '+an.pn+' a cada '+fmtDur(an.time)+'.')},done);
    return;
  }
  if(t==='tree'){
    var tc=crop(m.id);
    if(level().l<tc.lvl){say('Precisa do nível '+tc.lvl+'.');return}
    if(!canPlace(tx,ty)){say('Espaço ocupado ou fora do mapa.');return}
    if(S.coins<tc.cost){say('Faltam '+(tc.cost-S.coins)+' Koins para '+tc.n+'.');return}
    SV.bz.pm=1;
    SV.act('fm_plant_tree',{p_crop:m.id,p_x:tx,p_y:ty},function(j){
      done();var np={x:tx,y:ty};SV.plot(np,j.plot);np.tree=1;S.plots.push(np);TRP=true;qAdd('plant',1);fxPlant(np,tc);
      say(j.prestUp?'⭐ Prestígio '+j.prest+' em '+tc.n+'!':tc.n+' plantada! Ela dá frutos de novo depois de cada colheita.');
    },done);
    return;
  }
  if(t==='move'){
    var p=m.plot,k=p.id?(ANIMALS[p.id]?'a':'d'):'p',was=p.id?(ANIMALS[p.id]?'Animal movido!':'Item movido!'):(p.tree?'Árvore movida!':'Canteiro movido!');
    if(!canPlace(tx,ty)){say('Espaço ocupado ou fora do mapa.');return}
    SV.bz.pm=1;
    SV.act('fm_move',{p_k:k,p_x:p.x,p_y:p.y,p_nx:tx,p_ny:ty,p_nr:(k==='p'?null:curRot)},function(){done();say(was);setMode(null)},done);
    return;
  }
  if(t==='remove'){
    var d=decoAt(tx,ty),pl=plotAt(tx,ty),an0=animalAt(tx,ty);
    if(an0){sellAnimal(an0);return}
    if(d&&d.id==='lago'){say('O lago não pode ser removido. Toque nele para mover.');return}
    if(d){sellDeco(d);return}
    if(pl&&!pl.c){SV.removePlot(pl);return}
    say(pl?'Esse canteiro tem planta. Toque nele fora do modo Remover.':'Nada para remover aí.');
    return;
  }
  if(t==='plot'){SV.paintPlot(tx,ty);return}
  if(t==='deco'){
    var id=m.id,o2=DECO[id],stor=m.stored||null,hl=level().l;
    if(!canPlace(tx,ty)){say('Espaço ocupado ou fora do mapa.');return}
    if(!stor&&o2.lvl&&level().l<o2.lvl){say('Precisa do nível '+o2.lvl+'.');return}
    if(ONE[id]&&!stor&&S.deco.some(function(q){return q.id===id})){say('Você já tem '+o2.n+'.');return}
    SV.bz.pm=1;
    SV.act('fm_place_deco',{p_id:id,p_x:tx,p_y:ty,p_r:curRot,p_stored:!!stor,p_slv:stor?(stor.lv||1):1},function(j){
      done();var nd=SV.fd(id,tx,ty);
      if(nd){try{placeFx(nd,DG[S.deco.indexOf(nd)])}catch(e){}}
      if(id==='colmeia')polAll();
      var hxp=j.hxp||0;
      say(o2.n+(stor?' colocado!':' posicionado!')+(hxp?' Marco da fazenda: +'+hxp+' XP!'+(level().l>hl?' Subiu para o nível '+level().l+'!':''):''));
      if(HOUSES.indexOf(id)>-1||BLD[id]||ONE[id]||WS[id]||stor||o2.trophy)setMode(null);
    },done);
    return;
  }
};