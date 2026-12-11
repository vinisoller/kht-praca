/* ---------- Peixaria em blocos (voxel), 3 níveis, sem piso próprio ----------
   Bloco = [x0,x1,y0,y1,z0,z1,cor,padrão,cor2,período] (milésimos de casa), igual às demais construções.
   Origem no centro da área (5×4 casas), frente = +z, lado direito = +x. Partes animadas ficam em listas separadas
   (pivô em coordenadas do modelo) e a animação é periódica em 4 s. */
function peixData(lv){
  lv=Math.max(1,Math.min(3,lv|0||1));
  var S=[],P={},PV={},T=S,LAN=[],SMK=[],SPK=[],FX={};
  function rs(i){var v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
  function bx(x0,x1,y0,y1,z0,z1,c,c2,per,pt){
    var t;if(x1<x0){t=x0;x0=x1;x1=t}if(y1<y0){t=y0;y0=y1;y1=t}if(z1<z0){t=z0;z0=z1;z1=t}
    if(c2==null)T.push(Math.round(x0*1000),Math.round(x1*1000),Math.round(y0*1000),Math.round(y1*1000),Math.round(z0*1000),Math.round(z1*1000),c,0,0,0);
    else T.push(Math.round(x0*1000),Math.round(x1*1000),Math.round(y0*1000),Math.round(y1*1000),Math.round(z0*1000),Math.round(z1*1000),c,pt||3,c2,Math.round((per||.125)*2000));
  }
  function part(id,pv){T=P[id]=P[id]||[];PV[id]=pv}
  function main(){T=S}
  /* paleta */
  var WD=[0x7a4c26,0x6d4222],WM=[0x9a6535,0x8a5830],WL=[0xc99a5b,0xbd8e50],WS=[0xd9aa63,0xcf9f58],DK=0x4a3320,BR=0x6b4423;
  var ST=[0x8e949a,0x80868c],ST2=[0x9ca2a8,0x8c9298],RB=[0x2f63c4,0x3a72d8],RB2=0x234a9c,AW=[0x2c5fb8,0xf4f7fb],ROPE=0xd8c28a;
  function cub(x,y,z,s,c){bx(x-s/2,x+s/2,y,y+s,z-s/2,z+s/2,c)}
  /* arte em pixels: rows de cima para baixo; plano 'z' (visto de frente) ou 'y' (deitado: linhas = z) */
  function pix(rows,pal,x0,y0,z0,cell,plane,th,mirror){
    rows.forEach(function(row,ry){for(var cx=0;cx<row.length;cx++){var ch=row[mirror?row.length-1-cx:cx];if(ch==='.'||!pal[ch])continue;
      if(plane==='z')bx(x0+cx*cell,x0+(cx+1)*cell,y0-(ry+1)*cell,y0-ry*cell,z0,z0+th,pal[ch]);
      else bx(x0+cx*cell,x0+(cx+1)*cell,y0,y0+th,z0+ry*cell,z0+(ry+1)*cell,pal[ch])}})}
  var FISHSIGN=["....XXX....X","..XXXXXXX.XX",".XXXXXXXXXXX","XXXEXXXXXXXX",".XXXXXXXXXXX","..XXXXXXX.XX","....XXX....X"];
  function sign(cx,y0,z,w,h,deep){
    var x0=cx-w/2,x1=cx+w/2;
    bx(x0,x1,y0,y0+h,z,z+.1,WS[0],WS[1],.12,1);
    bx(x0-.05,x1+.05,y0-.05,y0+.04,z-.02,z+.13,BR);bx(x0-.05,x1+.05,y0+h-.04,y0+h+.05,z-.02,z+.13,BR);
    bx(x0-.05,x0+.03,y0,y0+h,z-.02,z+.13,BR);bx(x1-.03,x1+.05,y0,y0+h,z-.02,z+.13,BR);
    [[x0+.02,y0+.03],[x1-.02,y0+.03],[x0+.02,y0+h-.03],[x1-.02,y0+h-.03]].forEach(function(q){cub(q[0],q[1]-.035,z+.13,.07,DK)});
    var cell=Math.min((w-.3)/12,(h-.18)/7);
    pix(FISHSIGN,{X:0x16408a,E:0xeaf2ff},cx-6*cell,y0+h/2+3.5*cell,z+.1,cell,'z',.025);
  }
  function lan(x,yT,z){
    bx(x-.07,x+.07,yT-.04,yT,z-.07,z+.07,DK);bx(x-.05,x+.05,yT-.19,yT-.04,z-.075,z+.075,0xffd24a);bx(x-.075,x+.075,yT-.19,yT-.04,z-.05,z+.05,0xffd24a);
    bx(x-.08,x+.08,yT-.23,yT-.19,z-.08,z+.08,DK);LAN.push([x,yT-.11,z]);
  }
  function post(x,z,y0,y1,w,c){bx(x-w/2,x+w/2,y0,y1,z-w/2,z+w/2,c||WD[0],c?null:WD[1],.09,1)}
  function crate(x,z,s,y0,full,k){
    y0=y0||0;bx(x-s/2,x+s/2,y0,y0+s,z-s/2,z+s/2,0xa57741,0x946a38,.1,1);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){bx(x+q[0]*s/2-.03,x+q[0]*s/2+.03,y0,y0+s,z+q[1]*s/2-.03,z+q[1]*s/2+.03,BR)});
    bx(x-s/2-.01,x+s/2+.01,y0+s*.45,y0+s*.5,z-s/2-.01,z+s/2+.01,BR);
    if(full){bx(x-s/2+.04,x+s/2-.04,y0+s-.02,y0+s+.04,z-s/2+.04,z+s/2-.04,0xd4f0fb,0xb4e0f2,.08);
      pix(["..XXXX.X",".XXXXXXX","..XXXX.X"],{X:0xb7c6d6},x-.2,y0+s+.04,z-.07+(k%2?.04:-.04),.05,'y',.04)}
  }
  function barrel(x,z,r,h,open){
    bx(x-r,x+r,0,h,z-r*.66,z+r*.66,WM[0],WM[1],.08,1);bx(x-r*.66,x+r*.66,0,h,z-r,z+r,WM[0],WM[1],.08,1);
    [.14,.5,.82].forEach(function(f){var y=h*f;bx(x-r-.01,x+r+.01,y,y+.05,z-r*.66-.01,z+r*.66+.01,0x3d4f66);bx(x-r*.66-.01,x+r*.66+.01,y,y+.05,z-r-.01,z+r+.01,0x3d4f66)});
    if(open){bx(x-r*.7,x+r*.7,h-.02,h+.03,z-r*.7,z+r*.7,0xcfeefb,0xb4e0f2,.08);SPK.push([x,h+.05,z]);
      if(!FX.jmp){FX.jmp=[x,h+.03,z];var cl=.05;part('jmp',[x,h+.03,z]);pix(["...XXXX.X",".XXXXXXXX","XEXXXXXXX",".XRRXXX.X"],{X:0x6fa3d9,E:0x16222f,R:0xe9edf2},x-4.5*cl,h+.03+2*cl,z-.02,cl,'z',.04);main()}}
    else{bx(x-r*.7,x+r*.7,h,h+.04,z-r*.7,z+r*.7,WL[0],WL[1],.09,1)}
  }
  function netZ(x0,x1,y0,y1,z){
    var st=.11,i;for(i=0;i<=Math.round((y1-y0)/st);i++)bx(x0,x1,y0+i*st,y0+i*st+.025,z,z+.03,0xd9c9a0);
    for(i=0;i<=Math.round((x1-x0)/st);i++)bx(x0+i*st,x0+i*st+.025,y0,y1,z+.005,z+.035,0xcdbb8c);
    for(i=0;i<5;i++)cub(x0+.08+i*(x1-x0-.16)/4,y1-.01,z+.015,.06,i%2?0xe7e3d6:0xc9473a);
  }
  function fenceRun(xa,xb,z,axis,y){
    var n=Math.max(1,Math.round(Math.abs(xb-xa)/.65)),stp=(xb-xa)/n,u;y=y||0;
    for(u=0;u<=n;u++){var c=xa+u*stp,px=axis==='x'?c:z,pz=axis==='x'?z:c;
      bx(px-.1,px+.1,y,y+.62,pz-.1,pz+.1,WD[0],WD[1],.09,1);bx(px-.14,px+.14,y+.62,y+.72,pz-.14,pz+.14,0xd9b078,0xc9a060,.07);}
    for(u=0;u<n;u++){var c0=xa+u*stp+.14,c1=xa+(u+1)*stp-.14,cm=(c0+c1)/2,L=(c1-c0)/3;
      [[c0,c0+L,.5],[c0+L,c1-L,.43],[c1-L,c1,.5]].forEach(function(s){
        if(axis==='x')bx(s[0],s[1],y+s[2],y+s[2]+.045,z-.025,z+.025,ROPE);else bx(z-.025,z+.025,y+s[2],y+s[2]+.045,s[0],s[1],ROPE)})}
  }
  /* toldo listrado em degraus, com babados em partes soltas (balançam) */
  function awning(x0,x1,zB,yB,zF,yF,n,nm){
    var i,z0,z1,top;
    for(i=0;i<n;i++){z0=zB+(zF-zB)*i/n;z1=zB+(zF-zB)*(i+1)/n+(i<n-1?.04:0);top=yB+(yF-yB)*(n>1?i/(n-1):0);
      bx(x0,x1,top-.12,top,z0,z1,AW[0],AW[1],.2,1)}
    /* bordas laterais do toldo */
    var zf=zB+(zF-zB)*(n)/n;
    var nf=Math.round((x1-x0)/.2),k;
    for(k=0;k<nf;k++){var xa=x0+k*.2+.0,h=k%2?.15:.22,pid=(nm||'val')+k;
      part(pid,[xa+.1,yF-.12,zf]);bx(xa,xa+.2,yF-.12-h,yF-.12,zf-.04,zf+.02,k%2?AW[1]:AW[0]);main()}
    FX.val=nf;
    return zf;
  }
  /* bandeira azul com peixe branco: colunas soltas (ondulam) */
  function banner(xr,yTop,z,ncols,name){
    var W=.07,pal={X:0xffffff,E:0x2d5bb5},bm=["...X...","..XXX..",".XEXXX.",".XXXXX.",".XXXXX.","..XXX..","..XXX..","...X...","..X.X..",".X...X."],i,r;
    for(i=0;i<ncols;i++){
      var x=xr-(ncols-i)*W,u=Math.abs(i-(ncols-1)/2)/((ncols-1)/2),yb=yTop-.8-.28*(1-u*u)*0+(.26*u);
      yb=yTop-1.0+.3*u;
      part(name+i,[x+W/2,yTop,z]);
      bx(x,x+W,yb,yTop,z-.02,z+.02,0x2d5bb5);
      for(r=0;r<bm.length;r++){var ch=bm[r][i];if(ch==='.')continue;var y1=yTop-.1-r*.07;if(y1-.07<yb)continue;bx(x+.004,x+W-.004,y1-.07,y1,z+.015,z+.03,ch==='E'?0x2d5bb5:0xffffff)}
      main();
    }
    FX.ban=ncols;
  }
  /* peixe pendurado (parte solta que balança) */
  function hangFish(x,yTop,z){
    part('fsh',[x,yTop,z]);
    bx(x-.012,x+.012,yTop-.34,yTop,z-.012,z+.012,ROPE);
    var rows=["..S..",".SSS.","SSESS","SMMMS","SMMMS","SMMMS",".MMM.",".MMM.","..M..",".T.T.","T...T"],c=.07,i;
    pix(rows,{S:0x8aa3bd,M:0xd3dfeb,E:0x16222f,T:0x7089a6},x-2.5*c,yTop-.34,z-.03,c,'z',.06);
    main();
  }
  /* chaminé de pedra */
  function chimney(x,z,y0,y1,w){
    bx(x-w/2,x+w/2,y0,y1,z-w/2,z+w/2,ST[0],ST[1],.12);
    bx(x-w/2-.05,x+w/2+.05,y1,y1+.1,z-w/2-.05,z+w/2+.05,ST2[0],ST2[1],.12);
    bx(x-w/2+.06,x+w/2-.06,y1+.1,y1+.13,z-w/2+.06,z+w/2-.06,0x3b3f44);
    SMK.push([x,y1+.15,z]);
  }
  /* telhado de duas águas (cumeeira ao longo de x), em degraus com telhas */
  function gable(x0,x1,zF,zB,yE,th,shr,n){
    var i,y;
    for(i=0;i<n;i++){var zf=zF-i*shr,zb=zB+i*shr;if(zf-zb<.12)break;y=yE+i*th;bx(x0,x1,y,y+th+.012,zb,zf,RB[0],RB[1],.17,3)}
    bx(x0-.03,x1+.03,yE-.05,yE+.02,zB-.05,zF+.05,RB2);
    return yE+i*th;
  }
  function bush(x,z,s,k){
    var G=[0x4f9a2c,0x5fae38];bx(x-.3*s,x+.3*s,0,.22*s,z-.26*s,z+.26*s,G[k%2],G[(k+1)%2],.1);bx(x-.2*s,x+.2*s,.22*s,.38*s,z-.17*s,z+.17*s,G[(k+1)%2],G[k%2],.1);
    var FC=[0xffffff,0xf4a6d0,0xffe06a];for(var n=0;n<4;n++)cub(x+(rs(n+k*4)-.5)*.46*s,.2*s+rs(n*2+k)*.12*s,z+(rs(n+k*5)-.5)*.4*s,.06,FC[(n+k)%3])
  }
  function tree(x,z,s,k){
    bx(x-.1*s,x+.1*s,0,.7*s,z-.1*s,z+.1*s,0x7a4c26,0x6d4222,.06);
    var G=[[0x56a52f,0x4a9529],[0x63b43a,0x55a232]],h0=.55*s,L=[[.58,.2],[.54,.2],[.44,.2],[.31,.17],[.16,.12]],y=h0;
    L.forEach(function(l,n){var q=G[(k+n)%2];bx(x-l[0]*s,x+l[0]*s,y,y+l[1]*s,z-l[0]*s,z+l[0]*s,q[0],q[1],.125);y+=l[1]*s*.92});
  }
  /* mesa de gelo com peixes (compartilhada) */
  function counter(x0,x1,z0,z1,rows){
    bx(x0,x1,0,.62,z0,z1,WM[0],WM[1],.17,1);
    bx(x0-.04,x1+.04,.62,.72,z1-.04,z1+.04,BR);bx(x0-.04,x1+.04,.62,.72,z0-.04,z0+.04,BR);bx(x0-.04,x0+.04,.62,.72,z0-.04,z1+.04,BR);bx(x1-.04,x1+.04,.62,.72,z0-.04,z1+.04,BR);
    bx(x0+.04,x1-.04,.62,.69,z0+.04,z1-.04,0xd4f0fb,0xb4e0f2,.09,3);
    var nfx=Math.max(2,Math.floor((x1-x0-.1)/.68)),sx=(x1-x0-.1)/nfx,i,j,FISH=[["...XXXX.X",".XXXXXXXX","XEXXXXXXX",".XRRXXX.X"],["...XXXX.X",".XXXXXXXX","XEXXXXXXX",".XXXXXX.X"]];
    for(j=0;j<rows;j++)for(i=0;i<nfx;i++){
      var fx=x0+.05+sx*(i+.5)-.27,fz=z0+.1+(rows>1?j*((z1-z0-.28)/(rows-1)):((z1-z0-.28)/2)),k=i+j*3;
      pix(FISH[k%2],{X:k%3===1?0x7a98b6:0xb7c6d6,E:0x16222f,R:0xd24a3a},fx,.69,fz,.06,'y',.045,k%2);
      SPK.push([fx+.2,.76,fz+.1]);
    }
  }
  /* placa inclinada acompanhando o telhado: cada linha de pixels recua um pouco (degraus) */
  function signStep(cx,y0,z0,w,rows,cell,dz){
    var x0=cx-w/2,x1=cx+w/2,r,y,z,n=rows.length+2;
    for(r=0;r<n;r++){y=y0+(n-1-r)*cell;z=z0+dz*(n-1-r)*cell;
      bx(x0,x1,y,y+cell+.004,z,z+.1,WS[0]);
      if(r===0||r===n-1)bx(x0-.05,x1+.05,y,y+cell+.004,z-.02,z+.12,BR);else{bx(x0-.05,x0+.03,y,y+cell+.004,z-.02,z+.12,BR);bx(x1-.03,x1+.05,y,y+cell+.004,z-.02,z+.12,BR)}
    }
    var fc=(w-.28)/rows[0].length;
    rows.forEach(function(row,ry){for(var c=0;c<row.length;c++){var ch=row[c];if(ch==='.')continue;var rr=ry+1,yy=y0+(n-1-rr)*cell,zz=z0+dz*(n-1-rr)*cell;
      bx(cx-rows[0].length*fc/2+c*fc,cx-rows[0].length*fc/2+(c+1)*fc,yy,yy+cell,zz+.1,zz+.125,ch==='E'?0xeaf2ff:0x16408a)}});
  }
  /* roda em pixels no plano y-z (disco visto pelo lado +x): aro, cubo, raios e, opcionalmente, pás */
  function wheelYZ(x0,x1,cy,cz,R,cell,cRim,cSp,pad){
    var n=Math.ceil((R+cell*1.5)/cell),i,j;
    for(i=-n;i<n;i++)for(j=-n;j<n;j++){
      var a=(i+.5)*cell,b=(j+.5)*cell,r=Math.sqrt(a*a+b*b),isRim=r<=R&&r>=R-cell*1.15,isHub=r<=cell*1.25,
          isSp=r<R-cell&&(Math.abs(a)<cell*.55||Math.abs(b)<cell*.55||Math.abs(Math.abs(a)-Math.abs(b))<cell*.55),isPad=false;
      if(pad&&r>R&&r<=R+cell*1.3){var bin=Math.floor((Math.atan2(b,a)+6.2832)/(6.2832/16));isPad=bin%2===0}
      if(isHub)bx(x0-.03,x1+.03,cy+a-cell/2,cy+a+cell/2,cz+b-cell/2,cz+b+cell/2,0x4a3320);
      else if(isRim||isPad)bx(x0,x1,cy+a-cell/2,cy+a+cell/2,cz+b-cell/2,cz+b+cell/2,cRim);
      else if(isSp)bx(x0+(x1-x0)*.3,x1-(x1-x0)*.3,cy+a-cell/2,cy+a+cell/2,cz+b-cell/2,cz+b+cell/2,cSp);
    }
  }