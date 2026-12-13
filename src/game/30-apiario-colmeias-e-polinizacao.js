/* ===== apiário: colmeias e polinização ===== */
var HIVET=14400,HLIM=[9,18,28,40,55],POLC={flo:1,fru:1,arv:1,mag:1};
function hiveAllowed(){var L=level().l;return HLIM.filter(function(l){return l<=L}).length*2}
function hiveCost(){return Math.round(DECO.colmeia.cost*(1+.12*wsHave('colmeia'))/50)*50}
function hiveReady(d){return Date.now()-(d.t||0)>=HIVET*1000}
function hivesNear(p){var n=0;S.deco.forEach(function(d){if(d.id==='colmeia'&&Math.hypot(d.x-p.x,d.y-p.y)<=3.2)n++});return n}
function polPct(n){return Math.min(.1,.04*n)}
function polFix(p){
  if(!p||!p.c)return;var n=hivesNear(p),pn=p.pn||0;if(n<=pn)return;
  var c=crop(p.c),el=(Date.now()-p.t)/1000,base=p.d||c.time,rem=base-el;
  if(rem>0)p.d=el+rem*(1-polPct(n))/(1-polPct(pn));
  p.pn=n;
}
function polAll(){S.plots.forEach(polFix)}
function hiveKind(d){
  var f=0,fr=0,m=0;
  S.plots.forEach(function(p){if(!p.c||Math.hypot(d.x-p.x,d.y-p.y)>3.2)return;var k=CROPCAT[p.c];if(k==='flo')f++;else if(k==='fru'||k==='arv')fr++;else if(k==='mag')m++});
  return m>=2?'mel_magico':(f>=3?'mel_flores':(fr>=3?'mel_pomar':'mel_silvestre'));
}
function collectHive(d){
  if(!hiveReady(d))return;
  if(SV.on)return SV.hive(d);
  var before=level().l,k=hiveKind(d),P=PROD[k],hg=hasGalpao(),xp=Math.round(P.sell/15)+5,gold=0,tx=[P.e+' '+P.n];
  var extra=[];if(Math.random()<.35)extra.push('cera');if(Math.random()<.05)extra.push('geleia_real');
  if(hg){invAdd('p:'+k,1);extra.forEach(function(e){invAdd('p:'+e,1)})}
  else{gold=P.sell;extra.forEach(function(e){gold+=PROD[e].sell});S.coins+=gold;S.st.earned+=gold;qAdd('earn',gold)}
  extra.forEach(function(e){tx.push(PROD[e].e+' '+PROD[e].n)});
  S.xp+=xp;S.st.prod=(S.st.prod||0)+1;S.st.hv=(S.st.hv||0)+1;qAdd('animal',1);colAdd('p:'+k);extra.forEach(function(e){colAdd('p:'+e)});d.t=Date.now();
  var o=fp(d),sc=w2s(d.x+o.w/2,.9,d.y+o.h/2);
  floatText(hg?'+'+xp+' XP':'+'+gold+' 🪙 <small>+'+xp+' XP</small>',sc.x,sc.y,'#ffd93b');
  burst(sc.x,sc.y+10,['#ffd93b','#fff3a0','#ffb300'],extra.length?14:8,extra.length?56:36);
  if(hg)itemFly('<span style="font-size:24px">'+P.e+'</span>',sc.x,sc.y);else coinsFly(sc.x,sc.y,Math.min(7,2+Math.floor(Math.log10(gold+1)*1.6)));
  sfx('harvest');buzz([12,30,12]);
  say('🐝 '+tx.join(' + ')+(hg?' guardado no galpão: +':' coletado: +'+gold+' Koins, +')+xp+' XP.');
  if(level().l>before){lvlUpShow()}
  save();hud();
}
function hiveInfo(d){
  var html=ic2({ic:pvimg('colmeia',DECO.colmeia.e,56),name:'Colmeia',tags:['🐝 Poliniza num raio de 3'],bar:1,cols:3,tiles:[
    {e:'<span id="hvE">🍯</span>',l:'Mel agora',v:'<span id="hvN">—</span>',s:'<span id="hvP"></span>'},
    {e:'🌿',l:'Plantas no raio',v:'<span id="hvC">0</span>'},
    {e:'🐝',l:'Polinização',v:'−10%',s:'tempo + colheita extra'},
    {e:'🕯️',l:'Chance de cera',v:'35%'},
    {e:'👑',l:'Geleia real',v:'5%'},
    {e:'⌛',l:'Intervalo',v:fmtDur(HIVET)}]});
  showInfo(html,[]);
  ic2Tick(function(){
    var left=Math.max(0,Math.ceil(HIVET-(Date.now()-(d.t||0))/1000)),k=hiveKind(d),P=PROD[k],np=0;
    S.plots.forEach(function(p){if(p.c&&Math.hypot(d.x-p.x,d.y-p.y)<=3.2)np++});
    var a=document.getElementById('hvN');if(!a)return;
    document.getElementById('hvE').textContent=P.e;a.textContent=P.n;document.getElementById('hvP').textContent='🪙 '+NF(P.sell);document.getElementById('hvC').textContent=np;
    ic2Bar((Date.now()-(d.t||0))/1000/HIVET,left>0?'⏳ Mel pronto em '+fmtDur(left):'✅ Mel pronto para coletar!',left<=0);
  });
}


/* ===== fertilizantes ===== */
var FZC={adubo_simples:0x8bc34a,adubo_rico:0xe6a23c,adubo_dourado:0xffd93b,adubo_magico:0xb36bff};
var FERT=['adubo_simples','adubo_rico','adubo_dourado','adubo_magico'];
var FERTD={adubo_simples:'−25% do tempo restante',adubo_rico:'−50% do tempo restante',adubo_dourado:'+50% de Koins na colheita',adubo_magico:'Pronta na hora e +25% de Koins'};
function fertHave(id){return (S.inv&&S.inv['p:'+id])||0}
function fertPlot(p,loud){
  if(!mode||mode.type!=='fert')return false;
  var id=mode.id;
  if(fertHave(id)<1){say('Acabou: '+PROD[id].n+'.');setMode(null);return false}
  if(!p||!p.c){if(loud)say('Toque numa planta que esteja crescendo.');return false}
  if(isReady(p)){if(loud)say('Esta planta já está pronta.');return false}
  if(p.fz){if(loud)say('Esta planta já foi adubada neste ciclo.');return false}
  applyFert(p,id);
  if(fertHave(id)<1){say('Acabou: '+PROD[id].n+'.');setMode(null)}
  return true;
}
function applyFert(p,id){
  if(SV.on)return SV.fert(p,id);
  var c=crop(p.c),el=(Date.now()-p.t)/1000,base=p.d||c.time,rem=Math.max(0,base-el);
  S.inv['p:'+id]--;p.fz=id;
  if(id==='adubo_simples')p.d=el+rem*.75;
  else if(id==='adubo_rico')p.d=el+rem*.5;
  else if(id==='adubo_dourado')p.b=(p.b||0)+Math.round(c.sell*.5);
  else if(id==='adubo_magico'){p.d=Math.max(.001,el-1);p.b=(p.b||0)+Math.round(c.sell*.25)}
  S.st.fz=(S.st.fz||0)+1;actT=performance.now();
  var sc=w2s(p.x+.5,.9,p.y+.5);floatText(PROD[id].e+' '+(id==='adubo_dourado'?'+50%':id==='adubo_magico'?'Pronta!':'Cresce mais rápido'),sc.x,sc.y,'#cfff9a');
  burst(sc.x,sc.y+10,['#a6e22e','#ffe27a','#ffffff'],10,40);sfx('plant');save();hud();
}
function fertPicker(){
  var tn=0;FERT.forEach(function(f){tn+=fertHave(f)});
  var h=ic2({ic:'<span>🌱</span>',name:'Sacos de adubo',tags:[tn+(tn===1?' saco':' sacos')],extra:'<div class="ic2s">Escolha um saco e toque ou arraste sobre as plantas que estão crescendo. Cada planta aceita um adubo por ciclo.</div>'});
  h+='<div class="ic2" style="margin-top:8px">';
  FERT.forEach(function(id){
    var P=PROD[id],n=fertHave(id),on=mode&&mode.type==='fert'&&mode.id===id;
    h+='<div class="ic2a" style="padding:6px"><span class="ai">'+P.e+'</span><div style="flex:1;min-width:0;text-align:left"><b style="display:block">'+P.n+' <small style="font-weight:700;color:#8a6a45">×'+n+'</small></b><small style="font:700 11px/1.15 \'Baloo 2\',sans-serif;color:#8a6a45">'+FERTD[id]+'</small></div><button data-uf="'+id+'"'+(n>0?'':' disabled')+'>'+(on?'Em uso':'Usar')+'</button></div>';
  });
  h+='</div>';
  if(!tn)h+='<div class="ic2s" style="margin-top:8px">Você não tem adubo. Produza ou compre na Composteira.</div>';
  var bt=[];if(mode&&mode.type==='fert')bt.push({t:'Parar de adubar',f:function(){setMode(null)}});
  showInfo(h,bt);
  document.querySelectorAll('#mb button[data-uf]').forEach(function(b){b.onclick=function(){startFert(b.getAttribute('data-uf'))}});
}
function startFert(id){
  if(fertHave(id)<1){say('Você não tem '+PROD[id].n+'.');return}
  var m=document.getElementById('modal');if(m)m.hidden=true;
  setMode({type:'fert',id:id});say(PROD[id].e+' '+PROD[id].n+': '+FERTD[id]+'. Toque ou arraste nas plantas que estão crescendo.');
}

function plantAt(p,id){
  if(!skOk(id)){skLockedSay(id);return false}
  if(SV.on)return SV.plant(p,id);
  var c=crop(id);
  if(c.tree){say('Árvores são plantadas direto no chão: compre na loja (aba Plantas).');return false}
  if(c.lvl>level().l){say('Você precisa do nível '+c.lvl+' para plantar '+c.n+'.');return false}
  if(S.coins<c.cost){say('Koins insuficientes para '+c.n+'.');return false}
  S.coins-=c.cost;S.st.spent+=c.cost;p.c=c.id;p.t=Date.now();
  S.pr=S.pr||{};var pb=prestige(c.id);S.pr[c.id]=(S.pr[c.id]||0)+1;var pa=prestige(c.id);
  p.d=effTime(c,pa);p.b=goldBonus(c,pa);p.pn=0;p.fz=0;polFix(p);qAdd('plant',1);
  say(pa>pb?(pa>=4?'🏆 Prestígio máximo em '+c.n+'! Troféu dourado liberado: Loja > Decoração > Troféus.':'⭐ Prestígio '+pa+' em '+c.n+'! Mais lucro e menos tempo.'):c.n+' plantada! Prestígio '+pa+(pa<4?' · '+S.pr[c.id]+'/'+PTH[pa]:' (máx.)'));fxPlant(p,c);save();hud();return true;
}
document.addEventListener('pointermove',function(e){
  var sc=document.getElementById('seedcur');
  if(seedSel&&e.pointerType==='mouse'&&e.target===renderer.domElement){sc.style.left=e.clientX+'px';sc.style.top=e.clientY+'px';sc.style.display='block'}else sc.style.display='none';
});
document.documentElement.addEventListener('mouseleave',function(){document.getElementById('seedcur').style.display='none'});
var ANIMALS={
 galinha:{e:'🐔',n:'Galinha Branca',prod:'🥚',pn:'Ovo',home:'galinheiro',cost:150,time:7200,sell:60,xp:10,lvl:2,sp:'galinha',sc:.6},
 vaca:{e:'🐄',n:'Vaca Holandesa',prod:'🥛',pn:'Leite',home:'celeiro',cost:600,time:21600,sell:260,xp:35,lvl:5,sp:'vaca',sc:1},
 ovelha:{e:'🐑',n:'Ovelha Merino',prod:'🧶',pn:'Lã',home:'celeiro',cost:1500,time:86400,sell:3000,xp:120,lvl:9,sp:'ovelha',sc:1},
 porco:{e:'🐖',n:'Porco Rosa',prod:'🥓',pn:'Bacon',home:'chiqueiro',cost:350,time:10800,sell:150,xp:20,lvl:4,sp:'porco',sc:1}
};
var AG=[];
function animalAt(tx,ty){return S.animals.filter(function(a){return a.x===tx&&a.y===ty})[0]}
/* Animais em blocos (voxel), no estilo das construções, em partes (corpo, cabeça, rabo, patas, asas) para animar.
   Cada parte: n=nome, pv=pivô, q=[direção(eixo*2+sinal), plano, u, v, largura, altura, cor]; unidade = 0,02 */