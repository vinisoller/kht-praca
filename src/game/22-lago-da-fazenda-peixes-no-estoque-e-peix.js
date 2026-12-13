/* ===== Lago da fazenda, peixes no estoque e Peixaria (pesca, etapas 2 e 3) ===== */
var PD={busy:0};
function pondT(sp){return 2*{lambari:300,acara:480,tilapia:720,bagre:1080,carpa:1500,traira:2100,pacu:2880,tucunare:3900,dourado:5400,pirarucu:7200}[sp]||1800}
function pondApply(d,fi){d.fi=(fi||[]).map(function(f){return{s:f.s,l:+f.l,w:+f.w,v:+f.v,t:SV.T(f.t)}})}
function pondOf(){return S.deco.filter(function(d){return d.id==='lago'})[0]}
function pondReadyN(d){var n=0,now=Date.now();(d.fi||[]).forEach(function(f){if((now-f.t)/1000>=pondT(f.s)-.5)n++});return n}
function pondReady(d){return !!SV.on&&pondReadyN(d)>0}
function fMsg(t){try{if(PZ.on){pzMsg(t);return}}catch(e){}say(t)}
function pondCollect(d,cb){
  if(PD.busy||!pondReady(d))return;PD.busy=1;
  SV.act('fm_pond_collect',{p_x:d.x,p_y:d.y},function(j){
    PD.busy=0;pondApply(d,j.fi);
    try{var o=fp(d),s=w2s(d.x+o.w/2,1.1,d.y+o.h/2);floatText('+'+j.gxp+' XP',s.x,s.y,'#cfff9a');itemFly('<span style="font-size:24px">🥚</span>',s.x,s.y)}catch(e){}
    try{sfx('harvest');buzz([12,30,12])}catch(e){}
    say(j.hg?'Coletou '+j.cnt+' ova'+(j.cnt>1?'s':'')+' para o galpão: +'+j.gxp+' XP.':'Coletou '+j.cnt+' ova'+(j.cnt>1?'s':'')+': +'+NF(j.gn)+' Koins, +'+j.gxp+' XP.');
    if(j.lvUp){try{levelFx(level().l)}catch(e){}}
    if(cb)cb();
  },function(){PD.busy=0});
}
/* guardar peixes do balde no galpão */
function fshStore(ids,cb){
  if(FSH.busy)return;FSH.busy=1;
  SV.act('fm_fish_store',{p_u:ids},function(j){
    FSH.busy=0;fshApply({d:j.d});try{sfx('plant')}catch(e){}
    fMsg('Guardou '+j.stored+' peixe'+(j.stored>1?'s':'')+' no galpão.');try{fshBtn()}catch(e){}
    if(cb)cb();
  },function(){FSH.busy=0});
}
function fshStoreBind(cb){
  document.querySelectorAll('#mb button[data-sto]').forEach(function(b){b.onclick=function(){fshStore([+b.getAttribute('data-sto')],cb)}});
  var sa=document.querySelector('#mb button[data-stoall]');if(sa)sa.onclick=function(){fshStore(null,cb)};
}
/* janela do lago */
function pondDialog(d){
  d=d||pondOf();if(!d)return;
  if(!SV.on){say('O lago de peixes precisa da sua conta online.');return}
  if(FSH.d)pondShow(d);else fshLoad(function(){pondShow(d)});
}
function pondShow(d,keep){
  var fi=d.fi||[],now=Date.now(),b=((FSH.d||{}).bucket||[]).slice().sort(function(x,y){return y.v-x.v}),full=fi.length>=10,rd=pondReadyN(d);
  var h='<div class="pdl"><div class="pfh">🐟 Lago da fazenda · '+fi.length+'/10 peixes</div>'
   +'<div class="pdn">Cada peixe solta uma ova de tempos em tempos. As ovas vão para o galpão e viram caviar e outros pratos na Peixaria.</div><div class="pdg">';
  for(var i=0;i<10;i++){
    var f=fi[i];
    if(!f){h+='<div class="pds free"><b>+</b><small>Livre</small></div>';continue}
    var sp=FSH.sp[f.s]||{n:'Peixe'},T=pondT(f.s),left=(f.t+T*1000-now)/1000,pc=Math.max(0,Math.min(100,100-left/T*100));
    h+='<div class="pds'+(left<=0?' ok':'')+'">'+fishSvg(f.s,52)+'<b>'+esc(sp.n)+'</b><small class="pdt" data-e="'+(f.t+T*1000)+'">'+(left<=0?'🥚 Pronta!':'⏱️ '+fmtDur(left))+'</small><i style="width:'+(left<=0?100:pc)+'%"></i><button data-take="'+i+'">Retirar</button></div>';
  }
  h+='</div><div class="fnav"><button class="act obt" data-pc="1"'+(rd?'':' disabled')+'>🥚 Coletar ovas'+(rd?' ('+rd+')':'')+'</button></div>';
  h+='<div class="pfh pfc">🪣 Seu balde · '+b.length+'/'+FSH.cap+'</div>';
  if(b.length)h+='<div class="fbl">'+b.map(function(f){return fshFishRow(f,false,'<button data-put="'+f.u+'"'+(full?' disabled':'')+'>Soltar</button><button data-sto="'+f.u+'">Guardar</button>')}).join('')+'</div><div class="fnav"><button class="act" data-stoall="1">📦 Guardar todos no galpão</button></div>';
  else h+='<div class="frempty">O balde está vazio. Pesque na lagoa 🎣 e traga os peixes para cá!</div>';
  h+='</div>';
  var mb=document.getElementById('mb'),sc=keep&&mb?mb.scrollTop:0;
  showModal('',h,[]);var m=document.getElementById('modal');m.classList.add('q');m.classList.add('w');mb=document.getElementById('mb');mb.scrollTop=sc;
  var again=function(){pondShow(d,true)};
  document.querySelectorAll('#mb button[data-put]').forEach(function(x){x.onclick=function(){
    if(FSH.busy)return;FSH.busy=1;
    SV.call('fm_pond_put',{p_x:d.x,p_y:d.y,p_u:+x.getAttribute('data-put')}).then(function(j){FSH.busy=0;if(!j||!j.ok){SV.err(j);return}pondApply(d,j.fi);fshApply({d:j.d});try{sfx('plant')}catch(e){}again()});
  }});
  document.querySelectorAll('#mb button[data-take]').forEach(function(x){x.onclick=function(){
    if(FSH.busy)return;FSH.busy=1;
    SV.call('fm_pond_take',{p_x:d.x,p_y:d.y,p_i:+x.getAttribute('data-take')}).then(function(j){FSH.busy=0;if(!j||!j.ok){SV.err(j);return}pondApply(d,j.fi);fshApply({d:j.d});again()});
  }});
  var pc=document.querySelector('#mb button[data-pc]');if(pc)pc.onclick=function(){pondCollect(d,again)};
  fshStoreBind(again);
  var my=MID;clearInterval(infoT);
  infoT=setInterval(function(){
    var m2=document.getElementById('modal');if(m2.hidden||my!==MID){clearInterval(infoT);return}
    if(pondReadyN(d)!==rd){pondShow(d,true);return}
    document.querySelectorAll('#mb .pdt').forEach(function(el){var left=(+el.getAttribute('data-e')-Date.now())/1000;if(left>0)el.textContent='⏱️ '+fmtDur(left)});
  },1000);
}
/* ---------- catálogo: peixes, ovas e pratos da Peixaria ---------- */
(function(){
  var FS=[['lambari','Lambari','🐟',6,18],['acara','Acará','🐠',14,42],['tilapia','Tilápia','🐟',38,115],['bagre','Bagre','🐡',65,195],['carpa','Carpa','🎏',110,330],
    ['traira','Traíra','🐟',180,540],['pacu','Pacu','🐠',270,810],['tucunare','Tucunaré','🐡',420,1260],['dourado','Dourado','🐠',800,2400],['pirarucu','Pirarucu','🦈',2500,7500]];
  FS.forEach(function(f){
    PROD['peixe_'+f[0]]={n:f[1],e:f[2],sell:f[3],b:'pesca'};
    PROD['ova_'+f[0]]={n:'Ovas de '+f[1].toLowerCase(),e:'🥚',sell:f[3],b:'lago'};
  });
  var R=[['lambari_frito','Lambari frito','🍤',250,90,{'p:peixe_lambari':4,'p:farinha':1},'pr'],
    ['sopa_peixe','Sopa de peixe','🍲',3200,150,{'p:peixe_acara':2,'c:batata':2,'c:tomate':1},'pr'],
    ['file_tilapia','Filé de tilápia','🍽️',660,180,{'p:peixe_tilapia':1,'p:farinha':2},'pr'],
    ['bolinho_bagre','Bolinho de bagre','🧆',2500,210,{'p:peixe_bagre':2,'c:batata':2,'p:farinha':1},'pr'],
    ['sushi','Sushi','🍣',20000,240,{'p:peixe_tilapia':2,'c:arroz':2},'pr'],
    ['pate_ovas','Patê de ovas','🫙',1444,150,{'p:ova_acara':2,'p:manteiga':1},'ov'],
    ['pao_caviar','Pão com caviar','🥪',1800,200,{'p:ova_tilapia':2,'p:pao':1},'ov'],
    ['traira_limao','Traíra ao limão','🍛',58000,270,{'p:peixe_traira':1,'p:farinha_trigo':1,'c:limao':1},'pr'],
    ['pacu_alho','Pacu ao alho','🥙',42000,330,{'p:peixe_pacu':1,'c:alho':2,'p:manteiga':1},'pr'],
    ['moqueca','Moqueca','🥘',53000,300,{'p:peixe_carpa':1,'c:tomate':2,'p:oleo':1},'pr'],
    ['festim_pescador','Festim do pescador','🍱',3900,540,{'p:peixe_carpa':1,'p:peixe_traira':1,'p:peixe_tucunare':1,'p:pao':1},'pr'],
    ['tucunare_banana','Tucunaré com banana','🌮',390000,360,{'p:peixe_tucunare':1,'c:banana':2,'p:oleo':1},'pr'],
    ['dourado_grelhado','Dourado grelhado','🍢',72000,420,{'p:peixe_dourado':1,'c:limao':2,'p:manteiga':1},'pr'],
    ['pirarucu_defumado','Pirarucu defumado','🥩',130000,600,{'p:peixe_pirarucu':1,'c:alho':2,'p:oleo':1},'pr'],
    ['caviar_dourado','Caviar de dourado','⚫',6700,480,{'p:ova_dourado':2,'p:pao':1},'ov'],
    ['caviar_pirarucu','Caviar de pirarucu','👑',16000,900,{'p:ova_pirarucu':2,'p:pao':1},'ov']];
  R.forEach(function(r){PROD[r[0]]={n:r[1],e:r[2],sell:r[3],b:'peixaria'};REC.push({id:r[0],b:'peixaria',n:1,in:r[5],t:r[4]});WSCM[r[0]]=r[6]});
  WSCD.peixaria=[['all','📋 Todas'],['pr','🍽️ Pratos'],['ov','🥚 Ovas e caviar']];
})();

function wsBody(d){
  var cats=WSCD[d.id]||[['all','📋 Todas']],cur=WSCAT[d.id],inv=S.inv||{},full=d.jobs.length>=wsMax(d),recs=REC.filter(function(r){return r.b===d.id}),side='';
  if(!cats.some(function(c){return c[0]===cur}))cur=cats[0][0];WSCAT[d.id]=cur;
  cats.forEach(function(c){
    var n=0;if(c[0]!=='buy')recs.forEach(function(r){if((c[0]==='all'||WSCM[r.id]===c[0])&&recCan(r))n++});
    side+='<button class="tab'+(cur===c[0]?' on':'')+'" data-c="'+c[0]+'"><span>'+c[1].replace(/^[^A-Za-zÀ-ú0-9]+/,'')+'</span>'+(n?'<em>'+n+'</em>':'')+'</button>';
  });
  var h='<div class="ilay"><div class="ifl cq">'+side+'</div><div class="ipn">';
  if(cur==='buy')h+=fertShopHTML();
  else{
    h+='<div class="wrg">';
    var wl=recs.filter(function(r){return cur==='all'||WSCM[r.id]===cur}).map(function(r,i){return{r:r,i:i,c:recCan(r)?1:0}}).sort(function(a,b){return b.c-a.c||a.i-b.i}),wk=d.id+'|'+cur,wnp=Math.max(1,Math.ceil(wl.length/8));
    WSPG[wk]=Math.max(0,Math.min(WSPG[wk]||0,wnp-1));
    wl.slice(WSPG[wk]*8,WSPG[wk]*8+8).forEach(function(o){
      var r=o.r,P=PROD[r.id],can=o.c;
      h+='<div class="sc wrc'+(can?' ok':'')+'"><div class="wrh"><div class="wri">'+P.e+'</div><div class="wrt"><b>'+P.n+'</b><small>'+fmtDur(r.t)+' · 🪙 '+NF(P.sell)+(r.n>1?' · rende ×'+r.n:'')+'</small></div></div><div class="rin">'+Object.keys(r.in).map(function(k){var have=inv[k]||0,ok=have>=r.in[k];return '<div class="rw"><span>'+stockName(k)+'</span><b class="'+(ok?'okc':'bad')+'">'+have+'/'+r.in[k]+'</b></div>'}).join('')+'</div><button class="act" data-p="'+r.id+'"'+((can&&!full)?'':' disabled')+'>Produzir</button></div>';
    });
    h+='</div>';
    if(wnp>1)h+='<div class="wsp"><button data-wp="-1"'+(WSPG[wk]<=0?' disabled':'')+'>‹</button><span>'+(WSPG[wk]+1)+'/'+wnp+'</span><button data-wp="1"'+(WSPG[wk]>=wnp-1?' disabled':'')+'>›</button></div>';
  }
  return h+'</div></div>';
}
var WSPG={};
function wsBind(d){
  document.querySelectorAll('#mb button[data-wp]').forEach(function(b){b.onclick=function(){var k=d.id+'|'+WSCAT[d.id];WSPG[k]=(WSPG[k]||0)+(+b.getAttribute('data-wp'));document.getElementById('wsB').innerHTML=wsBody(d);wsBind(d)}});
  document.querySelectorAll('#mb button[data-p]').forEach(function(b){b.onclick=function(){produce(d,b.getAttribute('data-p'))}});
  document.querySelectorAll('#mb button[data-buy]').forEach(function(b){b.onclick=function(){fertBuy(b.getAttribute('data-buy'),+b.getAttribute('data-q'));wsDialog(d,true)}});
  document.querySelectorAll('#mb .ifl .tab[data-c]').forEach(function(b){b.onclick=function(){WSCAT[d.id]=b.getAttribute('data-c');WSPG[d.id+'|'+WSCAT[d.id]]=0;document.getElementById('wsB').innerHTML=wsBody(d);wsBind(d)}});
  
}
/* janela da oficina na altura do conteúdo: sem sobra embaixo das setas */
function wsFitH(m){gwFit();var mb=document.getElementById('mb'),w=mb&&mb.querySelector('.wsd');if(!w)return;var slack=mb.clientHeight-w.scrollHeight;if(slack>6){m.setAttribute('data-gw','880x'+Math.max(420,Math.round(676-slack+6)));gwFit()}}
function wsDialog(d,keep){
  d.jobs=d.jobs||[];var O=DECO[d.id],doneN=d.jobs.filter(jobDone).length,full=d.jobs.length>=wsMax(d),mb=document.getElementById('mb'),sc=keep?mb.scrollTop:0;
  var h2='<div class="wsd"><div class="wsh"><div class="wsi">'+pvimg(d.id,O.e,38)+'</div><b>'+O.n+'</b></div><div id="wsSlots">'+wsSlotsHTML(d)+'</div><div id="wsB">'+wsBody(d)+'</div></div>';
  showModal('',h2,[]);var m=document.getElementById('modal');m.classList.add('w');m.classList.add('ww');m.classList.add('pn');m.setAttribute('data-gw','880x676');wsFitH(m);mb.scrollTop=sc;
  wsBind(d);
  var sl=document.getElementById('wsSlots');if(sl)sl.onclick=function(e){var t=e.target.closest&&e.target.closest('.t.ok');if(t){if(SV.on){collectJobs(d,function(){wsDialog(d,true)})}else{collectJobs(d);wsDialog(d,true)}}};
  var my=MID;clearInterval(infoT);
  infoT=setInterval(function(){
    var m2=document.getElementById('modal');if(m2.hidden||my!==MID){clearInterval(infoT);return}
    var dn=d.jobs.filter(jobDone).length;if(dn!==doneN){wsDialog(d,true);return}
    var el=document.getElementById('wsSlots');if(el)el.innerHTML=wsSlotsHTML(d);
  },1000);
}
var WSB=[],BBT={};
function bubbleTex(em){
  if(BBT[em])return BBT[em];
  var c=document.createElement('canvas');c.width=64;c.height=72;var x=c.getContext('2d');
  function rr(x0,y0,w,h2,r){x.beginPath();x.moveTo(x0+r,y0);x.arcTo(x0+w,y0,x0+w,y0+h2,r);x.arcTo(x0+w,y0+h2,x0,y0+h2,r);x.arcTo(x0,y0+h2,x0,y0,r);x.arcTo(x0,y0,x0+w,y0,r);x.closePath()}
  x.fillStyle='#5a3a1a';rr(2,2,60,54,14);x.fill();x.beginPath();x.moveTo(23,52);x.lineTo(32,69);x.lineTo(41,52);x.fill();
  x.fillStyle='#fff6df';rr(5,5,54,48,11);x.fill();x.beginPath();x.moveTo(26,51);x.lineTo(32,62);x.lineTo(38,51);x.fill();
  x.textAlign='center';x.textBaseline='middle';
  var t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;BBT[em]=t;
  if(em==='zzz'){x.font='800 22px "Baloo 2",sans-serif';x.lineWidth=4;x.strokeStyle='#fff6df';x.fillStyle='#5b7bd5';x.strokeText('Zzz',32,32);x.fillText('Zzz',32,32);return t}
  var u=null;try{if(em.indexOf('p:')===0){var pe=String((PROD[em.slice(2)]||{}).e||''),pm=String(stockIcon(em,46)||'').match(/src="([^"]+)"/)||pe.match(/src="([^"]+)"/);u=pm?pm[1]:(ICO[pe.replace(/️/g,'')]||null);if(!u){delete BBT[em];return t}}else u=em.indexOf('c:')===0?vxIconURL(em.slice(2)):ICO[em.replace(/️/g,'')]}catch(e){u=null}
  if(u){var im=new Image();im.onload=function(){var r=Math.min(46/im.width,46/im.height);var w=im.width*r,h=im.height*r;x.drawImage(im,32-w/2,29-h/2,w,h);t.needsUpdate=true};im.src=u}
  else if(em.indexOf('c:')!==0){x.font='34px sans-serif';x.fillStyle='#000';x.fillText(em,32,31)}
  return t;
}
var ZZC={t:0,m:{}};
function wsIdle(d){
  var now=performance.now();
  if(now-ZZC.t>600){ZZC.t=now;ZZC.m={};ZZC.k=S.deco.length}
  var k=d.x+','+d.y+d.id;
  if(ZZC.m[k]===undefined)ZZC.m[k]=!(d.jobs||[]).length&&REC.some(function(r){return r.b===d.id&&recCan(r)});
  return ZZC.m[k];
}
function wsStep(ts,dt){
  MILLBL.forEach(function(b){b.rotation.z+=dt*(.5+RAIN.int*.8)});
  RDX=0;S.deco.forEach(function(d){if(decoReady(d))RDX++});S.animals.forEach(function(a){if(animalReady(a))RDX++});
  var act=[];S.deco.forEach(function(d){if(WS[d.id]){var jd=(d.jobs||[]).filter(jobDone),j=jd[jd.length-1];if(j)act.push({d:d,e:'p:'+recOf(j.r).id,h:2.7});else if(wsIdle(d))act.push({d:d,e:'zzz',h:2.6,z:1})}else if(d.id==='colmeia'&&hiveReady(d))act.push({d:d,e:'🍯',h:1.5});else if(d.id==='lagop'&&pondReady(d))act.push({d:d,e:'🥚',h:1.2})});
  HIVEB.forEach(function(o,i){var rd=o.d&&hiveReady(o.d);o.g.rotation.y+=dt*(rd?4:1.3);o.g.position.y=.62+.05*Math.sin(ts/(rd?120:260)+i)});
  while(WSB.length<act.length){var s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false}));s.scale.set(.55,.62,1);s.renderOrder=20;scene.add(s);WSB.push(s)}
  WSB.forEach(function(s,i){
    if(i<act.length){var d=act[i].d,o=fp(d);s.visible=true;s.position.set(d.x+o.w/2,act[i].h+.07*Math.sin(ts/300+i),d.y+o.h/2);var tx=bubbleTex(act[i].e);if(s.material.map!==tx){s.material.map=tx;s.material.needsUpdate=true}s.material.opacity=act[i].z?.8:1}
    else s.visible=false;
  });
}
