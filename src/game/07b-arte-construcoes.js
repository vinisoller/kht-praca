/* ===== Arte das construções (padrão KHT): janelas novas, respiros no galinheiro/chiqueiro, porta de tábuas no chiqueiro,
   chaminés com boca, alçapão de feno do celeiro e galinheiro redesenhado. Mexe só por cima do BMD (blocos removidos viram
   blocos vazios para não mudar os índices usados em BFXD; peças novas entram no fim da lista). ===== */
(function(){
  function hx(c){return [(c>>16)&255,(c>>8)&255,c&255]}
  function lum(c){var r=hx(c);return r[0]+r[1]+r[2]}
  function dk(c,f){var r=hx(c);return (Math.round(r[0]*f)<<16)|(Math.round(r[1]*f)<<8)|Math.round(r[2]*f)}
  function isGlass(c){var r=hx(c);return r[2]>170&&r[0]<140&&r[2]-r[0]>60}
  function isCream(c){var r=hx(c);return r[0]>215&&r[1]>205&&r[2]>185}
  function kill(b,i){b[i*10+1]=b[i*10];}
  function bx(b,i){var k=i*10;return {x0:b[k],x1:b[k+1],y0:b[k+2],y1:b[k+3],z0:b[k+4],z1:b[k+5],c:b[k+6],pt:b[k+7]}}
  function nB(b){return b.length/10}
  /* caixa orientada: eixo a = profundidade (x ou z), u = largura na parede */
  function P(out,ax,a0,a1,u0,u1,y0,y1,c,pt,c2,per){
    var A0=Math.min(a0,a1),A1=Math.max(a0,a1);
    if(ax==='x')out.push(A0,A1,y0,y1,u0,u1,c,pt||0,c2||0,per||0);else out.push(u0,u1,y0,y1,A0,A1,c,pt||0,c2||0,per||0);
  }
  var HOUSEY={casa:1,casacampo:1,casagrande:1,padaria:1,queijaria:1};
  var FLW=[0xe8505b,0xf4c542,0xf08bc0,0xffffff];

  /* ---------- janelas ---------- */
  function fx(key){return BFXD[key]||(BFXD[key]={})}
  function windows(id,b,key){
    var n=nB(b),add=[],vent=(id==='galinheiro'||id==='chiqueiro');
    for(var i=0;i<n;i++){
      var g=bx(b,i);if(g.x0>=g.x1||!isGlass(g.c))continue;
      var dx=g.x1-g.x0,dz=g.z1-g.z0,h=g.y1-g.y0,ax=dx<dz?'x':'z',w=ax==='x'?dz:dx,dep=ax==='x'?dx:dz;
      if(h<170||g.y0<300||dep>70||w<120||w>440)continue;
      var u0=ax==='x'?g.z0:g.x0,u1=ax==='x'?g.z1:g.x1,ac=ax==='x'?(g.x0+g.x1)/2:(g.z0+g.z1)/2,s=ac>=0?1:-1;
      /* moldura e cruz antigas (creme, encostadas no vidro) */
      var W=null,fc=0xf3eddc,rm=[i];
      for(var j=0;j<n;j++){if(j===i)continue;var f=bx(b,j);if(f.x0>=f.x1||!isCream(f.c))continue;
        var fu0=ax==='x'?f.z0:f.x0,fu1=ax==='x'?f.z1:f.x1;
        if(f.y0>g.y1+60||f.y1<g.y0-60||fu0>u1+60||fu1<u0-60)continue;
        var fa0=ax==='x'?f.x0:f.z0,fa1=ax==='x'?f.x1:f.z1;if(fa1<ac-90||fa0>ac+90)continue;
        if(fa1-fa0>130||fu1-fu0>w+260||f.y1-f.y0>h+260)continue;
        rm.push(j);if(fu0<=u0&&fu1>=u1&&f.y0<=g.y0&&f.y1>=g.y1){W=s>0?fa0:fa1;fc=f.c}}
      var Wg=s>0?(ax==='x'?g.x0:g.z0):(ax==='x'?g.x1:g.z1),Wb=W===null?Wg:W;W=Wg;
      rm.forEach(function(k){kill(b,k)});
      if(id==='moinho')continue; /* moinho fica sem janelas */
      /* já tem floreira/enfeite embaixo? */
      var hasBox=false;for(var j=0;j<n;j++){var e=bx(b,j);if(e.x0>=e.x1)continue;var eu0=ax==='x'?e.z0:e.x0,eu1=ax==='x'?e.z1:e.x1,ea0=ax==='x'?e.x0:e.z0,ea1=ax==='x'?e.x1:e.z1;
        if(eu1<u0-20||eu0>u1+20)continue;if(e.y1>g.y0+5||e.y1<g.y0-260)continue;if((s>0&&ea1>W+30)||(s<0&&ea0<W-30)){if(eu1-eu0<(u1-u0)*3)hasBox=true}}
      var y0=g.y0,y1=g.y1,t=34,fr=vent?0x7a5230:fc,frD=dk(fr,.8);
      if(vent){
        /* respiro de madeira com ripas inclinadas (sem vidro) */
        P(add,ax,W,W+s*14,u0,u1,y0,y1,0x4a3424);
        P(add,ax,Wb,W+s*40,u0-t,u1+t,y1,y1+t,fr);P(add,ax,Wb,W+s*40,u0-t,u1+t,y0-t,y0,fr);
        P(add,ax,Wb,W+s*40,u0-t,u0,y0,y1,fr);P(add,ax,Wb,W+s*40,u1,u1+t,y0,y1,fr);P(add,ax,Wb,W,u0,u1,y0,y1,0x4a3424);
        var nl=Math.max(3,Math.round(h/60));for(var k=0;k<nl;k++){var yy=y0+(k+.5)*h/nl;P(add,ax,W,W+s*30,u0,u1,yy-14,yy+10,k%2?0x9c6a3e:0x8d5f37)}
        continue;
      }
      /* vidro com reflexo */
      var gc=g.c,uc=(u0+u1)/2,ym=(y0+y1)/2;
      if(key){var X=fx(key);(X.wl||(X.wl=[])).push(ax==='x'?[(W+s*24)/1000,ym/1000,uc/1000,.006,(y1-y0-8)/1000,(u1-u0-8)/1000]:[uc/1000,ym/1000,(W+s*24)/1000,(u1-u0-8)/1000,(y1-y0-8)/1000,.006])}
      P(add,ax,W,W+s*16,u0,u1,y0,y1,dk(gc,.86));
      P(add,ax,W,W+s*20,u0+22,uc-12,ym+12,y1-22,dk(gc,1.08));
      P(add,ax,W,W+s*22,u0+30,u0+30+(uc-u0)*.28,y1-70,y1-34,0xd9eefa);
      P(add,ax,W,W+s*22,u0+30,u0+46,y1-112,y1-70,0xd9eefa);
      P(add,ax,W,W+s*20,uc+12,u1-22,y0+22,ym-12,dk(gc,.95));
      /* cruz fina */
      P(add,ax,W,W+s*30,uc-11,uc+11,y0,y1,fr);P(add,ax,W,W+s*30,u0,u1,ym-11,ym+11,fr);
      /* moldura com profundidade */
      P(add,ax,Wb,W+s*44,u0-t,u1+t,y1,y1+t,fr);P(add,ax,Wb,W+s*44,u0-t,u0,y0,y1,fr);P(add,ax,Wb,W+s*44,u1,u1+t,y0,y1,fr);
      P(add,ax,Wb,W+s*44,u0-t,u1+t,y0-t,y0,fr);
      /* verga e peitoril */
      P(add,ax,Wb,W+s*58,u0-t-24,u1+t+24,y1+t,y1+t+30,frD);
      P(add,ax,Wb,W+s*74,u0-t-34,u1+t+34,y0-t-28,y0-t,frD);
      /* floreira nas janelas térreas das casas e lojas */
      if(HOUSEY[id]&&y0<1000&&!hasBox){
        var fb=y0-t-28,fw0=u0-10,fw1=u1+10;
        P(add,ax,W+s*14,W+s*92,fw0,fw1,fb-95,fb,0x8a5a33,1,0x7a4e2c,90);
        P(add,ax,W+s*22,W+s*84,fw0+10,fw1-10,fb,fb+26,0x5f9a3a);
        var nf=Math.max(3,Math.round((fw1-fw0)/70));
        for(var q=0;q<nf;q++){var cu=fw0+30+q*(fw1-fw0-60)/(nf-1),fc2=FLW[(q+i)%FLW.length];
          P(add,ax,W+s*40,W+s*70,cu-18,cu+18,fb+20,fb+56,fc2);P(add,ax,W+s*48,W+s*62,cu-7,cu+7,fb+56,fb+64,0xf6e27a)}
      }
    }
    return add;
  }

  /* ---------- chaminés: borda + boca escura ---------- */
  function chimneys(key,b){
    var X=BFXD[key];if(!X||!X.ch)return [];
    var add=[],n=nB(b);
    X.ch.forEach(function(c){
      var cx=c[0]*1000,cy=c[1]*1000,cz=c[2]*1000,best=-1,bt=1e9;
      for(var i=0;i<n;i++){var q=bx(b,i);if(q.x0>=q.x1)continue;if((X.sm||[]).indexOf(i)>-1)continue;
        if(cx<q.x0-5||cx>q.x1+5||cz<q.z0-5||cz>q.z1+5)continue;var d=Math.abs(q.y1-cy);if(d<80&&d<bt){bt=d;best=i}}
      if(best<0)return;var q=bx(b,best),top=q.y1,w=q.x1-q.x0,d=q.z1-q.z0,m=Math.min(w,d)*.2,rc=dk(q.c,.78);
      add.push(q.x0-22,q.x1+22,top,top+40,q.z0-22,q.z1+22,rc,0,0,0);
      add.push(q.x0-22+m,q.x1+22-m,top+40,top+44,q.z0-22+m,q.z1+22-m,0x231912,0,0,0);
      add.push(q.x0-22+m*1.6,q.x1+22-m*1.6,top+44,top+46,q.z0-22+m*1.6,q.z1+22-m*1.6,0x3b2a1e,0,0,0);
      c[1]=(top+46)/1000;
    });
    return add;
  }

  /* ---------- chiqueiro: porta de tábuas no lugar do bloco preto ---------- */
  function pigDoor(b){
    var n=nB(b),add=[];
    for(var i=0;i<n;i++){var q=bx(b,i);if(q.x0>=q.x1||lum(q.c)>150)continue;
      var dx=q.x1-q.x0,dz=q.z1-q.z0,h=q.y1-q.y0;if(h<400||Math.max(dx,dz)<400)continue;
      var ax=dx<dz?'x':'z',u0=ax==='x'?q.z0:q.x0,u1=ax==='x'?q.z1:q.x1,W=ax==='x'?q.x0:q.z0,s=1;var Wb=W;
      kill(b,i);
      var y0=q.y0,y1=q.y1,um=(u0+u1)/2,wd=0x8a5a33,wd2=0x7a4e2c,tr=0xe9dcc0;
      P(add,ax,W,W+s*22,u0,u1,y0,y1,0x5a3a22);
      P(add,ax,Wb,W+s*44,u0+14,um-6,y0,y1-14,wd,1,wd2,80);P(add,ax,Wb,W+s*44,um+6,u1-14,y0,y1-14,wd,1,wd2,80);
      /* travessas e diagonal (Z) */
      [[u0+14,um-6],[um+6,u1-14]].forEach(function(r,k){
        P(add,ax,W,W+s*58,r[0],r[1],y1-90,y1-50,tr);P(add,ax,W,W+s*58,r[0],r[1],y0+40,y0+80,tr);
        var st=7,du=(r[1]-r[0]-40)/st,dy=(y1-90-(y0+80))/st;for(var j=0;j<st;j++){var uu=k?r[1]-20-(j+1)*du:r[0]+20+j*du;P(add,ax,W,W+s*56,uu,uu+du,y0+80+j*dy,y0+80+(j+1)*dy,tr)}
      });
      /* batente e puxadores */
      P(add,ax,W,W+s*50,u0-30,u1+30,y1-14,y1+26,tr);P(add,ax,W,W+s*50,u0-30,u0+14,y0,y1,tr);P(add,ax,W,W+s*50,u1-14,u1+30,y0,y1,tr);
      P(add,ax,W,W+s*70,um-40,um-14,(y0+y1)/2-30,(y0+y1)/2+10,0x3a2a1a);P(add,ax,W,W+s*70,um+14,um+40,(y0+y1)/2-30,(y0+y1)/2+10,0x3a2a1a);
      /* palha saindo por baixo */
      P(add,ax,W+s*40,W+s*90,u0+40,u1-60,0,y0+18,0xe3bf5f,2,0xcfa94a,30);
    }
    return add;
  }

  /* ---------- chiqueiro: chão de lodo com poças ---------- */
  function pigMud(b){
    var n=nB(b),add=[],obs=[];
    for(var i=0;i<n;i++){var q=bx(b,i);if(q.x0<q.x1&&q.y1<=140&&q.y0<=5&&(q.x1-q.x0)<900&&(q.z1-q.z0)<900)obs.push(q)}
    for(var i=0;i<n;i++){var q=bx(b,i);if(q.x0>=q.x1||q.y0>5||q.y1>60||q.x1-q.x0<1500)continue;
      var k=i*10;b[k+6]=0x6e4c2c;b[k+7]=0;b[k+8]=0;b[k+9]=0;
      var top=q.y1,W=q.x1-q.x0,D=q.z1-q.z0;
      function free(cx,cz,rx,rz){return !obs.some(function(o){return o.x0<cx+rx+30&&o.x1>cx-rx-30&&o.z0<cz+rz+30&&o.z1>cz-rz-30})}
      /* manchas de lodo mais claro/escuro (formas irregulares com 2 caixas cruzadas) */
      for(var j=0;j<16;j++){var cx=q.x0+W*(.06+.88*vxh(j,1.7,i)),cz=q.z0+D*(.08+.84*vxh(j,4.1,i)),rx=60+90*vxh(j,2.2,i),rz=40+70*vxh(j,7.3,i),col=j%3===0?0x7d5834:(j%3===1?0x5c3d22:0x654527);
        if(!free(cx,cz,rx,rz))continue;add.push(cx-rx,cx+rx,top,top+3,cz-rz*.55,cz+rz*.55,col,0,0,0);add.push(cx-rx*.6,cx+rx*.6,top,top+3,cz-rz,cz+rz,col,0,0,0)}
      /* poças: escuras, com reflexo */
      [[.2,.3,1],[.62,.7,1.25],[.84,.28,.85],[.4,.8,.95],[.1,.72,.75]].forEach(function(pp,j){
        var cx=q.x0+W*pp[0],cz=q.z0+D*pp[1],rx=170*pp[2],rz=105*pp[2];if(!free(cx,cz,rx,rz))return;
        if(pigMud.key){var X=fx(pigMud.key);(X.mb||(X.mb=[])).push([cx/1000,cz/1000,rx*.9/1000,(top+6)/1000])}
        add.push(cx-rx,cx+rx,top,top+6,cz-rz*.6,cz+rz*.6,0x3e2a19,0,0,0);
        add.push(cx-rx*.65,cx+rx*.65,top,top+6,cz-rz,cz+rz,0x3e2a19,0,0,0);
        add.push(cx-rx*.55,cx+rx*.35,top+6,top+8,cz-rz*.4,cz+rz*.15,0x52392a,0,0,0);
        add.push(cx-rx*.45,cx-rx*.1,top+8,top+9,cz-rz*.35,cz-rz*.12,0xa8998a,0,0,0);
        add.push(cx+rx*.05,cx+rx*.2,top+8,top+9,cz-rz*.3,cz-rz*.18,0xa8998a,0,0,0);
      });
      /* palhas soltas e respingos */
      [[.3,.5],[.7,.45],[.55,.2],[.15,.55],[.9,.65]].forEach(function(pp,j){var cx=q.x0+W*pp[0],cz=q.z0+D*pp[1];
        var hit=obs.some(function(o){return o.x0<cx+60&&o.x1>cx-60&&o.z0<cz+60&&o.z1>cz-60});if(hit)return;
        add.push(cx-40,cx+40,top,top+8,cz-8,cz+8,0xd9b452,0,0,0);add.push(cx-8,cx+8,top,top+8,cz-30,cz+30,0xc9a446,0,0,0);
        add.push(cx+70,cx+100,top,top+10,cz+40,cz+70,0x553a22,0,0,0)});
    }
    return add;
  }

  /* ---------- empenas: os degraus do triângulo usam a cor e as tábuas da parede de baixo ---------- */
  function gables(b){
    var n=nB(b),walls=[];
    for(var i=0;i<n;i++){var w=bx(b,i);if(w.x0>=w.x1)continue;if(w.y0<=220&&w.y1-w.y0>=500&&w.x1-w.x0>1000&&w.z1-w.z0>600)walls.push(i)}
    walls.forEach(function(wi){var W=bx(b,wi),k=wi*10,c1=b[k+6],pt=b[k+7],c2=b[k+8],per=b[k+9],r0=hx(c1);
      for(var i=0;i<n;i++){if(i===wi)continue;var g=bx(b,i);if(g.x0>=g.x1||g.y0<W.y1-40||g.y0>W.y1+1500)continue;
        var thinX=g.x1-g.x0<=70,thinZ=g.z1-g.z0<=70;if(!thinX&&!thinZ)continue;
        var onX=thinX&&(Math.abs(g.x0-W.x1)<=60||Math.abs(g.x1-W.x0)<=60)&&g.z0>=W.z0-60&&g.z1<=W.z1+60;
        var onZ=thinZ&&(Math.abs(g.z0-W.z1)<=60||Math.abs(g.z1-W.z0)<=60)&&g.x0>=W.x0-60&&g.x1<=W.x1+60;
        if(!onX&&!onZ)continue;var rg=hx(g.c);if(Math.abs(rg[0]-r0[0])>45||Math.abs(rg[1]-r0[1])>45||Math.abs(rg[2]-r0[2])>45)continue;
        var q=i*10;b[q+6]=c1;b[q+7]=pt;b[q+8]=c2;b[q+9]=per;
      }});
  }

  /* ---------- celeiro mais raso: a parede da frente recua e o quintal cresce (a cerca e o que está no quintal não mudam) ---------- */
  function shrinkBarn(D,key){
    var b=D.b,n=nB(b),wall=null;
    for(var i=0;i<n;i++){var w=bx(b,i);if(w.x0<w.x1&&w.y0<=220&&w.y1-w.y0>=500&&w.x1-w.x0>1000&&w.z1-w.z0>600){wall=w;break}}
    if(!wall)return;
    var z0=wall.z0,zF=wall.z1,nzF=zF-330,k=(nzF-z0)/(zF-z0);
    function mp(z){return Math.round(z0+(z-z0)*k)}
    for(var i=0;i<n;i++){var q=bx(b,i);if(q.x0>=q.x1)continue;
      var cx=(q.x0+q.x1)/2,cz=(q.z0+q.z1)/2,thin=(q.x1-q.x0<=60||q.z1-q.z0<=60);
      var fence=q.y1<=270&&thin&&(Math.abs(cx)>=1100||Math.abs(cz)>=1050);
      if(fence||q.z0<z0-200&&q.z1<z0)continue;
      var high=q.y0>=wall.y1-120,tall=q.y1>=900&&q.z0>=zF-40;
      if(tall){b[i*10+4]+=nzF-zF;b[i*10+5]+=nzF-zF;continue}
      if(!high&&q.z1>zF+160)continue;
      b[i*10+4]=mp(q.z0);b[i*10+5]=mp(q.z1);
    }
    D.__yard0=nzF;
    var X=BFXD[key];if(X&&X.vn&&X.vn.p)X.vn.p[2]=mp(X.vn.p[2]*1000)/1000;
  }

  /* ---------- currais (chiqueiro e celeiro): enfeites encostados na cerca e animais em fileiras no espaço livre ---------- */
  function corral(D){
    var b=D.b,sl=D.sl;if(!sl||!sl.length)return [];
    var n=nB(b),N=sl.length/2,xs=[],zs=[];for(var i=0;i<sl.length;i+=2){xs.push(sl[i]);zs.push(sl[i+1])}
    var rowsZ=zs.filter(function(v,i,a){return a.indexOf(v)===i}).sort(function(a,c){return a-c}),R=rowsZ.length;
    var zF=-1e9;for(var i=0;i<n;i++){var q=bx(b,i);if(q.x0>=q.x1)continue;if(q.x1-q.x0<=70&&q.z1-q.z0<=70&&q.y1>=200&&q.y0<=10&&q.z0>Math.max.apply(null,zs))zF=Math.max(zF,q.z0)}
    if(zF<-5e8)return [];
    var xL=Math.min.apply(null,xs)-200,xR=Math.max.apply(null,xs)+200,zH=Math.min.apply(null,zs)-170,zT=zF-15;
    function inYard(q){var cx=(q.x0+q.x1)/2,cz=(q.z0+q.z1)/2;return cx>xL-150&&cx<xR+150&&cz>zH&&cz<zF}
    var movable=[],fixed=[],used={};
    for(var i=0;i<n;i++){var q=bx(b,i);if(q.x0>=q.x1||q.y0>10||q.y1<50||!inYard(q))continue;if(q.x1-q.x0<=70&&q.z1-q.z0<=70)continue;
      if(q.y1<=460&&q.x1-q.x0<=800&&q.z1-q.z0<=500){var grp=[i];used[i]=1;
        for(var j=0;j<n;j++){if(used[j])continue;var e=bx(b,j);if(e.x0>=e.x1||e.y0<=10||e.y1>700)continue;var ex=(e.x0+e.x1)/2,ez=(e.z0+e.z1)/2;if(ex>=q.x0-20&&ex<=q.x1+20&&ez>=q.z0-20&&ez<=q.z1+20){grp.push(j);used[j]=1}}
        movable.push({g:grp,x0:q.x0,x1:q.x1,z0:q.z0,z1:q.z1})}
      else fixed.push(q)}
    /* celeiro (quintal raso): enfeites ficam; animais vão para os pontos livres, espalhados */
    if(D.__spread){if(D.__yard0!=null){zH=D.__yard0+40;xL=-930;xR=930}var ob=movable.map(function(m){return [m.x0,m.x1,m.z0,m.z1]}).concat(fixed.map(function(f){return [f.x0,f.x1,f.z0,f.z1]}));
      for(var cl=240;cl>=90;cl-=25){var cand=[];for(var zz=zH+60;zz<=zF-90;zz+=60)for(var xx=xL;xx<=xR;xx+=75){if(!ob.some(function(q){return q[0]<xx+cl&&q[1]>xx-cl&&q[2]<zz+cl*.8&&q[3]>zz-cl*.8}))cand.push([xx,zz])}
        if(cand.length<N)continue;var pick=[cand[Math.floor(cand.length/2)]];
        while(pick.length<N){var best=null,bd=-1;cand.forEach(function(c){if(pick.indexOf(c)>-1)return;var m=1e12;pick.forEach(function(p2){var d=(p2[0]-c[0])*(p2[0]-c[0])+(p2[1]-c[1])*(p2[1]-c[1])*2;if(d<m)m=d});if(m>bd){bd=m;best=c}});pick.push(best)}
        var o2=[];pick.sort(function(a,c){return a[1]-c[1]||a[0]-c[0]}).forEach(function(p2){o2.push(p2[0],p2[1])});D.sl=o2;return []}
      return []}
    if(!movable.length)return [];
    /* faixa na frente, perto da cerca */
    movable.sort(function(a,c){return (c.x1-c.x0)-(a.x1-a.x0)});
    var cur=xL+30,placed=[],bandZ=zT;
    movable.forEach(function(m){var w=m.x1-m.x0,d=m.z1-m.z0,tries=0;
      while(tries++<40){var nx0=cur,nx1=cur+w,nz0=zT-d,nz1=zT;
        var hit=fixed.some(function(f){return f.x0<nx1+20&&f.x1>nx0-20&&f.z0<nz1+20&&f.z1>nz0-20})||placed.some(function(p){return p[0]<nx1+30&&p[1]>nx0-30});
        if(!hit&&nx1<=xR+150)break;cur+=60}
      if(tries>=40||cur+w>xR+150)return;
      var dx=cur-m.x0,dz=(zT-d)-m.z0;m.g.forEach(function(j){var k=j*10;b[k]+=dx;b[k+1]+=dx;b[k+4]+=dz;b[k+5]+=dz});
      placed.push([cur,cur+w]);bandZ=Math.min(bandZ,zT-d);cur+=w+50;});
    /* fileiras de animais */
    var za=Math.max(zH,Math.min.apply(null,zs)-70),zb=bandZ-160,per=Math.ceil(N/R),out=[];
    if(zb-za<120)return [];
    for(var r=0;r<R;r++){var zz=R===1?(za+zb)/2:za+(zb-za)*r/(R-1);
      var iv=[[xL+60,xR-60]];
      fixed.forEach(function(f){if(f.z0>zz+150||f.z1<zz-150)return;var a=f.x0-170,c=f.x1+170,nv=[];iv.forEach(function(t){if(c<=t[0]||a>=t[1])nv.push(t);else{if(a>t[0])nv.push([t[0],a]);if(c<t[1])nv.push([c,t[1]])}});iv=nv});
      var L=iv.reduce(function(s2,t){return s2+t[1]-t[0]},0),k=Math.min(per,N-out.length/2);if(L<=0)continue;
      for(var q2=0;q2<k;q2++){var pos=L*(q2+.5)/k,acc=0;for(var t=0;t<iv.length;t++){var len=iv[t][1]-iv[t][0];if(pos<=acc+len){out.push(Math.round(iv[t][0]+pos-acc),Math.round(zz));break}acc+=len}}}
    if(out.length===sl.length)D.sl=out;
    return [];
  }

  /* ---------- celeiro: alçapão de feno com telhadinho, viga e corda ---------- */
  function hayDoor(b){
    var n=nB(b),add=[];
    for(var i=0;i<n;i++){var q=bx(b,i);if(q.x0>=q.x1||q.y0<1200)continue;
      var r=hx(q.c);if(!(r[0]>100&&r[0]<140&&r[1]<60&&r[2]<50))continue; /* vermelho-escuro do alçapão antigo */
      var ax='z',u0=q.x0,u1=q.x1,y0=q.y0,y1=q.y1;
      /* moldura creme atrás e roldana antiga */
      var W=q.z0;
      for(var j=0;j<n;j++){var f=bx(b,j);if(f.x0>=f.x1||j===i)continue;if(f.z0>q.z1+60||f.z1<q.z0-60||f.y1<y0-60||f.y0>y1+60||f.x1<u0-80||f.x0>u1+80)continue;
        var small=(f.x1-f.x0)<300&&(f.z1-f.z0)<300;if(isCream(f.c)&&small){W=Math.min(W,f.z0);kill(b,j)}else if(small&&lum(f.c)<330&&f.y0>=y1-120)kill(b,j)}
      kill(b,i);
      var um=(u0+u1)/2,wd=0x9a3b2c,wd2=0x86321f,tr=0xf0e6cf,s=1;
      P(add,ax,W,W+s*30,u0,u1,y0,y1,0x5a3a22);
      P(add,ax,W,W+s*48,u0+12,um-5,y0+12,y1-12,wd,1,wd2,70);P(add,ax,W,W+s*48,um+5,u1-12,y0+12,y1-12,wd,1,wd2,70);
      [[u0+12,um-5],[um+5,u1-12]].forEach(function(rr,k){var st=6,du=(rr[1]-rr[0]-30)/st,dy=(y1-y0-70)/st;
        for(var j=0;j<st;j++){var uu=k?rr[1]-15-(j+1)*du:rr[0]+15+j*du;P(add,ax,W,W+s*60,uu,uu+du,y0+35+j*dy,y0+35+(j+1)*dy,tr)}});
      P(add,ax,W,W+s*62,u0-34,u1+34,y1,y1+34,tr);P(add,ax,W,W+s*62,u0-34,u0,y0-20,y1,tr);P(add,ax,W,W+s*62,u1,u1+34,y0-20,y1,tr);
      P(add,ax,W,W+s*80,u0-50,u1+50,y0-46,y0-10,dk(tr,.82));
      /* feno no peitoril */
      P(add,ax,W+s*40,W+s*96,u0+10,u1-30,y0-10,y0+28,0xe8c35c,1,0xd1aa45,40);
      /* água-furtada: corpo de tábuas vermelhas entrando no telhado e telhado de duas águas */
      var dz0=W-420,hw=(u1-u0)/2+90,rc=0x2d4875;
      P(add,ax,dz0,W,um-hw,um+hw,y0-60,y1+40,0xa83a2c,1,0x93301f,70);
      for(var k=0;k<5;k++){var ww=hw+60-k*(hw+40)/5;P(add,ax,dz0-30,W+s*70,um-ww,um+ww,y1+40+k*44,y1+84+k*44,dk(rc,1+k*.07))}
      P(add,ax,dz0-30,W+s*76,um-26,um+26,y1+40+5*44,y1+40+5*44+30,0x223a60);
      /* viga com roldana, corda e gancho */
      P(add,ax,W,W+s*240,um-24,um+24,y1+60,y1+100,0x6a4a2a);
      P(add,ax,W+s*200,W+s*214,um-7,um+7,y0+60,y1+60,0xc8b28a);
      P(add,ax,W+s*190,W+s*224,um-20,um+20,y1+20,y1+60,0x555a60);
      P(add,ax,W+s*196,W+s*218,um-16,um+16,y0+30,y0+62,0x555a60);
    }
    return add;
  }

  /* ---------- galinheiro novo: casinha sobre estacas, rampa, ninhos, tela ---------- */
  function coop(lv,orig){
    var o=[],hayDone=0;
    /* mantém cerca, feno e cocho do modelo antigo */
    for(var i=0;i<orig.length;i+=10){var x0=orig[i],x1=orig[i+1],z0=orig[i+4],z1=orig[i+5],cx=(x0+x1)/2,cz=(z0+z1)/2,c=orig[i+6],pt=orig[i+7];
      var fence=(Math.abs(cx)>=960||Math.abs(cz)>=830)&&!isCream(c)&&!isGlass(c),hay=pt===2&&lum(c)>450&&cz>350,trough=cz>560&&orig[i+3]<=140;
      if(hay){if(orig[i+2]<=5&&!hayDone){hayDone=1;var hw=orig[i+1]-orig[i],hd=orig[i+5]-orig[i+4];o.push(-940,-940+hw,0,orig[i+3],790-hd,790,c,pt,orig[i+8],orig[i+9])}continue}
      if(fence||trough)for(var k=0;k<10;k++)o.push(orig[i+k])}
    var S=[{x0:-470,x1:530,z0:-560,z1:180,fy:280,wh:440,rx:-60},{x0:-600,x1:680,z0:-600,z1:200,fy:300,wh:470,rx:-60},{x0:-760,x1:700,z0:-640,z1:220,fy:320,wh:520,rx:320}][lv-1];
    var wd=0xd8a96b,wd2=0xc49558,post=0x7a5230,roof=0xb2412b,roof2=0x9c3624,trim=0xf0e6cf;
    function B(x0,x1,y0,y1,z0,z1,c,pt,c2,per){o.push(x0,x1,y0,y1,z0,z1,c,pt||0,c2||0,per||0)}
    var fy=S.fy,ty=fy+S.wh;
    /* estacas */
    [[S.x0+30,S.z0+30],[S.x1-80,S.z0+30],[S.x0+30,S.z1-80],[S.x1-80,S.z1-80]].forEach(function(p){B(p[0],p[0]+50,0,fy,p[1],p[1]+50,post)});
    if(lv>1){B((S.x0+S.x1)/2-25,(S.x0+S.x1)/2+25,0,fy,S.z1-80,S.z1-30,post)}
    /* piso */
    B(S.x0-20,S.x1+20,fy-40,fy,S.z0-20,S.z1+20,0x8a5a33,1,0x7a4e2c,100);
    /* paredes de tábuas na vertical + cantos */
    B(S.x0,S.x1,fy,ty,S.z0,S.z1,wd,1,wd2,110);
    [[S.x0-12,S.z0-12],[S.x1-38,S.z0-12],[S.x0-12,S.z1-38],[S.x1-38,S.z1-38]].forEach(function(p){B(p[0],p[0]+50,fy,ty+10,p[1],p[1]+50,post)});
    B(S.x0-12,S.x1+12,ty-30,ty,S.z1,S.z1+20,post);
    /* telhado de duas águas em degraus (cumeeira ao longo de x) */
    var zc=(S.z0+S.z1)/2,hz=(S.z1-S.z0)/2+110,st=6,sh=Math.round((260+lv*30)/st);
    for(var k=0;k<st;k++){var zz=hz*(1-k/st);B(S.x0-70,S.x1+70,ty+k*sh,ty+(k+1)*sh,zc-zz,zc+zz,k%2?roof:roof2)}
    for(var k=0;k<st-1;k++){var zz=(hz-110)*(1-(k+1)/st);B(S.x0,S.x0+30,ty+k*sh,ty+(k+1)*sh,zc-zz,zc+zz,wd);B(S.x1-30,S.x1,ty+k*sh,ty+(k+1)*sh,zc-zz,zc+zz,wd)}
    B(S.x0-80,S.x1+80,ty+st*sh,ty+st*sh+40,zc-40,zc+40,0x7e2a1c);
    /* portinhola com rampa (abertura em marrom, porta de guilhotina levantada) */
    var dx=S.rx,dw=lv===3?110:95;
    B(dx-dw,dx+dw,fy,fy+190,S.z1,S.z1+12,0x4a3220);
    B(dx-dw-25,dx+dw+25,fy+190,fy+225,S.z1,S.z1+40,trim);B(dx-dw-25,dx-dw,fy,fy+190,S.z1,S.z1+40,trim);B(dx+dw,dx+dw+25,fy,fy+190,S.z1,S.z1+40,trim);
    B(dx-dw+5,dx+dw-5,fy+225,fy+330,S.z1+30,S.z1+52,0x9a6a3e,1,0x8a5c34,60);
    B(dx-dw+10,dx+dw-10,fy,fy+18,S.z1+4,S.z1+30,0xe3bf5f);
    var rl=(lv===3?300:300),rs=8;
    for(var k=0;k<rs;k++){var z0=S.z1+k*rl/rs,y=fy-(k+1)*fy/rs;B(dx-90,dx+90,Math.max(0,y),y+38,z0,z0+rl/rs+6,0x9a6a3e);if(k%2===0)B(dx-90,dx+90,y+38,y+58,z0+10,z0+28,0x6a4a2a)}
    /* tela de arame na frente (janela de ventilação) */
    var mx0=lv===3?S.x0+90:S.x0+70,mx1=mx0+(lv===1?220:280);
    B(mx0,mx1,fy+170,fy+370,S.z1,S.z1+10,0x3b2a1e,4,0x9aa0a6,22);
    B(mx0-26,mx1+26,fy+370,fy+396,S.z1,S.z1+34,trim);B(mx0-26,mx1+26,fy+144,fy+170,S.z1,S.z1+34,trim);B(mx0-26,mx0,fy+170,fy+370,S.z1,S.z1+34,trim);B(mx1,mx1+26,fy+170,fy+370,S.z1,S.z1+34,trim);
    if(lv>1){var m2=S.x1-90-280;if(lv===3)m2=-260;B(m2,m2+280,fy+170,fy+370,S.z1,S.z1+10,0x3b2a1e,4,0x9aa0a6,22);B(m2-26,m2+306,fy+370,fy+396,S.z1,S.z1+34,trim);B(m2-26,m2+306,fy+144,fy+170,S.z1,S.z1+34,trim);B(m2-26,m2,fy+170,fy+370,S.z1,S.z1+34,trim);B(m2+280,m2+306,fy+170,fy+370,S.z1,S.z1+34,trim)}
    /* ninhos na lateral (x+) com tampa inclinada, palha e ovo */
    var nz=[[-420,-60]];if(lv>1)nz=[[-470,-170],[-140,160]];if(lv===3)nz=[[-520,-250],[-220,50],[80,200]];
    nz.forEach(function(r){var z0=Math.max(S.z0+40,r[0]),z1=Math.min(S.z1-40,r[1]);if(z1-z0<100)return;
      B(S.x1,S.x1+230,fy+40,fy+260,z0,z1,0xc49558,2,0xb3854a,70);
      B(S.x1+10,S.x1+200,fy+260,fy+290,z0+10,z1-10,0xe3bf5f);
      B(S.x1-10,S.x1+150,fy+290,fy+330,z0-15,z1+15,roof2);B(S.x1+140,S.x1+260,fy+262,fy+300,z0-15,z1+15,roof);
      B(S.x1+230,S.x1+245,fy+80,fy+130,(z0+z1)/2-15,(z0+z1)/2+15,0x3a2a1a)});
    /* placa com ovo (nível 2+) */
    if(lv>1){var sx=lv===3?dx:S.x0+330;if(lv===2)sx=dx+dw+90;
      B(sx-90,sx+90,ty-170,ty-50,S.z1,S.z1+26,0x8a5a33);B(sx-80,sx+80,ty-160,ty-60,S.z1+20,S.z1+32,trim);
      B(sx-24,sx+24,ty-150,ty-72,S.z1+28,S.z1+42,0xf6eedb);B(sx-16,sx+16,ty-140,ty-82,S.z1+38,S.z1+46,0xfffaf0)}
    /* nível 3: sótão com alçapão, saco de ração e cata-vento de galo */
    var vi=-1,vp=null;
    if(lv===3){
      B(S.x0+40,S.x0+190,0,190,S.z1+60,S.z1+190,0xd9c49b,2,0xc8b085,50);B(S.x0+60,S.x0+170,190,215,S.z1+80,S.z1+170,0xc8b085);
      var ry=ty+st*sh+40,cx=(S.x0+S.x1)/2;
      B(cx-110,cx+110,ry,ry+150,zc-110,zc+110,wd,1,wd2,55);B(cx-150,cx+150,ry+150,ry+190,zc-150,zc+150,roof2);B(cx-100,cx+100,ry+190,ry+230,zc-100,zc+100,roof);
      B(cx-15,cx+15,ry+230,ry+400,zc-15,zc+15,0x333333);
      vi=o.length/10;B(cx-60,cx+60,ry+400,ry+440,zc-20,zc+20,0xf2c94c);vp=[cx/1000,(ry+440)/1000,zc/1000];
    }
    /* posições das galinhas: grade no quintal livre (sem feno, cocho, rampa) e espalhadas */
    var ob=[];for(var i=0;i<o.length;i+=10){if(o[i+2]>5||o[i+3]>300)continue;var cx=(o[i]+o[i+1])/2,cz=(o[i+4]+o[i+5])/2;if(Math.abs(cx)>=960||Math.abs(cz)>=830)continue;ob.push([o[i],o[i+1],o[i+4],o[i+5]])}
    ob.push([dx-110,dx+110,S.z1-20,S.z1+rl+40]);
    var cand=[];for(var zz=S.z1+120;zz<=800;zz+=85)for(var xx=-870;xx<=870;xx+=105){var ok=!ob.some(function(q){return q[0]<xx+130&&q[1]>xx-130&&q[2]<zz+170&&q[3]>zz-110});if(ok)cand.push([xx,zz])}
    var need=[5,10,15][lv-1],pick=[];
    if(cand.length){pick.push(cand.reduce(function(a,c){return Math.abs(c[0])+Math.abs(c[1]-600)<Math.abs(a[0])+Math.abs(a[1]-600)?c:a}));
      while(pick.length<need&&pick.length<cand.length){var best=null,bd=-1;cand.forEach(function(c){if(pick.indexOf(c)>-1)return;var m=1e9;pick.forEach(function(p){var d=(p[0]-c[0])*(p[0]-c[0])+(p[1]-c[1])*(p[1]-c[1]);if(d<m)m=d});if(m>bd){bd=m;best=c}});pick.push(best)}}
    var sl=[];pick.sort(function(a,b){return a[1]-b[1]||a[0]-b[0]}).forEach(function(p){sl.push(p[0],p[1])});
    return {b:o,vi:vi,vp:vp,sl:sl.length===need*2?sl:null};
  }

  function apply(){
    if(typeof BMD==='undefined')return;
    if(BMD.galinheiro)BMD.galinheiro.forEach(function(D,l){var r=coop(l+1,D.b);D.b=r.b;if(r.sl)D.sl=r.sl;
      var key='galinheiro'+(l+1);if(BFXD[key]){if(r.vi>=0)BFXD[key].vn={i:r.vi,p:r.vp};else delete BFXD[key].vn}});
    Object.keys(BMD).forEach(function(id){BMD[id].forEach(function(D,l){
      try{
      var b=D.b,key=id+(l+1),add=[];
      if(id==='celeiro'){D.__spread=1;shrinkBarn(D,key)}
      if(id!=='galinheiro')add=add.concat(windows(id,b,key));
      add=add.concat(chimneys(key,b));
      gables(b);
      if(id==='chiqueiro'||id==='celeiro')corral(D);
      if(id==='chiqueiro'){add=add.concat(pigDoor(b));pigMud.key=key;add=add.concat(pigMud(b))}
      if(id==='celeiro')add=add.concat(hayDoor(b));
      if(id==='moinho'){for(var i=0;i<nB(b);i++){var q=bx(b,i);if(q.x0<q.x1&&q.y0<=150&&q.y1>=400&&q.y1<=900&&q.z1-q.z0<=80&&lum(q.c)<400&&q.z0>200){fx(key).fd=[q.x0/1000,q.x1/1000,q.z1/1000,(q.z1+500)/1000,.06];break}}}
      if(id==='padaria'){for(var i=0;i<nB(b);i++){var q=bx(b,i);if(q.x0<q.x1&&lum(q.c)<150&&q.x1-q.x0<=80&&q.y1<=500&&q.x0>1000){var zc=(q.z0+q.z1)/2000,yc=(q.y0+q.y1)/2000;
        fx(key).gw=[[q.x1/1000+.004,yc,zc,.008,(q.y1-q.y0-30)/1000,(q.z1-q.z0-30)/1000]];var XK=fx(key);(XK.wl||(XK.wl=[])).push([q.x1/1000+.006,yc,zc,.006,(q.y1-q.y0-30)/1000,(q.z1-q.z0-30)/1000,'#ff5a1a']);fx(key).em=[[q.x1/1000+.04,q.y1/1000-.02,zc]];break}}}
      if(add.length)D.b=b.concat(add);
      }catch(e){console.error('arte '+id+(l+1),e)}
    })});
  }
  try{apply()}catch(e){console.error('arte construções',e)}
})();
