  /* ===== NÍVEL 1: banca ===== */
  if(lv===1){
    post(-1.5,-.9,0,2.05,.16);post(1.42,-.9,0,2.05,.16);post(-1.5,.8,0,1.72,.16);post(1.42,.8,0,1.72,.16);
    bx(-1.58,1.5,1.92,2.06,-.98,-.82,BR);bx(-1.58,1.5,1.58,1.68,.72,.88,BR);bx(-1.58,-1.42,1.58,1.68,-.9,.8,BR);bx(1.34,1.5,1.58,1.68,-.9,.8,BR);
    bx(-1.42,1.34,0,1.92,-.9,-.78,WM[0],WM[1],.16,1);bx(-1.42,1.34,.96,1.04,-.78,-.74,BR);
    bx(-1.2,1.1,1.04,1.1,-.78,-.5,WL[0],WL[1],.1,1);
    [[-.9,0],[-.2,1],[.55,2]].forEach(function(q){crate(q[0],-.64,.24,1.1,q[1]>0,q[1])});
    counter(-1.2,.95,-.05,.52,1);
    awning(-1.6,1.5,-.6,1.98,.82,1.74,4);
    bx(-.95,-.85,1.98,2.78,-.96,-.84,WD[0],WD[1],.09,1);bx(.85,.95,1.98,2.78,-.96,-.84,WD[0],WD[1],.09,1);
    sign(0,2.08,-1.0,1.9,.72);
    bx(-1.54,-1.18,1.46,1.54,.78,.86,BR);bx(1.1,1.46,1.46,1.54,.78,.86,BR);bx(-1.2,-1.16,1.2,1.46,.98,1.02,ROPE);bx(1.12,1.16,1.2,1.46,.98,1.02,ROPE);
    lan(-1.18,1.2,1.0);lan(1.14,1.2,1.0);
    netZ(.9,1.35,.62,1.52,.9);
    post(2.25,-.15,0,2.55,.12);bx(1.72,2.31,2.38,2.46,-.19,-.11,BR);banner(2.23,2.38,-.15,7,'ban');
    barrel(-1.95,.2,.32,.62,true);
    crate(1.8,.8,.5,0,true,0);crate(1.4,1.3,.5,0,true,1);crate(1.8,.8,.4,.5,false,0);
    fenceRun(-2.4,-.5,1.78,'x');
    bush(-2.15,-1.35,1,0);bush(2.1,.15,.9,1);
  }
  if(lv===2){
    var HC=[0xd9b98a,0xcaa876];
    bx(-1.78,1.58,0,.22,-1.78,-.05,ST[0],ST[1],.12);
    bx(-1.75,1.55,.22,1.8,-1.75,-.1,HC[0],HC[1],.15,1);
    [-1.7,-.55,.5,1.5].forEach(function(x){bx(x-.06,x+.06,.22,1.8,-.14,-.08,BR)});bx(-1.8,1.6,1.7,1.82,-.14,-.04,BR);bx(-1.8,1.6,.2,.3,-.14,-.04,BR);
    [-1.7,-1.2,-.7,-.15].forEach(function(z){bx(1.5,1.6,.22,1.8,z-.06,z+.06,BR)});bx(1.5,1.6,1.7,1.82,-1.8,-.04,BR);bx(1.5,1.6,.2,.3,-1.8,-.04,BR);
    /* porta e janelas */
    bx(.6,1.2,.22,1.35,-.15,-.07,WD[0],WD[1],.1,1);bx(.55,1.25,1.35,1.45,-.16,-.05,DK);bx(.55,.6,.22,1.35,-.16,-.05,DK);bx(1.2,1.25,.22,1.35,-.16,-.05,DK);cub(1.1,.75,-.17,.06,0xffd24a);
    bx(-1.4,-.85,.85,1.4,-.13,-.1,0x9fd4ee);bx(-1.45,-.8,1.4,1.46,-.15,-.06,BR);bx(-1.45,-.8,.8,.86,-.15,-.06,BR);bx(-1.45,-1.4,.8,1.46,-.15,-.06,BR);bx(-.85,-.8,.8,1.46,-.15,-.06,BR);bx(-1.13,-1.1,.85,1.4,-.14,-.07,BR);
    bx(-1.58,-1.47,.85,1.4,-.15,-.07,RB[0],RB[1],.1,1);bx(-.78,-.67,.85,1.4,-.15,-.07,RB[0],RB[1],.1,1);
    bx(1.52,1.56,.85,1.4,-1.25,-.7,0x9fd4ee);bx(1.52,1.62,1.4,1.46,-1.3,-.65,BR);bx(1.52,1.62,.8,.86,-1.3,-.65,BR);bx(1.52,1.62,.8,1.46,-1.3,-1.25,BR);bx(1.52,1.62,.8,1.46,-.7,-.65,BR);
    /* telhado, chaminé e placa sobre a água da frente */
    gable(-2.0,1.8,.2,-2.0,1.8,.17,.2,5);
    chimney(.95,-1.25,1.8,3.1,.42);
    /* placa sobre o beiral, apoiada em dois pés */
    bx(-.85,-.75,1.8,2.2,.0,.16,WD[0],WD[1],.09,1);bx(.45,.55,1.8,2.2,.0,.16,WD[0],WD[1],.09,1);
    sign(-.15,1.84,.16,1.7,.7);
    /* toldo, bancada e lanternas */
    awning(-1.6,1.3,.15,1.78,1.0,1.5,4);
    post(-1.55,.95,0,1.5,.14);post(1.25,.95,0,1.5,.14);
    counter(-1.3,.75,.28,.88,2);
    bx(-1.56,-1.3,1.3,1.38,.98,1.1,BR);bx(1.08,1.3,1.3,1.38,.98,1.1,BR);bx(-1.34,-1.3,1.06,1.3,1.06,1.1,ROPE);bx(1.1,1.14,1.06,1.3,1.06,1.1,ROPE);
    lan(-1.32,1.06,1.08);lan(1.12,1.06,1.08);
    netZ(.82,1.2,.55,1.36,1.02);
    /* forca com peixe */
    post(-2.2,.45,0,2.35,.15);bx(-2.28,-1.55,2.25,2.37,.38,.52,BR);bx(-2.12,-1.96,2.0,2.25,.4,.5,BR);bx(-1.98,-1.84,2.1,2.25,.4,.5,BR);
    hangFish(-1.7,2.25,.45);
    barrel(-2.1,-.8,.3,.6,false);barrel(-1.95,1.2,.3,.6,true);
    /* carrinho de mão com gelo */
    bx(1.78,2.28,.34,.4,-.05,.85,WM[0],WM[1],.1,1);bx(1.78,2.28,.4,.65,-.05,.0,WM[0],WM[1],.1,1);bx(1.78,2.28,.4,.65,.8,.85,WM[0],WM[1],.1,1);
    bx(1.78,1.83,.4,.65,-.05,.85,WM[0],WM[1],.1,1);bx(2.23,2.28,.4,.65,-.05,.85,WM[0],WM[1],.1,1);bx(1.83,2.23,.46,.56,.0,.8,0xd4f0fb,0xb4e0f2,.09,3);
    pix(["..XXXX.X",".XXXXXXX","..XXXX.X"],{X:0xb7c6d6},1.88,.56,.2,.06,'y',.04);pix(["..XXXX.X",".XXXXXXX","..XXXX.X"],{X:0x7a98b6},1.88,.56,.48,.06,'y',.04);
    wheelYZ(2.26,2.34,.34,.4,.3,.07,0x8a5a33,0x6d4222,false);
    bx(1.82,1.88,.4,.46,.85,1.55,WD[0]);bx(2.18,2.24,.4,.46,.85,1.55,WD[0]);bx(1.8,2.26,.46,.52,1.5,1.58,WD[0]);
    crate(.45,1.55,.5,0,true,0);crate(1.0,1.6,.5,0,true,1);crate(.45,1.55,.4,.5,false,0);
    post(2.28,-1.3,0,3.0,.12);bx(1.74,2.34,2.84,2.92,-1.34,-1.26,BR);banner(2.26,2.84,-1.3,7,'ban');
    fenceRun(-2.4,-1.0,1.85,'x');
    bush(-2.2,-1.6,1,0);bush(2.1,1.7,.8,1);
  }
  if(lv===3){
    var HC3=[0xd9b98a,0xcaa876];
    bx(-2.03,1.38,0,.3,-1.88,-.07,ST[0],ST[1],.12);
    bx(-2.0,1.35,.3,1.85,-1.85,-.1,HC3[0],HC3[1],.15,1);
    [-1.95,-1.0,-.2,.35,.95,1.3].forEach(function(x){bx(x-.06,x+.06,.3,1.85,-.14,-.08,BR)});bx(-2.05,1.4,1.75,1.87,-.14,-.04,BR);bx(-2.05,1.4,.28,.38,-.14,-.04,BR);
    [-1.8,-1.2,-.65,-.15].forEach(function(z){bx(1.3,1.4,.3,1.85,z-.06,z+.06,BR)});bx(1.3,1.4,1.75,1.87,-1.88,-.04,BR);bx(1.3,1.4,.28,.38,-1.88,-.04,BR);
    /* porta e janelas com venezianas azuis */
    bx(.4,1.0,.3,1.4,-.15,-.07,WD[0],WD[1],.1,1);bx(.35,1.05,1.4,1.5,-.16,-.05,DK);bx(.35,.4,.3,1.4,-.16,-.05,DK);bx(1.0,1.05,.3,1.4,-.16,-.05,DK);cub(.9,.8,-.17,.06,0xffd24a);
    [[-1.7,-1.2],[-.85,-.35]].forEach(function(w){
      bx(w[0],w[1],.9,1.45,-.13,-.1,0x9fd4ee);bx(w[0]-.05,w[1]+.05,1.45,1.51,-.15,-.06,BR);bx(w[0]-.05,w[1]+.05,.85,.91,-.15,-.06,BR);bx(w[0]-.05,w[0],.85,1.51,-.15,-.06,BR);bx(w[1],w[1]+.05,.85,1.51,-.15,-.06,BR);bx((w[0]+w[1])/2-.015,(w[0]+w[1])/2+.015,.9,1.45,-.14,-.07,BR);
      bx(w[0]-.18,w[0]-.06,.9,1.45,-.15,-.07,RB[0],RB[1],.1,1);bx(w[1]+.06,w[1]+.18,.9,1.45,-.15,-.07,RB[0],RB[1],.1,1)});
    /* telhado alto + frontão com a placa */
    gable(-2.2,1.6,.2,-2.1,1.82,.22,.19,6);
    bx(-1.2,.5,1.82,2.42,-.7,.2,HC3[0],HC3[1],.15,1);bx(-1.25,.55,1.78,1.86,-.7,.24,BR);
    var dy=2.42,di;for(di=0;di<3;di++){var hw=.85-.25*di;bx(-.35-hw,-.35+hw,dy,dy+.2,-.9,.28,RB[0],RB[1],.17,3);dy+=.2}
    bx(-1.28,.58,2.4,2.46,.18,.3,RB2);
    sign(-.35,1.9,.2,1.35,.46);
    chimney(-1.4,-1.3,2.2,3.45,.45);chimney(.75,-1.55,2.6,3.75,.4);
    /* toldo, bancada, lanternas */
    awning(-1.8,.95,.15,1.8,1.0,1.5,4);
    post(-1.75,.95,0,1.5,.14);post(.9,.95,0,1.5,.14);
    counter(-1.55,.7,.3,.9,2);
    bx(-1.76,-1.5,1.3,1.38,.98,1.1,BR);bx(.72,.96,1.3,1.38,.98,1.1,BR);bx(-1.54,-1.5,1.06,1.3,1.06,1.1,ROPE);bx(.74,.78,1.06,1.3,1.06,1.1,ROPE);
    lan(-1.52,1.06,1.08);lan(.76,1.06,1.08);lan(1.12,1.55,-.22);bx(1.1,1.14,1.55,1.75,-.24,-.2,ROPE);bx(1.0,1.2,1.75,1.82,-.27,-.17,BR);
    netZ(.45,.86,.55,1.36,1.02);
    post(-2.3,.55,0,2.5,.15);bx(-2.38,-1.65,2.4,2.52,.48,.62,BR);bx(-2.22,-2.06,2.15,2.4,.5,.6,BR);bx(-2.08,-1.94,2.25,2.4,.5,.6,BR);
    hangFish(-1.8,2.4,.55);
    barrel(-2.25,-.5,.3,.62,false);barrel(-2.2,-1.15,.3,.62,false);barrel(-2.25,1.3,.3,.62,true);
    /* torre de madeira com bandeira (fundo direito) */
    [[1.6,-1.88],[2.32,-1.88],[1.6,-1.2],[2.32,-1.2]].forEach(function(q){post(q[0],q[1],0,2.3,.14)});
    bx(1.52,2.4,2.2,2.34,-1.96,-1.12,BR);bx(1.52,2.4,.9,.96,-1.96,-1.12,WL[0],WL[1],.1,1);
    var ty=2.34;for(di=0;di<4;di++){var th2=.62-.14*di;bx(1.96-th2,1.96+th2,ty,ty+.15,-1.54-th2,-1.54+th2,RB[0],RB[1],.17,3);ty+=.15}
    bx(1.93,1.99,ty,ty+.2,-1.57,-1.51,BR);
    banner(2.27,2.2,-1.16,7,'ban');
    /* roda d'água + calha + tanque de pedra */
    bx(1.35,2.16,.93,1.07,-.52,-.38,DK);
    part('whl',[1.97,1.0,-.45]);wheelYZ(1.82,2.12,1.0,-.45,.85,.1,0x8a5a33,0x6d4222,true);main();
    bx(1.6,2.08,2.14,2.2,-.66,-.24,WM[0],WM[1],.1,1);bx(1.6,2.08,2.2,2.3,-.68,-.62,BR);bx(1.6,2.08,2.2,2.3,-.28,-.22,BR);bx(1.62,2.06,2.2,2.26,-.62,-.28,0x4fb4f0,0xb4e4fb,.07,1);
    bx(1.4,2.3,0,.3,-1.02,-.9,ST[0],ST[1],.12);bx(2.2,2.32,0,.3,-1.02,.67,ST[0],ST[1],.12);bx(1.4,2.3,0,.26,.55,.67,ST[0],ST[1],.12);
    bx(1.4,2.2,.02,.2,-.9,.55,0x2b88de,0x4aaef2,.1,3);FX.wat=[1.86,2.08,1.5,.4,.2];SPK.push([1.75,.24,-.3],[2.05,.24,-.7],[1.9,.24,.3]);
    /* barco virado no cavalete e quadro-negro */
    bx(-2.0,-1.9,0,.2,1.22,1.32,WD[0]);bx(-1.0,-.9,0,.2,1.22,1.32,WD[0]);bx(-2.0,-1.9,0,.2,1.52,1.62,WD[0]);bx(-1.0,-.9,0,.2,1.52,1.62,WD[0]);
    bx(-1.75,-1.15,.2,.28,1.3,1.54,WM[0],WM[1],.09,1);bx(-1.9,-1.0,.28,.38,1.26,1.58,WM[0],WM[1],.09,1);bx(-2.05,-.85,.38,.5,1.22,1.62,WM[0],WM[1],.09,1);
    bx(-2.07,-.83,.42,.46,1.2,1.64,0x2a56b0);bx(-.85,-.73,.5,.7,1.38,1.46,WM[0]);bx(-2.17,-2.05,.5,.62,1.38,1.46,WM[0]);
    bx(-1.95,-.95,.5,.54,1.28,1.56,0x5a3a20);
    bx(.2,.26,0,.62,1.42,1.48,WD[0]);bx(.74,.8,0,.62,1.42,1.48,WD[0]);bx(.2,.8,.18,.84,1.42,1.44,0x2a2f33);
    pix(["..XXXX.X",".XXXXXXX","XEXXXXXX","..XXXX.X"],{X:0xf2f2f2,E:0x2a2f33},.28,.76,1.4,.055,'z',.02);
    fenceRun(-2.4,-.4,1.9,'x');fenceRun(1.9,1.0,-2.4,'z');
    tree(-2.15,-1.65,.9,0);bush(2.15,1.3,.9,1);bush(2.2,1.75,.7,0);
  }
  /* ===== NÍVEL 2 e 3 ainda em construção ===== */
  main();
  var out={s:S,p:P,pv:PV,lan:LAN,smk:SMK,spk:SPK,fx:FX};
  return out;
}

/* recursos compartilhados dos efeitos (criados 1x) */
var PXC=null;
function pxRes(){
  if(PXC)return PXC;
  function tex(draw){var c=document.createElement('canvas');c.width=c.height=64;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)}
  PXC={
    glow:tex(function(x){var gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,240,170,1)');gr.addColorStop(.22,'rgba(255,205,90,.7)');gr.addColorStop(.6,'rgba(255,165,50,.18)');gr.addColorStop(1,'rgba(255,150,40,0)');x.fillStyle=gr;x.fillRect(0,0,64,64)}),
    star:tex(function(x){var gr=x.createRadialGradient(32,32,0,32,32,12);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);x.fillStyle='#fff';x.fillRect(30,4,4,56);x.fillRect(4,30,56,4)}),
    cube:new THREE.BoxGeometry(1,1,1),ring:new THREE.RingGeometry(.7,1,20)};
  return PXC;
}

/* ---------- three: monta o grupo (estático + partes animadas + efeitos) ---------- */
function peixMesh(lv){
  lv=Math.max(1,Math.min(3,lv|0||1));
  var D=peixData(lv),g=new THREE.Group(),i,id;
  if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
  var m=new THREE.Mesh(voxGeo(D.s,'peix'+lv),VMAT);m.castShadow=true;m.receiveShadow=true;g.add(m);
  var parts={};
  for(id in D.p){
    var pv=D.pv[id],a=D.p[id].slice();
    for(i=0;i<a.length;i+=10){a[i]-=Math.round(pv[0]*1000);a[i+1]-=Math.round(pv[0]*1000);a[i+2]-=Math.round(pv[1]*1000);a[i+3]-=Math.round(pv[1]*1000);a[i+4]-=Math.round(pv[2]*1000);a[i+5]-=Math.round(pv[2]*1000)}
    var pm=new THREE.Mesh(voxGeo(a,'peix'+lv+id),VMAT);pm.castShadow=true;
    var pg=new THREE.Group();pg.position.set(pv[0],pv[1],pv[2]);pg.add(pm);g.add(pg);parts[id]=pg;
  }
  g.userData.parts=parts;g.userData.D=D;
  /* ---- efeitos (recursos compartilhados) ---- */
  var X=pxRes(),fxs=[],gl=[],sm=[],sp=[],dr=[],jm=parts.jmp,k2,L=D.lan,SK=D.smk,SP=D.spk;
  for(k2=0;k2<L.length;k2++){var sg=new THREE.Sprite(new THREE.SpriteMaterial({map:X.glow,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.6}));
    sg.position.set(L[k2][0]+.11,L[k2][1]+.09,L[k2][2]+.11);sg.scale.set(.9,.9,1);sg.renderOrder=5;g.add(sg);gl.push(sg)}
  for(k2=0;k2<SK.length;k2++){for(var q=0;q<5;q++){var smm=new THREE.Mesh(X.cube,new THREE.MeshBasicMaterial({color:0xeef1f5,transparent:true,opacity:0,depthWrite:false}));smm.renderOrder=4;g.add(smm);sm.push({m:smm,a:SK[k2],q:q,n:5,k:k2})}}
  var sel=[];for(k2=0;k2<SP.length;k2++)if(k2%2===0||SP.length<8)sel.push(SP[k2]);
  for(k2=0;k2<sel.length;k2++){var ss=new THREE.Sprite(new THREE.SpriteMaterial({map:X.star,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:1}));ss.position.set(sel[k2][0]+.05,sel[k2][1]+.06,sel[k2][2]+.05);ss.scale.set(.01,.01,1);ss.renderOrder=5;g.add(ss);sp.push({m:ss,ph:(k2*2.399)%6.2832})}
  if(D.fx.wat){var W=D.fx.wat;for(k2=0;k2<6;k2++){
      var dm=new THREE.Mesh(X.cube,new THREE.MeshBasicMaterial({color:0x8fd0f7}));dm.scale.set(.05,.07,.05);g.add(dm);
      var rg=new THREE.Mesh(X.ring,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));rg.rotation.x=-Math.PI/2;rg.renderOrder=3;g.add(rg);
      dr.push({d:dm,r:rg,x:W[0]+(W[1]-W[0])*((k2*.618)%1),o:k2/6})}}
  g.userData.an=function(ts){
    /* "Construções animadas" (bfx) desligado: tudo parado e sem efeitos; lanternas brilham à noite se "lampiões" estiver ligado */
    var on=true,nt=0;
    try{on=(typeof cfg!=='function')||!!cfg('bfx');nt=(typeof lampNight==='function'&&typeof cfg==='function'&&cfg('lamp'))?lampNight():0}catch(e){}
    var t=on?ts/1000:0,ph=t/4*6.2832,k,i,u;
    for(id in parts){
      var p=parts[id];
      if(id.indexOf('val')===0){k=+id.slice(3);p.rotation.x=.12*Math.sin(ph*2+k*.6)}
      else if(id.indexOf('ban')===0){k=+id.slice(3);var uu=(k+1)/(D.fx.ban||7);p.position.z=D.pv[id][2]+.1*uu*Math.sin(ph*2-k*.9)}
      else if(id==='fsh'){p.rotation.z=.16*Math.sin(ph*2);p.rotation.x=.05*Math.sin(ph*2+1)}
      else if(id==='whl'){p.rotation.x=ph/2}
      else if(id==='jmp'){u=(t/4)%1;var j=u/.32;if(on&&j<1){p.visible=true;p.position.y=D.pv.jmp[1]+.62*Math.sin(Math.PI*j);p.position.x=D.pv.jmp[0]-.5*j+.25;p.rotation.z=-1.05+2.1*j}else p.visible=false}
    }
    for(i=0;i<gl.length;i++){var s1=Math.sin(ph*2+i*1.7);gl[i].material.opacity=Math.min(1,.8+.18*s1+.07*Math.sin(ph*6+i*.9)+.3*nt);var gs=(.9+.06*s1)*(1+.4*nt);gl[i].scale.set(gs,gs,1)}
    for(i=0;i<sm.length;i++){var o=sm[i];if(!on){o.m.visible=false;continue}o.m.visible=true;u=(t/4+o.q/o.n)%1;var sz=.09+.26*u;
      o.m.position.set(o.a[0]+.38*u*u+.03*Math.sin(u*9+o.k),o.a[1]+1.0*u,o.a[2]-.3*u*u);o.m.scale.set(sz,sz,sz);o.m.rotation.set(0,.6+u*1.6,.3*u);
      o.m.material.opacity=.6*(1-u)*Math.min(1,u*7)}
    for(i=0;i<sp.length;i++){if(!on){sp[i].m.visible=false;continue}sp[i].m.visible=true;var tw=Math.max(0,Math.sin(ph*2+sp[i].ph));tw=tw*tw*tw*tw;var z2=.2*tw+.001;sp[i].m.scale.set(z2,z2,1);sp[i].m.material.opacity=tw}
    for(i=0;i<dr.length;i++){var o2=dr[i],W2=D.fx.wat;if(!on){o2.d.visible=false;o2.r.visible=false;continue}o2.r.visible=true;u=(t/(4/3)+o2.o)%1;
      if(u<.7){var f=u/.7;o2.d.visible=true;o2.d.position.set(o2.x,W2[2]-(W2[2]-W2[4]-.03)*f*f,W2[3]+.08*f);o2.r.material.opacity=0}
      else{var f2=(u-.7)/.3;o2.d.visible=false;var rs2=.03+.2*f2;o2.r.position.set(o2.x,W2[4]+.01,W2[3]+.08);o2.r.scale.set(rs2,rs2,1);o2.r.material.opacity=.7*(1-f2)}}
  };
  return g;
}
