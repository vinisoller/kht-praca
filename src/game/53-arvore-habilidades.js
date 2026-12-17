/* ===== Árvore de Habilidades, Maestria e Pesca =====
   Três abas na mesma tela:
   - Habilidades (tr ausente/'h'): 1 ponto a cada 2 níveis (o primeiro no nível 2) + pontos da Herança na Maestria.
     Só 4 dos 10 Mestres de plantas. Nós de plantas liberam plantas para plantar (cada planta ainda exige o próprio nível).
   - Maestria ('m'): 1 ponto por planta no prestígio máximo; nós custam vários pontos e pedem plantas no máximo por categoria. Não reinicia.
   - Pesca ('p'): 1 ponto a cada 2 níveis de pesca (até 30); nós pedem nível de pesca.
   Bônus de venda somados param em +40%. O servidor decide tudo (fm_sk_unlock, fm_sk_reset, fm_plant...);
   aqui o jogo só espelha para mostrar tempos e preços certos. Sem a árvore ligada (ou jogando sem conta), tudo segue como antes. */
var SKN={},SKCROP={},SKEC=null,SKEK='',SKTAB='h',SKMAX=4,SKCAP=40;
SKT.forEach(function(o){SKN[o.i]=o;o.tr=o.tr||'h';o.cost=o.cost||1;(o.p||[]).forEach(function(c){SKCROP[c]=o.i})});
function skOn(){return !!(SV.on&&S.sk&&S.sk.on)}
function skOwn(){return (S.sk&&S.sk.n)||[]}
function skHub(o){return o.t==='hub'||o.t==='mhub'||o.t==='phub'}
function skHas(id){var o=SKN[id];return !!o&&(o.f||skHub(o)||skOwn().indexOf(id)>=0)}
function skNodeOf(crop){return SKCROP[crop]||null}
function skOk(crop){if(!skOn())return true;var n=SKCROP[crop];return !n||skHas(n)}
function skOwnT(tr){return skOwn().filter(function(id){var o=SKN[id];return o&&o.tr===tr&&!o.f})}
function skMs(){return (S.sk&&S.sk.ms)||{t:0,c:{}}}
function skFl(){return (S.sk&&S.sk.fl)||1}
function skSpBonus(){var n=0;skOwnT('m').forEach(function(id){var e=SKN[id].e;if(e&&e.sp)n+=e.sp});return n}
function skPtsT(tr){
  if(tr==='m'){var c=0;skOwnT('m').forEach(function(id){c+=SKN[id].cost});return skMs().t-c}
  if(tr==='p')return Math.floor(skFl()/2)-skOwnT('p').length;
  return Math.floor(level().l/2)+skSpBonus()-skOwnT('h').length;
}
function skPts(){return Math.max(0,skPtsT('h'))}
function skE(){var k=skOn()?skOwn().join(','):'';if(k===SKEK&&SKEC)return SKEC;var e={};if(k)skOwn().forEach(function(id){var o=SKN[id];if(o&&o.e)for(var q in o.e)e[q]=(e[q]||0)+o.e[q]});SKEK=k;SKEC=e;return e}
function skV(k){return skE()[k]||0}
function skTF(k){return 1-Math.min(40,skV(k))/100}
function skSp(id){return id==='galinha'||/^g_/.test(id)?'galinha':id==='porco'||/^p_/.test(id)?'porco':id==='vaca'||/^v_/.test(id)?'vaca':id==='ovelha'||/^o_/.test(id)?'ovelha':id}
function anTime(id){var A=ANIMALS[id];if(!A)return 0;var b=skV('at:'+skSp(id))+skV('at:all');return b?A.time*(1-Math.min(40,b)/100):A.time}
/* bônus de venda: soma de todas as abas, no máximo +40% */
function skSellPct(k){
  if(!skOn())return 0;var e=0;
  if(k.indexOf('c:')===0)e=skV('s:'+(CROPCAT[k.slice(2)]||''));
  else if(k.indexOf('a:')===0)e=skV('as:'+skSp(k.slice(2)))+skV('as:all');
  else if(k.indexOf('p:')===0){var P=PROD[k.slice(2)];if(P)e=P.b==='pesca'?skV('fs'):skV('ws:'+P.b)}
  return Math.min(SKCAP,e);
}
function skSellM(k){return 1+skSellPct(k)/100}
function skLockedSay(id){var c=crop(id);say('🌳 '+(c?c.n:'Esta planta')+' está bloqueada: desbloqueie na Árvore de Habilidades.')}
(function(){var E=SV.ERR;
  E.skill='🌳 Esta planta ainda está bloqueada: desbloqueie na Árvore de Habilidades.';
  E.dormant='💤 Esta árvore está dormente: desbloqueie o ramo dela na Árvore de Habilidades para voltar a dar frutos.';
  E.link='Ligue um nó vizinho primeiro.';E.pts='Você não tem pontos livres nesta aba.';
  E.cool='Você só pode reiniciar uma vez a cada 7 dias.';E.off='A Árvore de Habilidades ainda não está ativa.';E.node='Nó não encontrado.';E.free='Este nó já vem liberado.';
  E.pm='Você já tem 4 Mestres de plantas. Para trocar, reinicie a árvore.';E.rq='Você ainda não tem plantas suficientes no prestígio máximo.';E.flv='Seu nível de pesca ainda não chega lá.';
})();
function skLoad(cb){if(!SV.on)return;SV.call('fm_sk_get',{},true).then(function(j){if(j&&j.ok&&j.sk){S.sk=j.sk;SKEK='';skBtn();skIntro();if(cb)cb()}})}
/* ---------- botão no topo ---------- */
function skFreeAll(){return skPts()+Math.max(0,skPtsT('m'))+Math.max(0,skPtsT('p'))}
function skBtn(){
  var tb=document.getElementById('topb');if(!tb)return;var b=document.getElementById('skbtn');
  if(!skOn()){if(b)b.hidden=true;return}
  if(!b){b=document.createElement('button');b.className='camb';b.id='skbtn';b.setAttribute('aria-label','Árvore de Habilidades');b.title='Árvore de Habilidades';
    var p=BPRV.arvore;b.innerHTML=(p?'<img alt="" src="'+p[2]+'" style="width:30px;height:30px;object-fit:contain">':'🌳')+'<small class="v269l">Árvore</small><em id="skbadge" hidden></em>';
    b.onclick=function(e){e.stopPropagation();skOpen()};tb.appendChild(b)}
  b.hidden=false;var e=document.getElementById('skbadge'),n=skFreeAll();e.hidden=!n;e.textContent=n>99?'99+':n;
}
var SKLV=0;setInterval(function(){try{if(!skOn())return;var l=level().l;if(SKLV&&l>SKLV){var g=Math.floor(l/2)-Math.floor(SKLV/2);if(g>0){say('🌳 +'+g+' ponto'+(g>1?'s':'')+' de habilidade! Abra a Árvore para usar.');var b=document.getElementById('skbtn');if(b&&typeof kxClass==='function')kxClass(b,'kx-bump',450)}}SKLV=l;skBtn()}catch(e){}},1500);
function skIntro(){
  try{if(!skOn()||localStorage.getItem('kht_skintro2'))return;localStorage.setItem('kht_skintro2','1')}catch(e){return}
  setTimeout(function(){var m=document.getElementById('modal');if(m&&!m.hidden)return;
    showModal('🌳 Árvore de Habilidades','<p style="font-size:16px">Agora as plantas são liberadas por uma <b>Árvore de Habilidades</b>.</p><p>Você tem <b>'+skPts()+' pontos</b> para distribuir: a cada 2 níveis você ganha 1 ponto. Escolha um caminho a partir da sua fazenda e libere plantas, bônus de venda, tempo, animais e oficinas. Só dá para ter <b>4 dos 10 Mestres</b> de plantas.</p><p>Na mesma tela tem a aba <b>🏅 Maestria</b> (pontos por planta no prestígio máximo) e a aba <b>🎣 Pesca</b> (pontos pelo nível de pesca).</p><p style="opacity:.8">O que já está plantado continua crescendo e pode ser colhido. As árvores frutíferas seguem dando frutos por 7 dias; depois disso, só as dos ramos liberados.</p>',[{t:'🌳 Abrir a árvore',f:function(){skOpen()}},{t:'Depois',f:function(){}}])},2500);
}
/* ---------- tela ---------- */
var SKCOL={rai:'#c9803f',fol:'#5cb85c',leg:'#e8483c',gra:'#f0c64a',erv:'#6fcf7a',fru:'#ff5d73',arv:'#4aa84a',flo:'#ff9ecb',esp:'#c58cf0',mag:'#7ad7ff',prod:'#e0a04a',ani:'#d9a066',br:'#b07a2a',
  lin:'#7ad7ff',rar:'#c58cf0',mer:'#f0c64a',lag:'#5ec3a0',pei:'#ff8a5c',pbr:'#2a8fc0'};
var SKCAT=[['rai','Raízes'],['fol','Folhosas'],['leg','Legumes'],['gra','Grãos'],['prod','Produção'],['ani','Animais'],['erv','Ervas'],['flo','Flores'],['fru','Frutas'],['arv','Árvores'],['mag','Mágicas'],['esp','Especiais']];
var SKMCAT=[['rai','Raízes'],['fol','Folhosas'],['leg','Legumes'],['gra','Grãos'],['erv','Ervas'],['flo','Flores'],['fru','Frutas'],['arv','Árvores'],['esp','Especiais'],['mag','Mágicas']];
var SKPCAT=[['lin','Linha e anzol'],['rar','Raridade'],['mer','Mercado do peixe'],['lag','Lago de pesca'],['pei','Peixaria']];
var SKTABS={h:{n:'Habilidades',ic:'🌳',hub:'hub'},m:{n:'Maestria',ic:'🏅',hub:'m_mh'},p:{n:'Pesca',ic:'🎣',hub:'p_ph'}};
var SKV={x:0,y:0,z:.6},SKSEL=null,SKW=3600;
function skEmo(v,px){var u=typeof ICO==='object'&&ICO[String(v).replace(/️/g,'')];return u?'<img src="'+u+'" alt="" style="width:'+px+'px;height:'+px+'px;object-fit:contain">':'<span style="font-size:'+Math.round(px*.62)+'px">'+v+'</span>'}
function skIcon(o,px){
  var ic=o.ic||'',k=ic.slice(0,2),v=ic.slice(2);
  if(o.t==='hub')return pvimg('casagrande','🏡',px);
  if(k==='c:'){var P=o.p||[v];if(P.length<2||px>50)return cicon(P[0],px);
    return '<span style="position:relative;display:block;width:'+(px+6)+'px;height:'+px+'px">'+P.slice(0,3).map(function(id,i,a){var off=(i-(a.length-1)/2)*11;return '<span style="position:absolute;left:'+(3+off)+'px;top:'+Math.abs(off)*.4+'px">'+cicon(id,px-6)+'</span>'}).join('')+'</span>'}
  if(k==='b:')return pvimg(v,'🌳',px);
  if(k==='p:'){if(PROD[v])try{return stockIcon('p:'+v,px)}catch(e){}return pvimg(v,'🐟',px)}
  if(k==='m:'){var L=SKT.filter(function(q){return q.c===v&&q.p}),last=L[L.length-1];return last?cicon(last.p[last.p.length-1],px):'⭐'}
  return skEmo(v,px);
}
function skAvail(id){var o=SKN[id];if(!o||skHas(id))return false;return o.k.some(function(j){return skHas(j)})}
function skPmUsed(){return skOwn().filter(function(id){return SKN[id]&&SKN[id].pm}).length}
function skPmBlock(id){var o=SKN[id];return !!o&&!!o.pm&&!skHas(id)&&skPmUsed()>=SKMAX}
function skReqOk(id){var o=SKN[id];
  if(o.tr==='m'){var ms=skMs();if(o.rqT&&ms.t<o.rqT)return false;if(o.rq&&((ms.c||{})[o.c]||0)<o.rq)return false;return true}
  if(o.tr==='p')return !o.l||o.l<=skFl();
  return !o.l||o.l<=level().l;
}
function skReqTxt(o){
  if(o.tr==='m'){var ms=skMs();if(o.rqT&&ms.t<o.rqT)return 'Precisa de '+o.rqT+' plantas no prestígio máximo';var cn=(SKMCAT.filter(function(c){return c[0]===o.c})[0]||[0,''])[1];return 'Precisa de '+o.rq+' '+cn.toLowerCase()+' no prestígio máximo'}
  if(o.tr==='p')return 'Precisa do nível de pesca '+o.l;
  return 'Precisa do nível '+o.l;
}
function skList(){return SKT.filter(function(o){return o.tr===SKTAB})}
function skOpen(focus,tab){
  if(!SV.on){say('A Árvore de Habilidades funciona no jogo online.');return}
  skLoad(function(){skDraw(focus,tab)});
}
function skDraw(focus,tab){
  if(!skOn()){say('A Árvore de Habilidades ainda não está ativa.');return}
  var f=focus&&SKN[focus]?SKN[focus]:null;SKTAB=tab||(f?f.tr:SKTAB)||'h';
  var el=document.getElementById('sk');if(el)el.remove();
  el=document.createElement('div');el.id='sk';el.className='t'+SKTAB;
  el.innerHTML='<div class="skhd"><div class="skt">🌳 Árvore</div><div class="sktabs">'+['h','m','p'].map(function(t){return '<button class="sktb'+(t===SKTAB?' on':'')+'" data-t="'+t+'">'+skEmo(SKTABS[t].ic,22)+'<span>'+SKTABS[t].n+'</span><b>'+Math.max(0,skPtsT(t))+'</b></button>'}).join('')+'</div>'+
    '<div class="sksr"><input id="skq" type="search" placeholder="🔍 Buscar planta ou bônus" autocomplete="off" aria-label="Buscar na árvore"><div class="skres" id="skres" hidden></div></div>'+
    '<button class="skb" id="skrs"'+(SKTAB==='m'?' hidden':'')+'>↻ Reiniciar</button><div class="skp">Pontos: <b id="skpt">0</b><span>'+(SKTAB==='h'?'· Nível '+level().l:SKTAB==='p'?'· Pesca '+skFl():'· '+skMs().t+' no máximo')+'</span></div><button class="skx" id="skx" aria-label="Fechar">✕</button></div>'+
    '<div class="skv" id="skvp"><div class="skw" id="skw"><svg id="sksvg" xmlns="http://www.w3.org/2000/svg"></svg></div><div class="sktip" id="sktip"></div>'+
    '<div class="skleg">'+(SKTAB==='m'?'<span><i class="g"></i>Liberado</span><span><i class="y"></i>Disponível</span><span><i class="l"></i>Bloqueado</span><span><i class="m"></i>Bônus geral</span><span><i class="c"></i>Coroa</span>':'<span><i class="g"></i>Liberado</span><span><i class="y"></i>Disponível</span><span><i class="l"></i>Bloqueado</span><span><i class="d"></i>'+(SKTAB==='p'?'Ponte':'Bônus')+'</span><span><i class="m"></i>Mestre</span>')+'</div>'+
    '<div class="skzm"><button id="skzi" aria-label="Aproximar">+</button><button id="skzo" aria-label="Afastar">−</button><button id="skzc" aria-label="Centralizar">⌂</button></div></div>';
  document.body.appendChild(el);
  var W=el.querySelector('#skw'),SVG=el.querySelector('#sksvg'),ns='http://www.w3.org/2000/svg',C=SKW/2,L=skList();
  function P(a,r){return (C+Math.cos(a)*r)+' '+(C+Math.sin(a)*r)}
  function sector(a0,a1,r0,r1,col){var p=document.createElementNS(ns,'path');p.setAttribute('d','M'+P(a0,r0)+' L'+P(a0,r1)+' A'+r1+' '+r1+' 0 0 1 '+P(a1,r1)+' L'+P(a1,r0)+' A'+r0+' '+r0+' 0 0 0 '+P(a0,r0));
    p.setAttribute('fill',col);p.setAttribute('fill-opacity','.07');p.setAttribute('stroke','rgba(255,243,196,.06)');SVG.appendChild(p)}
  function label(a,r,col,txt){var lb=document.createElement('div');lb.className='sklab';lb.style.left=(C+Math.cos(a)*r)+'px';lb.style.top=(C+Math.sin(a)*r)+'px';lb.innerHTML='<i style="background:'+col+'"></i>'+txt;W.appendChild(lb)}
  if(SKTAB==='h')SKCAT.forEach(function(ct,si){var a0=-Math.PI/2+(si-.5)*Math.PI/6;sector(a0,a0+Math.PI/6,140,1650,SKCOL[ct[0]]);label(-Math.PI/2+si*Math.PI/6,205,SKCOL[ct[0]],ct[1])});
  else if(SKTAB==='m')SKMCAT.forEach(function(ct,j){var a0=-Math.PI/2+j*Math.PI/5;sector(a0,a0+Math.PI/5,760,1560,SKCOL[ct[0]]);label(-Math.PI/2+(j+.5)*Math.PI/5,1520,SKCOL[ct[0]],ct[1])});
  else SKPCAT.forEach(function(ct,bi){var a0=-Math.PI/2+(bi-.5)*Math.PI*2/5;sector(a0,a0+Math.PI*2/5,140,1300,SKCOL[ct[0]]);label(-Math.PI/2+bi*Math.PI*2/5,175,SKCOL[ct[0]],ct[1])});
  var LN={},EL={},seen={};
  L.forEach(function(o){o.k.forEach(function(j){var key=o.i<j?o.i+'|'+j:j+'|'+o.i;if(seen[key]||!SKN[j]||SKN[j].tr!==o.tr)return;seen[key]=1;var b=SKN[j],p=document.createElementNS(ns,'path');
    p.setAttribute('d','M'+(C+o.x)+' '+(C+o.y)+' L'+(C+b.x)+' '+(C+b.y));p.setAttribute('class','ln');SVG.appendChild(p);LN[o.i+'|'+j]=p;LN[j+'|'+o.i]=p})});
  L.forEach(function(o){var d=document.createElement('div');d.className='nd '+o.t+(o.sm?' sm':'');d.style.left=(C+o.x)+'px';d.style.top=(C+o.y)+'px';
    var px=skHub(o)?96:o.t==='cap'?64:o.t==='notable'?(o.sm?40:46):o.t==='bonus'||o.t==='bridge'?24:o.t==='pbonus'?28:/^m[gc]/.test(o.t)?38:36,h=skIcon(o,px);
    if(o.p&&o.p.length>1)h+='<span class="ct">'+o.p.length+'</span>';
    if(o.cost>1)h+='<span class="ct cs">'+o.cost+'</span>';
    if(o.l&&o.t!=='start')h+='<span class="lv">'+(o.tr==='p'?'Pesca ':'Nv ')+o.l+'</span>';
    d.innerHTML=(o.t==='bonus'||o.t==='bridge')?'<span class="in">'+h+'</span>':h;d.onclick=function(ev){ev.stopPropagation();skShow(o.i)};W.appendChild(d);EL[o.i]=d});
  el.EL=EL;el.LN=LN;
  el.querySelectorAll('.sktb').forEach(function(b){b.onclick=function(){if(b.dataset.t!==SKTAB)skDraw(null,b.dataset.t)}});
  /* arrastar e zoom (mouse, roda e dedos) */
  var vp=el.querySelector('#skvp'),drag=null,pin=null,ptr={};
  function apply(inst){var vw=vp.clientWidth,vh=vp.clientHeight;W.style.transition=inst?'none':'';W.style.transform='translate('+(vw/2-(C+SKV.x)*SKV.z)+'px,'+(vh/2-(C+SKV.y)*SKV.z)+'px) scale('+SKV.z+')'}
  el.apply=apply;
  function cz(z){return Math.max(.14,Math.min(1.4,z))}
  vp.addEventListener('pointerdown',function(e){if(e.target.closest('.sktip,.skzm,.nd'))return;ptr[e.pointerId]={x:e.clientX,y:e.clientY};var k=Object.keys(ptr);
    if(k.length===1)drag={x:e.clientX,y:e.clientY,vx:SKV.x,vy:SKV.y};else if(k.length===2){var a=ptr[k[0]],b=ptr[k[1]];pin={d:Math.hypot(a.x-b.x,a.y-b.y),z:SKV.z};drag=null}});
  vp.addEventListener('pointermove',function(e){if(!ptr[e.pointerId])return;ptr[e.pointerId]={x:e.clientX,y:e.clientY};var k=Object.keys(ptr);
    if(pin&&k.length===2){var a=ptr[k[0]],b=ptr[k[1]];SKV.z=cz(pin.z*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,pin.d));apply(1)}
    else if(drag){SKV.x=drag.vx-(e.clientX-drag.x)/SKV.z;SKV.y=drag.vy-(e.clientY-drag.y)/SKV.z;apply(1)}});
  function up(e){delete ptr[e.pointerId];if(Object.keys(ptr).length<2)pin=null;if(!Object.keys(ptr).length)drag=null}
  vp.addEventListener('pointerup',up);vp.addEventListener('pointercancel',up);
  vp.addEventListener('wheel',function(e){e.preventDefault();SKV.z=cz(SKV.z*Math.exp(-e.deltaY*.0015));apply(1)},{passive:false});
  function home(){var m=innerWidth<700;SKV={x:0,y:SKTAB==='m'?-60:0,z:SKTAB==='m'?(m?.2:.24):SKTAB==='p'?(m?.28:.4):(m?.32:.45)}}
  el.querySelector('#skzi').onclick=function(){SKV.z=cz(SKV.z*1.3);apply()};
  el.querySelector('#skzo').onclick=function(){SKV.z=cz(SKV.z/1.3);apply()};
  el.querySelector('#skzc').onclick=function(){home();apply()};
  el.querySelector('#skx').onclick=skClose;
  el.querySelector('#skrs').onclick=skResetAsk;
  skSearchInit(el);
  document.removeEventListener('keydown',skKey);document.addEventListener('keydown',skKey);
  skPaint();
  if(f&&f.tr===SKTAB){SKV={x:f.x,y:f.y,z:innerWidth<700?.7:.8};apply(1);skShow(f.i)}
  else{home();apply(1);skShow(SKTABS[SKTAB].hub)}
  if(typeof kxShow==='function'&&!tab)kxShow(el);
}
function skKey(e){if(e.key==='Escape'){var q=document.getElementById('skq');if(q&&q.value){q.value='';SKQ='';skSearchRun();return}skClose()}}
/* ---------- busca: plantas, bônus e nós das 3 abas ---------- */
var SKQ='';
function skNorm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function skHits(q){
  q=skNorm(q).trim();if(q.length<2)return [];var out=[];
  SKT.forEach(function(o){if(skHub(o))return;
    var pl=(o.p||[]).map(function(c){var C=crop(c);return C?C.n:''}),hitP=pl.filter(function(n){return skNorm(n).indexOf(q)>=0});
    var hitN=skNorm(o.n).indexOf(q)>=0,hitD=skNorm(o.d).indexOf(q)>=0,hitC=skNorm(skCatName(o)).indexOf(q)>=0;
    if(hitP.length||hitN||hitD||hitC)out.push({o:o,w:hitP.length?0:hitN?1:hitC?2:3,t:hitP.length?hitP.join(', '):o.n});
  });
  out.sort(function(a,b){return a.w-b.w||(skHas(a.o.i)-skHas(b.o.i))});return out;
}
function skSearchRun(){
  var el=document.getElementById('sk');if(!el)return;var res=document.getElementById('skres'),H=skHits(SKQ),ids={};
  H.forEach(function(h){ids[h.o.i]=1});
  for(var id in el.EL){el.EL[id].classList.toggle('dim',!!SKQ&&SKQ.trim().length>=2&&!ids[id]);el.EL[id].classList.toggle('hit',!!ids[id])}
  if(SKQ.trim().length<2){res.hidden=true;return}
  res.hidden=false;
  res.innerHTML=H.length?H.slice(0,10).map(function(h){var o=h.o,st=skHas(o.i)?'✓ Liberado':skCanBuy(o.i)?'Disponível':'🔒';
    return '<button data-id="'+o.i+'"><span class="ri">'+skIcon(o,26)+'</span><span class="rt"><b>'+esc(h.t)+'</b><small>'+(h.w?esc(o.d)+'<br>':'')+SKTABS[o.tr].ic+' '+SKTABS[o.tr].n+(skCatName(o)?' · '+esc(skCatName(o)):'')+(o.l?' · '+(o.tr==='p'?'Pesca ':'Nv ')+o.l:'')+'</small></span><em class="'+(skHas(o.i)?'ok':skCanBuy(o.i)?'av':'')+'">'+st+'</em></button>'}).join('')+(H.length>10?'<div class="more">+'+(H.length-10)+' resultados: continue digitando</div>':''):'<div class="more">Nada encontrado</div>';
  res.querySelectorAll('button[data-id]').forEach(function(b){b.onclick=function(){var id=b.dataset.id;res.hidden=true;skGo(id)}});
}
function skGo(id){var o=SKN[id];if(!o)return;
  if(o.tr!==SKTAB)skDraw(id,o.tr);else{var el=document.getElementById('sk');SKV={x:o.x,y:o.y,z:innerWidth<700?.7:.8};el.apply();skShow(id)}
  var el2=document.getElementById('sk'),d=el2&&el2.EL[id];if(d){d.classList.remove('pop');void d.offsetWidth;d.classList.add('pop')}}
function skSearchInit(el){
  var q=el.querySelector('#skq');q.value=SKQ;
  q.addEventListener('input',function(){SKQ=q.value;skSearchRun()});
  q.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter'){var H=skHits(SKQ);if(H.length){document.getElementById('skres').hidden=true;skGo(H[0].o.i)}}if(e.key==='Escape'){q.value='';SKQ='';skSearchRun();q.blur()}});
  q.addEventListener('focus',function(){if(SKQ.trim().length>=2)skSearchRun()});
  el.querySelector('#skvp').addEventListener('pointerdown',function(){document.getElementById('skres').hidden=true});
  if(SKQ)skSearchRun();
}
function skClose(){var el=document.getElementById('sk');if(el)el.remove();document.removeEventListener('keydown',skKey);skBtn()}
function skCanBuy(id){var o=SKN[id];return skAvail(id)&&skReqOk(id)&&!skPmBlock(id)&&skPtsT(o.tr)>=o.cost}
function skPaint(){
  var el=document.getElementById('sk');if(!el)return;
  skList().forEach(function(o){var d=el.EL[o.i],on=skHas(o.i),av=!on&&skCanBuy(o.i);
    d.classList.toggle('on',on);d.classList.toggle('av',av);d.classList.toggle('lock',!on&&!(skAvail(o.i)&&skReqOk(o.i)&&!skPmBlock(o.i)));d.classList.toggle('sel',o.i===SKSEL)});
  for(var key in el.LN){var q=key.split('|'),p=el.LN[key],a=skHas(q[0]),b=skHas(q[1]);
    p.classList.toggle('on',a&&b);p.classList.toggle('avl',(a&&!b&&skAvail(q[1]))||(b&&!a&&skAvail(q[0])))}
  document.getElementById('skpt').textContent=Math.max(0,skPtsT(SKTAB));
  el.querySelectorAll('.sktb').forEach(function(b){b.querySelector('b').textContent=Math.max(0,skPtsT(b.dataset.t))});
  var rb=document.getElementById('skrs');if(SKTAB!=='m'){var r=SKTAB==='p'?S.sk.rp:S.sk.r,left=r?SV.T(r)+S.sk.cool-Date.now():0;
    rb.disabled=!skOwnT(SKTAB).length||left>0;rb.title=left>0?'Disponível em '+fmtDur(Math.ceil(left/1000)):'Devolve todos os pontos desta aba'}
}
function skKind(o){return {hub:'Centro',mhub:'Centro',phub:'Centro',start:'Início do ramo',plant:'Libera plantas',bonus:'Bônus',pbonus:'Bônus',notable:'Mestre do ramo',bridge:'Ponte entre ramos',cap:'Grão-Mestre'}[o.t]||(/^mc/.test(o.t)?'Coroa':/mh2/.test(o.t)?'Herança':/^mg/.test(o.t)?'Bônus geral':'')}
function skCatName(o){var L=o.tr==='m'?SKMCAT:o.tr==='p'?SKPCAT:SKCAT;return (L.filter(function(c){return c[0]===o.c})[0]||[0,''])[1]}
function skShow(id){
  var o=SKN[id],t=document.getElementById('sktip');if(!o||!t)return;SKSEL=id;
  var cat=skCatName(o),col=SKCOL[o.c]||(o.tr==='m'?'#b8862a':o.tr==='p'?'#2a8fc0':'#b07a2a');
  var h='<h3>'+skIcon(o,34)+'<span>'+esc(o.p&&o.p.length>1?o.p.length+' plantas':o.n)+'</span></h3><span class="tg" style="background:'+col+'">'+skKind(o)+(cat?' · '+cat:'')+'</span>';
  if(o.t==='hub')h+='<p>O centro da sua árvore. A cada <b>2 níveis</b> você ganha <b>1 ponto</b> (o primeiro no nível 2), mais os pontos da <b>Herança</b> na Maestria.</p><div class="rsw"><div>Pontos livres: <b>'+skPts()+'</b></div><div>Nós liberados: <b>'+skOwnT('h').length+'</b></div><div>Mestres de plantas: <b>'+skPmUsed()+'</b> de '+SKMAX+'</div>'+(skSpBonus()?'<div>Da Maestria: <b>+'+skSpBonus()+'</b> pontos</div>':'')+'</div>';
  else if(o.t==='mhub'){var ms=skMs();h+='<p>Cada planta que chega ao <b>prestígio máximo</b> dá 1 ponto de maestria. A Maestria não reinicia.</p><div class="rsw"><div>Plantas no prestígio máximo: <b>'+ms.t+'</b></div><div>Pontos de maestria livres: <b>'+Math.max(0,skPtsT('m'))+'</b></div></div><div class="chips">'+SKMCAT.map(function(c){var n=(ms.c||{})[c[0]]||0;return '<span class="'+(n?'ok':'')+'">'+c[1]+' '+n+'</span>'}).join('')+'</div>'}
  else if(o.t==='phub')h+='<p>'+esc(o.d)+'</p><div class="rsw"><div>Nível de pesca: <b>'+skFl()+'</b> de 60</div><div>Pontos de pesca livres: <b>'+Math.max(0,skPtsT('p'))+'</b></div><div>Nós liberados: <b>'+skOwnT('p').length+'</b></div></div>';
  else h+='<p>'+esc(o.d)+'</p>';
  if(o.p&&o.p.length)h+='<div class="pl">'+o.p.map(function(c){var C=crop(c);return C?'<div>'+cicon(c,40)+'<span>'+C.n+'</span><span class="lvx'+(C.lvl>level().l?' no':'')+'">Nv '+C.lvl+'</span></div>':''}).join('')+'</div>';
  if(o.pm)h+='<div class="rsw"><div>Mestres de plantas escolhidos: <b>'+skPmUsed()+'</b> de '+SKMAX+'</div><div style="opacity:.8">Só dá para ter '+SKMAX+' dos 10 Mestres de plantas. Para trocar, é preciso reiniciar a árvore.</div></div>';
  if(o.tr==='m'&&(o.rq||o.rqT)){var ms2=skMs();h+='<div class="rsw"><div>Requisito: <b>'+(o.rqT?o.rqT+' plantas':o.rq+' '+cat.toLowerCase())+'</b> no prestígio máximo</div><div>Você tem: <b>'+(o.rqT?ms2.t:((ms2.c||{})[o.c]||0))+'</b></div></div>'}
  if(!skHub(o)){
    var cs=o.cost,un=SKTAB==='m'?' de maestria':SKTAB==='p'?' de pesca':'';
    if(skHas(id))h+='<button class="bt off" disabled>✓ '+(o.f?'Já vem liberado':'Liberado')+'</button>';
    else if(!skAvail(id))h+='<button class="bt off" disabled>🔒 Ligue um nó vizinho primeiro</button>';
    else if(skPmBlock(id))h+='<button class="bt off" disabled>🔒 Você já tem '+SKMAX+' Mestres de plantas</button>';
    else if(!skReqOk(id))h+='<button class="bt off" disabled>🔒 '+skReqTxt(o)+'</button>';
    else if(skPtsT(o.tr)<cs){var fl=cs-Math.max(0,skPtsT(o.tr));h+='<button class="bt off" disabled>Faltam '+fl+' ponto'+(fl>1?'s':'')+un+'</button>'}
    else h+='<button class="bt'+(SKTAB==='m'?' gold':SKTAB==='p'?' blue':'')+'" id="skgo">Desbloquear · '+cs+' ponto'+(cs>1?'s':'')+un+'</button>';
  }
  t.innerHTML=h;var b=document.getElementById('skgo');if(b)b.onclick=function(){skUnlock(id)};skPaint();
}
function skUnlock(id){
  if(SV.bz.sk)return;SV.bz.sk=1;
  SV.act('fm_sk_unlock',{p_node:id},function(j){SV.bz.sk=0;if(j.sk){S.sk=j.sk;SKEK=''}
    var el=document.getElementById('sk');if(!el)return;var o=SKN[id];
    o.k.forEach(function(q){if(skHas(q)){var p=el.LN[id+'|'+q];if(p){var len=p.getTotalLength();p.style.setProperty('--l',len);p.classList.add('on','grow');setTimeout(function(){p.classList.remove('grow')},800)}}});
    var d=el.EL[id];setTimeout(function(){d.classList.remove('pop');void d.offsetWidth;d.classList.add('pop');skShow(id);
      try{var r=d.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,['#ffd84a','#fff3a0','#7ed957','#ffffff'],16,60,700)}catch(e){}},420);
    try{sfx('level')}catch(e){}
    if(o.p)say('🌱 Liberado: '+o.p.map(function(c){return crop(c).n}).join(', ')+'!');else say((o.tr==='m'?'🏅 ':o.tr==='p'?'🎣 ':'🌳 ')+o.n+' liberado!');
    if(!document.getElementById('shop').hidden)try{shopUI()}catch(e){}
  },function(){SV.bz.sk=0});
}
function skResetAsk(){
  var t=document.getElementById('sktip');if(!t||SKTAB==='m')return;var tr=SKTAB;
  var dead=tr==='h'?S.plots.filter(function(p){return p.c&&!p.tree&&SKCROP[p.c]&&!SKN[SKCROP[p.c]].f}).length:0,
      dor=tr==='h'?S.plots.filter(function(p){return p.c&&p.tree&&SKCROP[p.c]&&!SKN[SKCROP[p.c]].f}).length:0,cost=S.sk.cost;
  t.innerHTML='<h3>↻ Reiniciar '+(tr==='p'?'a aba Pesca':'a árvore')+'</h3><p>Todos os <b>'+skOwnT(tr).length+' pontos'+(tr==='p'?' de pesca':'')+'</b> voltam para você escolher de novo.'+(tr==='h'?' A Maestria e a Pesca não mudam.':'')+'</p>'+
    '<div class="rsw"><div>🪙 Custo: <b>'+NF(cost)+' Koins</b></div>'+(dead?'<div>🥀 <b>'+dead+'</b> canteiro'+(dead>1?'s':'')+' com plantas dos ramos devolvidos vão <b>murchar</b></div>':'')+(dor?'<div>💤 <b>'+dor+'</b> árvore'+(dor>1?'s':'')+' frutífera'+(dor>1?'s':'')+' vão ficar dormentes até você liberar o ramo de novo</div>':'')+'<div>⏳ Depois, só dá para reiniciar de novo em 7 dias</div></div>'+
    '<button class="bt danger" id="skrsok"'+(S.coins<cost?' disabled':'')+'>'+(S.coins<cost?'Faltam '+NF(cost-S.coins)+' Koins':'Reiniciar por '+NF(cost)+' Koins')+'</button><button class="bt off" id="skrsno">Cancelar</button>';
  document.getElementById('skrsno').onclick=function(){skShow(SKSEL||SKTABS[tr].hub)};
  var ok=document.getElementById('skrsok');if(ok)ok.onclick=function(){
    if(SV.bz.skr)return;SV.bz.skr=1;
    SV.act('fm_sk_reset',{p_tr:tr},function(j){SV.bz.skr=0;if(j.sk){S.sk=j.sk;SKEK=''}say('↻ '+(tr==='p'?'Pesca reiniciada':'Árvore reiniciada')+(j.dead?': '+j.dead+' canteiro'+(j.dead>1?'s':'')+' murcharam.':'.'));skShow(SKTABS[tr].hub)},function(){SV.bz.skr=0});
  };
}
setTimeout(function(){try{skLoad()}catch(e){}},2500);
