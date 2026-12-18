/* ---------- perfil: aba Pesca ---------- */
function fshProfileHtml(){
  var F=FSH,d=F.d;
  if(!SV.on)return '<div class="mqc"><p>A pesca precisa da sua conta online.</p></div>';
  if(!d)return '<div class="frempty">Carregando…</div>';
  var li=fshLvInfo(),pc=li.l>=60?100:Math.min(100,li.cur/li.max*100),b=d.best,h='';
  h+='<div class="pf2 fpf"><div class="p2av"><div class="p2pl fpl">'+fishSvg((b&&b.s)||'tilapia',56,1)+'</div><em>Nível '+li.l+'</em></div><div class="p2in"><div class="p2n">Nível de pesca</div><div class="p2c"><span>'+esc(((F.rd||[]).filter(function(r){return r.id===d.rod})[0]||{n:'Sem vara'}).n)+'</span></div><div class="p2x"><div class="p2b"><i style="width:'+pc+'%"></i><span>'+(li.l>=60?'Nível máximo':NF(li.cur)+' / '+NF(li.max)+' XP')+'</span></div></div></div></div>';
  h+='<div class="stg">'+[['🐟','Peixes pescados',NF(d.n||0)],['⚖️','Peso total',fmtKg(+d.kg||0)],['📖','Espécies',Object.keys(d.cnt||{}).length+' de '+(F.spl.length||10)]].map(function(c){return '<div class="stc"><i>'+c[0]+'</i><span>'+c[1]+'</span><b>'+c[2]+'</b></div>'}).join('')+'</div>';
  h+='<div class="fpn"><div class="fpt"><div class="fph">Troféu: maior peixe</div>';
  if(b){var s=F.sp[b.s]||{n:'Peixe'};h+='<div class="ftro"><div class="ftf">'+fishSvg(b.s,120,1)+'</div><div><b>'+esc(s.n)+'</b><span>'+fmtCm(b.l)+' · '+fmtKg(b.w)+'</span><small>🪙 '+NF(b.v)+'</small></div></div>'}
  else h+='<div class="frempty">Pesque seu primeiro peixe para ganhar um troféu!</div>';
  h+='</div><div class="fpb"><div class="fph">Livro de peixes<small>'+Object.keys(d.cnt||{}).length+' de '+(F.spl.length||10)+' espécies</small></div><div class="fbk">';
  (F.spl||[]).forEach(function(s){
    var n=(d.cnt||{})[s.id]||0,r=(d.rec||{})[s.id];
    h+='<div class="fbc'+(n?'':' lk')+'">'+fishSvg(s.id,56)+'<b>'+(n?esc(s.n):'???')+'</b><small>'+(n?'×'+n+' · '+fmtKg(r.w):'Nível '+s.lv)+'</small></div>';
  });
  return h+'</div></div></div>';
}

var PZA_INIT=(PZ.A={});
function pzArea(area){
  PZ.area=area;var A=PZ.A[area];
  if(!A){
    PW=area==='lagoa'?LW:58;PH=area==='lagoa'?LH:44;PZ.g=null;PZ.solid=null;PZ.benches=[];PZ.lamps=[];PZ.an=[];
    if(area==='lagoa')lgBuild();else pzBuild();
    PZ.A[area]={g:PZ.g,solid:PZ.solid,benches:PZ.benches,W:PW,H:PH,lamps:PZ.lamps,an:PZ.an};
  }else{PZ.g=A.g;PZ.solid=A.solid;PZ.benches=A.benches;PW=A.W;PH=A.H;PZ.lamps=A.lamps;PZ.an=A.an}
}
function pzEnter(area){
  if(PZ.on)return;
  area=area==='lagoa'?'lagoa':'praca';
  try{fmStop()}catch(e){}
  if(!S.g){pzMsg('Escolha seu personagem primeiro.');return}
  try{hideQM();closeMenu();if(mode)setMode(null);setSeed(null);document.getElementById('shop').hidden=true;var md=document.getElementById('modal');if(md)md.hidden=true}catch(e){}
  if(SIT){try{standUp()}catch(e){SIT=null}}
  HA=false;PA=false;target=null;pending=null;ppath=null;ppathFor=null;
  PZ.fx=S.px;PZ.fy=S.py;
  PZ.old={W:W,H:H,cx:camF.x,cz:camF.z,Z:Z,Zt:Zt,ta:tgtAng,ph:panHold,sp:sun.position.clone(),st:sun.target.position.clone(),sc:[sc.left,sc.right,sc.top,sc.bottom]};
  pzArea(area);W=PW;H=PH;PZ.g.visible=true;
  sun.position.set(PW/2+6,14,PH/2+3);sun.target.position.set(PW/2,0,PH/2);sc.left=-21;sc.right=21;sc.top=21;sc.bottom=-21;sc.updateProjectionMatrix();
  if(area==='lagoa'){S.px=22.5+Math.random();S.py=PH-4.4;LGX.arm=false}else{S.px=29+(Math.random()-.5)*2;S.py=PH-4.4}PGY=0;VX.lx=null;PZ.path=null;PZ.wsit=null;PZ.sent={};
  camF.x=S.px;camF.z=S.py;panHold=false;RECENTER=true;Zt=.55;
  PZ.on=true;document.body.classList.add('inplaza');document.body.classList.toggle('inlagoa',area==='lagoa');FSH.st='idle';FSH.pend=null;
  PZ.me={el:pzNewEl(true),bub:null,bubUntil:0,h2:0};PZ.me.el.firstChild.textContent=pzClean(S.fn||'Você',14)||'Você';
  pzNpcInit();pzHideFarm();pzClima(true);PZ.mode='conn';pzCount();pzChatApply();pzChatRender();pzLog('sys',null,area==='lagoa'?'Você chegou à lagoa. Fale com o Mestre Zeca e toque na água para pescar.':'Você entrou na praça. Digite /ajuda para ver os gestos.');
  MPT.room=area==='lagoa'?'lagoa':'praca';
  mpPres(pzIdent());
  mpOpen(function(m){
    PZ.mode=m;if(!PZ.on)return;if(m!=='ws')PZ.nReady=1;
    PZ.sub=function(){PZ.dirty=true;pzCount()};MPT.subs.push(PZ.sub);
    if(m!=='ws')mpPres(pzIdent());PZ.sent={};PZ.tSend=0;pzCount();PZ.dirty=true;
    if(m==='none')pzMsg('Sem conexão com a praça: só você aparece aqui. Abra o jogo logado pelo link do Claude para encontrar amigos.');
  });
}
function pzLeave(){
  if(!PZ.on)return;
  try{if(PZ.area==='lagoa'&&FSH.rod){FSH.st='idle';FSH.pend=null;FSH.rod.visible=FSH.line.visible=FSH.bob.visible=false;document.getElementById('fsh').hidden=true;document.body.classList.remove('fishing')}}catch(e){}
  SIT=null;PZ.on=false;document.body.classList.remove('inplaza');document.body.classList.remove('inlagoa');try{var fbe=document.getElementById('fbait');if(fbe)fbe.hidden=true;FBOPEN=false}catch(e){}try{pzNpcFree()}catch(e){}pzClima(false);try{document.getElementById('pzin').blur()}catch(e){}
  mpPres({pz:0});mpClose();
  var i=MPT.subs.indexOf(PZ.sub);if(i>-1)MPT.subs.splice(i,1);PZ.sub=null;
  Object.keys(PZ.av).forEach(pzRemoveAv);
  if(PZ.me&&PZ.me.el.parentNode)PZ.me.el.parentNode.removeChild(PZ.me.el);PZ.me=null;
  PZ.g.visible=false;PZ.hid.forEach(function(o){o.visible=true});PZ.hid=[];
  var o=PZ.old;W=o.W;H=o.H;S.px=PZ.fx;S.py=PZ.fy;VX.lx=null;
  camF.x=o.cx;camF.z=o.cz;Z=o.Z;Zt=o.Zt;tgtAng=o.ta;panHold=o.ph;
  sun.position.copy(o.sp);sun.target.position.copy(o.st);sc.left=o.sc[0];sc.right=o.sc[1];sc.top=o.sc[2];sc.bottom=o.sc[3];sc.updateProjectionMatrix();
  player.position.set(S.px,0,S.py);
  try{hud()}catch(e){}
  try{fmSync()}catch(e){}
}
function plazaFrame(ts){
  var dt=Math.min(.05,(ts-last)/1000||0);last=ts;FDT=dt;
  pzLocal(ts,dt);
  if(PZ.dirty){PZ.dirty=false;pzSyncPeers()}
  Object.keys(PZ.av).forEach(function(id){var a=PZ.av[id];a.t+=dt;pzAvFrame(a,ts,dt)});
  Object.keys(PZ.npc).forEach(function(id){var a=PZ.npc[id];if(a.hid&&!pzNpcShow(a,dt))return;a.t+=dt;try{pzNpcAi(a,id,dt)}catch(e){}pzAvFrame(a,ts,dt)});try{pzNpcSync(dt)}catch(e){}
  if(PZ.area==='lagoa'){try{fshStep(ts,dt);fshFrame(ts,dt)}catch(e){reportErr(e)}}
  try{windStep(ts,dt)}catch(e){}
  try{pzFx(ts)}catch(e){}
  camStep(dt,PZ.moving);
  pzLabels(ts);
  if((++PZ.fr)%45===0)pzHideFarm();
  pzSend(ts);
  renderer.render(scene,cam);
}
var PZLOG=[],PZCH={w:320,h:230,min:false,un:0},PZCMD={'/oi':'👋','/feliz':'😀','/amor':'❤️','/joia':'👍','/rir':'😂','/festa':'🎉','/uau':'😮','/flor':'🌻'};
(function(){
  try{var c0=JSON.parse(localStorage.getItem('kht-pzchat')||'null');if(c0&&typeof c0==='object'){if(+c0.w>0)PZCH.w=+c0.w;if(+c0.h>0)PZCH.h=+c0.h;PZCH.min=!!c0.min}else if(innerWidth<600){PZCH.w=Math.min(300,Math.round(innerWidth*.72));PZCH.h=150}}catch(e){}
})();
function pzChatSave(){try{localStorage.setItem('kht-pzchat',JSON.stringify({w:PZCH.w,h:PZCH.h,min:PZCH.min}))}catch(e){}}
function pzChatBadge(){var n=document.getElementById('pzcn');if(!n)return;n.hidden=!(PZCH.min&&PZCH.un>0);n.textContent=PZCH.un>99?'99+':PZCH.un}
function pzChatApply(){
  var c=document.getElementById('pzc');if(!c)return;
  var _t=document.querySelector('#pzch span');if(_t)_t.textContent=(!PZ.on&&FM.chat)?'💬 Chat da fazenda':'💬 Chat da praça';
  PZCH.w=Math.max(200,Math.min(PZCH.w,innerWidth-20,640));PZCH.h=Math.max(110,Math.min(PZCH.h,innerHeight-130,560));
  c.style.width=PZCH.w+'px';c.style.height=PZCH.h+'px';c.classList.toggle('min',PZCH.min);
  document.getElementById('pzcb').classList.toggle('show',PZCH.min);
  if(!PZCH.min)PZCH.un=0;pzChatBadge();
}
function pzRow(r){
  var d=document.createElement('div');d.className='pzr '+r.k;
  if(r.k==='sys'){d.textContent=r.t;return d}
  var b=document.createElement('b'),h=0,i;for(i=0;i<r.n.length;i++)h=(h*31+r.n.charCodeAt(i))%360;
  b.style.setProperty('--h',h);b.textContent=r.n+': ';d.appendChild(b);d.appendChild(document.createTextNode(r.t));return d;
}
function pzChatRender(){var box=document.getElementById('pzlog');if(!box)return;box.textContent='';PZLOG.forEach(function(r){box.appendChild(pzRow(r))});box.scrollTop=box.scrollHeight}
function pzLog(k,n,t){
  var r={k:k,n:n,t:t};PZLOG.push(r);if(PZLOG.length>150)PZLOG.shift();
  var box=document.getElementById('pzlog');if(!box)return;
  var near=box.scrollHeight-box.scrollTop-box.clientHeight<48||k==='me';
  box.appendChild(pzRow(r));while(box.children.length>150)box.removeChild(box.firstChild);
  if(near)box.scrollTop=box.scrollHeight;
  if(PZCH.min&&k==='msg'){PZCH.un++;pzChatBadge()}
}
(function(){
  document.getElementById('plzbtn').onclick=function(e){e.stopPropagation();pzEnter('praca')};
  document.getElementById('lgbtn').onclick=function(e){e.stopPropagation();if(!SV.on){say('A pesca precisa da sua conta online.');return}if(level().l<10){say('A pesca é liberada no nível 10.');return}pzEnter('lagoa')};
  document.getElementById('lgbar').onclick=function(e){e.stopPropagation();fshBucket()};
  document.getElementById('pzout').onclick=function(e){e.stopPropagation();pzLeave()};
  var c=document.getElementById('pzc'),inp=document.getElementById('pzin'),f=document.getElementById('pzf');
  document.getElementById('pzcmin').onclick=function(){PZCH.min=true;try{inp.blur()}catch(e){}pzChatApply();pzChatSave()};
  document.getElementById('pzcb').onclick=function(){PZCH.min=false;pzChatApply();pzChatSave();var b=document.getElementById('pzlog');b.scrollTop=b.scrollHeight};
  f.onsubmit=function(e){
    e.preventDefault();var v=inp.value.trim();if(!v)return;
    if(v.charAt(0)==='/'){
      var cmd=v.split(/\s+/)[0].toLowerCase();inp.value='';
      if(cmd==='/ajuda'||cmd==='/?')pzLog('sys',null,'Gestos: '+Object.keys(PZCMD).map(function(k){return k+' '+PZCMD[k]}).join('  '));
      else if(PZCMD[cmd]){pzEmote(PZCMD[cmd])}
      else pzLog('sys',null,'Comando desconhecido. Digite /ajuda.');
      return;
    }
    if(pzSay(v))inp.value='';
  };
  /* redimensionar: arrasta o canto de cima à direita */
  var g=document.getElementById('pzgrip'),st=null;
  g.onpointerdown=function(e){e.preventDefault();e.stopPropagation();try{g.setPointerCapture(e.pointerId)}catch(_){}st={x:e.clientX,y:e.clientY,w:PZCH.w,h:PZCH.h}};
  g.onpointermove=function(e){if(!st)return;PZCH.w=st.w+(e.clientX-st.x);PZCH.h=st.h-(e.clientY-st.y);pzChatApply()};
  g.onpointerup=g.onpointercancel=function(){if(st){st=null;pzChatSave()}};
  addEventListener('resize',function(){if(PZ.on||FM.chat)pzChatApply()});
  /* Enter abre o chat e foca a caixa; Esc sai dela */
  addEventListener('keydown',function(e){
    if(!PZ.on&&!FM.chat)return;var t=e.target&&e.target.tagName;
    if(e.key==='Enter'&&t!=='INPUT'&&t!=='BUTTON'){e.preventDefault();if(PZCH.min){PZCH.min=false;pzChatApply();pzChatSave()}inp.focus()}
    else if(e.key==='Escape'&&t==='INPUT'){e.target.blur()}
  },true);
})();
function frameBody(ts){
  var dt=Math.min(.05,(ts-last)/1000||0);last=ts;FDT=dt;S.st.time+=dt;
  var sx=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),sy=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0);
  var sp=3.2*dt,vx=0,vz=0,fx=0,fz=0,moving=false;
  if(SIT&&(sx||sy||target||pending||S.deco.indexOf(SIT.d)<0))standUp();
  if(sx||sy){HA=false;PA=false;target=null;pending=null;ppath=null;ppathFor=null;vx=sx+sy;vz=sy-sx;var m=Math.hypot(vx,vz);vx/=m;vz/=m;var dA=camAng-Math.PI/4,c0=Math.cos(dA),s0=Math.sin(dA),rx=vx*c0-vz*s0,rz=vx*s0+vz*c0;vx=rx;vz=rz;fx=vx;fz=vz;moving=true}
  else if(target){
    if(ppathFor!==target){ppathFor=target;ppath=null;planPlayer()}
    var wp=(ppath&&ppath.length)?ppath[0]:target;
    var dx=wp.x-S.px,dz=wp.y-S.py,d=Math.hypot(dx,dz);
    if(d<=sp||d<1e-6){
      if(ppath&&ppath.length){S.px=wp.x;S.py=wp.y;ppath.shift()}
      else{S.px=target.x;S.py=target.y;target=null;ppath=null;ppathFor=null;if(pending){var p=pending;pending=null;interact(p)}}
    }else{vx=dx/d;vz=dz/d;fx=vx;fz=vz;moving=true;if(ppath&&ppath.length>1){var ld=lookDir();if(ld){fx=ld[0];fz=ld[1]}}}
  }
  var EJm=false;
  if(!SIT&&hitAt(S.px,S.py)){var ej=ejTarget();if(ej){EJm=true;var ex=ej.x-S.px,ey=ej.y-S.py,ed=Math.hypot(ex,ey),es=7*dt;if(ed<=es||ed<1e-6){S.px=ej.x;S.py=ej.y;EJ=null}else{S.px+=ex/ed*es;S.py+=ey/ed*es;player.rotation.y=Math.atan2(ex,ey)}ppath=null;ppathFor=null;moving=false;vx=0;vz=0}}else EJ=null;
  if(SIT){var sq=sitPos(),su2=vxSm((performance.now()-SIT.t0)/380);S.px=SIT.fx+(sq.x-SIT.fx)*su2;S.py=SIT.fy+(sq.y-SIT.fy)*su2;moving=false;vx=0;vz=0}
  if(moving){var ox=S.px,oy=S.py,nx=S.px+vx*sp,ny=S.py+vz*sp,ins=hitAt(S.px,S.py);
    if(ins||!hitAt(nx,S.py))S.px=nx;
    if(ins||!hitAt(S.px,ny))S.py=ny;
    player.rotation.y=Math.atan2(vx,vz);
    if(target&&Math.hypot(S.px-ox,S.py-oy)<sp*.3){stuckT+=dt;if(stuckT>.5){stuckT=0;var pd=pending;target=null;pending=null;ppath=null;ppathFor=null;if(HA&&pd)HSkip[pd.dc?'d'+pd.dc.x+','+pd.dc.y:(pd.a?'a'+pd.a.x+','+pd.a.y:pd.x+','+pd.y)]=1;if(PA&&pd)PSkip[pd.x+','+pd.y]=1;if(pd&&dist(pd.a||pd)<2.2)interact(pd)}}else stuckT=0}
  if(HA&&!moving&&!target&&!pending&&ts>HAt){HAt=ts+240;nextHarvest()}
  if(PA&&!moving&&!target&&!pending&&ts>HAt){HAt=ts+240;nextPlant()}
  if(!isFinite(S.px)||!isFinite(S.py)){S.px=5;S.py=5;target=null;pending=null;ppath=null}
  S.px=Math.min(W-.4,Math.max(.4,S.px));S.py=Math.min(H-.3,Math.max(.4,S.py));
  {var gyT=0;try{gyT=TVX.ground(S.tiles||{},S.px,S.py)}catch(e){}PGY+=(gyT-PGY)*(1-Math.exp(-dt*14));if(Math.abs(gyT-PGY)<.0004)PGY=gyT}player.position.set(S.px,PGY,S.py);if(moving)setDir(fx,fz);if(S.tut===0&&Math.hypot(S.px-TX0,S.py-TY0)>1.5)tutAdv(0);if(vxOn()){try{vxFrame(ts,dt,moving,fx,fz)}catch(e){VX.fail=true;vxOff();reportErr(e)}}else{vxOff()}
  [function(){syncPlots(ts)},function(){syncAnimals(ts)},function(){ambient(ts,dt)},function(){lifeStep(ts,dt)},function(){windStep(ts,dt)},function(){wsStep(ts,dt)},function(){visStep(ts,dt)},function(){if(FM.on)fmFrame(ts,dt)},function(){camStep(dt,moving)},function(){tfSpin(ts)}].forEach(function(f){try{f()}catch(e){reportErr(e)}});
  renderer.render(scene,cam);try{expArStep()}catch(e){}
}
function frame(ts){try{if(PZ.on)plazaFrame(ts);else frameBody(ts)}catch(e){reportErr(e)}requestAnimationFrame(frame)}
