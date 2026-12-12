/* ===== Vida no chão: capim, flores, pedrinhas, cogumelos, folhas e vaga-lumes ===== */
/* ===== Vida no chão — parte pura =====
   glGeo(x0,y0,x1,y1,occ,dark): tufos de grama, florzinhas, pedrinhas e cogumelos numa geometria só (coordenadas do mundo; atributo sw = balanço, 0 na base).
   flyDraw / leafDraw: vaga-lumes (noite) e folhas ao vento (dia) desenhados em canvas 2D, sem estado: tudo é função do tempo (t em s). */
function glH(x,y,s){var h=Math.imul(x|0,73856093)^Math.imul(y|0,19349663)^Math.imul((s|0)+1,83492791);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function glC(c){return[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]}
function glMix(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function glTri(o,a,b,c,ca,cb,cc,sa,sb,sc,cen){
  var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.sqrt(nx*nx+ny*ny+nz*nz);if(l<1e-9)return;nx/=l;ny/=l;nz/=l;
  var mx=(a[0]+b[0]+c[0])/3-cen[0],my=(a[1]+b[1]+c[1])/3-cen[1],mz=(a[2]+b[2]+c[2])/3-cen[2];
  if(nx*mx+ny*my+nz*mz<0){var t=b;b=c;c=t;t=cb;cb=cc;cc=t;var s=sb;sb=sc;sc=s;nx=-nx;ny=-ny;nz=-nz}
  o.P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
  o.N.push(nx,ny,nz,nx,ny,nz,nx,ny,nz);
  o.C.push(ca[0],ca[1],ca[2],cb[0],cb[1],cb[2],cc[0],cc[1],cc[2]);
  o.S.push(sa,sb,sc);
}
/* prisma: base w×d em (x,y,z), altura h, topo reduzido tp (0 = ponta), topo deslocado (lx,lz), giro yaw; cor da base c0 → topo c1; sw = balanço do topo */
function glPr(o,x,y,z,w,d,h,tp,lx,lz,yaw,c0,c1,sw){
  var cs=Math.cos(yaw),sn=Math.sin(yaw),K=[[-1,-1],[1,-1],[1,1],[-1,1]],B=[],T=[],i,j;
  for(i=0;i<4;i++){
    var px=K[i][0]*w/2,pz=K[i][1]*d/2;
    B.push([x+px*cs-pz*sn,y,z+px*sn+pz*cs]);
    T.push([x+lx+px*tp*cs-pz*tp*sn,y+h,z+lz+px*tp*sn+pz*tp*cs]);
  }
  var cen=[x+lx*.5,y+h*.5,z+lz*.5];
  for(i=0;i<4;i++){
    j=(i+1)%4;
    if(tp>0){glTri(o,B[i],B[j],T[j],c0,c0,c1,0,0,sw,cen);glTri(o,B[i],T[j],T[i],c0,c1,c1,0,sw,sw,cen)}
    else glTri(o,B[i],B[j],T[i],c0,c0,c1,0,0,sw,cen);
  }
  if(tp>0){glTri(o,T[0],T[1],T[2],c1,c1,c1,sw,sw,sw,cen);glTri(o,T[0],T[2],T[3],c1,c1,c1,sw,sw,sw,cen)}
}
var GLFL=[0xffffff,0xffe35a,0xff9ec4,0xc9a8ff,0xff9a3c,0x8fbcff];
function glGeo(X0,Y0,X1,Y1,occ,dark){
  var o={P:[],N:[],C:[],S:[]},Y=-.004;
  var GR=dark?[[0x255a1c,0x3f8a2e],[0x2d6a22,0x4a9a35],[0x1f4d18,0x347a28]]:[[0x3f8f26,0x8fd458],[0x57a22f,0xb6df62],[0x34801f,0x6cc048]];
  var STM=[glC(dark?0x2a6a22:0x3f8f26),glC(dark?0x3f8a2e:0x6cbf45)];
  for(var gy=Y0;gy<Y1;gy++)for(var gx=X0;gx<X1;gx++){
    if(occ[gx+','+gy])continue;
    var a=glH(gx,gy,1),n=a<.28?0:a<.64?1:a<.9?2:3,i,k;
    for(i=0;i<n;i++){
      var tx=gx+.1+.8*glH(gx,gy,10+i),tz=gy+.1+.8*glH(gx,gy,20+i),pl=GR[Math.floor(glH(gx,gy,30+i)*3)%3],c0=glC(pl[0]),c1=glC(pl[1]),nb=4+Math.floor(glH(gx,gy,40+i)*3);
      for(k=0;k<nb;k++){
        var an=glH(gx,gy,50+i*8+k)*6.2832,rd=k?.03+.05*glH(gx,gy,60+i*8+k):0,hh=k?.11+.09*glH(gx,gy,70+i*8+k):.2+.08*glH(gx,gy,80+i),la=glH(gx,gy,90+i*8+k)*6.2832,ln=.02+.05*glH(gx,gy,100+i*8+k);
        glPr(o,tx+Math.cos(an)*rd,Y,tz+Math.sin(an)*rd,.056,.056,hh,0,Math.cos(la)*ln,Math.sin(la)*ln,an,c0,glMix(c0,c1,.55+.45*glH(gx,gy,110+k)),1);
      }
    }
    if(glH(gx,gy,2)<.11){ /* florzinhas: 2 a 4 da mesma cor */
      var fc=glC(GLFL[Math.floor(glH(gx,gy,3)*GLFL.length)%GLFL.length]),fn=2+Math.floor(glH(gx,gy,4)*3),cx0=gx+.2+.6*glH(gx,gy,5),cz0=gy+.2+.6*glH(gx,gy,6);
      if(dark)fc=[fc[0]*.8,fc[1]*.8,fc[2]*.8];
      for(i=0;i<fn;i++){
        var fx=cx0+(glH(gx,gy,120+i)-.5)*.34,fz=cz0+(glH(gx,gy,130+i)-.5)*.34,fh=.12+.07*glH(gx,gy,140+i),fy=glH(gx,gy,150+i)*1.5;
        glPr(o,fx,Y,fz,.026,.026,fh,1,0,0,0,STM[0],STM[1],.8);
        glPr(o,fx,fh+Y,fz,.105,.042,.03,1,0,0,fy,fc,fc,1);
        glPr(o,fx,fh+Y,fz,.042,.105,.03,1,0,0,fy,fc,fc,1);
        glPr(o,fx,fh+Y+.03,fz,.046,.046,.024,1,0,0,fy,glC(0xffd23a),glC(0xffd23a),1);
      }
    }
    if(glH(gx,gy,3)<.06){ /* pedrinhas */
      var pn=1+Math.floor(glH(gx,gy,160)*3),px0=gx+.2+.6*glH(gx,gy,161),pz0=gy+.2+.6*glH(gx,gy,162);
      for(i=0;i<pn;i++){
        var pw=.085+.08*glH(gx,gy,170+i),ph=.05+.04*glH(gx,gy,180+i),ps=.78+.2*glH(gx,gy,190+i),sh=glH(gx,gy,200+i)>.5?[0x8d9298,0xb5b9be]:[0x777c82,0x9fa4aa];
        var qx=px0+(glH(gx,gy,210+i)-.5)*.3,qz=pz0+(glH(gx,gy,220+i)-.5)*.3,yw=glH(gx,gy,230+i)*3;
        glPr(o,qx,Y,qz,pw,pw*.8,ph,ps,0,0,yw,glC(sh[0]),glC(sh[1]),0);
        if(i===0)glPr(o,qx+.01,Y+ph*.7,qz,pw*.55,pw*.45,ph*.7,.7,0,0,yw,glC(sh[1]),glC(sh[1]),0);
      }
    }
    if(glH(gx,gy,4)<.022){ /* cogumelo */
      var mx=gx+.25+.5*glH(gx,gy,240),mz=gy+.25+.5*glH(gx,gy,241),my=glH(gx,gy,242)*3;
      glPr(o,mx,Y,mz,.028,.028,.045,1,0,0,my,glC(0xe8dcc0),glC(0xf6efdc),.3);
      glPr(o,mx,Y+.04,mz,.085,.085,.04,.45,0,0,my,glC(0xc8312a),glC(0xe0483a),.3);
      glPr(o,mx+.018,Y+.078,mz+.01,.02,.02,.012,1,0,0,my,glC(0xffffff),glC(0xffffff),.3);
      glPr(o,mx-.016,Y+.07,mz-.012,.018,.018,.012,1,0,0,my,glC(0xffffff),glC(0xffffff),.3);
    }
  }
  return {P:new Float32Array(o.P),N:new Float32Array(o.N),C:new Float32Array(o.C),S:new Float32Array(o.S)};
}
/* balanço do capim no vento + o capim se afasta de quem passa (uP = posição do personagem). Trecho de GLSL inserido após begin_vertex */
var GLSH='float gg=.6+.4*sin(uT*1.0472);'
+'transformed.x+=sin(uT*2.0944+position.x*1.3+position.z*.9)*.03*gg*sw;'
+'transformed.z+=cos(uT*3.1416+position.z*1.1+position.x*.7)*.02*gg*sw;'
+'vec2 gd=position.xz-uP.xz;float gq=length(gd);float gf=smoothstep(.55,.05,gq);'
+'transformed.xz+=gd/(gq+.001)*gf*.14*sw;transformed.y-=gf*.04*sw;';

/* ---- vaga-lumes: células de 8×8 tiles ao redor do foco, 4 por célula; posição e brilho são funções do tempo (ciclo de 12 s) ---- */
var FLYG=null;
function flyGlow(){
  if(FLYG)return FLYG;
  var c=document.createElement('canvas');c.width=c.height=48;var x=c.getContext('2d'),g=x.createRadialGradient(24,24,0,24,24,24);
  g.addColorStop(0,'rgba(255,252,210,1)');g.addColorStop(.16,'rgba(236,255,120,.9)');g.addColorStop(.45,'rgba(190,240,60,.28)');g.addColorStop(1,'rgba(160,220,40,0)');
  x.fillStyle=g;x.fillRect(0,0,48,48);FLYG=c;return c;
}
function flyDraw(cx,t,night,fx,fz,proj,sc){
  if(night<.02)return;
  var CS=8,i0=Math.floor((fx-13)/CS),i1=Math.floor((fx+13)/CS),j0=Math.floor((fz-13)/CS),j1=Math.floor((fz+13)/CS),gl=flyGlow(),W0=.5236;
  cx.globalCompositeOperation='lighter';
  for(var ci=i0;ci<=i1;ci++)for(var cj=j0;cj<=j1;cj++)for(var k=0;k<4;k++){
    var s=k*7,r1=glH(ci,cj,300+s),r2=glH(ci,cj,301+s),r3=glH(ci,cj,302+s),r4=glH(ci,cj,303+s),r5=glH(ci,cj,304+s),r6=glH(ci,cj,305+s);
    var wx=1+Math.floor(r4*3),wz=1+Math.floor(r5*3),wb=2+Math.floor(r6*4);
    var x=ci*CS+r1*CS+Math.sin(t*W0*wx+r3*6.28)*1.5,z=cj*CS+r2*CS+Math.cos(t*W0*wz+r1*6.28)*1.5,y=.35+.5*r3+.18*Math.sin(t*W0*wb+r2*6.28);
    var b=Math.sin(t*W0*wb+r5*6.28);b=b>0?b*b:0;var al=night*(.12+.88*b);if(al<.03)continue;
    var p=proj(x,y,z),rad=(12+10*r3)*sc;
    cx.globalAlpha=Math.min(1,al);cx.drawImage(gl,p[0]-rad,p[1]-rad,rad*2,rad*2);
  }
  cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
}
/* ---- folhas ao vento: 6 folhas cruzando a tela devagar, cada uma com seu ciclo (divisor de 12 s) ---- */
var LEAFC=[0x6dbd3a,0x4f9a2f,0x8fcf4a,0xe3b13a,0xd9792b,0x5aa83a];
function leafDraw(cx,t,day,w,h,sc){
  if(day<.02)return;
  var Ts=[12,6,12,8,12,6];
  for(var i=0;i<6;i++){
    var T=Ts[i],q=t/T+i*.19,cyc=Math.floor(q),p=q-cyc,r1=glH(i,cyc,400),r2=glH(i,cyc,401),r3=glH(i,cyc,402);
    var x=(r1*1.1-.2)*w+p*(h*.55)+Math.sin(p*6.2832*(2+Math.floor(r2*2))+r3*6.28)*26*sc,y=-16*sc+p*(h+32*sc),rot=p*6.2832*(1+Math.floor(r3*2))+r1*6.28;
    var al=day*Math.min(1,p*10,(1-p)*10);if(al<.03)continue;
    var col=LEAFC[Math.floor(r2*LEAFC.length)%LEAFC.length],s=Math.max(2,sc*3),flip=Math.cos(p*6.2832*5+r1*6)*.8+.2;
    cx.save();cx.globalAlpha=al;cx.translate(x,y);cx.rotate(rot);cx.scale(1,flip);
    cx.fillStyle='#'+('000000'+col.toString(16)).slice(-6);cx.fillRect(-s*2,-s,s*4,s*2);
    cx.fillStyle='rgba(255,255,255,.35)';cx.fillRect(-s*2,-s*.3,s*3,s*.6);
    cx.restore();
  }
}
/* adaptador three da vida no chão: geometria em blocos de 8×8 tiles (só refaz o bloco que mudou) + canvas 2D por cima do escurecimento */
var GL={ch:{},sg:'',t:0,uT:{value:0},uP:{value:null},mat:null,cv:null,cx:null,shown:false,CS:8};
function glOcc(){
  var o={},k;
  for(k in BLOCK)o[k]=1;
  S.plots.forEach(function(p){o[p.x+','+p.y]=1});
  S.deco.forEach(function(d){var q=fp(d);for(var i=0;i<q.w;i++)for(var j=0;j<q.h;j++)o[(d.x+i)+','+(d.y+j)]=1});
  for(k in (S.tiles||{}))o[k]=1;
  return o;
}
function glHs(h,s){for(var i=0;i<s.length;i++)h=(Math.imul(h,31)+s.charCodeAt(i))|0;return h}
function glSig(){
  var h=glHs(W*100+H,dark?'d':'l'),k;
  for(k in BLOCK)h=glHs(h,k);
  S.plots.forEach(function(p){h=glHs(h,p.x+','+p.y)});
  S.deco.forEach(function(d){h=glHs(h,d.id+d.x+','+d.y+','+(d.r||0))});
  for(k in (S.tiles||{}))h=glHs(h,k);
  return h+'';
}
function glMesh(g){
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(g.P,3));geo.setAttribute('normal',new THREE.BufferAttribute(g.N,3));
  geo.setAttribute('color',new THREE.BufferAttribute(g.C,3));geo.setAttribute('sw',new THREE.BufferAttribute(g.S,1));
  if(!GL.mat){
    GL.uP.value=new THREE.Vector3(-99,0,-99);
    GL.mat=new THREE.MeshLambertMaterial({vertexColors:true});
    GL.mat.onBeforeCompile=function(sh){
      sh.uniforms.uT=GL.uT;sh.uniforms.uP=GL.uP;
      sh.vertexShader='uniform float uT;uniform vec3 uP;attribute float sw;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+GLSH);
    };
  }
  var m=new THREE.Mesh(geo,GL.mat);m.receiveShadow=true;scene.add(m);return m;
}
function glDrop(c){if(c&&c.m){scene.remove(c.m);c.m.geometry.dispose()}}
function glRefresh(){
  var occ=glOcc(),CS=GL.CS,seen={},i,j,k;
  for(j=0;j*CS<H;j++)for(i=0;i*CS<W;i++){
    k=i+','+j;var x0=i*CS,y0=j*CS,x1=Math.min(W,x0+CS),y1=Math.min(H,y0+CS),sg=dark?'d':'l';
    for(var y=y0;y<y1;y++)for(var x=x0;x<x1;x++)sg+=occ[x+','+y]?'1':'0';
    seen[k]=1;var c=GL.ch[k];if(c&&c.sg===sg)continue;
    glDrop(c);var g=glGeo(x0,y0,x1,y1,occ,dark);
    GL.ch[k]={sg:sg,m:g.S.length?glMesh(g):null};
  }
  for(k in GL.ch)if(!seen[k]){glDrop(GL.ch[k]);delete GL.ch[k]}
}
function lifeStep(ts,dt){
  var on=cfg('life'),lf=cfg('leaf'),ff=cfg('fly'),k;
  if(!GL.cv){
    var rc=document.getElementById('rain');GL.cv=document.createElement('canvas');GL.cv.id='fly';
    GL.cv.style.cssText='position:absolute;inset:0;z-index:3;pointer-events:none;width:100%;height:100%';
    rc.parentNode.insertBefore(GL.cv,rc.nextSibling);GL.cx=GL.cv.getContext('2d');
  }
  for(k in GL.ch)if(GL.ch[k].m)GL.ch[k].m.visible=on;
  var cv=GL.cv;
  if(on){
    if(ts>GL.t){GL.t=ts+400;var sg=glSig();if(sg!==GL.sg){GL.sg=sg;glRefresh()}}
    GL.uT.value=ts/1000;if(GL.uP.value)GL.uP.value.set(S.px,0,S.py);
  }
  var rn=1-Math.min(1,RAIN.int*2),night=ff?Math.max(0,Math.min(1,(.8-LUM)/.14))*rn:0,day=lf?Math.max(0,Math.min(1,(LUM-.9)/.1))*rn:0,ln=(cfg('lamp')&&LAMPL.length)?lampNight():0,wn=(typeof WINB!=="undefined"&&WINB.length)?lampNight():0;
  if(night<.02&&day<.02&&ln<.02&&wn<.02){if(GL.shown){GL.cx.clearRect(0,0,cv.width,cv.height);GL.shown=false}return}
  var cw=cv.clientWidth||innerWidth,ch=cv.clientHeight||innerHeight;
  if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
  GL.shown=true;GL.cx.clearRect(0,0,cv.width,cv.height);
  var r=renderer.domElement.getBoundingClientRect(),cr=cv.getBoundingClientRect(),sc=Math.max(1,ch/700),t=ts/1000;
  var proj=function(x,y,z){_v.set(x,y,z).project(cam);return[r.left-cr.left+(_v.x+1)/2*r.width,r.top-cr.top+(1-_v.y)/2*r.height]};
  flyDraw(GL.cx,t,night,camF.x,camF.z,proj,sc);
  leafDraw(GL.cx,t,day,cv.width,cv.height,sc,proj);
  lampDraw(GL.cx,t,LAMPL,ln,proj,sc);
  if(typeof winDraw==='function')winDraw(GL.cx,t,wn,proj);
}
/* relógio do jogo: a hora acompanha as cores do céu (ver TINTK): manhã e tarde com luz cheia, entardecer laranja, noite azul */
var CKA=[[0,6],[.55,17.5],[.63,19],[.71,20.5],[.88,28.5],[.95,29.5],[1,30]],CKT=0,CKS='';
function gameHour(p){if(p===undefined)p=((Date.now()/1000)%CYC)/CYC;var i=1;while(CKA[i][0]<p)i++;var a=CKA[i-1],b=CKA[i];return (a[1]+(b[1]-a[1])*(p-a[0])/(b[0]-a[0]))%24}
function clockInfo(h){
  var hh=Math.floor(h),mm=Math.floor((h-hh)*60),ph=(h>=20.5||h<5.5)?['🌙','Noite']:h<6?['🌅','Amanhecer']:h<12?['☀️','Manhã']:h<17.5?['🌤️','Tarde']:['🌇','Entardecer'];
  return {t:(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm,i:ph[0],l:ph[1]};
}
function clockUpd(){
  var el=document.getElementById('gclk');if(!el)return;
  if(!cfg('dn')){el.hidden=true;CKS='';return}
  var c=clockInfo(gameHour()),k=c.t+c.i+c.l;el.hidden=false;
  if(k===CKS)return;CKS=k;
  document.getElementById('gct').textContent=c.t;document.getElementById('gci').textContent=c.i;document.getElementById('gcl').textContent=c.l;
}
function ambient(ts,dt){
  if(ts>CKT){CKT=ts+400;clockUpd()}
  if(ts>tintT){
    tintT=ts+200;if(!cfg('dn')){LUM=1;document.getElementById('tint').style.background='#fff';tintT=ts+1000;}else{var p=((Date.now()/1000)%CYC)/CYC,i=1;while(TINTK[i][0]<p)i++;
    var a=TINTK[i-1],b=TINTK[i],f=(p-a[0])/(b[0]-a[0]),k=1-RAIN.int*.2,c=[1,2,3].map(function(j){return Math.round((a[j]+(b[j]-a[j])*f)*k)});
    LUM=(c[0]+c[1]+c[2])/765;document.getElementById('tint').style.background='rgb('+c[0]+','+c[1]+','+c[2]+')';
  }}
  if(!RAIN.next)RAIN.next=ts+150000+Math.random()*240000;
  if(!RAIN.on&&ts>RAIN.next&&cfg('rain')){RAIN.on=true;RAIN.end=ts+35000+Math.random()*30000;say('🌧️ Começou a chover...')}
  if(RAIN.on&&(ts>RAIN.end||!cfg('rain'))){RAIN.on=false;RAIN.next=ts+240000+Math.random()*300000}
  RAIN.int+=((RAIN.on?1:0)-RAIN.int)*Math.min(1,dt*.8);
  var cv=document.getElementById('rain'),cx=cv.getContext('2d');
  if(cv.width!==innerWidth||cv.height!==innerHeight){cv.width=innerWidth;cv.height=innerHeight}
  if(RAIN.int<.03){if(RAIN.shown){cx.clearRect(0,0,cv.width,cv.height);RAIN.shown=false}}
  else{
    RAIN.shown=true;cx.clearRect(0,0,cv.width,cv.height);cx.strokeStyle='rgba(190,215,255,.55)';cx.lineWidth=1.5;cx.beginPath();
    var n=Math.round(150*RAIN.int);
    for(var i2=0;i2<n;i2++){var d=RAIN.drops[i2]||(RAIN.drops[i2]={x:Math.random()*cv.width,y:Math.random()*cv.height,s:600+Math.random()*400});
      d.y+=d.s*dt;d.x-=d.s*dt*.25;if(d.y>cv.height||d.x<0){d.y=-10;d.x=Math.random()*cv.width*1.2}
      cx.moveTo(d.x,d.y);cx.lineTo(d.x+3.5,d.y-14)}
    cx.stroke();
  }
  var vis=LUM>.92&&RAIN.int<.3;
  BFS.forEach(function(b){
    b.s.visible=vis;if(!vis)return;
    var dx=b.tx-b.x,dz=b.tz-b.z,d=Math.hypot(dx,dz);
    if(d<.2){b.tx=1+Math.random()*(W-2);b.tz=1+Math.random()*(H-2)}else{b.x+=dx/d*b.sp*dt;b.z+=dz/d*b.sp*dt}
    b.s.position.set(b.x,.8+.35*Math.sin(ts/500+b.ph),b.z);b.s.scale.x=.3*(.35+.65*Math.abs(Math.sin(ts/90+b.ph)));
  });
  if(!ambient.an)ambient.an=ts+15000+Math.random()*20000;
  if(ts>ambient.an){ambient.an=ts+20000+Math.random()*30000;
    var all=S.animals.slice();S.deco.forEach(function(d){(d.an||[]).forEach(function(a){all.push(a)})});
    if(all.length&&!document.hidden)sfx('a:'+all[Math.floor(Math.random()*all.length)].id)}
  if(typeof birdStep==='function'){birdStep(ts,dt,vis);return}
  if(!BIRD.next)BIRD.next=ts+20000+Math.random()*30000;
  if(!BIRD.on&&vis&&ts>BIRD.next){BIRD.on=true;BIRD.x=-2;BIRD.z=Math.random()*H;BIRD.y=2.6+Math.random()*.8}
  if(BIRD.on){
    BIRD.x+=2.4*dt;BIRD.z+=.5*dt;BIRD.s.visible=true;BIRD.s.position.set(BIRD.x,BIRD.y,BIRD.z);
    BIRD.s.material.map=BIRDT[Math.floor(ts/140)%2];
    if(BIRD.x>W+3){BIRD.on=false;BIRD.s.visible=false;BIRD.next=ts+40000+Math.random()*60000}
  }
}
function readyTex(id){
  if(RDT[id])return RDT[id];
  var c=document.createElement('canvas');c.width=64;c.height=72;var x=c.getContext('2d');
  function rr(x0,y0,w,h2,r){x.beginPath();x.moveTo(x0+r,y0);x.arcTo(x0+w,y0,x0+w,y0+h2,r);x.arcTo(x0+w,y0+h2,x0,y0+h2,r);x.arcTo(x0,y0+h2,x0,y0,r);x.arcTo(x0,y0,x0+w,y0,r);x.closePath()}
  x.fillStyle='#5a3a1a';rr(2,2,60,54,14);x.fill();x.beginPath();x.moveTo(23,52);x.lineTo(32,69);x.lineTo(41,52);x.fill();
  x.fillStyle='#fff6df';rr(5,5,54,48,11);x.fill();x.beginPath();x.moveTo(26,51);x.lineTo(32,62);x.lineTo(38,51);x.fill();
  var t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;
  var tries=0;(function paint(){
    if(!(id in VXIC||!vxTree(id)||TREE.ready(id,4))){if(++tries<40)setTimeout(paint,300);return}
    var vxu=vxIconURL(id);if(!vxu)return;
    var im=new Image();im.onload=function(){var ih=34,iw=im.width*ih/im.height;x.imageSmoothingEnabled=true;x.drawImage(im,32-iw/2,12,iw,ih);t.needsUpdate=true};im.src=vxu;
  })();
  RDT[id]=t;return t;
}
function interact(p){
  if(p&&p.sit){startSit(p.sit);return}
  actT=performance.now();
  if(p.dc){autoDeco(p.dc);return}
  if(p.a){interactAnimal(p.a);return}
  if(!p.c){if(PA&&PSEED){if(!plantAt(p,PSEED))PA=false;return}if(seedSel){plantAt(p,seedSel);return}openPlot=p;seedsUI();document.getElementById('menu').hidden=false;return}
  var c=crop(p.c);
  if((Date.now()-p.t)/1000<(p.d||c.time)){plotQuick(p);return}
  doHarvest(p);save();hud();
}

var ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),pt=new THREE.Vector3();
renderer.domElement.addEventListener('click',function(e){
  if(dragMoved){dragMoved=false;return}
  if(PZ.on){pzTap(e);return}
  if(VISIT){visitTap(e);return}
  clk={x:e.clientX,y:e.clientY};HA=false;PA=false;
  if(!mode){for(var vi=0;vi<VIS.length;vi++){var vs=w2s(VIS[vi].x,.8,VIS[vi].y);if(Math.hypot(e.clientX-vs.x,e.clientY-vs.y)<40){openOrders();return}}}
  var r=renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),cam);
  if(!ray.ray.intersectPlane(plane,pt))return;
  var fx=pt.x,fy=pt.z,tx=Math.floor(fx),ty=Math.floor(fy);
  if(tx<0||ty<0||tx>=W||ty>=H)return;
  closeMenu();
  if(mode){
    if((rotatable()||mode.type==='mmove')&&lastPtr==='touch'&&!(confirmT&&confirmT.x===tx&&confirmT.y===ty)){confirmT={x:tx,y:ty};lastT={x:tx,y:ty};drawGhost();say(mode.type==='mmove'?'Toque de novo no mesmo lugar para confirmar.':'Toque de novo no mesmo lugar para confirmar, ou gire com ↻.');return}
    confirmT=null;placeAt(tx,ty);return}
  if(!plotAt(tx,ty))setSeed(null);
  if(!inZone(tx,ty)&&!plotAt(tx,ty)){say('Área bloqueada. Expanda a fazenda na loja.');return}
  if(TG[tx+','+ty]){treeDialog(tx,ty);return}
  var an=animalAt(tx,ty);
  if(an){if(dist(an)<1.7){interactAnimal(an);return}pending={a:an};target={x:an.x+.5,y:Math.min(H-.3,an.y+1.4)};return}
  var dc=decoAt(tx,ty);
  if(dc){decoDialog(dc);return}
  var p=plotAt(tx,ty);
  if(p){
    if(dist(p)<1.7){interact(p);return}
    pending=p;target={x:p.x+.5,y:Math.min(H-.3,p.y+1.4)};return;
  }
  pending=null;target={x:fx,y:fy};
});
addEventListener('keydown',function(e){
  var k=e.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].indexOf(k)>-1){keys[k]=1;target=null;pending=null;e.preventDefault()}
});
addEventListener('keyup',function(e){delete keys[e.key.toLowerCase()]});
var MID=0,infoT,stuckT=0;
var ITEMS=[
 {id:'calca_jeans',n:'Calça jeans',slot:'calca',cat:'calca',g:'u',cost:0,lvl:1},
 {id:'bermuda_caqui',n:'Bermuda cáqui',slot:'calca',cat:'calca',g:'m',cost:80,lvl:1},
 {id:'camiseta_azul',n:'Camiseta azul',slot:'camisa',cat:'camisa',g:'u',cost:0,lvl:1},
 {id:'camisa_verde',n:'Camisa verde',slot:'camisa',cat:'camisa',g:'u',cost:100,lvl:1},
 {id:'camisa_xadrez_vermelha',n:'Camisa xadrez vermelha',slot:'camisa',cat:'camisa',g:'m',cost:150,lvl:2},
 {id:'botas_marrons',n:'Botas marrons',slot:'calcado',cat:'calcado',g:'u',cost:120,lvl:2},
 {id:'galochas_pretas',n:'Galochas pretas',slot:'calcado',cat:'calcado',g:'u',cost:250,lvl:4},
 {id:'macacao_jeans',n:'Macacão jeans',slot:'macacao',cat:'macacao',g:'u',cost:400,lvl:3},
 {id:'avental',n:'Avental',slot:'macacao',cat:'macacao',g:'f',cost:350,lvl:3},
 {id:'capa_de_chuva_amarela',n:'Capa de chuva amarela',slot:'casaco',cat:'casaco',g:'u',cost:800,lvl:6},
 {id:'casaco_inverno_azul',n:'Casaco de inverno azul',slot:'casaco',cat:'casaco',g:'u',cost:1800,lvl:10},
 {id:'cachecol_vermelho',n:'Cachecol vermelho',slot:'cachecol',cat:'acess',g:'f',cost:300,lvl:5},
 {id:'luvas_marrons',n:'Luvas marrons',slot:'luvas',cat:'acess',g:'m',cost:200,lvl:4},
 {id:'luvas_brancas',n:'Luvas brancas',slot:'luvas',cat:'acess',g:'f',cost:200,lvl:4},
 {id:'chapeu_palha_vermelho',n:'Chapéu de palha vermelho',slot:'chapeu',cat:'chapeu',g:'u',cost:150,lvl:1},
 {id:'chapeu_palha_azul',n:'Chapéu de palha azul',slot:'chapeu',cat:'chapeu',g:'u',cost:150,lvl:1},
 {id:'gorro_de_la',n:'Gorro de lã',slot:'chapeu',cat:'chapeu',g:'u',cost:400,lvl:5},
 {id:'capuz_amarelo',n:'Capuz amarelo',slot:'chapeu',cat:'chapeu',g:'u',cost:500,lvl:6},
 {id:'regata_branca',n:'Regata branca',slot:'camisa',cat:'camisa',g:'u',cost:60,lvl:1},
 {id:'camisa_listrada',n:'Camisa listrada',slot:'camisa',cat:'camisa',g:'u',cost:120,lvl:2},
 {id:'polo_amarela',n:'Polo amarela',slot:'camisa',cat:'camisa',g:'u',cost:160,lvl:2},
 {id:'flanela_azul',n:'Flanela azul',slot:'camisa',cat:'camisa',g:'u',cost:220,lvl:3},
 {id:'bermuda_jeans',n:'Bermuda jeans',slot:'calca',cat:'calca',g:'u',cost:100,lvl:1},
 {id:'calca_verde',n:'Calça verde',slot:'calca',cat:'calca',g:'u',cost:140,lvl:2},
 {id:'calca_marrom',n:'Calça marrom',slot:'calca',cat:'calca',g:'u',cost:180,lvl:3},
 {id:'tenis_branco',n:'Tênis branco',slot:'calcado',cat:'calcado',g:'u',cost:180,lvl:3},
 {id:'tenis_vermelho',n:'Tênis vermelho',slot:'calcado',cat:'calcado',g:'u',cost:220,lvl:4},
 {id:'colete_marrom',n:'Colete marrom',slot:'casaco',cat:'casaco',g:'u',cost:700,lvl:6},
 {id:'moletom_cinza',n:'Moletom cinza',slot:'casaco',cat:'casaco',g:'u',cost:650,lvl:7},
 {id:'jaqueta_jeans',n:'Jaqueta jeans',slot:'casaco',cat:'casaco',g:'u',cost:900,lvl:8},
 {id:'bandana_vermelha',n:'Bandana vermelha',slot:'cachecol',cat:'acess',g:'u',cost:150,lvl:2},
 {id:'oculos_redondo',n:'Óculos redondo',slot:'oculos',cat:'oculos',g:'u',cost:250,lvl:3},
 {id:'oculos_sol',n:'Óculos de sol',slot:'oculos',cat:'oculos',g:'u',cost:350,lvl:5},
 {id:'bone_vermelho',n:'Boné vermelho',slot:'chapeu',cat:'chapeu',g:'u',cost:120,lvl:1},
 {id:'chapeu_sol_branco',n:'Chapéu de sol',slot:'chapeu',cat:'chapeu',g:'u',cost:200,lvl:3},
 {id:'chapeu_cowboy',n:'Chapéu de vaqueiro',slot:'chapeu',cat:'chapeu',g:'u',cost:300,lvl:4},
 {id:'boina_preta',n:'Boina preta',slot:'chapeu',cat:'chapeu',g:'u',cost:250,lvl:5},
 {id:"camiseta_vermelha",n:"Camiseta vermelha",slot:"camisa",cat:"camisa",g:"u",cost:70,lvl:1,nw:1},
 {id:"camiseta_preta",n:"Camiseta preta",slot:"camisa",cat:"camisa",g:"u",cost:70,lvl:1,nw:1},
 {id:"camiseta_branca",n:"Camiseta branca",slot:"camisa",cat:"camisa",g:"u",cost:70,lvl:1,nw:1},
 {id:"camiseta_amarela",n:"Camiseta amarela",slot:"camisa",cat:"camisa",g:"u",cost:80,lvl:1,nw:1},
 {id:"camiseta_rosa",n:"Camiseta rosa",slot:"camisa",cat:"camisa",g:"f",cost:80,lvl:1,nw:1},
 {id:"regata_preta",n:"Regata preta",slot:"camisa",cat:"camisa",g:"u",cost:70,lvl:1,nw:1},
 {id:"regata_azul",n:"Regata azul",slot:"camisa",cat:"camisa",g:"u",cost:70,lvl:1,nw:1},
 {id:"camiseta_cenoura",n:"Camiseta cenoura",slot:"camisa",cat:"camisa",g:"u",cost:140,lvl:2,nw:1},
 {id:"camiseta_girassol",n:"Camiseta girassol",slot:"camisa",cat:"camisa",g:"u",cost:140,lvl:2,nw:1},
 {id:"camiseta_coracao",n:"Camiseta coração",slot:"camisa",cat:"camisa",g:"f",cost:120,lvl:2,nw:1},
 {id:"camiseta_estrela",n:"Camiseta estrela",slot:"camisa",cat:"camisa",g:"u",cost:140,lvl:3,nw:1},
 {id:"camiseta_kht",n:"Camiseta KHT Farm",slot:"camisa",cat:"camisa",g:"u",cost:200,lvl:3,nw:1},
 {id:"camisa_social_branca",n:"Camisa social branca",slot:"camisa",cat:"camisa",g:"u",cost:180,lvl:3,nw:1},
 {id:"camisa_social_azul",n:"Camisa social azul",slot:"camisa",cat:"camisa",g:"u",cost:190,lvl:3,nw:1},
 {id:"camisa_xadrez_verde",n:"Camisa xadrez verde",slot:"camisa",cat:"camisa",g:"u",cost:160,lvl:2,nw:1},
 {id:"camisa_xadrez_amarela",n:"Camisa xadrez amarela",slot:"camisa",cat:"camisa",g:"u",cost:170,lvl:3,nw:1},
 {id:"camisa_jeans",n:"Camisa jeans",slot:"camisa",cat:"camisa",g:"u",cost:200,lvl:4,nw:1},
 {id:"camisa_havaiana",n:"Camisa havaiana",slot:"camisa",cat:"camisa",g:"u",cost:220,lvl:4,nw:1},
 {id:"camisa_poa_vermelha",n:"Camisa de bolinhas",slot:"camisa",cat:"camisa",g:"u",cost:150,lvl:2,nw:1},
 {id:"camisa_listrada_vermelha",n:"Camisa listrada vermelha",slot:"camisa",cat:"camisa",g:"u",cost:130,lvl:2,nw:1},
 {id:"camisa_time_verde",n:"Camisa do time",slot:"camisa",cat:"camisa",g:"u",cost:160,lvl:3,nw:1},
 {id:"camisa_manga_laranja",n:"Manga longa laranja",slot:"camisa",cat:"camisa",g:"u",cost:120,lvl:2,nw:1},
 {id:"blusa_lilas",n:"Blusa lilás",slot:"camisa",cat:"camisa",g:"f",cost:150,lvl:3,nw:1},
 {id:"calca_preta",n:"Calça preta",slot:"calca",cat:"calca",g:"u",cost:140,lvl:2,nw:1},
 {id:"calca_cinza",n:"Calça cinza",slot:"calca",cat:"calca",g:"u",cost:140,lvl:2,nw:1},
 {id:"calca_vermelha",n:"Calça vermelha",slot:"calca",cat:"calca",g:"u",cost:150,lvl:3,nw:1},
 {id:"calca_branca",n:"Calça branca",slot:"calca",cat:"calca",g:"u",cost:150,lvl:3,nw:1},
 {id:"calca_jeans_clara",n:"Calça jeans clara",slot:"calca",cat:"calca",g:"u",cost:130,lvl:2,nw:1},
 {id:"calca_jeans_preta",n:"Calça jeans preta",slot:"calca",cat:"calca",g:"u",cost:160,lvl:3,nw:1},
 {id:"calca_cargo_verde",n:"Calça cargo verde",slot:"calca",cat:"calca",g:"u",cost:200,lvl:4,nw:1},
 {id:"calca_cargo_bege",n:"Calça cargo bege",slot:"calca",cat:"calca",g:"u",cost:200,lvl:4,nw:1},
 {id:"calca_xadrez",n:"Calça xadrez",slot:"calca",cat:"calca",g:"u",cost:180,lvl:4,nw:1},
 {id:"calca_listrada",n:"Calça social listrada",slot:"calca",cat:"calca",g:"u",cost:170,lvl:3,nw:1},
 {id:"calca_camuflada",n:"Calça camuflada",slot:"calca",cat:"calca",g:"u",cost:220,lvl:5,nw:1},
 {id:"calca_dobrada_azul",n:"Calça de barra dobrada",slot:"calca",cat:"calca",g:"u",cost:150,lvl:2,nw:1},
 {id:"shorts_jeans",n:"Shorts jeans",slot:"calca",cat:"calca",g:"u",cost:90,lvl:1,nw:1},
 {id:"shorts_vermelho",n:"Shorts vermelho",slot:"calca",cat:"calca",g:"u",cost:90,lvl:1,nw:1},
 {id:"shorts_esportivo",n:"Shorts esportivo",slot:"calca",cat:"calca",g:"u",cost:110,lvl:2,nw:1},
 {id:"bermuda_verde",n:"Bermuda verde",slot:"calca",cat:"calca",g:"u",cost:100,lvl:1,nw:1},
 {id:"bermuda_cargo",n:"Bermuda cargo",slot:"calca",cat:"calca",g:"u",cost:130,lvl:2,nw:1},
 {id:"bermuda_xadrez",n:"Bermuda xadrez",slot:"calca",cat:"calca",g:"u",cost:120,lvl:2,nw:1},
 {id:"saia_vermelha",n:"Saia vermelha",slot:"calca",cat:"calca",g:"f",cost:160,lvl:2,nw:1},
 {id:"saia_xadrez",n:"Saia xadrez",slot:"calca",cat:"calca",g:"f",cost:170,lvl:3,nw:1},
 {id:"saia_jeans",n:"Saia jeans",slot:"calca",cat:"calca",g:"f",cost:150,lvl:2,nw:1},
 {id:"saia_rodada_rosa",n:"Saia rodada rosa",slot:"calca",cat:"calca",g:"f",cost:180,lvl:3,nw:1},
 {id:"saia_floral",n:"Saia floral",slot:"calca",cat:"calca",g:"f",cost:220,lvl:4,nw:1},
 {id:"saia_plissada",n:"Saia plissada",slot:"calca",cat:"calca",g:"f",cost:190,lvl:4,nw:1},
 {id:"tenis_verde",n:"Tênis verde",slot:"calcado",cat:"calcado",g:"u",cost:200,lvl:3,nw:1},
 {id:"tenis_azul",n:"Tênis azul",slot:"calcado",cat:"calcado",g:"u",cost:200,lvl:3,nw:1},
 {id:"tenis_preto",n:"Tênis preto",slot:"calcado",cat:"calcado",g:"u",cost:220,lvl:4,nw:1},
 {id:"tenis_rosa",n:"Tênis rosa",slot:"calcado",cat:"calcado",g:"f",cost:200,lvl:3,nw:1},
 {id:"tenis_amarelo",n:"Tênis amarelo",slot:"calcado",cat:"calcado",g:"u",cost:220,lvl:4,nw:1},
 {id:"sapato_social",n:"Sapato social",slot:"calcado",cat:"calcado",g:"u",cost:260,lvl:4,nw:1},
 {id:"sapatilha_rosa",n:"Sapatilha rosa",slot:"calcado",cat:"calcado",g:"f",cost:160,lvl:2,nw:1},
 {id:"sapatilha_vermelha",n:"Sapatilha vermelha",slot:"calcado",cat:"calcado",g:"f",cost:160,lvl:2,nw:1},
 {id:"sandalia_marrom",n:"Sandália de couro",slot:"calcado",cat:"calcado",g:"u",cost:120,lvl:1,nw:1},
 {id:"sandalia_branca",n:"Sandália branca",slot:"calcado",cat:"calcado",g:"f",cost:120,lvl:1,nw:1},
 {id:"chinelo_azul",n:"Chinelo azul",slot:"calcado",cat:"calcado",g:"u",cost:80,lvl:1,nw:1},
 {id:"chinelo_verde",n:"Chinelo verde",slot:"calcado",cat:"calcado",g:"u",cost:80,lvl:1,nw:1},
 {id:"bota_preta",n:"Bota preta cano alto",slot:"calcado",cat:"calcado",g:"u",cost:320,lvl:5,nw:1},
 {id:"bota_vaqueiro",n:"Bota de vaqueiro",slot:"calcado",cat:"calcado",g:"u",cost:380,lvl:6,nw:1},
 {id:"botina_amarela",n:"Botina de obra",slot:"calcado",cat:"calcado",g:"u",cost:260,lvl:4,nw:1},
 {id:"botina_marrom",n:"Botina marrom",slot:"calcado",cat:"calcado",g:"u",cost:240,lvl:3,nw:1},
 {id:"galocha_amarela",n:"Galocha amarela",slot:"calcado",cat:"calcado",g:"u",cost:270,lvl:4,nw:1},
 {id:"galocha_verde",n:"Galocha verde",slot:"calcado",cat:"calcado",g:"u",cost:270,lvl:4,nw:1},
 {id:"galocha_vermelha",n:"Galocha vermelha",slot:"calcado",cat:"calcado",g:"u",cost:270,lvl:4,nw:1},
 {id:"bota_neve",n:"Bota de neve",slot:"calcado",cat:"calcado",g:"u",cost:340,lvl:7,nw:1},
 {id:"jardineira_verde",n:"Jardineira verde",slot:"macacao",cat:"macacao",g:"u",cost:440,lvl:4,nw:1},
 {id:"jardineira_vermelha",n:"Jardineira vermelha",slot:"macacao",cat:"macacao",g:"u",cost:440,lvl:4,nw:1},
 {id:"macacao_listrado",n:"Macacão listrado",slot:"macacao",cat:"macacao",g:"u",cost:460,lvl:5,nw:1},
 {id:"macacao_preto",n:"Macacão preto",slot:"macacao",cat:"macacao",g:"u",cost:480,lvl:5,nw:1},
 {id:"jardineira_curta",n:"Jardineira curta",slot:"macacao",cat:"macacao",g:"u",cost:380,lvl:3,nw:1},
 {id:"macacao_amarelo",n:"Macacão amarelo",slot:"macacao",cat:"macacao",g:"u",cost:460,lvl:5,nw:1},
 {id:"avental_xadrez",n:"Avental xadrez",slot:"macacao",cat:"macacao",g:"f",cost:380,lvl:3,nw:1},
 {id:"avental_chef",n:"Avental de chef",slot:"macacao",cat:"macacao",g:"u",cost:400,lvl:4,nw:1},
 {id:"avental_couro",n:"Avental de couro",slot:"macacao",cat:"macacao",g:"u",cost:420,lvl:5,nw:1},
 {id:"avental_rosa",n:"Avental rosa",slot:"macacao",cat:"macacao",g:"f",cost:380,lvl:3,nw:1},
 {id:"vestido_florido",n:"Vestido florido",slot:"macacao",cat:"macacao",g:"f",cost:420,lvl:4,nw:1},
 {id:"vestido_azul",n:"Vestido azul",slot:"macacao",cat:"macacao",g:"f",cost:400,lvl:3,nw:1},
 {id:"vestido_poa",n:"Vestido de bolinhas",slot:"macacao",cat:"macacao",g:"f",cost:440,lvl:4,nw:1},
 {id:"vestido_verao",n:"Vestido de verão",slot:"macacao",cat:"macacao",g:"f",cost:380,lvl:3,nw:1},
 {id:"vestido_verde",n:"Vestido rodado verde",slot:"macacao",cat:"macacao",g:"f",cost:460,lvl:5,nw:1},
 {id:"vestido_festa",n:"Vestido de festa",slot:"macacao",cat:"macacao",g:"f",cost:560,lvl:6,nw:1},
 {id:"vestido_branco",n:"Vestido branco",slot:"macacao",cat:"macacao",g:"f",cost:520,lvl:5,nw:1},
 {id:"vestido_xadrez_rosa",n:"Vestido xadrez rosa",slot:"macacao",cat:"macacao",g:"f",cost:420,lvl:4,nw:1},
 {id:"casaco_vermelho",n:"Casaco vermelho",slot:"casaco",cat:"casaco",g:"u",cost:1700,lvl:9,nw:1},
 {id:"jaqueta_couro",n:"Jaqueta de couro",slot:"casaco",cat:"casaco",g:"u",cost:1100,lvl:8,nw:1},
 {id:"jaqueta_bomber",n:"Jaqueta bomber",slot:"casaco",cat:"casaco",g:"u",cost:950,lvl:7,nw:1},
 {id:"colete_jeans",n:"Colete jeans",slot:"casaco",cat:"casaco",g:"u",cost:640,lvl:5,nw:1},
 {id:"colete_refletivo",n:"Colete refletivo",slot:"casaco",cat:"casaco",g:"u",cost:560,lvl:5,nw:1},
 {id:"colete_acolchoado",n:"Colete acolchoado",slot:"casaco",cat:"casaco",g:"u",cost:780,lvl:6,nw:1},
 {id:"cardigan_bege",n:"Cardigã bege",slot:"casaco",cat:"casaco",g:"u",cost:820,lvl:6,nw:1},
 {id:"cardigan_rosa",n:"Cardigã rosa",slot:"casaco",cat:"casaco",g:"f",cost:820,lvl:6,nw:1},
 {id:"sobretudo_cinza",n:"Sobretudo cinza",slot:"casaco",cat:"casaco",g:"u",cost:1500,lvl:9,nw:1},
 {id:"sobretudo_bege",n:"Sobretudo bege",slot:"casaco",cat:"casaco",g:"u",cost:1500,lvl:9,nw:1},
 {id:"jaleco_branco",n:"Jaleco branco",slot:"casaco",cat:"casaco",g:"u",cost:900,lvl:6,nw:1},
 {id:"casaco_lenhador",n:"Casaco de lenhador",slot:"casaco",cat:"casaco",g:"u",cost:700,lvl:5,nw:1},
 {id:"moletom_azul",n:"Moletom azul",slot:"casaco",cat:"casaco",g:"u",cost:650,lvl:5,nw:1},
 {id:"moletom_vermelho",n:"Moletom vermelho",slot:"casaco",cat:"casaco",g:"u",cost:650,lvl:5,nw:1},
 {id:"moletom_verde",n:"Moletom verde",slot:"casaco",cat:"casaco",g:"u",cost:650,lvl:5,nw:1},
 {id:"corta_vento_amarelo",n:"Corta-vento amarelo",slot:"casaco",cat:"casaco",g:"u",cost:760,lvl:6,nw:1},
 {id:"casaco_pelucia",n:"Casaco de pelúcia",slot:"casaco",cat:"casaco",g:"u",cost:1400,lvl:8,nw:1},
 {id:"cachecol_azul",n:"Cachecol azul",slot:"cachecol",cat:"acess",g:"u",cost:260,lvl:4,nw:1},
 {id:"cachecol_verde",n:"Cachecol verde listrado",slot:"cachecol",cat:"acess",g:"u",cost:280,lvl:4,nw:1},
 {id:"cachecol_amarelo",n:"Cachecol amarelo",slot:"cachecol",cat:"acess",g:"u",cost:260,lvl:4,nw:1},
 {id:"cachecol_cinza",n:"Cachecol cinza",slot:"cachecol",cat:"acess",g:"u",cost:260,lvl:4,nw:1},
 {id:"bandana_azul",n:"Bandana azul",slot:"cachecol",cat:"acess",g:"u",cost:130,lvl:2,nw:1},
 {id:"bandana_preta",n:"Bandana preta",slot:"cachecol",cat:"acess",g:"u",cost:130,lvl:2,nw:1},
 {id:"bandana_verde",n:"Bandana verde",slot:"cachecol",cat:"acess",g:"u",cost:130,lvl:2,nw:1},
 {id:"gravata_vermelha",n:"Gravata vermelha",slot:"cachecol",cat:"acess",g:"u",cost:160,lvl:3,nw:1},
 {id:"gravata_azul",n:"Gravata azul",slot:"cachecol",cat:"acess",g:"u",cost:160,lvl:3,nw:1},
 {id:"gravata_listrada",n:"Gravata listrada",slot:"cachecol",cat:"acess",g:"u",cost:180,lvl:4,nw:1},
 {id:"borboleta_preta",n:"Gravata-borboleta preta",slot:"cachecol",cat:"acess",g:"u",cost:170,lvl:4,nw:1},
 {id:"borboleta_vermelha",n:"Gravata-borboleta vermelha",slot:"cachecol",cat:"acess",g:"u",cost:170,lvl:4,nw:1},
 {id:"colar_flores",n:"Colar de flores",slot:"cachecol",cat:"acess",g:"u",cost:200,lvl:3,nw:1},
 {id:"colar_dourado",n:"Corrente dourada",slot:"cachecol",cat:"acess",g:"u",cost:320,lvl:6,nw:1},
 {id:"colar_perolas",n:"Colar de pérolas",slot:"cachecol",cat:"acess",g:"f",cost:280,lvl:5,nw:1},
 {id:"luvas_pretas",n:"Luvas pretas",slot:"luvas",cat:"acess",g:"u",cost:220,lvl:4,nw:1},
 {id:"luvas_amarelas",n:"Luvas de borracha",slot:"luvas",cat:"acess",g:"u",cost:180,lvl:3,nw:1},
 {id:"luvas_vermelhas",n:"Luvas vermelhas",slot:"luvas",cat:"acess",g:"u",cost:220,lvl:4,nw:1},
 {id:"luvas_la",n:"Luvas de lã listradas",slot:"luvas",cat:"acess",g:"u",cost:240,lvl:5,nw:1},
 {id:"luvas_longas_brancas",n:"Luvas longas brancas",slot:"luvas",cat:"acess",g:"f",cost:300,lvl:6,nw:1},
 {id:"luvas_longas_pretas",n:"Luvas longas pretas",slot:"luvas",cat:"acess",g:"f",cost:300,lvl:6,nw:1},
 {id:"luvas_trabalho",n:"Luvas de trabalho",slot:"luvas",cat:"acess",g:"u",cost:200,lvl:3,nw:1},
 {id:"oculos_quadrado",n:"Óculos quadrado",slot:"oculos",cat:"oculos",g:"u",cost:260,lvl:3,nw:1},
 {id:"oculos_quadrado_vermelho",n:"Óculos quadrado vermelho",slot:"oculos",cat:"oculos",g:"u",cost:260,lvl:3,nw:1},
 {id:"oculos_aviador",n:"Óculos aviador",slot:"oculos",cat:"oculos",g:"u",cost:380,lvl:6,nw:1},
 {id:"oculos_coracao",n:"Óculos de coração",slot:"oculos",cat:"oculos",g:"u",cost:300,lvl:4,nw:1},
 {id:"oculos_sol_redondo",n:"Óculos de sol redondo",slot:"oculos",cat:"oculos",g:"u",cost:340,lvl:5,nw:1},
 {id:"oculos_esportivo",n:"Óculos esportivo",slot:"oculos",cat:"oculos",g:"u",cost:360,lvl:5,nw:1},
 {id:"oculos_protecao",n:"Óculos de proteção",slot:"oculos",cat:"oculos",g:"u",cost:280,lvl:3,nw:1},
 {id:"tapa_olho",n:"Tapa-olho",slot:"oculos",cat:"oculos",g:"u",cost:220,lvl:3,nw:1},
 {id:"mascara_heroi",n:"Máscara de herói",slot:"oculos",cat:"oculos",g:"u",cost:320,lvl:4,nw:1},
 {id:"chapeu_pescador",n:"Chapéu de pescador",slot:"chapeu",cat:"chapeu",g:"u",cost:160,lvl:2,nw:1},
 {id:"chapeu_pescador_verde",n:"Chapéu de pescador verde",slot:"chapeu",cat:"chapeu",g:"u",cost:160,lvl:2,nw:1},
 {id:"cartola_preta",n:"Cartola",slot:"chapeu",cat:"chapeu",g:"u",cost:420,lvl:7,nw:1},
 {id:"chapeu_chef",n:"Chapéu de chef",slot:"chapeu",cat:"chapeu",g:"u",cost:320,lvl:5,nw:1},
 {id:"viseira_branca",n:"Viseira branca",slot:"chapeu",cat:"chapeu",g:"u",cost:110,lvl:1,nw:1},
 {id:"viseira_azul",n:"Viseira azul",slot:"chapeu",cat:"chapeu",g:"u",cost:110,lvl:1,nw:1},
 {id:"coroa_flores",n:"Coroa de flores",slot:"chapeu",cat:"chapeu",g:"f",cost:260,lvl:3,nw:1},
 {id:"orelhas_gato",n:"Orelhas de gato",slot:"chapeu",cat:"chapeu",g:"u",cost:240,lvl:3,nw:1},
 {id:"orelhas_coelho",n:"Orelhas de coelho",slot:"chapeu",cat:"chapeu",g:"u",cost:240,lvl:3,nw:1},
 {id:"orelhas_urso",n:"Orelhas de urso",slot:"chapeu",cat:"chapeu",g:"u",cost:240,lvl:3,nw:1},
 {id:"orelhas_raposa",n:"Orelhas de raposa",slot:"chapeu",cat:"chapeu",g:"u",cost:260,lvl:4,nw:1},
 {id:"laco_vermelho",n:"Laço vermelho",slot:"chapeu",cat:"chapeu",g:"f",cost:140,lvl:1,nw:1},
 {id:"laco_rosa",n:"Laço rosa",slot:"chapeu",cat:"chapeu",g:"f",cost:140,lvl:1,nw:1},
 {id:"bone_azul",n:"Boné azul",slot:"chapeu",cat:"chapeu",g:"u",cost:120,lvl:1,nw:1},
 {id:"bone_verde",n:"Boné verde",slot:"chapeu",cat:"chapeu",g:"u",cost:120,lvl:1,nw:1},
 {id:"bone_preto",n:"Boné preto",slot:"chapeu",cat:"chapeu",g:"u",cost:130,lvl:2,nw:1},
 {id:"bone_virado",n:"Boné virado",slot:"chapeu",cat:"chapeu",g:"u",cost:140,lvl:2,nw:1},
 {id:"gorro_vermelho",n:"Gorro vermelho",slot:"chapeu",cat:"chapeu",g:"u",cost:400,lvl:5,nw:1},
 {id:"gorro_listrado",n:"Gorro listrado",slot:"chapeu",cat:"chapeu",g:"u",cost:420,lvl:5,nw:1},
 {id:"gorro_cinza",n:"Gorro cinza",slot:"chapeu",cat:"chapeu",g:"u",cost:380,lvl:5,nw:1},
 {id:"chapeu_vaqueiro_preto",n:"Chapéu de vaqueiro preto",slot:"chapeu",cat:"chapeu",g:"u",cost:420,lvl:6,nw:1},
 {id:"chapeu_vaqueiro_branco",n:"Chapéu de vaqueiro branco",slot:"chapeu",cat:"chapeu",g:"u",cost:420,lvl:6,nw:1},
 {id:"boina_vermelha",n:"Boina vermelha",slot:"chapeu",cat:"chapeu",g:"u",cost:260,lvl:3,nw:1},
 {id:"boina_bege",n:"Boina bege",slot:"chapeu",cat:"chapeu",g:"u",cost:260,lvl:3,nw:1},
 {id:"chapeu_palha_verde",n:"Chapéu de palha verde",slot:"chapeu",cat:"chapeu",g:"u",cost:150,lvl:1,nw:1},
 {id:"chapeu_palha_rosa",n:"Chapéu de palha rosa",slot:"chapeu",cat:"chapeu",g:"f",cost:150,lvl:1,nw:1},
 {id:"chapeu_panama",n:"Chapéu panamá",slot:"chapeu",cat:"chapeu",g:"u",cost:280,lvl:5,nw:1},
 {id:"capacete_obra",n:"Capacete de obra",slot:"chapeu",cat:"chapeu",g:"u",cost:240,lvl:3,nw:1},
 {id:"chapeu_marinheiro",n:"Chapéu de marinheiro",slot:"chapeu",cat:"chapeu",g:"u",cost:220,lvl:3,nw:1},
 {id:"chapeu_festa",n:"Chapéu de festa",slot:"chapeu",cat:"chapeu",g:"u",cost:200,lvl:2,nw:1},
 {id:"chapeu_bruxa",n:"Chapéu de bruxa",slot:"chapeu",cat:"chapeu",g:"u",cost:380,lvl:5,nw:1},
 {id:"gorro_natal",n:"Gorro de Natal",slot:"chapeu",cat:"chapeu",g:"u",cost:300,lvl:2,nw:1},
 {id:"bandana_cabeca_vermelha",n:"Bandana de cabeça",slot:"chapeu",cat:"chapeu",g:"u",cost:120,lvl:1,nw:1},
 {id:"bandana_cabeca_azul",n:"Bandana de cabeça azul",slot:"chapeu",cat:"chapeu",g:"u",cost:120,lvl:1,nw:1},
 {id:"faixa_esportiva",n:"Faixa de cabeça",slot:"chapeu",cat:"chapeu",g:"u",cost:90,lvl:1,nw:1},
 {id:"fones_ouvido",n:"Fones de ouvido",slot:"chapeu",cat:"chapeu",g:"u",cost:340,lvl:5,nw:1},
 {id:"aureola",n:"Auréola",slot:"chapeu",cat:"chapeu",g:"u",cost:700,lvl:9,nw:1},
 {id:"antenas_abelha",n:"Antenas de abelha",slot:"chapeu",cat:"chapeu",g:"u",cost:260,lvl:3,nw:1},
 {id:"mochila_marrom",n:"Mochila de couro",slot:"costas",cat:"costas",g:"u",cost:380,lvl:4,nw:1},
 {id:"mochila_verde",n:"Mochila verde",slot:"costas",cat:"costas",g:"u",cost:360,lvl:3,nw:1},
 {id:"mochila_azul",n:"Mochila azul",slot:"costas",cat:"costas",g:"u",cost:340,lvl:2,nw:1},
 {id:"mochila_aventura",n:"Mochila de aventura",slot:"costas",cat:"costas",g:"u",cost:560,lvl:6,nw:1},
 {id:"cesto_colheita",n:"Cesto de colheita",slot:"costas",cat:"costas",g:"u",cost:320,lvl:3,nw:1},
 {id:"cesto_flores",n:"Cesto de flores",slot:"costas",cat:"costas",g:"f",cost:340,lvl:3,nw:1},
 {id:"mochila_cenoura",n:"Mochila cenoura",slot:"costas",cat:"costas",g:"u",cost:420,lvl:4,nw:1},
 {id:"capa_vermelha",n:"Capa de herói",slot:"costas",cat:"costas",g:"u",cost:600,lvl:6,nw:1},
 {id:"capa_azul",n:"Capa azul noturna",slot:"costas",cat:"costas",g:"u",cost:600,lvl:6,nw:1},
 {id:"capa_preta",n:"Capa preta",slot:"costas",cat:"costas",g:"u",cost:620,lvl:7,nw:1},
 {id:"asas_fada",n:"Asas de fada",slot:"costas",cat:"costas",g:"u",cost:520,lvl:5,nw:1},
 {id:"asas_borboleta",n:"Asas de borboleta",slot:"costas",cat:"costas",g:"u",cost:540,lvl:5,nw:1},
 {id:"asas_anjo",n:"Asas de anjo",slot:"costas",cat:"costas",g:"u",cost:700,lvl:8,nw:1},
 {id:"asas_abelha",n:"Asas de abelha",slot:"costas",cat:"costas",g:"u",cost:480,lvl:4,nw:1},
 {id:"cinto_couro",n:"Cinto de couro",slot:"cintura",cat:"costas",g:"u",cost:150,lvl:2,nw:1},
 {id:"cinto_preto",n:"Cinto preto",slot:"cintura",cat:"costas",g:"u",cost:150,lvl:2,nw:1},
 {id:"cinto_ferramentas",n:"Cinto de ferramentas",slot:"cintura",cat:"costas",g:"u",cost:320,lvl:4,nw:1},
 {id:"faixa_vermelha",n:"Faixa vermelha",slot:"cintura",cat:"costas",g:"u",cost:160,lvl:2,nw:1},
 {id:"faixa_azul",n:"Faixa azul",slot:"cintura",cat:"costas",g:"u",cost:160,lvl:2,nw:1},
 {id:"suspensorio_vermelho",n:"Suspensório vermelho",slot:"cintura",cat:"costas",g:"u",cost:190,lvl:3,nw:1},
 {id:"suspensorio_preto",n:"Suspensório preto",slot:"cintura",cat:"costas",g:"u",cost:190,lvl:3,nw:1},
 {id:"avental_garcom",n:"Avental de garçom",slot:"cintura",cat:"costas",g:"u",cost:260,lvl:4,nw:1}
];
function itemById(id){return ITEMS.filter(function(i){return i.id===id})[0]}
var STARTER={calca:'calca_jeans',camisa:'camiseta_azul'};
function whenReady(f){f()}
/* quadro logico 64x104 (folha 128x208 a 2x). Cada camada tem a sua janela de recorte CHW[g][chave]=[x,y,w,h].
   Colunas da folha: 0 parado | 1-8 andando | 9-16 colhendo | 17-24 plantando. Linhas: baixo, esquerda, direita, cima.
   Cabelos e bigodes vem em cinza neutro e sao tingidos aqui (cor escolhida), cada combinacao fica em cache. */
var CFW=64,CFH=104;
var HSTY=['longo','rabo','coque','trancas','chiquinhas','chanel','curto','topete','raspado','cacheado','moicano','careca','ondulado','trancao','rabo_alto','coques','afro','dreads','undercut','pompadour','mullet','espetado','tigela','rabos_duplos','cachos','assimetrico','boxeadoras','coque_baixo'];
var HLAB={longo:'Longo',rabo:'Rabo de cavalo',coque:'Coque',trancas:'Tranças',chiquinhas:'Chiquinhas',chanel:'Chanel',curto:'Curto',topete:'Topete',raspado:'Raspado',cacheado:'Cacheado',moicano:'Moicano',careca:'Careca',ondulado:'Ondulado',trancao:'Trança única',rabo_alto:'Rabo alto',coques:'Coques duplos',afro:'Black power',dreads:'Dreadlocks',undercut:'Undercut',pompadour:'Topetão',mullet:'Mullet',espetado:'Espetado',tigela:'Tigelinha',rabos_duplos:'Marias-chiquinhas altas',cachos:'Cachos longos',assimetrico:'Chanel assimétrico',boxeadoras:'Tranças boxeadoras',coque_baixo:'Coque baixo'};
var HMUS=['fino','classico','pontas'],MLAB={fino:'Fino',classico:'Clássico',pontas:'De pontas'};
var HCOLS=[['preto','Preto',0x1E1A18],['castanho_escuro','Castanho escuro',0x3A2A22],['castanho','Castanho',0x7A4624],['ruivo','Ruivo',0xB5502A],['loiro','Loiro',0xD9B25A],['grisalho','Grisalho',0xA8A8A8],['branco','Branco',0xEDEDED],['azul','Azul',0x3F7BE0],['rosa','Rosa',0xE86FA0],['loiro_claro','Platina',0xF0E4A8],['vermelho','Vermelho',0xC42828],['laranja','Laranja',0xE8832A],['verde','Verde',0x46A05A],['turquesa','Turquesa',0x3CB4BE],['roxo','Roxo',0x8246AA]];
var HAIRDEF={f:{s:'longo',c:'castanho',m:null},m:{s:'curto',c:'castanho_escuro',m:null}};
function hcolor(k){for(var i=0;i<HCOLS.length;i++)if(HCOLS[i][0]===k)return HCOLS[i][2];return 0x7A4624}
function pHR(){var d=HAIRDEF[S.g||'f'],h=S.hair||{};return {s:(HSTY.indexOf(h.s)>-1?h.s:d.s),c:(hcolor(h.c)&&HCOLS.some(function(c){return c[0]===h.c})?h.c:d.c),m:(HMUS.indexOf(S.bg)>-1?S.bg:null),fc:pFC()}}
function migrateChar(){
  S.eq=S.eq||null;
  if(!S.own||!S.eq){
    var rf=0,oc=[0,300,800,1800];
    (S.wd||[]).forEach(function(i){rf+=oc[i]||0});
    if(rf){S.coins+=rf;S.st.spent=Math.max(0,S.st.spent-rf)}
    S.own=(SV.on&&S.own&&S.own.length)?S.own:['calca_jeans','camiseta_azul'];S.eq=S.eq||{calca:'calca_jeans',camisa:'camiseta_azul'};
    delete S.outfit;delete S.wd;
  }
}
function wearItem(id){
  window.RPTRY=null;var it=itemById(id);
  if(S.eq[it.slot]===id)delete S.eq[it.slot];else S.eq[it.slot]=id;
  save();applyChar();shopUI();
}
function buyItem(id){if(SV.on)return SV.buyItem(id);
  var it=itemById(id);
  if(it.g!=='u'&&it.g!==(S.g||'f')){say('Este item não está disponível para o seu personagem.');return}
  if(S.own.indexOf(id)<0){
    if(level().l<it.lvl){say('Precisa do nível '+it.lvl+'.');return}
    if(S.coins<it.cost){say('Faltam '+(it.cost-S.coins)+' Koins.');return}
    window.RPTRY=null;S.coins-=it.cost;S.st.spent+=it.cost;S.own.push(id);S.eq[it.slot]=id;
    save();hud();applyChar();shopUI();say(it.n+' comprado e vestido!');return;
  }
  wearItem(id);
}