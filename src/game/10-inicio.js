function dvxGeo(id){
  if(DGEO[id])return DGEO[id];
  var D=DVX[id],q=D.q,S=D.u,pal=D.p.map(function(c){return[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]}),P=[],N=[],C=[],I=[],nv=0;
  for(var i=0;i<q.length;i+=7){
    var d=q[i],ax=d>>1,sg=(d&1)?-1:1,pl=q[i+1],u0=q[i+2],v0=q[i+3],w=q[i+4],h=q[i+5],cl=pal[q[i+6]],ua=(ax+1)%3,va=(ax+2)%3;
    var us=[u0,u0+w,u0+w,u0],vs=[v0,v0,v0+h,v0+h],ord=sg>0?[0,1,2,3]:[3,2,1,0];
    for(var k=0;k<4;k++){var j=ord[k],p=[0,0,0];p[ax]=pl;p[ua]=us[j];p[va]=vs[j];
      P.push((p[0]-D.c[0])*S,p[1]*S,(p[2]-D.c[1])*S);var n=[0,0,0];n[ax]=sg;N.push(n[0],n[1],n[2]);C.push(cl[0],cl[1],cl[2])}
    I.push(nv,nv+1,nv+2,nv,nv+2,nv+3);nv+=4;
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);
  if(WINDY[id])g.setAttribute('sw',new THREE.BufferAttribute(windSw(new Float32Array(P),WINDY[id]),1));
  DGEO[id]=g;return g;
}
/* ===== Animações de decorações — parte pura (estado em função do tempo, sem three) =====
   DNS[id](D) devolve {nd,nr,ns,drops,rings,sparks,parts,step(t)}; t em segundos.
   Coordenadas dentro das funções = voxels do modelo; os arrays de saída já saem em unidades locais do grupo.
   drops: [x,y,z,tamanho] · rings: [x,y,z,raio,alfa] · sparks: [x,y,z,alfa] · parts[nome]: [rotX,rotZ,escalaY,deslocY] */
function dvxArr(D,q,off,sh){
  var S=D.u,pal=D.p.map(function(c){return[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]}),P=[],N=[],C=[],I=[],nv=0;
  for(var i=0;i<q.length;i+=7){
    var d=q[i],ax=d>>1,sg=(d&1)?-1:1,pl=q[i+1],u0=q[i+2],v0=q[i+3],w=q[i+4],h=q[i+5],cl=pal[q[i+6]],ua=(ax+1)%3,va=(ax+2)%3;
    var us=[u0,u0+w,u0+w,u0],vs=[v0,v0,v0+h,v0+h],ord=sg>0?[0,1,2,3]:[3,2,1,0];
    for(var k=0;k<4;k++){var j=ord[k],p=[0,0,0];p[ax]=pl;p[ua]=us[j];p[va]=vs[j];
      P.push((p[0]-off[0])*S*sh,(p[1]-off[1])*S*sh,(p[2]-off[2])*S*sh);var n=[0,0,0];n[ax]=sg;N.push(n[0],n[1],n[2]);C.push(cl[0],cl[1],cl[2])}
    I.push(nv,nv+1,nv+2,nv,nv+2,nv+3);nv+=4;
  }
  return {P:P,N:N,C:C,I:I};
}
var DNS={};
var DNSZ=1.15,DNDY=1.35; /* brilho: lado em voxels · gota: esticada em y */
function dnH(a,b){var v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
function dnSS(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u)}
function dnMod(a,b){return a-Math.floor(a/b)*b}
function dnBl(t,per,ph){var v=Math.sin(6.2832*(t/per+ph));return v>.7?(v-.7)/.3:0}
function dnMk(D,nd,nr,ns){return{u:D.u,o:D.o,nd:nd,nr:nr,ns:ns,drops:new Float32Array(nd*4),rings:new Float32Array(nr*5),sparks:new Float32Array(ns*4),parts:{}}}
function dnDr(s,i,x,y,z,w){var a=s.drops,k=i*4,u=s.u,o=s.o;a[k]=(x-o[0])*u;a[k+1]=(y-o[1])*u;a[k+2]=(z-o[2])*u;a[k+3]=w*u}
function dnRg(s,i,x,y,z,r,al){var a=s.rings,k=i*5,u=s.u,o=s.o;a[k]=(x-o[0])*u;a[k+1]=(y-o[1])*u;a[k+2]=(z-o[2])*u;a[k+3]=r*u;a[k+4]=al}
function dnSp(s,i,x,y,z,al){var a=s.sparks,k=i*4,u=s.u,o=s.o;a[k]=(x-o[0])*u;a[k+1]=(y-o[1])*u;a[k+2]=(z-o[2])*u;a[k+3]=al}
/* anel que cresce: ph 0..1 → raio r0..r1, alfa com entrada rápida e saída suave */
function dnRipple(s,i,x,y,z,r0,r1,ph,amax){
  if(ph<0||ph>=1){dnRg(s,i,x,y,z,0,0);return}
  dnRg(s,i,x,y,z,r0+(r1-r0)*ph,amax*(1-ph)*Math.min(1,ph*6));
}

/* ---------- Fonte de pedra: jatos que sobem do bico e caem na bacia de cima; transbordo caindo na de baixo ---------- */
DNS.fonte=function(D){
  var NJ=18,NO=16,s=dnMk(D,NJ+NO,23,12),G=42,T=1.43,PJ=2,PO=.8,TO=.585,i,j;
  var SPU=[],SPL=[];
  for(i=0;i<4;i++){var a=dnH(i,3)*6.2832,r=2.6+dnH(i,5)*2.1;SPU.push([Math.cos(a)*r,Math.sin(a)*r])}
  for(i=0;i<8;i++){var a2=dnH(i,13)*6.2832,r2=3.4+dnH(i,15)*7;SPL.push([Math.cos(a2)*r2,Math.sin(a2)*r2])}
  s.step=function(t){
    for(i=0;i<NJ;i++){
      var tt=t+i*PJ/NJ,k=Math.floor(tt/PJ),f=tt-k*PJ,th=dnH(i,k)*6.2832,R=3.2+dnH(i+7,k)*1.2,c=Math.cos(th),n=Math.sin(th);
      if(f<T){var r=.6+(R-.6)*f/T;dnDr(s,i,c*r,27+20.5*f-.5*G*f*f,n*r,1.0)}else dnDr(s,i,0,0,0,0);
      if(i%2===0){var a=(f-T)/(PJ-T);dnRipple(s,3+i/2,c*R,13.35,n*R,.4,Math.min(1.4,5.0-R),f<T?-1:a,.55)}
    }
    for(j=0;j<3;j++){
      dnRipple(s,j,0,13.3,0,2.3,5.0,dnMod(t/2+j/3,1),.42);
      dnRipple(s,12+j,0,6.3,0,2.6,11,dnMod(t/4+j/3,1),.38);
    }
    for(j=0;j<8;j++){
      var th2=(j+.5)*.7854,c2=Math.cos(th2),n2=Math.sin(th2);
      for(var m=0;m<2;m++){
        var tq=t+m*PO/2+j*.07,f2=dnMod(tq,PO),ix=NJ+j*2+m;
        if(f2<TO){var r3=6.2+2.2*f2/TO;dnDr(s,ix,c2*r3,13.6-.5*G*f2*f2,n2*r3,.85)}else dnDr(s,ix,0,0,0,0);
        if(m===0)dnRipple(s,15+j,c2*8.4,6.35,n2*8.4,.5,2.0,dnMod(tq-TO,PO)/PO,.5);
      }
    }
    for(i=0;i<4;i++)dnSp(s,i,SPU[i][0],13.4,SPU[i][1],dnBl(t,i%2?4:2,i*.31));
    for(i=0;i<8;i++)dnSp(s,4+i,SPL[i][0],6.4,SPL[i][1],dnBl(t,i%2?2:4,i*.17+.1));
  };
  return s;
};

/* ---------- Bebedouro: a torneira incha uma gota, ela cai e faz ondas ---------- */
DNS.bebedouro=function(D){
  var s=dnMk(D,1,3,6),G=42,P=2,TL=.8,i,j,SP=[[-9,-1.5],[-4.5,2.5],[0,-2],[4,2],[-7,3],[8,-2.5]];
  s.step=function(t){
    var f=dnMod(t,P);
    if(f<.5)dnDr(s,0,9,15.25-.2*dnSS(f/.5),0,.4+1.05*dnSS(f/.5));
    else if(f<TL){var q=f-.5;dnDr(s,0,9,15.05-.5*G*q*q,0,1.3)}
    else dnDr(s,0,0,0,0,0);
    for(j=0;j<3;j++){var age=dnMod(f-TL-.3*j,P);dnRipple(s,j,9,13.35,0,.5,3.7,age/1.25,.5)}
    for(i=0;i<6;i++)dnSp(s,i,SP[i][0],13.4,SP[i][1],dnBl(t,i%2?2:4,i*.23));
  };
  return s;
};

/* ---------- Poço: balde sobe girando a manivela, pinga, desce e bate na água ---------- */
DNS.poco=function(D){
  var s=dnMk(D,6,11,3),P=8,G=42,D0=4.5,D1=-1,i,j;
  function dyAt(f){
    if(f<.12||f>=.88)return D0;
    if(f<.55)return D0+(D1-D0)*dnSS((f-.12)/.43);
    if(f<.68)return D1;
    var u=(f-.68)/.2;return D1+(D0-D1)*Math.pow(u,1.7);
  }
  s.parts.eixo=[0,0,1,0];s.parts.corda=[0,0,1,0];s.parts.balde=[0,0,1,0];
  var SP=[[-3,2],[3.5,-2.5],[1,3.6]];
  s.step=function(t){
    var f=dnMod(t/P,1),dy=dyAt(f),top=(f>=.55&&f<.7)?1:0,rx=(.03+.03*top)*Math.sin(t*2.3562),rz=(.025+.03*top)*Math.sin(t*1.5708+1);
    s.parts.eixo[0]=.8*(D0-dy);
    s.parts.corda[0]=rx;s.parts.corda[1]=rz;s.parts.corda[2]=(7+dy)/7;
    s.parts.balde[0]=rx;s.parts.balde[1]=rz;s.parts.balde[3]=-dy*s.u;
    for(j=0;j<3;j++){
      dnRipple(s,j,.5,6.35,.5,2.2,5.5,(dnMod(t-.88*P,P)-.32*j)/1.7,.5);
      if(j<2)dnRipple(s,3+j,.5,6.35,.5,2.2,4.8,(dnMod(t-.12*P,P)-.3*j)/1.4,.4);
    }
    for(i=0;i<6;i++){
      var fe=.3+i*.036,te=fe*P,k=Math.floor((t-te)/P),tau=t-te-k*P,dyE=dyAt(fe),y0=10-dyE-.4,hh=y0-6.5;
      var x=.5+(dnH(i,k)-.5)*3.2,z=.5+(dnH(i+9,k)-.5)*3.2;
      if(hh>.05){
        var tf=Math.sqrt(2*hh/G);
        if(tau<tf)dnDr(s,i,x,y0-.5*G*tau*tau,z,.95);else dnDr(s,i,0,0,0,0);
        dnRipple(s,5+i,x,6.35,z,.3,1.3,(tau-tf)/.7,.5);
      }else{dnDr(s,i,0,0,0,0);dnRg(s,5+i,0,0,0,0,0)}
    }
    for(i=0;i<3;i++)dnSp(s,i,SP[i][0],6.4,SP[i][1],dnBl(t,i?4:2,i*.29));
  };
  return s;
};
/* adaptador three: aplica o estado de DNS (dn_core) em malhas — anéis, brilhos, gotas (InstancedMesh) e partes móveis */
var DANI=[],DNG=null,DNM=null,DNO=null;
function dnInit(){
  if(DNG)return;
  DNG={ring:new THREE.RingGeometry(.82,1,40),quad:new THREE.PlaneGeometry(1,1),box:new THREE.BoxGeometry(1,1,1)};
  DNM={drop:new THREE.MeshBasicMaterial({color:0xbfebff})};
  DNO=new THREE.Object3D();
}
function dnFlat(geo,g,rank){
  var m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.renderOrder=rank;m.visible=false;g.add(m);return m;
}
function dnAttach(id,g){
  var D=DVX[id];dnInit();
  var s=DNS[id](D),rg=[],sp=[],im=null,dp=g.userData.dp||{},i;
  for(i=0;i<s.nr;i++)rg.push(dnFlat(DNG.ring,g,3));
  for(i=0;i<s.ns;i++)sp.push(dnFlat(DNG.quad,g,3));
  if(s.nd){im=new THREE.InstancedMesh(DNG.box,DNM.drop,s.nd);im.frustumCulled=false;im.visible=false;im.renderOrder=4;g.add(im)}
  g.userData.an=function(ts){
    if(!cfg('wat')){
      if(!s.off){
        s.off=1;var j0;
        for(j0=0;j0<rg.length;j0++)rg[j0].visible=false;
        for(j0=0;j0<sp.length;j0++)sp[j0].visible=false;
        if(im)im.visible=false;
        for(var nm0 in dp){var q0=dp[nm0];q0.rotation.x=0;q0.rotation.z=0;q0.scale.y=1;q0.children[0].position.y=0}
      }
      return;
    }
    s.off=0;
    s.step(ts/1000);
    var a=s.rings,k,al,i,m;
    for(i=0;i<s.nr;i++){
      k=i*5;al=a[k+4];m=rg[i];
      if(al<.01){m.visible=false;continue}
      m.visible=true;m.position.set(a[k],a[k+1],a[k+2]);m.scale.set(a[k+3],a[k+3],1);m.material.opacity=al;
    }
    a=s.sparks;
    for(i=0;i<s.ns;i++){
      k=i*4;al=a[k+3];m=sp[i];
      if(al<.01){m.visible=false;continue}
      var z=DNSZ*s.u*(.8+.5*al);m.visible=true;m.position.set(a[k],a[k+1],a[k+2]);m.scale.set(z,z,1);m.material.opacity=al*.9;
    }
    if(im){
      a=s.drops;
      for(i=0;i<s.nd;i++){k=i*4;var w=a[k+3];DNO.position.set(a[k],a[k+1],a[k+2]);DNO.scale.set(w,w*DNDY,w);DNO.updateMatrix();im.setMatrixAt(i,DNO.matrix)}
      im.instanceMatrix.needsUpdate=true;im.visible=true;
    }
    for(var nm in s.parts){var pg=dp[nm],v=s.parts[nm];if(!pg)continue;pg.rotation.x=v[0];pg.rotation.z=v[1];pg.scale.y=v[2];pg.children[0].position.y=v[3]}
  };
}
function dnTrack(m){if(m&&m.userData&&m.userData.an)DANI.push(m.userData.an);return m}
function dnTick(ts){
  for(var i=DANI.length-1;i>=0;i--){try{DANI[i](ts)}catch(e){DANI.splice(i,1);reportErr(e)}}
}
function dvxPartGeo(id,pi){
  var key=id+'#'+pi;if(DGEO[key])return DGEO[key];
  var D=DVX[id],pt=D.parts[pi],A=dvxArr(D,pt.q,pt.pv,.985),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(A.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(A.N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(A.C,3));g.setIndex(A.I);
  DGEO[key]=g;return g;
}