/* ===== Plantações em voxel — núcleo puro (grade, primitivas, malha) =====
   Sem dependência de three/DOM: roda no Node, no harness de prévia e (depois) no jogo.
   Voxel = 1 unidade da grade; no mundo 1 voxel = VU unidades (tile = 1). Origem: centro da base, y para cima. */
var VK=.72,VU=.035,VNX=41,VNZ=41,VNY=96,VOX=20;
function vHash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function vRng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function vC(h){return typeof h==='string'?parseInt(h,16):h}
function vSh(c,f){var r=Math.max(0,Math.min(255,Math.round((c>>16&255)*f))),g=Math.max(0,Math.min(255,Math.round((c>>8&255)*f))),b=Math.max(0,Math.min(255,Math.round((c&255)*f)));return r<<16|g<<8|b}
function vMix(a,b,t){var r=Math.round((a>>16&255)*(1-t)+(b>>16&255)*t),g=Math.round((a>>8&255)*(1-t)+(b>>8&255)*t),bb=Math.round((a&255)*(1-t)+(b&255)*t);return r<<16|g<<8|bb}
function Grid(seed){this.a=new Int32Array(VNX*VNY*VNZ);this.r=vRng(seed||1);this.n=0}
Grid.prototype.set=function(x,y,z,c){x=Math.round(x)+VOX;y=Math.round(y);z=Math.round(z)+VOX;if(y<0||y>=VNY||x<0||x>=VNX||z<0||z>=VNZ)return;this.a[(y*VNZ+z)*VNX+x]=(c&0xffffff)|0x1000000};
Grid.prototype.get=function(x,y,z){x+=VOX;z+=VOX;if(y<0||y>=VNY||x<0||x>=VNX||z<0||z>=VNZ)return 0;return this.a[(y*VNZ+z)*VNX+x]};
/* pós-processo: oclusão ambiente barata (voxel encaixado escurece, topo exposto clareia) */
Grid.prototype.finish=function(){
  var A=this.a,out=new Int32Array(A.length);out.set(A);
  for(var y=0;y<VNY;y++)for(var z=1;z<VNZ-1;z++)for(var x=1;x<VNX-1;x++){
    var i=(y*VNZ+z)*VNX+x,v=A[i];if(!v)continue;
    var n=(A[i+1]?1:0)+(A[i-1]?1:0)+(A[i+VNX]?1:0)+(A[i-VNX]?1:0)+(y>0&&A[i-VNX*VNZ]?1:0)+(y<VNY-1&&A[i+VNX*VNZ]?1:0);
    var up=y<VNY-1&&A[i+VNX*VNZ],f=1;if(n>=5)f=.84;else if(n===4)f=.93;if(!up)f*=1.05;
    if(f!==1)out[i]=vSh(v&0xffffff,f)|0x1000000;
  }
  this.a=out;
};
Grid.prototype.tone=function(c,k){return vSh(c,1+(this.r()-.5)*k)};
/* elipsoide preenchido; o.lit: quanto o topo clareia; o.nz: ruído; o.c2/o.c2p: segunda cor espalhada */
Grid.prototype.ell=function(cx,cy,cz,rx,ry,rz,c,o){
  o=o||{};var lit=o.lit==null?.12:o.lit,nz=o.nz==null?.05:o.nz,r=this.r;
  for(var y=Math.ceil(cy-ry);y<=Math.floor(cy+ry);y++)for(var x=Math.ceil(cx-rx);x<=Math.floor(cx+rx);x++)for(var z=Math.ceil(cz-rz);z<=Math.floor(cz+rz);z++){
    var dx=(x-cx)/rx,dy=(y-cy)/ry,dz=(z-cz)/rz,d=dx*dx+dy*dy+dz*dz;if(d>1.0001)continue;
    if(o.hole&&d<o.hole)continue;
    var col=(o.c2!=null&&r()<(o.c2p||.25))?o.c2:c;
    this.set(x,y,z,vSh(col,1+lit*dy+(r()-.5)*nz))}
};
Grid.prototype.box=function(x0,x1,y0,y1,z0,z1,c,nz){nz=nz==null?.06:nz;for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++)for(var z=z0;z<=z1;z++)this.set(x,y,z,vSh(c,1+(this.r()-.5)*nz))};
Grid.prototype.line=function(x0,y0,z0,x1,y1,z1,c,th,nz){
  var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0))*2));th=th||0;nz=nz==null?.08:nz;
  for(var i=0;i<=n;i++){var t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,z=z0+(z1-z0)*t,cc=vSh(c,1+(this.r()-.5)*nz);
    this.set(x,y,z,cc);if(th>=1){this.set(x+1,y,z,cc);this.set(x,y,z+1,cc);this.set(x+1,y,z+1,cc)}if(th>=2){this.set(x-1,y,z,cc);this.set(x,y,z-1,cc)}}
};
/* lâmina (folha em fita): parte de (ox,oy,oz), azimute az, comprimento len, meia-largura wid, elevação inicial el0 e curvatura bend (rad por comprimento) */
Grid.prototype.leaf=function(ox,oy,oz,az,len,wid,el0,bend,cs,o){
  o=o||{};var n=Math.max(2,Math.ceil(len/.5)),x=ox,y=oy,z=oz,el=el0,dx=Math.cos(az),dz=Math.sin(az),px=-dz,pz=dx,r=this.r;
  for(var i=0;i<=n;i++){
    var t=i/n,pf=o.prof?o.prof(t):Math.sin(Math.PI*(.1+.88*t)),w=wid*pf;
    for(var k=-w;k<=w+.01;k+=.5){
      var c=cs[0];if(o.vein&&Math.abs(k)<.45)c=cs[2];else if(w>1.4&&Math.abs(k)>w-.6)c=cs[1];
      var j=r();c=j<.04?cs[2]:j<.14?cs[1]:c;this.set(x+px*k,y,z+pz*k,c);if(o.th)this.set(x+px*k,y-1,z+pz*k,cs[1])}
    x+=dx*Math.cos(el)*.5;z+=dz*Math.cos(el)*.5;y+=Math.sin(el)*.5;el+=bend*.5/len;
  }
  return {x:x,y:y,z:z};
};
/* disco orientado (pétalas): centro, normal (n), raio R, nPet pétalas, cores {p:pétala,c:centro,rc:raio do centro} */
Grid.prototype.disc=function(cx,cy,cz,nx,ny,nz,R,o){
  var l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  var ux,uy,uz;if(Math.abs(ny)>.9){ux=1;uy=0;uz=0}else{ux=-nz;uy=0;uz=nx;var ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul}
  var vx=ny*uz-nz*uy,vy=nz*ux-nx*uz,vz=nx*uy-ny*ux,r=this.r,np=o.n||8,rc=o.rc==null?R*.35:o.rc,th=o.th||0,rot=o.rot||0;
  var S=Math.ceil(R)+1;
  for(var a=-S;a<=S;a+=.5)for(var b=-S;b<=S;b+=.5){
    var rr=Math.hypot(a,b);if(rr>R+.2)continue;
    var ang=Math.atan2(b,a)+rot,pet=o.round?1:(.62+.38*Math.abs(Math.cos(np*ang/2)));
    var c=null;
    if(rr<=rc)c=vSh(o.c,1+(r()-.5)*.25-(rr/rc)*.1*(o.dark?1:0));else if(rr<=R*pet+.1)c=vSh(o.p,1+(r()-.5)*.14+(rr/R-.5)*(o.grad||0));
    if(c==null)continue;
    for(var t=0;t<=th;t++)this.set(cx+ux*a+vx*b+nx*t,cy+uy*a+vy*b+ny*t,cz+uz*a+vz*b+nz*t,c);
  }
};
/* malha: faces expostas (sem a de baixo no chão). Devolve {P,N,C} em unidades do mundo */
function vMesh(g){
  var P=[],N=[],C=[],sx=VNX,sz=VNZ,A=g.a,S=VU;
  var F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  var Q=[ // 4 cantos por face (offsets relativos ao centro do voxel; y de 0..1)
    [[.5,0,-.5],[.5,1,-.5],[.5,1,.5],[.5,0,.5]],
    [[-.5,0,.5],[-.5,1,.5],[-.5,1,-.5],[-.5,0,-.5]],
    [[-.5,1,-.5],[-.5,1,.5],[.5,1,.5],[.5,1,-.5]],
    [[-.5,0,.5],[-.5,0,-.5],[.5,0,-.5],[.5,0,.5]],
    [[.5,0,.5],[.5,1,.5],[-.5,1,.5],[-.5,0,.5]],
    [[-.5,0,-.5],[-.5,1,-.5],[.5,1,-.5],[.5,0,-.5]]];
  for(var y=0;y<VNY;y++)for(var z=0;z<sz;z++)for(var x=0;x<sx;x++){
    var v=A[(y*sz+z)*sx+x];if(!v)continue;var cr=(v>>16&255)/255*VK,cg=(v>>8&255)/255*VK,cb=(v&255)/255*VK;
    for(var f=0;f<6;f++){
      var nx=x+F[f][0],ny=y+F[f][1],nzz=z+F[f][2];
      if(f===3&&y===0)continue;
      if(nx>=0&&nx<sx&&ny>=0&&ny<VNY&&nzz>=0&&nzz<sz&&A[(ny*sz+nzz)*sx+nx])continue;
      var q=Q[f],wx=(x-VOX)*S,wy=y*S,wz=(z-VOX)*S;
      for(var k=0;k<4;k++){}
      var idx=[0,1,2,0,2,3];
      for(var m=0;m<6;m++){var c=q[idx[m]];P.push(wx+c[0]*S,wy+c[1]*S,wz+c[2]*S);N.push(F[f][0],F[f][1],F[f][2]);C.push(cr,cg,cb)}
    }
  }
  return {P:new Float32Array(P),N:new Float32Array(N),C:new Float32Array(C)};
}

/* ===== Arquétipos de plantação em voxel ===== */
var ARCH={};
function vPol(a,r){return [Math.cos(a)*r,Math.sin(a)*r]}
/* cone/disco empilhado (raiz): de y0 a y1, raio r0→r1 */
function vCone(g,x,z,y0,y1,r0,r1,c,nz){for(var y=y0;y<=y1;y++){var t=(y-y0)/Math.max(1,y1-y0),r=r0+(r1-r0)*t;g.ell(x,y,z,r,.5,r,c,{lit:0,nz:nz==null?.12:nz})}}
/* folha pinada (samambaia / rama de cenoura) */
function vPinnate(g,ox,oy,oz,az,len,el0,bend,lw,cs){
  var n=Math.ceil(len/.5),x=ox,y=oy,z=oz,el=el0,dx=Math.cos(az),dz=Math.sin(az),px=-dz,pz=dx;
  for(var i=0;i<=n;i++){
    var t=i/n;g.set(x,y,z,cs[0]);
    if(i%2===1&&t>.18){var l=Math.max(1,Math.round(lw*(1-t*.62)));for(var k=1;k<=l;k++){var c=cs[k%3===1?0:(k%3===2?2:(k>2?1:0))];g.set(x+px*k,y+Math.floor(k/2),z+pz*k,c);g.set(x-px*k,y+Math.floor(k/2),z-pz*k,c);g.set(x+px*k,y+Math.floor(k/2)+1,z+pz*k,cs[0]);g.set(x-px*k,y+Math.floor(k/2)+1,z-pz*k,cs[0])}}
    x+=dx*Math.cos(el)*.5;z+=dz*Math.cos(el)*.5;y+=Math.sin(el)*.5;el+=bend*.5/len;
  }
  return {x:x,y:y,z:z};
}
function vRoot(g,kind,x,z,R,big){
  var A=R.acc,c0=A[0]?vC(A[0].c):0xe8802a,c1=A[1]?vC(A[1].c):vSh(c0,.8);
  if(R.P.rc!=null)c0=vC(R.P.rc);if(R.P.rc2!=null)c1=vC(R.P.rc2);
  var k=big?1.3:.95;
  if(kind==='carrot'){var r1=2.45*k,hh=big?8:7,yy;for(yy=0;yy<=hh;yy++){var tq=yy/hh,rq=r1*Math.pow(Math.sin(Math.PI/2*Math.min(1,tq*1.1+.14)),.75);g.ell(x,yy,z,rq,.5,rq,yy>=hh-1?vSh(c0,1.1):c0,{lit:0,nz:.1})}}
  else if(kind==='beet'){g.ell(x,2.6*k,z,3*k,2.6*k,3*k,c0,{lit:.15});g.line(x,0,z,x+1,0,z+1,vSh(c0,.7),0)}
  else if(kind==='radish'){g.ell(x,2.2*k,z,2.4*k,2.2*k,2.4*k,c0,{lit:.15});g.set(x+1,0,z,c1)}
  else if(kind==='turnip'){g.ell(x,2.6*k,z,3.1*k,2.5*k,3.1*k,c1,{lit:.1});g.ell(x,4*k,z,2.9*k,1.4*k,2.9*k,c0,{lit:.1})}
  else if(kind==='potato'){g.ell(x,1.2,z,2.3*k+.3,1.5,1.9*k+.3,c0,{lit:.12,c2:c1,c2p:.25})}
  else if(kind==='bulb'){g.ell(x,2.4*k,z,2.7*k,2.4*k,2.7*k,c0,{lit:.15});g.ell(x,4.6*k,z,1.2*k,1.2*k,1.2*k,vSh(c0,.9))}
  else if(kind==='knob'){g.ell(x-1.5,1.2,z,2.4,1.3,1.5,c0,{lit:.1});g.ell(x+1.4,1.3,z+1,2,1.2,1.4,c0,{lit:.1});g.ell(x,1.8,z-1.5,1.6,1.3,1.3,c1,{lit:.1})}
}
ARCH.tuft=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,i,j;
  if(P.feather!==0)cs=[vMix(cs[0],cs[2],.4),cs[0],cs[2]];
  var nroot=P.root?(s<3?0:(s===3?1:(P.nroot||3))):0,grp=Math.max(1,nroot),n=s===2?4:s===3?7:(P.n||12),per=Math.max(2,Math.round(n/grp));
  var ry=P.root&&s>=3?(s===3?3:5):1,ends=[];
  if(P.stemh&&s>=3){var sh0=Math.round(H*P.stemh);g.line(0,0,0,0,sh0,0,vC(P.stem||'e0eac1'),1);ry=Math.max(ry,sh0)}
  var line=nroot>1;
  for(j=0;j<grp;j++){
    var ga=j*2.3+.6,gr=line?0:0,gx=0,gz=0;
    if(line){var tt=(j-(nroot-1)/2)*(P.rs||5.6);gx=.7071*tt+.8;gz=-.7071*tt+.8;ga=3.93+(j-(nroot-1)/2)*.45}
    if(nroot>0)vRoot(g,P.root,gx,gz,R,s===4);
    for(i=0;i<per;i++){
      var a2=(line?ga:0)+(i/per-.5)*(line?2.5:6.28)+(line?0:j)+r()*.5,off=(line?0:.6*r()),len=H*(line?(.5+.3*r()):(.5+.38*r())),el0=(line||P.root==='carrot')?1.15+.3*r():1.0+.35*r(),bd=(line||P.root==='carrot')?-(.3+.35*r()):-(.55+.5*r());
      var ox=gx+Math.cos(a2)*off,oz=gz+Math.sin(a2)*off;
      if(P.feather!==0){ends.push(vPinnate(g,ox,ry,oz,a2,len,el0+.1,bd,P.lw||3,cs));if(!P.single)vPinnate(g,ox+Math.cos(a2+1.57),ry,oz+Math.sin(a2+1.57),a2,len*.8,el0+.1,bd,P.lw||3,[cs[1],cs[0],cs[2]])}
      else ends.push(g.leaf(ox,ry,oz,a2,len,P.wid||1.4,el0,bd,cs,{vein:0,prof:function(t){return 1-t*.75}}));
    }
  }
  if(P.tops&&s>=3){var tc=vC(P.tops);for(i=0;i<ends.length;i+=(P.topk||2)){var e=ends[i];if(s===3)g.set(e.x,e.y+1,e.z,vSh(tc,.75));else g.ell(e.x,e.y+1,e.z,P.topr||1.8,P.topr?P.topr*.7:1.2,P.topr||1.8,tc,{lit:.15,nz:.1})}}
};
ARCH.rosette=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,n=Math.round((P.n||9)*(s===2?.6:s===3?.85:1)),Rr=W*.5,i;
  for(i=0;i<n;i++){
    var ly=i%3,a=i/n*6.283*1.0+ly*.7+r()*.3,up=Math.min(1.25,(P.up==null?.5:P.up)+.3),bx=P.root&&s>=3?-1.6:0;
    var fr=ly===0?1:ly===1?.78:.52,rad=Rr*fr,hh=H*(ly===0?.4:ly===1?.7:1)*(.85+.3*r());
    var len=Math.max(3,Math.hypot(rad*.7,hh)*1.05),el0=Math.min(1.3,Math.atan2(hh,rad*.7)*(.6+up*.5)+.12*ly),bend=-(el0+.15)*(1.0-.5*up);
    var wid=Math.max(1.4,Math.min(len*(P.w==null?.4:P.w),Rr*(ly===2?.5:ly===1?.58:.66)));
    var e=g.leaf(Math.cos(a)*1.2+bx,(P.root&&s>=3?3:1),Math.sin(a)*1.2+bx,a,len,wid,el0,bend,cs,{vein:P.vein!==0,th:P.th==null?1:P.th,prof:P.prof||function(t){return Math.pow(Math.sin(Math.PI*(.12+.8*t)),.7)}});
    if(P.ruf&&r()<.5)g.set(e.x+Math.cos(a),e.y,e.z+Math.sin(a),cs[2]);
  }
  if(P.root&&s>=3){var nr=s===3?1:(P.nroot||2);for(i=0;i<nr;i++){var tt=(i-(nr-1)/2)*(P.rs||5),fw=nr>1?2.4:1.8;vRoot(g,P.root,.7071*tt+fw,-.7071*tt+fw,R,s===4)}}
  if(P.heart)g.ell(0,Math.min(H*.45,6),0,Rr*.35,Math.min(H*.4,5),Rr*.35,vC(P.heart),{lit:.18});
};
ARCH.head=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,kind=P.kind||'cabbage',i;
  var Rr=W*.5,dome=vC(P.dome||vMix(R.cs[0],R.cs[2],.55)),seam=vSh(dome,.8),n=7;
  var outerC=P.outer!=null?[vC(P.outer),vSh(vC(P.outer),.78),vSh(vC(P.outer),1.15)]:cs;
  var hr=Math.max(2,Math.min(Rr*.72,H*(s===2?.8:.82)));
  if(kind!=='lettuce')for(i=0;i<n;i++){var a=i/n*6.283+r()*.3;g.leaf(Math.cos(a)*1.5,1,Math.sin(a)*1.5,a,Rr*(1.05+.2*r()),Rr*.4,.45+.2*r(),-.8,outerC,{vein:1})}
  if(s===2){g.ell(0,2.4,0,hr*.55,2.4,hr*.55,dome,{lit:.15});return}
  var ry=Math.max(2.5,H*.4)*(s===3?.85:1),rx=Math.max(hr,Rr*.8)*(s===3?.82:1);
  if(kind==='lettuce'){
    var Ls=[[9,1.05,.3,.25,0],[7,.78,.65,.45,1],[5,.5,1.0,.65,2]],L;
    for(L=0;L<3;L++){var q=Ls[L],cc=L===0?[vSh(cs[0],.95),vSh(cs[1],1),cs[2]]:L===1?[vMix(cs[0],cs[2],.4),cs[0],cs[2]]:[vMix(cs[0],cs[2],.75),vMix(cs[0],cs[2],.35),cs[2]];
      for(i=0;i<q[0];i++){var aa=i/q[0]*6.283+L*.5+r()*.25,ln=Rr*q[1]*(.9+.2*r());g.leaf(Math.cos(aa)*1.2,1+L,Math.sin(aa)*1.2,aa,ln,Math.max(2,ln*.5),q[2],q[3],cc,{vein:1,th:1})}}
    g.ell(0,2.5+(s===4?1:0),0,Rr*(s===4?.5:.4),(s===4?4.5:3),Rr*(s===4?.5:.4),vMix(cs[0],cs[2],.6),{lit:.18,nz:.1,c2:cs[2],c2p:.3});
  }else if(kind==='cabbage'){
    for(var y=1;y<=Math.floor(2*ry);y++)for(var x=-Math.ceil(rx);x<=Math.ceil(rx);x++)for(var z=-Math.ceil(rx);z<=Math.ceil(rx);z++){
      var dy=(y-ry)/ry,d=(x/rx)*(x/rx)+dy*dy+(z/rx)*(z/rx);if(d>1)continue;
      var th=Math.atan2(z,x),sm=Math.sin(th*(P.folds||4)+dy*2.4+Math.hypot(x,z)*.18)>.82,c=dome;
      if(sm)c=seam;else if(r()<.12)c=vSh(dome,1.08);
      g.set(x,y,z,vSh(c,1+dy*.1+(r()-.5)*.06));
    }
  }else if(kind==='cauli'){
    g.ell(0,ry,0,rx*.95,ry,rx*.95,vSh(dome,.92),{lit:.1});
    for(i=0;i<22;i++){var th2=r()*6.283,ph=r()*1.3,rr=rx*.88;g.ell(Math.cos(th2)*Math.cos(ph)*rr,ry+Math.sin(ph)*ry*.95,Math.sin(th2)*Math.cos(ph)*rr,2.1,2,2.1,r()<.5?dome:vSh(dome,1.1),{lit:.1,nz:.1})}
    for(i=0;i<6;i++){var a3=i/6*6.283+.3;g.leaf(Math.cos(a3)*rx*.5,2,Math.sin(a3)*rx*.5,a3,ry*1.5,2.2,1.15,-.8,cs,{vein:1})}
  }else if(kind==='broc'){
    g.line(0,1,0,0,ry*.9,0,vC(P.stalk||'8fd070'),1);
    for(i=0;i<20;i++){var th4=r()*6.283,ph2=r()*1.2,rr2=rx*.8;g.ell(Math.cos(th4)*Math.cos(ph2)*rr2,ry+Math.sin(ph2)*ry*.8,Math.sin(th4)*Math.cos(ph2)*rr2,2.3,2.1,2.3,vSh(dome,.85+r()*.35),{lit:.12,nz:.1})}
  }
};
ARCH.corn=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,A=R.acc,gold=A[0]?vC(A[0].c):0xe1b23c,top=H*.96,i;
  g.line(0,1,0,.5,top,0,vSh(cs[0],.85),s>=3?1:0);
  var step=s===2?3:4,k=0;
  for(var y=2;y<top-3;y+=step){var a=k*2.4+r()*.5;k++;var ll=H*(.58-.28*(y/top))*(s===2?.9:1);g.leaf(0,y,0,a,ll,1.6,.9,-1.7,cs,{vein:1,prof:function(t){return 1-.45*t}})}
  if(s>=3){for(i=0;i<5;i++){var a2=i/5*6.283;g.line(0,top,0,Math.cos(a2)*(2.2+r()),top+2.2+r()*2,Math.sin(a2)*(2.2+r()),s===4?gold:vSh(gold,.7),0)}}
  if(s===4){for(i=0;i<2;i++){var a3=i*3.14+.8,cy=top*.58+i*3,cx=Math.cos(a3)*2.6,cz=Math.sin(a3)*2.6;
      g.ell(cx,cy,cz,1.8,4.2,1.8,vSh(gold,1.0),{lit:.12,c2:vSh(gold,1.25),c2p:.35});g.ell(cx*1.2,cy-2.6,cz*1.2,2.1,2.3,2.1,cs[1],{lit:.1})}}
  else if(s===3){g.ell(2,top*.55,0,1.2,2.2,1.2,cs[2],{lit:.1})}
};
ARCH.bush=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,A=R.acc,fruit=vC(P.fc!=null?P.fc:(A[0]?A[0].c:'d03030')),flo=vC(P.fl!=null?P.fl:'f4f0e0'),i;
  var cw=W*.5,ch=H*.5,cy=Math.max(2,P.lift!=null?P.lift:2)+ch*(P.low?.0:.0),fr=P.fr||1.8,nb=Math.round((P.nb||14)*1.5*(s===2?.5:s===3?.85:1));
  if(P.stem)g.line(0,0,0,0,ch*1.5,0,vC(P.stem),1);
  for(i=0;i<nb;i++){
    var th=r()*6.283,ph=Math.acos(1-2*r()),rad=.45+.55*Math.cbrt(r());
    var bx=Math.sin(ph)*Math.cos(th)*cw*rad,bz=Math.sin(ph)*Math.sin(th)*cw*rad,by=cy+ch+Math.cos(ph)*ch*rad*(P.tall||1);
    if(by<2)by=2+r()*2;
    var br=(P.br||2.6)*.85;g.ell(bx,by,bz,br*(.8+.5*r()),br*(.7+.35*r()),br*(.8+.5*r()),cs[0],{lit:.18,nz:.2,c2:cs[1],c2p:.28});
  }
  g.ell(0,cy+ch*.9,0,cw*.55,ch*.6,cw*.55,cs[1],{lit:.1,nz:.2});
  var nf=P.nf==null?9:P.nf;
  function surf(){var th=r()*6.283,ph=Math.acos(.15+.85*r()*(P.low?.55:1)),k=1.0+.14*r();return [Math.sin(ph)*Math.cos(th)*cw*k,cy+ch+Math.cos(ph)*ch*k*(P.tall||1),Math.sin(ph)*Math.sin(th)*cw*k]}
  if(s===3){for(i=0;i<Math.round(nf*.8);i++){var p=surf();if(r()<.5){g.set(p[0],p[1],p[2],flo);g.set(p[0],p[1]+1,p[2],vSh(flo,.95))}else g.ell(p[0],p[1],p[2],fr*.7,fr*.7,fr*.7,vC(P.unr||'86c25a'),{lit:.1})}}
  if(s===4){for(i=0;i<nf;i++){var q=surf();g.ell(q[0],Math.max(1.5,q[1]),q[2],fr*(P.fw||1),fr*(P.fh||1),fr*(P.fw||1),fruit,{lit:.2,nz:.14,c2:P.fc2?vC(P.fc2):null,c2p:.3});g.set(Math.round(q[0]),Math.round(q[1]+fr),Math.round(q[2]),vSh(fruit,1.5))}}
};
ARCH.vine=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,A=R.acc,fc=vC(P.fc!=null?P.fc:(A[0]?A[0].c:'ee7e31')),fc2=vC(P.fc2!=null?P.fc2:(A[1]?A[1].c:'8c2b1c')),i;
  var n=s===2?5:7,Rr=W*.5;
  for(i=0;i<n;i++){var a=i/n*6.283+r()*.4;g.leaf(Math.cos(a)*1.5,1,Math.sin(a)*1.5,a,Rr*(.8+.3*r()),Rr*.3,.4+.15*r(),-.55,cs,{vein:1})}
  if(s===3){g.ell(1,2.4,0,3,2.4,3,vC(P.unr||'7bbf4a'),{lit:.12});var a2=2,fl=vC(P.fl||'f6d040');for(i=0;i<2;i++){g.set(-6+i*10,3,4-i*7,fl);g.set(-6+i*10,4,4-i*7,vSh(fl,1.1))}}
  if(s===4){
    var rx=W*.34*(P.ov?1.15:1),rz=P.ov?rx*.5:rx,ry=Math.max(3,H*(P.ov?.5:.6)),cy=ry+.5;
    for(var y=1;y<=2*ry+1;y++)for(var x=-Math.ceil(rx);x<=Math.ceil(rx);x++)for(var z=-Math.ceil(rz);z<=Math.ceil(rz);z++){
      var dy=(y-cy)/ry,d=(x/rx)*(x/rx)+dy*dy+(z/rz)*(z/rz);if(d>1)continue;
      var th=P.ov?(x/rx)*6.0:Math.atan2(z,x),ridge=P.plain?false:(P.stripe?Math.sin(th*P.stripe)>.3:Math.sin(th*(P.ridges||7))>.72);
      g.set(x+1,y,z,vSh(ridge?fc2:fc,1+dy*.14+(r()-.5)*.08));
    }
    if(P.stem!==0)g.ell(1,2*ry+1.5,0,1,1.4,1,cs[1]);
  }
};
ARCH.flower=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,A=R.acc,pet0=vC(P.pc!=null?P.pc:(A[0]?A[0].c:'e83030')),pet=pet0,ctr=vC(P.cc!=null?P.cc:(A[1]?A[1].c:'f0c020')),kind=P.kind||'disc',ns=P.ns||1,i;
  var hr=Math.max(2,P.hr||(W*.3)),top=H;
  for(var q=0;q<ns;q++){
    if(P.pcs)pet=vC(P.pcs[q%P.pcs.length]);
    var a=q/ns*6.283+(ns>1?.5:0),off=ns>1?Math.min(4,W*.18):0,bx=Math.cos(a)*off,bz=Math.sin(a)*off,lean=ns>1?.18:(P.lean||.05),hq=top*(ns>1?(.82+.18*r()):1);
    var tx=bx+Math.cos(a)*hq*lean,tz=bz+Math.sin(a)*hq*lean,sh=hq-(kind==='disc'?.5:1);
    g.line(bx,1,bz,tx,sh,tz,cs[1],P.thick?1:0);
    var nl=s===2?2:(P.nl||3);
    for(i=0;i<nl;i++){var ly=2+(sh-3)*(i/Math.max(1,nl))*(P.lyspread||.6)+1,az=i*2.4+q;g.leaf(bx+(tx-bx)*(ly/sh),ly,bz+(tz-bz)*(ly/sh),az,Math.min(W*.4,hq*.28)*(s===2?.8:1),Math.max(1.2,(P.lw||1.6)),.6,-.7,cs,{vein:1})}
    if(s===2)continue;
    if(s===3){g.ell(tx,sh+1.2,tz,Math.max(1.4,hr*.45),Math.max(1.8,hr*.55),Math.max(1.4,hr*.45),P.bud?vC(P.bud):vSh(pet,.7),{lit:.15});continue}
    if(kind==='disc'){
      var tilt=P.tilt==null?.45:P.tilt;g.disc(tx,sh+1,tz,Math.sin(tilt)*.7,Math.cos(tilt),Math.sin(tilt)*.7,hr,{n:P.np||10,p:pet,c:ctr,rc:hr*(P.rcr||.38),th:1,dark:P.dark});
    }else if(kind==='cup'){
      var cr=Math.max(1.8,hr*.8),chh=cr*1.5;g.ell(tx,sh+chh,tz,cr,chh,cr,pet,{lit:.12,hole:0});
      for(var yy=Math.round(sh+chh*1.1);yy<=sh+chh*2+1;yy++)for(var xx=-Math.ceil(cr*.5);xx<=Math.ceil(cr*.5);xx++)for(var zz=-Math.ceil(cr*.5);zz<=Math.ceil(cr*.5);zz++)if(xx*xx+zz*zz<=cr*cr*.25){var gx=Math.round(tx)+xx,gz=Math.round(tz)+zz;if(yy>sh+chh*1.5){g.a[(yy*VNZ+(gz+VOX))*VNX+(gx+VOX)]=0}else g.set(gx,yy,gz,ctr)}
    }else if(kind==='rose'){
      var rr=Math.max(2.4,hr*.9);for(var yy2=-Math.ceil(rr);yy2<=Math.ceil(rr);yy2++)for(var xx2=-Math.ceil(rr);xx2<=Math.ceil(rr);xx2++)for(var zz2=-Math.ceil(rr);zz2<=Math.ceil(rr);zz2++){var d=Math.hypot(xx2,yy2*1.05,zz2);if(d>rr)continue;var spi=(Math.floor(d*1.1+Math.atan2(zz2,xx2)*.9))&1;g.set(tx+xx2,sh+rr+yy2,tz+zz2,vSh(spi?pet:vSh(pet,.8),1+yy2/rr*.14+(r()-.5)*.08))}
    }else if(kind==='spike'){
      var ns2=Math.round(hq*.45);for(i=0;i<ns2;i++){var yy3=sh-ns2*.7+i*1.3+ns2*.7,t=i/ns2,rr2=Math.max(.8,(1-t)*hr*.8+.5),side=i%2?1:-1;g.ell(tx+side*rr2*.6,yy3+ns2*.6,tz+(i%3-1)*.8,rr2,1.4,rr2,i%3===0?vSh(pet,1.12):pet,{lit:.12})}
    }
    if(P.sparks&&s===4)for(i=0;i<5;i++){var th=r()*6.283,rd=hr*1.5+2;g.set(tx+Math.cos(th)*rd,sh+1+r()*hr*2,tz+Math.sin(th)*rd,0xfff8c0)}
  }
};
ARCH.cereal=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,A=R.acc,gold=vC(P.gc!=null?P.gc:(A[0]?A[0].c:'d8b050')),n=Math.round((P.n||9)*(s===2?.5:s===3?.8:1)),i;
  var stalk=vC(P.sc!=null?P.sc:(s===4?vMix(cs[0],gold,.6):cs[0]));
  for(i=0;i<n;i++){
    var a=i/n*6.283+r()*.5,off=Math.min(W*.4,1+r()*W*.35),hq=H*(.78+.22*r()),lean=.1+.1*r();
    var tx=Math.cos(a)*(off+hq*lean),tz=Math.sin(a)*(off+hq*lean);
    g.line(Math.cos(a)*off,1,Math.sin(a)*off,tx,hq,tz,stalk,0);
    if(s>=3){
      var hl=Math.max(3,hq*(P.hl||.2));
      if(P.head==='droop'){for(var k=0;k<hl;k++){var t=k/hl;g.ell(tx+Math.cos(a)*t*4,hq-Math.sin(t*3)*k*.3+1-t*hl*.45,tz+Math.sin(a)*t*4,1,1.1,1,s===4?gold:cs[2])}}
      else if(P.head==='plume'){g.ell(tx,hq+hl*.4,tz,1.7,hl*.55,1.7,s===4?gold:cs[2],{lit:.12,c2:vSh(gold,1.2),c2p:.3})}
      else if(P.head==='bam'){}
      else{g.ell(tx,hq+hl*.45,tz,1.1,hl*.55,1.1,s===4?gold:vSh(cs[2],1.05),{lit:.12,c2:vSh(gold,1.15),c2p:.25});if(s===4&&P.awn!==0){g.line(tx,hq+hl,tz,tx+Math.cos(a)*.6,hq+hl+2,tz+Math.sin(a)*.6,vSh(gold,1.15),0)}}
    }
  }
  var nl=s===2?3:5;for(i=0;i<nl;i++){var a2=i/nl*6.283+.4;g.leaf(Math.cos(a2)*1,1,Math.sin(a2)*1,a2,H*(.4+.2*r()),.9,1.0,-.9,cs,{vein:1,prof:function(t){return 1-.5*t}})}
};