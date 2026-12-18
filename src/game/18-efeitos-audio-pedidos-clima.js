/* ===== efeitos, áudio, pedidos, clima ===== */
var AUDIO=null,HA=false,PA=false,PSkip={},PSEED=null,HAt=0,HSkip={},POP={},RDN=0,RDT={};
function audioInit(){if(AUDIO){if(AUDIO.state==='suspended')try{AUDIO.resume()}catch(e){}return}try{AUDIO=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AUDIO&&typeof musApply==='function')musApply()}
document.addEventListener('pointerdown',audioInit,true);
var VC=1;
function vcat(c){var v=S.vol||{};return (v.all==null?1:v.all)*(c==='all'?1:(v[c]==null?1:v[c]))}
function tone(f1,f2,dur,type,vol,delay){
  if(!AUDIO||S.mute||VC<=0)return;
  try{var t=AUDIO.currentTime+(delay||0),o=AUDIO.createOscillator(),g=AUDIO.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f1,t);if(f2&&f2!==f1)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(Math.max(.0002,(vol||.15)*VC),t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(AUDIO.destination);o.start(t);o.stop(t+dur+.03)}catch(e){}
}
function sfx(k){
  if(!AUDIO)return;if(AUDIO.state==='suspended')AUDIO.resume();
  VC=vcat(k.indexOf('a:')===0?'anim':(k==='level'?'all':'harv'));
  if(k.indexOf('a:')===0&&ANIMALS[k.slice(2)]&&ANIMALS[k.slice(2)].sp)k='a:'+ANIMALS[k.slice(2)].sp;
  if(k==='a:galinha'){[0,.1,.2].forEach(function(d,i){tone(760-i*60,520,.07,'square',.06,d)})}
  else if(k==='a:vaca'){tone(170,115,.55,'sawtooth',.07);tone(340,230,.5,'triangle',.03)}
  else if(k==='a:ovelha'){tone(460,380,.32,'sawtooth',.05);tone(470,350,.32,'square',.025,.02)}
  else if(k==='a:porco'){tone(230,160,.12,'sawtooth',.07);tone(200,130,.16,'sawtooth',.07,.14)}
  else   if(k==='plant'){tone(280,110,.13,'sine',.2);tone(95,60,.1,'triangle',.12,.03)}
  else if(k==='harvest'){tone(880,1320,.1,'triangle',.13);tone(1320,1760,.14,'triangle',.11,.08)}
  else if(k==='claim'){[659,784,988,1319,1568,1976].forEach(function(f,i){tone(f,f,.22,'triangle',.11,i*.06)});tone(2637,2637,.4,'sine',.05,.36)}
  else if(k==='coin'){tone(1568,2093,.08,'square',.04);tone(2093,2093,.1,'square',.03,.06)}
  else if(k==='gold'){[784,988,1175,1568,1976].forEach(function(f,i){tone(f,f,.16,'triangle',.12,i*.07)})}
  else if(k==='level'){[523,659,784,1047,1319].forEach(function(f,i){tone(f,f,.2,'triangle',.14,i*.09)})}
  else if(k==='ready'){tone(1175,1175,.12,'sine',.05)}
}
/* ===== sensação de recompensa ===== */
var CCOL={bas:'#7ed957',fol:'#5cb85c',rai:'#c9803f',leg:'#e8483c',gra:'#f0c64a',erv:'#6fcf7a',fru:'#ff5d73',arv:'#4aa84a',flo:'#ff9ecb',esp:'#c58cf0',mag:'#7ad7ff'};
var COINSHOW=null,COINTO=null,COINRAF=0,COINACC=0,COINTM=0,XPLAST=null,XPACC=0,XPTM=0;
function coinRoll(to){
  var el=document.getElementById('coins');
  if(COINSHOW===null||!cfg('fx')){COINSHOW=COINTO=to;el.textContent=NF(to);return}
  if(to===COINTO)return;
  COINACC+=to-COINTO;COINTO=to;clearTimeout(COINTM);
  COINTM=setTimeout(function(){
    var a=COINACC;COINACC=0;if(!a)return;var gb=document.getElementById('gold'),g=gb.getBoundingClientRect();
    floatText((a>0?'+':'−')+NF(Math.abs(a)),g.right+30,g.top+6,a>0?'#ffd93b':'#ff9a8a');
    gb.animate([{transform:'scale(1)'},{transform:'scale(1.14)'},{transform:'scale(1)'}],{duration:280});
  },260);
  var from=COINSHOW,t0=performance.now(),dur=Math.min(900,260+Math.abs(to-from)*.4);
  cancelAnimationFrame(COINRAF);
  (function step(t){var k=Math.min(1,Math.max(0,(t-t0)/dur)),e=1-Math.pow(1-k,3);COINSHOW=Math.round(from+(to-from)*e);el.textContent=NF(COINSHOW);if(k<1)COINRAF=requestAnimationFrame(step);else{COINSHOW=to;el.textContent=NF(to)}})(t0);
}
function xpPulse(){
  if(XPLAST===null){XPLAST=S.xp;return}
  if(S.xp===XPLAST)return;
  var d=S.xp-XPLAST;XPLAST=S.xp;if(d<=0||!cfg('fx'))return;
  XPACC+=d;clearTimeout(XPTM);
  XPTM=setTimeout(function(){
    var a=XPACC;XPACC=0;if(!a)return;var b=document.getElementById('xpring').getBoundingClientRect();
    floatText('+'+NF(a)+' XP',b.right+34,b.top+6,'#9be15d');
    document.getElementById('xpring').animate([{filter:'brightness(1)'},{filter:'brightness(1.8)'},{filter:'brightness(1)'}],{duration:450});
  },260);
}
function xpFly(x,y){
  if(!cfg('fx'))return;var fx=document.getElementById('fx');if(fx.childElementCount>45)return;
  var b=document.getElementById('xpring').getBoundingClientRect(),tx=b.left+b.width/2,ty=b.top+b.height/2;
  var d=document.createElement('div');d.className='cf';d.textContent='⭐';d.style.left=x+'px';d.style.top=y+'px';d.style.fontSize='15px';fx.appendChild(d);
  d.animate([{transform:'translate(-50%,-50%) scale(.5)',opacity:1},{transform:'translate(calc(-50% + '+((Math.random()-.5)*30)+'px),calc(-50% - 26px)) scale(1)',opacity:1,offset:.3},{transform:'translate(calc(-50% + '+(tx-x)+'px),calc(-50% + '+(ty-y)+'px)) scale(.4)',opacity:.9}],{duration:850,delay:80,easing:'cubic-bezier(.5,0,.8,.6)',fill:'backwards'}).onfinish=function(){d.remove();if(typeof kxClass==='function')kxClass(document.getElementById('xpring'),'kx-glow',650)};
}
function rewardFx(r,small){
  if(!cfg('fx'))return;var x=innerWidth/2,y=innerHeight*.42;
  burst(x,y,['#ffd93b','#ff9ecb','#8fd3ff','#a6e22e','#ff7b54','#ffffff'],small?16:34,small?90:130,900);
  if(r&&r.c)coinsFly(x,y,Math.min(small?6:12,3+Math.floor(Math.log10(r.c+1)*2)));
}
/* ===== música de fundo (gerada, sem arquivos) ===== */
var MUS={g:null,f:null,timer:0,next:0,beat:0},MCH=[[130.81,1.25],[110,1.2],[87.31,1.25],[98,1.25]],MSC=[523.25,587.33,659.25,783.99,880,1046.5];
function musOn(){return cfg('mus')&&!S.mute}
function updateMusBtn(){var b=document.getElementById('musbtn');if(b){b.textContent=musOn()?'🎵':'🔇';b.title=musOn()?'Música ligada (toque para silenciar)':'Música desligada (toque para ligar)'}}
function musSetup(){
  if(!AUDIO||MUS.g)return;
  MUS.g=AUDIO.createGain();MUS.g.gain.value=0;
  MUS.f=AUDIO.createBiquadFilter();MUS.f.type='lowpass';MUS.f.frequency.value=3200;
  var dl=AUDIO.createDelay(1.0),fb=AUDIO.createGain(),wet=AUDIO.createGain();dl.delayTime.value=.42;fb.gain.value=.32;wet.gain.value=.3;
  MUS.f.connect(MUS.g);MUS.f.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(MUS.g);MUS.g.connect(AUDIO.destination);
}
function mnote(t,f,dur,type,vol,att){
  var o=AUDIO.createOscillator(),g=AUDIO.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(MUS.f);o.start(t);o.stop(t+dur+.05);
}
function musBeat(t,b){
  var ch=MCH[Math.floor(b/4)%4],bt=b%4;
  if(bt===0){var r=ch[0];mnote(t,r,3.2,'sine',.08,.06);[r*2,r*2*ch[1],r*3].forEach(function(f){mnote(t,f,3.6,'sine',.026,.9)})}
  if(bt===2)mnote(t,ch[0]*3,1.4,'sine',.02,.05);
  if(Math.random()<(bt%2===0?.55:.3)){var f=MSC[Math.floor(Math.random()*MSC.length)];mnote(t+(Math.random()<.3?.4:0),f,1.2,'triangle',.04,.012)}
}
function musTick(){
  if(!AUDIO||!MUS.g||AUDIO.state!=='running')return;
  if(MUS.next<AUDIO.currentTime)MUS.next=AUDIO.currentTime+.1;
  while(MUS.next<AUDIO.currentTime+1.2){musBeat(MUS.next,MUS.beat++);MUS.next+=.85}
}
function musApply(){
  updateMusBtn();if(!AUDIO)return;
  if(AUDIO.state==='suspended')try{AUDIO.resume()}catch(e){}
  if(musOn()){musSetup();if(!MUS.timer){MUS.next=AUDIO.currentTime+.2;MUS.timer=setInterval(musTick,250)}}
  if(MUS.g){MUS.g.gain.setTargetAtTime(musOn()?.8*vcat('mus'):0,AUDIO.currentTime,.4);MUS.f.frequency.setTargetAtTime((typeof RAIN!=='undefined'&&RAIN.on)?1300:3200,AUDIO.currentTime,1)}
  if(!musOn()&&MUS.timer)setTimeout(function(){if(!musOn()&&MUS.timer){clearInterval(MUS.timer);MUS.timer=0}},2000);
}
setInterval(function(){if(MUS.g)musApply()},3000);
document.addEventListener('visibilitychange',function(){if(!AUDIO)return;try{if(document.hidden)AUDIO.suspend();else AUDIO.resume()}catch(e){}});
function buzz(p){try{if(!S.mute&&cfg('vib')&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
function cfg(k){return !S.cfg||S.cfg[k]!==0}
var _v=new THREE.Vector3();
function w2s(x,y,z){_v.set(x,y,z).project(cam);var r=renderer.domElement.getBoundingClientRect();return{x:r.left+(_v.x+1)/2*r.width,y:r.top+(1-_v.y)/2*r.height}}
function fxEl(html,x,y){var d=document.createElement('div');d.className='fl';d.style.left=x+'px';d.style.top=y+'px';d.innerHTML=html;document.getElementById('fx').appendChild(d);return d}
function floatText(html,x,y,col){
  var d=fxEl(html,x,y);if(col)d.style.color=col;
  var a=d.animate([{transform:'translate(-50%,0) scale(.6)',opacity:0},{transform:'translate(-50%,-18px) scale(1.15)',opacity:1,offset:.2},{transform:'translate(-50%,-62px) scale(1)',opacity:0}],{duration:1300,easing:'ease-out'});
  a.onfinish=function(){d.remove()};
}
function burst(x,y,cols,n,spread,dur){
  var fx=document.getElementById('fx');if(fx.childElementCount>60)return;
  var rich=typeof kxOn==='function'&&kxOn();
  if(rich&&n>=8&&typeof kxRing==='function')kxRing(x,y,cols[0],spread);
  for(var i=0;i<n;i++){
    var d=document.createElement('div');d.className='pt'+(rich&&i%3===0?' ps':'');d.style.left=x+'px';d.style.top=y+'px';d.style.background=cols[Math.floor(Math.random()*cols.length)];fx.appendChild(d);
    var an=Math.random()*6.283,r=spread*(.5+Math.random()*.7),dx=Math.cos(an)*r,dy=Math.sin(an)*r-spread*.5;
    (function(d){var a;
      /* "game feel": sai rápido, faz um arco e cai com a gravidade, girando */
      if(rich)a=d.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:'translate(calc(-50% + '+dx*.7+'px),calc(-50% + '+(dy*.7-spread*.12)+'px)) scale(1.15) rotate('+(Math.random()*180)+'deg)',opacity:1,offset:.38},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+(dy+spread*.38)+'px)) scale(.2) rotate('+(180+Math.random()*180)+'deg)',opacity:0}],{duration:(dur||600)+Math.random()*250,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'});
      else a=d.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(.3)',opacity:0}],{duration:(dur||600)+Math.random()*250,easing:'ease-out'});
      a.onfinish=function(){d.remove()}})(d);
  }
}
function coinsFly(x,y,n){
  var g=document.getElementById('gold'),tg=g.getBoundingClientRect(),tx=tg.left+22,ty=tg.top+tg.height/2,fx=document.getElementById('fx');
  for(var i=0;i<n;i++)(function(i){
    var d=document.createElement('div');d.className='cf';d.textContent='🪙';d.style.left=x+'px';d.style.top=y+'px';fx.appendChild(d);
    var a=d.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:1},{transform:'translate(calc(-50% + '+((Math.random()-.5)*44)+'px),calc(-50% - '+(18+Math.random()*30)+'px)) scale(1)',opacity:1,offset:.3},{transform:'translate(calc(-50% + '+(tx-x)+'px),calc(-50% + '+(ty-y)+'px)) scale(.5)',opacity:.9}],{duration:750,delay:i*70,easing:'ease-in-out',fill:'backwards'});
    a.onfinish=function(){d.remove();sfx('coin');g.animate([{transform:'scale(1)'},{transform:'scale(1.14)'},{transform:'scale(1)'}],{duration:180})};
  })(i);
}
function lvlUpShow(){
  var l=level().l;try{levelFx(l)}catch(e){}
  say('Subiu para o nível '+l+'!');
  if(S.lvSeen>=l)return;S.lvSeen=l;
  var m=document.getElementById('modal');if(m&&!m.hidden){return}
  var it=[];
  CROPS.forEach(function(c){if(c.lvl===l)it.push('<div class="lvi">'+cicon(c.id,44)+'<b>'+esc(c.n)+'</b><small>'+(c.tree?'Árvore':'Semente')+'</small></div>')});
  Object.keys(ANIMALS).forEach(function(k){var a=ANIMALS[k];if(a.lvl===l)it.push('<div class="lvi"><span class="lve">'+a.e+'</span><b>'+esc(a.n)+'</b><small>Animal</small></div>')});
  Object.keys(DECO).forEach(function(k){var d=DECO[k];if(d.lvl===l)it.push('<div class="lvi"><span class="lve">'+d.e+'</span><b>'+esc(d.n)+'</b><small>Construção</small></div>')});
  var nx=1e9;CROPS.forEach(function(c){if(c.lvl>l&&c.lvl<nx)nx=c.lvl});Object.keys(ANIMALS).forEach(function(k){var a=ANIMALS[k];if(a.lvl>l&&a.lvl<nx)nx=a.lvl});Object.keys(DECO).forEach(function(k){var d=DECO[k];if(d.lvl>l&&d.lvl<nx)nx=d.lvl});
  var h='<div class="lvup"><div class="lvb">⭐</div><b class="lvt">Nível '+l+'!</b>'+
    (it.length?'<p>Agora você pode usar:</p><div class="lvg">'+it.slice(0,8).join('')+'</div>'+(it.length>8?'<p class="lvm">e mais '+(it.length-8)+' na loja</p>':''):'<p>Continue plantando e colhendo!</p>')+
    (nx<1e9?'<p class="lvn">Próxima novidade no nível '+nx+'</p>':'')+'</div>';
  showModal('',h,it.length?[{t:'🛒 Ver na loja',f:function(){var b=document.getElementById('shopbtn');if(b)b.click()}},{t:'Continuar',f:function(){}}]:[{t:'Continuar',f:function(){}}]);
  var mm=document.getElementById('modal');mm.classList.add('sm');mm.setAttribute('data-gw','460x'+(it.length>3?600:520));try{gwFit()}catch(e){}
}
function levelFx(l){try{if(typeof rebuildDeco==='function'&&S.deco&&S.deco.length)setTimeout(rebuildDeco,0)}catch(e){}
  sfx('level');buzz([20,40,20,40,60]);var x=innerWidth/2,y=innerHeight*.38;if(typeof kxLevelFlash==='function')kxLevelFlash(x,y);floatText('⭐ Nível '+l+'!',x,y,'#ffd93b');burst(x,y,['#ffd93b','#fff3a0','#ff9ecb','#8fd3ff'],26,100,900)}
function fxPlant(p,c){
  POP[p.x+','+p.y]=performance.now();actT=performance.now();pAct('plant',c.id,p.x,p.y,c.tree);tutAdv(1);
  var s=w2s(p.x+.5,.05,p.y+.5);burst(s.x,s.y,['#8a5a33','#6e4524','#a9743f','#5c3a1c'],9,30,520);
  floatText('-'+c.cost+' 🪙',s.x,s.y-10,'#ffd0a0');sfx('plant');buzz(12);
}
function isReady(p){return !!(p.c&&(Date.now()-p.t)/1000>=(p.d||crop(p.c).time))}
function eventCrop(){return null}
function invAdd(k,n){S.inv=S.inv||{};S.inv[k]=(S.inv[k]||0)+n;colAdd(k)}
function invTotal(){var n=0;for(var k in (S.inv||{}))n+=S.inv[k]||0;return n}
/* peixe no galpão vale a média do valor real dos peixes guardados (o servidor guarda o total em fv) */
function fishAvg(k){var n=S.inv&&S.inv[k],v=S.fv&&S.fv[k];return n>0&&v!=null?Math.max(1,Math.round(v/n)):null}
function unitPrice(k){var fa=k.indexOf('p:peixe_')===0?fishAvg(k):null,b=fa!=null?fa:unitPrice0(k),m=typeof skSellM==='function'?skSellM(k):1;return m===1?b:Math.round(b*m)}
function unitPrice0(k){
  if(k.indexOf('c:')===0){var c=crop(k.slice(2));return Math.round((c.sell+goldBonus(c,prestige(c.id)))*(eventCrop()===c.id?1.25:1))}
  if(k.indexOf('p:')===0)return PROD[k.slice(2)].sell;
  return ANIMALS[k.slice(2)].sell;
}
function stockName(k){return k.indexOf('c:')===0?crop(k.slice(2)).n:(k.indexOf('p:')===0?PROD[k.slice(2)].n:ANIMALS[k.slice(2)].pn)}
var BAITIMG={"minhoca": __D[0], "frutas": __D[1], "larvas": __D[2], "especial": __D[3]};
var ROEIMG={"lambari": "@@IMG:lambari.webp@@", "acara": "@@IMG:acara.webp@@", "tilapia": "@@IMG:tilapia.webp@@", "bagre": "@@IMG:bagre.webp@@", "carpa": "@@IMG:carpa.webp@@", "traira": "@@IMG:traira.webp@@", "pacu": "@@IMG:pacu.webp@@", "tucunare": "@@IMG:tucunare.webp@@", "dourado": "@@IMG:dourado.webp@@", "pirarucu": "@@IMG:pirarucu.webp@@"};
function stockIcon(k,px){if(k.indexOf('p:isca_')===0&&BAITIMG[k.slice(7)])return '<img class="kc ki" alt="" style="width:'+px+'px;height:'+px+'px" src="'+BAITIMG[k.slice(7)]+'">';if(k.indexOf('p:ova_')===0&&ROEIMG[k.slice(6)])return '<img class="kc ki" alt="" style="width:'+px+'px;height:'+px+'px" src="'+ROEIMG[k.slice(6)]+'">';if(k.indexOf('p:peixe_')===0&&typeof FSPRI==='object'&&FSPRI[k.slice(8)])return fishSvg(k.slice(8),Math.round(px*1.1));return k.indexOf('c:')===0?cicon(k.slice(2),px):'<span style="font-size:'+Math.round(px*.9)+'px;line-height:1">'+(k.indexOf('p:')===0?PROD[k.slice(2)].e:ANIMALS[k.slice(2)].prod)+'</span>'}
function stockValue(){var v=0;for(var k in (S.inv||{}))if(S.inv[k]>0)v+=S.inv[k]*unitPrice(k);return v}
function itemFly(html,sx,sy){
  var g=S.deco.filter(function(d){return d.id==='galpao'})[0];if(!g)return;
  var o=DECO.galpao,t=w2s(g.x+(o.w||1)/2,.6,g.y+(o.h||1)/2),btn=null;
  if(t.x<-40||t.x>innerWidth+40||t.y<-40||t.y>innerHeight+40){
    btn=document.getElementById('galbtn');var br=btn&&btn.getBoundingClientRect();
    if(!br||!br.width||typeof kxOn!=='function'||!kxOn())return;t={x:br.left+br.width/2,y:br.top+br.height/2};
  }
  var d=document.createElement('div');d.className='cf';d.innerHTML=html;d.style.left=sx+'px';d.style.top=sy+'px';document.getElementById('fx').appendChild(d);
  d.animate([{transform:'translate(-50%,-50%) scale(.7)',opacity:1},{transform:'translate(-50%,-90%) scale(1.1)',opacity:1,offset:.25},{transform:'translate(calc(-50% + '+(t.x-sx)+'px),calc(-50% + '+(t.y-sy)+'px)) scale(.4)',opacity:.85}],{duration:800,easing:'ease-in-out'}).onfinish=function(){d.remove();
    if(typeof kxOn!=='function'||!kxOn())return;if(btn)kxClass(btn,'kx-bump',420);else kxRing(t.x,t.y,'#ffe27a',26)};
}
function sellStock(k,n){
  var have=(S.inv&&S.inv[k])||0;n=Math.min(n,have);if(n<=0)return 0;
  var g=unitPrice(k)*n;S.inv[k]=have-n;S.coins+=g;S.st.earned+=g;qAdd('earn',g);save();hud();return g;
}
function doHarvest(p){
  if(SV.on)return SV.harvest(p);
  var c=crop(p.c),before=level().l,id=p.c;pAct('harvest',id,p.x,p.y,p.tree);tutAdv(2);
  var tags=[],golden=Math.random()<.04,units=golden?2:1,hasG=hasGalpao();
  var hn=hivesNear(p);if(hn&&POLC[CROPCAT[c.id]]&&Math.random()<Math.min(.2,.07*hn)){units+=1;tags.push('🐝 Polinização: +1 unidade!')}
  var xp=Math.round(c.xp*(golden?2:1)),gn=0;
  S.xp+=xp;S.st.harv++;qAdd('harvest',1);qAdd('crop',1,id);ordAdd(id);colAdd('c:'+id);
  if(hasG)invAdd('c:'+id,units);
  else{gn=Math.round((c.sell+(p.b||0))*units*(eventCrop()===id?1.25:1));S.coins+=gn;S.st.earned+=gn;qAdd('earn',gn)}
  if(p.tree){S.pr=S.pr||{};S.pr[id]=(S.pr[id]||0)+1;var tpa=prestige(id);p.t=Date.now();p.re=1;p.d=effTime(c,tpa);p.b=goldBonus(c,tpa);p.pn=0;p.fz=0;polFix(p)}else{p.c=null;p.b=0;p.d=0;p.pn=0;p.fz=0}actT=performance.now();
  var s=w2s(p.x+.5,.9,p.y+.5);
  floatText(hasG?'+'+xp+' XP':'+'+gn+' 🪙 <small>+'+xp+' XP</small>',s.x,s.y,golden?'#ffd93b':'#cfff9a');
  floatText('<span style="display:inline-flex;align-items:center;gap:3px;font-size:1.15em;text-shadow:0 1px 3px #000,0 0 5px #000">+'+units+' '+cicon(id,24)+'</span>',s.x,s.y-30,'#ffffff');
  tags.forEach(function(t,i){setTimeout(function(){floatText(t,s.x,s.y-54,'#ffe27a')},180+i*240)});
  burst(s.x,s.y+10,golden?['#ffd93b','#fff3a0','#ffb300']:[CCOL[c.cat]||'#a6e22e','#ffe27a','#ffffff'],golden?22:12,golden?72:44);xpFly(s.x,s.y);
  if(hasG)itemFly(cicon(id,26),s.x,s.y);else coinsFly(s.x,s.y,Math.min(7,2+Math.floor(Math.log10(gn+1)*1.6)));
  sfx(golden?'gold':'harvest');buzz([12,30,12]);
  if(level().l>before){levelFx(level().l);say('Subiu para o nível '+level().l+'! Novas sementes liberadas.')}
  return gn;
}
function tilePick(cx,cy){
  var r=renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height*2-1)),cam);
  if(!ray.ray.intersectPlane(plane,pt))return null;
  var tx=Math.floor(pt.x),ty=Math.floor(pt.z);if(tx<0||ty<0||tx>=W||ty>=H)return null;return{x:tx,y:ty};
}

var MS={sel:[],g:null};
function msObjAt(tx,ty){
  var an=animalAt(tx,ty);if(an)return {k:'a',o:an};
  var d=decoAt(tx,ty);if(d&&d.id!=='lago')return {k:'d',o:d};
  var p=plotAt(tx,ty);if(p)return {k:'p',o:p};
  return null;
}
function msRect(it){if(it.k==='d'){var o=fp(it.o);return{x:it.o.x,y:it.o.y,w:o.w,h:o.h}}return{x:it.o.x,y:it.o.y,w:1,h:1}}
function msHas(o){for(var i=0;i<MS.sel.length;i++)if(MS.sel[i].o===o)return i;return -1}
function msBB(){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;MS.sel.forEach(function(it){var r=msRect(it);x0=Math.min(x0,r.x);y0=Math.min(y0,r.y);x1=Math.max(x1,r.x+r.w);y1=Math.max(y1,r.y+r.h)});return{x:x0,y:y0,w:x1-x0,h:y1-y0}}
function msDraw(dx,dy,col){
  if(MS.g){scene.remove(MS.g);MS.g=null}
  if(!MS.sel.length)return;
  var g=new THREE.Group();
  MS.sel.forEach(function(it){var r=msRect(it);var m=new THREE.Mesh(new THREE.PlaneGeometry(r.w*.96,r.h*.96),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(r.x+dx+r.w/2,.2,r.y+dy+r.h/2);m.renderOrder=-2;g.add(m)});
  scene.add(g);MS.g=g;
}
function msPanel(){
  var p=document.getElementById('msp');if(!p)return;
  if(!mode||(mode.type!=='msel'&&mode.type!=='mmove')){p.hidden=true;return}
  p.hidden=false;var n=MS.sel.length;
  if(mode.type==='msel'){
    p.innerHTML='<b>⬚ Mover vários</b><div style="font-size:13px;margin:4px 0 8px">'+(n?n+' selecionado'+(n>1?'s':'')+'.':'Toque nos itens ou arraste o dedo para marcar vários.')+'</div><div style="display:flex;gap:6px"><button class="act" id="msgo" style="flex:2'+(n?'':';opacity:.55')+'">'+(n?'Mover '+n+' →':'Nada marcado')+'</button><button class="act" id="mscl" style="flex:1">Limpar</button><button class="act" id="msno" style="flex:1">Sair</button></div>';
    p.querySelector('#msgo').onclick=function(){if(MS.sel.length){setMode({type:'mmove'});say('Toque no novo lugar. O quadrado verde mostra onde o grupo vai ficar.')}};
    p.querySelector('#mscl').onclick=function(){MS.sel=[];msDraw(0,0,0x33aaff);msPanel();hud()};
    p.querySelector('#msno').onclick=function(){setMode(null)};
  }else{
    p.innerHTML='<b>⬚ Mover '+n+' iten'+(n>1?'s':'')+'</b><div style="font-size:13px;margin:4px 0 8px">Toque no novo lugar (o canto de cima à esquerda do grupo vai para lá).</div><div style="display:flex;gap:6px"><button class="act" id="msbk" style="flex:1">← Voltar à seleção</button><button class="act" id="msno" style="flex:1">Cancelar</button></div>';
    p.querySelector('#msbk').onclick=function(){setMode({type:'msel'})};
    p.querySelector('#msno').onclick=function(){setMode(null)};
  }
}
function msToggle(tx,ty,add){
  var it=msObjAt(tx,ty);if(!it)return;
  var i=msHas(it.o);
  if(i>-1){if(add)return;MS.sel.splice(i,1)}else MS.sel.push(it);
  msDraw(0,0,0x33aaff);msPanel();hud();
}
function msValid(dx,dy){
  var set=MS.sel.map(function(i){return i.o});
  for(var n=0;n<MS.sel.length;n++){
    var r=msRect(MS.sel[n]);
    for(var i=0;i<r.w;i++)for(var j=0;j<r.h;j++){
      var x=r.x+dx+i,y=r.y+dy+j;
      if(!inZone(x,y)||BLOCK[x+','+y])return false;
      var a=plotAt(x,y),b=decoAt(x,y),c=animalAt(x,y);
      if((a&&set.indexOf(a)<0)||(b&&set.indexOf(b)<0)||(c&&set.indexOf(c)<0))return false;
    }
  }
  return true;
}
function msPreview(){
  if(!lastT||!MS.sel.length){msDraw(0,0,0x33aaff);return}
  var bb=msBB(),dx=lastT.x-bb.x,dy=lastT.y-bb.y;
  msDraw(dx,dy,msValid(dx,dy)?0x44dd55:0xdd4444);
}
function msApply(tx,ty){
  var bb=msBB(),dx=tx-bb.x,dy=ty-bb.y;
  if(!msValid(dx,dy)){say('Não cabe aí: tem algo no caminho ou fora do mapa.');return}
  if(SV.on)return SV.msMove(dx,dy);
  var n=MS.sel.length;
  MS.sel.forEach(function(it){it.o.x+=dx;it.o.y+=dy});
  clearPlots();rebuildDeco();rebuildAnimals();COLR=null;save();sfx('plant');
  MS.sel=[];setMode(null);say(n+' iten'+(n>1?'s movidos':' movido')+'!');
}

function sweepAct(m,pp){
  if(!pp)return;actT=performance.now();
  if(m==='plant'){if(!pp.c&&seedSel)plantAt(pp,seedSel)}
  else if(m==='harvest'){if(isReady(pp)){doHarvest(pp);save();hud()}}
  else if(m==='tile'){paintTile(pp.x,pp.y)}
  else if(m==='plot'){paintPlot(pp.x,pp.y)}
  else if(m==='spade'){spadeAt(pp,false)}
  else if(m==='msel'){msToggle(pp.x,pp.y,true)}
  else if(m==='fert'){fertPlot(pp,false)}
}
var SPT={n:0,rf:0};
function spadeAt(t,tap){
  if(!t||!mode||mode.type!=='spade')return;
  var p=plotAt(t.x,t.y);
  if(!p){if(tap)say('Nenhum canteiro aí.');return}
  if(p.tree){if(tap)say('Para remover uma árvore, toque nela sem a pá.');return}
  if(p.c){
    if(tap)showInfo(ic2({ic:cicon(p.c,48),name:'Remover canteiro?',tags:[crop(p.c).n,'Com planta'],extra:'<div class="ic2s">Ao remover, a planta é perdida.</div>'}),[{t:'🗑 Remover mesmo assim',f:function(){spadeDo(p)}}]);
    return;
  }
  spadeDo(p);
}
function spadeDo(p){if(SV.on)return SV.spade(p);
  var i=S.plots.indexOf(p);if(i<0)return;
  var rf=Math.floor(PLOT_COST/2);
  S.plots.splice(i,1);S.coins+=rf;S.st.spent=Math.max(0,S.st.spent-rf);
  plotOut(p);
  SPT.n++;SPT.rf+=rf;sfx('plant');save();hud();drawGhost();
  say('Canteiros removidos: '+SPT.n+' (+'+SPT.rf+' Koins)');
}
function paintPlot(tx,ty){if(SV.on)return SV.paintPlot(tx,ty);
  if(!mode||mode.type!=='plot'||!canPlace(tx,ty))return;
  if(S.coins<PLOT_COST){say('Faltam '+(PLOT_COST-S.coins)+' Koins para criar canteiros.');return}
  S.coins-=PLOT_COST;S.st.spent+=PLOT_COST;S.plots.push({x:tx,y:ty,c:null,t:0});plotIn(S.plots[S.plots.length-1]);sfx('plant');save();hud();SPT.n++;SPT.rf+=PLOT_COST;say('Canteiros criados: '+SPT.n+' (−'+SPT.rf+' Koins)');
}
var PICKALL=false;
function plantAll(){
  if(!S.plots.some(function(p){return !p.c})){say('Não há canteiros vazios.');return}
  if(mode)setMode(null);setSeed(null);closeMenu();HA=false;PA=false;
  PICKALL=true;openPlot=null;seedsUI();document.getElementById('menu').hidden=false;
}
function plantAllWith(id){
  var c=crop(id);
  if(c.lvl>level().l){say('Você precisa do nível '+c.lvl+' para plantar '+c.n+'.');return}
  if(!skOk(id)){skLockedSay(id);return}
  var E=S.plots.filter(function(p){return !p.c});
  if(!E.length){say('Não há canteiros vazios.');return}
  if(S.coins<c.cost){say('Koins insuficientes para '+c.n+'.');return}
  S.lastSeed=id;if(mode)setMode(null);setSeed(null);closeMenu();HA=false;PA=true;PSkip={};PSEED=id;HAt=0;say('🌱 Plantando '+c.n+' nos canteiros vazios...');
}
function nextPlant(){
  var c=crop(PSEED);
  var L=S.plots.filter(function(p){return !p.c&&!PSkip[p.x+','+p.y]});
  if(!L.length){PA=false;say('🌱 Plantio concluído!');return}
  if(S.coins<c.cost){PA=false;say('Koins acabaram: plantio interrompido.');return}
  var res=bfsFrom(Math.floor(S.px),Math.floor(S.py)),best=null,bt=null,bd=1e9;
  L.forEach(function(p){
    var t=nearestTileFor(res,p.x+.5,p.y+.5,1.5);
    if(!t){PSkip[p.x+','+p.y]=1;return}
    var cost=t.d+(dist(p)<1.7?-1:0);
    if(cost<bd){bd=cost;best=p;bt=t}
  });
  if(!best){PA=false;say('Alguns canteiros estão fora de alcance.');return}
  if(dist(best)<1.7){if(!plantAt(best,PSEED))PA=false;return}
  pending=best;target={x:bt.x+.5,y:bt.y+.5};ppathFor=null;
}
function animalReady(an){var A=ANIMALS[an.id];return !!A&&!an.bs&&!(an.ad&&an.ad>Date.now())&&(Date.now()-an.t)/1000>=anTime(an.id)}
function bldReady(d){return !!BLD[d.id]&&(d.an||[]).some(animalReady)}
function decoReady(d){return (d.id==='lagop'&&pondReady(d))||(d.id==='colmeia'&&hiveReady(d))||(!!WS[d.id]&&(d.jobs||[]).some(jobDone))||bldReady(d)}
var RDX=0;
function harvTargets(){
  var L=[];
  S.plots.forEach(function(p){if(isReady(p))L.push({o:p,x:p.x,y:p.y,r:1.5,k:p.x+','+p.y})});
  S.animals.forEach(function(an){if(animalReady(an))L.push({o:{a:an},x:an.x,y:an.y,r:1.5,k:'a'+an.x+','+an.y})});
  S.deco.forEach(function(d){if(!decoReady(d))return;var f=fp(d),cx=d.x+f.w/2,cy=d.y+f.h/2,r=Math.max(f.w,f.h)/2+1.4;L.push({o:{dc:d,x:cx-.5,y:cy-.5,r:r},x:cx-.5,y:cy-.5,r:r,k:'d'+d.x+','+d.y})});
  return L;
}
function autoDeco(d){
  if(d.id==='colmeia'){if(hiveReady(d))collectHive(d)}
  else if(WS[d.id])collectJobs(d);
  else if(d.id==='lagop'){if(pondReady(d))pondCollect(d)}
  else if(bldReady(d))bldTap(d);
}
function harvestAll(){
  if(!harvTargets().length){say('Nada pronto para coletar ainda.');return}
  if(mode)setMode(null);setSeed(null);closeMenu();HA=true;HSkip={};HAt=0;
}
var ppath=null,ppathFor=null;
/* o caminho pode passar pela porteira: ela abre sozinha quando o personagem chega perto */
function pBlocked(x,y){if(x<0||y<0||x>=W||y>=H)return true;var d=decoAt(x,y);if(d&&d.id==='porteira')return false;return solidTile(x,y)||bigSolid(x+.5,y+.5,.2)}
function bfsFrom(sx,sy){
  var N=W*H,dist=new Int16Array(N).fill(-1),prev=new Int32Array(N).fill(-1),q=[],D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  sx=Math.max(0,Math.min(W-1,sx));sy=Math.max(0,Math.min(H-1,sy));
  q.push(sy*W+sx);dist[q[0]]=0;
  for(var qi=0;qi<q.length;qi++){
    var c=q[qi],cx=c%W,cy=(c/W)|0;
    for(var d=0;d<8;d++){
      var dx=D[d][0],dy=D[d][1],nx=cx+dx,ny=cy+dy;
      if(nx<0||ny<0||nx>=W||ny>=H)continue;var ni=ny*W+nx;
      if(dist[ni]>=0||pBlocked(nx,ny))continue;
      if(dx&&dy&&(pBlocked(cx+dx,cy)||pBlocked(cx,cy+dy)))continue;
      dist[ni]=dist[c]+1;prev[ni]=c;q.push(ni);
    }
  }
  return{dist:dist,prev:prev,sx:sx,sy:sy};
}
function nearestTileFor(res,cx,cy,r){
  var best=null,x0=Math.max(0,Math.floor(cx-r-1)),x1=Math.min(W-1,Math.ceil(cx+r+1)),y0=Math.max(0,Math.floor(cy-r-1)),y1=Math.min(H-1,Math.ceil(cy+r+1));
  for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){
    var d=res.dist[y*W+x];if(d<0)continue;
    var e=Math.hypot(x+.5-cx,y+.5-cy);if(e>r)continue;
    if(!best||d<best.d||(d===best.d&&e<best.e))best={x:x,y:y,d:d,e:e};
  }
  return best;
}
function pathTo(res,tx,ty){
  var path=[],cur=ty*W+tx;
  while(cur>=0&&cur!==res.sy*W+res.sx){path.unshift({x:(cur%W)+.5,y:((cur/W)|0)+.5});cur=res.prev[cur]}
  return path;
}
function planPlayer(){
  var res=bfsFrom(Math.floor(S.px),Math.floor(S.py)),t;
  if(pending){var pp=pending.a||pending;t=nearestTileFor(res,pp.x+.5,pp.y+.5,pending.r||1.5)}
  else t=nearestTileFor(res,target.x,target.y,.75);
  if(!t){ppath=null;return}
  ppath=pathTo(res,t.x,t.y);
  if(t.d===0&&pending&&dist(pending.a||pending)<(pending.r||1.5)+.2){target.x=S.px;target.y=S.py}
  else{target.x=t.x+.5;target.y=t.y+.5}
}
function nextHarvest(){
  var L=harvTargets().filter(function(t){return !HSkip[t.k]});
  if(!L.length){HA=false;say('🧺 Coleta concluída!');return}
  var res=bfsFrom(Math.floor(S.px),Math.floor(S.py)),best=null,bt=null,bd=1e9;
  L.forEach(function(t){
    var q=nearestTileFor(res,t.x+.5,t.y+.5,t.r);
    if(!q){HSkip[t.k]=1;return}
    var cost=q.d+(dist(t.o.a||t.o)<t.r+.2?-1:0);
    if(cost<bd){bd=cost;best=t;bt=q}
  });
  if(!best){HA=false;say('Alguns itens estão fora de alcance (cercados por construções).');return}
  if(dist(best.o.a||best.o)<best.r+.2){HSkip[best.k]=1;interact(best.o);return}
  pending=best.o;target={x:bt.x+.5,y:bt.y+.5};ppathFor=null;
}
/* pedidos de clientes */
var CUST=[['👵','Dona Marta'],['👨‍🍳','Chef Beto'],['👩‍🌾','Tia Lúcia'],['🧑‍🏫','Prof. Caio'],['👨‍🚒','Seu Zé'],['👩‍⚕️','Dra. Ana'],['🧙','Vovô Tião'],['👧','Mimi']];
function genOrder(){
  var L=CROPS.filter(function(c){return c.lvl<=level().l}),k=Math.min(3,1+Math.floor(Math.random()*Math.min(3,L.length))),pool=L.slice(),items=[],hg=hasGalpao();
  var pl2=L.filter(function(c){return S.pr&&S.pr[c.id]>0});if(pl2.length>=2)pool=pl2.slice();
  while(items.length<k&&pool.length){var c=pool.splice(Math.floor(Math.random()*pool.length),1)[0];items.push({k:'c:'+c.id,n:Math.max(2,Math.min(24,Math.round(500/(c.time+40)*(.7+Math.random()*.6)))),got:0})}
  if(hg){var pk=Object.keys(PROD).filter(recChain);if(pk.length&&Math.random()<.45){var id=pk[Math.floor(Math.random()*pk.length)];items.push({k:'p:'+id,n:1+Math.floor(Math.random()*(PROD[id].sell>500?2:3)),got:0})}}
  var gold=0,xp=0;items.forEach(function(i){var v,x;if(i.k.indexOf('p:')===0){v=PROD[i.k.slice(2)].sell;x=Math.round(v/12)}else{var c=crop(i.k.slice(2));v=c.sell;x=c.xp}gold+=i.n*v;xp+=i.n*x});
  var cu=CUST[Math.floor(Math.random()*CUST.length)],gm=hg?1.4:.6;
  return{av:cu[0],nm:cu[1],items:items,gold:Math.round(gold*gm),xp:Math.round(xp*(hg?.8:.6))};
}
var ORDMAX=5,ORDLV=10;
function ordOn(){return false}
var RRMAX=3;
function ordDay(){if(SV.on){if(!S.od)S.od={day:today(),n:0,rr:0};if(!S.od.rr)S.od.rr=0;return S.od}var t=today();if(!S.od||S.od.day!==t)S.od={day:t,n:0,rr:0};if(!S.od.rr)S.od.rr=0;return S.od}
function rerollOrder(i){
  if(SV.on)return SV.reroll(i);
  var o=S.ord[i],od=ordDay();
  if(!o||!o.items||o.rr)return;
  if(od.rr>=RRMAX){say('Você já trocou '+RRMAX+' pedidos hoje.');return}
  var n=null,old=o.items.map(function(it){return it.k}).sort().join();
  for(var t=0;t<8;t++){n=genOrder();if(n.items.map(function(it){return it.k}).sort().join()!==old)break}
  n.rr=1;S.ord[i]=n;od.rr++;save();sfx('plant');say('🎲 Novo pedido: '+n.av+' '+n.nm+'. Trocas hoje: '+od.rr+'/'+RRMAX+'.');openOrders();
}
function ensureOrders(){
  if(SV.on){S.ord=S.ord||[null,null,null];return}
  S.ord=S.ord||[null,null,null];
  if(!ordOn()){S.ord=[null,null,null];return}
  S.ord.forEach(function(o){if(o&&o.items)o.items.forEach(function(it){if(!it.k&&it.c)it.k='c:'+it.c})});
  var od=ordDay(),now=Date.now();
  for(var i=0;i<3;i++){
    var o=S.ord[i];
    if(od.n>=ORDMAX){if(!o||!o.rest)S.ord[i]={rest:true};continue}
    if(!o||o.rest||(o.wait&&now>=o.wait))S.ord[i]=genOrder();
  }
  ensureWO();
}
var WCUST=[['🤴','Barão Tobias'],['👸','Dama Violeta'],['🧑‍🍳','Mestre Cuca'],['🎩','Sr. Prefeito'],['🧓','Vovó Zefa']];
function genWeeklyOrder(){
  var L=level().l,hg=hasGalpao(),pool=CROPS.filter(function(c){return c.lvl<=L&&!c.tree}).sort(function(a,b){return b.sell-a.sell}).slice(0,12),items=[];
  if(!pool.length)pool=CROPS.slice(0,3);
  while(items.length<3&&pool.length){var c=pool.splice(Math.floor(Math.random()*pool.length),1)[0];items.push({k:'c:'+c.id,n:Math.max(6,Math.min(60,Math.round(1800/(c.time+40)*(.9+Math.random()*.4)))),got:0})}
  if(hg){var pk=Object.keys(PROD).filter(recChain);if(pk.length){var id=pk[Math.floor(Math.random()*pk.length)];items.push({k:'p:'+id,n:3+Math.floor(Math.random()*3),got:0})}}
  var gold=0,xp=0;items.forEach(function(i){var v,x;if(i.k.indexOf('p:')===0){v=PROD[i.k.slice(2)].sell;x=Math.round(v/12)}else{var c=crop(i.k.slice(2));v=c.sell;x=c.xp}gold+=i.n*v;xp+=i.n*x});
  var cu=WCUST[Math.floor(Math.random()*WCUST.length)],rw=[['p:adubo_rico',2]];if(L>=15)rw.push(['p:adubo_dourado',1]);
  return{av:cu[0],nm:cu[1],items:items,gold:r5(gold*(hg?1.5:.7)+400*L),xp:Math.round(xp*.9+40*L),rw:rw};
}
function ensureWO(){if(SV.on)return;var k=weekKey(),L=level().l;if(!S.wo||S.wo.wk!==k||!S.wo.o||(!S.wo.done&&S.wo.lv!==L&&!S.wo.o.items.some(function(i){return i.got>0})))S.wo={wk:k,lv:L,o:genWeeklyOrder(),done:S.wo&&S.wo.wk===k?!!S.wo.done:false}}
function deliverWeekly(){
  if(SV.on)return SV.weekly();
  ensureWO();var w=S.wo,o=w.o;if(w.done||!ordDone(o))return;
  if(hasGalpao())o.items.forEach(function(it){S.inv[it.k]=Math.max(0,(S.inv[it.k]||0)-it.n)});
  w.done=true;S.st.ordn=(S.st.ordn||0)+1;qAdd('order',1);var r={c:o.gold,xp:o.xp,items:o.rw};grantRew(r);showRew('Pedido da semana entregue!',r,openOrders);
}
function ordHave(it){return hasGalpao()?Math.min(it.n,(S.inv&&S.inv[it.k])||0):(it.got||0)}
function ordDone(o){return !!(o&&o.items&&o.items.every(function(i){return ordHave(i)>=i.n}))}
function ordReady(){return 0}
function ordReadyOld(){if(!ordOn())return 0;var n=0;(S.ord||[]).forEach(function(o){if(ordDone(o))n++});if(S.wo&&!S.wo.done&&ordDone(S.wo.o))n++;return n}
function ordAdd(id){
  if(!ordOn()||hasGalpao())return;
  if(S.wo&&!S.wo.done&&S.wo.o&&S.wo.o.items)S.wo.o.items.some(function(i){if(i.k==='c:'+id&&i.got<i.n){i.got++;return true}return false});
  (S.ord||[]).some(function(o){
    if(!o||!o.items)return false;
    return o.items.some(function(i){if(i.k==='c:'+id&&i.got<i.n){i.got++;return true}return false});
  });
}
function bindQT(){document.querySelectorAll('#mb .tab[data-qt]').forEach(function(b){b.onclick=function(){var t=b.getAttribute('data-qt');if(t==='q')openQuests();else if(t==='h')openToday();else if(t==='o')openOrders();else if(t==='p')openProg();else openDaily()}})}
function ordChip(it,full){var hv=ordHave(it);return '<span class="oc'+(hv>=it.n?' ok':'')+'" title="'+esc(stockName(it.k))+'">'+stockIcon(it.k,full?22:18)+(full?'<span>'+esc(stockName(it.k))+'</span>':'')+'<b>'+hv+'/'+it.n+'</b></span>'}
var HEADAV={};
function fillOrdAv(){
  document.querySelectorAll('#mb .oav[data-nm]').forEach(function(el){
    var nm=el.getAttribute('data-nm');
    function put(u){if(el.isConnected&&u)el.innerHTML='<img src="'+u+'" alt="" style="width:100%;height:100%;border-radius:50%;display:block;image-rendering:auto">'}
    var ck=nm+(vx3()?'|3':'|2');
    if(HEADAV[ck]){put(HEADAV[ck]);return}
    try{
      var lk=visLook(nm);
      if(vx3()){try{var u3=vxShot(lk.g,lk.eq,lk.hr,'face',45);HEADAV[ck]=u3;put(u3);return}catch(e3){VXB=null}}
    }catch(e){}
  });
}
function deliverOrder(i){
  if(SV.on)return SV.deliver(i);
  var o=S.ord[i];if(!ordDone(o))return;
  var od=ordDay();if(od.n>=ORDMAX){say('Você já atendeu '+ORDMAX+' pedidos hoje.');return}
  var before=level().l;
  if(hasGalpao())o.items.forEach(function(it){S.inv[it.k]=Math.max(0,(S.inv[it.k]||0)-it.n)});
  S.coins+=o.gold;S.xp+=o.xp;S.st.earned+=o.gold;S.st.ordn=(S.st.ordn||0)+1;od.n++;S.ord[i]={wait:Date.now()+45000};qAdd('order',1);ensureOrders();save();hud();
  sfx('gold');buzz([15,30,15]);rewardFx({c:o.gold},1);say(o.av+' '+o.nm+' agradece: +'+o.gold+' Koins, +'+o.xp+' XP!'+(level().l>before?' Subiu para o nível '+level().l+'!':''));
  if(level().l>before)levelFx(level().l);
  openOrders();
}
/* resumo de quando você estava fora */
function offlineSummary(){
  var now=Date.now(),away=OFF0?(now-OFF0)/1000:0;if(away<180)return;
  var pr={},n=0,ap={},an=0,wp={},wn=0,hv=0;
  S.plots.forEach(function(p){if(!p.c)return;var c=crop(p.c),rt=p.t+(p.d||c.time)*1000;if(rt<=now&&rt>OFF0){pr[p.c]=(pr[p.c]||0)+1;n++}});
  function ar(a){var A=ANIMALS[a.id];if(A){var rt=a.t+anTime(a.id)*1000;if(rt<=now&&rt>OFF0){an++;ap[A.prod]=(ap[A.prod]||0)+1}}}
  S.animals.forEach(ar);
  S.deco.forEach(function(d){(d.an||[]).forEach(ar);
    (d.jobs||[]).forEach(function(j){var r=recOf(j.r);if(!r)return;var rt=j.t+r.t*1000*(j.d||1);if(rt<=now&&rt>OFF0){wn++;var e=PROD[r.id].e;wp[e]=(wp[e]||0)+r.n}});
    if(d.id==='colmeia'){var rt=(d.t||0)+HIVET*1000;if(rt<=now&&rt>OFF0)hv++}});
  var oc=ordReady();
  if(!n&&!an&&!wn&&!hv&&!oc)return;
  function em(o){return Object.keys(o).map(function(k){return '<span style="font-size:15px">'+k+'</span>×'+o[k]}).join(' ')}
  var tl=[];
  if(n)tl.push({e:'🌱',l:'Plantações prontas',v:n,s:Object.keys(pr).slice(0,4).map(function(k){return cicon(k,16)+'×'+pr[k]}).join(' ')});
  if(an)tl.push({e:'🐾',l:'Produtos dos animais',v:an,s:em(ap)});
  if(wn)tl.push({e:'🏭',l:'Oficinas terminaram',v:wn,s:em(wp)});
  if(hv)tl.push({e:'🐝',l:'Colmeias com mel',v:hv});
  if(oc)tl.push({e:'🧑‍🌾',l:'Clientes esperando',v:oc});
  var h=ic2({ic:'<img class="bvi" src="'+BVIMG+'" alt="">',name:'Bem-vindo(a) de volta!',tags:['⏱ Fora por '+fmtTime(away)],cols:tl.length>=3?3:tl.length,tiles:tl,extra:'<div class="ic2s">Sua fazenda continuou trabalhando enquanto você estava fora</div>'});
  var bt=[].concat((n||an||wn||hv)?[{t:'🧺 Colher tudo',f:harvestAll}]:[],oc?[{t:'🧑‍🌾 Ver pedidos',f:openOrders}]:[]);
  showInfo(h,bt);
}
/* mundo vivo */
function pxTex(w,h2,draw){var c=document.createElement('canvas');c.width=w;c.height=h2;draw(c.getContext('2d'));var t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t}
var BFT=['#ff9ecb','#ffd23f','#8fd3ff'].map(function(col){return pxTex(12,10,function(x){x.fillStyle='#3b2a14';x.fillRect(5,2,2,7);x.fillStyle=col;x.fillRect(1,1,4,4);x.fillRect(7,1,4,4);x.fillRect(2,5,3,3);x.fillRect(7,5,3,3);x.fillStyle='rgba(255,255,255,.6)';x.fillRect(2,2,1,1);x.fillRect(8,2,1,1)})});
var BFS=[];(function(){for(var i=0;i<5;i++){var s=new THREE.Sprite(new THREE.SpriteMaterial({map:BFT[i%3],transparent:true,alphaTest:.3}));s.scale.set(.3,.25,1);s.visible=false;scene.add(s);var x=3+Math.random()*10,z=2+Math.random()*7;BFS.push({s:s,x:x,z:z,tx:x,tz:z,ph:Math.random()*6,sp:.5+Math.random()*.4})}})();
var BIRDT=[pxTex(14,8,function(x){x.fillStyle='#2b3340';x.fillRect(0,1,3,1);x.fillRect(3,2,2,1);x.fillRect(5,3,4,2);x.fillRect(9,2,2,1);x.fillRect(11,1,3,1)}),pxTex(14,8,function(x){x.fillStyle='#2b3340';x.fillRect(0,5,3,1);x.fillRect(3,4,2,1);x.fillRect(5,3,4,2);x.fillRect(9,4,2,1);x.fillRect(11,5,3,1)})];
var BIRD={s:new THREE.Sprite(new THREE.SpriteMaterial({map:BIRDT[0],transparent:true,alphaTest:.3})),on:false,next:0,x:0,z:0,y:3};
BIRD.s.scale.set(.6,.34,1);BIRD.s.visible=false;scene.add(BIRD.s);
var TINTK=[[0,255,255,255],[.55,255,255,255],[.63,255,196,150],[.71,135,150,215],[.88,135,150,215],[.95,255,214,185],[1,255,255,255]],CYC=600,LUM=1,tintT=0;
var RAIN={on:false,int:0,end:0,next:0,shown:false,drops:[]};