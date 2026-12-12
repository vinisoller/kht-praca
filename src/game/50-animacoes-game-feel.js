/* ===== Game feel: animações de interface num lugar só =====
   - Janelas e painéis: o jogo abre/fecha mexendo em ".hidden"; aqui essa propriedade é interceptada nos elementos
     principais para tocar a entrada e a saída sem mudar nenhum lugar que abre ou fecha janela.
   - Abas: ao trocar, o conteúdo novo entra com fade+subida curta.
   - Contadores e selos: pulso quando o número muda.
   - Respeita "movimento reduzido" do sistema e a opção Efeitos do jogo. */
var KX={rm:false};
try{KX.mq=window.matchMedia('(prefers-reduced-motion: reduce)');KX.rm=KX.mq.matches;KX.mq.addEventListener&&KX.mq.addEventListener('change',function(e){KX.rm=e.matches;kxBody()})}catch(e){}
function kxOn(){if(typeof KX==='undefined'||!KX)return false;return !KX.rm&&(typeof cfg!=='function'||cfg('fx')!==false)}
function kxBody(){document.body&&document.body.classList.toggle('kx-off',!kxOn())}
function kxAnim(el,kf,o){if(!el||!kxOn()||!el.animate)return null;try{return el.animate(kf,o)}catch(e){return null}}
/* classe que toca uma animação CSS uma vez (reinicia se já estiver tocando) */
function kxClass(el,c,ms){if(!el||!kxOn())return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);clearTimeout(el['__kx'+c]);el['__kx'+c]=setTimeout(function(){el.classList.remove(c)},ms||450)}

/* --- janelas: intercepta .hidden --- */
var KXH=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'hidden');
function kxHook(el,outMs){
  if(!el||el.__kxh||!KXH)return;el.__kxh=1;var closing=0;outMs=outMs||170;
  Object.defineProperty(el,'hidden',{configurable:true,
    get:function(){return closing?true:KXH.get.call(el)},
    set:function(v){v=!!v;var was=KXH.get.call(el);
      if(!v){
        if(closing){clearTimeout(closing);closing=0;el.classList.remove('kx-out');KXH.set.call(el,false);return}
        KXH.set.call(el,false);if(was)kxShow(el);return}
      if(was||closing)return;
      if(!kxOn()){KXH.set.call(el,true);return}
      if(el.__kxr){cancelAnimationFrame(el.__kxr);el.__kxr=0}el.classList.remove('kx-in','kx-pre');el.classList.add('kx-out');
      closing=setTimeout(function(){closing=0;el.classList.remove('kx-out');KXH.set.call(el,true)},outMs)}});
}
/* entrada: o conteúdo é montado e pintado primeiro (quase invisível) e a animação só começa no quadro seguinte,
   assim a montagem pesada (ex.: loja com 200 cards) não "come" o começo da animação nem força layout extra */
function kxShow(el){
  if(!kxOn())return;clearTimeout(el.__kxin);if(el.__kxr)cancelAnimationFrame(el.__kxr);
  el.classList.remove('kx-in');el.classList.add('kx-pre');
  el.__kxr=requestAnimationFrame(function(){el.__kxr=requestAnimationFrame(function(){el.__kxr=0;el.classList.remove('kx-pre');el.classList.add('kx-in');if(el.id==='modal')kxStagger(document.getElementById('mb'));el.__kxin=setTimeout(function(){el.classList.remove('kx-in')},420)})});
}
function kxHookAll(){['modal','shop','menu','expp','msp','qm','fertpop','atip','banner','fsh','tut'].forEach(function(id){kxHook(document.getElementById(id),id==='atip'?60:170)})}

/* --- abas: conteúdo novo entra suave --- */
var KXTAB=null;
document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest&&e.target.closest('.tab,.mkt3 button,.stabs button,[role=tab],.mkcat');if(!t)return;
  KXTAB=t.closest('.mbox,.panel,#modal')||null;var box=KXTAB;
  requestAnimationFrame(function(){requestAnimationFrame(function(){
    if(!box||!document.contains(box))return;
    var c=box.querySelector('#mb')||box.querySelector('.shopbody,.sbody,.mkbody')||box;
    var tabs=c.querySelector('.tabs');var kids=tabs?[].slice.call(tabs.parentElement.children).filter(function(k){return k!==tabs&&!k.contains(tabs)}):[c];
    kids.slice(0,6).forEach(function(k,i){kxAnim(k,[{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:220,delay:i*18,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'})});
    if(document.contains(t))kxClass(t,'kx-sel',360);
    kxStagger(c);
  })});
},false);

/* --- itens escolhidos (cards, sementes, filtros) dão um pulinho --- */
document.addEventListener('click',function(e){var c=e.target&&e.target.closest&&e.target.closest('.sc,.mkc,.icard,.chip,.fchip');if(c&&document.contains(c))kxClass(c,'kx-sel',360)},false);

/* --- números e selos do topo: pulso ao mudar --- */
function kxWatch(id,cls,dir){var el=document.getElementById(id);if(!el||el.__kxw)return;el.__kxw=1;var last=el.textContent;
  new MutationObserver(function(){var v=el.textContent;if(v===last)return;var up=parseFloat(String(v).replace(/\D/g,''))>parseFloat(String(last).replace(/\D/g,''));last=v;
    if(dir&&!up)return;kxClass(el.closest('.kxw')||el,cls||'kx-bump',600)}).observe(el,{childList:true,characterData:true,subtree:true})}
function kxCount(el,to,fmt){if(!el)return;fmt=fmt||function(v){return NF(v)};var from=el.__kxv;if(from==null||!kxOn()){el.__kxv=to;el.textContent=fmt(to);return}if(from===to)return;
  var t0=performance.now(),dur=Math.min(800,240+Math.abs(to-from)*.4);el.__kxv=to;cancelAnimationFrame(el.__kxr);
  (function st(t){var k=Math.min(1,Math.max(0,(t-t0)/dur)),e=1-Math.pow(1-k,3);el.textContent=fmt(Math.round(from+(to-from)*e));if(k<1)el.__kxr=requestAnimationFrame(st);else el.textContent=fmt(to)})(t0)}

function kxInit(){kxBody();kxHookAll();kxBadges();kxWatch('lvlbadge','kx-glow');kxWatch('fertn');kxWatch('pcoins','kx-bump')}
try{kxInit()}catch(e){console.error('animações',e)}
setTimeout(function(){try{kxHookAll();kxBody()}catch(e){}},1500);

/* ===== Etapa 2: recompensas e mundo =====
   kxRing: anel + brilho no ponto de impacto (colher, coletar, plantar, construir, recompensa).
   kxLevelFlash: clarão dourado com raios girando ao subir de nível. */
function kxRing(x,y,col,spread){
  if(!kxOn())return;var fx=document.getElementById('fx');if(!fx||fx.childElementCount>60)return;
  var sz=Math.max(34,Math.min(170,(spread||40)*1.5)),d=document.createElement('div');d.className='kxr';
  d.style.cssText='left:'+x+'px;top:'+y+'px;width:'+sz+'px;height:'+sz+'px;--c:'+(col||'#ffe27a');fx.appendChild(d);
  var a=d.animate([{transform:'translate(-50%,-50%) scale(.15)',opacity:.95},{transform:'translate(-50%,-50%) scale(1)',opacity:0}],{duration:460,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
  a.onfinish=function(){d.remove()};
}
function kxLevelFlash(x,y){
  if(!kxOn())return;var fx=document.getElementById('fx');if(!fx)return;
  var f=document.createElement('div');f.className='kxlf';f.style.setProperty('--x',x+'px');f.style.setProperty('--y',y+'px');fx.appendChild(f);
  f.animate([{opacity:0},{opacity:1,offset:.18},{opacity:0}],{duration:1100,easing:'ease-out',fill:'forwards'}).onfinish=function(){f.remove()};
  var r=document.createElement('div');r.className='kxrays';r.style.left=x+'px';r.style.top=y+'px';fx.appendChild(r);
  r.animate([{transform:'translate(-50%,-50%) scale(.3) rotate(0deg)',opacity:0},{transform:'translate(-50%,-50%) scale(1) rotate(40deg)',opacity:.9,offset:.25},{transform:'translate(-50%,-50%) scale(1.15) rotate(120deg)',opacity:0}],{duration:1500,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'}).onfinish=function(){r.remove()};
  kxRing(x,y,'#ffd93b',150);
  setTimeout(function(){kxClass(document.getElementById('lvlbadge'),'kx-glow',650);kxClass(document.getElementById('xpring'),'kx-bump',420)},350);
}

/* ===== Etapa 3: acabamento =====
   kxStagger: ao abrir uma janela ou trocar de aba, os itens da lista principal (missões, conquistas, mercado,
   enciclopédia, galpão...) entram em cascata. Acha sozinho o grupo de itens repetidos; só anima os 16 primeiros visíveis. */
function kxStagger(root){
  if(!root||!kxOn()||!root.querySelectorAll)return;
  var best=null,bn=0;
  root.querySelectorAll('*').forEach(function(e){
    if(e.children.length<4)return;var g={},k,i;
    for(i=0;i<e.children.length;i++){var ch=e.children[i],c=typeof ch.className==='string'?ch.className.split(' ')[0]:'';if(c&&c!=='tab'&&c!=='mkcat'&&c!=='pgn')g[c]=(g[c]||0)+1}
    for(k in g)if(g[k]>bn&&g[k]>=4){bn=g[k];best=e}
  });
  if(!best)return;var n=0;
  for(var i=0;i<best.children.length&&n<16;i++){var it=best.children[i];if(!it.offsetParent&&getComputedStyle(it).position!=='fixed')continue;
    kxAnim(it,[{opacity:0,translate:'0 10px',scale:'.96'},{opacity:1,translate:'0 0',scale:'1'}],{duration:260,delay:40+n*24,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'});n++}
}
/* selos vermelhos dos botões (missões, conquistas...): pulso quando o número sobe ou o selo aparece */
function kxBadges(){
  ['topr','dock'].forEach(function(id){var r=document.getElementById(id);if(!r||r.__kxb)return;r.__kxb=1;var last=new WeakMap();
    function val(e){return e.hidden?0:(parseInt(String(e.textContent).replace(/\D/g,''),10)||(e.textContent?1:0))}
    r.querySelectorAll('em').forEach(function(e){last.set(e,val(e))});
    new MutationObserver(function(ms){var seen=[];ms.forEach(function(m){var e=m.target.nodeType===3?m.target.parentNode:m.target;if(e&&e.tagName!=='EM')e=e.closest&&e.closest('em');if(e&&e.tagName==='EM'&&seen.indexOf(e)<0)seen.push(e)});
      seen.forEach(function(e){var v=val(e),o=last.has(e)?last.get(e):0;last.set(e,v);if(v>o)kxClass(e,'kx-badge',520)})})
      .observe(r,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden']});
  });
}
