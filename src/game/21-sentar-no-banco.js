/* ===== sentar no banco ===== */
var SIT=null,SITH=44*Math.PI/180;
function sitYaw(){return -(SIT.d.r||0)*Math.PI/2}
function sitPos(){var y=sitYaw();return {x:SIT.d.x+.5+Math.sin(y)*.03,y:SIT.d.y+.5+Math.cos(y)*.03}}
function sitOnBench(d){
  if(SIT&&SIT.d===d)return;
  if(benchVisitor(d)){say('Este banco está ocupado.');return}
  if(SIT)standUp();
  HA=false;PA=false;pending={x:d.x,y:d.y,sit:d,r:1.5};target={x:d.x+.5,y:d.y+.5};ppathFor=null;ppath=null;
}
function startSit(d){
  if(benchVisitor(d)){say('Este banco está ocupado.');return}
  target=null;pending=null;ppath=null;ppathFor=null;PACT=null;
  SIT={d:d,t0:performance.now(),fx:S.px,fy:S.py};
}
function standUp(){
  if(!SIT)return;
  var y=sitYaw(),fx=SIT.d.x+.5+Math.sin(y)*.95,fy=SIT.d.y+.5+Math.cos(y)*.95;
  SIT=null;if(!hitAt(fx,fy)){S.px=fx;S.py=fy}
}
/* pose sentada: coxas para frente, canelas na vertical, mãos no colo, pernas balançando devagar */
function vxSitPose(t){
  var h=SITH,sw=.1*Math.sin(t*2.1),a=.3,e=76*VXDEG;
  return [h+sw,h+sw*1.4,0, h-sw,h-sw*1.4,0, a,e, a,e, 2*VXDEG,0,-4*VXDEG+.02*Math.sin(t*.9),.01*Math.sin(t*1.7)];
}
/* pose = vetor [hR,kR,faR, hL,kL,faL, aR,eR, aL,eL, inclinação, torção, cabeça, cabelo] */
function vxWalkPose(ph){
  var gt=vxGait(ph,VXS0),aR=-.95*gt.R.h,aL=-.95*gt.L.h,ln=7*VXDEG;
  return [gt.R.h,gt.R.k,gt.R.fa,gt.L.h,gt.L.k,gt.L.fa,aR,32*VXDEG+.5*Math.max(0,aR),aL,32*VXDEG+.5*Math.max(0,aL),
    ln,7*VXDEG*(gt.R.h-gt.L.h)/(68*VXDEG),ln*.8,.05*Math.sin(4*Math.PI*ph+.6)];
}
function vxIdlePose(t){var b=.02*Math.sin(t*2*Math.PI/2.4),a=.03+b;return [0,0,0,0,0,0,a,6*VXDEG,a,6*VXDEG,0,0,0,.005*Math.sin(t*2)]}
/* agachar (colher/plantar): c = 0..1, p = movimento do braço */
function vxCrouchPose(c,p,plant){
  var k=(plant?70:56)*VXDEG*c,l=vxLeg(0,k,0),ln=(plant?26:19)*VXDEG*c,arm=(plant?62:50)*VXDEG*c,sw=p*22*VXDEG*c;
  return [l.h,l.k,0,l.h,l.k,0,arm+sw,(22+26*c)*VXDEG,arm-(plant?sw:-sw*.5),(22+26*c)*VXDEG,ln,0,ln*.55,0];
}
function vxLerp(a,b,w){var o=[];for(var i=0;i<a.length;i++)o.push(a[i]+(b[i]-a[i])*w);return o}
/* aplica a pose nos grupos; devolve a altura do corpo (pé mais baixo no chão) */
function vxApply(R,p){
  var G=R.G;
  G.upper.rotation.set(p[10],-p[11],0);G.head.rotation.x=-p[12];if(G.hairlong)G.hairlong.rotation.x=-(p[12]*.6+p[13]);
  G.uarmR.rotation.x=-p[6];G.farmR.rotation.x=-p[7];G.uarmL.rotation.x=-p[8];G.farmL.rotation.x=-p[9];
  var lo=1e9;
  [['R',0],['L',3]].forEach(function(s){
    var h=p[s[1]],k=p[s[1]+1],fa=p[s[1]+2];
    G['thigh'+s[0]].rotation.x=-h;G['shin'+s[0]].rotation.x=k;G['foot'+s[0]].rotation.x=(h-k)-fa;
    var ay=39-17*Math.cos(h)-17*Math.cos(h-k),cf=Math.cos(fa),sf=Math.sin(fa);
    [-5,8].forEach(function(dz){[-5,0].forEach(function(dy){lo=Math.min(lo,ay+dy*cf+dz*sf)})});
  });
  return -lo;
}

var pdir='down',actT=-1e9,PGY=0;
while(player.children.length)player.remove(player.children[0]);
/* ---- Personagem 3D: giro suave, marcha pela distância andada, agachar ao colher/plantar. Se algo falhar, volta ao desenho 2D ---- */
var VX={R:null,key:'',yaw:null,yt:0,ph:0,wk:0,lx:null,ly:null,t:0,face:null,fail:false},VXMAT=new THREE.MeshLambertMaterial({vertexColors:true});
function vxHR(h){h=h||pHR();var c=hcolor(h.c);return {s:h.s,m:h.m||null,fc:h.fc||null,c:[Math.round((c>>16&255)*.85),Math.round((c>>8&255)*.85),Math.round((c&255)*.85)]}}
function vxKey(){var e=S.eq||{},h=pHR();return S.g+'|'+h.s+'|'+h.c+'|'+(h.m||'')+'|'+JSON.stringify(h.fc)+'|'+Object.keys(e).sort().map(function(k){return e[k]?k+':'+e[k]:''}).join(',')}
function vxEnsure(){
  var key=vxKey();
  if(VX.R&&VX.key===key)return;
  if(VX.R){scene.remove(VX.R.root);VX.R.root.traverse(function(o){if(o.isMesh)o.geometry.dispose()})}
  VX.R=vxRig(S.g,vxHR(),S.eq||{},VXMAT);VX.key=key;scene.add(VX.R.root);
  if(VX.yaw===null){VX.yaw=VX.yt=Math.atan2(Math.cos(camAng),Math.sin(camAng))}
}
function vxOn(){
  if(VX.fail||!S.g)return false;
  try{vxEnsure()}catch(e){VX.fail=true;if(VX.R)VX.R.root.visible=false;reportErr(e);return false}
  return true;
}
function vxOff(){if(VX.R)VX.R.root.visible=false;VX.lx=null}
function vxFrame(ts,dt,moving,fx,fz){
  var R=VX.R,dx=VX.lx===null?0:S.px-VX.lx,dz=VX.ly===null?0:S.py-VX.ly,dist=Math.hypot(dx,dz),au=-1,pl=false,pid=null,ptr='c';
  VX.lx=S.px;VX.ly=S.py;
  if(dist>.6){dist=0}
  var walk=dt>0&&dist/dt>.4;VX.t+=dt;
  if(PACT){if(moving)PACT=null;else{au=(ts-PACT.t0)/800;pl=PACT.k==='plant';pid=PACT.id;ptr=PACT.tr;if(au>=1){PACT=null;au=-1}}}
  if(moving){VX.yt=Math.atan2(fx,fz);VX.face=null}else if(walk)VX.yt=Math.atan2(dx,dz);else if(au>=0&&VX.face!==null)VX.yt=VX.face;
  var dy=VX.yt-VX.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));VX.yaw+=dy*(1-Math.exp(-dt*14));
  if(walk)VX.ph=(VX.ph+dist/VXU/(4*VXS0))%1;
  VX.wk+=((walk?1:0)-VX.wk)*(1-Math.exp(-dt*16));
  var p=vxLerp(vxIdlePose(VX.t),vxWalkPose(VX.ph),VX.wk);
  if(SIT){var sw0=vxSm((ts-SIT.t0)/380);p=vxLerp(p,vxSitPose(VX.t),sw0);VX.yt=sitYaw();VX.face=null}
  if(au>=0){var c=vxSm(au/.18)*(1-vxSm((au-.82)/.18));p=vxLerp(p,vxCrouchPose(c,Math.sin(au*Math.PI*2*(pl?2:3)),pl),c)}
  var u=(ts-actT)/380,hop=(au<0&&u>=0&&u<1)?Math.sin(u*Math.PI)*4:0,off=vxApply(R,p);
  R.root.position.set(S.px,(off+hop)*VXU+PGY,S.py);R.root.rotation.y=VX.yaw;R.root.visible=true;
  vxHold(R,au>=0&&!pl?pid:null,au,ptr,ts);
  if(typeof fshPoseLocal==='function'){try{fshPoseLocal(R,ts)}catch(e){reportErr(e)}}   /* pescando: segura a vara */
}
/* item colhido na mão: o emoji da planta vira um bloquinho em voxel (cada pixel um cubo) que aparece na frente do peito */
var VXIT={};
function vxItem(id){
  if(VXIT[id])return VXIT[id];
  var cv=emImg(id);if(!cv)return null;
  var d=cv.getContext('2d').getImageData(0,0,30,30).data,P=new VxP(77),n=15;
  for(var j=0;j<n;j++)for(var i=0;i<n;i++){
    var r=0,g=0,b=0,a=0;
    for(var q=0;q<4;q++){var k=((j*2+(q>>1))*30+i*2+(q&1))*4,al=d[k+3];a+=al;r+=d[k]*al;g+=d[k+1]*al;b+=d[k+2]*al}
    if(a<4*110)continue;
    var c=[Math.round(r/a),Math.round(g/a),Math.round(b/a)];
    for(var z=-1;z<2;z++)P.add(7-i,n-1-j,z,c);
  }
  return VXIT[id]=P.geo();
}
function vxHold(R,id,au,tr,ts){
  var H=VX.hold;
  if(!id){if(H)H.g.visible=false;return}
  var st=tr==='t'?.1667:.375;
  if(au<st){if(H)H.g.visible=false;return}
  if(!H||H.id!==id||H.root!==R.root){
    if(H&&H.g.parent)H.g.parent.remove(H.g);
    var ge=vxItem(id);if(!ge){VX.hold=null;return}
    var m=new THREE.Mesh(ge,VXMAT),g=new THREE.Group();m.position.set(.5,-7,0);g.add(m);R.G.upper.add(g);
    H=VX.hold={id:id,root:R.root,g:g};
  }
  var e=Math.min(1,(au-st)/.09),s=e*(1+.3*Math.sin(e*Math.PI))*(au>.86?Math.max(0,(1-au)/.14):1);
  H.g.position.set(0,13+Math.sin(ts/90)*.6,15);H.g.scale.setScalar(Math.max(.001,s));H.g.visible=s>.02;
}
/* prévias do personagem (perfil, loja, escolha, cabelo): o mesmo modelo 3D, fotografado numa tela fora do jogo */
var VXB=null,VXBC={},VXK={full:[256,416,.98,.82],head:[256,176,.4,1.42],hair:[320,300,.42,1.38],face:[176,176,.46,1.36],fc:[176,176,.27,1.38],back:[256,256,.52,1.0],torso:[256,256,.34,.98],legs:[256,256,.4,.46],feet:[256,176,.22,.17],hands:[256,176,.24,.76]};
function vx3(){return !VX.fail}
function vxBooth(){
  if(VXB)return VXB;
  var cv=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true}),sc=new THREE.Scene(),sn=new THREE.DirectionalLight(0xfff2d0,.7);
  r.setClearColor(0x000000,0);sc.add(new THREE.AmbientLight(0xffffff,.75));sn.position.set(6,14,3);sc.add(sn);
  return VXB={cv:cv,r:r,sc:sc,cam:new THREE.OrthographicCamera(-1,1,1,-1,-50,50),R:null,key:''};
}
function vxShotDraw(g,eq,hr,kind,yaw,ph){
  var B=vxBooth(),h=vxHR(hr||{s:HAIRDEF[g].s,c:HAIRDEF[g].c,m:null}),key=g+'|'+JSON.stringify(h)+'|'+JSON.stringify(eq);
  if(B.key!==key){if(B.R){B.sc.remove(B.R.root);B.R.root.traverse(function(o){if(o.isMesh)o.geometry.dispose()})}B.R=vxRig(g,h,eq,VXMAT);B.sc.add(B.R.root);B.key=key}
  var K=VXK[kind],R=B.R,hh=K[2],hw=hh*K[0]/K[1],c=B.cam;
  B.r.setSize(K[0],K[1],false);
  c.left=-hw;c.right=hw;c.top=hh;c.bottom=-hh;c.updateProjectionMatrix();c.position.set(12,K[3]+11,12);c.lookAt(0,K[3],0);
  R.root.rotation.y=yaw*Math.PI/180;
  var off=vxApply(R,ph>=0?vxWalkPose(ph):vxIdlePose(0));R.root.position.set(0,off*VXU,0);
  B.r.render(B.sc,c);return B;
}
function vxShot(g,eq,hr,kind,yaw){
  var k=g+'|'+JSON.stringify(hr||0)+'|'+JSON.stringify(eq)+'|'+kind+'|'+yaw;
  if(VXBC[k])return VXBC[k];
  return VXBC[k]=vxShotDraw(g,eq,hr,kind,yaw,-1).cv.toDataURL();
}
function vxShotTo(ctx,g,eq,hr,yaw,ph){var B=vxShotDraw(g,eq,hr,'full',yaw,ph);ctx.drawImage(B.cv,0,0,ctx.canvas.width,ctx.canvas.height)}
/* imagens do modelo 3D em fila (uma por vez, sem travar a tela). A cada troca de visual o cache usa outra chave */
var VCQ=[],VCT=0,VXQC={},VXQN=0,VXBLANK='@@IMG:img-23.gif@@';
function vxQH(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return 'q'+h+'_'+s.length}
function vxQImg(key,f,st){
  var k=vxQH(key),u=VXQC[k];
  if(u)return '<img src="'+u+'" alt="" style="'+(st||'')+'">';
  VCQ.push({k:k,f:f});vxQPump();
  return '<img data-vq="'+k+'" src="'+VXBLANK+'" alt="" style="'+(st||'')+'">';
}
function vxQPump(){
  if(VCT)return;
  VCT=setTimeout(function step(){
    VCT=0;var n=0,lim=BOOTING?6:2;
    while(VCQ.length&&n<lim){
      var j=VCQ.shift();if(VXQC[j.k])continue;
      try{if(++VXQN>1500){VXQC={};VXQN=0}VXQC[j.k]=j.f()}catch(e){VXQC[j.k]='';VXB=null}
      if(VXQC[j.k])[].forEach.call(document.querySelectorAll('img[data-vq="'+j.k+'"]'),function(im){im.src=VXQC[j.k]});
      n++;
    }
    if(VCQ.length)VCT=setTimeout(step,10);
  },0);
}
function vxIconKind(it){var s=it.slot;return s==='costas'?'back':s==='chapeu'?'head':(s==='oculos'?'fc':(s==='calca'?'legs':(s==='calcado'?'feet':(s==='luvas'?'hands':'torso'))))}
/* ícone de uma peça: o boneco do jogador vestindo a peça, recortado na parte do corpo dela */
function vxItemIcon(it,g,st){
  var e={};Object.keys(S.eq||{}).forEach(function(k){if((k==='chapeu'||k==='oculos')&&k!==it.slot)return;e[k]=S.eq[k]});e[it.slot]=it.id;
  var h=pHR(),kd=vxIconKind(it),key='i|'+g+'|'+h.s+'|'+h.c+'|'+(h.m||'')+'|'+JSON.stringify(h.fc)+'|'+JSON.stringify(e)+'|'+kd+(it.slot==='costas'?'|b':'');
  return vxQImg(key,function(){return vxShot(g,e,h,kd,it.slot==='costas'?225:45)},st||'height:84px;width:auto;max-width:100%');
}
function snapX(g,eq,sc,crop,hr){
  try{return vxShot(g,eq,hr,crop===44?'head':(crop===56?'hair':'full'),45)}catch(e){VXB=null}
  return '';
}
function snapSt(){return 'image-rendering:auto'}
/* direção do sprite: nas diagonais prefere a posição de lado. Só vira para frente/costas quando o movimento
   é bem mais vertical que horizontal na tela (PDHI) e só volta para o lado quando fica bem mais horizontal (PDLO).
   A folga entre os dois evita a troca de lado/frente a cada passo */
var PDHI=1.8,PDLO=1.35;
function setDir(vx,vz){var dA=-(camAng-Math.PI/4),c=Math.cos(dA),s=Math.sin(dA),wx=vx*c-vz*s,wz=vx*s+vz*c;vx=wx;vz=wz;var a=vx-vz,b=vx+vz,aa=Math.abs(a),ab=Math.abs(b);if(aa+ab<1e-6)return;
  var vert=(pdir==='up'||pdir==='down')?ab>aa*PDLO:ab>aa*PDHI;
  pdir=vert?(b>0?'down':'up'):(a>0?'right':'left')}
/* olha adiante no caminho (cerca de 3,5 quadrados) para o personagem não trocar de posição a cada curva do caminho em degraus */
var LKA=3.5;
function lookDir(){
  var rem=LKA,x0=S.px,y0=S.py;
  for(var i=0;i<ppath.length&&rem>0;i++){var w=ppath[i],dx=w.x-x0,dy=w.y-y0,d=Math.hypot(dx,dy);if(d>=rem){x0+=dx/d*rem;y0+=dy/d*rem;rem=0;break}x0=w.x;y0=w.y;rem-=d}
  var lx=x0-S.px,ly=y0-S.py;return Math.hypot(lx,ly)>.25?[lx,ly]:null
}
var PACT=null,EMC={};
/* colheita: sequencia de quadros da folha (colunas 9-16) e a partir de qual passo a planta aparece na mao */
function pAct(k,id,px,py,tr){PACT={k:k,id:id,tr:tr?'t':'c',t0:performance.now()};if(px!==undefined){setDir(px+.5-S.px,py+.5-S.py);VX.face=Math.atan2(px+.5-S.px,py+.5-S.py)}}
function emCv(key,ch){
  if(!EMC[key]){var cv=document.createElement('canvas');cv.width=cv.height=30;var x=cv.getContext('2d');x.font='24px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,15,16);EMC[key]=cv}
  return EMC[key];
}
function emImg(id){var c=crop(id);return c?emCv(id,c.e):null}
function applyChar(){
  try{if(typeof frMeSoon==='function')frMeSoon()}catch(e){}
  var sv=document.querySelector('.avatar svg');
  if(sv){var im=document.createElement('img');im.id='avimg';im.alt='';sv.replaceWith(im)}
  if(!S.g||!S.eq)return;
  try{document.getElementById('avimg').src=snapX(S.g,S.eq,1,44,pHR())}catch(e){}
}
function chooseChar(){
  whenReady(function(){
    var h=ic2({ic:'<span>🧑‍🌾</span>',name:'Escolha seu personagem',tags:['Escolha definitiva']})+'<div style="display:flex;gap:10px;justify-content:center;margin-top:8px">'+['f','m'].map(function(c){return '<button class="pickc" data-c="'+c+'"><img src="'+snapX(c,STARTER,2)+'" alt="" style="'+snapSt()+'"><span>'+(c==='f'?'Mulher':'Homem')+'</span></button>'}).join('')+'</div>';
    showModal('',h,[]);
    var m=document.getElementById('modal');m.onclick=null;document.getElementById('mx').hidden=true;
    document.querySelectorAll('#mb .pickc').forEach(function(b){b.onclick=function(){S.g=b.getAttribute('data-c');S.own=['calca_jeans','camiseta_azul'];S.eq={calca:'calca_jeans',camisa:'camiseta_azul'};save();applyChar();m.hidden=true;askNames()}});
  });
}
function askNames(){
  var h=ic2({ic:'<img class="bvi" src="'+BVIMG+'" alt="">',name:'Bem-vindo(a)!',tags:['Crie a sua fazenda']})+'<div class="nmc"><label class="nl" for="in1">Nome do fazendeiro</label><input class="nm" id="in1" maxlength="16" autocomplete="off" placeholder="Ex.: Zé"><label class="nl" for="in2">Nome da fazenda</label><input class="nm" id="in2" maxlength="22" autocomplete="off" placeholder="Ex.: Sítio Bom Sol"></div>';
  showModal('',h,[]);
  var m=document.getElementById('modal');m.onclick=null;document.getElementById('mx').hidden=true;
  var b=document.createElement('button');b.className='act';b.textContent='Começar a jogar';document.getElementById('mbtns').appendChild(b);m.classList.add('sm');m.setAttribute('data-gw','460x400');try{gwFit()}catch(e){}
  var i1=document.getElementById('in1'),i2=document.getElementById('in2');
  function go(){
    var a=i1.value.replace(/\s+/g,' ').trim(),f=i2.value.replace(/\s+/g,' ').trim();
    if(!a){i1.focus();say('Digite o nome do fazendeiro.');return}
    if(!f){i2.focus();say('Digite o nome da fazenda.');return}
    S.fn=a;S.fz=f;save();m.hidden=true;hud();say('Bem-vindo(a), '+a+'! Boa colheita na '+f+'.');if(S.tut===undefined)S.tut=0;tutShow();
  }
  b.onclick=go;
  [i1,i2].forEach(function(i){i.onkeydown=function(e){if(e.key==='Enter')go()}});
  setTimeout(function(){i1.focus()},50);
}
document.addEventListener('keydown',function(e){if(e.target&&e.target.tagName==='INPUT')e.stopPropagation()},true);
var BA=[];
var BLD={
 galinheiro:{houses:'galinhas',cap:[5,10,15],mult:[1.25,1.4,1.55],lims:[2,10],upLvl:[8,16],upCost:[800,2500]},
 chiqueiro:{houses:'porcos',cap:[4,8,12],mult:[1.25,1.4,1.55],lims:[4,14],upLvl:[12,20],upCost:[2200,6500]},
 celeiro:{houses:'vacas e ovelhas',cap:[4,8,12],mult:[1.25,1.4,1.55],lims:[5,18],upLvl:[15,24],upCost:[5000,15000]}
};
var BSLOT={galinheiro:{cols:5,hw:.7,z0:.15,dz:.35},chiqueiro:{cols:7,hw:1.2,z0:.15,dz:.4},celeiro:{cols:7,hw:1.2,z0:.55,dz:.5}};
var ASC={galinha:1,porco:.9,vaca:.65,ovelha:.8};
function bldCount(k){return S.deco.filter(function(d){return d.id===k}).length+(S.stor||[]).filter(function(d){return d.id===k}).length}
function bldAllowed(k){var L=level().l;return BLD[k].lims.filter(function(t){return L>=t}).length}
function penFence(g,hw,z0,z1){
  var B=THREE.BoxGeometry,c=0xb98a55;
  [[-hw,z0],[hw,z0],[-hw,z1],[hw,z1]].forEach(function(p){g.add(mesh(new B(.08,.4,.08),0x8a5a33,p[0],.2,p[1]))});
  [.18,.32].forEach(function(y){
    g.add(mesh(new B(2*hw,.05,.05),c,0,y,z1));
    g.add(mesh(new B(.05,.05,z1-z0),c,-hw,y,(z0+z1)/2));
    g.add(mesh(new B(.05,.05,z1-z0),c,hw,y,(z0+z1)/2));
  });
}
function bodyMesh(id,lv){
  if(BMD[id])return voxMesh(id,lv);
  var g=new THREE.Group(),B=THREE.BoxGeometry,roofC=lv>=3?0xd4a017:(lv>=2?0x2f6fd0:0x8a5a33),q,hy=1.5;
  if(id==='galinheiro'){
    g.add(mesh(new B(1.5,.7,.9),0xc0392b,0,.35,-.55));
    q=new THREE.ConeGeometry(1,.6,4);q.rotateY(Math.PI/4);q.scale(1.15,1,.75);g.add(mesh(q,roofC,0,1,-.55));
    g.add(mesh(new B(.3,.4,.05),0x4a2a10,0,.2,-.09));
    penFence(g,.95,-.1,.97);
  }
  if(id==='chiqueiro'){
    g.add(mesh(new B(2.4,.6,.8),0xd9a066,0,.3,-.6));
    var r2=mesh(new B(2.6,.08,1),roofC,0,.78,-.6);r2.rotation.x=.12;g.add(r2);
    g.add(mesh(new B(.5,.35,.05),0x4a2a10,-.6,.18,-.19));
    g.add(mesh(new B(2.2,.02,.7),0x6b4a2a,0,.01,.5));
    g.add(mesh(new B(.5,.14,.2),0x8a5a33,1,.07,.75));
    penFence(g,1.45,-.15,.97);hy=1.1;
  }
  if(id==='celeiro'){
    g.add(mesh(new B(2.5,1.2,1.6),0xb3321f,0,.6,-.7));
    q=new THREE.ConeGeometry(1.2,1,4);q.rotateY(Math.PI/4);q.scale(1.6,1,.98);g.add(mesh(q,roofC,0,1.7,-.7));
    g.add(mesh(new B(.8,.8,.05),0xffffff,0,.45,.12));
    var x1=mesh(new B(.05,.9,.06),0x6e4524,0,.45,.15);x1.rotation.z=.8;
    var x2=mesh(new B(.05,.9,.06),0x6e4524,0,.45,.15);x2.rotation.z=-.8;g.add(x1);g.add(x2);
    penFence(g,1.45,.25,1.45);hy=2.4;
  }
  if(lv>=2){g.add(mesh(new THREE.CylinderGeometry(.02,.02,.5,5),0x555555,.6,hy,-.55));g.add(mesh(new THREE.SphereGeometry(.07,8,6),0xf2b61f,.6,hy+.28,-.55))}
  return g;
}
function buildingMesh(d){
  var g=bodyMesh(d.id,d.lv||1),sl=BSLOT[d.id],SL=BMD[d.id][Math.min(d.lv||1,BMD[d.id].length)-1].sl;
  (d.an||[]).forEach(function(a,i){
    var m=animalMesh(a.id),k2=Math.min(i,SL.length/2-1),x=SL[k2*2]/1000,z=SL[k2*2+1]/1000,sc2=ASC[a.id]*SCLA/SCL(d.id);
    m.scale.set(sc2,sc2,sc2);m.position.set(x,0,z);m.rotation.y=-Math.PI/2+((i*37)%7-3)*.12;
    g.add(m);BA.push({m:m,a:a,ph:i});anDress({m:m,g:null,a:a});
  });
  return g;
}
function bldTap(d){
  if(SV.on)return SV.bldTap(d);
  var b=BLD[d.id],now=Date.now(),mult=b.mult[(d.lv||1)-1],tg=0,tx=0,cnt=0,hg=hasGalpao(),un=0;
  (d.an||[]).forEach(function(a){
    var A=ANIMALS[a.id];
    if((now-a.t)/1000>=anTime(a.id)){
      tx+=A.xp;cnt++;a.t=now;qAdd('animal',1);colAdd('a:'+a.id);S.st.prod=(S.st.prod||0)+1;
      if(hg){var u=Math.max(1,Math.floor(mult)+(Math.random()<mult%1?1:0));invAdd('a:'+a.id,u);un+=u}
      else{var g=Math.round(A.sell*mult);tg+=g;S.coins+=g;S.st.earned+=g;qAdd('earn',g)}
    }
  });
  if(cnt){sfx('a:'+((d.an||[])[0]||{}).id);
    var before=level().l;S.xp+=tx;save();hud();
    say(hg?'Coletou '+un+' produto(s) para o galpão: +'+tx+' XP.'+(level().l>before?' Subiu para o nível '+level().l+'!':''):'Coletou '+cnt+' produto(s): +'+tg+' Koins, +'+tx+' XP.'+(level().l>before?' Subiu para o nível '+level().l+'!':''));
    return;
  }
  quickMenu(d,{manage:true,store:true});
}
function upgradeBld(d){if(SV.on)return SV.upgradeBld(d);
  var b=BLD[d.id],lv=d.lv||1;if(lv>=b.cap.length)return;
  if(level().l<b.upLvl[lv-1]){say('Evoluir exige o nível '+b.upLvl[lv-1]+'.');return}
  if(S.coins<b.upCost[lv-1]){say('Faltam '+(b.upCost[lv-1]-S.coins)+' Koins para evoluir.');return}
  S.coins-=b.upCost[lv-1];S.st.spent+=b.upCost[lv-1];d.lv=lv+1;
  rebuildDeco();save();hud();var gu=DG[S.deco.indexOf(d)];if(gu)buildFx(d,gu);say(DECO[d.id].n+' evoluído! Agora cabem '+b.cap[lv]+' animais.');
}
function lastIdx(d,id){for(var j=d.an.length-1;j>=0;j--)if(d.an[j].id===id)return j;return -1}
function releaseOne(d,id){
  if(SV.on)return SV.bldAnimal(d,id,false);
  var i=lastIdx(d,id);if(i<0)return;
  var o=fp(d),cx=d.x+o.w/2-.5,cy=d.y+o.h/2-.5,best=null,bd=1e9;
  for(var X=0;X<W;X++)for(var Y=0;Y<H;Y++){if(!isFree(X,Y))continue;var dd=Math.hypot(X-cx,Y-cy);if(dd<bd){bd=dd;best={x:X,y:Y}}}
  if(!best){say('Não há espaço livre no mapa para soltar o animal.');return}
  var a=d.an.splice(i,1)[0];
  S.animals.push({id:a.id,x:best.x,y:best.y,t:a.t});
  rebuildDeco();rebuildAnimals();save();hud();
  say(ANIMALS[a.id].n+' solto no mapa, perto da construção. Toque nele para mover.');
}
function sellOneOf(d,id){if(SV.on)return SV.bldAnimal(d,id,true);
  var i=lastIdx(d,id);if(i<0)return;
  var a=d.an.splice(i,1)[0],A=ANIMALS[a.id],rf=Math.floor(A.cost/2);
  S.coins+=rf;S.st.spent=Math.max(0,S.st.spent-rf);rebuildDeco();save();hud();say(A.n+' vendido: +'+rf+' Koins.');
}
function buyAnimal(k){
  var a=ANIMALS[k];
  if(level().l<a.lvl){say('Precisa do nível '+a.lvl+'.');return}
  var bs=S.deco.filter(function(d){return d.id===a.home}),bn=DECO[a.home].n;
  var b=bs.filter(function(d){return (d.an||[]).length<BLD[d.id].cap[(d.lv||1)-1]})[0],btns=[];
  var miss=S.coins<a.cost;
  var html=ic2({ic:pvimg(k,a.e,56),name:a.n,tags:['Nv '+a.lvl,'🏠 '+bn],cols:3,tiles:[
    {e:'🪙',l:'Preço',v:NF(a.cost),s:miss?'<span style="color:#c0392b">faltam '+NF(a.cost-S.coins)+'</span>':''},
    {e:a.prod,l:'Produz',v:a.pn},
    {e:'⌛',l:'A cada',v:fmtDur(a.time)}],
    extra:'<div class="ic2s">Onde colocar?'+(b?'':' '+(bs.length?bn+' cheio.':'Você ainda não tem um '+bn+'.'))+'</div>'});
  if(b)btns.push({t:'🏠 Dentro do '+bn+' ('+(b.an||[]).length+'/'+BLD[a.home].cap[(b.lv||1)-1]+') · +'+Math.round((BLD[a.home].mult[(b.lv||1)-1]-1)*100)+'% rendimento',f:function(){buyAnimalIn(k)}});
  btns.push({t:'🌾 Solto no mapa (sem bônus)',f:function(){document.getElementById('shop').hidden=true;setMode({type:'animal',id:k});say('Escolha onde colocar: '+a.n+'.')}});
  showInfo(html,btns);
}

function moveIntoBld(an){
  if(SV.on)return SV.moveIn(an);
  var A=ANIMALS[an.id],bs=S.deco.filter(function(d){return d.id===A.home}),bn=DECO[A.home].n;
  if(!bs.length){say('Você precisa de um '+bn+'. Compre na aba Construções.');return}
  var b=bs.filter(function(d){return (d.an||[]).length<BLD[d.id].cap[(d.lv||1)-1]})[0];
  if(!b){say(bn+' cheio. Evolua a construção ou compre outro.');return}
  S.animals.splice(S.animals.indexOf(an),1);b.an=b.an||[];b.an.push({id:an.id,t:an.t});
  rebuildAnimals();rebuildDeco();save();hud();
  say(A.n+' agora mora no '+bn+' ('+b.an.length+'/'+BLD[A.home].cap[(b.lv||1)-1]+'), com +'+Math.round((BLD[A.home].mult[(b.lv||1)-1]-1)*100)+'% de rendimento.');
}
function buyAnimalIn(k){if(SV.on)return SV.buyAnimalIn(k);
  var a=ANIMALS[k];
  if(level().l<a.lvl){say('Precisa do nível '+a.lvl+'.');return}
  var bs=S.deco.filter(function(d){return d.id===a.home});
  if(!bs.length){say('Você precisa de um '+DECO[a.home].n+'. Compre na aba Construções.');return}
  var b=bs.filter(function(d){return (d.an||[]).length<BLD[d.id].cap[(d.lv||1)-1]})[0];
  if(!b){say(DECO[a.home].n+' cheio. Evolua a construção ou compre outro.');return}
  if(S.coins<a.cost){say('Faltam '+(a.cost-S.coins)+' Koins para '+a.n+'.');return}
  S.coins-=a.cost;S.st.spent+=a.cost;b.an=b.an||[];b.an.push({id:k,t:Date.now()});S.st.ab=(S.st.ab||0)+1;S.st.abk=S.st.abk||{};S.st.abk[k]=(S.st.abk[k]||0)+1;
  rebuildDeco();save();hud();shopUI();
  say(a.n+' comprado! Mora no '+DECO[a.home].n+' ('+b.an.length+'/'+BLD[a.home].cap[(b.lv||1)-1]+').');
}
function bldDialog(d){
  var b=BLD[d.id],o=DECO[d.id],lv=d.lv||1,cap=b.cap[lv-1],an=d.an||[];
  var gs={},ks=[],ids=[];an.forEach(function(a){var k=a.id+'|'+(a.sx||'')+'|'+(a.tr||1);if(!gs[k]){gs[k]={a:a,n:0};ks.push(k);ids.push(a.u||a.id)}gs[k].n++});
  var lst=ks.map(function(k,i){var g=gs[k],A=ANIMALS[g.a.id];return '<div class="ic2a"><span class="ai">'+pvimg(g.a.id,A.e,30)+'</span><b>'+A.n+' '+anSexBadge(g.a)+' '+anTierChip(g.a.tr||1)+' ×'+g.n+'</b><button data-r="'+i+'">Soltar</button><button class="dg" data-s="'+i+'">Vender +'+NF(Math.round(Math.floor(A.cost/2)*anSellF(g.a)))+'</button></div>'}).join('');
  var html=ic2({ic:pvimg(d.id,o.e,56),name:o.n,tags:['Nível '+lv+' de '+b.cap.length,'🐾 Abriga '+b.houses],bar:an.length?1:0,cols:3,tiles:[{e:'🐾',l:'Animais',v:an.length+'/'+cap},{e:'📈',l:'Rendimento',k:'up',v:'+'+Math.round((b.mult[lv-1]-1)*100)+'%'},{e:'⏳',l:'Próximo produto',v:'<span id="ic2nx">—</span>'}],extra:lst});
  var btns=[];
  if(lv<b.cap.length)btns.push({t:'⬆️ Evoluir: cabem '+b.cap[lv]+' '+b.houses+' · '+NF(b.upCost[lv-1])+' 🪙 · nível '+b.upLvl[lv-1],f:function(){upgradeBld(d)}});
  btns.push({t:'↻ Girar',f:function(){rotateObj(d);if(!SV.on)bldDialog(d)}});
  btns.push({t:'✋ Mover',f:function(){startMove(d)}});
  if(storable(d))btns.push({t:'📦 Guardar no galpão',f:function(){storeItem(d)}});
  btns.push({t:'🏷️ Vender construção (+'+NF(Math.floor(o.cost/2))+')',f:function(){sellDeco(d)}});
  showInfo(html,btns);
  [].forEach.call(document.querySelectorAll('#mb [data-r]'),function(el){el.onclick=function(){releaseOne(d,ids[+el.getAttribute('data-r')]);if(!SV.on)bldDialog(d)}});
  [].forEach.call(document.querySelectorAll('#mb [data-s]'),function(el){el.onclick=function(){sellOneOf(d,ids[+el.getAttribute('data-s')]);if(!SV.on)bldDialog(d)}});
  ic2Tick(function(){
    var now=Date.now(),nx=null,fr=0;
    an.forEach(function(a){var A=ANIMALS[a.id],AT=anTime(a.id),left=AT-(now-a.t)/1000;if(nx===null||left<nx){nx=left;fr=(now-a.t)/1000/AT}});
    var e=document.getElementById('ic2nx');if(e)e.textContent=an.length?(nx<=0?'Pronto!':fmtDur(nx)):'—';
    if(an.length)ic2Bar(fr,nx<=0?'✅ Produto pronto para coletar!':'⏳ Próximo produto em '+fmtDur(nx),nx<=0);
  });
}

function fenceAt(x,y,self){var d=decoAt(x,y);return !!(d&&(isFence(d.id)||isGate(d.id))&&d!==self)}
function fenceMesh(x,y,r,self,id){
  id=id||(self&&self.id)||'cerca';if(id!=='cerca')return fenceMeshV(id,x,y,r,self);
  var g=new THREE.Group(),B=THREE.BoxGeometry;
  var n=[[1,0,fenceAt(x+1,y,self)],[-1,0,fenceAt(x-1,y,self)],[0,1,fenceAt(x,y+1,self)],[0,-1,fenceAt(x,y-1,self)]].filter(function(a){return a[2]});
  if(!n.length)n=r%2?[[0,1],[0,-1]]:[[1,0],[-1,0]];
  g.add(mesh(new B(.12,.7,.12),0x8a5a33,0,.35,0));
  n.forEach(function(a){
    var hz=a[0]!==0;
    [.3,.52].forEach(function(h){g.add(mesh(new B(hz?.5:.07,.07,hz?.07:.5),0xb98a55,a[0]*.25,h,a[1]*.25))});
  });
  return g;
}
function gateAxis(x,y,r,self){return (r||0)%2}
/* porteira dupla (2 espaços): duas folhas presas nos postes das pontas, abrem para o mesmo lado */
function gateBuild(g,ax,open){
  var B=THREE.BoxGeometry;
  function at(o,su,sy,sv,c,u,y,v){return o.add(mesh(new B(ax?sv:su,sy,ax?su:sv),c,ax?v:u,y,ax?u:v))}
  [-.96,.96].forEach(function(u){at(g,.16,.9,.16,0x6b4423,u,.45,0);at(g,.22,.05,.22,0x4a2d14,u,.92,0)});
  var L=[];
  [-1,1].forEach(function(s){
    var pv=new THREE.Group();pv.position.set(ax?0:s*.9,0,ax?s*.9:0);
    [.22,.44,.66].forEach(function(y){at(pv,.84,.07,.06,0xe0b878,-s*.43,y,0)});
    var br=mesh(new B(ax?.05:.92,.06,ax?.92:.05),0xc99a5c,ax?0:-s*.43,.44,ax?-s*.43:0);if(ax)br.rotation.x=s*.48;else br.rotation.z=-s*.48;pv.add(br);
    at(pv,.07,.58,.07,0xc99a5c,-s*.83,.44,0);
    g.add(pv);L.push([pv,s]);
  });
  g.userData.gate={L:L,ax:ax,k:0};gateSet(g,open?1:0);
  return g;
}
function gateSet(g,k){var G=g.userData.gate;if(!G)return;G.k=k;var e=k*k*(3-2*k);G.L.forEach(function(a){a[0].rotation.y=(G.ax?-1:1)*a[1]*e*1.45})}
function gateMesh(x,y,r,self,open,id){id=id||(self&&self.id)||'porteira';var g=new THREE.Group();if(id!=='porteira')return gateBuildV(id,g,gateAxis(x,y,r,self),open);return gateBuild(g,gateAxis(x,y,r,self),open)}
/* abre sozinha quando o personagem chega perto e fecha quando ele se afasta */
var GTK=0;
function gateTick(){
  var now=performance.now(),dt=Math.min(.1,(now-(GTK||now))/1000);GTK=now;
  try{DG.forEach(function(g){var G=g.userData&&g.userData.gate,d=g.userData&&g.userData.dd;if(!G||!d||!isGate(d.id)||!G.L.length)return;
    var o=fp(d),near=Math.hypot(S.px-(d.x+o.w/2),S.py-(d.y+o.h/2))<1.9,t=near?1:0;if(G.k===t)return;
    var k=Math.max(0,Math.min(1,G.k+(t>G.k?1:-1)*dt*3.2));gateSet(g,k);
    if((k>.5)!==!!d.open){if(k>.5)d.open=1;else delete d.open}})}catch(e){}
  requestAnimationFrame(gateTick);
}
requestAnimationFrame(gateTick);
function ghostify(o){o.traverse(function(m){if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.65;m.castShadow=false}})}
var pv=null,lastT=null,curRot=0,confirmT=null,lastPtr='mouse';
function fp(d){var o=DECO[d.id]||{w:1,h:1},x=d.id==='lagop'?Math.max(0,Math.min(2,(d.lv||1)-1)):0,w=o.w+x,h=o.h+x;return (d.r||0)%2?{w:h,h:w}:{w:w,h:h}}
function rotatable(){return !!mode&&(mode.type==='deco'||mode.type==='animal'||(mode.type==='move'&&!!mode.plot.id&&mode.plot.id!=='lago'))}
function rebuildPreview(){
  if(pv){scene.remove(pv);pv=null}
  if(!mode)return;
  var id=(mode.type==='deco'||mode.type==='animal')?mode.id:(mode.type==='move'&&mode.plot.id?mode.plot.id:null);
  if(!id)return;
  pv=DECO[id]?offWrap(id,decoMesh(id,mode.type==='move'?mode.plot:(mode.stored||null))):animalMesh(id);
  pv.traverse(function(o){if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.65;o.castShadow=false}});
  pv.visible=false;scene.add(pv);
}
function drawGhost(){
  (function(){var pid0=mode&&(mode.type==='deco'||mode.type==='animal')?mode.id:(mode&&mode.type==='move'&&mode.plot?mode.plot.id:null);if(pid0==='colmeia'&&lastT)hiveRadius({x:lastT.x,y:lastT.y},0,true);else if(HRG&&HRG.hold)hiveRadius(null)})();
  if(mode&&mode.type==='mmove'){ghost.visible=false;msPreview();return}
  if(mode&&mode.type==='msel'){ghost.visible=false;return}
  if(!lastT||!mode||mode.type==='remove'||mode.type==='fert'||mode.type==='expand'){ghost.visible=false;if(pv)pv.visible=false;return}
  if(mode.type==='spade'){var sp=plotAt(lastT.x,lastT.y);ghost.scale.set(.95,1,.95);ghost.position.set(lastT.x+.5,.15,lastT.y+.5);ghost.material.color.set(!sp?0x8a8a8a:(sp.tree?0x8a8a8a:(sp.c?0xff9a2a:0xe0302a)));ghost.visible=true;if(pv)pv.visible=false;return}
  var s=msize(),tx=lastT.x,ty=lastT.y;
  ghost.scale.set(s.w*.95,1,s.h*.95);ghost.position.set(tx+s.w/2,.15,ty+s.h/2);
  ghost.material.color.set(canPlace(tx,ty)?0x44dd55:0xdd4444);ghost.visible=true;
  var pid=(mode.type==='deco'||mode.type==='animal')?mode.id:(mode.type==='move'?mode.plot.id:null);
  if(isFence(pid)||isGate(pid)){if(pv)scene.remove(pv);pv=isFence(pid)?fenceMesh(tx,ty,curRot,mode.type==='move'?mode.plot:null,pid):gateMesh(tx,ty,curRot,mode.type==='move'?mode.plot:null,mode.type==='move'&&mode.plot.open,pid);ghostify(pv);scene.add(pv)}
  if(pv){pv.visible=true;pv.position.set(tx+s.w/2,0,ty+s.h/2);pv.rotation.y=(isFence(pid)||isGate(pid))?0:-curRot*Math.PI/2;if(pid&&!isFence(pid)&&!isGate(pid))pv.scale.setScalar(SCL(pid))}
}
function rotateCur(){if(!rotatable())return;curRot=(curRot+1)%4;drawGhost()}
function rotateObj(d){if(SV.on)return SV.rotate('d',d);
  var nr=((d.r||0)+1)%4,o=fp({id:d.id,lv:d.lv,r:nr}),w=o.w,h=o.h;
  for(var i=0;i<w;i++)for(var j=0;j<h;j++)if(!isFree(d.x+i,d.y+j,d)){say('Não há espaço para girar aqui. Mova o item primeiro.');return}
  d.r=nr;rebuildDeco();save();
}
function rotAnimal(a){if(SV.on)return SV.rotate('a',a);var cur=a.r!=null?a.r:(4-((a.x*3+a.y*5)%4))%4;a.r=(cur+1)%4;rebuildAnimals();save()}
document.getElementById('rotbtn').onclick=rotateCur;
renderer.domElement.addEventListener('pointerdown',function(e){lastPtr=e.pointerType},true);
renderer.domElement.addEventListener('contextmenu',function(e){if(rotatable()){e.preventDefault();rotateCur()}});
var WS={moinho:1,padaria:1,queijaria:1,composteira:1},ONE={galpao:1},WSLIM={moinho:[11,18,26],padaria:[13,20,28],queijaria:[15,22,30],composteira:[17,25,33]},WSMUL=[1,1.6,2.4];
function wsHave(id){return S.deco.filter(function(d){return d.id===id}).length+(S.stor||[]).filter(function(d){return d.id===id}).length}
function wsAllowed(id){return WSLIM[id].filter(function(l){return l<=level().l}).length}
function wsCost(id){return Math.round(DECO[id].cost*WSMUL[Math.min(wsHave(id),WSMUL.length-1)]/50)*50}
var SOLID={porteira:1,lago:1,galpao:1,moinho:1,padaria:1,queijaria:1,composteira:1,colmeia:1,galinheiro:1,chiqueiro:1,celeiro:1,casa:1,casacampo:1,casagrande:1,arvore:1,poco:1,cerca:1,espantalho:1,pinheiro:1,cerejeira:1,espantalho2:1,espantalho3:1,feno:1,carrinho:1,barril:1,caixotes:1,lenha:1,correio:1,placa:1,bebedouro:1,piquenique:1,fonte:1,lampiao:1,banco:1,aboboras:1};
DECO.peixaria={e:'🐟',n:'Peixaria',cost:10500,w:5,h:4,lvl:15};WS.peixaria=1;WSLIM.peixaria=[14,21,29];WSUPL.peixaria=[22,30];SOLID.peixaria=1;
DECO.lagop={e:'🎣',n:'Lago de pesca',cost:6500,w:5,h:4,lvl:11};ONE.lagop=1;SOLID.lagop=1;SCLD.lagop=1;SCLD.peixaria=1;
var TRP=S.plots.some(function(p){return p.tree});
function solidTile(tx,ty){if(BLOCK[tx+','+ty])return true;if(TRP){var tp=plotAt(tx,ty);if(tp&&tp.tree)return true}var d=decoAt(tx,ty);return !!(d&&SOLID[d.id]&&!(isGate(d.id)&&d.open))}
var COLR=null,BLEAK={"casa":[[0,0,0,0]],"casacampo":[[0.21,0.21,0.06,0.4]],"casagrande":[[0.01,0.01,0.4,0.4]],"galinheiro":[[0.01,0.01,0,0],[0.4,0.4,0,0],[0.4,0.4,0.06,0.06]],"chiqueiro":[[0,0,0,0],[0,0,0.05,0.05],[0,0,0.05,0.05]],"celeiro":[[0,0,0,0],[0.15,0.15,0,0],[0.4,0.4,0.3,0.3]],"moinho":[[0,0,0,0],[0.13,0.13,0,0],[0.27,0.27,0,0]],"padaria":[[0,0,0,0],[0.21,0.17,0,0],[0.21,0.36,0,0]],"queijaria":[[0,0,0,0],[0.28,0.16,0,0],[0.28,0.16,0,0]],"composteira":[[0,0,0,0],[0,0,0,0],[0.02,0.02,0,0]],"galpao":[[0,0,0,0],[0.38,0.21,0,0.02],[0.38,0.21,0,0.16]],"piquenique":[[0,0,0,0]],"fonte":[[0,0,0,0]],"lago":[[0.35,0.35,0.35,0.35]]},EJ=null;
function colPads(d){var L=BLEAK[d.id],lv=1;try{lv=vLevel(d.id,d)}catch(e){}var q=L?(L[Math.min(lv,L.length)-1]||[0,0,0,0]):[0,0,0,0],m=q.map(function(v){return Math.max(.14,v>0?v+.1:0)}),r=((d.r||0)%4+4)%4;if(r===1)return [m[3],m[2],m[0],m[1]];if(r===2)return [m[1],m[0],m[3],m[2]];if(r===3)return [m[2],m[3],m[1],m[0]];return m}
function ejTarget(){if(EJ&&!hitAt(EJ.x,EJ.y))return EJ;EJ=null;var cx=Math.floor(S.px),cy=Math.floor(S.py),best=null,bd=1e9;for(var y=Math.max(0,cy-9);y<=Math.min(H-1,cy+9);y++)for(var x=Math.max(0,cx-9);x<=Math.min(W-1,cx+9);x++){if(pBlocked(x,y))continue;var dd=Math.hypot(x+.5-S.px,y+.5-S.py);if(dd<bd){bd=dd;best={x:x+.5,y:y+.5}}}EJ=best;return best}
function colRects(){if(COLR)return COLR;COLR=[];S.deco.forEach(function(d){if(!SOLID[d.id]||isFence(d.id)||isGate(d.id))return;var o=fp(d),sc=SCL(d.id),one=o.w===1&&o.h===1;if(!one){var pw=colPads(d);COLR.push([d.x+o.w/2+(pw[1]-pw[0])/2,d.y+o.h/2+(pw[3]-pw[2])/2,o.w/2+(pw[0]+pw[1])/2,o.h/2+(pw[2]+pw[3])/2]);return}var hr=DHIT[d.id]||.35*sc;COLR.push([d.x+o.w/2,d.y+o.h/2,hr,hr])});TREES.forEach(function(t){if(S.rem.indexOf(t[0]+','+t[1])>-1)return;COLR.push([t[0]+S.tox+.5,t[1]+S.toy+.5,.4*SCLT,.4*SCLT])});return COLR}
function bigSolid(x,y,r){var c=colRects();for(var i=0;i<c.length;i++){var q=c[i];if(Math.abs(x-q[0])<q[2]+r&&Math.abs(y-q[1])<q[3]+r)return true}return false}
function hitAt(x,y){var r=.2;if(bigSolid(x,y,r))return true;return solidTile(Math.floor(x-r),Math.floor(y-r))||solidTile(Math.floor(x+r),Math.floor(y-r))||solidTile(Math.floor(x-r),Math.floor(y+r))||solidTile(Math.floor(x+r),Math.floor(y+r))}
function sellDeco(d){if(SV.on)return SV.sellDeco(d);if(d.id==='lago')return;if(WS[d.id]&&(d.jobs||[]).length){say('Colete a produção antes de vender.');return}if(d.id==='galpao'&&((S.stor||[]).length||invTotal())){say('Esvazie o galpão (itens e estoque) antes de vendê-lo.');return}if(BLD[d.id]&&(d.an||[]).length){say('Venda os animais antes de vender a construção.');return}var o=DECO[d.id],rf=Math.floor(o.cost/2);S.deco.splice(S.deco.indexOf(d),1);S.coins+=rf;S.st.spent=Math.max(0,S.st.spent-rf);rebuildDeco();save();hud();say(o.n+' vendida: +'+rf+' Koins.')}
function hasGalpao(){return S.deco.some(function(d){return d.id==='galpao'})}
function storable(d){return d.id!=='lago'&&d.id!=='galpao'&&hasGalpao()&&!(d.jobs&&d.jobs.length)&&!(BLD[d.id]&&(d.an||[]).length)}
function storeItem(d){
  if(!storable(d)){say(BLD[d.id]&&(d.an||[]).length?'Tire os animais antes de guardar.':'Não dá para guardar este item.');return}
  if(SV.on)return SV.store(d);
  S.deco.splice(S.deco.indexOf(d),1);S.stor.push((BLD[d.id]||WSLIM[d.id]||d.id==='galpao')?{id:d.id,lv:d.lv||1}:{id:d.id});
  rebuildDeco();save();hud();say(DECO[d.id].n+' guardado no galpão.');
}
var PROD={
 farinha:{n:'Farinha',e:'🌾',sell:120,b:'moinho'},
 oleo:{n:'Óleo de girassol',e:'🧴',sell:27000,b:'moinho'},
 pao:{n:'Pão',e:'🍞',sell:650,b:'padaria'},
 bolo:{n:'Bolo',e:'🎂',sell:950,b:'padaria'},
 geleia:{n:'Geleia',e:'🍯',sell:1300,b:'padaria'},
 torta:{n:'Torta de abóbora',e:'🥧',sell:9400,b:'padaria'},
 sanduiche:{n:'Sanduíche de bacon',e:'🥪',sell:1400,b:'padaria'},
 pizza:{n:'Pizza',e:'🍕',sell:3100,b:'padaria'},
 sopa:{n:'Sopa de legumes',e:'🍲',sell:5300,b:'padaria'},
 queijo:{n:'Queijo',e:'🧀',sell:1000,b:'queijaria'},
 manteiga:{n:'Manteiga',e:'🧈',sell:680,b:'queijaria'},
 suco:{n:'Suco de melancia',e:'🧃',sell:14000,b:'padaria'},
 farinha_trigo:{n:'Farinha de trigo',e:'🌾',sell:18000,b:'moinho'},
 farinha_arroz:{n:'Farinha de arroz',e:'🍚',sell:27000,b:'moinho'},
 farinha_mandioca:{n:'Farinha de mandioca',e:'🥔',sell:15000,b:'moinho'},
 farinha_centeio:{n:'Farinha de centeio',e:'🌾',sell:63000,b:'moinho'},
 fuba:{n:'Fubá',e:'🌽',sell:230000,b:'moinho'},
 flocos_aveia:{n:'Flocos de aveia',e:'🥣',sell:37000,b:'moinho'},
 acucar:{n:'Açúcar',e:'🍬',sell:370000,b:'moinho'},
 oleo_canola:{n:'Óleo de canola',e:'🫗',sell:350000,b:'moinho'},
 tahine:{n:'Tahine',e:'🥜',sell:300000,b:'moinho'},
 cafe_moido:{n:'Café moído',e:'☕',sell:240000,b:'moinho'},
 po_cacau:{n:'Cacau em pó',e:'🍫',sell:230000,b:'moinho'},
 pasta_amendoa:{n:'Pasta de amêndoa',e:'🌰',sell:590000,b:'moinho'},
 fuba_mimoso:{n:'Fubá mimoso',e:'🌽',sell:79000,b:'moinho'},
 broa:{n:'Broa de milho',e:'🫓',sell:1000000,b:'padaria'},
 biscoito_aveia:{n:'Biscoito de aveia',e:'🍪',sell:570000,b:'padaria'},
 pao_batata:{n:'Pão de batata',e:'🍞',sell:48000,b:'padaria'},
 pao_alho:{n:'Pão de alho',e:'🧄',sell:60000,b:'padaria'},
 pao_queijo:{n:'Pão de queijo',e:'🧀',sell:39000,b:'padaria'},
 bolo_cenoura:{n:'Bolo de cenoura',e:'🥕',sell:510000,b:'padaria'},
 bolo_banana:{n:'Bolo de banana',e:'🍌',sell:1000000,b:'padaria'},
 bolo_chocolate:{n:'Bolo de chocolate',e:'🍫',sell:1100000,b:'padaria'},
 brigadeiro:{n:'Brigadeiro',e:'🍬',sell:760000,b:'padaria'},
 torta_maca:{n:'Torta de maçã',e:'🥧',sell:720000,b:'padaria'},
 torta_limao:{n:'Torta de limão',e:'🥧',sell:590000,b:'padaria'},
 quiche:{n:'Quiche de espinafre',e:'🥧',sell:26000,b:'padaria'},
 pastel_queijo:{n:'Pastel de queijo',e:'🥟',sell:470000,b:'padaria'},
 pizza_marguerita:{n:'Pizza marguerita',e:'🍕',sell:240000,b:'padaria'},
 geleia_amora:{n:'Geleia de amora',e:'🍯',sell:540000,b:'padaria'},
 geleia_uva:{n:'Geleia de uva',e:'🍇',sell:730000,b:'padaria'},
 goiabada:{n:'Goiabada',e:'🍬',sell:1700000,b:'padaria'},
 cocada:{n:'Cocada',e:'🥥',sell:560000,b:'padaria'},
 biscoito_gengibre:{n:'Biscoito de gengibre',e:'🍪',sell:530000,b:'padaria'},
 cafe_leite:{n:'Café com leite',e:'☕',sell:300000,b:'padaria'},
 cha_camomila:{n:'Chá de camomila',e:'🍵',sell:180000,b:'padaria'},
 mel_silvestre:{n:'Mel silvestre',e:'🍯',sell:350,b:'apiario'},
 mel_flores:{n:'Mel de flores',e:'🌼',sell:1300,b:'apiario'},
 mel_pomar:{n:'Mel de pomar',e:'🍊',sell:2800,b:'apiario'},
 mel_magico:{n:'Mel mágico',e:'✨',sell:30000,b:'apiario'},
 cera:{n:'Cera de abelha',e:'🕯️',sell:500,b:'apiario'},
 geleia_real:{n:'Geleia real',e:'👑',sell:12000,b:'apiario'},
 vela:{n:'Vela de cera',e:'🕯️',sell:2000,b:'moinho'},
 pao_mel:{n:'Pão de mel',e:'🧁',sell:1500,b:'padaria'},
 bolo_mel:{n:'Bolo de mel',e:'🍰',sell:3200,b:'padaria'},
 geleia_pomar:{n:'Geleia de pomar',e:'🍊',sell:7300,b:'padaria'},
 doce_petalas:{n:'Doce de pétalas',e:'🌸',sell:38000,b:'padaria'},
 cha_mel:{n:'Chá de mel',e:'🍵',sell:29000,b:'padaria'},
 bolo_real:{n:'Bolo real',e:'👑',sell:40000,b:'padaria'},
 queijo_mel:{n:'Queijo com mel',e:'🧀',sell:2900,b:'queijaria'},
 manteiga_mel:{n:'Manteiga de mel',e:'🧈',sell:1800,b:'queijaria'},
 manteiga_jersey:{n:'Manteiga Jersey',e:'🧈',sell:1500,b:'queijaria'},
 queijo_bufala:{n:'Mozzarella de búfala',e:'🧀',sell:9500,b:'queijaria'},
 bolo_caipira:{n:'Bolo caipira',e:'🎂',sell:1800,b:'padaria'},
 omelete_dourada:{n:'Omelete dourada',e:'🍳',sell:2800,b:'padaria'},
 hamburguer:{n:'Hambúrguer gourmet',e:'🍔',sell:4400,b:'padaria'},
 cachorro_quente:{n:'Cachorro-quente',e:'🌭',sell:2000,b:'padaria'},
 adubo_simples:{n:'Adubo simples',e:'🪱',sell:670,b:'composteira',f:1},
 adubo_rico:{n:'Adubo rico',e:'🍂',sell:2100,b:'composteira',f:1},
 adubo_dourado:{n:'Fertilizante dourado',e:'🌟',sell:19000,b:'composteira',f:1},
 adubo_magico:{n:'Elixir mágico',e:'🔮',sell:200000,b:'composteira',f:1},
 isca_minhoca:{n:'Minhoca',e:'🐛',sell:12,b:''},
 isca_frutas:{n:'Isca de frutas',e:'🪲',sell:110,b:'composteira'},
 isca_larvas:{n:'Isca de larvas',e:'🪰',sell:380,b:'composteira'},
 isca_especial:{n:'Isca especial',e:'🦗',sell:820,b:'composteira'}
};
var REC=[
 {id:'farinha',b:'moinho',n:1,in:{'c:milho':2},t:45},
 {id:'oleo',b:'moinho',n:1,in:{'c:girassol':2},t:300},
 {id:'pao',b:'padaria',n:1,in:{'p:farinha':2,'a:vaca':1},t:120},
 {id:'bolo',b:'padaria',n:1,in:{'p:farinha':2,'a:galinha':2,'a:vaca':1},t:240},
 {id:'geleia',b:'padaria',n:1,in:{'c:morango':4},t:150},
 {id:'torta',b:'padaria',n:1,in:{'c:abobora':2,'p:farinha':1,'a:galinha':1},t:300},
 {id:'sanduiche',b:'padaria',n:1,in:{'p:pao':1,'a:porco':2},t:300},
 {id:'sopa',b:'padaria',n:1,in:{'c:tomate':2,'c:abobora':1,'c:cenoura':2},t:150},
 {id:'pizza',b:'padaria',n:1,in:{'p:farinha':2,'p:queijo':1,'c:tomate':2},t:360},
 {id:'queijo',b:'queijaria',n:1,in:{'a:vaca':3},t:240},
 {id:'manteiga',b:'queijaria',n:1,in:{'a:vaca':2},t:150},
 {id:'suco',b:'padaria',n:1,in:{'c:melancia':2},t:120},
 {id:'farinha_trigo',b:'moinho',n:1,in:{'c:trigo':3},t:60},
 {id:'farinha_arroz',b:'moinho',n:1,in:{'c:arroz':3},t:60},
 {id:'farinha_mandioca',b:'moinho',n:1,in:{'c:mandioca':3},t:75},
 {id:'farinha_centeio',b:'moinho',n:1,in:{'c:centeio':3},t:75},
 {id:'fuba',b:'moinho',n:1,in:{'c:milho_pipoca':3},t:60},
 {id:'flocos_aveia',b:'moinho',n:1,in:{'c:aveia':3},t:60},
 {id:'acucar',b:'moinho',n:1,in:{'c:cana_de_acucar':3},t:90},
 {id:'oleo_canola',b:'moinho',n:1,in:{'c:canola':3},t:120},
 {id:'tahine',b:'moinho',n:1,in:{'c:gergelim':3},t:150},
 {id:'cafe_moido',b:'moinho',n:1,in:{'c:cafe':2},t:180},
 {id:'po_cacau',b:'moinho',n:1,in:{'c:cacau':2},t:180},
 {id:'pasta_amendoa',b:'moinho',n:1,in:{'c:amendoa':3},t:240},
 {id:'fuba_mimoso',b:'moinho',n:1,in:{'c:milho':3,'c:milho_pipoca':1},t:90},
 {id:'broa',b:'padaria',n:1,in:{'p:fuba':2,'a:galinha':1,'p:acucar':1},t:150},
 {id:'biscoito_aveia',b:'padaria',n:1,in:{'p:flocos_aveia':2,'p:acucar':1,'a:galinha':1},t:150},
 {id:'pao_batata',b:'padaria',n:1,in:{'p:farinha_trigo':2,'c:batata':2,'a:vaca':1},t:200},
 {id:'pao_alho',b:'padaria',n:1,in:{'p:pao':1,'c:alho':2,'p:manteiga':1},t:180},
 {id:'pao_queijo',b:'padaria',n:1,in:{'p:farinha_mandioca':2,'p:queijo':1,'a:galinha':1},t:240},
 {id:'bolo_cenoura',b:'padaria',n:1,in:{'p:farinha_trigo':2,'c:cenoura':3,'a:galinha':2,'p:acucar':1},t:260},
 {id:'bolo_banana',b:'padaria',n:1,in:{'p:farinha_trigo':2,'c:banana':3,'a:galinha':1,'p:acucar':1},t:280},
 {id:'bolo_chocolate',b:'padaria',n:1,in:{'p:farinha_trigo':2,'p:po_cacau':2,'a:galinha':2,'p:acucar':1},t:320},
 {id:'brigadeiro',b:'padaria',n:1,in:{'p:po_cacau':1,'p:acucar':1,'a:vaca':1},t:150},
 {id:'torta_maca',b:'padaria',n:1,in:{'p:farinha_trigo':2,'c:maca':3,'p:acucar':1},t:300},
 {id:'torta_limao',b:'padaria',n:1,in:{'p:farinha_trigo':1,'c:limao':3,'p:acucar':1,'a:galinha':1},t:300},
 {id:'quiche',b:'padaria',n:1,in:{'p:farinha_trigo':1,'a:galinha':2,'c:espinafre':2,'p:queijo':1},t:320},
 {id:'pastel_queijo',b:'padaria',n:1,in:{'p:farinha_trigo':2,'p:queijo':1,'p:oleo_canola':1},t:260},
 {id:'pizza_marguerita',b:'padaria',n:1,in:{'p:farinha_trigo':2,'p:queijo':1,'c:tomate_italiano':2,'c:manjericao':1},t:420},
 {id:'geleia_amora',b:'padaria',n:1,in:{'c:amora':4,'p:acucar':1},t:200},
 {id:'geleia_uva',b:'padaria',n:1,in:{'c:uva_roxa':4,'p:acucar':1},t:200},
 {id:'goiabada',b:'padaria',n:1,in:{'c:goiaba':4,'p:acucar':2},t:260},
 {id:'cocada',b:'padaria',n:1,in:{'c:coco':2,'p:acucar':1},t:220},
 {id:'biscoito_gengibre',b:'padaria',n:1,in:{'c:gengibre':2,'p:farinha_trigo':1,'p:acucar':1},t:200},
 {id:'cafe_leite',b:'padaria',n:1,in:{'p:cafe_moido':1,'a:vaca':1},t:120},
 {id:'cha_camomila',b:'padaria',n:1,in:{'c:camomila':3},t:90},
 {id:'vela',b:'moinho',n:1,in:{'p:cera':3},t:120},
 {id:'pao_mel',b:'padaria',n:1,in:{'p:farinha':2,'p:mel_silvestre':1,'a:galinha':1},t:300},
 {id:'bolo_mel',b:'padaria',n:1,in:{'p:farinha':2,'p:mel_silvestre':2,'a:galinha':2,'a:vaca':1},t:420},
 {id:'geleia_pomar',b:'padaria',n:1,in:{'p:mel_pomar':1,'c:morango':3},t:300},
 {id:'doce_petalas',b:'padaria',n:1,in:{'p:mel_flores':1,'c:rosa_vermelha':2,'p:farinha':1},t:360},
 {id:'cha_mel',b:'padaria',n:1,in:{'p:mel_silvestre':1,'c:hortela':2},t:150},
 {id:'bolo_real',b:'padaria',n:1,in:{'p:geleia_real':1,'p:bolo_mel':1,'p:mel_pomar':1},t:900},
 {id:'manteiga_jersey',b:'queijaria',n:1,in:{'a:v_jersey':2},t:180},
 {id:'queijo_bufala',b:'queijaria',n:1,in:{'a:v_bufala':3},t:420},
 {id:'bolo_caipira',b:'padaria',n:1,in:{'p:farinha':2,'a:g_caipira':2,'a:vaca':1},t:260},
 {id:'omelete_dourada',b:'padaria',n:1,in:{'a:g_orpington':2,'p:queijo':1},t:240},
 {id:'hamburguer',b:'padaria',n:1,in:{'p:pao':1,'a:v_angus':1,'p:queijo':1},t:300},
 {id:'cachorro_quente',b:'padaria',n:1,in:{'a:p_duroc':2,'p:pao':1},t:240},
 {id:'queijo_mel',b:'queijaria',n:1,in:{'p:queijo':1,'p:mel_silvestre':1},t:300},
 {id:'manteiga_mel',b:'queijaria',n:1,in:{'p:manteiga':1,'p:mel_silvestre':1},t:240},
 {id:'adubo_simples',b:'composteira',n:1,in:{'c:couve':3,'c:batata':2},t:90},
 {id:'adubo_rico',b:'composteira',n:1,in:{'p:adubo_simples':2,'a:galinha':2,'a:porco':1},t:240},
 {id:'adubo_dourado',b:'composteira',n:1,in:{'p:adubo_rico':1,'p:mel_silvestre':2,'c:rosa_vermelha':2},t:600},
 {id:'adubo_magico',b:'composteira',n:1,in:{'p:adubo_dourado':1,'p:geleia_real':1,'c:flor_lunar':1},t:1800},
 {id:'isca_frutas',b:'composteira',n:5,in:{'c:morango':3},t:60},
 {id:'isca_larvas',b:'composteira',n:5,in:{'p:ova_lambari':2,'p:adubo_simples':2},t:180},
 {id:'isca_especial',b:'composteira',n:3,in:{'p:isca_frutas':1,'p:isca_larvas':1,'p:adubo_rico':1},t:600}
];
var RAWP={mel_silvestre:1,mel_flores:1,mel_pomar:1,mel_magico:1,cera:1,geleia_real:1};
function recChain(id){
  var r=recOf(id);if(!r||r.b==='composteira'||!S.deco.some(function(d){return d.id===r.b}))return false;
  for(var k in r.in){
    var x=k.slice(2);
    if(k.indexOf('p:')===0){if(RAWP[x]){if(x==='geleia_real'||!S.deco.some(function(d){return d.id==='colmeia'}))return false}else if(!recChain(x))return false}
    else if(k.indexOf('c:')===0){if(crop(x).lvl>level().l)return false}
    else if(!S.animals.some(function(a){return a.id===x})&&!S.deco.some(function(d){return (d.an||[]).some(function(a){return a.id===x})}))return false;
  }
  return true;
}
/* fila: 4 vagas no nível 1, +2 no nível 2, +2 no nível 3, mais as vagas da árvore */
function wsMax(d){return 4+2*(Math.min(3,Math.max(1,(d&&d.lv)||1))-1)+(typeof skV==='function'&&d&&d.id?skV('wq:'+d.id):0)}
function recOf(id){return REC.filter(function(r){return r.id===id})[0]}
function jobDone(j){return Date.now()>=j.t+recOf(j.r).t*1000*(j.d||1)}
function collectJobs(d,cb){
  if(SV.on)return SV.jobs(d,cb);
  var jobs=d.jobs||[],done=jobs.filter(jobDone);if(!done.length)return 0;
  var before=level().l,xp=0,names=[];
  done.forEach(function(j){var r=recOf(j.r),P=PROD[r.id];invAdd('p:'+r.id,r.n);xp+=Math.round(P.sell/12);names.push(P.e);S.st.cr=(S.st.cr||0)+1});
  d.jobs=jobs.filter(function(j){return !jobDone(j)});S.xp+=xp;qAdd('ws',done.length);save();hud();
  var o=fp(d),s=w2s(d.x+o.w/2,1.4,d.y+o.h/2);floatText('+'+xp+' XP',s.x,s.y,'#cfff9a');itemFly('<span style="font-size:24px">'+names[0]+'</span>',s.x,s.y);
  sfx('harvest');buzz([12,30,12]);say(names.join(' ')+' guardado no galpão: +'+xp+' XP.'+(level().l>before?' Subiu para o nível '+level().l+'!':''));
  if(level().l>before)levelFx(level().l);
  return done.length;
}
function recCan(r){var inv=S.inv||{};for(var k in r.in)if((inv[k]||0)<r.in[k])return false;return true}
function produce(d,rid,quiet){
  if(SV.on)return SV.produce(d,rid,quiet);
  var r=recOf(rid);d.jobs=d.jobs||[];
  if(d.jobs.length>=wsMax(d)){say('Todos os espaços estão ocupados.');return}
  if(!recCan(r)){say('Faltam ingredientes no estoque.');return}
  for(var k in r.in)S.inv[k]-=r.in[k];
  d.jobs.push({r:rid,t:Date.now()});d.last=rid;save();sfx('plant');buzz(12);
  if(quiet)say(PROD[rid].e+' '+PROD[rid].n+' em produção.');else wsDialog(d,true);
}
function redoJob(d){if(d.last&&recOf(d.last))produce(d,d.last,true)}
/* tempo curto para as casas da fila (cabe em 52px): 45s · 12m 30s · 1h 23m · 23h 59m */
function fmtDurC(s){s=Math.ceil(s);if(s<60)return s+'s';if(s<3600){var m=Math.floor(s/60),c=s%60;return m+'m'+(c&&m<10?' '+c+'s':'')}var h=Math.floor(s/3600),mm=Math.floor(s%3600/60);return h+'h'+(mm?' '+mm+'m':'')}
function wsSlotsHTML(d){
  var mx=wsMax(d),jobs=d.jobs||[],dn=jobs.filter(jobDone).length;
  var h2='<div class="fa"><div class="fh">Fila de produção'+(dn?'<em>Toque no pronto para coletar</em>':'')+'<span>'+jobs.length+'/'+mx+' em uso</span></div><div class="fg">';
  for(var i=0;i<mx;i++){
    var j=jobs[i];
    if(!j){h2+='<div class="t free"><b>+</b>Livre</div>';continue}
    var r=recOf(j.r),P=PROD[r.id],rt=r.t*(j.d||1),left=(j.t+rt*1000-Date.now())/1000,pct=Math.max(0,Math.min(100,100-left/rt*100));
    h2+='<div class="t'+(left<=0?' ok':'')+'" title="'+P.n+'"><div class="ring" style="--p:'+(left<=0?100:pct)+'"><i>'+P.e+'</i></div><small>'+(left<=0?'Pronto!':fmtDurC(left))+'</small></div>';
  }
  return h2+'</div></div>';
}
var FBUY={adubo_simples:{p:300,lim:20,lvl:17},adubo_rico:{p:1500,lim:10,lvl:25},adubo_dourado:{p:7000,lim:5,lvl:40},adubo_magico:{p:60000,lim:2,lvl:65}};
function fbDay(){if(SV.on){try{return new Date(Date.now()+KHT.fm.skew).toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'})}catch(e){}}var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function fbUsed(id){if(!S.fb||S.fb.day!==fbDay())return 0;return S.fb.n[id]||0}
function fertBuy(id,q){if(SV.on)return SV.fertBuy(id,q);
  var F=FBUY[id],left=F.lim-fbUsed(id);q=Math.min(q,left);
  if(!hasGalpao()){say('Você precisa de um galpão para guardar os adubos.');return}
  if(level().l<F.lvl){say('Precisa do nível '+F.lvl+'.');return}
  if(q<1){say('Limite diário de '+PROD[id].n+' atingido. Volta amanhã!');return}
  if(S.coins<F.p*q){say('Faltam '+(F.p*q-S.coins)+' Koins.');return}
  if(!S.fb||S.fb.day!==fbDay())S.fb={day:fbDay(),n:{}};
  S.coins-=F.p*q;S.st.spent+=F.p*q;S.fb.n[id]=(S.fb.n[id]||0)+q;invAdd('p:'+id,q);sfx('plant');save();hud();
  say(PROD[id].e+' '+q+'× '+PROD[id].n+' comprado'+(q>1?'s':'')+' (−'+(F.p*q)+' Koins).');
}
function fertShopHTML(){
  var L=level().l,h='<div class="wrg">';
  FERT.forEach(function(id){
    var F=FBUY[id],P=PROD[id],used=fbUsed(id),left=F.lim-used,lock=L<F.lvl;
    h+='<div class="sc wrc"><div class="wri">'+P.e+'</div><b>'+P.n+'</b><small>🪙 '+F.p+'</small><div class="wrd">'+FERTD[id]+'</div><small>'+(lock?'🔒 Nível '+F.lvl:'Hoje '+used+'/'+F.lim+'<br>Você tem '+fertHave(id))+'</small>'
     +(lock?'':'<div class="wrb"><button class="act" data-buy="'+id+'" data-q="1"'+(left<1||S.coins<F.p?' disabled':'')+'>Comprar</button>'+(F.lim>=5?'<button class="act" data-buy="'+id+'" data-q="5"'+(left<5||S.coins<F.p*5?' disabled':'')+'>×5</button>':'')+'</div>')+'</div>';
  });
  return h+'</div>';
}
/* categorias do menu lateral de cada oficina */
var WSCAT={};
var WSCD={
 moinho:[['all','📋 Todas'],['far','🌾 Farinhas'],['oleo','🫗 Óleos e pastas'],['acu','☕ Açúcar e café'],['out','🕯️ Outros']],
 padaria:[['all','📋 Todas'],['pao','🍞 Pães'],['bolo','🎂 Bolos'],['torta','🥧 Tortas'],['sal','🍕 Salgados'],['doce','🍬 Doces'],['gel','🍯 Geleias'],['beb','☕ Bebidas']],
 queijaria:[['all','📋 Todas'],['q','🧀 Queijos'],['m','🧈 Manteigas']],
 composteira:[['rec','🪱 Adubos'],['isc','🎣 Iscas'],['buy','🛒 Fertilizantes']]
},WSCM={};
[['far','farinha farinha_trigo farinha_arroz farinha_mandioca farinha_centeio fuba fuba_mimoso flocos_aveia'],['oleo','oleo oleo_canola tahine pasta_amendoa'],['acu','acucar cafe_moido po_cacau'],['out','vela'],
 ['pao','pao broa pao_batata pao_alho pao_queijo'],['bolo','bolo bolo_cenoura bolo_banana bolo_chocolate bolo_mel bolo_real bolo_caipira'],['torta','torta torta_maca torta_limao quiche'],['sal','sanduiche sopa pizza pizza_marguerita pastel_queijo omelete_dourada hamburguer cachorro_quente'],
 ['doce','brigadeiro goiabada cocada biscoito_aveia biscoito_gengibre pao_mel doce_petalas'],['gel','geleia geleia_amora geleia_uva geleia_pomar'],['beb','suco cafe_leite cha_camomila cha_mel'],
 ['q','queijo queijo_mel queijo_bufala'],['m','manteiga manteiga_mel manteiga_jersey'],['rec','adubo_simples adubo_rico adubo_dourado adubo_magico'],['isc','isca_frutas isca_larvas isca_especial']].forEach(function(c){c[1].split(' ').forEach(function(id){WSCM[id]=c[0]})});