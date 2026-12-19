/* ---------- estado no servidor ---------- */
function fshApply(j){
  if(!j)return;
  if(j.fv)S.fv=j.fv;
  if(j.inv){S.inv=invKnown(j.inv);try{fbRender()}catch(e){}}
  var F=FSH;
  if(j.sp){F.spl=j.sp;F.sp={};j.sp.forEach(function(s){F.sp[s.id]=s})}
  if(j.rd)F.rd=j.rd;if(j.cat)F.cat=j.cat;if(j.cap)F.cap=j.cap;
  if(j.d){F.d=j.d;F.lvl=fshLvl(+j.d.xp||0)}
  if(j.lvl)F.lvl=j.lvl;
  if(j.prog)F.prog=j.prog;
  if(j.now)F.skew=j.now-Date.now();
  try{fshMarks();fshBtn()}catch(e){}
}
function fshNeed(l){return Math.round(40*Math.pow(l,1.5))}
function fshLvl(xp){var l=1;while(l<60&&xp>=fshNeed(l)){xp-=fshNeed(l);l++}return l}
function fshLvInfo(){var xp=+((FSH.d&&FSH.d.xp)||0),l=1;while(l<60&&xp>=fshNeed(l)){xp-=fshNeed(l);l++}return{l:l,cur:xp,max:l>=60?1:fshNeed(l)}}
function fshLoad(cb){
  if(!SV.on){if(cb)cb(null);return}
  SV.call('fm_fish_state',{}).then(function(j){
    if(j&&j.ok){fshApply(j);if(cb)cb(j)}else{if(j&&j.err!=='net')SV.err(j);if(cb)cb(null)}
  });
}
function fshNow(){return Date.now()+(FSH.skew||0)}
/* ---------- minigame ---------- */

/* ===== v278: iscas de pesca ===== */
var FBK=['minhoca','frutas','larvas','especial'];
var FBT={minhoca:{n:'Minhoca',d:'Isca básica e equilibrada: atrai todas as espécies sem favorecer nenhuma.',w:'Achada ao colher plantas (nível 10 + galpão).'},
 frutas:{n:'Isca de frutas',d:'Atrai onívoros e herbívoros: lambari, acará, tilápia, carpa e pacu.',w:'Feita na composteira.'},
 larvas:{n:'Isca de larvas',d:'Atrai predadores: bagre, traíra, tucunaré e dourado.',w:'Feita na composteira.'},
 especial:{n:'Isca especial',d:'Favorece os peixes raros e valiosos (pirarucu, dourado, tucunaré, pacu e traíra), mas atrai menos os comuns.',w:'Feita na composteira.'}};
function fbN(k){return (S.inv&&S.inv['p:isca_'+k])||0}
function fbPick(){var F=FSH;if(F.bait&&fbN(F.bait)>0)return F.bait;var k=FBK.filter(function(x){return fbN(x)>0})[0];F.bait=k||null;return F.bait}
function fbInfo(){
  var h='<div style="padding:4px 2px">'+FBK.map(function(k){var t=FBT[k];return '<div style="display:flex;gap:10px;align-items:center;margin:8px 0;text-align:left">'+stockIcon('p:isca_'+k,44)+'<div style="flex:1;min-width:0"><b>'+t.n+'</b> <span style="opacity:.75">×'+fbN(k)+'</span><br><span style="font-size:.9em">'+t.d+'</span><br><span style="font-size:.8em;opacity:.7">'+t.w+'</span></div></div>'}).join('')+'<div style="font-size:.8em;opacity:.7;margin-top:6px">Cada lançamento gasta 1 isca. Nenhuma isca é obrigatória: todas podem fisgar qualquer peixe, só mudam as chances.</div></div>';
  showInfo(h,[]);
}
var FBOPEN=false;
function fbClose(){FBOPEN=false;try{fbRender()}catch(e){}}
function fbRender(){
  if(!document.body.classList.contains('inlagoa')){var o=document.getElementById('fbait');if(o)o.hidden=true;FBOPEN=false;return}
  var el=document.getElementById('fbait');
  if(!el){
    var st=document.createElement('style');st.textContent='#fbait{position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 58px);z-index:5;display:flex;flex-direction:column-reverse;gap:6px;align-items:flex-end}#fbait[hidden],body:not(.inlagoa) #fbait{display:none!important}#fbait .fbc{position:relative;width:48px;height:48px;border-radius:12px;background:linear-gradient(#fffaea,#f1dba5);border:3px solid #4a2d14;box-shadow:inset 0 0 0 2px #c9955a,0 3px 0 #3b2510,0 6px 10px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}#fbait .fbc.on{background:#a6d96a;border-color:#eaffc4}#fbait .fbc.z{filter:grayscale(.85);opacity:.65}#fbait .fbc b{position:absolute;right:-6px;bottom:-6px;background:#c0392b;color:#fff;font-size:10px;font-weight:800;border-radius:9px;min-width:17px;padding:0 4px;line-height:17px;height:17px;text-align:center;border:2px solid #fff6df;box-sizing:border-box}#fbait .fbm{width:54px;height:54px}#fbait .fbm.open{border-color:#eaffc4}#fbait .fbr{display:flex;align-items:center;gap:6px;animation:fpin .18s both}#fbait .fbn{background:#fff6df;color:#4a3320;border:3px solid #5a3a1a;border-radius:10px;padding:2px 8px;font-size:12px;font-weight:800;white-space:nowrap}#fbait .fbi{width:34px;height:34px;border-radius:50%;border:3px solid #4a2d14;background:#fff6df;color:#3b2a14;font-weight:900;cursor:pointer;box-shadow:0 3px 0 #3b2510}';document.head.appendChild(st);
    el=document.createElement('div');el.id='fbait';document.body.appendChild(el);
    document.addEventListener('pointerdown',function(e){var q=document.getElementById('fbait');if(FBOPEN&&q&&!q.contains(e.target))fbClose()},true);
  }
  el.hidden=false;var cur=fbPick(),h='';
  var cn=cur?fbN(cur):0;
  h+='<button class="fbc fbm'+(FBOPEN?' open':'')+(cur?'':' z')+'" data-m="1" title="'+(cur?'Isca: '+FBT[cur].n:'Sem iscas')+'">'+(cur?stockIcon('p:isca_'+cur,38):'<span style="font-size:22px">🎣</span>')+'<b>'+cn+'</b></button>';
  if(FBOPEN){
    FBK.forEach(function(k){var n=fbN(k);h+='<div class="fbr"><span class="fbn">'+FBT[k].n+'</span><button class="fbc'+(k===cur?' on':'')+(n?'':' z')+'" data-b="'+k+'">'+stockIcon('p:isca_'+k,36)+'<b>'+n+'</b></button></div>'});
    h+='<div class="fbr"><span class="fbn">Sobre as iscas</span><button class="fbi">i</button></div>';
  }
  el.innerHTML=h;
  el.querySelector('.fbm').onclick=function(e){e.stopPropagation();FBOPEN=!FBOPEN;fbRender()};
  [].forEach.call(el.querySelectorAll('.fbc[data-b]'),function(b){b.onclick=function(e){e.stopPropagation();var k=b.getAttribute('data-b');if(!fbN(k)){pzMsg(FBT[k].n+': acabou. '+FBT[k].w);return}FSH.bait=k;FBOPEN=false;fbRender()}});
  var ib=el.querySelector('.fbi');if(ib)ib.onclick=function(e){e.stopPropagation();FBOPEN=false;fbRender();fbInfo()};
}
setInterval(function(){try{fbRender()}catch(e){}},1000);
function fshWater(fx,fy){
  var F=FSH;F.pend=null;
  if(!SV.on){pzMsg('A pesca precisa da sua conta online.');return}
  if(F.st!=='idle')return;
  if(performance.now()<(F.cd||0))return;   /* 3 s depois de terminar uma pesca: o toque que fecha a pesca não lança de novo nem gasta isca */
  if(!F.d){fshLoad(function(j){if(j)fshWater(fx,fy)});return}
  if(!F.d.tut){pzMsg(FERR.norod);return}
  if((F.d.bucket||[]).length>=fshCap()){pzMsg(FERR.full);return}
  if(!fbPick()){pzMsg(FERR.nobait);fbRender();return}
  if(SIT)pzStand();
  var d=Math.hypot(fx-S.px,fy-S.py);
  if(d>6.6||d<1.1){
    var best=null,bd=1e9,x,y;
    for(y=Math.floor(fy)-7;y<=Math.floor(fy)+7;y++)for(x=Math.floor(fx)-7;x<=Math.floor(fx)+7;x++){
      if(pzSolid(x+.5,y+.5))continue;var dd=Math.hypot(x+.5-fx,y+.5-fy);if(dd<2.2||dd>5.4)continue;
      var dp=Math.hypot(x+.5-S.px,y+.5-S.py);if(dp<bd){bd=dp;best=[x+.5,y+.5]}
    }
    if(!best){pzMsg('Chegue mais perto da água.');return}
    var p=pzPath(S.px,S.py,best[0],best[1]);if(!p&&bd>.4){pzMsg('Não dá para chegar até lá.');return}
    if(p){PZ.path=p;PZ.wsit=null;F.pend={x:fx,y:fy};return}
  }
  fshCast(fx,fy);
}
function fshCast(fx,fy){
  var F=FSH;F.cid=(F.cid||0)+1;var cid=F.cid;F.st='cast';F.tx=fx;F.ty=fy;F.t0=performance.now();F.fish=null;F.T=0;F.p=0;F.wait=2600+Math.random()*4400;F.nr=0;F.nd=Math.min(1900,F.wait*.45);PZ.path=null;
  VX.yt=Math.atan2(fx-S.px,fy-S.py);
  fshPres();
  SV.call('fm_fish_cast',{p_bait:F.bait}).then(function(j){
    if(j&&j.inv){S.inv=invKnown(j.inv);fbRender()}
    if(F.st==='idle'||F.cid!==cid)return;
    if(!j||!j.ok){fshEnd();if(j&&j.err&&j.err!=='net')pzMsg(FERR[j.err]||'Não deu para lançar agora.');return}
    F.fish=j;
  });
}
function fshEnd(){
  var F=FSH;F.st='idle';F.hold=0;F.fish=null;document.getElementById('fsh').hidden=true;document.body.classList.remove('fishing');
  fshBiteMark(0);fshPres();
}
function fshBiteMark(on){
  var el=PZ.me&&PZ.me.el;if(!el)return;var st=el.querySelector('.pzs'),m=st.querySelector('.fbite');
  if(!on){if(m)m.remove();return}
  if(!m){m=document.createElement('div');m.className='fbite';m.textContent='❗';st.insertBefore(m,st.firstChild)}
}
function fshHook(){
  var F=FSH;if(F.st!=='bite')return;
  F.st='reel';fshBiteMark(0);fshReelInit();fshPres();
}
function fshTap(){
  var F=FSH;
  if(F.st==='bite'){fshHook();return}
  if(F.st==='cast'||F.st==='wait'){fshEnd();pzMsg('Você recolheu a linha.');return}
}
var fshTimer=0;
function fshStep(ts,dt){
  var F=FSH,now=performance.now();
  if(F.st==='cast'&&now-F.t0>=900){F.st='wait';F.t1=now}   /* lançamento animado: a boia cai na água perto dos 900 ms */
  else if(F.st==='wait'&&now-F.t1>=F.wait&&F.fish){F.st='bite';F.tb=now;fshBiteMark(1);try{sfx('claim')}catch(e){}fshPres()}
  else if(F.st==='wait'&&!F.nr&&F.fish&&now-F.t1>=F.wait-(F.nd||0)){F.nr=now}
  else if(F.st==='bite'&&now-F.tb>1150){F.cd=now+3000;fshEnd();pzMsg('O peixe escapou… seja mais rápido!')}
  else if(F.st==='reel')fshReel(dt,now);
  if(F.st==='cast'||F.st==='wait'||F.st==='bite'){
    if(now-F.t0>450&&(PZ.moving||(PZ.path&&PZ.path.length)))fshEnd()
  }
}
function fshReelInit(){
  var F=FSH,f=F.fish,df=f.df||.3,bar=f.bar||0;
  F.bs=Math.max(.16,Math.min(.55,.26*(1+bar)*(1.12-.35*df)));F.pos=.3;F.vel=0;F.fp=.6;F.ft=.6;F.tn=0;F.p=.3;F.T=0;F.maxT=0;F.pull={m:'idle',t:performance.now()+1800+Math.random()*1600};
  F.t0r=performance.now();F.hold=0;
  var el=document.getElementById('fsh');el.hidden=false;document.body.classList.add('fishing');
  document.getElementById('fshfish').innerHTML=fishSvg(f.s,52,1);
  document.getElementById('fshname').textContent='Algo grande mordeu a isca!';
  fshDraw();
}
function fshReel(dt,now){
  var F=FSH,f=F.fish,df=f.df||.3,bt=f.bt||'c',ten=f.ten||0;
  F.vel+=(F.hold?2.7:-2.3)*dt;F.vel=Math.max(-1.6,Math.min(1.6,F.vel));F.pos+=F.vel*dt;
  var lo=F.bs/2,hi=1-F.bs/2;
  if(F.pos<lo){F.pos=lo;F.vel=F.vel<-.5?-F.vel*.3:0}else if(F.pos>hi){F.pos=hi;F.vel=0}
  /* peixe */
  if(now>=F.tn){
    var jump=(bt==='a'&&Math.random()<.35)?1:(.22+.5*df),span=bt==='n'?.55:1;
    F.ft=Math.max(.06,Math.min(.94,F.fp+(Math.random()*2-1)*jump*span));
    F.tn=now+(bt==='c'?900+Math.random()*1100:(bt==='n'?420+Math.random()*600:650+Math.random()*750))*(1-.4*df);
  }
  var k=1.5+3*df+(bt==='n'?1.4:0);F.fp+=(F.ft-F.fp)*(1-Math.exp(-dt*k));
  var ov=Math.abs(F.fp-F.pos)<F.bs/2+.02;F.ov=ov;
  F.p+=(ov?.27*(1.1-.4*df):-(.10+.14*df))*dt;F.p=Math.min(1,F.p);
  /* puxões do peixe e tensão da linha */
  var P=F.pull;
  if(P.m==='idle'&&now>=P.t){P.m='warn';P.t=now+650}
  else if(P.m==='warn'&&now>=P.t){P.m='pull';P.t=now+900+Math.random()*700}
  else if(P.m==='pull'&&now>=P.t){P.m='idle';P.t=now+(3000+Math.random()*2400)*(1-.35*df)*(bt==='a'?.72:1)}
  if(P.m==='pull'){F.T+=F.hold?(.75+.85*df)*(1-ten)*dt:-.25*dt}else F.T-=.35*dt;
  F.T=Math.max(0,F.T);F.maxT=Math.max(F.maxT,F.T);
  fshDraw();
  if(F.p>=1)fshFinish(true);
  else if(F.p<=0)fshFinish(false,'O peixe escapou!');
  else if(F.T>=1)fshFinish(false,'A linha arrebentou!');
}
function fshDraw(){
  var F=FSH,$=function(i){return document.getElementById(i)};
  $('fshbar').style.bottom=((F.pos-F.bs/2)*100)+'%';$('fshbar').style.height=(F.bs*100)+'%';
  $('fshfish').style.bottom=(F.fp*100-6)+'%';
  $('fshp').style.height=(Math.max(0,F.p)*100)+'%';
  $('fsht').style.height=(Math.min(1,F.T)*100)+'%';
  $('fsht').className=F.T>.7?'hot':(F.T>.4?'warm':'');
  $('fshbar').className=F.ov?'on':'';
  var w=$('fshwarn');w.className=F.pull.m==='warn'?'warn':(F.pull.m==='pull'?'pull':'');
  w.textContent=F.pull.m==='warn'?'⚠ O peixe vai puxar!':(F.pull.m==='pull'?'🛑 SOLTE!':(F.hold?'Segurando…':'Segure para subir a barra'));
}
function fshFinish(ok,msg){
  var F=FSH,perf=F.maxT<.6,f=F.fish;F.cd=performance.now()+3000;
  F.st='res';document.getElementById('fsh').hidden=true;document.body.classList.remove('fishing');fshPres();
  if(!ok){
    SV.call('fm_fish_land',{p_ok:false}).then(function(){});
    pzMsg(msg||'O peixe escapou!');try{sfx('err')}catch(e){}
    F.st='idle';F.fish=null;fshPres();return;
  }
  try{if(f&&f.s)fshCatchStart(f.s)}catch(e){}   /* tira o peixe da água pendurado na linha */
  SV.call('fm_fish_land',{p_ok:true,p_perf:perf}).then(function(j){
    F.st='idle';F.fish=null;fshPres();
    if(!j||!j.ok){pzMsg(FERR[j&&j.err]||'O peixe se soltou…');return}
    fshApply({d:j.d,prog:j.prog,lvl:j.lvl});
    fshPop(j.fish,j.xp,perf);
    try{sfx(j.lvUp?'level':'claim')}catch(e){}
    var sp=F.sp[j.fish.s]||{n:'Peixe'};
    pzLog('sys',null,'🎣 Você pescou: '+sp.n+' · '+fmtCm(j.fish.l)+' · '+fmtKg(j.fish.w)+' · +'+j.xp+' XP de pesca'+(perf?' (pescaria perfeita!)':'')+(j.newBest?' · novo recorde!':''));
    if(j.lvUp)setTimeout(function(){pzMsg('🎣 Nível de pesca '+j.lvl+'! Novas espécies e varas podem estar disponíveis.')},900);
    fshBtn();
  });
}
function fshPop(f,xp,perf){
  var el=PZ.me&&PZ.me.el;if(!el)return;var st=el.querySelector('.pzs'),d=document.createElement('div');d.className='fpop';
  d.innerHTML=fishSvg(f.s,70,1)+'<b>'+esc(fshName(f.s))+'</b><small>'+fmtCm(f.l)+' · '+fmtKg(f.w)+'</small><em>+'+xp+' XP'+(perf?' ⭐':'')+'</em>';
  st.insertBefore(d,st.firstChild);setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d)},4600);
}
function fshBubble(){}
/* entrada: segurar para subir a barra, tocar para fisgar */
(function(){
  function onDown(e){
    var F=FSH;if(!PZ.on||PZ.area!=='lagoa')return;
    if(F.st==='bite'||F.st==='reel'){
      var t=e.target;if(t&&t.closest&&t.closest('#modal,#pzc,#pzcb,#pzout,#lgbar'))return;
      if(F.st==='bite')fshHook();else F.hold=1;
      e.stopPropagation();e.preventDefault();
    }
  }
  function onUp(){FSH.hold=0}
  document.addEventListener('pointerdown',onDown,true);document.addEventListener('pointerup',onUp,true);document.addEventListener('pointercancel',onUp,true);
  document.addEventListener('keydown',function(e){
    if(!PZ.on||PZ.area!=='lagoa')return;var t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;
    if(e.code==='Space'||e.key===' '){
      if(FSH.st==='bite'){fshHook();e.preventDefault()}else if(FSH.st==='reel'){FSH.hold=1;e.preventDefault()}
    }
  },true);
  document.addEventListener('keyup',function(e){if(e.code==='Space'||e.key===' ')FSH.hold=0},true);
})();