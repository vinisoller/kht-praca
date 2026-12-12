/* ===== Lago de pesca novo (só visual): penhasco com cachoeiras, água clara com fundo, peixes de verdade nadando,
   cabana de pesca, deque, barco, lanternas, cerca com placa, juncos, vitórias-régias, árvores e animações.
   Mesmos tamanhos (5×4 · 6×5 · 7×6), mesma capacidade e mesmas funções. ===== */
var LGP={fishGeo:{}};
LGP.SP={ /* cor do corpo, costas, barriga, cauda, tamanho, listras */
  lambari:[0xc9d3db,0x8fa1b0,0xeef2f4,0xf2c94c,.15,0],acara:[0x5d7184,0x3e5062,0x8aa0b2,0x4a5d70,.18,0],tilapia:[0x9aa3ab,0x6d7882,0xd7dde2,0xc98b8b,.2,1],
  bagre:[0x6b6256,0x4b4339,0xb7ad9c,0x5a5248,.24,0],carpa:[0xf08a2c,0xc8641a,0xffd08a,0xf5a64b,.24,0],traira:[0x7a7342,0x575229,0xc8c08a,0x6b6438,.24,1],
  pacu:[0x7d8790,0x56606a,0xf0a050,0x606a74,.22,0],tucunare:[0xd9c23a,0x8fa33a,0xf2e28a,0xd9862c,.25,2],dourado:[0xf2b632,0xd4941a,0xffe08a,0xf28a2c,.26,0],pirarucu:[0x5a6068,0x3a4048,0x9aa0a6,0xc23a2a,.4,0]};
LGP.L=[null,{W:5,H:4,cx:0,cz:.22,A:2.12,B:1.38,CH:1.0},{W:6,H:5,cx:0,cz:.28,A:2.62,B:1.78,CH:1.2},{W:7,H:6,cx:0,cz:.33,A:3.12,B:2.18,CH:1.4}];
LGP.WS=-.05;LGP.BD=-.27;
function lgpRs(i){var v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
function lgpIn(x,z,P,k){var e=2.6,u=Math.abs((x-P.cx)/(P.A*k)),v=Math.abs((z-P.cz)/(P.B*k));return Math.pow(u,e)+Math.pow(v,e)<1}
function lgpModel(lv){
  var P=LGP.L[lv],hx=P.W/2,hz=P.H/2,Q=.125,a=[],w=[],WS=LGP.WS,BD=LGP.BD,meta={falls:[],wl:[],boat:null,swim:P,isl:null,hole:[]};
  function bx(o,x0,x1,y0,y1,z0,z1,c,pt,c2,per){var t;if(x1<x0){t=x0;x0=x1;x1=t}if(y1<y0){t=y0;y0=y1;y1=t}if(z1<z0){t=z0;z0=z1;z1=t}
    o.push(Math.round(x0*1000),Math.round(x1*1000),Math.round(y0*1000),Math.round(y1*1000),Math.round(z0*1000),Math.round(z1*1000),c,pt||0,c2||0,per?Math.round(per*2000):0)}
  function B(){bx.apply(null,[a].concat([].slice.call(arguments)))}
  function sh(c,k){return (Math.min(255,Math.round((c>>16&255)*k))<<16)|(Math.min(255,Math.round((c>>8&255)*k))<<8)|Math.min(255,Math.round((c&255)*k))}
  /* penhasco: perfil de morro (mais alto atrás da cachoeira principal, descendo para os lados) */
  var zF=P.cz-P.B+.22,FX=[[0],[0,-1.45],[0,-1.75,1.6]][lv-1],FW=[.78,.86,.96][lv-1];
  function prof(x){var d=Math.abs(x-FX[0])/(hx*1.05);return P.CH*Math.max(.22,1-d*d*.95)}
  /* lagoa afundada: grama fininha em volta (cobre o chão pintado) e, dentro do recorte, paredes de terra, fundo e água */
  var nz=Math.round(P.H/Q),nx=Math.round(P.W/Q),G=[];
  for(var zi=0;zi<nz;zi++){G[zi]=[];var zc=-hz+zi*Q+Q/2;for(var xi=0;xi<nx;xi++)G[zi][xi]=lgpIn(-hx+xi*Q+Q/2,zc,P,1)&&zc>zF-.25}
  function wet(zi,xi){return zi>=0&&zi<nz&&xi>=0&&xi<nx&&G[zi][xi]}
  for(var zi=0;zi<nz;zi++){var z0=-hz+zi*Q,z1=z0+Q,zc=(z0+z1)/2,run=null;
    for(var i=0;i<=nx;i++){var v=i<nx?G[zi][i]:null;if(run&&run.v===v){run.n++;continue}
      if(run){var x0=-hx+run.s*Q,x1=x0+run.n*Q;
        if(!run.v)B(x0,x1,0,.045,z0,z1,(zi%2)?0x84cf52:0x7dc84d,5,0x78c24a,.125);
        else{meta.hole.push([x0,x1,z0,z1]);B(x0,x1,BD-.03,BD,z0,z1,(zi%2)?0x2d5a4f:0x2a5449);bx(w,x0,x1,BD,WS,z0,z1,lgpIn(x0+(x1-x0)/2,zc,P,.62)?((zi%2)?0x1a63a8:0x1d6bb3):((zi%2)?0x2479c4:0x2a82cc))}}
      if(i<nx)run={v:v,s:i,n:1}}
    for(var xi=0;xi<nx;xi++){if(!G[zi][xi])continue;var x0=-hx+xi*Q,x1=x0+Q,dc=(zi+xi)%2?0x7a5034:0x6e482e;
      if(!wet(zi,xi-1))B(x0,x0+.02,BD-.03,.045,z0,z1,dc);if(!wet(zi,xi+1))B(x1-.02,x1,BD-.03,.045,z0,z1,dc);
      if(!wet(zi-1,xi))B(x0,x1,BD-.03,.045,z0,z0+.02,dc);if(!wet(zi+1,xi))B(x0,x1,BD-.03,.045,z1-.02,z1,dc)}}
  /* fundo: areia, pedrinhas e plantas aquáticas */
  for(var i=0;i<30+lv*12;i++){var tx=P.cx+(lgpRs(i)-.5)*2*P.A*.88,tz=P.cz+(lgpRs(i+50)-.5)*2*P.B*.88;if(!lgpIn(tx,tz,P,.93)||tz<zF)continue;
    if(i%3===0){var hh=.06+lgpRs(i+7)*.1;B(tx-.02,tx+.02,BD,BD+hh,tz-.02,tz+.02,0x3f8f4a);B(tx+.02,tx+.05,BD,BD+hh*.7,tz-.015,tz+.015,0x4fa356)}
    else B(tx-.045,tx+.045,BD,BD+.03,tz-.04,tz+.04,i%2?0xc9b98a:0x6f7a78)}
  /* margem no nível do chão: pedras com musgo, tufos de grama */
  var NS=Math.round(34+(P.A+P.B)*10),STC=[0x8e949a,0x9ca2a8,0x7d8389,0xa6aaa2];
  for(var i=0;i<NS;i++){var t=i/NS*6.2832,c=Math.cos(t),s2=Math.sin(t),px=P.cx+(c<0?-1:1)*Math.pow(Math.abs(c),2/2.6)*(P.A+.04),pz=P.cz+(s2<0?-1:1)*Math.pow(Math.abs(s2),2/2.6)*(P.B+.04);
    if(pz<zF+.15)continue;if(px>P.cx+P.A-.6&&Math.abs(pz-(P.cz+P.B*.35))<.32)continue;
    if(lgpRs(i+31)>.72){B(px-.05,px+.05,.04,.1+lgpRs(i)*.04,pz-.05,pz+.05,0x5f9e3a);continue}
    var sx=.14+lgpRs(i+3)*.16,sz=.12+lgpRs(i+7)*.14,top=.1+lgpRs(i+5)*.1,cs=STC[i%4];
    B(px-sx/2,px+sx/2,-.06,top,pz-sz/2,pz+sz/2,cs,5,sh(cs,.72),.1);if(lgpRs(i+11)>.45)B(px-sx*.35,px+sx*.35,top,top+.03,pz-sz*.35,pz+sz*.35,0x5f9e3a)}
  /* penhasco de pedras irregulares (3 fileiras: fundo, meio, frente) com musgo, arbustos e flores */
  var rows=[[-hz,zF-.55,1],[zF-.55,zF-.22,.78],[zF-.22,zF+.02,.5]];
  for(var x=-hx;x<hx-1e-6;x+=.25){var k=Math.round((x+hx)/.25),hm=prof(x+.125);
    var inF=FX.map(function(f,j){return Math.abs(x+.125-f)<(j?FW*.45:FW/2)});var isF=inF.some(function(v){return v});
    rows.forEach(function(r,ri){var hh=hm*r[2]*(.88+.22*lgpRs(k*3+ri));if(isF&&ri===2)return;
      var jx=(lgpRs(k*5+ri)-.5)*.05,jz=(lgpRs(k*7+ri)-.5)*.06,cs=STC[(k+ri)%4],z0r=r[0]+(ri?jz:0),z1r=r[1]+jz;
      if(isF&&ri===1){hh=hm*.98;z1r=zF-.15;jx=0}
      B(x+jx,x+.25+jx,-.06,hh,z0r,z1r,cs,5,sh(cs,.72),ri===2?.2:.3);
      if(!isF||ri===0){B(x+jx+.02,x+.23+jx,hh,hh+.04,r[0]+.03,r[1]-.03,lgpRs(k+ri*9)>.5?0x5f9e3a:0x6aab42,5,0x4f8f35,.09);
        if(lgpRs(k*11+ri)>.62&&ri===0){B(x+.03,x+.19,hh+.04,hh+.18,r[0]+.1,r[0]+.28,0x4f9a36);B(x+.1,x+.24,hh+.04,hh+.13,r[0]+.25,r[0]+.4,0x5fae3f)}
        if(lgpRs(k*13+ri)>.7){var fx=x+.06+lgpRs(k)*.12;B(fx,fx+.05,hh+.04,hh+.1,(r[0]+r[1])/2-.02,(r[0]+r[1])/2+.03,[0xe8505b,0xf4c542,0xb98be0,0xffffff][k%4])}
        if(ri===2&&lgpRs(k+77)>.45)B(x+.05,x+.075,hh*.3,hh,r[1]+jz,r[1]+jz+.02,0x4f8f35)}});
  }
  /* cachoeiras: canal no topo, lábio com espuma, cortina de água listrada e piscina de espuma na base */
  FX.forEach(function(f,j){var fw=j?FW*.42:FW,top=prof(f)+(j?-.05:.02);
    bx(w,f-fw/2,f+fw/2,top-.03,top+.005,-hz+.08,zF-.18,0x4fb3ee,2,0x7fcdf5,.07);
    [-1,1].forEach(function(sd){var xa=f+sd*fw/2,xb=f+sd*(fw/2+.14),cs=STC[(j+(sd>0?1:2))%4];B(xa,xb,-.06,top+.06,-hz+.05,zF+.05,cs,5,sh(cs,.72),.16);B(xa+sd*.01,xb-sd*.01,top+.06,top+.1,-hz+.1,zF,0x5f9e3a,5,0x4f8f35,.09);
      B(xb,xb+sd*.1,-.06,top*.55,zF-.3,zF+.12,STC[(j+3)%4],5,sh(STC[(j+3)%4],.72),.14)});
    B(f-fw/2-.06,f+fw/2+.06,top-.06,top-.02,-hz+.05,zF-.15,0x7d8389,5,0x6c7278,.1);
    B(f-fw/2,f+fw/2,top-.02,top+.02,zF-.2,zF-.12,0xeaf8ff);
    B(f-fw/2,f+fw/2,WS,top,zF-.12,zF-.09,0x8fd8fb,1,0xd8f2fd,.05);
    B(f-fw/2-.04,f+fw/2+.04,WS,top*.98,zF-.15,zF-.12,0x5f6e78,5,0x52606a,.1);
    if(!j&&lv>1){var my=top*.52;B(f-fw/2-.05,f+fw/2+.05,my-.08,my,zF-.12,zF+.06,0x7d8389,5,0x6c7278,.08);B(f-fw/2,f+fw/2,my,my+.025,zF-.09,zF+.06,0xeaf8ff);B(f-fw/2+.02,f+fw/2-.02,WS,my,zF+.06,zF+.085,0x9fe0fc,1,0xe2f6fe,.05)}
    var fz=zF+(!j&&lv>1?.1:-.06);B(f-fw/2-.1,f+fw/2+.1,WS,WS+.025,fz,fz+.2,0xf2fbff);B(f-fw/2,f+fw/2,WS,WS+.035,fz+.02,fz+.12,0xffffff);
    meta.falls.push({x:f,w:fw,top:top,z:zF-.085,base:WS,mz:(!j&&lv>1)?zF+.09:null,my:(!j&&lv>1)?top*.52:null})});
  /* deque na margem direita da frente com barco */
  var dz=P.cz+P.B*.35,dxS=P.cx+P.A+.12,dxE=dxS-.95;
  for(var x=dxE;x<dxS-1e-6;x+=.12)B(x,Math.min(dxS,x+.11),.06,.11,dz-.18,dz+.18,(Math.round((x-dxE)/.12)%2)?0xa5733f:0x956535);
  [[dxE+.02,dz-.21],[dxE+.02,dz+.14],[dxE+.48,dz-.21],[dxE+.48,dz+.14]].forEach(function(p){B(p[0],p[0]+.07,BD,.13,p[1],p[1]+.07,0x6a4628)});
  meta.boat={x:dxE+.38,z:dz+.4,y:WS};
  function lamp(x,z,h){B(x-.03,x+.03,0,h,z-.03,z+.03,0x4a3424);B(x-.07,x+.07,h,h+.03,z-.07,z+.07,0x2e2218);B(x-.055,x+.055,h+.03,h+.15,z-.055,z+.055,0xf7d36a);B(x-.075,x+.075,h+.15,h+.19,z-.075,z+.075,0x2e2218);
    [[x+.057,h+.09,z,.006,.1,.09],[x,h+.09,z+.057,.09,.1,.006],[x-.057,h+.09,z,.006,.1,.09],[x,h+.09,z-.057,.09,.1,.006]].forEach(function(p){meta.wl.push(p)})}
  lamp(dxE+.05,dz-.26,.5);lamp(-hx+.22,hz-.2,.55);if(lv>1)lamp(hx-.2,P.cz-.1,.55);
  /* placa com peixe na frente à esquerda */
  var sxp=-hx+.55,sz0=hz-.12;B(sxp-.03,sxp+.03,0,.5,sz0-.03,sz0+.03,0x6a4628);B(sxp+.42,sxp+.48,0,.5,sz0-.03,sz0+.03,0x6a4628);
  B(sxp-.05,sxp+.5,.26,.53,sz0-.05,sz0-.01,0x8a5a33,2,0x7a4e2c,.06);B(sxp+.08,sxp+.33,.34,.44,sz0-.06,sz0-.04,0xe8eef2);B(sxp+.3,sxp+.38,.32,.46,sz0-.06,sz0-.04,0xe8eef2);B(sxp+.11,sxp+.14,.39,.42,sz0-.07,sz0-.055,0x2a2a2a);
  /* juncos e taboas, flores no gramado */
  [[-.92,.3],[-.75,.75],[-.3,.97],[.45,.92],[-.97,-.15],[.9,.55],[.2,.98]].slice(0,4+lv).forEach(function(r,j){var rx=P.cx+r[0]*P.A,rz=P.cz+r[1]*P.B;
    for(var q=0;q<6;q++){var ox=(lgpRs(j*7+q)-.5)*.24,oz=(lgpRs(j*9+q)-.5)*.16,hh=.26+lgpRs(j*5+q)*.26;B(rx+ox-.012,rx+ox+.012,WS,hh,rz+oz-.012,rz+oz+.012,q%2?0x6fae3e:0x5f9e3a);if(q%2===0)B(rx+ox-.02,rx+ox+.02,hh-.07,hh,rz+oz-.02,rz+oz+.02,0x6a4428)}});
  for(var i=0;i<16+lv*6;i++){var tx=-hx+.12+lgpRs(i+300)*(P.W-.24),tz=-hz+.12+lgpRs(i+400)*(P.H-.24);if(lgpIn(tx,tz,P,1.1)||tz<zF+.1)continue;
    B(tx-.01,tx+.01,.045,.12,tz-.01,tz+.01,0x4f8f35);B(tx-.03,tx+.03,.12,.16,tz-.03,tz+.03,[0xe8505b,0xf4c542,0xf08bc0,0xb98be0,0xffffff][i%5])}
  /* árvores nas pontas do penhasco (nível 2+) */
  function tree(x,z,s,yb){B(x-.07*s,x+.07*s,yb,yb+.55*s,z-.07*s,z+.07*s,0x6a4428,2,0x5a3a20,.05);var y0=yb+.45*s;
    [[0,0,0,.36],[-.16,.1,.06,.24],[.15,.08,-.08,.24],[0,.3,0,.26],[.06,.16,.16,.22]].forEach(function(c,j){var r=c[3]*s;B(x+c[0]*s-r/2,x+c[0]*s+r/2,y0+c[1]*s,y0+c[1]*s+r,z+c[2]*s-r/2,z+c[2]*s+r/2,j%2?0x4f9a36:0x5fae3f)})}
  if(lv>1){tree(-hx+.3,-hz+.35,1.1,prof(-hx+.3)*.9);tree(hx-.3,-hz+.35,1.0,prof(hx-.3)*.9)}
  /* vitórias-régias e ilhota */
  var LP=[[.35,.25],[-.45,-.1],[.1,.55],[-.25,.5],[.55,-.05],[-.62,.25],[.25,.0],[-.1,.75]];LP.slice(0,3+lv).forEach(function(p,j){var lx=P.cx+p[0]*P.A,lz=P.cz+p[1]*P.B,r=.1+lgpRs(j)*.05;
    B(lx-r,lx+r,WS,WS+.012,lz-r*.7,lz+r*.7,0x4f9a36);B(lx-r*.7,lx+r*.7,WS,WS+.012,lz-r,lz+r,0x4f9a36);if(j%2===0){B(lx-.03,lx+.03,WS+.012,WS+.05,lz-.03,lz+.03,0xf6a6c8);B(lx-.012,lx+.012,WS+.05,WS+.06,lz-.012,lz+.012,0xf6e27a)}});
  if(lv>1){var ix=P.cx-.38*P.A,iz=P.cz+.12*P.B;meta.isl=[ix,iz,.34];B(ix-.28,ix+.26,BD,.02,iz-.2,iz+.22,0x8e949a,5,0x7a8086,.08);B(ix-.2,ix+.18,.02,.08,iz-.14,iz+.16,0x7d8389,5,0x6c7278,.08);B(ix-.16,ix+.14,.08,.11,iz-.11,iz+.12,0x5f9e3a);
    for(var q=0;q<4;q++)B(ix-.1+q*.06,ix-.085+q*.06,.11,.24+lgpRs(q)*.08,iz-.02,iz+.005,0x6fae3e)}
  meta.water=w;meta.zF=zF;return {b:a,m:meta};
}
/* peixe em blocos (comprimento ao longo de +x) */
function lgpFishGeo(sp){
  if(LGP.fishGeo[sp])return LGP.fishGeo[sp];var C=LGP.SP[sp]||LGP.SP.tilapia,L=1000,h=Math.round(L*(FSHP&&FSHP[sp]?FSHP[sp][1]:.35)),wd=Math.round(h*.55),o=[];
  function b(x0,x1,y0,y1,z0,z1,c,pt,c2,per){o.push(x0,x1,y0+1000,y1+1000,z0,z1,c,pt||0,c2||0,per||0)}
  b(-L*.35,L*.45,-h*.15,h*.5,-wd/2,wd/2,C[0],C[5]===1?1:(C[5]===2?1:0),C[5]?C[1]:0,C[5]?160:0);
  b(-L*.3,L*.4,h*.5,h*.62,-wd*.35,wd*.35,C[1]);b(-L*.28,L*.38,-h*.38,-h*.15,-wd*.42,wd*.42,C[2]);
  b(L*.45,L*.55,-h*.05,h*.42,-wd*.38,wd*.38,C[0]);b(L*.38,L*.46,h*.1,h*.24,wd*.5,wd*.58,0x111111);b(L*.38,L*.46,h*.1,h*.24,-wd*.58,-wd*.5,0x111111);
  b(-L*.62,-L*.35,-h*.1,h*.35,-wd*.12,wd*.12,C[3]);b(-L*.72,-L*.55,-h*.4,-h*.05,-wd*.1,wd*.1,C[3]);b(-L*.72,-L*.55,h*.3,h*.65,-wd*.1,wd*.1,C[3]);
  b(-L*.05,L*.18,h*.62,h*.85,-wd*.08,wd*.08,C[1]);
  if(sp==='tucunare')b(-L*.5,-L*.4,h*.05,h*.25,wd*.12,wd*.16,0x1a1a1a);
  if(sp==='bagre'){b(L*.5,L*.68,-h*.08,-h*.02,wd*.3,wd*.36,0x2a2420);b(L*.5,L*.68,-h*.08,-h*.02,-wd*.36,-wd*.3,0x2a2420)}
  return LGP.fishGeo[sp]=voxGeo(o,'fish_'+sp);
}
/* recorte do chão: a água marca o stencil e o chão/borda/pisos não desenham ali, deixando ver a lagoa afundada */
function lgpStencil(){
  if(LGP.st)return;LGP.st=1;
  function T(m){if(!m)return;m.stencilWrite=true;m.stencilRef=1;m.stencilFunc=THREE.NotEqualStencilFunc;m.stencilFail=THREE.KeepStencilOp;m.stencilZFail=THREE.KeepStencilOp;m.stencilZPass=THREE.KeepStencilOp;m.stencilWriteMask=0;m.needsUpdate=true}
  try{T(ground.material);T(border.material);T(outer.material);if(!LGP.tmat){LGP.tmat=new THREE.MeshLambertMaterial({vertexColors:true});T(LGP.tmat)}
    TILEG.children.forEach(function(c){c.material=LGP.tmat})}catch(e){}
}
function lgpMesh(dd){
  var LV=Math.max(1,Math.min(3,+(dd&&dd.lv)||1)),M=lgpModel(LV),m=M.m,P=m.swim,g=new THREE.Group();
  if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
  lgpStencil();
  var base=new THREE.Mesh(voxGeo(M.b,'lgp'+LV),VMAT);base.castShadow=false;base.receiveShadow=true;g.add(base);
  if(!LGP.hmat)LGP.hmat=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp,stencilFail:THREE.KeepStencilOp,stencilZFail:THREE.KeepStencilOp});
  var HP=[],HI=[];m.hole.forEach(function(h,i){var k=i*4;HP.push(h[0],.002,h[2],h[1],.002,h[2],h[1],.002,h[3],h[0],.002,h[3]);HI.push(k,k+3,k+2,k,k+2,k+1)});
  var hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute(HP,3));hg.setIndex(HI);var hole=new THREE.Mesh(hg,LGP.hmat);hole.renderOrder=-5;g.add(hole);
  if(!LGP.wmat)LGP.wmat=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.58,depthWrite:false});
  var wm=new THREE.Mesh(voxGeo(m.water,'lgpw'+LV),LGP.wmat);wm.renderOrder=2;wm.receiveShadow=true;g.add(wm);
  dnInit();
  /* barco */
  var bo=[];function b(x0,x1,y0,y1,z0,z1,c){bo.push(Math.round(x0*1000),Math.round(x1*1000),Math.round(y0*1000),Math.round(y1*1000),Math.round(z0*1000),Math.round(z1*1000),c,0,0,0)}
  b(-.32,.32,-.03,.05,-.12,.12,0x8a5a33);b(-.36,.36,.05,.12,-.14,-.12,0x9a6a3e);b(-.36,.36,.05,.12,.12,.14,0x9a6a3e);b(-.36,-.32,.05,.12,-.12,.12,0x9a6a3e);b(.32,.4,.03,.12,-.08,.08,0x9a6a3e);
  b(-.05,.05,.05,.08,-.12,.12,0x7a4e2c);b(.12,.16,.08,.11,-.3,.12,0xb98a55);
  var boat=new THREE.Group(),bm=new THREE.Mesh(voxGeo(bo,'lgpboat'),VMAT);bm.castShadow=true;boat.add(bm);boat.position.set(m.boat.x,m.boat.y,m.boat.z);boat.rotation.y=.25;g.add(boat);
  /* água caindo e espuma */
  var FA=m.falls.length,streak=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:0xf4fbff}),FA*18),foam=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:0xffffff}),FA*10),mist=new THREE.InstancedMesh(DNG.box,new THREE.MeshBasicMaterial({color:0xeaf6ff,transparent:true,opacity:.45,depthWrite:false}),FA*6);mist.frustumCulled=false;mist.renderOrder=4;g.add(mist);
  streak.frustumCulled=false;foam.frustumCulled=false;g.add(streak);g.add(foam);
  /* peixes */
  var fishes=[],sig='',FIM={};
  function syncFish(){var fi=(dd&&dd.fi)||[],s2=fi.map(function(f){return f.s}).join(',');if(s2===sig)return;sig=s2;
    Object.keys(FIM).forEach(function(k){g.remove(FIM[k]);FIM[k].dispose&&FIM[k].dispose()});FIM={};fishes=[];var cnt={};
    fi.forEach(function(f){var sp=LGP.SP[f.s]?f.s:'tilapia';cnt[sp]=(cnt[sp]||0)+1});
    Object.keys(cnt).forEach(function(sp){var im=new THREE.InstancedMesh(lgpFishGeo(sp),VMAT,cnt[sp]);im.frustumCulled=false;im.userData.n=0;g.add(im);FIM[sp]=im});
    fi.forEach(function(f,i){var sp=LGP.SP[f.s]?f.s:'tilapia',C=LGP.SP[sp],sc=C[4]*1.7*(.85+.3*lgpRs(i+7)),im=FIM[sp];
      fishes.push({im:im,k:im.userData.n++,sc:sc,ph:lgpRs(i)*6.28,sp:.18+lgpRs(i+3)*.22,rx:P.A*(.35+.4*lgpRs(i+5)),rz:P.B*(.3+.4*lgpRs(i+9)),cx:P.cx+(lgpRs(i+11)-.5)*P.A*.3,cz:P.cz+(lgpRs(i+13)-.5)*P.B*.3,y:-.19+lgpRs(i+15)*.08,dir:lgpRs(i+17)>.5?1:-1})})}
  syncFish();
  /* peixe que pula + respingo */
  var jf=new THREE.Group(),jm=new THREE.Mesh(lgpFishGeo('lambari'),VMAT);jm.scale.setScalar(.28);jm.position.y=-.28;jf.add(jm);jf.visible=false;g.add(jf);
  var spl=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:0xeefaff}),8);spl.frustumCulled=false;g.add(spl);
  /* libélula (nível 2+) */
  var dfly=null;if(LV>1){dfly=new THREE.Group();var d1=new THREE.Mesh(DNG.box,new THREE.MeshLambertMaterial({color:0x2f7fd8}));d1.scale.set(.09,.018,.018);dfly.add(d1);var w1=new THREE.Mesh(DNG.box,new THREE.MeshBasicMaterial({color:0xdff4ff,transparent:true,opacity:.7}));w1.scale.set(.03,.004,.1);dfly.add(w1);dfly.userData.w=w1;g.add(dfly)}
  /* ondinhas e brilhos (mesmo sistema do lago antigo) */
  [[.3,.2],[-.5,-.3],[.6,-.5]].slice(0,1+Math.min(LV,2)).forEach(function(pt,n){var rings=[],sparks=[],px=P.cx+pt[0]*P.A*.7,pz=P.cz+pt[1]*P.B*.7;
    for(var q2=0;q2<5;q2++){var a2=lgpRs(q2+40+n*20)*6.283,r2=Math.sqrt(lgpRs(q2+50+n*20))*.6;var sp=new THREE.Mesh(new THREE.PlaneGeometry(.07,.07),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));sp.rotation.x=-Math.PI/2;sp.position.set(px+Math.cos(a2)*r2,LGP.WS+.006,pz+Math.sin(a2)*r2*.7);sp.renderOrder=3;g.add(sp);sparks.push({m:sp,ph:lgpRs(q2+60+n*20)*6.283})}
    WATERA.push({rings:rings,sparks:sparks})});
  /* fumaça da chaminé e luz das lanternas/janela à noite (sistemas das outras construções) */
  var key='lagopArt'+LV;BFXD[key]={wl:m.wl};bfxAttach(g,key);
  var prev=g.userData.an,jt={t0:-99,x:0,z:0};
  g.userData.an=function(ts){if(prev)prev(ts);if(!cfg('bfx'))return;var t=ts/1000,i,k;
    syncFish();
    fishes.forEach(function(f,i){var a=f.ph+t*f.sp*f.dir,x=f.cx+Math.cos(a)*f.rx+.08*Math.sin(t*.7+i),z=f.cz+Math.sin(a*1.3)*f.rz,
        dx=-Math.sin(a)*f.rx*f.dir,dz=Math.cos(a*1.3)*1.3*f.rz*f.dir;
      if(m.isl){var ddx=x-m.isl[0],ddz=z-m.isl[1],dd2=Math.sqrt(ddx*ddx+ddz*ddz);if(dd2<m.isl[2]){x=m.isl[0]+ddx/dd2*m.isl[2];z=m.isl[1]+ddz/dd2*m.isl[2]}}
      DNO.position.set(x,f.y+.01*Math.sin(t*2+i)-f.sc,z);DNO.rotation.set(0,Math.atan2(-dz,dx)+.18*Math.sin(t*9+i*2),0);DNO.scale.setScalar(f.sc);DNO.updateMatrix();f.im.setMatrixAt(f.k,DNO.matrix)});
    DNO.rotation.set(0,0,0);Object.keys(FIM).forEach(function(k){FIM[k].instanceMatrix.needsUpdate=true});
    /* água caindo (2 degraus quando há ressalto), espuma e névoa */
    for(i=0;i<FA;i++){var F=m.falls[i];for(k=0;k<18;k++){var u=((t*1.1+k/18*2.7+i*.31)%1),tier2=F.my&&k>=9,y0=tier2?F.my:F.top,y1=tier2?F.base:(F.my||F.base),zz=tier2?F.mz:F.z,
        y=y0-(y0-y1)*u,x=F.x+(lgpRs(k+i*18)-.5)*F.w*.9,s=.035+.035*lgpRs(k+3);
        DNO.position.set(x,y,zz+.012);DNO.scale.set(s,.11+.08*u,.02);DNO.rotation.y=0;DNO.updateMatrix();streak.setMatrixAt(i*18+k,DNO.matrix)}
      for(k=0;k<10;k++){var u2=((t*.8+k/10+i*.2)%1),s2=.06+.07*Math.sin(u2*3.1416);DNO.position.set(F.x+(lgpRs(k+i*10+50)-.5)*F.w*1.15,F.base+.02+u2*.05,(F.mz||F.z)+.06+lgpRs(k+60)*.14);DNO.scale.set(s2,s2*.6,s2);DNO.updateMatrix();foam.setMatrixAt(i*10+k,DNO.matrix)}
      for(k=0;k<6;k++){var u3=((t*.35+k/6+i*.4)%1),s3=(.1+.14*u3)*(1-u3);DNO.position.set(F.x+(lgpRs(k+i*6+90)-.5)*F.w,F.base+.05+u3*.45,(F.mz||F.z)+.1+u3*.15);DNO.scale.set(s3,s3*.7,s3);DNO.updateMatrix();mist.setMatrixAt(i*6+k,DNO.matrix)}}
    streak.instanceMatrix.needsUpdate=true;foam.instanceMatrix.needsUpdate=true;mist.instanceMatrix.needsUpdate=true;
    /* barco balançando */
    boat.rotation.z=.05*Math.sin(t*1.3);boat.rotation.x=.03*Math.sin(t*1.7+1);boat.position.y=m.boat.y-.01+.015*Math.sin(t*1.5);
    /* pulo de peixe a cada ~7s */
    var jp=(t-jt.t0);if(jp>7){jt.t0=t;var aa=lgpRs(Math.floor(t))*6.28;jt.x=P.cx+Math.cos(aa)*P.A*.45;jt.z=P.cz+Math.sin(aa)*P.B*.45;jt.d=lgpRs(Math.floor(t)+3)>.5?1:-1;jp=0}
    if(jp<.9){var u3=jp/.9;jf.visible=true;jf.position.set(jt.x+(u3-.5)*.4*jt.d,LGP.WS-.04+.4*4*u3*(1-u3),jt.z);jf.rotation.set(0,jt.d>0?0:Math.PI,(.5-u3)*2.2*jt.d);}else jf.visible=false;
    for(k=0;k<8;k++){var sp2=0,u4=0;if(jp<1.6){var e2=k<4?jp:jp-.9;u4=e2/.6;if(e2>0&&e2<.6)sp2=.035*(1-u4)}var ang=k*.785;DNO.position.set(jt.x+(k<4?-.2*jt.d:.2*jt.d)+Math.cos(ang)*u4*.12,LGP.WS+.01+.15*u4*(1-u4)*4,jt.z+Math.sin(ang)*u4*.1);DNO.scale.setScalar(sp2);DNO.updateMatrix();spl.setMatrixAt(k,DNO.matrix)}
    spl.instanceMatrix.needsUpdate=true;
    if(dfly){var q=t*.45;dfly.position.set(P.cx+Math.cos(q)*P.A*.55+.15*Math.sin(t*2.3),.3+.06*Math.sin(t*3.1),P.cz+Math.sin(q*1.4)*P.B*.5);dfly.rotation.y=-q+1.6+.3*Math.sin(t*1.7);dfly.userData.w.scale.z=.1*(.5+.5*Math.abs(Math.sin(t*40)))}
  };
  g.userData.an(1700);
  return g;
}
(function(){var _dm=decoMesh;decoMesh=function(id,dd){if(id==='lagop'){try{return lgpMesh(dd)}catch(e){console.error('lago novo',e)}}return _dm(id,dd)}})();
/* miniatura do lago na loja e na tela de pesca */
BPRV.lagop=[176,108,"@@IMG:lagop.webp@@"];

/* se o jogo montou as construções antes deste módulo, refaz para o lago novo aparecer sem precisar mover */
try{if(typeof DG!=='undefined'&&DG.length&&S&&S.deco&&S.deco.some(function(d){return d.id==='lagop'}))rebuildDeco()}catch(e){}
