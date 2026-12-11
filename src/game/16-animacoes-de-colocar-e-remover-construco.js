/* ===== animações de colocar e remover (construções, chão e canteiros) ===== */
var FXQ=[],PNEW={},TVH={};
function fxAdd(d,fn,end,delay){FXQ.push({t0:performance.now()+(delay||0),d:d,fn:fn,end:end})}
function fxStep(){
  var n=performance.now(),i,e,f;
  for(i=FXQ.length-1;i>=0;i--){e=FXQ[i];if(n<e.t0)continue;f=(n-e.t0)/e.d;
    try{if(f>=1){FXQ.splice(i,1);e.fn(1);if(e.end)e.end()}else e.fn(f)}catch(x){FXQ.splice(i,1)}}
}
function eBack(f){var c=1.9;return 1+(c+1)*Math.pow(f-1,3)+c*Math.pow(f-1,2)}
function dustAt(x,y,z,cols,n,sp){if(!cfg('fx'))return;try{var s=w2s(x,y,z);burst(s.x,s.y,cols,n,sp,520)}catch(e){}}
var DUST=['#efe3c6','#d9c9a3','#ffffff','#c9b78e'],SOIL=['#6b4a2f','#4c301c','#8a6240','#3b2414'];
/* construção/decoração: cai do alto, amassa ao pousar e solta poeira */
/* construção sendo montada: os blocos vão aparecendo de baixo para cima (cada face "brota" no lugar) */
function bldGeoFx(ab){
  var r=voxArr(ab),nq=r.P.length/12,q,k,cy=[],cd=[],ym=1e9,yM=-1e9,dm=1e9,dM=-1e9,P=r.P;
  for(q=0;q<nq;q++){
    var sx=0,sy=0,sz=0;for(k=0;k<4;k++){sx+=P[(q*4+k)*3];sy+=P[(q*4+k)*3+1];sz+=P[(q*4+k)*3+2]}
    sx/=4;sy/=4;sz/=4;cy.push([sx,sy,sz]);var dd=sx+sz;ym=Math.min(ym,sy);yM=Math.max(yM,sy);dm=Math.min(dm,dd);dM=Math.max(dM,dd);
  }
  var BO=new Float32Array(nq*4),BC=new Float32Array(nq*12),h=yM>ym?yM-ym:1,dw=dM>dm?dM-dm:1;
  for(q=0;q<nq;q++){
    var c=cy[q],bo=((c[1]-ym)/h)*.88+((c[0]+c[2]-dm)/dw)*.12;
    for(k=0;k<4;k++){BO[q*4+k]=bo;BC[(q*4+k)*3]=c[0];BC[(q*4+k)*3+1]=c[1];BC[(q*4+k)*3+2]=c[2]}
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(r.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(r.N,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(r.C,3));g.setIndex(r.I);
  g.setAttribute('bo',new THREE.BufferAttribute(BO,1));g.setAttribute('bc',new THREE.BufferAttribute(BC,3));
  return {g:g,ym:ym,h:h};
}
function buildFx(d,g){
  if(!BMD[d.id]){if(d.id==='lagop'||d.id==='peixaria'){var lo=fp(d);sfx('ready');dustAt(d.x+lo.w/2,.2,d.y+lo.h/2,['#bfe9ff','#ffffff','#7fd0f5'],18,38);dustAt(d.x+lo.w/2,.5,d.y+lo.h/2,['#ffe27a','#fff3a0','#ffffff'],10,36)}return false}
  var M=BMD[d.id],lv=Math.min(vLevel(d.id,d),M.length),D=M[lv-1],k=d.id+lv,X=BFXD[k],ab=D.b,o=fp(d),big=Math.max(o.w,o.h),m=null,i;
  g.traverse(function(c){if(!m&&c.isMesh&&c.castShadow&&c.material===VMAT)m=c});
  if(!m)return false;
  if(X){var dr=(X.sm||[]).slice();if(X.vn)dr.push(X.vn.i);ab=bxDrop(D.b,dr)}
  var gf=bldGeoFx(ab),U={uP:{value:0},uK:{value:8.5}},mt=new THREE.MeshLambertMaterial({vertexColors:true});
  mt.onBeforeCompile=function(sh){sh.uniforms.uP=U.uP;sh.uniforms.uK=U.uK;
    sh.vertexShader='attribute float bo;attribute vec3 bc;uniform float uP;uniform float uK;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat kk=clamp((uP-bo)*uK,0.,1.);float ss=1.+2.7*pow(kk-1.,3.)+1.7*pow(kk-1.,2.);transformed=bc+(transformed-bc)*ss;')};
  mt.customProgramCacheKey=function(){return 'bldfx'};
  var og=m.geometry,om=m.material,par=m.parent,kids=par.children.filter(function(c){return c!==m&&c.visible}),bs=g.scale.x||1,D1=1500+big*150;
  m.geometry=gf.g;m.material=mt;m.castShadow=false;kids.forEach(function(c){c.visible=false});
  var shown=false,ended=false;
  function fin(){
    if(ended)return;ended=true;m.geometry=og;m.material=om;m.castShadow=true;kids.forEach(function(c){c.visible=true});gf.g.dispose();mt.dispose();
  }
  U.uP.value=0;
  fxAdd(D1,function(f){
    if(!g.parent){fin();return}
    U.uP.value=f*(1+1/U.uK.value);
    if(!shown&&f>.82){shown=true;kids.forEach(function(c){c.visible=true})}
  },function(){
    fin();
    if(!g.parent)return;
    fxAdd(300,function(f){var q=Math.sin(f*Math.PI)*(1-f);g.scale.set(bs*(1+.035*q),bs*(1-.05*q),bs*(1+.035*q))},function(){g.scale.setScalar(bs)});
    sfx('ready');dustAt(d.x+o.w/2,.2,d.y+o.h/2,DUST,Math.min(24,10+big*3),30+big*9);
    dustAt(d.x+o.w/2,gf.ym+gf.h,d.y+o.h/2,['#ffe27a','#fff3a0','#ffffff'],10,36);
  });
  sfx('plant');
  var np=7;for(i=1;i<=np;i++)(function(i){
    fxAdd(1,function(){},function(){
      if(!g.parent)return;
      var yy=gf.ym+gf.h*(i/np)*.9+.05,px=d.x+Math.random()*o.w,pz=d.y+Math.random()*o.h;
      dustAt(px,yy,pz,DUST,4,20);if(i%2)sfx('plant');
    },D1*i/np*.95);
  })(i);
  return true;
}
function placeFx(d,g){
  if(d&&g&&BMD[d.id]&&!BLD_NOFX&&cfg('fx')&&buildFx(d,g))return;
  placeDrop(d,g);
}
var BLD_NOFX=false;
function placeDrop(d,g){
  if(!d||!g)return;var o=fp(d),bs=g.scale.x||1,D=560,LAND=.52,big=Math.max(o.w,o.h);
  function st(f){
    if(!g.parent)return;var y,sx=1,sy=1;
    if(f<LAND){var a=f/LAND;y=(.5+big*.18)*(1-a*a);sy=1+.05*a;sx=1-.025*a}
    else{var b=(f-LAND)/(1-LAND);y=Math.max(0,.07*Math.sin(Math.min(1,b*1.6)*Math.PI)*(1-b));var q=Math.max(0,1-b*2.2);sy=1-.13*q;sx=1+.07*q}
    g.position.y=y;g.scale.set(bs*sx,bs*sy,bs*sx);
  }
  st(0);
  fxAdd(D,st,function(){if(g.parent){g.position.y=0;g.scale.setScalar(bs)}});
  fxAdd(1,function(){},function(){sfx('plant');dustAt(d.x+o.w/2,.15,d.y+o.h/2,DUST,Math.min(22,8+big*3),26+big*9)},D*LAND);
}
/* canteiro novo: a terra sobe e acomoda */
function plotIn(p){PNEW[p.x+','+p.y]=performance.now();dustAt(p.x+.5,.08,p.y+.5,SOIL,9,26)}
/* canteiro removido: encolhe e sobe um pouco, soltando terra */
function plotOut(p){
  var k=p.x+','+p.y,m=PM[k];if(!m)return;delete PM[k];delete PNEW[k];
  var g=m.g,y0=g.position.y;
  fxAdd(240,function(f){g.scale.set(1-f*.8,Math.max(.01,1-f),1-f*.8);g.position.y=y0+f*.18},function(){scene.remove(g)});
  dustAt(p.x+.5,.08,p.y+.5,SOIL,10,30);
}
function decoOut(g,d){
  if(!g||!d)return;var o=fp(d),bs=g.scale.x||1;scene.add(g);
  fxAdd(260,function(f){g.scale.set(bs*(1-f*.75),bs*Math.max(.01,1-f),bs*(1-f*.75));g.position.y=f*.15},function(){scene.remove(g)});
  dustAt(d.x+o.w/2,.15,d.y+o.h/2,DUST,Math.min(20,8+Math.max(o.w,o.h)*3),28+Math.max(o.w,o.h)*8);
}
/* piso: peça cai e encaixa (ou some ao remover) */
function tileFx(tx,ty,t,out){
  var k=tx+','+ty,tm=Object.assign({},S.tiles||{});if(out)tm[k]=t;
  var r,g,m,gp;
  try{r=TVX.build(tm,{only:[k],flat:TVFL})}catch(e){return false}
  g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(r.P,3));g.setAttribute('normal',new THREE.BufferAttribute(r.N,3,true));
  g.setAttribute('color',new THREE.BufferAttribute(r.C,3,true));g.setIndex(new THREE.BufferAttribute(r.I,1));
  if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
  m=new THREE.Mesh(g,VMAT);m.position.set(-(tx+.5),0,-(ty+.5));gp=new THREE.Group();gp.position.set(tx+.5,0,ty+.5);gp.add(m);scene.add(gp);
  function done(){scene.remove(gp);g.dispose();if(!out){delete TVH[k];rebuildTiles(tx,ty)}}
  if(out){fxAdd(220,function(f){gp.scale.set(1-f*.5,Math.max(.02,1-f),1-f*.5);gp.position.y=f*.12},done);dustAt(tx+.5,.05,ty+.5,DUST,5,18)}
  else{
    TVH[k]=1;
    fxAdd(300,function(f){var a=f<.7?f/.7:1,b=f<.7?0:(f-.7)/.3;gp.position.y=.4*(1-a*a)+.03*Math.sin(b*Math.PI);var q=f<.7?0:Math.max(0,1-b*1.8);gp.scale.set(1+.05*q,1-.12*q,1+.05*q)},done);
    fxAdd(1,function(){},function(){dustAt(tx+.5,.05,ty+.5,DUST,5,18)},210);
  }
  return true;
}
function fxPlantInit(){}
function ensurePlot(p){
  var k=p.x+','+p.y;
  if(!PM[k]){
    var g=new THREE.Group();g.position.set(p.x+.5,.02,p.y+.5);
    if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
    var tl=new THREE.Mesh(plotGeoV(((p.x*7+p.y*13)%3+3)%3),VMAT);tl.receiveShadow=true;g.add(tl);
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({alphaTest:.5}));
    sp.center.set(.5,18/96);sp.scale.set(50*PK*PSCALE,96*PK*PSCALE,1);
    sp.position.copy(CAMDIR).multiplyScalar(-.45);sp.visible=false;
    g.add(sp);
    var rd=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false}));rd.scale.set(.5,.56,1);rd.position.set(0,1.45,0);rd.renderOrder=20;rd.visible=false;g.add(rd);
    var fz=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.15),new THREE.MeshBasicMaterial({color:0x8bc34a,map:fzTex(),transparent:true,opacity:.4,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));fz.rotation.x=-Math.PI/2;fz.position.y=.012;fz.renderOrder=-4;fz.visible=false;g.add(fz);
    scene.add(g);
    PM[k]={g:g,key:'',sp:sp,tl:tl,uvq:0,rd:rd,fz:fz,fk:''};
  }
  return PM[k];
}
function clearPlots(){for(var k in PM){scene.remove(PM[k].g)}PM={};vxPrune()}
function syncPlots(ts){
  fxStep();tvOccStep();
  var Rq=((Math.round((camAng-Math.PI/4)/(Math.PI/2))%4)+4)%4,nr=0,wind=.035+RAIN.int*.04;
  S.plots.forEach(function(p){
    var m=ensurePlot(p),fr=-1,k=p.x+','+p.y;
    m.tl.visible=!p.tree;
    var pn0=PNEW[k];if(pn0){var pf=(ts-pn0)/420;if(pf>=1){delete PNEW[k];m.tl.scale.set(1,1,1)}else{var pe=eBack(Math.max(0,pf));m.tl.scale.set(.5+.5*pe,.1+.9*pe,.5+.5*pe)}}
    var fk=p.c&&p.fz?p.fz:'';if(m.fk!==fk){m.fk=fk;m.fz.visible=!!fk;if(fk)m.fz.material.color.setHex(FZC[fk]||0x8bc34a)}
    if(fk)m.fz.material.opacity=.38+.12*Math.sin(ts/600+p.x*1.3+p.y);
    m.sp.position.copy(CAMDIR).multiplyScalar(-.45);
    if(p.c){var c=crop(p.c),pr=Math.min(1,(Date.now()-p.t)/1000/(p.d||c.time));fr=pr>=1?4:(p.tree&&p.re?3:Math.min(3,Math.floor(pr*4)))}
    var vx=fr>=0&&!p.tree&&!VXBAD[p.c]&&PVOX.has(p.c);
    var key=(p.c||'')+fr+(vx?'v':'');
    if(key!==m.key){
      if(fr===4&&m.key!==''&&m.fr!==4)sfx('ready');
      var ge=null;
      if(vx){try{ge=vxGeo(p.c,fr)}catch(e){VXBAD[p.c]=1;vx=false;key=(p.c||'')+fr}}
      m.sp.visible=false;
      if(vx){
        if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
        if(!m.vm){m.vm=new THREE.Mesh(ge,VMAT);m.g.add(m.vm)}else m.vm.geometry=ge;
        m.vm.visible=true;m.vk=p.c+'/'+fr;
      }else if(m.vm){m.vm.visible=false;m.vk=''}
      m.key=key;
    }
    m.fr=fr;
    var pm=1,t0=POP[k];if(t0){var f=(ts-t0)/380;if(f>=1)delete POP[k];else pm=f<.6?.25+f/.6*.93:1.18-.18*(f-.6)/.4}
    var tr=p.tree?1.5:1,sw=(p.tree?128:50)*tr,sh=(p.tree?144:96)*tr;
    m.sp.center.set(.5,p.tree?15/144:18/96);
    m.sp.scale.set(sw*PK*PSCALE*pm,sh*PK*PSCALE*(fr===4?1+.03*Math.sin(ts/260):1)*pm,1);
    m.sp.material.rotation=fr>=1?wind*(fr===4?.6:1)*Math.sin(ts/650+p.x*1.7+p.y*.9):0;
    if(m.vm&&m.vm.visible){m.vm.scale.set(pm,pm*(fr===4?1+.03*Math.sin(ts/260):1),pm);m.vm.rotation.z=fr>=1?wind*.3*Math.sin(ts/650+p.x*1.7+p.y*.9):0}
    if(p.tree&&fr>=0&&TREE.TS[p.c]){
      var tk=p.c+'/'+fr;
      if(m.tk!==tk){var G=trGeos(p.c,fr);if(G){if(!m.tm){m.tm=new THREE.Group();m.g.add(m.tm)}while(m.tm.children.length)m.tm.remove(m.tm.children[0]);[G.b,G.f,G.r].forEach(function(ge){if(!ge)return;var ms=new THREE.Mesh(ge,VMAT);ms.castShadow=true;m.tm.add(ms)});m.tk=tk}}
      var okk=m.tk===tk;
      if(m.tm){m.tm.visible=okk;if(okk){m.tm.rotation.z=wind*.5*Math.sin(ts/650+p.x*1.7+p.y*.9);m.tm.scale.setScalar(pm)}}
    }
    if(fr===4){
      nr++;
      if(m.rk!==p.c){m.rk=p.c;m.rd.material.map=readyTex(p.c);m.rd.material.needsUpdate=true}
      m.rd.visible=true;m.rd.position.y=(p.tree?(TREE.TS[p.c]&&m.tk===p.c+'/4'?TREE.TS[p.c].H+.55:3.3):1.45)+.07*Math.sin(ts/300+p.x);
      
    }else m.rd.visible=false;
  });
  var tot=nr+(RDX||0);if(tot!==RDN){RDN=tot;var b=document.getElementById('rbadge');b.hidden=!tot;b.textContent=tot}
}

/* personagem */
var player=new THREE.Group();
player.add(mesh(new THREE.CylinderGeometry(.17,.21,.4,10),0x2f6fd0,0,.3,0));
player.add(mesh(new THREE.SphereGeometry(.16,12,10),0xf0c49a,0,.64,0));
player.add(mesh(new THREE.CylinderGeometry(.3,.3,.03,16),0xf2d36a,0,.76,0));
player.add(mesh(new THREE.CylinderGeometry(.15,.17,.12,12),0xf2d36a,0,.82,0));
scene.add(player);
