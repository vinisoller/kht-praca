/* ===== Pesca: o personagem segura a vara de verdade (vara presa nas mãos, braços por IK), 4 skins de vara,
   lançamento pelo lado direito (sem atravessar o corpo), fisgada, recolher girando a manivela e tirar o peixe da água.
   Também vale para os outros jogadores da lagoa (eles veem a sua vara e a sua pose). ===== */
(function(){
/* ---- skins das varas (unidades de voxel do personagem) ---- */
var RSK={
  bambu:  {blank:[0xd8c07a,0xc9b06a],node:0x9a7f3f,tipc:0xb9c46a,grip:0xa27445,grip2:0x7d5631,cap:0x6b4423,seat:0x7a4f2c,reel:0x8a5a2b,reel2:0x5e3b1c,guide:0x6b4a2b,wrap:0x7d5631,line:0xf4f1e6},
  fibra:  {blank:[0xf3f1ea,0xe4e2da],node:null,tipc:0xff6a3d,grip:0x2b2d33,grip2:0x3a3d45,cap:0x1e2026,seat:0x3d7fd1,reel:0x7d93b5,reel2:0x4d607e,guide:0xc9d1dc,wrap:0x3d7fd1,line:0xffffff},
  carbono:{blank:[0x1c1e24,0x2a2d35],node:null,tipc:0xe23b3b,grip:0xc9a27a,grip2:0xb08a62,cap:0x16171b,seat:0xe23b3b,reel:0xd5dbe3,reel2:0x2a2d35,guide:0xd5dbe3,wrap:0xe23b3b,line:0xfff7e8},
  mestre: {blank:[0x2b2f86,0x363ba3],node:null,tipc:0xffe27a,grip:0x7a1f2b,grip2:0x5e1520,cap:0xf2c230,seat:0xf2c230,reel:0xf2c230,reel2:0xb8860b,guide:0xf2c230,wrap:0xf2c230,line:0xffe9a0,gem:0x4fe3d6}
};
var RN=6,RL=96,RH=24,RGRIP=11;   /* segmentos que dobram, comprimento total, cabo (não dobra) */
var MATS={};
function mat(c,em){var k=c+'|'+(em||0);if(!MATS[k])MATS[k]=new THREE.MeshLambertMaterial({color:c,emissive:em?c:0,emissiveIntensity:em||0});return MATS[k]}
function box(g,w,h,d,x,y,z,c,em){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,em));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m}
/* vara montada ao longo de +y; o lado de baixo da vara (onde ficam o molinete e os passadores) é -z */
function rodBuild(id){
  var K=RSK[id]||RSK.bambu,g=new THREE.Group(),i,y;
  /* cabo */
  box(g,3.4,2,3.4,0,1,0,K.cap);
  for(y=2;y<RH;y+=2){var gc=(id==='bambu')?((y/2)%2?K.grip:K.grip2):(id==='carbono'&&y>=9&&y<13?K.cap:K.grip);box(g,3,2,3,0,y+1,0,gc)}
  if(id==='mestre'){box(g,3.8,1,3.8,0,2.5,0,K.cap);box(g,3.6,1,3.6,0,RH-1.5,0,K.cap);box(g,1.6,1.6,1.6,0,-.6,0,K.gem,.9)}
  if(id==='carbono'){box(g,3.3,1,3.3,0,RH-1,0,K.seat)}
  if(id==='fibra'){box(g,3.3,1,3.3,0,RH-1,0,K.seat)}
  /* assento + molinete embaixo (-z) */
  box(g,2.2,6,1.6,0,10,-2.2,K.seat);
  var reel=new THREE.Group();reel.position.set(0,10,-5.6);g.add(reel);
  box(reel,1.2,1.2,3,0,0,1.6,K.reel2);                         /* pé */
  box(reel,4.6,4.6,3.2,0,0,-1.2,K.reel);                       /* corpo */
  box(reel,5.2,1,3.6,0,0,-1.2,K.reel2);                        /* aro */
  var crank=new THREE.Group();crank.position.set(-2.8,0,-1.2);reel.add(crank);   /* manivela do lado esquerdo do pescador (+x) */
  box(crank,.8,1,1,0,0,0,K.reel2);
  var arm=new THREE.Group();crank.add(arm);box(arm,.8,3,.8,-.4,1.5,0,K.reel2);box(arm,1.4,1.4,1.4,-1.1,3,0,id==='mestre'?K.gem:0xf6f1e7,id==='mestre'?.6:0);
  /* parte que dobra */
  var segs=[],par=g,len=(RL-RH)/RN,th0=3,th1=1.3;
  for(i=0;i<RN;i++){
    var s=new THREE.Group();s.position.set(0,i?len:RH,0);par.add(s);segs.push(s);
    var t=th0+(th1-th0)*i/(RN-1),cA=K.blank[i%2];
    box(s,t,len,t,0,len/2,0,(id==='bambu'&&i===RN-1)?K.tipc:cA);
    if(K.node)box(s,t+.6,.9,t+.6,0,.6,0,K.node);                 /* nós do bambu */
    /* passador com amarração */
    box(s,t+.5,1.2,t+.5,0,.7,0,K.wrap);
    box(s,.5,.5,2.2-i*.15,0,.9,-(t/2+1.1-i*.07),K.guide);
    box(s,1.6-i*.12,.5,.5,0,.9,-(t/2+2.1-i*.12),K.guide);
    par=s;
  }
  var tip=new THREE.Object3D();tip.position.set(0,len,0);par.add(tip);
  box(par,1.1,1.1,1.1,0,len,0,K.tipc,id==='mestre'?.5:0);
  return {g:g,segs:segs,tip:tip,crank:crank,reel:reel,K:K,id:id};
}
/* ---- braço por IK (ombro: inclinação + abertura; cotovelo: dobra) ---- */
var A_UP=11,A_FO=13.5;
function rodArmIK(R,n,T){
  var G=R.G,ua=G['uarm'+n],fa=G['farm'+n],S=ua.position;
  var vx=T.x-S.x,vy=T.y-S.y,vz=T.z-S.z,d=Math.hypot(vx,vy,vz),a=A_UP,b=A_FO;
  d=Math.max(Math.abs(a-b)+.5,Math.min(a+b-.2,d));var k=d/Math.hypot(vx,vy,vz);vx*=k;vy*=k;vz*=k;
  var ce=(d*d-a*a-b*b)/(2*a*b),e=Math.acos(Math.max(-1,Math.min(1,ce)));
  var py=-a-b*Math.cos(e),pz=b*Math.sin(e);
  var sg=Math.max(-1,Math.min(1,-vx/py)),gm=Math.asin(sg);
  var y1=py*Math.cos(gm),al=Math.atan2(vz,vy)-Math.atan2(pz,y1);
  ua.rotation.set(al,0,gm);fa.rotation.set(-e,0,0);
}
/* ---- coloca a vara: mão direita no cabo, direção da vara (u), dobra ---- */
var V=THREE.Vector3,_m=new THREE.Matrix4();
function rodPlace(rod,R,H,th,yo,bend,sway,side){
  var u=new V(Math.sin(yo)*Math.cos(th)+(side||0),Math.sin(th),Math.cos(yo)*Math.cos(th)).normalize();
  var up=new V(0,1,0),n=up.clone().sub(u.clone().multiplyScalar(u.y)).normalize(),x=new V().crossVectors(u,n);
  _m.makeBasis(x,u,n);rod.g.quaternion.setFromRotationMatrix(_m);
  var grip=RGRIP;rod.g.position.set(H.x-u.x*grip,H.y-u.y*grip,H.z-u.z*grip);
  for(var i=0;i<RN;i++){var w=(i+1)/RN;rod.segs[i].rotation.set(-bend*w*w*.55,0,(sway||0)*w*.25)}
  return {u:u,n:n,x:x};
}
/* pontos da vara no espaço do tronco */
function rodPt(rod,y,z,xx){var g=rod.g,p=new V(xx||0,y,z||0);p.applyQuaternion(g.quaternion).add(g.position);return p}


function sm(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function mix(a,b,w){return a+(b-a)*w}
function mixV(a,b,w){return new V(mix(a.x,b.x,w),mix(a.y,b.y,w),mix(a.z,b.z,w))}
var D2R=Math.PI/180,HOLD={H:new V(0,11,16.5),th:38*D2R,yo:-.24};
var CASTK=[[0,HOLD.H,HOLD.th,HOLD.yo,0,0,0,0],[.2,new V(-14,13,13),48*D2R,-1.15,-.12,0,0,0],[.44,new V(-19,18,8),76*D2R,-2.64,-.22,-.05,-.2,-.75],[.6,new V(-15,16,15),66*D2R,-1.05,-.05,.06,.5,-.35],[.74,new V(-4,12,19),22*D2R,-.24,.12,.1,.8,0],[1,HOLD.H,HOLD.th,HOLD.yo,0,0,0,0]];
var FISHMS=900;   /* duração do lançamento (a boia sai no chicote, perto dos 60%) */
/* pose de pesca: corpo + vara + braços. ph: hold | nibble | cast | bite | hook | reel | catch */
function fshPose(R,rod,ph,t,T,tt){
  var side=0,H=HOLD.H.clone(),th=HOLD.th,yo=HOLD.yo,bend=0,sway=0,lean=0,twist=0,knee=0,head=-4*D2R,crank=0,cr=false;
  if(ph==='hold'){th+=.025*Math.sin(tt*2.2)}
  else if(ph==='nibble'){th+=.04*Math.sin(tt*14)*(Math.sin(tt*3)>0?1:.2)}
  else if(ph==='cast'){
    var q;for(q=0;q<CASTK.length-1&&t>CASTK[q+1][0];q++);
    var A0=CASTK[q],A1=CASTK[Math.min(q+1,CASTK.length-1)],w=A1[0]>A0[0]?sm((t-A0[0])/(A1[0]-A0[0])):1;
    H=mixV(A0[1],A1[1],w);th=mix(A0[2],A1[2],w);yo=mix(A0[3],A1[3],w);twist=mix(A0[4],A1[4],w);lean=mix(A0[5],A1[5],w);bend=mix(A0[6],A1[6],w);side=mix(A0[7],A1[7],w);
    if(t>.62&&t<.8)bend+=.5*Math.sin((t-.62)/.18*Math.PI);
  }
  else if(ph==='bite'){th+=.05*Math.sin(tt*30);bend=.15+.1*Math.sin(tt*25)}
  else if(ph==='hook'){var w4=sm(t);th=mix(HOLD.th,72*D2R,w4);yo=mix(HOLD.yo,-.3,w4);H=mixV(HOLD.H,new V(-1,15,16),w4);lean=-.12*w4;bend=1.2*w4}
  else if(ph==='reel'){
    var pull=T==null?.55+.45*Math.sin(tt*2.3)*Math.sin(tt*.9+1):Math.min(1,T);
    th=(54+6*Math.sin(tt*1.7))*D2R;H=new V(3,12,15);lean=-.14-.05*pull;knee=.22;
    sway=.8*Math.sin(tt*1.3);yo=-.14+.1*Math.sin(tt*1.3);bend=.7+1.3*pull;crank=tt*9;cr=true;
  }
  else if(ph==='catch'){
    var w5=sm(t/.35);th=mix(54*D2R,62*D2R,w5);yo=mix(-.34,-.3,w5);H=mixV(new V(3,12,15),new V(-1,16,15),w5);lean=mix(-.16,-.04,w5);knee=.22*(1-w5);bend=mix(1.4,.55,w5);head=mix(-4,6,w5)*D2R;
  }
  var p=vxIdlePose(tt);
  if(knee){var l=vxLeg(0,knee,0);p[0]=p[3]=l.h;p[1]=p[4]=l.k}
  p[10]=lean;p[11]=twist;p[12]=head;
  var off=vxApply(R,p);
  rodPlace(rod,R,H,th,yo,bend,sway,side);
  var hl;
  if(cr){rod.crank.rotation.x=crank;var kn=new V(-1.1,3,0);kn.applyAxisAngle(new V(1,0,0),crank);var cp=new V(-2.8,10,-6.8).add(kn);hl=rodPt(rod,cp.y,cp.z,cp.x-1)}
  else{rod.crank.rotation.x=0;hl=rodPt(rod,RGRIP-6,0,0)}
  /* no lançamento a mão esquerda solta a vara enquanto ela vai para trás e volta a segurar no chicote */
  if(ph==='cast'){var lw=1-sm((t-.1)/.12)*(1-sm((t-.6)/.13));if(lw<1)hl=mixV(new V(9,8,9),hl,lw)}
  rodArmIK(R,'R',H);rodArmIK(R,'L',hl);
  return off;
}
/* vara presa no tronco do personagem (troca a skin quando muda a vara equipada ou o boneco é refeito) */
function rodOn(o,R,id){
  if(!o.rod||o.rid!==id){if(o.rod&&o.rod.g.parent)o.rod.g.parent.remove(o.rod.g);o.rod=rodBuild(id);o.rid=id}
  if(o.rod.g.parent!==R.G.upper){if(o.rod.g.parent)o.rod.g.parent.remove(o.rod.g);R.G.upper.add(o.rod.g)}
  o.rod.g.visible=true;o.R=R;return o.rod;
}
function rodOff(o){
  if(o.rod)o.rod.g.visible=false;
  if(o.R){['R','L'].forEach(function(n){var u=o.R.G['uarm'+n];if(u){u.rotation.y=0;u.rotation.z=0}})}
  o.R=null;
}
function tipOf(rod,R){R.root.updateMatrixWorld(true);var p=new V();rod.tip.getWorldPosition(p);return p}
/* peixe pescado = o mesmo modelo de voxel da espécie que nada no lago */
function fishReal(sp){
  if(!LGP.SP[sp])sp='tilapia';
  var C=LGP.SP[sp],k=Math.max(.3,C[4]*2.1),m=new THREE.Mesh(lgpFishGeo(sp),VMAT||(VMAT=new THREE.MeshLambertMaterial({vertexColors:true})));
  m.castShadow=true;m.scale.setScalar(k);m.position.y=-k;
  var inner=new THREE.Group();inner.add(m);inner.rotation.z=Math.PI/2;inner.position.y=-.55*k;
  var w=new THREE.Group();w.add(inner);w.userData.f=inner;return w;
}
function fishShow(o,sp,pos,yaw,t){
  if(!o.fish||o.fsp!==sp){if(o.fish&&o.fish.parent)o.fish.parent.remove(o.fish);o.fish=fishReal(sp);o.fsp=sp;FSH.g.add(o.fish)}
  o.fish.visible=true;o.fish.position.copy(pos);o.fish.rotation.set(Math.sin(t*5)*.12,yaw+Math.PI/2+Math.sin(t*3)*.6,0);o.fish.userData.f.rotation.x=Math.sin(t*13)*.3;
}
function fishHide(o){if(o.fish)o.fish.visible=false}
function rodId(){var r=FSH.d&&FSH.d.rod;return RSK[r]?r:'bambu'}
function waterY(){return PZ.area==='lagoa'?LGWS:0}

/* ---------- jogador local ---------- */
var ME={};FSH.pega=null;   /* peixe saindo da água (não confundir com FSH.cat, o catálogo de missões) */
window.fshCatchStart=function(sp){FSH.pega={sp:sp,t0:performance.now()};fshPres()};
function meActive(){return PZ.on&&FSH.g&&(FSH.st!=='idle'||FSH.pega)}
/* chamado no fim do vxFrame: troca a pose normal pela de pesca */
window.fshPoseLocal=function(R,ts){
  if(!R)return;
  var F=FSH,now=performance.now();
  if(F.pega&&(now-F.pega.t0>1900||PZ.moving)){F.pega=null;fshPres()}
  if(!meActive()){if(ME.R)rodOff(ME);fishHide(ME);return}
  var ph='hold',t=0,T=null,tt=VX.t;
  if(F.pega){ph='catch';t=(now-F.pega.t0)/1000}
  else if(F.st==='cast'){ph='cast';t=Math.min(1,(now-F.t0)/FISHMS)}
  else if(F.st==='wait'){ph=F.nr?'nibble':'hold'}
  else if(F.st==='bite'){ph='bite'}
  else if(F.st==='reel'||F.st==='res'){var e=now-(F.t0r||now);if(e<280){ph='hook';t=e/280}else{ph='reel';T=F.T||0;tt=e/1000}}
  var rod=rodOn(ME,R,rodId());
  var off=fshPose(R,rod,ph,t,T,tt);
  R.root.position.y=off*VXU+PGY;
  ME.ph=ph;ME.t=t;
};
/* chamado no fim do fshFrame: a linha sai da ponta da vara nova; boia no lançamento; peixe pendurado */
window.fshRodPost=function(ts){
  var F=FSH;if(!F.rod)return;F.rod.visible=false;
  var now=performance.now();
  if(ME.R&&ME.rod&&ME.rod.g.visible&&VX.R){
    var tp=tipOf(ME.rod,VX.R),yaw=VX.yaw,b=F.bob.position.clone(),sag=.25;
    if(ME.ph==='cast'){
      var fl=Math.max(0,Math.min(1,(ME.t-.6)/.4)),bt=new V(F.tx,.03+waterY(),F.ty);
      b=fl<=0?tp.clone().add(new V(0,-.25,0)):new V(mix(tp.x,bt.x,fl),mix(tp.y,bt.y,fl)+Math.sin(fl*Math.PI)*1.1,mix(tp.z,bt.z,fl));
      F.bob.position.copy(b);sag=.04;F.rip.visible=fl>=1;
    }
    else if(ME.ph==='hook')sag=.02;
    else if(ME.ph==='reel')sag=.1*(1-(F.T||0));
    if(ME.ph==='catch'){
      var t=ME.t,sw=Math.sin(t*6)*.25*(1-sm(t/1.4)*.5),lift=sm(t/.5),fz=Math.cos(yaw),fx=Math.sin(yaw);
      b=new V(tp.x+fx*.1+Math.cos(yaw)*sw*.5,mix(waterY()+.25,tp.y-.62,lift),tp.z+fz*.1-Math.sin(yaw)*sw*.5);
      fishShow(ME,F.pega.sp,new V(b.x,b.y-.02,b.z),yaw,t);
      F.bob.visible=false;F.rip.visible=false;F.line.visible=true;F.line.material.color.setHex(ME.rod.K.line);
      fshSetLine(F.line,tp.x,tp.y,tp.z,b.x,b.y,b.z,0);
    }else{
      fishHide(ME);F.line.visible=F.bob.visible=true;
      if(!(F.st==='reel'&&F.T>.7))F.line.material.color.setHex(ME.rod.K.line);
      fshSetLine(F.line,tp.x,tp.y,tp.z,b.x,b.y+.1,b.z,sag);
    }
  }else fishHide(ME);
  /* outros jogadores: linha sai da ponta da vara deles */
  Object.keys(PZ.av||{}).forEach(function(id){
    var a=PZ.av[id],o=a.fsR;if(!o||!o.R||!o.rod||!o.rod.g.visible||!a.fsO)return;
    var tp=tipOf(o.rod,a.R);
    if(a.fs&&a.fs.s===3){
      var t=(now-(o.c0||now))/1000,yaw=a.yaw,lift=sm(t/.5),b=new V(tp.x+Math.sin(yaw)*.1,mix(waterY()+.25,tp.y-.62,lift),tp.z+Math.cos(yaw)*.1);
      fishShow(o,a.fs.f||'tilapia',new V(b.x,b.y-.02,b.z),yaw,t);a.fsO.bob.visible=false;a.fsO.line.visible=true;fshSetLine(a.fsO.line,tp.x,tp.y,tp.z,b.x,b.y,b.z,0);
    }else{
      fishHide(o);var bp=a.fsO.bob.position;fshSetLine(a.fsO.line,tp.x,tp.y,tp.z,bp.x,bp.y+.1,bp.z,a.fs&&a.fs.s===2?.05:.3);
    }
    a.fsO.line.material.color.setHex(o.rod.K.line);
  });
};
/* ---------- outros jogadores: pose de pesca com a vara deles ---------- */
window.fshPosePeer=function(a,ts){
  var f=a.fs,R=a.R;if(!R)return;var o=a.fsR||(a.fsR={});
  if(!PZ.on||!f||!(f.s>0)){if(o.R)rodOff(o);fishHide(o);o.c0=0;return}
  a.yt=Math.atan2(f.x-a.x,f.y-a.y);
  var ph=f.s===3?'catch':(f.s===2?'reel':'hold'),now=performance.now();
  if(ph==='catch'&&!o.c0)o.c0=now;if(ph!=='catch')o.c0=0;
  var rod=rodOn(o,R,RSK[f.r]?f.r:'bambu');
  var off=fshPose(R,rod,ph,ph==='catch'?(now-o.c0)/1000:0,ph==='reel'?.6:null,a.t||0);
  R.root.position.y=off*VXU;
};
window.fshRodSkins=function(){return Object.keys(RSK)};
})();
