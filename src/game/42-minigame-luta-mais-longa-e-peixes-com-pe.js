/* ---------- minigame: luta mais longa e peixes com personalidade ---------- */
var FSHPERS={lambari:'dart',pacu:'dart',acara:'steady',tilapia:'steady',bagre:'heavy',carpa:'heavy',pirarucu:'heavy',traira:'dash',tucunare:'dash',dourado:'dash'};
function fshPers(f){return FSHPERS[f.s]||({n:'dart',c:'steady',a:'dash',w:'heavy'}[f.bt])||'steady'}
/* duração-alvo (s) de uma luta de jogador mediano: lambari ~8 s, tilápia ~12 s, peixe grande 20 s ou mais */
function fshDur(df){return 7.5+16*Math.pow(Math.max(.1,Math.min(1,df)),1.2)}
function fshNextSp(pe,df,now){
  var r=Math.random(),k=1-.3*df;
  if(pe==='dart')return now+(4200+r*2300)*k;
  if(pe==='heavy')return now+(4500+r*2500)*k;
  if(pe==='dash')return now+(3200+r*2000)*k;
  return now+(5500+r*3000)*k;
}
function fshReelInit(){
  var F=FSH,f=F.fish,df=f.df||.3,bar=f.bar||0,now=performance.now();
  F.bs=Math.max(.16,Math.min(.55,.26*(1+bar)*(1.12-.35*df)));F.pos=.3;F.vel=0;F.fp=.6;F.ft=.6;F.tn=0;F.p=.25;F.T=0;F.maxT=0;
  F.pull={m:'idle',t:now+1800+Math.random()*1600};
  F.pe=fshPers(f);F.D=fshDur(df);
  var r=.75/F.D,L=.08+.04*df;F.L=L;F.gr=(r+.35*L)/.65;   /* taxa de subida/descida calibrada pela duração-alvo */
  F.fb={m:'move',t:fshNextSp(F.pe,df,now)};
  F.t0r=now;F.hold=0;
  var el=document.getElementById('fsh');el.hidden=false;document.body.classList.add('fishing');
  document.getElementById('fshfish').innerHTML=fishSvg(f.s,52,1);
  document.getElementById('fshname').textContent='Algo grande mordeu a isca!';
  fshDraw();
}
function fshReel(dt,now){
  var F=FSH,f=F.fish,df=f.df||.3,ten=f.ten||0,pe=F.pe||'steady',Fb=F.fb;
  F.vel+=(F.hold?2.7:-2.3)*dt;F.vel=Math.max(-1.6,Math.min(1.6,F.vel));F.pos+=F.vel*dt;
  var lo=F.bs/2,hi=1-F.bs/2;
  if(F.pos<lo){F.pos=lo;F.vel=F.vel<-.5?-F.vel*.3:0}else if(F.pos>hi){F.pos=hi;F.vel=0}
  /* estados do peixe: movimento normal → (arrancada) → cansaço */
  if(now>=Fb.t){
    if(Fb.m==='move'){
      if(pe==='dash'){Fb.m='dash';Fb.t=now+700;F.ft=F.fp<.5?.76+Math.random()*.18:.06+Math.random()*.18;F.tn=Fb.t}
      else{Fb.m='tired';Fb.t=now+1100+Math.random()*700;F.tn=Fb.t}
    }else if(Fb.m==='dash'){Fb.m='tired';Fb.t=now+1400+Math.random()*700;F.tn=Fb.t}
    else{Fb.m='move';Fb.t=fshNextSp(pe,df,now);F.tn=0}
  }
  var tired=Fb.m==='tired',dash=Fb.m==='dash';
  if(!tired&&!dash&&now>=F.tn){
    var jump,gap;
    if(pe==='dart'){jump=.25+.45*df;gap=(350+Math.random()*450)*(1-.4*df)}
    else if(pe==='heavy'){jump=.3+.5*df;gap=(1400+Math.random()*1000)*(1-.3*df)}
    else{jump=.2+.4*df;gap=(900+Math.random()*900)*(1-.4*df)}
    F.ft=Math.max(.06,Math.min(.94,F.fp+(Math.random()*2-1)*jump));
    F.tn=now+gap;
  }
  var k=pe==='dart'?4+3*df:(pe==='heavy'?1+1.6*df:1.6+2.4*df);
  if(dash)k=8;else if(tired)k*=.35;
  F.fp+=(F.ft-F.fp)*(1-Math.exp(-dt*k));
  var ov=Math.abs(F.fp-F.pos)<F.bs/2+.02;F.ov=ov;
  var g=F.gr||.17,L=F.L||.12;
  if(tired){g*=1.35;L*=.5}else if(dash)L*=1.3;
  F.p+=(ov?g:-L)*dt;F.p=Math.min(1,F.p);
  /* puxões do peixe e tensão da linha */
  var P=F.pull,hv=pe==='heavy'?.8:1;
  if(P.m==='idle'&&now>=P.t){P.m='warn';P.t=now+650}
  else if(P.m==='warn'&&now>=P.t){P.m='pull';P.t=now+900+Math.random()*700}
  else if(P.m==='pull'&&now>=P.t){P.m='idle';P.t=now+(3000+Math.random()*2400)*(1-.35*df)*(pe==='dash'?.72:1)*hv}
  if(P.m==='pull'){F.T+=F.hold?(.75+.85*df)*(1-ten)*(pe==='heavy'?1.15:1)*dt:-.25*dt}else F.T-=.35*dt;
  F.T=Math.max(0,F.T);F.maxT=Math.max(F.maxT,F.T);
  fshDraw();
  if(F.p>=1)fshFinish(true);
  else if(F.p<=0)fshFinish(false,'O peixe escapou!');
  else if(F.T>=1)fshFinish(false,'A linha arrebentou!');
}
function fshDraw(){
  var F=FSH,$=function(i){return document.getElementById(i)};
  $('fshbar').style.bottom=((F.pos-F.bs/2)*100)+'%';$('fshbar').style.height=(F.bs*100)+'%';
  $('fshfish').style.bottom=(F.fp*100-6)+'%';
  $('fshp').style.height=(Math.max(0,F.p)*100)+'%';
  $('fsht').style.height=(Math.min(1,F.T)*100)+'%';
  $('fsht').className=F.T>.7?'hot':(F.T>.4?'warm':'');
  $('fshbar').className=F.ov?'on':'';
  var w=$('fshwarn'),fm=F.fb&&F.fb.m;w.className=F.pull.m==='warn'?'warn':(F.pull.m==='pull'?'pull':'');
  w.textContent=F.pull.m==='warn'?'⚠ O peixe vai puxar!':(F.pull.m==='pull'?'🛑 SOLTE!':(fm==='dash'?'💨 Arrancada!':(fm==='tired'?'😮‍💨 O peixe cansou!':(F.hold?'Segurando…':'Segure para subir a barra'))));
}

/* ---------- lagoa: contador de jogadores (embaixo, à direita) ---------- */
function pzCount(){
  pzCount0();var el0=document.getElementById('pzcnt');
  if(el0&&PZ.area==='lagoa')el0.textContent='🎣 Lagoa';
  lgCount();
}
function lgCount(){
  var el=document.getElementById('lgpl');
  if(!el){el=document.createElement('div');el.id='lgpl';el.setAttribute('aria-label','Jogadores na área');document.body.appendChild(el)}
  var n=MPT.peers.filter(function(pe){return pe.p&&pe.p.pz===1&&!pe.me}).length+1;
  el.textContent='👥 '+n+'/'+(MPT.state==='ok'&&(MPT.room==='praca'||MPT.room==='lagoa')&&MPT.mx||40);
}

/* ---------- Lago de pesca em blocos (voxel), 3 níveis: 5×4 · 6×5 · 7×6 casas ----------
   Bloco = [x0,x1,y0,y1,z0,z1,cor,padrão,cor2,período] (milésimos de casa), igual às demais construções.
   Origem no centro da área ocupada. Base elevada de terra com borda de grama, água afundada com pedras na margem. */
function lagopVox(lv){
  lv=Math.max(1,Math.min(3,lv|0||1));
  var W=4+lv,H=3+lv,Q=.125,a=[],A=W/2-.6,B=H/2-.62,GT=.25,GB=.19,WT=.17,DZ=-.2;
  function rs(i){var v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
  function sh(c,k){var r=Math.min(255,Math.round((c>>16&255)*k)),g=Math.min(255,Math.round((c>>8&255)*k)),b=Math.min(255,Math.round((c&255)*k));return r<<16|g<<8|b}
  function bx(x0,x1,y0,y1,z0,z1,c,c2,per,pt){
    var t;if(x1<x0){t=x0;x0=x1;x1=t}if(y1<y0){t=y0;y0=y1;y1=t}if(z1<z0){t=z0;z0=z1;z1=t}
    if(c2==null)a.push(Math.round(x0*1000),Math.round(x1*1000),Math.round(y0*1000),Math.round(y1*1000),Math.round(z0*1000),Math.round(z1*1000),c,0,0,0);
    else a.push(Math.round(x0*1000),Math.round(x1*1000),Math.round(y0*1000),Math.round(y1*1000),Math.round(z0*1000),Math.round(z1*1000),c,pt||3,c2,Math.round((per||Q)*2000));
  }
  function cub(x,y,z,s,c){bx(x-s/2,x+s/2,y,y+s,z-s/2,z+s/2,c)}
  function xr(z){var t=1-Math.pow(Math.abs(z/B),2.6);return t<=0?0:A*Math.pow(t,1/2.6)}
  var nz=Math.round(H/Q),rows=[],zi,i,j,k;
  for(zi=0;zi<nz;zi++){var z0=-H/2+zi*Q,e=xr(z0+Q/2);e=e<Q*.9?0:Math.floor(e/Q)*Q;rows.push({z0:z0,z1:z0+Q,e:e})}
  /* terra, grama e leito do lago, por faixas de linhas iguais */
  var runs=[];rows.forEach(function(r){var l=runs[runs.length-1];if(l&&l.e===r.e)l.z1=r.z1;else runs.push({z0:r.z0,z1:r.z1,e:r.e})});
  var GR=[0x6fc247,0x63b13d],DT=[0x84593a,0x774d31];
  runs.forEach(function(r){
    if(!r.e){bx(-W/2,W/2,0,GB,r.z0,r.z1,DT[0],DT[1],Q);bx(-W/2,W/2,GB,GT,r.z0,r.z1,GR[0],GR[1],Q)}
    else{
      bx(-W/2,-r.e,0,GB,r.z0,r.z1,DT[0],DT[1],Q);bx(r.e,W/2,0,GB,r.z0,r.z1,DT[0],DT[1],Q);
      bx(-W/2,-r.e,GB,GT,r.z0,r.z1,GR[0],GR[1],Q);bx(r.e,W/2,GB,GT,r.z0,r.z1,GR[0],GR[1],Q);
      bx(-r.e,r.e,0,.1,r.z0,r.z1,0x5e4a38,0x54422f,Q);
    }
  });
  /* água em 3 faixas de profundidade (centro mais escuro e mais fundo) */
  var WC=[[0x1c6fc8,0x2379d2,.13],[0x2b88de,0x3392e8,.15],[0x4aaef2,0x5cbaf7,WT]];
  rows.forEach(function(r){
    if(!r.e)return;var zc=(r.z0+r.z1)/2,x=-r.e,run=null,bandOf=function(xx){var n=Math.pow(Math.abs(xx/A),2.6)+Math.pow(Math.abs(zc/B),2.6);return n<.34?0:(n<.7?1:2)};
    for(x=-r.e;x<r.e-1e-6;x+=Q){var bd=bandOf(x+Q/2);if(run&&run.b===bd)run.x1=x+Q;else{if(run)emit(run);run={b:bd,x0:x,x1:x+Q}}}
    if(run)emit(run);
    function emit(u){var c=WC[u.b];bx(u.x0,u.x1,.1,c[2],r.z0,r.z1,c[0],c[1],Q)}
  });
  /* margem: pedras com a parede interna descendo até a água */
  function sp(t,ox,oz){var c=Math.cos(t),s=Math.sin(t);return[(c<0?-1:1)*Math.pow(Math.abs(c),2/2.6)*(A+ox),(s<0?-1:1)*Math.pow(Math.abs(s),2/2.6)*(B+oz)]}
  var wfx=[];if(lv===2)wfx=[.3];if(lv===3)wfx=[-.55,1.25];
  var NS=Math.round(34+(A+B)*7),STC=[[0x8e949a,0x80868c],[0x9ca2a8,0x8c9298],[0x7d8389,0x71777d]];
  for(i=0;i<NS;i++){
    var t=i/NS*6.2832+rs(i)*.04,p=sp(t,.12,.12),px=p[0],pz=p[1];
    if(px<-W/2+1.25&&Math.abs(pz-DZ)<.62)continue;
    var skip=false;wfx.forEach(function(w){if(pz<-B+.7&&Math.abs(px-w)<.85)skip=true});if(skip)continue;
    var sx=.2+rs(i+3)*.22,sz=.2+rs(i+7)*.2,top=GT+.08+rs(i+5)*.24,cs=STC[i%3];
    bx(px-sx/2,px+sx/2,.1,top,pz-sz/2,pz+sz/2,cs[0],cs[1],Q*.9);
    if(rs(i+21)>.55)bx(px-sx*.28,px+sx*.28,top,top+.1+rs(i+23)*.1,pz-sz*.28,pz+sz*.28,sh(cs[0],1.08),sh(cs[1],1.08),Q*.7);
    if(rs(i+11)>.62)bx(px-sx*.3,px+sx*.3,top,top+.05,pz-sz*.3,pz+sz*.3,0x6fa24a,0x619442,Q*.7);
  }
  /* trapiche */
  var x0=-W/2,L=1.2+.5*lv;
  for(i=0;i<Math.round(L/.16);i++){var px0=x0+i*.16;bx(px0,px0+.16,GT-.01,GT+.06,DZ-.42,DZ+.42,i%2?0xa8723d:0x986234,i%2?0x9d6836:0x8d5a2d,.08)}
  bx(x0,x0+L,GT-.03,GT+.02,DZ-.46,DZ-.4,0x6b4423);bx(x0,x0+L,GT-.03,GT+.02,DZ+.4,DZ+.46,0x6b4423);
  [[x0+L-.08,DZ-.38],[x0+L-.08,DZ+.38],[x0+L*.55,DZ-.38],[x0+L*.55,DZ+.38]].forEach(function(q){bx(q[0]-.05,q[0]+.05,.08,GT+.02,q[1]-.05,q[1]+.05,0x6b4423)});
  /* luminárias */
  function lantern(x,y,z){bx(x-.09,x+.09,y,y+.2,z-.09,z+.09,0x3a2a1a);bx(x-.07,x+.07,y+.03,y+.17,z-.105,z+.105,0xffd24a);bx(x-.105,x+.105,y+.03,y+.17,z-.07,z+.07,0xffd24a);bx(x-.12,x+.12,y+.2,y+.25,z-.12,z+.12,0x4a3320)}
  if(lv===1){
    var gx=x0+.22,gz=DZ-.62;
    bx(gx-.06,gx+.06,GT,GT+1.15,gz-.06,gz+.06,0x7a4c26);bx(gx-.06,gx+.52,GT+1.08,GT+1.17,gz-.05,gz+.05,0x7a4c26);bx(gx+.02,gx+.1,GT+.98,GT+1.1,gz-.04,gz+.04,0x7a4c26);
    lantern(gx+.48,GT+.7,gz);
  }else{
    /* telhado do trapiche (em degraus) com lanterna pendurada */
    var rx=x0+L-.62,ry=GT+1.18,pw=lv===2?.55:.7,pd=lv===2?.5:.58;
    [[-pw,-pd],[pw,-pd],[-pw,pd],[pw,pd]].forEach(function(q){bx(rx+q[0]-.06,rx+q[0]+.06,GT+.06,ry,DZ+q[1]-.06,DZ+q[1]+.06,0x7a4c26)});
    bx(rx-pw-.1,rx+pw+.1,ry,ry+.09,DZ-pd-.1,DZ+pd+.1,0x8d4f2b,0x7a4222,.09,1);
    bx(rx-pw+.04,rx+pw-.04,ry+.09,ry+.18,DZ-pd+.02,DZ+pd-.02,0x9a5832,0x86492a,.09,1);
    bx(rx-pw*.55,rx+pw*.55,ry+.18,ry+.27,DZ-pd*.5,DZ+pd*.5,0xa8643a,0x935334,.09,1);
    bx(rx-pw*.25,rx+pw*.25,ry+.27,ry+.33,DZ-pd*.2,DZ+pd*.2,0xb87240);
    bx(rx-pw,rx+pw,ry-.08,ry,DZ-pd-.03,DZ-pd+.03,0x6b4423);bx(rx-pw,rx+pw,ry-.08,ry,DZ+pd-.03,DZ+pd+.03,0x6b4423);
    bx(rx-.02,rx+.02,ry-.3,ry,DZ-.02,DZ+.02,0x3a2a1a);lantern(rx,ry-.52,DZ);
    bx(rx-.55,rx-.3,GT+.06,GT+.3,DZ+pd-.5,DZ+pd-.25,0x9a6a3a,0x7e5428,.06);   /* caixote */
    /* corda de segurança */
    bx(x0+.1,x0+L-.1,GT+.32,GT+.36,DZ+.4,DZ+.44,0xd8c28a);
  }
  /* placa com peixe */
  var sx0=W/2-.62,sz0=lv===3?-H/2+1.55:-.5;
  bx(sx0-.05,sx0+.05,GT,GT+.95,sz0-.05,sz0+.05,0x7a4c26);
  bx(sx0-.42,sx0+.42,GT+.62,GT+1.1,sz0-.04,sz0+.07,0xc99a5b,0xbd8e50,.07);
  bx(sx0-.46,sx0+.46,GT+.6,GT+.64,sz0-.05,sz0+.08,0x6b4423);bx(sx0-.46,sx0+.46,GT+1.08,GT+1.12,sz0-.05,sz0+.08,0x6b4423);
  var FB=["..XXX..X",".XXXXXXX",".XXXXXXX","..XXX..X"];
  FB.forEach(function(row,ry2){for(var cx=0;cx<8;cx++)if(row[cx]==='X')bx(sx0-.24+cx*.06,sx0-.18+cx*.06,GT+.9-ry2*.06,GT+.96-ry2*.06,sz0+.07,sz0+.09,0x4a2f18)});
  /* barril */
  var bxp=sx0+.05,bzp=sz0+.65;
  bx(bxp-.15,bxp+.15,GT,GT+.4,bzp-.1,bzp+.1,0x9a6535,0x8a5830,.07);bx(bxp-.1,bxp+.1,GT,GT+.4,bzp-.15,bzp+.15,0x9a6535,0x8a5830,.07);
  bx(bxp-.16,bxp+.16,GT+.08,GT+.13,bzp-.11,bzp+.11,0x4a3a2a);bx(bxp-.16,bxp+.16,GT+.28,GT+.33,bzp-.11,bzp+.11,0x4a3a2a);
  /* cerca na frente */
  function fence(xa,xb,z,axis){
    var n=Math.max(2,Math.round(Math.abs(xb-xa)/.55)),stp=(xb-xa)/n,u;
    for(u=0;u<=n;u++){var c=xa+u*stp;if(axis==='x')bx(c-.05,c+.05,GT,GT+.55,z-.05,z+.05,0x8a5a33);else bx(z-.05,z+.05,GT,GT+.55,c-.05,c+.05,0x8a5a33)}
    if(axis==='x'){bx(xa,xb,GT+.2,GT+.27,z-.03,z+.03,0x9a6a3c);bx(xa,xb,GT+.4,GT+.47,z-.03,z+.03,0x9a6a3c)}
    else{bx(z-.03,z+.03,GT+.2,GT+.27,xa,xb,0x9a6a3c);bx(z-.03,z+.03,GT+.4,GT+.47,xa,xb,0x9a6a3c)}
  }
  function fenceRope(){
    var xa=-W/2+.5,xb=W/2-(lv===1?1.9:1.4),n=Math.max(2,Math.round(Math.abs(xb-xa)/.55)),stp=(xb-xa)/n,u;
    for(u=0;u<n;u++){var c0=xa+u*stp,c1=c0+stp;bx(c0+.04,c1-.04,GT+.3,GT+.34,H/2-.2-.02,H/2-.2+.02,0xd8c28a);bx(c0+stp*.3,c1-stp*.3,GT+.27,GT+.31,H/2-.2-.02,H/2-.2+.02,0xd8c28a)}
  }
  fence(-W/2+.5,W/2-(lv===1?1.9:1.4),H/2-.2,'x');
  if(lv>=2)fence(H/2-.2,-.2,W/2-.2,'z');
  if(lv===3)fence(-.2,-H/2+1.6,W/2-.2,'z');
  /* árvores em blocos */
  function tree(x,z,s,k){
    bx(x-.09*s,x+.09*s,GT,GT+.62*s,z-.09*s,z+.09*s,0x7a4c26,0x6d4222,.06);
    var G=[[0x56a52f,0x4a9529],[0x63b43a,0x55a232]],h0=GT+.5*s,L=[[.54,.2],[.5,.2],[.4,.2],[.28,.17],[.14,.12]],y=h0;
    L.forEach(function(l,n){var q=G[(k+n)%2];bx(x-l[0]*s,x+l[0]*s,y,y+l[1]*s,z-l[0]*s,z+l[0]*s,q[0],q[1],Q);y+=l[1]*s*.92});
    for(var n=0;n<7;n++){var a2=rs(n*7+k*13)*6.283,rr2=(.36+rs(n+k)*.18)*s,yy=h0+(.05+rs(n*3+k)*.5)*s;bx(x+Math.cos(a2)*rr2-.11*s,x+Math.cos(a2)*rr2+.11*s,yy,yy+.2*s,z+Math.sin(a2)*rr2-.11*s,z+Math.sin(a2)*rr2+.11*s,G[n%2][1],G[n%2][0],.11)}
  }
  function bush(x,z,s,k){
    var G=[0x4f9a2c,0x5fae38];bx(x-.28*s,x+.28*s,GT,GT+.2*s,z-.24*s,z+.24*s,G[k%2],G[(k+1)%2],.1);bx(x-.19*s,x+.19*s,GT+.2*s,GT+.34*s,z-.16*s,z+.16*s,G[(k+1)%2],G[k%2],.1);
    var FC2=[0xffffff,0xf4a6d0,0xffe06a];for(var n=0;n<4;n++)cub(x+(rs(n+k*4)-.5)*.4*s,GT+.18*s+rs(n*2+k)*.1*s,z+(rs(n+k*5)-.5)*.36*s,.06,FC2[(n+k)%3])
  }
  tree(-W/2+.5,-H/2+.5,lv===1?.9:1,0);
  if(lv>=2)tree(W/2-.45,-H/2+.5,1.05,1);
  if(lv===3){tree(-W/2+.5,H/2-.9,.85,1)}
  var BU=[[-W/2+.45,DZ+.95],[W/2-.45,H/2-.65],[-W/2+.9,-H/2+1.3],[W/2-.55,.8],[-W/2+.45,-H/2+1.45],[W/2-.5,-H/2+.45]];
  for(i=0;i<(lv===1?3:(lv===2?5:6));i++)bush(BU[i][0],BU[i][1],lv===3?1.1:1,i);
  if(lv===3){
    var pxx=W/2-.2,pzz=H/2-.2;
    bx(pxx-.17,pxx+.17,GT,GT+.42,pzz-.17,pzz+.17,0x8e949a,0x80868c,.1);bx(pxx-.2,pxx+.2,GT+.42,GT+.5,pzz-.2,pzz+.2,0x9ca2a8,0x8c9298,.1);
    lantern(pxx,GT+.5,pzz);
  }
  if(lv>=2){fenceRope()}
  /* cachoeiras de pedra */
  function falls(cx,wd){
    var cz0=-H/2+.04,cz1=-H/2+.8,hi=GT+(lv===3?1.15:.85),R=[[0x8e949a,0x80868c],[0x9ca2a8,0x8c9298],[0x7d8389,0x71777d]];
    bx(cx-wd/2-.35,cx+wd/2+.35,.1,GT+.5,cz0,cz1,R[0][0],R[0][1],Q);
    bx(cx-wd/2-.1,cx+wd/2+.1,GT+.5,hi-.25,cz0,cz1-.12,R[1][0],R[1][1],Q);
    bx(cx-wd/2+.05,cx+wd/2-.05,hi-.25,hi,cz0+.02,cz1-.2,R[0][0],R[0][1],Q);
    bx(cx-wd/2-.55,cx-wd/2-.25,GT+.1,GT+.85,cz0,cz1-.2,R[2][0],R[2][1],Q);bx(cx+wd/2+.25,cx+wd/2+.55,GT+.1,GT+.7,cz0+.05,cz1-.25,R[1][0],R[1][1],Q);
    bx(cx-.3,cx+.3,.12,hi-.12,cz1-.1,cz1-.02,0x4fb4f0,0xb4e4fb,.07,1);
    bx(cx-.26,cx+.26,.12,hi-.12,cz1-.02,cz1+.06,0x5ec0f4,0xc2eafc,.07,1);
    bx(cx-.34,cx+.34,hi-.16,hi-.1,cz1-.14,cz1+.08,0xdaf3ff);
    bx(cx-.42,cx+.42,.12,.27,cz1+.02,cz1+.28,0xeaf7ff,0xc3e8fb,.06);
    for(var n=0;n<6;n++)bx(cx-.45+n*.17,cx-.37+n*.17,WT,WT+.06,cz1+.3+rs(n+cx*3)*.15,cz1+.38+rs(n+cx*3)*.15,0xffffff);
    bx(cx-.2,cx+.2,GT+.05,GT+.2,cz1-.55,cz1-.4,0x5fae38);
  }
  wfx.forEach(function(w){falls(w,lv===3?1.15:.95)});
  /* vitórias-régias, lótus, peixes e juncos */
  var LP=[[.35,.3],[-.5,-.2],[.9,-.35],[-.15,.7],[.55,.85],[-.95,.4],[1.35,.3]];
  var nl=lv===1?3:(lv===2?5:7);
  for(i=0;i<nl;i++){
    var lx=LP[i][0]*(A/1.9),lz=LP[i][1]*(B/1.4);
    if(lx<-W/2+L+.35&&Math.abs(lz-DZ)<.7)lx+=1.1;
    bx(lx-.2,lx+.2,WT,WT+.03,lz-.17,lz+.17,0x3f9a3a,0x378a33,.08);bx(lx-.04,lx+.04,WT,WT+.032,lz+.14-.03,lz+.14+.01,0x2f78d0);
    if(i%2===0){bx(lx-.1,lx+.1,WT+.03,WT+.09,lz-.09,lz+.09,0xf4a6d0);bx(lx-.06,lx+.06,WT+.09,WT+.15,lz-.06,lz+.06,0xf9bddd);bx(lx-.03,lx+.03,WT+.15,WT+.18,lz-.03,lz+.03,0xffe06a)}
  }
  var FS=[[.1,.1],[-.6,.35],[.6,-.3],[1.2,.6],[-.2,-.5]];
  var FP=["...X....","XXXXXXXX","XXXXXXXX","...X..X."];
  for(i=0;i<(lv===1?2:(lv===2?3:5));i++){
    var fx=FS[i][0]*(A/1.9),fz=FS[i][1]*(B/1.4);
    FP.forEach(function(row,r2){for(var c2=0;c2<8;c2++)if(row[c2]==='X')bx(fx+c2*.05-.2,fx+c2*.05-.15,WT+.003,WT+.012,fz+r2*.05-.1,fz+r2*.05-.05,0x144a86)});
  }
  [[W/2-.28,-.2],[W/2-.3,.45],[-W/2+.4,H/2-.5],[W/2-.5,-H/2+1.3]].slice(0,lv+1).forEach(function(q,n){
    for(j=0;j<3;j++){var jx=q[0]+(j-1)*.09,jz=q[1]+rs(n*5+j)*.1,hh=.4+rs(n+j)*.3;bx(jx-.025,jx+.025,GT,GT+hh,jz-.025,jz+.025,0x5c9a30);bx(jx-.04,jx+.04,GT+hh,GT+hh+.14,jz-.04,jz+.04,0x6e4524)}
  });
  /* flores e tufos de grama */
  var FC=[0xffffff,0xf4a6d0,0xffe06a,0xc9a2f0];
  for(i=0;i<8+lv*6;i++){
    var fx2=(rs(i*3+90)-.5)*(W-.5),fz2=(rs(i*3+91)-.5)*(H-.5);
    if(Math.pow(Math.abs(fx2/(A+.3)),2.6)+Math.pow(Math.abs(fz2/(B+.3)),2.6)<1)continue;
    if(fx2<-W/2+L+.1&&Math.abs(fz2-DZ)<.55)continue;
    if(i%3)cub(fx2,GT,fz2,.06,FC[i%4]);else bx(fx2-.025,fx2+.025,GT,GT+.14,fz2-.025,fz2+.025,0x4f9a2c);
  }
  return a;
}
