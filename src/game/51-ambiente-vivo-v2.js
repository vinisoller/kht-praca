/* ===== Ambiente vivo v2: vaga-lumes, folhas ao vento e pássaros =====
   Substitui a primeira versão (manchas de brilho, retângulos caindo da tela e um sprite de 14×8).
   - Vaga-lumes: ponto de luz pequeno com halo curto, piscam como vaga-lume de verdade (acende rápido, apaga devagar)
     e deixam um rastro curto. Tamanho acompanha o zoom.
   - Folhas: saem das copas das árvores do mapa (cerejeira solta pétalas rosa), caem balançando com o vento,
     viram mostrando o verso mais escuro, têm sombra no chão e pousam antes de sumir.
   - Pássaros: bando de 3 a 5 pássaros em blocos (voxel) voando em V, batendo as asas e planando, com sombra real. */

/* pixels por unidade do mundo no zoom atual (para o tamanho das coisas acompanhar o zoom) */
function amPPU(proj,x,z){var a=proj(x,0,z),b=proj(x+1,0,z);return Math.max(8,Math.hypot(b[0]-a[0],b[1]-a[1]))}

/* ---------- vaga-lumes ---------- */
var FLY2G=null;
function fly2Glow(){
  if(FLY2G)return FLY2G;
  var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,225,1)');g.addColorStop(.12,'rgba(240,255,150,.85)');g.addColorStop(.35,'rgba(200,245,80,.32)');g.addColorStop(.7,'rgba(160,220,40,.08)');g.addColorStop(1,'rgba(150,210,40,0)');
  x.fillStyle=g;x.fillRect(0,0,64,64);FLY2G=c;return c;
}
function fly2Pos(ci,cj,k,t,CS){
  var s=k*7,r1=glH(ci,cj,300+s),r2=glH(ci,cj,301+s),r3=glH(ci,cj,302+s),r4=glH(ci,cj,303+s),r5=glH(ci,cj,304+s);
  var w1=.17+.12*r4,w2=.13+.1*r5;
  return [ci*CS+r1*CS+Math.sin(t*w1*6.283+r3*6.28)*1.3+Math.sin(t*1.9+r2*9)*.12,
          .28+.55*r3+.16*Math.sin(t*(.5+r4)+r2*6.28),
          cj*CS+r2*CS+Math.cos(t*w2*6.283+r1*6.28)*1.3+Math.cos(t*2.3+r1*7)*.12];
}
function flyDraw(cx,t,night,fx,fz,proj,sc){
  if(night<.02)return;
  var CS=8,i0=Math.floor((fx-13)/CS),i1=Math.floor((fx+13)/CS),j0=Math.floor((fz-13)/CS),j1=Math.floor((fz+13)/CS),gl=fly2Glow();
  var ppu=amPPU(proj,fx,fz),u=Math.max(.6,Math.min(2.2,ppu/46));
  cx.globalCompositeOperation='lighter';
  for(var ci=i0;ci<=i1;ci++)for(var cj=j0;cj<=j1;cj++)for(var k=0;k<4;k++){
    var r4=glH(ci,cj,303+k*7),r5=glH(ci,cj,304+k*7),r6=glH(ci,cj,305+k*7);
    /* piscada: acende rápido (8% do ciclo), apaga devagar; entre piscadas fica uma brasinha fraca */
    var P=2+2*r6,ph=((t+r5*P)%P)/P,f=ph<.1?ph/.1:(ph<.6?1-(ph-.1)/.5:0);f=f*f*(3-2*f);
    var al=night*(.2+.8*f);if(al<.04)continue;
    var p=fly2Pos(ci,cj,k,t,CS),q=proj(p[0],p[1],p[2]);
    /* rastro curto */
    if(f>.15)for(var m=1;m<=3;m++){var pp=fly2Pos(ci,cj,k,t-m*.09,CS),qq=proj(pp[0],pp[1],pp[2]);cx.globalAlpha=al*.28/m;cx.fillStyle='#eaff8a';cx.beginPath();cx.arc(qq[0],qq[1],(1.3-.25*m)*u,0,6.283);cx.fill()}
    var rad=(7+10*f+3*r4)*u;cx.globalAlpha=Math.min(1,al);cx.drawImage(gl,q[0]-rad,q[1]-rad,rad*2,rad*2);
    cx.fillStyle='#fffde8';cx.beginPath();cx.arc(q[0],q[1],(1.1+1*f)*u,0,6.283);cx.fill();
  }
  cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
}

/* ---------- folhas ao vento ---------- */
var LF2={src:null,t:0};
var LF2C={arvore:['#5fae34','#78c23f','#4f9a2f','#e3b13a','#d9792b'],cerejeira:['#ffc1d9','#ff9ec4','#ffe1ee','#f7a8c8'],pinheiro:['#6f9e3a','#8a6a3a','#5b8a2e'],mato:['#6dbd3a','#8fcf4a','#4f9a2f','#e3b13a']};
function lf2Sources(){
  var now=performance.now();if(LF2.src&&now<LF2.t)return LF2.src;LF2.t=now+2500;var out=[];
  try{(S.deco||[]).forEach(function(d){if(d.id==='arvore'||d.id==='cerejeira'||d.id==='pinheiro'){var o=fp(d);out.push({x:d.x+o.w/2,z:d.y+o.h/2,h:d.id==='pinheiro'?2.4:2.1,k:d.id,w:d.id==='pinheiro'?.35:1})}})}catch(e){}
  try{if(typeof TREES!=='undefined'&&typeof BLOCK!=='undefined')TREES.forEach(function(p){if(BLOCK[p[0]+','+p[1]])out.push({x:p[0]+.5,z:p[1]+.5,h:2.4,k:'pinheiro',w:.35})})}catch(e){}
  LF2.src=out;return out;
}
function lf2Pick(src,r){if(!src.length)return null;var tot=0,i;for(i=0;i<src.length;i++)tot+=src[i].w;var v=r*tot;for(i=0;i<src.length;i++){v-=src[i].w;if(v<=0)return src[i]}return src[src.length-1]}
function leafDraw(cx,t,day,w,h,sc,proj){
  if(day<.02)return;
  if(!proj){return}
  var src=lf2Sources(),fx=camF.x,fz=camF.z,ppu=amPPU(proj,fx,fz),N=src.length?Math.min(14,6+src.length):7;
  for(var i=0;i<N;i++){
    var T=8+4*glH(i,7,410),q=t/T+i*.137,cyc=Math.floor(q),p=q-cyc,r1=glH(i,cyc,400),r2=glH(i,cyc,401),r3=glH(i,cyc,402),r4=glH(i,cyc,403);
    var s0=lf2Pick(src,r1),x0,z0,y0,kind;
    if(s0){x0=s0.x+(r2-.5)*1.1;z0=s0.z+(r3-.5)*1.1;y0=s0.h*(.65+.3*r4);kind=s0.k}else{x0=fx+(r2-.5)*14;z0=fz+(r3-.5)*10;y0=3.5;kind='mato'}
    var cols=LF2C[kind]||LF2C.mato,col=cols[Math.floor(r4*cols.length)%cols.length],pet=kind==='cerejeira';
    /* 0-.78 caindo com balanço; .78-1 pousada no chão, sumindo */
    var fall=Math.min(1,p/.78),e=fall*fall*(3-2*fall)*.55+fall*.45,sw=Math.sin(fall*6.283*(1.6+r2)+r3*6.28);
    var x=x0+fall*(1.6+1.2*r2)+sw*.32,z=z0+fall*(.7+.6*r3)+Math.cos(fall*6.283*(1.3+r4)+r1*6)*.22,y=Math.max(.03,y0-(y0-.03)*e);
    var al=day*Math.min(1,p*14,p<.78?1:(1-p)/.22);if(al<.03)continue;
    var g0=proj(x,.02,z),pt=proj(x,y,z),sz=(pet?.13:.17)*ppu*(.8+.4*r1);
    /* sombra no chão (mais nítida perto do chão) */
    var hf=Math.min(1,y/2.5);cx.globalAlpha=al*(.22-.14*hf);cx.fillStyle='#1e3a12';cx.beginPath();cx.ellipse(g0[0],g0[1],sz*(.8+hf*.6),sz*(.35+hf*.25),0,0,6.283);cx.fill();
    var rot=p<.78?fall*6.283*(.6+r3)+r1*6.28+sw*.6:r1*6.28,flip=p<.78?Math.cos(fall*6.283*(2.2+r4)+r2*6):(r2>.5?.45:-.45);
    cx.save();cx.globalAlpha=al;cx.translate(pt[0],pt[1]);cx.rotate(rot);cx.scale(1,(flip<0?-1:1)*(.38+.62*Math.abs(flip)));
    var back=flip<0;cx.fillStyle=back?amShade(col,-.22):col;
    cx.beginPath();
    if(pet){cx.moveTo(-sz,0);cx.bezierCurveTo(-sz*.6,-sz*.9,sz*.7,-sz*.8,sz,-sz*.15);cx.lineTo(sz*.75,0);cx.lineTo(sz,sz*.15);cx.bezierCurveTo(sz*.7,sz*.8,-sz*.6,sz*.9,-sz,0)}
    else{cx.moveTo(-sz,0);cx.bezierCurveTo(-sz*.55,-sz*.78,sz*.45,-sz*.62,sz,0);cx.bezierCurveTo(sz*.45,sz*.62,-sz*.55,sz*.78,-sz,0)}
    cx.fill();
    if(!pet){cx.strokeStyle=back?amShade(col,-.38):amShade(col,.28);cx.lineWidth=Math.max(.7,sz*.09);cx.beginPath();cx.moveTo(-sz*1.25,0);cx.lineTo(sz*.85,0);cx.stroke()}
    else{cx.fillStyle='rgba(255,255,255,.35)';cx.beginPath();cx.ellipse(-sz*.15,-sz*.12,sz*.35,sz*.16,0,0,6.283);cx.fill()}
    cx.restore();
  }
  cx.globalAlpha=1;
}
function amShade(hex,k){var n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;function f(v){return Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)))}return 'rgb('+f(r)+','+f(g)+','+f(b)+')'}

/* ---------- pássaros em blocos ---------- */
var BIRD2={g:null,b:[],on:false,next:0,dir:0,c:null,R:0,t0:0};
function bird2Make(){
  var g=new THREE.Group();g.visible=false;
  var M={};function m(c){return M[c]||(M[c]=new THREE.MeshLambertMaterial({color:c}))}
  var bx=new THREE.BoxGeometry(1,1,1);
  function box(par,c,sx,sy,sz,x,y,z){var o=new THREE.Mesh(bx,m(c));o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o}
  var PAL=[['#4f6d8f','#dfe6ea','#33475e'],['#8a5a3a','#f1dcc0','#5e3b24'],['#4f6d8f','#dfe6ea','#33475e'],['#5f6b72','#f4f4f0','#3c454b'],['#4f6d8f','#e9b44c','#33475e']];
  for(var i=0;i<5;i++){
    var P=PAL[i],b=new THREE.Group();
    /* corpo apontando para +x */
    box(b,P[0],.26,.13,.14,0,0,0);box(b,P[1],.2,.05,.12,.01,-.06,0);
    box(b,P[0],.11,.11,.11,.17,.05,0);box(b,'#f0a030',.06,.03,.04,.25,.04,0);
    box(b,'#111111',.02,.025,.115,.2,.07,0);
    box(b,P[2],.12,.03,.1,-.17,.02,0);
    var wl=new THREE.Group(),wr=new THREE.Group();wl.position.set(.02,.05,.06);wr.position.set(.02,.05,-.06);
    box(wl,P[2],.13,.02,.2,0,0,.1);box(wl,P[0],.09,.021,.12,.01,0,.25);
    box(wr,P[2],.13,.02,.2,0,0,-.1);box(wr,P[0],.09,.021,.12,.01,0,-.25);
    b.add(wl);b.add(wr);b.userData={wl:wl,wr:wr,ph:Math.random()*6.28,off:[0,0],bob:Math.random()*6.28};
    b.scale.setScalar(1.15);g.add(b);BIRD2.b.push(b);
  }
  scene.add(g);BIRD2.g=g;
  try{if(BIRD&&BIRD.s){BIRD.s.visible=false;scene.remove(BIRD.s);BIRD.s=g}}catch(e){}
}
function birdStep(ts,dt,vis){
  if(!BIRD2.g)bird2Make();
  if(!cfg('life')&&!cfg('leaf')){BIRD2.g.visible=false;BIRD2.on=false;return}
  if(!BIRD2.next)BIRD2.next=ts+12000+Math.random()*20000;
  if(!BIRD2.on&&vis&&ts>BIRD2.next){
    BIRD2.on=true;BIRD2.t0=ts;BIRD2.dir=-.5+Math.random()*1.6;BIRD2.R=Math.hypot(W,H)/2+4;BIRD2.c={x:W/2+(Math.random()-.5)*W*.4,z:H/2+(Math.random()-.5)*H*.4};
    var n=3+Math.floor(Math.random()*3),y0=3.3+Math.random()*.8;
    BIRD2.b.forEach(function(b,i){b.visible=i<n;var k=Math.ceil(i/2),sd=i%2?1:-1;b.userData.off=[-k*.55,sd*k*.48+(Math.random()-.5)*.12];b.userData.y=y0+(Math.random()-.5)*.25;b.userData.ph=Math.random()*6.28});
  }
  if(!BIRD2.on){BIRD2.g.visible=false;return}
  BIRD2.g.visible=vis;
  var el=(ts-BIRD2.t0)/1000,sp=2.1,d=-BIRD2.R+el*sp,cs=Math.cos(BIRD2.dir),sn=Math.sin(BIRD2.dir);
  BIRD2.b.forEach(function(b,i){if(!b.visible)return;var u=b.userData,lag=u.off[0],sd=u.off[1];
    var dd=d+lag+Math.sin(el*.9+i)*.08,x=BIRD2.c.x+cs*dd-sn*sd,z=BIRD2.c.z+sn*dd+cs*sd;
    b.position.set(x,u.y+Math.sin(el*2.2+u.bob)*.06,z);b.rotation.set(0,-BIRD2.dir,Math.sin(el*1.3+i)*.06);
    /* bate as asas ~1,4 s e plana ~0,9 s (asas levemente para cima) */
    var cyc=(el+u.ph)%2.3,a;if(cyc<1.4){a=Math.sin(cyc*6.283*3.1)*.85;b.position.y+=Math.sin(cyc*6.283*3.1+1.4)*.025}else a=.22+Math.sin(el*3)*.04;
    u.wl.rotation.x=-a;u.wr.rotation.x=a;
  });
  if(d>BIRD2.R+1.5){BIRD2.on=false;BIRD2.g.visible=false;BIRD2.next=ts+35000+Math.random()*50000}
}
