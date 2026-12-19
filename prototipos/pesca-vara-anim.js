/* ===== Protótipo: personagem pescando segurando a vara + skins das varas ===== */
(function(){
var THREE_=THREE;
/* ---- skins das varas (unidades de voxel do personagem) ---- */
var RSK={
  bambu:  {blank:[0xd8c07a,0xc9b06a],node:0x9a7f3f,tipc:0xb9c46a,grip:0xa27445,grip2:0x7d5631,cap:0x6b4423,seat:0x7a4f2c,reel:0x8a5a2b,reel2:0x5e3b1c,guide:0x6b4a2b,wrap:0x7d5631,line:0xf4f1e6},
  fibra:  {blank:[0xf3f1ea,0xe4e2da],node:null,tipc:0xff6a3d,grip:0x2b2d33,grip2:0x3a3d45,cap:0x1e2026,seat:0x3d7fd1,reel:0x7d93b5,reel2:0x4d607e,guide:0xc9d1dc,wrap:0x3d7fd1,line:0xffffff},
  carbono:{blank:[0x1c1e24,0x2a2d35],node:null,tipc:0xe23b3b,grip:0xc9a27a,grip2:0xb08a62,cap:0x16171b,seat:0xe23b3b,reel:0xd5dbe3,reel2:0x2a2d35,guide:0xd5dbe3,wrap:0xe23b3b,line:0xfff7e8},
  mestre: {blank:[0x2b2f86,0x363ba3],node:null,tipc:0xffe27a,grip:0x7a1f2b,grip2:0x5e1520,cap:0xf2c230,seat:0xf2c230,reel:0xf2c230,reel2:0xb8860b,guide:0xf2c230,wrap:0xf2c230,line:0xffe9a0,gem:0x4fe3d6}
};
var RN=6, RL=96, RH=24;   /* segmentos que dobram, comprimento total, cabo (não dobra) */
var MATS={};
function mat(c,em){var k=c+'|'+(em||0);if(!MATS[k])MATS[k]=new THREE_.MeshLambertMaterial({color:c,emissive:em?c:0,emissiveIntensity:em||0});return MATS[k]}
function box(g,w,h,d,x,y,z,c,em){var m=new THREE_.Mesh(new THREE_.BoxGeometry(w,h,d),mat(c,em));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m}
/* vara montada ao longo de +y; o lado de baixo da vara (onde ficam o molinete e os passadores) é -z */
window.rodBuild=function(id){
  var K=RSK[id]||RSK.bambu,g=new THREE_.Group(),i,y;
  /* cabo */
  box(g,3.4,2,3.4,0,1,0,K.cap);
  for(y=2;y<RH;y+=2){var gc=(id==='bambu')?((y/2)%2?K.grip:K.grip2):(id==='carbono'&&y>=9&&y<13?K.cap:K.grip);box(g,3,2,3,0,y+1,0,gc)}
  if(id==='mestre'){box(g,3.8,1,3.8,0,2.5,0,K.cap);box(g,3.6,1,3.6,0,RH-1.5,0,K.cap);box(g,1.6,1.6,1.6,0,-.6,0,K.gem,.9)}
  if(id==='carbono'){box(g,3.3,1,3.3,0,RH-1,0,K.seat)}
  if(id==='fibra'){box(g,3.3,1,3.3,0,RH-1,0,K.seat)}
  /* assento + molinete embaixo (-z) */
  box(g,2.2,6,1.6,0,10,-2.2,K.seat);
  var reel=new THREE_.Group();reel.position.set(0,10,-5.6);g.add(reel);
  box(reel,1.2,1.2,3,0,0,1.6,K.reel2);                         /* pé */
  box(reel,4.6,4.6,3.2,0,0,-1.2,K.reel);                       /* corpo */
  box(reel,5.2,1,3.6,0,0,-1.2,K.reel2);                        /* aro */
  var crank=new THREE_.Group();crank.position.set(-2.8,0,-1.2);reel.add(crank);   /* manivela do lado esquerdo do pescador (+x) */
  box(crank,.8,1,1,0,0,0,K.reel2);
  var arm=new THREE_.Group();crank.add(arm);box(arm,.8,3,.8,-.4,1.5,0,K.reel2);box(arm,1.4,1.4,1.4,-1.1,3,0,id==='mestre'?K.gem:0xf6f1e7,id==='mestre'?.6:0);
  /* parte que dobra */
  var segs=[],par=g,len=(RL-RH)/RN,th0=3,th1=1.3;
  for(i=0;i<RN;i++){
    var s=new THREE_.Group();s.position.set(0,i?len:RH,0);par.add(s);segs.push(s);
    var t=th0+(th1-th0)*i/(RN-1),cA=K.blank[i%2];
    box(s,t,len,t,0,len/2,0,(id==='bambu'&&i===RN-1)?K.tipc:cA);
    if(K.node)box(s,t+.6,.9,t+.6,0,.6,0,K.node);                 /* nós do bambu */
    /* passador com amarração */
    box(s,t+.5,1.2,t+.5,0,.7,0,K.wrap);
    box(s,.5,.5,2.2-i*.15,0,.9,-(t/2+1.1-i*.07),K.guide);
    box(s,1.6-i*.12,.5,.5,0,.9,-(t/2+2.1-i*.12),K.guide);
    par=s;
  }
  var tip=new THREE_.Object3D();tip.position.set(0,len,0);par.add(tip);
  box(par,1.1,1.1,1.1,0,len,0,K.tipc,id==='mestre'?.5:0);
  return {g:g,segs:segs,tip:tip,crank:crank,reel:reel,K:K,id:id};
};
/* ---- braço por IK (ombro: inclinação + abertura; cotovelo: dobra) ---- */
var A_UP=11,A_FO=13.5;
function armIK(R,n,T){
  var G=R.G,ua=G['uarm'+n],fa=G['farm'+n],S=ua.position;
  var vx=T.x-S.x,vy=T.y-S.y,vz=T.z-S.z,d=Math.hypot(vx,vy,vz),a=A_UP,b=A_FO;
  d=Math.max(Math.abs(a-b)+.5,Math.min(a+b-.2,d));var k=d/Math.hypot(vx,vy,vz);vx*=k;vy*=k;vz*=k;
  var ce=(d*d-a*a-b*b)/(2*a*b),e=Math.acos(Math.max(-1,Math.min(1,ce)));
  var py=-a-b*Math.cos(e),pz=b*Math.sin(e);
  var sg=Math.max(-1,Math.min(1,-vx/py)),gm=Math.asin(sg);
  var y1=py*Math.cos(gm),al=Math.atan2(vz,vy)-Math.atan2(pz,y1);
  ua.rotation.set(al,0,gm);fa.rotation.set(-e,0,0);
  (window.IKERR=window.IKERR||{})[n]=Math.max(0,Math.hypot(T.x-S.x,T.y-S.y,T.z-S.z)-(a+b-.2));
}
window.armIK=armIK;
/* ---- coloca a vara: mão direita no cabo, direção da vara (u), dobra ---- */
var V=THREE_.Vector3,_m=new THREE_.Matrix4();
function rodPlace(F,R,H,th,yo,bend,sway,side){
  var u=new V(Math.sin(yo)*Math.cos(th)+(side||0),Math.sin(th),Math.cos(yo)*Math.cos(th)).normalize();
  var up=new V(0,1,0),n=up.clone().sub(u.clone().multiplyScalar(u.y)).normalize(),x=new V().crossVectors(u,n);
  _m.makeBasis(x,u,n);F.rod.g.quaternion.setFromRotationMatrix(_m);
  var grip=11;F.grip=grip;F.rod.g.position.set(H.x-u.x*grip,H.y-u.y*grip,H.z-u.z*grip);
  for(var i=0;i<RN;i++){var w=(i+1)/RN;F.rod.segs[i].rotation.set(-bend*w*w*.55,0,(sway||0)*w*.25)}
  return {u:u,n:n,x:x};
}
/* pontos da vara no espaço do tronco */
function rodPt(F,y,z,xx){var g=F.rod.g,p=new V(xx||0,y,z||0);p.applyQuaternion(g.quaternion).add(g.position);return p}

/* ---- estado de prévia ---- */
window.PV={on:false,rod:'bambu',t:0,phase:'hold',T:0};
var F={rod:null,cur:null,line:null,bob:null,fish:null,rip:null};
function ensure(R){
  if(F.cur!==PV.rod||!F.rod||F.rod.g.parent!==R.G.upper){
    if(F.rod&&F.rod.g.parent)F.rod.g.parent.remove(F.rod.g);
    F.rod=rodBuild(PV.rod);F.cur=PV.rod;R.G.upper.add(F.rod.g);
    if(F.line)F.line.material.color.setHex(F.rod.K.line);
  }
  if(!F.line){F.line=fshLine();FSH.g.add(F.line);F.bob=fshBob();FSH.g.add(F.bob);F.line.material.color.setHex(F.rod.K.line);
    F.rip=new THREE_.Mesh(new THREE_.RingGeometry(.14,.19,20),new THREE_.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,side:THREE_.DoubleSide,depthWrite:false}));F.rip.rotation.x=-Math.PI/2;FSH.g.add(F.rip);
    }
  if(F.fsp!==(PV.fish||'tilapia')){if(F.fish)FSH.g.remove(F.fish);F.fsp=PV.fish||'tilapia';F.fish=fishReal(F.fsp);FSH.g.add(F.fish);F.fish.visible=false}
}
/* peixinho em voxel para a hora de tirar da água */
function fishVox(){
  var g=new THREE_.Group(),c=0x7f9fb3,c2=0xc6d6df,d=0x4f6f84,s=.026;
  function b(w,h,dd,x,y,z,cc){var m=new THREE_.Mesh(new THREE_.BoxGeometry(w*s,h*s,dd*s),mat(cc));m.position.set(x*s,y*s,z*s);m.castShadow=true;g.add(m)}
  b(4,10,16,0,0,0,c);b(4.2,4,14,0,-3,0,c2);b(2,4,6,0,7,1,d);b(3,8,4,0,0,-10,d);b(3,4,3,0,4,-12,d);b(3,4,3,0,-4,-12,d);b(4.4,2,2,0,2,6.5,0x222222);b(4.6,1,1,0,2.4,6.6,0xffffff);
  var w=new THREE_.Group();g.rotation.x=-Math.PI/2;g.position.y=-8*s;w.add(g);w.userData.f=g;return w;
}
window.fishVox=fishVox;
/* peixe pescado = o mesmo modelo de voxel da espécie que nada no lago (cores e tamanho de cada uma) */
function fishReal(sp){
  var C=(LGP.SP[sp]||LGP.SP.tilapia),k=Math.max(.3,C[4]*2.1),m=new THREE_.Mesh(lgpFishGeo(LGP.SP[sp]?sp:'tilapia'),VMAT||(VMAT=new THREE_.MeshLambertMaterial({vertexColors:true})));
  m.castShadow=true;m.scale.setScalar(k);m.position.y=-k;           /* o modelo vem 1 casa acima do centro */
  var inner=new THREE_.Group();inner.add(m);inner.rotation.z=Math.PI/2;inner.position.y=-.55*k;   /* boca para cima, presa na linha */
  var w=new THREE_.Group();w.add(inner);w.userData.f=inner;w.userData.k=k;return w;
}
window.fishReal=fishReal;
function sm(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function mix(a,b,w){return a+(b-a)*w}
function mixV(a,b,w){return new V(mix(a.x,b.x,w),mix(a.y,b.y,w),mix(a.z,b.z,w))}
/* poses-chave da mão direita (espaço do tronco; x negativo = lado direito do personagem) */
var HOLD={H:new V(0,11,16.5),th:38*Math.PI/180,yo:-.24};
window.fshAnim=function(R){
  ensure(R);
  var side=0,t=PV.t,ph=PV.phase,K=F.rod.K,P=null,H=HOLD.H.clone(),th=HOLD.th,yo=HOLD.yo,bend=0,sway=0,lean=0,twist=0,knee=0,head=-4*Math.PI/180,crank=0,cr=false;
  var yaw=VX.yaw,fx=Math.sin(yaw),fz=Math.cos(yaw);
  var bobT=new V(S.px+fx*3.2,LGWS+.03,S.py+fz*3.2),bob=bobT.clone(),lineOn=true,sag=.25,fishOn=false,rip=0;
  if(ph==='hold'){th+=.025*Math.sin(t*2.2);bob.y+=.015*Math.sin(t*3);rip=.5}
  else if(ph==='cast'){
    /* lançamento por quadros-chave: a vara vai para trás pelo lado direito (longe da cabeça), chicoteia para frente e assenta */
    var u=t,KF=[[0,HOLD.H,HOLD.th,HOLD.yo,0,0,0,0],[.2,new V(-14,13,13),48,-1.15,-.12,0,0,0],[.44,new V(-19,18,8),76,-2.64,-.22,-.05,-.2,-.75],[.6,new V(-15,16,15),66,-1.05,-.05,.06,.5,-.35],[.74,new V(-4,12,19),22,-.24,.12,.1,.8,0],[1,HOLD.H,HOLD.th,HOLD.yo,0,0,0,0]];
    for(var q=0;q<KF.length-1&&u>KF[q+1][0];q++);
    var A0=KF[q],A1=KF[Math.min(q+1,KF.length-1)],w=A1[0]>A0[0]?sm((u-A0[0])/(A1[0]-A0[0])):1;
    function dg(v){return v>3?v*Math.PI/180:v}
    H=mixV(A0[1],A1[1],w);th=mix(dg(A0[2]),dg(A1[2]),w);yo=mix(A0[3],A1[3],w);twist=mix(A0[4],A1[4],w);lean=mix(A0[5],A1[5],w);bend=mix(A0[6],A1[6],w);side=mix(A0[7],A1[7],w);
    if(u>.62&&u<.8)bend+=.5*Math.sin((u-.62)/.18*Math.PI);
    /* boia: sai da ponta no chicote e cai na água */
    var fl=Math.max(0,Math.min(1,(u-.6)/.4));F.fl=fl;sag=.04;rip=fl>=1?1:0;
  }
  else if(ph==='nibble'){th+=.04*Math.sin(t*14)*(Math.sin(t*3)>0?1:.2);bob.y-=.02*Math.max(0,Math.sin(t*9));rip=.8}
  else if(ph==='bite'){
    /* a boia afunda e o personagem dá a fisgada para cima */
    var u4=t;bob.y-=.07*Math.abs(Math.sin(u4*25));rip=1;
    if(u4>.45){var w4=sm((u4-.45)/.2);th=mix(HOLD.th,72*Math.PI/180,w4);yo=mix(HOLD.yo,-.3,w4);H=mixV(HOLD.H,new V(-1,15,16),w4);lean=-.12*w4;bend=1.2*w4*(1-sm((u4-.8)/.2)*.4);sag=.02}
  }
  else if(ph==='reel'){
    /* recolhendo: vara alta e dobrada, corpo para trás, mão esquerda girando a manivela; o peixe puxa para os lados */
    var pull=.55+.45*Math.sin(t*2.3)*Math.sin(t*.9+1);
    th=(54+6*Math.sin(t*1.7))*Math.PI/180;H=new V(3,12,15);lean=-.14-.05*pull;knee=.22;
    sway=.8*Math.sin(t*1.3);yo=-.14+.1*Math.sin(t*1.3);bend=.8+1.2*pull;crank=t*9;cr=true;sag=0;rip=1.2;
    var k2=Math.min(.7,t/4.5);bob=new V(mix(bobT.x,S.px+fx*1.2,k2)+Math.sin(t*1.3)*.35,LGWS+.02,mix(bobT.z,S.py+fz*1.2,k2));fishOn=true;
  }
  else if(ph==='catch'){
    /* tira o peixe da água: vara bem alta, peixe balançando na ponta da linha */
    var w5=sm(t/.35);th=mix(54*Math.PI/180,62*Math.PI/180,w5);yo=mix(-.34,-.3,w5);H=mixV(new V(3,12,15),new V(-1,16,15),w5);lean=mix(-.16,-.04,w5);knee=.22*(1-w5);bend=mix(1.4,.55,w5);head=mix(-4,6,w5)*Math.PI/180;
    rip=0;lineOn=true;
  }
  /* corpo */
  var p=vxIdlePose(VX.t);
  if(knee){var l=vxLeg(0,knee,0);p[0]=p[3]=l.h;p[1]=p[4]=l.k}
  p[10]=lean;p[11]=twist;p[12]=head;
  var off=vxApply(R,p);R.root.position.set(S.px,off*VXU+PGY,S.py);R.root.rotation.y=VX.yaw;
  /* vara e braços */
  rodPlace(F,R,H,th,yo,bend,sway,side);
  var hl;
  if(cr){F.rod.crank.rotation.x=crank;var kn=new V(-1.1,3,0);kn.applyAxisAngle(new V(1,0,0),crank);var cp=new V(-2.8,10,-6.8).add(kn);hl=rodPt(F,cp.y,cp.z,cp.x-1)}
  else{F.rod.crank.rotation.x=0;hl=rodPt(F,F.grip-6,0,0)}
  /* no lançamento a mão esquerda solta a vara enquanto ela vai para trás e volta a segurar no chicote */
  if(ph==='cast'){var lw=1-sm((t-.1)/.12)*(1-sm((t-.6)/.13));if(lw<1){var fr=new V(9,8,9);hl=mixV(fr,hl,lw)}}
  armIK(R,'R',H);armIK(R,'L',hl);
  /* linha e boia */
  R.root.updateMatrixWorld(true);var tp=new V();F.rod.tip.getWorldPosition(tp);
  F.fish.visible=false;
  if(ph==='cast'){var fl2=F.fl||0;if(fl2<=0){bob=tp.clone().add(new V(0,-.25,0))}else{bob=new V(mix(tp.x,bobT.x,fl2),mix(tp.y,bobT.y,fl2)+Math.sin(fl2*Math.PI)*1.1,mix(tp.z,bobT.z,fl2))}}
  if(ph==='catch'){var sw=Math.sin(t*6)*.25*(1-sm(t/1.4)*.5);var lift=sm(t/.5);bob=new V(tp.x+fx*.1+Math.cos(yaw)*sw*.5,mix(LGWS+.25,tp.y-.62,lift),tp.z+fz*.1-Math.sin(yaw)*sw*.5);
    F.fish.visible=true;F.fish.position.set(bob.x,bob.y-.02,bob.z);F.fish.rotation.set(Math.sin(t*5)*.12,yaw+Math.PI/2+Math.sin(t*3)*.6,0);F.fish.userData.f.rotation.x=Math.sin(t*13)*.3}
  if(fishOn&&ph==='reel'){F.fish.visible=false}
  F.bob.visible=lineOn&&ph!=='catch';F.line.visible=lineOn;
  F.bob.position.copy(bob);fshSetLine(F.line,tp.x,tp.y,tp.z,bob.x,bob.y+(ph==='catch'?0:.1),bob.z,sag);
  F.rip.visible=rip>0;if(rip>0){var uu=(t*1000%900)/900;F.rip.position.set(bobT.x+(ph==='reel'?bob.x-bobT.x:0),LGWS+.012,bobT.z+(ph==='reel'?bob.z-bobT.z:0));F.rip.scale.setScalar((.6+uu*1.6)*rip);F.rip.material.opacity=.6*(1-uu)}
  if(F.rod.K.gem){}
};
/* vitrine: as 4 varas deitadas lado a lado */
window.rodShow=function(x,y){var L=[];['bambu','fibra','carbono','mestre'].forEach(function(id,i){var r=rodBuild(id),w=new THREE_.Group();r.g.rotation.y=-Math.PI/2;w.add(r.g);w.scale.setScalar(VXU*1.5);w.rotation.set(0,Math.PI/4,-Math.PI/2);w.position.set(x-1.0+i*.5,1.1,y+1.0+i*.5);FSH.g.add(w);L.push(r)});return L.length};
/* gancho: depois da pose normal do personagem, aplica a de pesca */
var _vf=vxFrame;
/* checagem: menor folga entre a vara e a cabeça/tronco (em unidades de voxel; negativo = atravessou) */
window.rodClear=function(R){
  R.root.updateMatrixWorld(true);var up=R.G.upper,inv=new THREE_.Matrix4().getInverse(up.matrixWorld),boxes=[];
  [R.G.head,up].forEach(function(gr){gr.children.forEach(function(m){if(!m.isMesh)return;m.geometry.computeBoundingBox();var b=m.geometry.boundingBox.clone().applyMatrix4(new THREE_.Matrix4().multiplyMatrices(inv,m.matrixWorld));boxes.push(b)})});
  var worst=1e9,pts=[],wh='';
  function smp(o,y0,y1,nm){for(var k=0;k<=6;k++){var p=new V(0,y0+(y1-y0)*k/6,0).applyMatrix4(o.matrixWorld).applyMatrix4(inv);p.nm=nm+':'+Math.round(y0+(y1-y0)*k/6);pts.push(p)}}
  smp(F.rod.g,0,RH,'cabo');var len=(RL-RH)/RN;F.rod.segs.forEach(function(sg,i){smp(sg,0,len,'s'+i)});
  pts.forEach(function(p){boxes.forEach(function(b,bi){var dx=Math.max(b.min.x-p.x,0,p.x-b.max.x),dy=Math.max(b.min.y-p.y,0,p.y-b.max.y),dz=Math.max(b.min.z-p.z,0,p.z-b.max.z),d=Math.hypot(dx,dy,dz);
    if(d===0){d=-Math.min(p.x-b.min.x,b.max.x-p.x,p.y-b.min.y,b.max.y-p.y,p.z-b.min.z,b.max.z-p.z)}if(d<worst){worst=d;wh=p.nm+(bi===0?' cabeça':' tronco')}})});
  return worst.toFixed(1)+' '+wh;
};
window.vxFrame=vxFrame=function(ts,dt,moving,fx,fz){_vf(ts,dt,moving,fx,fz);if(PV.on&&VX.R){try{fshAnim(VX.R)}catch(e){console.error(e)}}};
})();
