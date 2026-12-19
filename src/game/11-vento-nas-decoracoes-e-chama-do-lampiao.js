/* ===== Vento nas decorações e chama do lampião ===== */
/* ===== Vento nas decorações e lampião (parte pura) =====
   WINDY: amplitude do balanço (unidades do mundo) na ponta mais alta de cada modelo. windSw: atributo sw = amp·(y/ymax)^1.6 por vértice.
   WINDSH: trecho de GLSL após begin_vertex; o vento é em coordenadas do mundo (convertido p/ o espaço do objeto), com fase própria por objeto. */
var WINDY={flores:.07,girassol:.09,margarida:.07,tulipas:.07,lavanda:.07,rosas:.06,arvore:.05,pinheiro:.035,cerejeira:.05,espantalho:.04,espantalho2:.04,espantalho3:.04};
function windSw(P,amp){
  var n=P.length/3,ym=.0001,i;
  for(i=1;i<P.length;i+=3)if(P[i]>ym)ym=P[i];
  var S=new Float32Array(n);
  for(i=0;i<n;i++){var y=P[i*3+1];S[i]=y>0?amp*Math.pow(y/ym,1.6):0}
  return S;
}
var WINDSH='float wph=modelMatrix[3].x*1.7+modelMatrix[3].z*1.3;float wg=.6+.4*sin(uT*1.0472+wph*.2);'
+'vec3 wd=vec3(sin(uT*2.0944+wph)*.9+.35,0.,cos(uT*1.5708+wph*1.3)*.5)*uA*wg*sw;'
+'transformed+=vec3(dot(wd,modelMatrix[0].xyz),dot(wd,modelMatrix[1].xyz),dot(wd,modelMatrix[2].xyz))/length(modelMatrix[0].xyz);';
/* ---- lampião: brilho da chama (periódico em 12 s) e halo + poça de luz desenhados no canvas 2D, por cima do escurecimento ---- */
function lampFl(t,ph){return .93+.07*Math.sin(t*6.8068+ph)+.05*Math.sin(t*11.519+ph*2.3)+.025*Math.sin(t*17.802+ph*.7)}
var LAMPG=null;
function lampGlow(){
  if(LAMPG)return LAMPG;
  var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,236,170,.95)');g.addColorStop(.3,'rgba(255,200,95,.42)');g.addColorStop(.65,'rgba(255,160,50,.1)');g.addColorStop(1,'rgba(255,140,40,0)');
  x.fillStyle=g;x.fillRect(0,0,64,64);LAMPG=c;return c;
}
/* lamps: [{x,y,z,ph}] (y = altura da lanterna); night 0..1 */
function lampDraw(cx,t,lamps,night,proj,sc){
  if(night<.02||!lamps.length)return;
  var gl=lampGlow();cx.globalCompositeOperation='lighter';
  for(var i=0;i<lamps.length;i++){
    var L=lamps[i],k=night*lampFl(t,L.ph),p0=proj(L.x,0,L.z),p1=proj(L.x+.7071,0,L.z-.7071),p2=proj(L.x+.7071,0,L.z+.7071);
    var unit=Math.abs(p1[0]-p0[0])||1,ratio=Math.abs(p2[1]-p0[1])/unit,R=1.35*unit,pw=L.pool==null?1:L.pool;
    /* poça de luz no chão (elipse em perspectiva isométrica) */
    if(pw>0){cx.save();cx.translate(p0[0],p0[1]);cx.scale(1,ratio);cx.globalAlpha=Math.min(1,.26*k*pw);cx.drawImage(gl,-R,-R,R*2,R*2);cx.restore()}
    /* halo e ponto de chama na lanterna */
    var p=proj(L.x,L.y,L.z);
    if(L.fire){var hf=.3*unit*(.9+.2*k);cx.globalAlpha=Math.min(1,.28*k);cx.drawImage(gl,p[0]-hf,p[1]-hf,hf*2,hf*2);continue}
    var h=.62*unit*(.9+.2*k);
    cx.globalAlpha=Math.min(1,.8*k);cx.drawImage(gl,p[0]-h,p[1]-h,h*2,h*2);
    var d=.13*unit*(.9+.15*k);cx.globalAlpha=Math.min(1,.9*k);cx.drawImage(gl,p[0]-d,p[1]-d,d*2,d*2);
  }
  cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
}
/* adaptador three do vento (material compartilhado com deslocamento no vértice) e da chama do lampião (material sem luz por lampião + brilho no canvas 2D) */
var WIND={uT:{value:0},uA:{value:0},mat:null},LAMPL=[];
function windMat(){
  if(WIND.mat)return WIND.mat;
  var m=new THREE.MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile=function(sh){
    sh.uniforms.uT=WIND.uT;sh.uniforms.uA=WIND.uA;
    sh.vertexShader='uniform float uT;uniform float uA;attribute float sw;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+WINDSH);
  };
  WIND.mat=m;return m;
}
function lampReg(g,d,o){
  var l=g.userData&&g.userData.lamp;
  if(l){l.x=d.x+o.w/2;l.z=d.y+o.h/2;l.ph=((d.x*7+d.y*13)%17)*.37;LAMPL.push(l)}
}
function lampNight(){return Math.max(0,Math.min(1,(.8-LUM)/.14))}
function windStep(ts,dt){
  var tg=cfg('wind')?1+Math.min(1,RAIN.int*2)*1.1:0,u=WIND.uA,t=ts/1000,i;
  u.value=Math.abs(tg-u.value)<.002?tg:u.value+(tg-u.value)*Math.min(1,dt*3);
  WIND.uT.value=t;
  var lo=cfg('lamp'),nt=lo?lampNight():0;
  for(i=0;i<LAMPL.length;i++){var l=LAMPL[i];l.mat.color.setScalar(1-(1-Math.min(1,.55+.45*lampFl(t,l.ph)))*nt)}
}
function dvxMesh(id){
  var g=new THREE.Group(),D=DVX[id];
  if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
  var m=new THREE.Mesh(dvxGeo(id),WINDY[id]?windMat():VMAT);m.castShadow=true;m.receiveShadow=true;g.add(m);
  if(D.parts){
    var dp={};
    D.parts.forEach(function(pt,pi){
      var lam=id==='lampiao'&&pt.n==='luz',lm=lam?new THREE.MeshBasicMaterial({vertexColors:true}):VMAT,pm=new THREE.Mesh(dvxPartGeo(id,pi),lm),pg=new THREE.Group();if(lam)g.userData.lamp={mat:lm,x:0,y:2.05,z:0,ph:0};pm.castShadow=true;pm.receiveShadow=true;
      pg.position.set((pt.pv[0]-D.c[0])*D.u,pt.pv[1]*D.u,(pt.pv[2]-D.c[1])*D.u);pg.add(pm);g.add(pg);dp[pt.n]=pg;
    });
    g.userData.dp=dp;
  }
  if(DNS[id]&&D.o)dnAttach(id,g);
  return g;
}
function decoMesh(id,dd){
  if(typeof DK2!=='undefined'&&DK2&&DK2[id])return dk2Mesh(id,dd);
  if(isPath(id))return dkPathMesh(id,dd);
  if(isFence(id)&&id!=='cerca')return fenceMeshV(id,-99,-99,(dd&&dd.r)||0,null);
  if(isGate(id)&&id!=='porteira')return gateBuildV(id,new THREE.Group(),0,0);
  if(DECO[id]&&DECO[id].trophy)return trophyMesh(id);
  if(DVX[id])return dvxMesh(id);
  if(BMD[id]&&!BLD[id])return voxMesh(id,vLevel(id,dd));
  var g=new THREE.Group(),B=THREE.BoxGeometry,C=THREE.CylinderGeometry;
  if(id==='casa'){g.add(mesh(new B(1.9,1.2,1.7),0xf1e0b8,0,.6,0));var r=mesh(new THREE.ConeGeometry(1.7,1,4),0xc0392b,0,1.7,0);r.rotation.y=Math.PI/4;g.add(r);g.add(mesh(new B(.4,.7,.05),0x6e4524,.3,.35,.88))}
  if(id==='casacampo'){var q=new THREE.ConeGeometry(1.1,1,4);q.rotateY(Math.PI/4);q.scale(1.95,1,1.25);g.add(mesh(new B(2.8,1.1,1.8),0xc9785a,0,.55,0));g.add(mesh(q,0x6b6b78,0,1.6,0));g.add(mesh(new B(.4,.7,.05),0x6e4524,-.6,.35,.92));g.add(mesh(new B(.35,.5,.05),0x8fd0f0,.7,.65,.92));g.add(mesh(new B(.3,.6,.3),0x8a5a33,.9,1.55,0))}
  if(id==='casagrande'){var q2=new THREE.ConeGeometry(2.2,1.2,4);q2.rotateY(Math.PI/4);g.add(mesh(new B(2.8,1.8,2.8),0xf4f1ea,0,.9,0));g.add(mesh(q2,0x2f6fd0,0,2.4,0));g.add(mesh(new B(.5,.9,.05),0x6e4524,0,.45,1.42));[-.8,.8].forEach(function(x){g.add(mesh(new B(.4,.45,.05),0x8fd0f0,x,.75,1.42));g.add(mesh(new B(.4,.45,.05),0x8fd0f0,x,1.45,1.42))});g.add(mesh(new B(.35,.8,.35),0x8a5a33,1,2.5,.6))}
  if(id==='galpao'){
    g.add(mesh(new B(2.8,1,1.7),0x8a95a5,0,.5,0));
    var gq=new THREE.ConeGeometry(1.1,.8,4);gq.rotateY(Math.PI/4);gq.scale(1.8,1,1.12);g.add(mesh(gq,0x44506a,0,1.4,0));
    g.add(mesh(new B(1.1,.8,.05),0x6e4524,0,.4,.88));
    g.add(mesh(new B(1.1,.05,.07),0xf2d36a,0,.84,.9));
    [-1.05,1.05].forEach(function(x){g.add(mesh(new B(.4,.35,.05),0x8fd0f0,x,.6,.88))});
    g.add(mesh(new B(.35,.3,.35),0xb98a55,1.1,.15,1.1));g.add(mesh(new B(.3,.25,.3),0xc9a06a,.8,.12,1.15));
    return g;
  }
  if(id==='colmeia'){
    g.add(mesh(new B(.5,.1,.5),0x8a5a33,0,.05,0));
    [[.0,.18,.36,0xf2c230],[.0,.38,.34,0xe8b020],[.0,.56,.32,0xf2c230]].forEach(function(t){g.add(mesh(new B(t[2],.18,t[2]),t[3],t[0],t[1]+.1,0))});
    g.add(mesh(new B(.4,.06,.4),0x8a5a33,0,.8,0));
    g.add(mesh(new B(.1,.04,.02),0x3b2a14,0,.3,.19));
    var bg=new THREE.Group();bg.position.set(0,.62,0);
    [[.34,0],[-.2,.28],[-.2,-.28]].forEach(function(b){bg.add(mesh(new THREE.SphereGeometry(.045,6,5),0x2a2a2a,b[0],0,b[1]));bg.add(mesh(new THREE.SphereGeometry(.035,6,5),0xffd93b,b[0],.03,b[1]))});
    g.add(bg);HIVEB.push({g:bg,d:null});
    return g;
  }
  if(id==='composteira'){
    g.add(mesh(new B(2.8,.6,1.7),0x8a5a33,0,.3,0));
    g.add(mesh(new B(1.2,.12,1.3),0x4a3322,-.7,.62,0));g.add(mesh(new B(1.2,.12,1.3),0x5b7a2f,.7,.62,0));
    [[-.7,0x6b4a2b],[.7,0x7da03a]].forEach(function(c){g.add(mesh(new THREE.SphereGeometry(.38,10,8),c[1],c[0],.78,.1))});
    [-1.35,0,1.35].forEach(function(x){g.add(mesh(new B(.1,1.1,.1),0x6e4524,x,.9,-.8))});
    g.add(mesh(new B(2.9,.08,.5),0x6e4524,0,1.45,-.65));
    g.add(mesh(new B(.5,.5,.05),0x3aa648,-1.0,.5,.88));
    return g;
  }
  if(id==='moinho'){
    g.add(mesh(new C(.6,.85,1.5,10),0xeadfc4,0,.75,0));
    g.add(mesh(new THREE.ConeGeometry(.78,.7,10),0xa0522d,0,1.85,0));
    g.add(mesh(new B(.35,.6,.05),0x6e4524,0,.3,.8));
    var bl=new THREE.Group();bl.position.set(0,1.4,.72);
    [0,Math.PI/2].forEach(function(a){var b=mesh(new B(.12,1.8,.04),0xb98a55,0,0,0);b.rotation.z=a+Math.PI/4;bl.add(b)});
    bl.add(mesh(new C(.09,.09,.14,8),0x6e4524,0,0,0));g.add(bl);MILLBL.push(bl);
    return g;
  }
  if(id==='queijaria'){
    g.add(mesh(new B(2.8,1.0,1.7),0xf7ecc8,0,.5,0));
    var qq=new THREE.ConeGeometry(1.1,.8,4);qq.rotateY(Math.PI/4);qq.scale(1.8,1,1.12);g.add(mesh(qq,0x3f6fb5,0,1.4,0));
    g.add(mesh(new B(.5,.8,.05),0x6e4524,-.7,.4,.88));
    g.add(mesh(new B(1,.5,.05),0x8fd0f0,.5,.5,.88));
    g.add(mesh(new B(1.3,.08,.5),0xf2c230,.5,.95,1.05));
    [[1.05,1.2],[1.35,1.15]].forEach(function(c){g.add(mesh(new C(.2,.2,.14,14),0xf2c230,c[0],.08,c[1]))});
    g.add(mesh(new C(.2,.2,.14,14),0xf7d65a,1.2,.22,1.18));
    return g;
  }
  if(id==='lagop'){
    /* Lago de pesca em blocos (voxel), 3 níveis: 5×4 · 6×5 · 7×6 casas (modelo em lagopVox) */
    var LV=Math.max(1,Math.min(3,+(dd&&dd.lv)||1));
    function rr(i){var v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
    if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
    var vm=new THREE.Mesh(voxGeo(lagopVox(LV),'lagop'+LV),VMAT);vm.castShadow=true;vm.receiveShadow=true;g.add(vm);
    /* ondas e brilhos na água */
    var RP=[[.3,.2],[-.7,-.3],[1.0,-.6],[.2,.85]].slice(0,1+LV),sc=((4+LV)/2-.6)/1.9;
    RP.forEach(function(pt,n){
      var rings=[],sparks=[];
      for(var q1=0;q1<3;q1++){var rg=new THREE.Mesh(new THREE.RingGeometry(.88,1,36),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));rg.rotation.x=-Math.PI/2;rg.position.set(pt[0]*sc,.2,pt[1]*sc);rg.renderOrder=3;g.add(rg);rings.push(rg)}
      for(var q2=0;q2<10;q2++){var a2=rr(q2+40+n*20)*6.283,r2=Math.sqrt(rr(q2+50+n*20))*.8;var sp=new THREE.Mesh(new THREE.PlaneGeometry(.19,.19),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));sp.rotation.x=-Math.PI/2;sp.position.set((pt[0]+Math.cos(a2)*r2*1.5)*sc,.2,(pt[1]+Math.sin(a2)*r2*1.2)*sc);sp.renderOrder=3;g.add(sp);sparks.push({m:sp,ph:rr(q2+60+n*20)*6.283})}
      WATERA.push({rings:rings,sparks:sparks});
    });
    return g;
  }
  if(id==='peixaria')return peixMesh(vLevel(id,dd));
  if(id==='peixaria'){
    g.add(mesh(new B(2.8,1.05,1.7),0xcfe6ee,0,.52,0));
    var fq=new THREE.ConeGeometry(1.1,.8,4);fq.rotateY(Math.PI/4);fq.scale(1.8,1,1.12);g.add(mesh(fq,0x2f7fa8,0,1.45,0));
    g.add(mesh(new B(.5,.8,.05),0x6e4524,.7,.4,.88));
    g.add(mesh(new B(1,.5,.05),0x8fd0f0,-.55,.5,.88));
    g.add(mesh(new B(1.3,.08,.5),0x3a9bc4,-.55,.95,1.05));
    g.add(mesh(new B(.95,.3,.06),0xf2c230,.05,1.2,.9));
    [[1.1,1.2,0x8a5a33],[1.4,1.12,0xa5733f]].forEach(function(c){g.add(mesh(new B(.28,.2,.28),c[2],c[0],.1,c[1]))});
    g.add(mesh(new C(.17,.17,.3,12),0x6e8fa5,-1.15,.15,1.2));
    return g;
  }
  if(id==='padaria'){
    g.add(mesh(new B(2.8,1.05,1.7),0xf2d29a,0,.52,0));
    var pq=new THREE.ConeGeometry(1.1,.8,4);pq.rotateY(Math.PI/4);pq.scale(1.8,1,1.12);g.add(mesh(pq,0xb5532a,0,1.45,0));
    g.add(mesh(new B(.3,.7,.3),0x8a5a33,.9,1.6,-.35));
    g.add(mesh(new B(.5,.8,.05),0x6e4524,.7,.4,.88));
    g.add(mesh(new B(1.3,.08,.5),0xd62839,-.5,.95,1.05));
    g.add(mesh(new B(1,.5,.05),0x8fd0f0,-.5,.5,.88));
    return g;
  }
  if(BLD[id])return bodyMesh(id,1);
  if(id==='lago'){
    function rr(i){var v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
    g.add(mesh(new C(1.16,1.2,.05,26),0x7f858b,0,.025,0));
    g.add(mesh(new C(1.02,1.02,.07,26),0x3b8fcb,0,.05,0));
    g.add(mesh(new C(.8,.8,.075,22),0x52aee3,0,.05,0));
    g.add(mesh(new C(.5,.5,.08,18),0x6cc3f0,0,.05,0));
    for(var i=0;i<14;i++){var a=i/14*6.283+rr(i)*.25,r0=1.1+rr(i+9)*.08;var st=mesh(new B(.2+rr(i+3)*.14,.1+rr(i+5)*.08,.16+rr(i+7)*.1),[0x8d9399,0x9aa0a6,0x7a8087][i%3],Math.cos(a)*r0,.07,Math.sin(a)*r0);st.rotation.y=-a;g.add(st)}
    [[.38,.22],[-.42,-.28],[.12,-.58],[-.2,.5]].forEach(function(p,k){var lp=mesh(new C(.15+.02*k,.15+.02*k,.015,10),0x4a9a38,p[0],.09,p[1]);g.add(lp);if(k%2===0)g.add(mesh(new THREE.SphereGeometry(.05,8,6),k?0xffffff:0xf4a6c8,p[0]+.02,.12,p[1]))});
    [[.92,-.5],[-.95,.45],[.3,.95]].forEach(function(p,k){for(var j=0;j<4;j++){var ex=p[0]+(rr(k*5+j)-.5)*.2,ez=p[1]+(rr(k*5+j+2)-.5)*.2,hh=.55+rr(k+j)*.3;g.add(mesh(new C(.025,.03,hh,5),0x6a8f3a,ex,.1+hh/2,ez));g.add(mesh(new C(.04,.04,.14,6),0x6e4524,ex,.1+hh,ez))}});
    var rings=[],sparks=[];
    for(var q=0;q<3;q++){var rg=new THREE.Mesh(new THREE.RingGeometry(.88,1,36),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));rg.rotation.x=-Math.PI/2;rg.position.y=.1;rg.renderOrder=3;g.add(rg);rings.push(rg)}
    for(var q2=0;q2<16;q2++){var a2=rr(q2+40)*6.283,r2=Math.sqrt(rr(q2+50))*.85;var sp=new THREE.Mesh(new THREE.PlaneGeometry(.19,.19),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));sp.rotation.x=-Math.PI/2;sp.position.set(Math.cos(a2)*r2,.105,Math.sin(a2)*r2);sp.renderOrder=3;g.add(sp);sparks.push({m:sp,ph:rr(q2+60)*6.283})}
    WATERA.push({rings:rings,sparks:sparks});
  }
  if(id==='cerca'){g.add(mesh(new B(.9,.08,.08),0xb98a55,0,.3,0));g.add(mesh(new B(.9,.08,.08),0xb98a55,0,.5,0));[-.4,.4].forEach(function(x){g.add(mesh(new B(.1,.65,.1),0x8a5a33,x,.32,0))})}
  if(id==='porteira')gateBuild(g,0,0);
  return g;
}
var DG=[],WATERA=[];
var SCLD={porteira:1,composteira:1.02,colmeia:1.5,lago:1,cerca:1,flores:1,girassol:1,margarida:1,tulipas:1,lavanda:1,rosas:1,arvore:1,pinheiro:1,cerejeira:1,espantalho:1,espantalho2:1,espantalho3:1,poco:1,banco:1,feno:1,carrinho:1,barril:1,caixotes:1,lenha:1,aboboras:1,correio:1,placa:1,bebedouro:1,piquenique:1,fonte:1,lampiao:1},SCLA=1.7,SCLT=2,SCLB=1.7;for(var bk in BMS)SCLD[bk]=BMS[bk];
var DOFF={colmeia:[.07,0]};
function offWrap(id,g){var o=DOFF[id];if(!o)return g;var w=new THREE.Group();g.position.set(-o[0],0,-o[1]);w.add(g);return w}
function SCL(id){if(typeof ANIMALS!=='undefined'&&ANIMALS&&ANIMALS[id])return SCLA;if(id in SCLD)return SCLD[id];return SCLB}
var DHIT={poco:.42,lampiao:.17};
var OLDFP2={piquenique:[1,1],fonte:[1,1]};
var OLDFP={galpao:[3,2],moinho:[2,2],padaria:[3,2],queijaria:[3,2],composteira:[3,2],galinheiro:[2,2],chiqueiro:[3,2],celeiro:[3,3],casa:[2,2],casacampo:[3,2],casagrande:[3,3]};
function migrateFP(){
  var OM=S.fpv===3?OLDFP2:Object.assign({},OLDFP,OLDFP2);S.fpv=4;var chg=S.deco.filter(function(d){return OM[d.id]});if(!chg.length)return;
  var occ={};function mark(x,y,w,h,v){for(var i=0;i<w;i++)for(var j=0;j<h;j++){var k=(x+i)+','+(y+j);if(v)occ[k]=1;else delete occ[k]}}
  function sz(d,old){var b=old&&OM[d.id]?{w:OM[d.id][0],h:OM[d.id][1]}:{w:DECO[d.id].w,h:DECO[d.id].h};return (d.r||0)%2?{w:b.h,h:b.w}:b}
  S.plots.forEach(function(p){occ[p.x+','+p.y]=1});
  for(var k in BLOCK)occ[k]=1;
  S.deco.forEach(function(d){var z=sz(d,true);mark(d.x,d.y,z.w,z.h,1)});
  chg.forEach(function(d){
    var o=sz(d,true),n=sz(d,false);mark(d.x,d.y,o.w,o.h,0);
    var cx=d.x+o.w/2,cy=d.y+o.h/2,bx0=Math.round(cx-n.w/2),by0=Math.round(cy-n.h/2),best=null,bd=1e9;
    function ok(x,y){if(x<0||y<0||x+n.w>W||y+n.h>H)return false;for(var i=0;i<n.w;i++)for(var j=0;j<n.h;j++)if(occ[(x+i)+','+(y+j)])return false;return true}
    for(var r=0;r<=30&&!best;r++){
      for(var dx=-r;dx<=r;dx++)for(var dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;var x=bx0+dx,y=by0+dy;if(ok(x,y)){var dd=dx*dx+dy*dy;if(dd<bd){bd=dd;best=[x,y]}}}
    }
    if(best){d.x=best[0];d.y=best[1]}
    mark(d.x,d.y,n.w,n.h,1);
  });
  S.animals.forEach(function(a){
    var inside=S.deco.some(function(d){var z=sz(d,false);return a.x>=d.x&&a.x<d.x+z.w&&a.y>=d.y&&a.y<d.y+z.h});
    if(!inside)return;
    var bestA=null,bdA=1e9;for(var x=0;x<W;x++)for(var y=0;y<H;y++){if(occ[x+','+y])continue;var dd=(x-a.x)*(x-a.x)+(y-a.y)*(y-a.y);if(dd<bdA){bdA=dd;bestA=[x,y]}}
    if(bestA){a.x=bestA[0];a.y=bestA[1]}
  });
  S.px=Math.min(W-1,S.px);
  try{save()}catch(e){}
}
function shrinkComp(){
  S.fpv=3;
  S.deco.forEach(function(d){if(d.id!=='composteira')return;var odd=(d.r||0)%2,ow=odd?3:5,oh=odd?5:3,nw=odd?2:3,nh=odd?3:2;d.x=Math.round(d.x+ow/2-nw/2);d.y=Math.round(d.y+oh/2-nh/2)});
  try{save()}catch(e){}
}
function rebuildDeco(){if(S.fpv===2)shrinkComp();if(S.fpv!==4)migrateFP();COLR=null;WATERA=[];DANI=[];LAMPL=[];WINB=[];if(typeof WINQ!=='undefined'){WINQ.q=[];WINQ.dirty=1}DG.forEach(function(g){scene.remove(g)});DG=[];BA=[];MILLBL=[];HIVEB=[];S.deco.forEach(function(d){try{var o=fp(d),g=isFence(d.id)?fenceMesh(d.x,d.y,d.r||0,d,d.id):isGate(d.id)?gateMesh(d.x,d.y,d.r||0,d,d.open,d.id):offWrap(d.id,dnTrack(BLD[d.id]?buildingMesh(d):decoMesh(d.id,d)));if(d.id==='colmeia'&&HIVEB.length)HIVEB[HIVEB.length-1].d=d;if(g.userData)g.userData.dd=d;if(!isFence(d.id)&&!isGate(d.id)){g.rotation.y=-(d.r||0)*Math.PI/2;g.scale.setScalar(SCL(d.id))}g.position.set(d.x+o.w/2,0,d.y+o.h/2);scene.add(g);DG.push(g);lampReg(g,d,o)}catch(e){try{reportErr(e)}catch(_){}}})}
var ghost=new THREE.Mesh(new THREE.BoxGeometry(1,.3,1),new THREE.MeshBasicMaterial({color:0x44dd55,transparent:true,opacity:.5}));ghost.visible=false;scene.add(ghost);
var TG={};
var TGO={};
function buildTrees(){
  COLR=null;
  for(var k in TG)scene.remove(TG[k]);
  TG={};TGO={};
  TREES.forEach(function(t){delete BLOCK[t[0]+','+t[1]]});
  (window.TBK||[]).forEach(function(k){delete BLOCK[k]});window.TBK=[];
  TREES.forEach(function(t){
    var ok=t[0]+','+t[1],k=(t[0]+S.tox)+','+(t[1]+S.toy);
    if(S.rem.indexOf(ok)>-1)return;
    BLOCK[k]=1;TBK.push(k);TGO[k]=ok;
    var g=new THREE.Group(),pm=new THREE.Mesh(pineVox((t[0]*7+t[1]*13)%4),VMAT||(VMAT=new THREE.MeshLambertMaterial({vertexColors:true})));pm.castShadow=true;pm.receiveShadow=true;g.add(pm);
    g.scale.setScalar(SCLT);g.position.set(t[0]+S.tox+.5,0,t[1]+S.toy+.5);scene.add(g);TG[k]=g;
  });
}
buildTrees();
/* pinheiro em blocos (voxel), 4 variações de tom e altura; usa a mesma montagem das construções (com sombra nos cantos) */
function pineVox(v){
  var key='pinev'+v;if(GEOC[key])return GEOC[key];
  var G=[[0x34973f,0x45b04f],[0x2f8f3a,0x3fa848],[0x3a9c43,0x4cb655],[0x2d8838,0x41aa4b]][v],a=[],q=1000;
  function B(x0,x1,y0,y1,z0,z1,c){a.push(Math.round(x0*q),Math.round(x1*q),Math.round(y0*q),Math.round(y1*q),Math.round(z0*q),Math.round(z1*q),c,0,0,0)}
  var hs=1+(v%2)*.08;
  B(-.1,.1,0,.5,-.1,.1,0x6e4524);B(-.12,.12,0,.08,-.12,.12,0x5a381c);
  var T=[[.42,.5,.22],[.68,.42,.2],[.92,.33,.18],[1.14,.24,.16],[1.33,.15,.14]];
  T.forEach(function(t,i){var y=t[0]*hs,w=t[1],h=t[2]*hs,c=G[i%2];
    B(-w,w,y,y+h*.55,-w,w,c);B(-w*.72,w*.72,y+h*.55,y+h,-w*.72,w*.72,G[(i+1)%2]);
    /* pontas das galhadas saindo nos lados */
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d,k){if((i+k+v)%2)return;var e=w+.05;B(d[0]?d[0]*w:-.08,d[0]?d[0]*e:.08,y,y+.07,d[1]?d[1]*w:-.08,d[1]?d[1]*e:.08,c)})});
  B(-.05,.05,1.47*hs,1.6*hs,-.05,.05,G[1]);
  return voxGeo(a,key);
}

/* plantas */
var CAMDIR=new THREE.Vector3(12,11,12).normalize();
var PM={},PTXC={},PK=Math.SQRT2/48;
function ptx(src){if(!PTXC[src]){var t=new THREE.TextureLoader().load(src);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;PTXC[src]=t}return PTXC[src]}
/* Prévias da loja: renderizadas dos modelos 3D reais (construções e animais) */
var BPRV={"porteira":[115,112,"@@IMG:img-24.webp@@"],"peixaria":[128,112,"@@IMG:img-25.webp@@"],"galinha": [87, 112, "@@IMG:img-26.webp@@"], "vaca": [112, 112, "@@IMG:img-27.webp@@"], "porco": [113, 112, "@@IMG:img-28.webp@@"], "ovelha": [110, 112, "@@IMG:img-29.webp@@"], "colmeia": [79, 112, "@@IMG:img-30.webp@@"], "galinheiro":[158,112,"@@IMG:img-31.webp@@"], "chiqueiro":[149,112,"@@IMG:img-32.webp@@"], "celeiro":[142,112,"@@IMG:img-33.webp@@"], "galpao":[119,112,"@@IMG:img-34.webp@@"], "moinho":[86,112,"@@IMG:img-35.webp@@"], "padaria":[126,112,"@@IMG:img-36.webp@@"], "queijaria":[104,112,"@@IMG:img-37.webp@@"], "composteira":[138,112,"@@IMG:img-38.webp@@"], "casa":[102,112,"@@IMG:img-39.webp@@"], "casacampo":[119,112,"@@IMG:img-40.webp@@"], "casagrande":[103,112,"@@IMG:img-41.webp@@"], "arvore": [72, 112, "@@IMG:img-42.webp@@"], "flores": [120, 112, "@@IMG:img-43.webp@@"], "cerca": [122, 112, "@@IMG:img-44.webp@@"], "banco": [91, 112, "@@IMG:img-45.webp@@"], "poco": [90, 112, "@@IMG:img-46.webp@@"], "espantalho": [61, 112, "@@IMG:img-47.webp@@"], "girassol": [67, 112, "@@IMG:img-48.webp@@"], "margarida": [126, 112, "@@IMG:img-49.webp@@"], "tulipas": [150, 109, "@@IMG:img-50.webp@@"], "lavanda": [128, 112, "@@IMG:img-51.webp@@"], "rosas": [125, 112, "@@IMG:img-52.webp@@"], "pinheiro": [48, 112, "@@IMG:img-53.webp@@"], "cerejeira": [66, 112, "@@IMG:img-54.webp@@"], "espantalho2": [68, 112, "@@IMG:img-55.webp@@"], "espantalho3": [63, 112, "@@IMG:img-56.webp@@"], "feno": [142, 112, "@@IMG:img-57.webp@@"], "carrinho": [140, 112, "@@IMG:img-58.webp@@"], "barril": [76, 112, "@@IMG:img-59.webp@@"], "caixotes": [97, 112, "@@IMG:img-60.webp@@"], "lenha": [123, 112, "@@IMG:img-61.webp@@"], "aboboras": [141, 112, "@@IMG:img-62.webp@@"], "correio": [61, 112, "@@IMG:img-63.webp@@"], "placa": [69, 112, "@@IMG:img-64.webp@@"], "bebedouro": [128, 112, "@@IMG:img-65.webp@@"], "piquenique": [142, 112, "@@IMG:img-66.webp@@"], "fonte": [103, 112, "@@IMG:img-67.webp@@"], "lampiao": [33, 112, "@@IMG:img-68.webp@@"]};
function pvimg(id,fb,hh){var p=BPRV[id];if(typeof ANIMALS!=='undefined'&&ANIMALS[id]&&ANIMALS[id].sp)p=null;if(!p){if(typeof ANIMALS!=='undefined'&&ANIMALS[id]&&ANIMALS[id].sp)return animalImg(id,hh||60);if(DECO[id]&&DECO[id].trophy)return trophyImg(DECO[id].trophy,hh||36);return fb}var h=hh||p[1]/2,w=hh?Math.round(p[0]*hh/p[1]):p[0]/2;return '<img class="pvi" src="'+p[2]+'" alt="" style="width:'+w+'px;height:'+h+'px">'}
function cicon(id,hh){var vu=null,st='height:'+hh+'px;width:'+hh+'px;vertical-align:middle';if(id in VXIC||!vxTree(id))vu=vxIconURL(id);if(vu)return '<img src="'+vu+'" alt="" style="'+st+'">';vxLater(id);return '<img data-vxi="'+id+'" src="@@IMG:img-23.gif@@" alt="" style="'+st+'">'}
var PSCALE=.7;
function tileGeo(){
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,-.5, .5,0,-.5, .5,0,.5, -.5,0,.5],3));
  function uv(x,y){return [x/50,1-y/96]}
  g.setAttribute('uv',new THREE.Float32BufferAttribute([].concat(uv(25,61),uv(49,78.5),uv(25,96),uv(1,78.5)),2));
  g.setIndex([0,2,1,0,3,2]);return g;
}
function tileUV(geo,r){
  function uv(x,y){return [x/50,1-y/96]}
  var U=[uv(25,61),uv(49,78.5),uv(25,96),uv(1,78.5)],a=[];
  for(var i=0;i<4;i++)a=a.concat(U[(i-r+4)%4]);
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(a,2));
}
var FZT=null;
function fzTex(){
  if(FZT)return FZT;
  var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.45,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,64,64);FZT=new THREE.CanvasTexture(c);return FZT;
}
/* Árvores frutíferas em blocos (voxel): geradas pelo código (ficha por espécie), com 5 estágios. Cada malha é feita sob demanda, aos poucos, e guardada. */
var TREE=(function(){
/* Árvores frutíferas em blocos (voxel): gerador procedural + malha com faces mescladas.
   Cada espécie tem uma ficha (TS). Estágios: 0 muda, 1 mudinha, 2 jovem, 3 adulta com flores, 4 adulta com frutos. Unidade do bloco: TRU. */
var TRU=.06,VS=.045/.06,LK=.86,TGX=104,TGY=150,TGZ=104,TOX=52,TOZ=52,TG=null,TB=[0,0,0,0,0,0],TGEO={};
function V(n){return n*VS}
function trClear(){if(!TG)TG=new Int32Array(TGX*TGY*TGZ);else TG.fill(0);TB=[1e9,-1e9,1e9,-1e9,1e9,-1e9]}
function trSet(x,y,z,c){x=Math.round(x);y=Math.round(y);z=Math.round(z);var i=x+TOX,k=z+TOZ;if(i<0||i>=TGX||y<0||y>=TGY||k<0||k>=TGZ)return;TG[(y*TGZ+k)*TGX+i]=c|0x1000000;if(x<TB[0])TB[0]=x;if(x>TB[1])TB[1]=x;if(y<TB[2])TB[2]=y;if(y>TB[3])TB[3]=y;if(z<TB[4])TB[4]=z;if(z>TB[5])TB[5]=z}
function trGet(x,y,z){var i=x+TOX,k=z+TOZ;if(i<0||i>=TGX||y<0||y>=TGY||k<0||k>=TGZ)return 0;return TG[(y*TGZ+k)*TGX+i]}
function th(a,b,c,s){var h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,-1640531527)+Math.imul(s|0,1274126177);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296}
function cM(c,f){var r=Math.min(255,Math.round((c>>16&255)*f)),g=Math.min(255,Math.round((c>>8&255)*f)),b=Math.min(255,Math.round((c&255)*f));return (r<<16)|(g<<8)|b}
function cX(a,b,t){var r=Math.round((a>>16&255)*(1-t)+(b>>16&255)*t),g=Math.round((a>>8&255)*(1-t)+(b>>8&255)*t),bl=Math.round((a&255)*(1-t)+(b&255)*t);return (r<<16)|(g<<8)|bl}
function trSeedOf(id){var h=7;for(var i=0;i<id.length;i++)h=Math.imul(h,31)+id.charCodeAt(i)|0;return h&0xffff}
/* copa: núcleo escuro + tufos de folhas (cada tufo com cor e luz próprias) para dar volume */
function trPuff(cx,cy,cz,r,col,seed,reg){
  var rr=Math.ceil(r)+1;
  for(var z=-rr;z<=rr;z++)for(var y=-rr;y<=rr;y++)for(var x=-rr;x<=rr;x++){
    var d=Math.sqrt((x+.5)*(x+.5)+(y+.5)*(y+.5)*1.15+(z+.5)*(z+.5));if(d>r)continue;
    var px=Math.round(cx)+x,py=Math.round(cy)+y,pz=Math.round(cz)+z;if(py<0)continue;
    var ny=(y+.5)/r,nx=(x+.5)/r,nz=(z+.5)/r;
    var f=1+.22*ny+.07*(nx*.6+nz*.8)-.12*(d>r*.8?1:0)*(ny<0?1:0);
    if(th(px,py,pz,seed+5)<.05)f+=.14;
    trSet(px,py,pz,cM(col,f*LK));
    if(reg&&d>r*.55)reg.push(px,py,pz);
  }
}
function trBlob(cx,cy,cz,rx,ry,rz,pal,seed,reg){
  var x0=Math.floor(cx-rx)-1,x1=Math.ceil(cx+rx)+1,y0=Math.floor(cy-ry)-1,y1=Math.ceil(cy+ry)+1,z0=Math.floor(cz-rz)-1,z1=Math.ceil(cz+rz)+1;
  var core=cM(pal[0],.72*LK);
  for(var z=z0;z<=z1;z++)for(var y=Math.max(0,y0);y<=y1;y++)for(var x=x0;x<=x1;x++){
    var dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry,dz=(z+.5-cz)/rz;if(dx*dx+dy*dy+dz*dz<=.62)trSet(x,y,z,core);
  }
  var rp=Math.max(2.6,Math.min(rx,rz)*.30),area=4*Math.PI*Math.pow((Math.pow(rx*ry,1.6)+Math.pow(rx*rz,1.6)+Math.pow(ry*rz,1.6))/3,1/1.6),n=Math.min(150,Math.max(8,Math.round(area/(rp*rp*2.1))));
  for(var i=0;i<n;i++){
    // direção quase uniforme com leve preferência para cima
    var u=th(i,1,0,seed)*2-1,a=th(i,2,0,seed)*6.2832,q=Math.sqrt(1-u*u),nx=q*Math.cos(a),nz=q*Math.sin(a),ny=u*.95+.18;
    var l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;
    var k=.80+.12*th(i,3,0,seed),pr=rp*(.85+.35*th(i,4,0,seed));
    var pc=pal[Math.floor(th(i,5,0,seed)*pal.length)%pal.length];
    trPuff(cx+nx*rx*k,cy+ny*ry*k,cz+nz*rz*k,pr,pc,seed+i*3,reg);
  }
}
function trDisc(ox,oz,y0,y1,r,colf){for(var z=Math.floor(oz-r)-1;z<=Math.ceil(oz+r)+1;z++)for(var x=Math.floor(ox-r)-1;x<=Math.ceil(ox+r)+1;x++){var d=Math.hypot(x+.5-ox,z+.5-oz);if(d<=r)for(var y=y0;y<y1;y++)trSet(x,y,z,colf(x,y,z,d))}}
function trLine(x0,y0,z0,x1,y1,z1,r,c){var n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0)))*2+1;for(var i=0;i<=n;i++){var t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,z=z0+(z1-z0)*t;for(var dz=-r;dz<=r;dz++)for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx++)if(dx*dx+dy*dy+dz*dz<=r*r+.5)trSet(x+dx,y+dy,z+dz,typeof c==='function'?c(x+dx,y+dy,z+dz):c)}}
function trTrunk(H,R0,bark,lean,ld,seed,ring,taper){
  taper=taper==null?.4:taper;
  for(var y=0;y<H;y++){
    var t=y/Math.max(1,H),r=R0*(1-taper*t)+(y<V(6)?(V(6)-y)*.5:0),ox=lean*t*t*ld[0],oz=lean*t*t*ld[1];
    trDisc(ox,oz,y,y+1,r,function(x,yy,z,d){
      var k=Math.floor(th(Math.round(x-ox),0,Math.round(z-oz),seed)*bark.length)%bark.length,c=bark[k];
      if(ring&&(y%ring===0))c=cM(c,.78);else if(th(x,y>>2,z,seed+4)<.08)c=cM(c,.82);
      if(d>r-1.2)c=cM(c,.9);return c});
  }
}
function trGround(seed,gr){
  trDisc(0,0,0,1,V(13.5),function(x,y,z,d){return d<V(9)?[0x6b4a2b,0x5e4126,0x7a5632][Math.floor(th(x,0,z,seed)*3)%3]:[0x4f9a3c,0x45903a,0x5aa646][Math.floor(th(x,0,z,seed+1)*3)%3]});
  trDisc(0,0,1,2,V(7.5),function(x,y,z,d){return [0x6b4a2b,0x5e4126,0x7a5632][Math.floor(th(x,1,z,seed+2)*3)%3]});
  for(var i=0;i<14;i++){var a=th(i,0,0,seed+7)*6.283,r=V(9)+th(i,1,0,seed+8)*V(5),x=Math.round(Math.cos(a)*r),z=Math.round(Math.sin(a)*r),h=1+Math.floor(th(i,2,0,seed+9)*3);for(var y=1;y<=h;y++)trSet(x,y,z,y===h?0x6cbf52:0x4f9a3c)}
  for(var j=0;j<4;j++){var a2=th(j,3,0,seed+10)*6.283,r2=V(8)+th(j,4,0,seed+11)*V(4),sx=Math.round(Math.cos(a2)*r2),sz=Math.round(Math.sin(a2)*r2);trSet(sx,1,sz,0x9a9aa2);if(j%2)trSet(sx+1,1,sz,0x8a8a92)}
}
/* fichas das espécies: H altura (u), tf fração do tronco, rx raio da copa (u), k forma, tw raio do tronco (blocos), lv folhas, bk casca, fr fruto, fl flor */
var BK1=[0x7a4e2b,0x6b4423,0x86592f],BK2=[0x8a7a68,0x7a6a58,0x9a8a76],BK3=[0x6e5a44,0x5e4a36,0x7a6650],BKP=[0xa08a62,0x8f7a54,0xb09a72];
var TS={
 laranja:{k:'round',H:4.6,tf:0.26,rx:1.5,tw:3.4,lv:[0x2f8a34,0x3c9b3e,0x277a2e],bk:BK1,fl:0xffffff,fr:{c:[0xf28a1c,0xe27210],r:3.8,n:24}},
 limao:{k:'round',H:4.4,tf:0.26,rx:1.45,tw:3.2,lv:[0x3f9a34,0x4aaa3e,0x348a2c],bk:BK1,fl:0xffffff,fr:{c:[0xf5e030,0xe8cc20],r:3.4,n:24,fy:1.2}},
 tangerina:{k:'round',H:4.4,tf:0.26,rx:1.45,tw:3.2,lv:[0x2f8a34,0x3c9b3e,0x277a2e],bk:BK1,fl:0xffffff,fr:{c:[0xf07a10,0xe06a08],r:3.4,n:26}},
 abacate:{k:'col',H:5.8,tf:.32,rx:1.2,tw:3.8,lv:[0x2a6e36,0x347e40,0x226028],bk:BK3,fl:0xe8e0a0,fr:{c:[0x4a5a26,0x1e2a14],r:3.6,n:16,fy:1.5,w:'h'}},
 coco:{k:'palm',H:7.2,rx:1.55,tw:3.4,lv:[0x3a9a3a,0x4aaa44,0x2f8a34],bk:BKP,lean:7,fl:0xf2e6a0,fr:{c:[0x8a9a3a,0x6b5a30],r:4.8,n:10,w:'c'}},
 manga:{k:'dome',H:5.8,tf:.28,rx:1.7,tw:4.2,lv:[0x2f8f3a,0x3a9f44,0x267a30],bk:BK3,fl:0xf2d060,fr:{c:[0xf2a21f,0xd8403a],r:3.7,n:20,fy:1.3,w:'h'}},
 caju:{k:'umb',H:4.4,tf:0.36,rx:1.75,tw:3.4,lv:[0x3f8a30,0x4a9a38,0x357a28],bk:BK1,fl:0xf5a0a0,fr:{c:[0xe84a3a,0xf2b020],r:3.6,n:18,fy:1.25,w:'h'}},
 caqui:{k:'round',H:4.8,tf:.30,rx:1.4,tw:3.4,lv:[0x3f8a2f,0x4a9a38,0x357a28],bk:BK2,fl:0xf5eab0,fr:{c:[0xf26a1c,0xe05a10],r:4.4,n:18}},
 ameixa:{k:'round',H:4.6,tf:.30,rx:1.35,tw:3.2,lv:[0x3a7a3a,0x2f6a44,0x468a44],bk:BK2,fl:0xffffff,fr:{c:[0x6a2a8a,0x4a1e6a],r:3.2,n:30}},
 pessego:{k:'round',H:4.4,tf:.30,rx:1.4,tw:3.2,lv:[0x4a9a3a,0x58aa46,0x3e8a30],bk:BK2,fl:0xffa0c0,fr:{c:[0xf5a06a,0xf08a50],r:3.8,n:22}},
 nectarina:{k:'round',H:4.4,tf:.30,rx:1.35,tw:3.2,lv:[0x3e9034,0x4aa040,0x347e2c],bk:BK2,fl:0xff90b0,fr:{c:[0xe84a4a,0xd23a3a],r:3.6,n:22}},
 maca:{k:'round',H:4.6,tf:.30,rx:1.4,tw:3.4,lv:[0x3e9a3c,0x4aaa46,0x358a34],bk:BK1,fl:0xffe0ea,fr:{c:[0xd62839,0xb81e2e],r:3.8,n:24}},
 pera:{k:'col',H:5.2,tf:.30,rx:1.2,tw:3.2,lv:[0x3e8a32,0x4a9a3c,0x347a28],bk:BK1,fl:0xffffff,fr:{c:[0xb8c842,0xa4b832],r:3.6,n:20,fy:1.35,w:'h'}},
 cereja:{k:'round',H:5.0,tf:.30,rx:1.4,tw:3.2,lv:[0x2f8f3a,0x3a9f44,0x267a30],bk:BK2,fl:0xffd0e0,fr:{c:[0xb0102a,0xd0203a],r:2.4,n:52}},
 damasco:{k:'round',H:4.4,tf:.30,rx:1.35,tw:3.2,lv:[0x3e8a34,0x4a9a3e,0x347a2c],bk:BK2,fl:0xffd8d0,fr:{c:[0xf5b030,0xe89a20],r:3.4,n:26}},
 jaca:{k:'dome',H:6.2,tf:0.36,rx:1.6,tw:4.6,lv:[0x1f6a2a,0x2a7a34,0x185a24],bk:BK3,fl:0xe8e0a0,fr:{c:[0x9aa83a,0x7e9030],r:7,n:6,fy:1.5,w:'t'}},
 carambola:{k:'round',H:4.4,tf:.30,rx:1.3,tw:3.2,lv:[0x3a8e34,0x469e3e,0x2f7e2c],bk:BK1,fl:0xe0a0f0,fr:{c:[0xf2d030,0xe8bc20],r:3.4,n:22,fy:1.3}},
 graviola:{k:'col',H:5.2,tf:.32,rx:1.2,tw:3.4,lv:[0x1f6a30,0x2a7a3a,0x185a28],bk:BK3,fl:0xe8e0a0,fr:{c:[0x7aa83a,0x6a9830],r:4.8,n:9,fy:1.2,w:'h'}},
 cupuacu:{k:'round',H:5.4,tf:.32,rx:1.4,tw:3.6,lv:[0x3a8a3a,0x469a44,0x2f7a32],bk:BK1,fl:0xf0b0b0,fr:{c:[0x8a6a3a,0x7a5a2e],r:4.4,n:12,fy:1.3,w:'h'}},
 acai:{k:'palm',H:6.8,rx:1.3,tw:2.2,stems:3,lv:[0x3a9a3a,0x4aaa44,0x2f8a34],bk:BKP,lean:6,fl:0xe8d8a0,fr:{c:[0x5a2f82,0x3a1e58],r:2.6,n:46,w:'c'}},
 cacau:{k:'dome',H:4.0,tf:0.34,rx:1.4,tw:3.2,lv:[0x2f8a34,0x3c9b3e,0x277a2e],bk:BK1,fl:0xffe8e8,fr:{c:[0xe8a020,0xd05a20],r:4,n:11,fy:1.4,w:'t'}},
 cafe:{k:'bush',H:3.2,tf:.10,rx:1.25,tw:2.2,lv:[0x2a7a30,0x358a3a,0x226a28],bk:BK1,fl:0xffffff,fr:{c:[0xc01a2a,0xa81420],r:1.9,n:80}},
 tamara:{k:'palm',H:7.0,rx:1.5,tw:3.2,lv:[0x7aa83a,0x8ab848,0x6a9830],bk:BKP,lean:4,ring:3,fl:0xf2e6a0,fr:{c:[0xe8901a,0xc06a10],r:3,n:30,w:'c',hang:1}},
 azeitona:{k:'round',H:4.2,tf:.32,rx:1.4,tw:4.6,lv:[0x7a8e5e,0x6a7e50,0x8a9e6a],bk:[0x8a7a6a,0x7a6a5a,0x9a8a7a],lean:5,fl:0xf2f2e0,fr:{c:[0x5a6a30,0x2a2a38],r:1.9,n:50}},
 lichia:{k:'dome',H:4.8,tf:.28,rx:1.5,tw:3.4,lv:[0x2a7a3a,0x358a44,0x226a30],bk:BK3,fl:0xf5e8c0,fr:{c:[0xd8283a,0xb81e30],r:2.9,n:40}},
 fruta_do_conde:{k:'round',H:4.2,tf:.30,rx:1.3,tw:3.2,lv:[0x4a8a34,0x569a3e,0x3e7a2c],bk:BK1,fl:0xe8e0a0,fr:{c:[0x9ac850,0x82b040],r:4,n:16}},
 siriguela:{k:'round',H:4.4,tf:.30,rx:1.35,tw:3.2,lv:[0x3a8a3a,0x469a44,0x2f7a32],bk:BK1,fl:0xf0d0d0,fr:{c:[0xf5c02a,0xe89a1a],r:2.8,n:44}},
 umbu:{k:'umb',H:4.0,tf:0.34,rx:1.8,tw:3.6,lv:[0x4f8a38,0x5a9a42,0x427a30],bk:BK2,fl:0xffffff,fr:{c:[0xd8e060,0xc4d04a],r:3.2,n:26,w:'h'}},
 limao_siciliano:{k:'round',H:4.6,tf:.30,rx:1.35,tw:3.2,lv:[0x3f9a34,0x4aaa3e,0x348a2c],bk:BK1,fl:0xffffff,fr:{c:[0xf2d82a,0xe8c81a],r:3.9,n:22,fy:1.3}},
 lima:{k:'round',H:4.4,tf:.30,rx:1.3,tw:3.2,lv:[0x2f8a32,0x3a9a3c,0x267a2a],bk:BK1,fl:0xffffff,fr:{c:[0x9ae040,0x84cc30],r:3.2,n:26}},
 toranja:{k:'round',H:4.8,tf:.30,rx:1.4,tw:3.4,lv:[0x2f8a34,0x3c9b3e,0x277a2e],bk:BK1,fl:0xffffff,fr:{c:[0xf2a04a,0xe88a3a],r:4.8,n:16}},
 bergamota:{k:'round',H:4.6,tf:.30,rx:1.35,tw:3.2,lv:[0x3a9a38,0x48aa44,0x2f8a2e],bk:BK1,fl:0xffffff,fr:{c:[0xf5a020,0xe88a10],r:3.6,n:24,fy:.85}},
 noz_peca:{k:'col',H:6.4,tf:.36,rx:1.5,tw:4,lv:[0x2f7a30,0x3a8a3a,0x266a28],bk:BK3,fl:0xe0e8a0,fr:{c:[0x7a5030,0x6a4228],r:2.6,n:34,fy:1.3}},
 castanha_do_para:{k:'tall',H:7.6,tf:.50,rx:1.7,tw:4.4,lv:[0x2a7a34,0x358a3e,0x226a2c],bk:BK3,fl:0xf5e8c0,fr:{c:[0x7a5a30,0x6a4a26],r:5,n:8}},
 macadamia:{k:'round',H:5.2,tf:.30,rx:1.45,tw:3.6,lv:[0x2a7a3a,0x358a44,0x226a30],bk:BK3,fl:0xfff0e0,fr:{c:[0xc8a060,0xb89050],r:2.8,n:30}},
 amendoa:{k:'round',H:4.8,tf:.32,rx:1.4,tw:3.2,lv:[0x4a8a3a,0x569a46,0x3e7a30],bk:BK2,fl:0xffd8e0,fr:{c:[0x9ab05a,0x889e4a],r:2.6,n:32,fy:1.35}}
};
/* copa */
function trCanopy(T,g,seed,reg){
  var Hv=T.H/TRU*g,Ht=Hv*T.tf,Hc=Hv-Ht,Rx=T.rx/TRU*g,k=T.k,bl=[],lean=V(T.lean||0)*g,ld=[.7,.5];
  var R0=Math.max(1.2,V(T.tw)*Math.pow(g,.55));
  if(k==='bush'){
    for(var s=0;s<5;s++){var a=s*1.256+th(s,0,0,seed)*.5;trLine(0,0,0,Math.cos(a)*Rx*.35,Hv*.4,Math.sin(a)*Rx*.35,1,T.bk[s%3])}
    bl.push([0,Hv*.45,0,Rx*.7,Hv*.42,Rx*.7]);
    for(var i=0;i<7;i++){var a2=i/7*6.283+th(i,1,0,seed)*.6,rr=Rx*(.55+.2*th(i,2,0,seed));bl.push([Math.cos(a2)*rr,Hv*(.3+.2*th(i,3,0,seed)),Math.sin(a2)*rr,Rx*.5,Hv*.3,Rx*.5])}
    bl.push([0,Hv*.72,0,Rx*.5,Hv*.28,Rx*.5]);
  }else{
    var cy=Ht-Hc*.04,n=k==='umb'?6:(k==='dome'?6:5),sp=k==='col'?.38:(k==='umb'?.72:(k==='dome'?.62:.55)),mr=k==='col'?.62:(k==='umb'?1:(k==='dome'?.88:.8));
    var my=k==='umb'?.40:(k==='tall'?.55:.52),mh=k==='umb'?.30:(k==='dome'?.46:(k==='col'?.55:.5));
    trTrunk(Ht+Hc*.35,R0,T.bk,lean,ld,seed,0,T.k==='tall'?.55:.4);
    bl.push([0,cy+Hc*my,0,Rx*mr,Hc*mh,Rx*mr]);
    for(var i2=0;i2<n;i2++){
      var a3=i2/n*6.283+th(i2,5,0,seed)*.7,rr2=Rx*sp*(.8+.4*th(i2,6,0,seed)),yy=cy+Hc*((k==='umb'?.30:.30)+.22*th(i2,7,0,seed));
      var cx=Math.cos(a3)*rr2+lean*.3*ld[0],cz=Math.sin(a3)*rr2+lean*.3*ld[1];
      trLine(lean*.2*ld[0],Ht*.9,lean*.2*ld[1],cx,yy,cz,Math.max(1,R0*.35),T.bk[i2%3]);
      bl.push([cx,yy,cz,Rx*(k==='col'?.44:.52),Hc*(k==='umb'?.24:.30),Rx*(k==='col'?.44:.52)]);
    }
    bl.push([lean*.3*ld[0],cy+Hc*(k==='umb'?.62:.82),lean*.3*ld[1],Rx*(k==='umb'?.6:.5),Hc*(k==='umb'?.26:.28),Rx*(k==='umb'?.6:.5)]);
  }
  for(var b=0;b<bl.length;b++){var q=bl[b];trBlob(q[0],q[1],q[2],q[3],q[4],q[5],T.lv,seed+b*17,reg)}
  return Hv;
}
function trFrond(cx,cy,cz,ang,L,pal,seed,tilt){
  var dx=Math.cos(ang),dz=Math.sin(ang),px=-dz,pz=dx,steps=Math.ceil(L*1.5);
  for(var s=0;s<=steps;s++){
    var t=s/steps,d=t*L,y=cy+Math.sin(t*1.3)*L*(.34+tilt)-t*t*L*.62,w=Math.max(1,V(4.4)*(1-t*.5)),x=cx+dx*d,z=cz+dz*d;
    for(var j=-Math.ceil(w);j<=Math.ceil(w);j++){
      var aj=Math.abs(j);if(aj>w)continue;
      var yy=y-aj*.55-(t>.45?aj*.3:0),c=pal[(j+s+3)%pal.length];if(aj===0)c=cM(pal[0],.82);else c=cM(c,1.05+.12*(1-t)-.05*aj);
      trSet(x+px*j,yy,z+pz*j,c);trSet(x+px*j,yy+1,z+pz*j,cM(c,.9));
    }
  }
}
function trPalm(T,g,seed,reg){
  var Hv=T.H/TRU*g,stems=T.stems||1,out=[];
  for(var s=0;s<stems;s++){
    var sh=stems>1?(.78+.22*th(s,0,0,seed)):1,Hs=Hv*sh*.8,R0=Math.max(1.1,V(T.tw)*Math.pow(g,.55)),a=s*2.094+th(s,1,0,seed)*.8,ld=[Math.cos(a),Math.sin(a)],lean=V(T.lean||5)*g*(stems>1?1.4:1);
    var ox=stems>1?Math.cos(a)*V(5)*g:0,oz=stems>1?Math.sin(a)*V(5)*g:0;
    for(var y=0;y<Hs;y++){var t=y/Hs,r=R0*(1-.28*t)+(y<V(6)?(V(6)-y)*.5:0),cx=ox+lean*t*t*ld[0],cz=oz+lean*t*t*ld[1];
      trDisc(cx,cz,y,y+1,r,function(x,yy,z,d){var c=T.bk[Math.floor(th(x,0,z,seed)*3)%3];if(T.ring?y%T.ring===0:(y%4===0))c=cM(c,.8);if(d>r-1)c=cM(c,.92);return c})}
    var tx=ox+lean*ld[0],tz=oz+lean*ld[1],ty=Hs,nF=g<.5?7:13,L=T.rx/TRU*g*(stems>1?.85:1.05);
    for(var f=0;f<nF;f++)trFrond(tx,ty,tz,f/nF*6.283+th(f,2,0,seed+s)*.5+s,L*(.85+.3*th(f,3,0,seed+s)),T.lv,seed+f,.02+.1*th(f,4,0,seed));
    trDisc(tx,tz,ty-2,ty+2,V(2.6),function(x,yy,z,d){return cM(T.bk[0],.9)});
    out.push([tx,ty,tz]);
  }
  T._crowns=out;return Hv;
}
function trBody(id,g,reg){
  var T=TS[id],seed=trSeedOf(id);trClear();trGround(seed);
  var Hv=T.k==='palm'?trPalm(T,g,seed,reg):trCanopy(T,g,seed,reg);return Hv;
}
function trSeedling(id){
  var T=TS[id],seed=trSeedOf(id);trClear();trGround(seed);
  for(var y=1;y<6;y++)trSet(0,y,0,y>4?0x6cbf52:0x4f8a3a);
  var pals=T.lv;
  for(var s=0;s<3;s++){var a=s*2.094+.5,dx=Math.round(Math.cos(a)*2),dz=Math.round(Math.sin(a)*2);for(var i=1;i<=3;i++){trSet(Math.round(Math.cos(a)*i),5+(i>2?1:0),Math.round(Math.sin(a)*i),cM(pals[s%3],1.1))}}
  trSet(0,6,0,cM(pals[0],1.2));
}
/* frutos e flores: listas de blocos sobrepostas ao corpo (só em células vazias) */
function trFruits(id,reg){
  var T=TS[id],F=T.fr,seed=trSeedOf(id)+99,out=[],placed=[],r=Math.max(1.3,V(F.r)),fy=F.fy||1,w=F.w||'s';
  var n=F.n,tries=0;
  function sphere(cx,cy,cz){
    var rx=r,ry=r*fy;
    for(var z=Math.floor(cz-rx)-1;z<=Math.ceil(cz+rx)+1;z++)for(var y=Math.floor(cy-ry)-1;y<=Math.ceil(cy+ry)+1;y++)for(var x=Math.floor(cx-rx)-1;x<=Math.ceil(cx+rx)+1;x++){
      var dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry,dz=(z+.5-cz)/rx,d=dx*dx+dy*dy+dz*dz;if(d>1)continue;if(trGet(x,y,z))continue;
      var c=F.c[0];if(F.c[1]&&(dx*.5+dy*.8>.1))c=cX(F.c[0],F.c[1],.0);
      if(F.c[1]&&((dx+dz)>.25))c=F.c[1];
      var f=1+.22*dy-.1*Math.max(0,-dy)*0;if(dx*-.6+dy*.7+dz*-.3>.55)f+=.25;
      out.push([x,y,z,cM(c,f)]);
    }
  }
  if(w==='c'){
    var cr=T._crowns||[[0,T.H/TRU*.8,0]];
    var per=Math.ceil(n/cr.length);
    cr.forEach(function(q,ci){
      for(var i=0;i<per;i++){var a=i/per*6.283+th(i,ci,0,seed)*.8,rr=V(T.hang?4+th(i,1,ci,seed)*4:5+th(i,2,ci,seed)*3.5),y0=q[1]-V(7)-V(T.hang?th(i,3,ci,seed)*8:th(i,3,ci,seed)*2);
        sphere(q[0]+Math.cos(a)*rr,y0,q[2]+Math.sin(a)*rr);
        if(T.hang&&i%2===0)sphere(q[0]+Math.cos(a)*rr,y0-r*2.2,q[2]+Math.sin(a)*rr)}
    });
    return out;
  }
  if(w==='t'){
    var Ht=T.H/TRU*T.tf,R0=V(T.tw);
    while(placed.length<n&&tries<400){tries++;
      var a2=th(tries,0,0,seed)*6.283,yy=Ht*(.12+.65*th(tries,1,0,seed)),rr=R0*(1-.4*yy/Ht)+r*.55+(yy<V(6)?(V(6)-yy)*.5:0),px=Math.cos(a2)*rr,pz=Math.sin(a2)*rr,ok=true;
      for(var q2=0;q2<placed.length;q2++){var P=placed[q2];if(Math.hypot(P[0]-px,P[2]-pz)<r*1.6&&Math.abs(P[1]-yy)<r*2.2){ok=false;break}}
      if(ok){placed.push([px,yy,pz]);sphere(px,yy,pz)}}
    return out;
  }
  var cells=reg,m=cells.length/3;if(!m)return out;
  while(placed.length<n&&tries<3000){tries++;
    var i3=Math.floor(th(tries,2,0,seed)*m)*3,x=cells[i3],y=cells[i3+1],z=cells[i3+2];
    var nx=(trGet(x+1,y,z)?0:1)-(trGet(x-1,y,z)?0:1),ny=(trGet(x,y+1,z)?0:1)-(trGet(x,y-1,z)?0:1),nz=(trGet(x,y,z+1)?0:1)-(trGet(x,y,z-1)?0:1);
    if(!nx&&!ny&&!nz)continue;
    if(w==='h'&&trGet(x,y-1,z))continue;
    var px2,py2,pz2;
    if(w==='h'){px2=x;py2=y-1-r*fy*.9;pz2=z}else{var nl=Math.hypot(nx,ny,nz);px2=x+nx/nl*r*.6;py2=y+ny/nl*r*.6;pz2=z+nz/nl*r*.6}
    var ok2=true;for(var q3=0;q3<placed.length;q3++){var P2=placed[q3];if(Math.hypot(P2[0]-px2,P2[1]-py2,P2[2]-pz2)<r*2.1){ok2=false;break}}
    if(!ok2)continue;
    placed.push([px2,py2,pz2]);sphere(px2,py2,pz2);
  }
  return out;
}
function trFlowers(id,reg){
  var T=TS[id],seed=trSeedOf(id)+55,out=[],m=reg?reg.length/3:0;
  if(T.k==='palm'){var cr=T._crowns||[];cr.forEach(function(q,ci){for(var i=0;i<14;i++){var a=th(i,ci,0,seed)*6.283,rr=V(3+th(i,1,0,seed)*5);out.push([Math.round(q[0]+Math.cos(a)*rr),Math.round(q[1]-V(3+th(i,2,0,seed)*5)),Math.round(q[2]+Math.sin(a)*rr),T.fl]);}});return out}
  var tries=0,n=T.k==='bush'?60:90;
  while(out.length<n&&tries<4000&&m){tries++;var i=Math.floor(th(tries,3,0,seed)*m)*3,x=reg[i],y=reg[i+1],z=reg[i+2];
    var dirs=[[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,0,-1]],d=dirs[Math.floor(th(tries,4,0,seed)*5)];
    if(trGet(x+d[0],y+d[1],z+d[2]))continue;out.push([x+d[0],y+d[1],z+d[2],th(tries,5,0,seed)<.3?cM(T.fl,.85):T.fl]);}
  return out;
}
/* malha com faces mescladas (greedy) */
function trMesh(list){
  var P=[],N=[],C=[],I=[],nv=0,S=TRU;
  var bx0=TB[0],bx1=TB[1],by0=TB[2],by1=TB[3],bz0=TB[4],bz1=TB[5];if(bx0>bx1)return {P:P,N:N,C:C,I:I};
  var lo=[bx0,by0,bz0],hi=[bx1,by1,bz1];
  function G(a,b,c){var x=a,y=b,z=c;var i=x+TOX,k=z+TOZ;if(i<0||i>=TGX||y<0||y>=TGY||k<0||k>=TGZ)return 0;return TG[(y*TGZ+k)*TGX+i]}
  var dirs=[[0,1],[0,-1],[1,1],[2,1],[2,-1]];
  for(var di=0;di<dirs.length;di++){
    var ax=dirs[di][0],sg=dirs[di][1],ua=(ax+1)%3,va=(ax+2)%3,nu=hi[ua]-lo[ua]+1,nv2=hi[va]-lo[va]+1,mask=new Int32Array(nu*nv2);
    for(var pl=lo[ax];pl<=hi[ax];pl++){
      var any=false;
      for(var v=0;v<nv2;v++)for(var u=0;u<nu;u++){
        var p=[0,0,0];p[ax]=pl;p[ua]=lo[ua]+u;p[va]=lo[va]+v;var c=G(p[0],p[1],p[2]),m=0;
        if(c){var q=[p[0],p[1],p[2]];q[ax]+=sg;if(!G(q[0],q[1],q[2]))m=c}
        mask[v*nu+u]=m;if(m)any=true;
      }
      if(!any)continue;
      for(var v2=0;v2<nv2;v2++)for(var u2=0;u2<nu;u2++){
        var c2=mask[v2*nu+u2];if(!c2)continue;
        var w=1;while(u2+w<nu&&mask[v2*nu+u2+w]===c2)w++;
        var h=1,ok=true;while(v2+h<nv2&&ok){for(var i=0;i<w;i++)if(mask[(v2+h)*nu+u2+i]!==c2){ok=false;break}if(ok)h++}
        for(var j=0;j<h;j++)for(var i2=0;i2<w;i2++)mask[(v2+j)*nu+u2+i2]=0;
        var pc=pl+(sg>0?1:0),u0=lo[ua]+u2,v0=lo[va]+v2,col=c2&0xffffff,cr=(col>>16&255)/255,cg=(col>>8&255)/255,cb=(col&255)/255;
        var us=[u0,u0+w,u0+w,u0],vs=[v0,v0,v0+h,v0+h],ord=sg>0?[0,1,2,3]:[3,2,1,0];
        for(var k2=0;k2<4;k2++){var jj=ord[k2],pp=[0,0,0];pp[ax]=pc;pp[ua]=us[jj];pp[va]=vs[jj];P.push(pp[0]*S,pp[1]*S,pp[2]*S);var nn=[0,0,0];nn[ax]=sg;N.push(nn[0],nn[1],nn[2]);C.push(cr,cg,cb)}
        I.push(nv,nv+1,nv+2,nv,nv+2,nv+3);nv+=4;
      }
    }
  }
  return {P:P,N:N,C:C,I:I};
}
function trFromList(list){trClear();for(var i=0;i<list.length;i++){var q=list[i];trSet(q[0],q[1],q[2],q[3])}return trMesh()}
/* partes prontas de uma árvore: {body, fruit, flower} por estágio */
var TGV=[0,.34,.66,1];
function trParts(id,fr){
  var key=id+'/'+fr;if(TGEO[key])return TGEO[key];
  var out={};
  if(fr===0){trSeedling(id);out.body=trMesh()}
  else if(fr<3){trBody(id,TGV[fr]);out.body=trMesh()}
  else{
    var mk=id+'/b3';
    if(!TGEO[mk]){var reg=[];trBody(id,1,reg);var body=trMesh();var fl=trFlowers(id,reg),fu=trFruits(id,reg);TGEO[mk]={body:body,flower:trFromList(fl),fruit:trFromList(fu)}}
    var M=TGEO[mk];out.body=M.body;if(fr===3)out.flower=M.flower;else out.fruit=M.fruit;
  }
  TGEO[key]=out;return out;
}


return {TS:TS,parts:trParts,ready:function(id,fr){return !!TGEO[id+'/'+fr]},free:function(){TG=null}};
})();
var TQ=[],TQB={},TQT=0;
function trStep(){TQT=0;var j=TQ.shift();if(j){try{TREE.parts(j[0],j[1])}catch(e){}delete TQB[j[0]+'/'+j[1]]}if(TQ.length)TQT=setTimeout(trStep,60);else TREE.free()}
function trG(raw){
  if(!raw||!raw.I||!raw.I.length)return raw&&raw.g||null;
  if(!raw.g){
    var n=raw.N,c=raw.C,N8=new Int8Array(n.length),C8=new Uint8Array(c.length),i;
    for(i=0;i<n.length;i++){N8[i]=Math.round(n[i]*127);C8[i]=Math.round(c[i]*255)}
    var g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(raw.P,3));
    g.setAttribute('normal',new THREE.BufferAttribute(N8,3,true));
    g.setAttribute('color',new THREE.BufferAttribute(C8,3,true));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(raw.I),1));
    raw.g=g;raw.P=raw.N=raw.C=raw.I=null;
  }
  return raw.g;
}
function trGeos(id,fr){
  var k=id+'/'+fr;
  if(!TREE.ready(id,fr)){if(!TQB[k]){TQB[k]=1;TQ.push([id,fr]);if(!TQT)TQT=setTimeout(trStep,30)}return null}
  var Q=TREE.parts(id,fr);if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
  return {b:trG(Q.body),f:trG(Q.flower),r:trG(Q.fruit)};
}