/* ===== Decorações — lote 1: cercas e muros, porteiras e portões, caminhos =====
   Tudo em voxel (montado com voxGeo, então ganha a sombra nos cantos). As funções ficam no topo do script
   (declarações sobem para o início) e os dados ficam dentro de funções, para poderem ser usadas em qualquer
   momento da carga. Prefixo dk* para não colidir com nada do jogo. */

function isFence(id){return id==='cerca'||/^(cerca_|muro_|grade_)/.test(id||'')}
function isGate(id){return id==='porteira'||/^(porteira_|portao_|arco_)/.test(id||'')}
function isPath(id){return /^cam_/.test(id||'')}
/* portões que são só um arco (não fecham): dá para passar sempre */
function gateOpenAlways(id){return id==='portao_pedra'||id==='arco_flores'}

/* [id, nome, ícone, preço, nível, largura, altura, tipo na loja] */
function dkList(){return [
  ['cerca_branca','Cerca de estacas branca','🤍',10,3,1,1,'cerc'],
  ['cerca_arame','Cerca de arame','🪢',6,2,1,1,'cerc'],
  ['cerca_tronco','Cerca de troncos','🪵',12,5,1,1,'cerc'],
  ['cerca_bambu','Cerca de bambu','🎋',14,8,1,1,'cerc'],
  ['muro_pedra','Muro de pedra','🪨',20,10,1,1,'cerc'],
  ['muro_tijolo','Muro de tijolo','🧱',24,14,1,1,'cerc'],
  ['grade_ferro','Grade de ferro','⚜️',30,18,1,1,'cerc'],
  ['cerca_viva','Cerca viva','🌳',18,12,1,1,'cerc'],
  ['cerca_viva_flor','Cerca viva florida','🌸',26,20,1,1,'cerc'],
  ['porteira_branca','Porteira branca','🚪',60,6,2,1,'cerc'],
  ['porteira_bambu','Porteira de bambu','🎍',70,9,2,1,'cerc'],
  ['portao_ferro','Portão de ferro','⛩️',150,18,2,1,'cerc'],
  ['portao_pedra','Arco de pedra','🏛️',120,14,2,1,'cerc'],
  ['arco_flores','Arco de flores','💐',110,16,2,1,'cerc'],
  ['cam_terra','Caminho de terra','🟫',3,1,1,1,'cam'],
  ['cam_cascalho','Caminho de cascalho','⚪',4,2,1,1,'cam'],
  ['cam_tabuas','Caminho de tábuas','🪵',5,4,1,1,'cam'],
  ['cam_passo','Pedras de passo','🦶',5,5,1,1,'cam'],
  ['cam_pedras','Caminho de pedras','🪨',6,7,1,1,'cam'],
  ['cam_troncos','Caminho de troncos','🪵',6,9,1,1,'cam'],
  ['cam_tijolo','Caminho de tijolo','🧱',8,11,1,1,'cam'],
  ['cam_paralelepipedo','Paralelepípedo','◼️',8,13,1,1,'cam'],
  ['cam_musgo','Pedras com musgo','🍀',9,15,1,1,'cam'],
  ['cam_ladrilho','Ladrilho de praça','⬜',10,17,1,1,'cam']
]}
/* registra no jogo (loja, categorias, colisão) */
(function dkRegister(){
  dkList().forEach(function(r){
    var id=r[0];if(isPath(id))return;DECO[id]={e:r[2],n:r[1],cost:r[3],w:r[5],h:r[6],lvl:r[4]};
    if(CAT.mobilia.indexOf(id)<0)CAT.mobilia.push(id);DKIND[id]=r[7];SCLD[id]=1;
    if(isFence(id)||(isGate(id)&&!gateOpenAlways(id)))SOLID[id]=1;
    if(NOBT.indexOf(id)<0)NOBT.push(id);
  });
  DKN.cerc='Cerca e portão';
  if(!SUBS_D.some(function(s){return s[0]==='cerc'}))SUBS_D.splice(1,0,['cerc','🧱 Cercas e muros']);
})();

/* ---------- utilidades de voxel ---------- */
function dkB(a,x0,x1,y0,y1,z0,z1,c){a.push(Math.round(Math.min(x0,x1)*1000),Math.round(Math.max(x0,x1)*1000),Math.round(y0*1000),Math.round(y1*1000),Math.round(Math.min(z0,z1)*1000),Math.round(Math.max(z0,z1)*1000),c,0,0,0)}
function dkRng(s){s=(s|0)||1;return function(){s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)%10000)/10000}}
function dkMat(){return VMAT||(VMAT=new THREE.MeshLambertMaterial({vertexColors:true}))}
function dkMesh(geo){var m=new THREE.Mesh(geo,dkMat());m.castShadow=true;m.receiveShadow=true;return m}
/* trecho ao longo de uma direção (dx,dz) do centro até a borda: de f a t (0..0.5), espessura th */
function dkSeg(a,dx,dz,f,t,y0,y1,th,c){if(dx)dkB(a,dx*f,dx*t,y0,y1,-th/2,th/2,c);else dkB(a,-th/2,th/2,y0,y1,dz*f,dz*t,c)}
function dkAt(a,dx,dz,p,w,y0,y1,th,c){var q=p-w/2,r=p+w/2;dkSeg(a,dx,dz,q,r,y0,y1,th,c)}

/* ---------- cercas e muros (ligam com qualquer cerca, muro ou portão vizinho) ---------- */
function dkFence(id,dirs){
  var a=[],R=dkRng(7);
  function post(w,h,c,cap,cc){dkB(a,-w/2,w/2,0,h,-w/2,w/2,c);if(cap)dkB(a,-cap/2,cap/2,h,h+.05,-cap/2,cap/2,cc)}
  if(id==='cerca_branca'){
    post(.11,.72,0xf4f1ea,.15,0xd9d4c8);
    dirs.forEach(function(d){[.2,.46].forEach(function(y){dkSeg(a,d[0],d[1],.05,.5,y,y+.06,.04,0xe8e3d8)});
      [.13,.25,.37,.49].forEach(function(p,i){dkAt(a,d[0],d[1],p,.07,0,.6,.045,i%2?0xf4f1ea:0xefebe2);dkAt(a,d[0],d[1],p,.035,.6,.66,.045,0xf7f5ef)})});
  }else if(id==='cerca_arame'){
    post(.09,.68,0x8a6a45,.11,0x6b4f30);
    dirs.forEach(function(d){[.2,.38,.56].forEach(function(y){dkSeg(a,d[0],d[1],.04,.5,y,y+.016,.016,0xa7adb3)});dkAt(a,d[0],d[1],.3,.03,.18,.58,.02,0x8d9399)});
  }else if(id==='cerca_tronco'){
    /* troncos roliços com casca escura e anéis claros nas pontas, cruzados no poste */
    dkB(a,-.1,.1,0,.74,-.1,.1,0x5e3d22);dkB(a,-.12,.12,0,.08,-.12,.12,0x4e321b);dkB(a,-.07,.07,.74,.76,-.07,.07,0xd8b27a);dkB(a,-.11,.11,.3,.34,-.11,.11,0x4e321b);
    dirs.forEach(function(d){[[.2,.15],[.47,.14]].forEach(function(r,i){var y=r[0],t=r[1];dkSeg(a,d[0],d[1],.09,.5,y,y+t,t,i?0x6b4528:0x5e3d22);dkSeg(a,d[0],d[1],.09,.5,y+t*.2,y+t*.8,t+.03,i?0x5e3d22:0x6b4528);dkAt(a,d[0],d[1],.3,.03,y-.01,y+t+.01,t+.035,0x8a6a45)})});
  }else if(id==='cerca_bambu'){
    post(.1,.8,0x9fb24a,.12,0x7d8f33);dkB(a,-.06,.06,.4,.43,-.06,.06,0x6e7d2c);
    dirs.forEach(function(d,k){dkSeg(a,d[0],d[1],.05,.5,.38,.42,.03,0x8a6a45);
      [.12,.22,.32,.42].forEach(function(p,i){var h=.56+((i*37+k*11)%5)*.05,c=[0xa9bd52,0xc5c46a,0x98ad44,0xb7c25c][i];dkAt(a,d[0],d[1],p,.075,0,h,.075,c);dkAt(a,d[0],d[1],p,.085,h*.45,h*.45+.025,.085,0x7d8f33)})});
  }else if(id==='muro_pedra'){
    var G=[0x9a9a92,0x8a8b84,0xa8a79e,0x7f8079,0xb3b1a6];
    dkB(a,-.2,.2,0,.5,-.2,.2,0x8f8f87);dkB(a,-.22,.22,.5,.56,-.22,.22,0x7a7b74);
    dirs.forEach(function(d){for(var row=0;row<3;row++){var y=row*.14,o=row%2?.1:0,x=.12+o;
      dkSeg(a,d[0],d[1],.15,Math.min(.5,x),y,y+.14,.32,G[(row*2)%5]);
      while(x<.5){var nx=Math.min(.5,x+.2);dkSeg(a,d[0],d[1],x+.008,nx,y+.008,y+.14,.32,G[(Math.round(x*10)+row)%5]);x=nx}}
      dkSeg(a,d[0],d[1],.15,.5,.42,.46,.34,0x7a7b74)});
  }else if(id==='muro_tijolo'){
    var Bc=[0xb5523b,0xa8472f,0xc25e45,0x9e4430];
    dkB(a,-.17,.17,0,.7,-.17,.17,0xa8472f);dkB(a,-.2,.2,.7,.76,-.2,.2,0xe2ddd0);
    dirs.forEach(function(d){dkSeg(a,d[0],d[1],.1,.5,0,.6,.2,0xd6d0c2);
      for(var row=0;row<6;row++){var y=row*.1,x=row%2?.1:.17;while(x<.5){var nx=Math.min(.5,x+.15);dkSeg(a,d[0],d[1],x+.012,nx-.006,y+.012,y+.1,.22,Bc[(row+Math.round(x*20))%4]);x=nx}}
      dkSeg(a,d[0],d[1],.1,.5,.6,.66,.26,0xe2ddd0)});
  }else if(id==='grade_ferro'){
    post(.1,.82,0x2e3236,.0,0);dkB(a,-.06,.06,.82,.94,-.06,.06,0xd8b24a);
    dirs.forEach(function(d){[.1,.56].forEach(function(y){dkSeg(a,d[0],d[1],.05,.5,y,y+.04,.04,0x3a3f44)});
      [.14,.24,.34,.44].forEach(function(p){dkAt(a,d[0],d[1],p,.03,.04,.66,.03,0x2e3236);dkAt(a,d[0],d[1],p,.05,.66,.7,.05,0xd8b24a);dkAt(a,d[0],d[1],p,.022,.7,.74,.022,0xe8c860)})});
  }else if(id==='cerca_viva'||id==='cerca_viva_flor'){
    var H=[0x3f8f3a,0x4a9c42,0x37803a,0x55a84b],fl=id==='cerca_viva_flor',F=[0xf2a6c0,0xffffff,0xe86a8e,0xf7d24a];
    dkB(a,-.22,.22,0,.58,-.22,.22,0x3f8f3a);
    dirs.forEach(function(d){dkSeg(a,d[0],d[1],.15,.5,0,.56,.4,0x3f8f3a)});
    for(var i=0;i<26;i++){var px=(R()-.5)*.48,pz=(R()-.5)*.48,py=.1+R()*.5,s=.07+R()*.05;
      var ok=Math.abs(px)<.22&&Math.abs(pz)<.22;dirs.forEach(function(d){if((d[0]&&px*d[0]>0&&Math.abs(pz)<.2)||(d[1]&&pz*d[1]>0&&Math.abs(px)<.2))ok=true});
      if(!ok)continue;px*=1.05;pz*=1.05;dkB(a,px-s/2,px+s/2,py,py+s,pz-s/2,pz+s/2,H[i%4]);
      if(fl&&i%3===0){var fs=.045;dkB(a,px-fs/2,px+fs/2,py+s,py+s+fs*.8,pz-fs/2,pz+fs/2,F[i%4])}}
    if(fl){var R2=dkRng(31);for(var j=0;j<10;j++){var ax=(R2()-.5)*.42,az=(R2()-.5)*.42,fs2=.05;dkB(a,ax-fs2/2,ax+fs2/2,.58,.62,az-fs2/2,az+fs2/2,F[j%4])}}
  }
  return a;
}
function fenceMeshV(id,x,y,r,self){
  var dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(function(d){return fenceAt(x+d[0],y+d[1],self)});
  if(!dirs.length)dirs=r%2?[[0,1],[0,-1]]:[[1,0],[-1,0]];
  var key='dkf|'+id+'|'+dirs.map(function(d){return d.join(',')}).join(';');
  var g=new THREE.Group(),m=dkMesh(GEOC[key]||voxGeo(dkFence(id,dirs),key));g.add(m);
  if(id==='cerca_bambu'||id==='cerca_viva_flor')dkAnimAdd(g,'sway',x*7+y*13);
  return g;
}

/* ---------- porteiras e portões (2 casas; as folhas giram nas dobradiças das pontas) ---------- */
function dkGateParts(id){
  var P=[],L=[];   /* P: postes/arco no espaço do portão (comprimento em x de -1 a 1); L: uma folha com a dobradiça em x=0 indo para x<0 */
  if(id==='porteira_branca'){
    [-.96,.96].forEach(function(u){dkB(P,u-.08,u+.08,0,.92,-.08,.08,0xf4f1ea);dkB(P,u-.11,u+.11,.92,.97,-.11,.11,0xd9d4c8)});
    [.2,.5].forEach(function(y){dkB(L,-.84,-.02,y,y+.06,-.03,.03,0xe8e3d8)});
    for(var i=0;i<6;i++){var x=-.1-i*.14;dkB(L,x-.035,x+.035,.06,.66,-.025,.025,0xf4f1ea);dkB(L,x-.018,x+.018,.66,.71,-.025,.025,0xf7f5ef)}
  }else if(id==='porteira_bambu'){
    [-.96,.96].forEach(function(u){dkB(P,u-.08,u+.08,0,.98,-.08,.08,0x9fb24a);dkB(P,u-.09,u+.09,.45,.48,-.09,.09,0x7d8f33)});
    dkB(L,-.84,-.02,.36,.4,-.035,.035,0x8a6a45);dkB(L,-.84,-.02,.12,.15,-.035,.035,0x8a6a45);
    for(var j=0;j<8;j++){var bx=-.07-j*.105,h=.62+((j*3)%4)*.03;dkB(L,bx-.04,bx+.04,.02,h,-.025,.025,[0xa9bd52,0xc5c46a,0x98ad44,0xb7c25c][j%4]);dkB(L,bx-.045,bx+.045,h*.5,h*.5+.02,-.03,.03,0x7d8f33)}
  }else if(id==='portao_ferro'){
    [-.98,.98].forEach(function(u){dkB(P,u-.13,u+.13,0,1.02,-.13,.13,0x9a9a92);dkB(P,u-.15,u+.15,1.02,1.08,-.15,.15,0x7f8079);dkB(P,u-.06,u+.06,1.08,1.18,-.06,.06,0xd8b24a)});
    [.08,.5,.78].forEach(function(y){dkB(L,-.82,-.02,y,y+.04,-.02,.02,0x3a3f44)});
    for(var k=0;k<7;k++){var ix=-.08-k*.11,top=.78+Math.sin((k+.5)/7*Math.PI)*.14;dkB(L,ix-.016,ix+.016,.04,top,-.016,.016,0x2e3236);dkB(L,ix-.03,ix+.03,top,top+.035,-.03,.03,0xd8b24a)}
    dkB(L,-.5,-.36,.28,.42,-.022,.022,0xd8b24a);
  }else if(id==='portao_pedra'){
    var G=[0x9a9a92,0x8a8b84,0xa8a79e,0x7f8079];
    [-.84,.84].forEach(function(u,s){dkB(P,u-.2,u+.2,0,.12,-.22,.22,0x7f8079);for(var r=0;r<11;r++)dkB(P,u-.16+(r%2)*.01,u+.16-(r%2)*.01,.12+r*.17,.29+r*.17,-.18,.18,G[(r+s)%4]);dkB(P,u-.19,u+.19,1.99,2.06,-.21,.21,0x7f8079)});
    for(var q=0;q<11;q++){var x0=-1.03+q*.1873,yy=2.06+Math.sin((q+.5)/11*Math.PI)*.3;dkB(P,x0,x0+.1873,1.9+Math.sin((q+.5)/11*Math.PI)*.16,yy+.16,-.17,.17,G[q%4])}
    dkB(P,-.12,.12,2.34,2.5,-.18,.18,0xb5b4ab);
  }else if(id==='arco_flores'){
    var Fc=[0xf2a6c0,0xe86a8e,0xffffff,0xf7d24a,0xc77dd6],Gr=[0x3f8f3a,0x4a9c42,0x55a84b],R=dkRng(17);
    [-.86,.86].forEach(function(u){dkB(P,u-.05,u+.05,0,2,-.05,.05,0xf4f1ea);dkB(P,u-.03,u+.03,0,2,-.14,-.08,0xf4f1ea);dkB(P,u-.03,u+.03,0,2,.08,.14,0xf4f1ea);for(var y2=.3;y2<2;y2+=.34)dkB(P,u-.03,u+.03,y2,y2+.03,-.14,.14,0xf4f1ea)});
    for(var t=0;t<=20;t++){var ang=t/20*Math.PI,ax=-Math.cos(ang)*.86,ay=2+Math.sin(ang)*.42;dkB(P,ax-.06,ax+.06,ay-.03,ay+.05,-.12,.12,0xf4f1ea)}
    for(var n=0;n<110;n++){var tt=R(),side=R()<.5,px,py;
      if(tt<.5){var an=R()*Math.PI;px=-Math.cos(an)*.86;py=2+Math.sin(an)*.42}else{px=side?-.86:.86;py=R()*2}
      var sz=.06+R()*.05,pz=(R()-.5)*.26;dkB(P,px-sz/2,px+sz/2,py-sz/2,py+sz/2,pz-sz/2,pz+sz/2,Gr[n%3]);
      if(n%2===0){var fs=.05;dkB(P,px-fs/2+.02,px+fs/2+.02,py+sz/2-.01,py+sz/2+.035,pz-fs/2,pz+fs/2,Fc[n%5])}}
  }
  return {P:P,L:L};
}
function gateBuildV(id,g,ax,open){
  var parts=dkGateParts(id),c=new THREE.Group();if(ax)c.rotation.y=-Math.PI/2;g.add(c);
  c.add(dkMesh(GEOC['dkgp|'+id]||voxGeo(parts.P,'dkgp|'+id)));
  var L=[];
  if(parts.L.length){var lg=GEOC['dkgl|'+id]||voxGeo(parts.L,'dkgl|'+id),hx=id==='portao_ferro'?.85:.88;
    [-1,1].forEach(function(s){var pv=new THREE.Group();pv.position.set(s*hx,0,0);var m=dkMesh(lg);if(s<0)m.scale.x=-1;pv.add(m);c.add(pv);L.push([pv,s])})}
  g.userData.gate={L:L,ax:0,k:0};if(L.length)gateSet(g,open?1:0);
  if(id==='arco_flores')dkAnimAdd(g,'petals',7);
  return g;
}

/* ---------- caminhos (1 casa, baixinhos, não bloqueiam; 4 variações sorteadas pela posição) ---------- */
function dkPath(id,v){
  var a=[],R=dkRng(v*977+id.length*131+3),i,j;
  function base(c,h){dkB(a,-.5,.5,0,h||.02,-.5,.5,c)}
  if(id==='cam_terra'){base(0x9a7552);for(i=0;i<16;i++){var x=(R()-.5)*.9,z=(R()-.5)*.9,s=.05+R()*.08;dkB(a,x-s/2,x+s/2,.02,.028,z-s/2,z+s/2,R()<.5?0x8a6646:0xab8661)}}
  else if(id==='cam_cascalho'){base(0xb9ad97);for(i=0;i<46;i++){var x2=(R()-.5)*.92,z2=(R()-.5)*.92,s2=.035+R()*.045;dkB(a,x2-s2/2,x2+s2/2,.02,.02+s2*.6,z2-s2/2,z2+s2/2,[0xd4cbb8,0xa59a86,0xc6bba5,0x938a78,0xe2dacb][i%5])}}
  else if(id==='cam_tabuas'){var W=[0xb98a55,0xa87a48,0xc4975f,0x9c6f40];for(i=0;i<5;i++){var z0=-.5+i*.2;dkB(a,-.5,.5,0,.045,z0+.012,z0+.19,W[(i+v)%4]);dkB(a,-.42,-.39,.045,.05,z0+.09,z0+.11,0x5a5f63);dkB(a,.39,.42,.045,.05,z0+.09,z0+.11,0x5a5f63)}}
  else if(id==='cam_passo'){var Sx=[[-.19,-.17,.4],[.2,.21,.36]];if(v%2)Sx=[[-.2,.18,.38],[.19,-.19,.4]];Sx.forEach(function(p,k){var s3=p[2];dkB(a,p[0]-s3/2,p[0]+s3/2,0,.05,p[1]-s3/2,p[1]+s3/2,k?0x9c9c94:0xa9a8a0);dkB(a,p[0]-s3/2+.04,p[0]+s3/2-.04,.05,.06,p[1]-s3/2+.04,p[1]+s3/2-.04,0xb5b4ab)})}
  else if(id==='cam_pedras'){base(0x8d7a5f,.015);var Q=[[-.5,0,-.5,0],[0,.5,-.5,-.05],[-.5,-.08,.05,.5],[-.03,.5,-.02,.5]];Q.forEach(function(q,k){var j1=R()*.04,j2=R()*.04;dkB(a,q[0]+.03+j1,q[1]-.03-j2,0,.05,q[2]+.03+j2,q[3]-.03-j1,[0xa9a8a0,0x9c9c94,0xb5b4ab,0x929189][(k+v)%4])})}
  else if(id==='cam_troncos'){base(0x6f8f3e,.012);var T=[[-.24,-.22,.36],[.22,-.18,.3],[-.18,.24,.3],[.24,.25,.34]];T.forEach(function(t){var s4=t[2];dkB(a,t[0]-s4/2,t[0]+s4/2,0,.06,t[1]-s4*.32,t[1]+s4*.32,0x7a5232);dkB(a,t[0]-s4*.32,t[0]+s4*.32,0,.06,t[1]-s4/2,t[1]+s4/2,0x7a5232);dkB(a,t[0]-s4/2+.03,t[0]+s4/2-.03,.06,.065,t[1]-s4*.32+.02,t[1]+s4*.32-.02,0xd2a86e);dkB(a,t[0]-s4*.32+.02,t[0]+s4*.32-.02,.06,.065,t[1]-s4/2+.03,t[1]+s4/2-.03,0xd2a86e);dkB(a,t[0]-s4/4,t[0]+s4/4,.065,.068,t[1]-s4/4,t[1]+s4/4,0xb98a55)})}
  else if(id==='cam_tijolo'){base(0xd6d0c2,.015);var Bc=[0xb5523b,0xa8472f,0xc25e45,0x9e4430];for(i=0;i<4;i++)for(j=0;j<4;j++){var hz=(i+j)%2===0,cx=-.375+i*.25,cz=-.375+j*.25;if(hz){dkB(a,cx-.115,cx+.115,0,.045,cz-.115,cz-.01,Bc[(i+j+v)%4]);dkB(a,cx-.115,cx+.115,0,.045,cz+.01,cz+.115,Bc[(i+j+v+1)%4])}else{dkB(a,cx-.115,cx-.01,0,.045,cz-.115,cz+.115,Bc[(i+j+v+2)%4]);dkB(a,cx+.01,cx+.115,0,.045,cz-.115,cz+.115,Bc[(i+j+v+3)%4])}}}
  else if(id==='cam_paralelepipedo'){base(0x6f6f68,.015);var Pc=[0x8f8f87,0x9a9a92,0x84847c,0xa3a39a];for(i=0;i<4;i++)for(j=0;j<4;j++){var o=j%2?.06:0,x3=-.5+i*.25+o;dkB(a,Math.max(-.5,x3+.015),Math.min(.5,x3+.235),0,.05,-.5+j*.25+.015,-.5+j*.25+.235,Pc[(i*3+j+v)%4])}}
  else if(id==='cam_musgo'){base(0x5f7d3a,.012);var M=[[-.25,-.25,.38],[.24,-.2,.34],[-.2,.24,.34],[.25,.26,.32]];M.forEach(function(m,k){var s5=m[2];dkB(a,m[0]-s5/2,m[0]+s5/2,0,.05,m[1]-s5/2,m[1]+s5/2,0x9c9c94);for(var q=0;q<3;q++){var mx=m[0]+(R()-.5)*s5*.7,mz=m[1]+(R()-.5)*s5*.7,ms=.06+R()*.05;dkB(a,mx-ms/2,mx+ms/2,.05,.06,mz-ms/2,mz+ms/2,R()<.5?0x5c9a3c:0x4b8a34)}});
    for(i=0;i<4;i++){var fx=(R()-.5)*.9,fz=(R()-.5)*.9;dkB(a,fx-.02,fx+.02,.012,.05,fz-.02,fz+.02,[0xffffff,0xf7d24a,0xc77dd6,0xf2a6c0][i])}}
  else if(id==='cam_ladrilho'){base(0xcfc6b0,.015);var Lc=[0xf1e6cc,0xeadfc3,0xf5ecd6,0xe5d9bb];for(i=0;i<2;i++)for(j=0;j<2;j++)dkB(a,-.5+i*.5+.02,-.02+i*.5,0,.045,-.5+j*.5+.02,-.02+j*.5,Lc[(i*2+j+v)%4])}
  return a;
}
function dkPathMesh(id,dd){
  var v=dd?Math.abs(((dd.x|0)*73856093)^((dd.y|0)*19349663))%4:0,key='dkp|'+id+'|'+v;
  var g=new THREE.Group(),m=dkMesh(GEOC[key]||voxGeo(dkPath(id,v),key));m.castShadow=false;g.add(m);return g;
}

/* ---------- animações: bambu e cerca florida balançam no vento; pétalas caem do arco de flores ---------- */
function dkAnimAdd(g,kind,seed){(window.DKAN||(window.DKAN=[])).push({g:g,k:kind,s:seed||0,p:null});if(!window.DKANR){window.DKANR=1;requestAnimationFrame(dkAnimTick)}}
function dkAnimTick(){
  var L=window.DKAN||[],t=performance.now()/1000;
  window.DKAN=L.filter(function(o){var on=false,q=o.g;while(q){if(q.isScene){on=true;break}q=q.parent}if(on)o.seen=1;return on||!o.seen});
  window.DKAN.forEach(function(o){
    if(!o.t0)o.t0=t;
    if(o.k==='sway'){var m=o.g.children[0];if(m){m.rotation.z=Math.sin(t*1.6+o.s)*.025;m.rotation.x=Math.sin(t*1.3+o.s*.7)*.018}}
    else if(o.k==='petals'){
      if(!o.p){o.p=[];var cols=[0xf2a6c0,0xe86a8e,0xffffff,0xf7d24a];for(var i=0;i<7;i++){var pm=new THREE.Mesh(new THREE.BoxGeometry(.045,.012,.045),new THREE.MeshLambertMaterial({color:cols[i%4]}));o.g.add(pm);o.p.push({m:pm,ph:i/7,x:(i/6-.5)*1.5,z:((i*37)%10/10-.5)*.4})}}
      o.p.forEach(function(p){var u=((t*.22+p.ph)%1),x=p.x+Math.sin(t*2+p.ph*9)*.12;p.m.position.set(x,2.35*(1-u),p.z+Math.cos(t*1.7+p.ph*5)*.08);p.m.rotation.set(t*3+p.ph*9,t*2,0);p.m.visible=u<.97})}
  });
  requestAnimationFrame(dkAnimTick);
}

/* ---------- ícones da loja: foto 3D de cada peça nova ---------- */
function dkIcons(){
  if(window.DKIC)return;window.DKIC=1;
  try{
    var cv=document.createElement('canvas');cv.width=240;cv.height=200;
    var r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true}),sc=new THREE.Scene(),sn=new THREE.DirectionalLight(0xfff2d0,.75);
    r.setClearColor(0,0);sc.add(new THREE.AmbientLight(0xffffff,.72));sn.position.set(5,12,7);sc.add(sn);
    var cam=new THREE.OrthographicCamera(-1,1,1,-1,-50,50);
    dkList().forEach(function(row){
      var id=row[0],g;if(isPath(id))return;
      if(isFence(id))g=fenceMeshV(id,-99,-99,0,null);
      else if(isGate(id))g=gateBuildV(id,new THREE.Group(),0,0);
      else{g=new THREE.Group();[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].forEach(function(p,k){var t=dkPathMesh(id,{x:k,y:k*3});t.position.set(p[0],0,p[1]);g.add(t)})}
      if(isFence(id)){var g2=fenceMeshV(id,-99,-99,0,null);g2.position.x=1;var g3=fenceMeshV(id,-99,-99,0,null);g3.position.x=-1;g.add(g2);g.add(g3)}
      sc.add(g);
      var bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3()),s=Math.max(sz.x,sz.z)*.62+sz.y*.42+.15;
      cam.left=-s*1.2;cam.right=s*1.2;cam.top=s;cam.bottom=-s;cam.position.set(c.x+5,c.y+4.4,c.z+5);cam.lookAt(c);cam.updateProjectionMatrix();
      r.render(sc,cam);BPRV[id]=[240,200,cv.toDataURL('image/png')];sc.remove(g);
    });
    r.dispose();
  }catch(e){try{reportErr(e)}catch(x){}}
}
setTimeout(function(){try{dkIcons()}catch(e){}},1500);
