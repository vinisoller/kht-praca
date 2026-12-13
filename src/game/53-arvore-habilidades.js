/* ===== Árvore de Habilidades =====
   - 1 ponto por nível; cada nó custa 1 ponto e só pode ser liberado se estiver ligado a um nó já liberado.
   - Nós de plantas liberam plantas para plantar (cada planta ainda exige o próprio nível).
   - Bônus (venda, tempo, XP, colheita dupla, animais, oficinas, peixes) valem no servidor; aqui o jogo só espelha para mostrar tempos e preços certos.
   - Reiniciar: custa Koins (5.000 até o nível 20, +2.000 por nível depois), só a cada 7 dias; plantas dos ramos devolvidos murcham e árvores ficam dormentes.
   O servidor é quem decide tudo (fm_sk_unlock, fm_sk_reset, fm_plant...). Sem a árvore ligada (ou jogando sem conta), tudo segue como antes. */
var SKN={},SKCROP={},SKEC=null,SKEK='';
SKT.forEach(function(o){SKN[o.i]=o;(o.p||[]).forEach(function(c){SKCROP[c]=o.i})});
function skOn(){return !!(SV.on&&S.sk&&S.sk.on)}
function skOwn(){return (S.sk&&S.sk.n)||[]}
function skHas(id){var o=SKN[id];return !!o&&(o.f||o.t==='hub'||skOwn().indexOf(id)>=0)}
function skNodeOf(crop){return SKCROP[crop]||null}
function skOk(crop){if(!skOn())return true;var n=SKCROP[crop];return !n||skHas(n)}
function skPts(){return Math.max(0,level().l-1-skOwn().length)}
function skE(){var k=skOn()?skOwn().join(','):'';if(k===SKEK&&SKEC)return SKEC;var e={};if(k)skOwn().forEach(function(id){var o=SKN[id];if(o&&o.e)for(var q in o.e)e[q]=(e[q]||0)+o.e[q]});SKEK=k;SKEC=e;return e}
function skV(k){return skE()[k]||0}
function skTF(k){return 1-Math.min(40,skV(k))/100}
function skSp(id){return id==='galinha'||/^g_/.test(id)?'galinha':id==='porco'||/^p_/.test(id)?'porco':id==='vaca'||/^v_/.test(id)?'vaca':id==='ovelha'||/^o_/.test(id)?'ovelha':id}
function anTime(id){var A=ANIMALS[id];if(!A)return 0;var b=skV('at:'+skSp(id))+skV('at:all');return b?A.time*(1-Math.min(40,b)/100):A.time}
function skSellM(k){
  if(!skOn())return 1;var e=0;
  if(k.indexOf('c:')===0)e=skV('s:'+(CROPCAT[k.slice(2)]||''));
  else if(k.indexOf('a:')===0)e=skV('as:'+skSp(k.slice(2)))+skV('as:all');
  else if(k.indexOf('p:')===0){var P=PROD[k.slice(2)];if(P)e=P.b==='pesca'?skV('fs'):skV('ws:'+P.b)}
  return 1+e/100;
}
function skLockedSay(id){var c=crop(id);say('🌳 '+(c?c.n:'Esta planta')+' está bloqueada: desbloqueie na Árvore de Habilidades.')}
(function(){var E=SV.ERR;
  E.skill='🌳 Esta planta ainda está bloqueada: desbloqueie na Árvore de Habilidades.';
  E.dormant='💤 Esta árvore está dormente: desbloqueie o ramo dela na Árvore de Habilidades para voltar a dar frutos.';
  E.link='Ligue um nó vizinho primeiro.';E.pts='Você não tem pontos de habilidade livres. Suba de nível para ganhar mais.';
  E.cool='Você só pode reiniciar a árvore uma vez a cada 7 dias.';E.off='A Árvore de Habilidades ainda não está ativa.';E.node='Nó não encontrado.';E.free='Este nó já vem liberado.';
})();
function skLoad(cb){if(!SV.on)return;SV.call('fm_sk_get',{},true).then(function(j){if(j&&j.ok&&j.sk){S.sk=j.sk;SKEK='';skBtn();skIntro();if(cb)cb()}})}
/* ---------- botão no topo ---------- */
function skBtn(){
  var tb=document.getElementById('topb');if(!tb)return;var b=document.getElementById('skbtn');
  if(!skOn()){if(b)b.hidden=true;return}
  if(!b){b=document.createElement('button');b.className='camb';b.id='skbtn';b.setAttribute('aria-label','Árvore de Habilidades');b.title='Árvore de Habilidades';
    var p=BPRV.arvore;b.innerHTML=(p?'<img alt="" src="'+p[2]+'" style="width:30px;height:30px;object-fit:contain">':'🌳')+'<small class="v269l">Árvore</small><em id="skbadge" hidden></em>';
    b.onclick=function(e){e.stopPropagation();skOpen()};tb.appendChild(b)}
  b.hidden=false;var e=document.getElementById('skbadge'),n=skPts();e.hidden=!n;e.textContent=n;
}
var SKLV=0;setInterval(function(){try{if(!skOn())return;var l=level().l;if(SKLV&&l>SKLV){say('🌳 +'+(l-SKLV)+' ponto'+(l-SKLV>1?'s':'')+' de habilidade! Abra a Árvore para usar.');var b=document.getElementById('skbtn');if(b&&typeof kxClass==='function')kxClass(b,'kx-bump',450)}SKLV=l;skBtn()}catch(e){}},1500);
function skIntro(){
  try{if(!skOn()||localStorage.getItem('kht_skintro'))return;localStorage.setItem('kht_skintro','1')}catch(e){return}
  setTimeout(function(){var m=document.getElementById('modal');if(m&&!m.hidden)return;
    showModal('🌳 Árvore de Habilidades','<p style="font-size:16px">Agora as plantas são liberadas por uma <b>Árvore de Habilidades</b>.</p><p>Você tem <b>'+skPts()+' pontos</b> para distribuir: cada nível dá 1 ponto. Escolha um caminho a partir da sua fazenda e libere plantas, bônus de venda, tempo, animais e oficinas.</p><p style="opacity:.8">O que já está plantado continua crescendo e pode ser colhido. As árvores frutíferas seguem dando frutos por 7 dias; depois disso, só as dos ramos liberados.</p>',[{t:'🌳 Abrir a árvore',f:function(){skOpen()}},{t:'Depois',f:function(){}}])},2500);
}
/* ---------- tela ---------- */
var SKCOL={rai:'#c9803f',fol:'#5cb85c',leg:'#e8483c',gra:'#f0c64a',erv:'#6fcf7a',fru:'#ff5d73',arv:'#4aa84a',flo:'#ff9ecb',esp:'#c58cf0',mag:'#7ad7ff',prod:'#e0a04a',ani:'#d9a066',br:'#b07a2a'};
var SKCAT=[['rai','Raízes'],['fol','Folhosas'],['leg','Legumes'],['gra','Grãos'],['prod','Produção'],['ani','Animais'],['erv','Ervas'],['flo','Flores'],['fru','Frutas'],['arv','Árvores'],['mag','Mágicas'],['esp','Especiais']];
var SKV={x:0,y:0,z:.6},SKSEL=null,SKW=3600;
function skIcon(o,px){
  var ic=o.ic||'',k=ic.slice(0,2),v=ic.slice(2);
  if(k==='c:'){var P=o.p||[v];if(P.length<2||px>50)return cicon(P[0],px);
    return '<span style="position:relative;display:block;width:'+(px+6)+'px;height:'+px+'px">'+P.slice(0,3).map(function(id,i,a){var off=(i-(a.length-1)/2)*11;return '<span style="position:absolute;left:'+(3+off)+'px;top:'+Math.abs(off)*.4+'px">'+cicon(id,px-6)+'</span>'}).join('')+'</span>'}
  if(k==='b:')return pvimg(v,'🌳',px);
  if(k==='m:'){var L=SKT.filter(function(q){return q.c===v&&q.p}),last=L[L.length-1];return last?cicon(last.p[last.p.length-1],px):'⭐'}
  return '<span style="font-size:'+Math.round(px*.55)+'px">'+v+'</span>';
}
function skAvail(id){var o=SKN[id];if(!o||skHas(id))return false;return o.k.some(function(j){return skHas(j)})}
function skLvOk(id){var o=SKN[id];return !o.l||o.l<=level().l}
function skOpen(focus){
  if(!SV.on){say('A Árvore de Habilidades funciona no jogo online.');return}
  if(!S.sk){skLoad(function(){skOpen(focus)});return}
  if(!skOn()){say('A Árvore de Habilidades ainda não está ativa.');return}
  var el=document.getElementById('sk');if(el)el.remove();
  el=document.createElement('div');el.id='sk';
  el.innerHTML='<div class="skhd"><div class="skt">🌳 Árvore de Habilidades</div><button class="skb" id="skrs">↻ Reiniciar</button><div class="skp">Pontos: <b id="skpt">0</b><span>· Nível '+level().l+'</span></div><button class="skx" id="skx" aria-label="Fechar">✕</button></div>'+
    '<div class="skv" id="skvp"><div class="skw" id="skw"><svg id="sksvg" xmlns="http://www.w3.org/2000/svg"></svg></div><div class="sktip" id="sktip"></div>'+
    '<div class="skleg"><span><i class="g"></i>Liberado</span><span><i class="y"></i>Disponível</span><span><i class="l"></i>Bloqueado</span><span><i class="d"></i>Bônus</span><span><i class="m"></i>Mestre</span></div>'+
    '<div class="skzm"><button id="skzi" aria-label="Aproximar">+</button><button id="skzo" aria-label="Afastar">−</button><button id="skzc" aria-label="Centralizar">⌂</button></div></div>';
  document.body.appendChild(el);
  var W=el.querySelector('#skw'),SVG=el.querySelector('#sksvg'),ns='http://www.w3.org/2000/svg',C=SKW/2;
  SKCAT.forEach(function(ct,si){var a0=-Math.PI/2+(si-.5)*Math.PI/6,a1=a0+Math.PI/6,r0=140,r1=1650,p=document.createElementNS(ns,'path');
    function P(a,r){return (C+Math.cos(a)*r)+' '+(C+Math.sin(a)*r)}
    p.setAttribute('d','M'+P(a0,r0)+' L'+P(a0,r1)+' A'+r1+' '+r1+' 0 0 1 '+P(a1,r1)+' L'+P(a1,r0)+' A'+r0+' '+r0+' 0 0 0 '+P(a0,r0));
    p.setAttribute('fill',SKCOL[ct[0]]);p.setAttribute('fill-opacity','.07');p.setAttribute('stroke','rgba(255,243,196,.06)');SVG.appendChild(p);
    var a=-Math.PI/2+si*Math.PI/6,lb=document.createElement('div');lb.className='sklab';lb.style.left=(C+Math.cos(a)*205)+'px';lb.style.top=(C+Math.sin(a)*205)+'px';lb.innerHTML='<i style="background:'+SKCOL[ct[0]]+'"></i>'+ct[1];W.appendChild(lb)});
  var LN={},EL={},seen={};
  SKT.forEach(function(o){o.k.forEach(function(j){var key=o.i<j?o.i+'|'+j:j+'|'+o.i;if(seen[key]||!SKN[j])return;seen[key]=1;var b=SKN[j],p=document.createElementNS(ns,'path');
    p.setAttribute('d','M'+(C+o.x)+' '+(C+o.y)+' L'+(C+b.x)+' '+(C+b.y));p.setAttribute('class','ln');SVG.appendChild(p);LN[o.i+'|'+j]=p;LN[j+'|'+o.i]=p})});
  SKT.forEach(function(o){var d=document.createElement('div');d.className='nd '+o.t+(o.sm?' sm':'');d.style.left=(C+o.x)+'px';d.style.top=(C+o.y)+'px';
    var px=o.t==='hub'?96:o.t==='notable'?(o.sm?40:46):o.t==='bonus'||o.t==='bridge'?24:36,h=o.t==='hub'?pvimg('casagrande','🏡',96):skIcon(o,px);
    if(o.p&&o.p.length>1)h+='<span class="ct">'+o.p.length+'</span>';
    if(o.l&&o.t!=='start')h+='<span class="lv">Nv '+o.l+'</span>';
    d.innerHTML=(o.t==='bonus'||o.t==='bridge')?'<span class="in">'+h+'</span>':h;d.onclick=function(ev){ev.stopPropagation();skShow(o.i)};W.appendChild(d);EL[o.i]=d});
  el.EL=EL;el.LN=LN;
  /* arrastar e zoom (mouse, roda e dedos) */
  var vp=el.querySelector('#skvp'),drag=null,pin=null,ptr={};
  function apply(inst){var vw=vp.clientWidth,vh=vp.clientHeight;W.style.transition=inst?'none':'';W.style.transform='translate('+(vw/2-(C+SKV.x)*SKV.z)+'px,'+(vh/2-(C+SKV.y)*SKV.z)+'px) scale('+SKV.z+')'}
  el.apply=apply;
  function cz(z){return Math.max(.18,Math.min(1.4,z))}
  vp.addEventListener('pointerdown',function(e){if(e.target.closest('.sktip,.skzm,.nd'))return;ptr[e.pointerId]={x:e.clientX,y:e.clientY};var k=Object.keys(ptr);
    if(k.length===1)drag={x:e.clientX,y:e.clientY,vx:SKV.x,vy:SKV.y};else if(k.length===2){var a=ptr[k[0]],b=ptr[k[1]];pin={d:Math.hypot(a.x-b.x,a.y-b.y),z:SKV.z};drag=null}});
  vp.addEventListener('pointermove',function(e){if(!ptr[e.pointerId])return;ptr[e.pointerId]={x:e.clientX,y:e.clientY};var k=Object.keys(ptr);
    if(pin&&k.length===2){var a=ptr[k[0]],b=ptr[k[1]];SKV.z=cz(pin.z*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,pin.d));apply(1)}
    else if(drag){SKV.x=drag.vx-(e.clientX-drag.x)/SKV.z;SKV.y=drag.vy-(e.clientY-drag.y)/SKV.z;apply(1)}});
  function up(e){delete ptr[e.pointerId];if(Object.keys(ptr).length<2)pin=null;if(!Object.keys(ptr).length)drag=null}
  vp.addEventListener('pointerup',up);vp.addEventListener('pointercancel',up);
  vp.addEventListener('wheel',function(e){e.preventDefault();SKV.z=cz(SKV.z*Math.exp(-e.deltaY*.0015));apply(1)},{passive:false});
  el.querySelector('#skzi').onclick=function(){SKV.z=cz(SKV.z*1.3);apply()};
  el.querySelector('#skzo').onclick=function(){SKV.z=cz(SKV.z/1.3);apply()};
  el.querySelector('#skzc').onclick=function(){SKV={x:0,y:0,z:innerWidth<700?.32:.45};apply()};
  el.querySelector('#skx').onclick=skClose;
  el.querySelector('#skrs').onclick=skResetAsk;
  document.addEventListener('keydown',skKey);
  skPaint();
  var f=focus&&SKN[focus]?SKN[focus]:null;
  if(f){SKV={x:f.x,y:f.y,z:innerWidth<700?.7:.8};apply(1);skShow(f.i)}
  else{SKV={x:0,y:0,z:innerWidth<700?.32:.45};apply(1);skShow('hub')}
  if(typeof kxShow==='function')kxShow(el);
}
function skKey(e){if(e.key==='Escape')skClose()}
function skClose(){var el=document.getElementById('sk');if(el)el.remove();document.removeEventListener('keydown',skKey);skBtn()}
function skPaint(){
  var el=document.getElementById('sk');if(!el)return;var pts=skPts();
  SKT.forEach(function(o){var d=el.EL[o.i],on=skHas(o.i),av=!on&&skAvail(o.i)&&skLvOk(o.i)&&pts>0;
    d.classList.toggle('on',on);d.classList.toggle('av',av);d.classList.toggle('lock',!on&&!(skAvail(o.i)&&skLvOk(o.i)));d.classList.toggle('sel',o.i===SKSEL)});
  for(var key in el.LN){var q=key.split('|'),p=el.LN[key],a=skHas(q[0]),b=skHas(q[1]);
    p.classList.toggle('on',a&&b);p.classList.toggle('avl',(a&&!b&&skAvail(q[1]))||(b&&!a&&skAvail(q[0])))}
  document.getElementById('skpt').textContent=pts;
  var rb=document.getElementById('skrs'),r=S.sk.r,left=r?SV.T(r)+S.sk.cool-Date.now():0;
  rb.disabled=!skOwn().length||left>0;rb.title=left>0?'Disponível em '+fmtDur(Math.ceil(left/1000)):'Devolve todos os pontos';
}
function skKind(o){return {hub:'Centro',start:'Início do ramo',plant:'Libera plantas',bonus:'Bônus',notable:'Mestre do ramo',bridge:'Ponte entre ramos'}[o.t]||''}
function skShow(id){
  var o=SKN[id],t=document.getElementById('sktip');if(!o||!t)return;SKSEL=id;
  var cat=(SKCAT.filter(function(c){return c[0]===o.c})[0]||[0,''])[1],col=SKCOL[o.c]||'#b07a2a';
  var h='<h3>'+(o.t==='hub'?pvimg('casagrande','🏡',34):skIcon(o,34))+'<span>'+esc(o.p&&o.p.length>1?o.p.length+' plantas':o.n)+'</span></h3><span class="tg" style="background:'+col+'">'+skKind(o)+(cat?' · '+cat:'')+'</span>';
  if(o.t==='hub')h+='<p>O centro da sua árvore. A cada nível você ganha <b>1 ponto</b>. Libere nós ligados aos que você já tem.</p><p>Pontos livres: <b>'+skPts()+'</b> · Nós liberados: <b>'+skOwn().length+'</b></p>';
  else h+='<p>'+esc(o.d)+'</p>';
  if(o.p&&o.p.length)h+='<div class="pl">'+o.p.map(function(c){var C=crop(c);return C?'<div>'+cicon(c,40)+'<span>'+C.n+'</span><span class="lvx'+(C.lvl>level().l?' no':'')+'">Nv '+C.lvl+'</span></div>':''}).join('')+'</div>';
  if(o.t!=='hub'){
    if(skHas(id))h+='<button class="bt off" disabled>✓ '+(o.f?'Já vem liberado':'Liberado')+'</button>';
    else if(!skAvail(id))h+='<button class="bt off" disabled>🔒 Ligue um nó vizinho primeiro</button>';
    else if(!skLvOk(id))h+='<button class="bt off" disabled>🔒 Precisa do nível '+o.l+'</button>';
    else if(skPts()<=0)h+='<button class="bt off" disabled>Sem pontos livres · suba de nível</button>';
    else h+='<button class="bt" id="skgo">Desbloquear · 1 ponto</button>';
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
    if(o.p)say('🌱 Liberado: '+o.p.map(function(c){return crop(c).n}).join(', ')+'!');else say('🌳 '+o.n+' liberado!');
    if(!document.getElementById('shop').hidden)try{shopUI()}catch(e){}
  },function(){SV.bz.sk=0});
}
function skResetAsk(){
  var t=document.getElementById('sktip');if(!t)return;
  var dead=S.plots.filter(function(p){return p.c&&!p.tree&&SKCROP[p.c]&&!SKN[SKCROP[p.c]].f}).length,
      dor=S.plots.filter(function(p){return p.c&&p.tree&&SKCROP[p.c]&&!SKN[SKCROP[p.c]].f}).length,cost=S.sk.cost;
  t.innerHTML='<h3>↻ Reiniciar a árvore</h3><p>Todos os <b>'+skOwn().length+' pontos</b> voltam para você escolher de novo.</p>'+
    '<div class="rsw"><div>🪙 Custo: <b>'+NF(cost)+' Koins</b></div>'+(dead?'<div>🥀 <b>'+dead+'</b> canteiro'+(dead>1?'s':'')+' com plantas dos ramos devolvidos vão <b>murchar</b></div>':'')+(dor?'<div>💤 <b>'+dor+'</b> árvore'+(dor>1?'s':'')+' frutífera'+(dor>1?'s':'')+' vão ficar dormentes até você liberar o ramo de novo</div>':'')+'<div>⏳ Depois, só dá para reiniciar de novo em 7 dias</div></div>'+
    '<button class="bt danger" id="skrsok"'+(S.coins<cost?' disabled':'')+'>'+(S.coins<cost?'Faltam '+NF(cost-S.coins)+' Koins':'Reiniciar por '+NF(cost)+' Koins')+'</button><button class="bt off" id="skrsno">Cancelar</button>';
  document.getElementById('skrsno').onclick=function(){skShow(SKSEL||'hub')};
  var ok=document.getElementById('skrsok');if(ok)ok.onclick=function(){
    if(SV.bz.skr)return;SV.bz.skr=1;
    SV.act('fm_sk_reset',{},function(j){SV.bz.skr=0;if(j.sk){S.sk=j.sk;SKEK=''}say('↻ Árvore reiniciada'+(j.dead?': '+j.dead+' canteiro'+(j.dead>1?'s':'')+' murcharam.':'.'));skShow('hub')},function(){SV.bz.skr=0});
  };
}
setTimeout(function(){try{skLoad()}catch(e){}},2500);
