/* ---------- mapa da lagoa ---------- */
function lgWater(x,y){var cx=x+.5,cy=y+.5,e=Math.pow((cx-15)/13.6,2)+Math.pow((cy-7.2)/5.9,2)+.07*Math.sin(x*.9+1)+.06*Math.cos(y*1.7);return e<1}
function lgPier(x,y){return(x===14||x===15)&&y>=6&&y<=13}
function lgTile(x,y){
  if(lgPier(x,y))return 5;
  if(lgWater(x,y))return 3;
  var i,j;for(i=-1;i<=1;i++)for(j=-1;j<=1;j++)if(lgWater(x+i,y+j)&&!lgPier(x+i,y+j))return 4;
  if((x===14||x===15)&&y>=14)return 2;
  if(y>=15&&y<=16&&x>=9&&x<=15)return 2;
  return 0;
}
function lgDepth(x,y){
  var d=1;
  for(;d<=3;d++){var i,j,hit=false;for(i=-d;i<=d&&!hit;i++)for(j=-d;j<=d;j++)if(!lgWater(x+i,y+j)&&!lgPier(x+i,y+j)){hit=true;break}if(hit)break}
  return Math.min(1,(d-1)/2.6);
}
function lgDraw(c2,x,y,t,X,Y,h,a){
  var k;
  if(t===3){
    var dp=lgDepth(x,y),r=Math.round(111+(42-111)*dp),g=Math.round(208+(120-208)*dp),b=Math.round(220+(176-220)*dp);
    if(dark){r=Math.round(r*.55);g=Math.round(g*.55);b=Math.round(b*.62)}
    c2.fillStyle='rgb('+r+','+g+','+b+')';c2.fillRect(X,Y,16,16);
    c2.fillStyle=dark?'rgba(255,255,255,.08)':'rgba(255,255,255,.22)';
    for(k=0;k<3;k++)c2.fillRect(X+((h>>(k*4))&11)+1,Y+((h>>(k*3+2))&13)+1,3+(k%2),1);
  }else if(t===4){
    c2.fillStyle=a?(dark?'#8a7f5a':'#ecdcab'):(dark?'#847a56':'#e4d39e');c2.fillRect(X,Y,16,16);
    for(k=0;k<5;k++){c2.fillStyle=k%2?(dark?'#6e6546':'#cdb97c'):(dark?'#9a8f68':'#f4e8c1');c2.fillRect(X+((h>>(k*4))&15),Y+((h>>(k*3+2))&15),1,1)}
  }else{
    c2.fillStyle=dark?'#7a5a32':'#b98a4e';c2.fillRect(X,Y,16,16);
    c2.fillStyle=dark?'#5a4122':'#8a6230';c2.fillRect(X,Y+7,16,1);c2.fillRect(X,Y+15,16,1);
    c2.fillStyle=dark?'#8d6a3a':'#cfa060';c2.fillRect(X,Y,16,1);c2.fillRect(X,Y+8,16,1);
    c2.fillStyle=dark?'#3f2e18':'#6a4a22';c2.fillRect(X+1,Y+3,1,1);c2.fillRect(X+14,Y+3,1,1);c2.fillRect(X+1,Y+11,1,1);c2.fillRect(X+14,Y+11,1,1);
  }
}
function lgPut(id,x,y,r){
  var o=fp({id:id,x:x,y:y,r:r||0});
  for(var i=0;i<o.w;i++)for(var j=0;j<o.h;j++){var tx=x+i,ty=y+j;if(tx<0||ty<0||tx>=PW||ty>=PH||PZ.solid[ty*PW+tx]||pzTile(tx,ty)===3||pzTile(tx,ty)===5)return null}
  return pzPut(id,x,y,r);
}
function lgShimmer(seed){
  var cv=document.createElement('canvas');cv.width=LW*16;cv.height=LH*16;var c=cv.getContext('2d'),x,y,k;
  for(y=0;y<LH;y++)for(x=0;x<LW;x++){
    if(pzTile(x,y)!==3)continue;var h=thash(x*5+seed,y*11+seed*3);
    c.fillStyle='rgba(255,255,255,.55)';
    for(k=0;k<2;k++){var px=(h>>(k*5))&7,py=(h>>(k*4+3))&11;c.fillRect(x*16+px+2,y*16+py+1,5+(k*2),1);c.fillRect(x*16+px+5,y*16+py+2,3,1)}
  }
  var t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;return t;
}
function lgBuild(){
  var g=PZ.g=new THREE.Group();scene.add(g);PZ.solid=new Uint8Array(PW*PH);PZ.benches=[];
  var tx=new THREE.CanvasTexture(pzGroundCanvas());tx.magFilter=THREE.NearestFilter;
  var gr=new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),new THREE.MeshLambertMaterial({map:tx}));
  gr.rotation.x=-Math.PI/2;gr.position.set(PW/2,0,PH/2);gr.receiveShadow=true;gr.renderOrder=-10;gr.material.depthWrite=false;g.add(gr);
  var bd=mesh(new THREE.BoxGeometry(PW+.4,.3,PH+.4),0x8a5a33,PW/2,-.16,PH/2);bd.renderOrder=-11;bd.material.depthWrite=false;g.add(bd);
  FSH.sh=[0,1].map(function(i){
    var m=new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),new THREE.MeshBasicMaterial({map:lgShimmer(i*7+3),transparent:true,opacity:.3,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.position.set(PW/2,.012+i*.002,PH/2);m.renderOrder=-9;g.add(m);return m;
  });
  var x,y;
  for(y=0;y<PH;y++)for(x=0;x<PW;x++){var t=pzTile(x,y);if(t===3)PZ.solid[y*PW+x]=1}
  var T=['arvore','pinheiro','cerejeira','arvore','pinheiro'];
  pzStruct('barraca',7,13,0);
  [['barril',10,17],['caixotes',6,16],['feno',5,18],['aboboras',11,19]].forEach(function(p){lgPut(p[0],p[1],p[2],0)});
  [['lampiao',13,13],['lampiao',16,13],['lampiao',13,19],['lampiao',16,19]].forEach(function(p){lgPut(p[0],p[1],p[2],0)});
  [[19,14,2],[22,16,2],[9,20,2]].forEach(function(b){var d=lgPut('banco',b[0],b[1],b[2]);if(d)PZ.benches.push(d)});
  lgPut('piquenique',22,19,0);lgPut('poco',25,15,0);
  [['lavanda',3,13],['lavanda',4,13],['margarida',26,14],['margarida',27,14],['tulipas',20,20],['rosas',24,19],['girassol',3,19],['flores',27,18],['lavanda',18,17],['margarida',12,21],['flores',20,12],['lavanda',9,11],['margarida',21,13]].forEach(function(p){lgPutF(p[0],p[1],p[2])});
  for(x=0;x<PW;x++){lgPut(T[thash(x,1)%5],x,0,0);if(x<13||x>16)lgPut(T[thash(x,2)%5],x,PH-1,0)}
  for(y=1;y<PH-1;y++){if(pzTile(0,y)!==3)lgPut(T[thash(3,y)%5],0,y,0);if(pzTile(PW-1,y)!==3)lgPut(T[thash(5,y)%5],PW-1,y,0)}
  [[2,15],[3,21],[27,21],[26,16],[1,17],[5,10],[24,11],[28,10],[7,22],[22,22],[10,14],[18,22],[2,11],[28,16],[4,8]].forEach(function(p,i){lgPutF(T[(i+1)%5],p[0],p[1],0)});
  FSH.g=new THREE.Group();g.add(FSH.g);fshGfxInit();
}
function lgPutF(id,x,y,r){var t=pzTile(x,y);if(t!==0)return null;return lgPut(id,x,y,r)}
/* ---------- gráficos da pesca (vara, linha, boia) ---------- */
function fshGfxInit(){
  var G=FSH.g;
  FSH.rod=new THREE.Mesh(new THREE.CylinderGeometry(.022,.04,1.7,6),new THREE.MeshLambertMaterial({color:0x8a5a2b}));FSH.rod.visible=false;G.add(FSH.rod);
  FSH.line=fshLine();FSH.bob=fshBob();FSH.rip=new THREE.Mesh(new THREE.RingGeometry(.14,.19,20),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false}));
  FSH.rip.rotation.x=-Math.PI/2;FSH.rip.visible=false;G.add(FSH.rip);G.add(FSH.line);G.add(FSH.bob);FSH.line.visible=FSH.bob.visible=false;
}
function fshLine(){
  var geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(17*3),3));
  var l=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.85}));l.frustumCulled=false;return l;
}
function fshBob(){
  var g=new THREE.Group();
  var a=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8,0,6.2832,0,1.5708),new THREE.MeshLambertMaterial({color:0xe84a3a}));
  var b=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8,0,6.2832,1.5708,1.5708),new THREE.MeshLambertMaterial({color:0xffffff}));
  g.add(a);g.add(b);return g;
}
function fshSetLine(line,ax,ay,az,bx,by,bz,sag){
  var p=line.geometry.attributes.position.array,i;
  for(i=0;i<=16;i++){var t=i/16,s=Math.sin(t*Math.PI)*sag;p[i*3]=ax+(bx-ax)*t;p[i*3+1]=ay+(by-ay)*t-s;p[i*3+2]=az+(bz-az)*t}
  line.geometry.attributes.position.needsUpdate=true;
}
function fshFrame(ts,dt){
  var F=FSH,now=performance.now();
  if(F.sh){F.sh[0].material.opacity=.22+.2*Math.sin(ts/800);F.sh[1].material.opacity=.22+.2*Math.sin(ts/800+3.1416)}
  if(!F.rod)return;
  var on=F.st!=='idle';
  F.rod.visible=on;F.line.visible=F.bob.visible=on;F.rip.visible=false;
  if(on){
    var yaw=VX.yaw,fx=Math.sin(yaw),fz=Math.cos(yaw),hx=S.px+fx*.42,hy=.95,hz=S.py+fz*.42,th=.95;
    if(F.st==='cast'){var u=Math.min(1,(now-F.t0)/550);th=1.9-1.0*Math.sin(u*Math.PI*.5)}
    else if(F.st==='reel'){th=.95+.12*Math.sin(now/90)*(F.T||0)}
    else if(F.st==='wait'&&F.nr){th=.95+.03*Math.sin(now/110)}
    else if(F.st==='bite'){th=.95+.1*Math.sin(now/55)}
    var cs=Math.cos(th),sn=Math.sin(th),dx=fx*cs,dy=sn,dz=fz*cs,L=1.7;
    F.rod.position.set(hx+dx*L/2,hy+dy*L/2,hz+dz*L/2);
    F.rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx,dy,dz));
    var tx=hx+dx*L,ty=hy+dy*L,tz=hz+dz*L,bx=F.tx,bz=F.ty,by=.03,sag=.25;
    if(F.st==='cast'){var u2=Math.min(1,(now-F.t0)/550);bx=tx+(F.tx-tx)*u2;bz=tz+(F.ty-tz)*u2;by=ty+(.03-ty)*u2+Math.sin(u2*Math.PI)*1.6;sag=.05}
    else if(F.st==='wait'){if(F.nr){var ph=Math.sin(now/170);by=.03-.022*Math.max(0,ph)+Math.sin(now/53)*.006;bx+=Math.sin(now/260)*.05;bz+=Math.cos(now/310)*.04;F.rip.visible=true;fshRipple(bx,bz,now,800,.85)}else{by=.03+Math.sin(now/600)*.015;F.rip.visible=true;fshRipple(bx,bz,now,1500,.5)}}
    else if(F.st==='bite'){by=.03-.07*Math.abs(Math.sin(now/70));F.rip.visible=true;fshRipple(bx,bz,now,500,1)}
    else if(F.st==='reel'){var k=(F.p||0)*.55;bx=F.tx+(S.px-F.tx)*k+Math.sin(now/140)*.12*(F.T||0);bz=F.ty+(S.py-F.ty)*k;by=.03;sag=.1*(1-(F.T||0));F.rip.visible=true;fshRipple(bx,bz,now,350,1.2)}
    F.bob.position.set(bx,by,bz);fshSetLine(F.line,tx,ty,tz,bx,by+.1,bz,sag);
    F.line.material.color.setHex(F.st==='reel'&&F.T>.7?0xff7766:0xffffff);
  }
  /* linhas dos outros jogadores */
  Object.keys(PZ.av).forEach(function(id){
    var a=PZ.av[id],f=a.fs;
    if(!f||f.s<1){if(a.fsO){a.fsO.line.visible=a.fsO.bob.visible=false}return}
    if(!a.fsO){a.fsO={line:fshLine(),bob:fshBob()};F.g.add(a.fsO.line);F.g.add(a.fsO.bob)}
    var o=a.fsO,by2=.03+(f.s===2?-.06*Math.abs(Math.sin(now/70)):Math.sin(now/600)*.015);
    o.line.visible=o.bob.visible=true;o.bob.position.set(f.x,by2,f.y);
    fshSetLine(o.line,a.x,1.15,a.y,f.x,by2+.1,f.y,.3);
  });
  fshBubble();
}
function fshRipple(x,z,now,per,sc){var u=(now%per)/per;FSH.rip.position.set(x,.035,z);FSH.rip.scale.setScalar((.6+u*1.6)*sc);FSH.rip.material.opacity=.6*(1-u)}
function fshPeer(a,p){var f=p.fs;a.fs=(f&&typeof f==='object'&&+f.s>0)?{x:+f.x||0,y:+f.y||0,s:+f.s|0}:null}
function fshPres(){
  var F=FSH,s=F.st==='cast'||F.st==='wait'?1:(F.st==='bite'||F.st==='reel'?2:0);
  mpPres({fs:{x:Math.round(F.tx*10)/10,y:Math.round(F.ty*10)/10,s:s}});
}
/* ---------- peixes: ícones, textos e medidas ---------- */
function fmtCm(l){return (Math.round(l*10)/10).toFixed(1).replace('.',',')+' cm'}
function fmtKg(w){return w<1?Math.round(w*1000)+' g':(Math.round(w*100)/100).toFixed(2).replace('.',',')+' kg'}
var FSHP={lambari:[.9,.28,'s'],acara:[.78,.44,''],tilapia:[.85,.4,''],bagre:[.95,.3,'w'],carpa:[.9,.42,'c'],traira:[1,.26,'t'],pacu:[.78,.46,''],tucunare:[.92,.34,'o'],dourado:[.9,.4,'c'],pirarucu:[1,.28,'p']};
var FSPRI={lambari:1,acara:1,tilapia:1,bagre:1,carpa:1,traira:1,pacu:1,tucunare:1,dourado:1,pirarucu:1};
function fishSvg(id,w,an){
  if(FSPRI[id])return '<span class="fvx f-'+id+(an&&cfg('bfx')?' an':'')+'" style="--w:'+w+'px;width:'+w+'px;height:'+Math.round(w*.625)+'px" aria-hidden="true"></span>';
  var s=FSH.sp[id]||{c1:'#9fb0b8',c2:'#e0788a'},P=FSHP[id]||[.85,.38,''],rx=26*P[0],ry=22*P[1],cx=30,cy=20;
  var h='<svg class="fsvg" viewBox="0 0 64 40" width="'+w+'" height="'+Math.round(w*.625)+'" aria-hidden="true">';
  h+='<path d="M'+(cx-rx+2)+' '+cy+' L6 '+(cy-9)+' L6 '+(cy+9)+' Z" fill="'+s.c2+'" stroke="#2b1c10" stroke-width="1.6" stroke-linejoin="round"/>';
  h+='<path d="M'+(cx-6)+' '+(cy-ry+1)+' Q'+cx+' '+(cy-ry-8)+' '+(cx+8)+' '+(cy-ry+2)+' Z" fill="'+s.c2+'" stroke="#2b1c10" stroke-width="1.4" stroke-linejoin="round"/>';
  h+='<ellipse cx="'+(cx+6)+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+s.c1+'" stroke="#2b1c10" stroke-width="1.8"/>';
  h+='<path d="M'+(cx-rx+14)+' '+(cy+ry*.35)+' Q'+(cx+6)+' '+(cy+ry+.2)+' '+(cx+rx-6)+' '+(cy+ry*.3)+' Q'+(cx+6)+' '+(cy+ry*.55)+' '+(cx-rx+14)+' '+(cy+ry*.35)+'Z" fill="rgba(255,255,255,.45)"/>';
  if(P[2]==='s')h+='<path d="M'+(cx-rx+10)+' '+cy+' L'+(cx+rx-2)+' '+cy+'" stroke="'+s.c2+'" stroke-width="2.4" stroke-linecap="round"/>';
  if(P[2]==='t')h+='<path d="M'+(cx-rx+8)+' '+(cy-2)+' L'+(cx+rx-4)+' '+(cy-2)+'M'+(cx-rx+10)+' '+(cy+3)+' L'+(cx+rx-6)+' '+(cy+3)+'" stroke="'+s.c2+'" stroke-width="2.2" stroke-linecap="round"/>';
  if(P[2]==='w')h+='<path d="M'+(cx+rx+4)+' '+(cy+2)+' l7 -3 M'+(cx+rx+4)+' '+(cy+4)+' l7 4" stroke="#2b1c10" stroke-width="1.5" stroke-linecap="round"/>';
  if(P[2]==='c'){for(var i=0;i<3;i++)for(var j=0;j<2;j++)h+='<path d="M'+(cx-6+i*8)+' '+(cy-5+j*7)+' q3 3 0 6" stroke="rgba(0,0,0,.25)" stroke-width="1.2" fill="none"/>'}
  if(P[2]==='o')h+='<circle cx="'+(cx-rx+8)+'" cy="'+cy+'" r="3.6" fill="#f2c94c" stroke="#2b1c10" stroke-width="1.2"/><circle cx="'+(cx-rx+8)+'" cy="'+cy+'" r="1.6" fill="#2b1c10"/>';
  if(P[2]==='p')h+='<path d="M'+(cx-4)+' '+(cy-ry+2)+' l4 8 l4 -8 l4 8 l4 -8" stroke="'+s.c2+'" stroke-width="2.4" fill="none" stroke-linejoin="round"/>';
  h+='<circle cx="'+(cx+rx-2)+'" cy="'+(cy-ry*.2)+'" r="2.6" fill="#fff" stroke="#2b1c10" stroke-width="1.1"/><circle cx="'+(cx+rx-1.4)+'" cy="'+(cy-ry*.2)+'" r="1.2" fill="#2b1c10"/></svg>';
  return h;
}
function fishSvg2(b,w){var o=FSH.sp[b.s];if(!o)FSH.sp[b.s]={id:b.s,c1:b.c1,c2:b.c2};var r=fishSvg(b.s,w);if(!o)delete FSH.sp[b.s];return r}
function fshName(id){return (FSH.sp[id]&&FSH.sp[id].n)||id}