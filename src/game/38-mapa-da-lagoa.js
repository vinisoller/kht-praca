/* ---------- mapa da lagoa ---------- */
/* Lagoa nova (46x36): lago grande e orgânico com ilha, praia, dois píeres, trilha em volta, bancos virados para a água e peixes nadando */
var LGC={cx:23,cy:14.5,A:16.5,B:9.6},LGWS=-.16,LGBT=-.7,LGX={arm:false};
function lgE(x,y){var cx=x+.5,cy=y+.5;return Math.pow((cx-LGC.cx)/LGC.A,2)+Math.pow((cy-LGC.cy)/LGC.B,2)}
function lgIsle(x,y){return Math.hypot(x+.5-30,(y+.5-11)*1.15)<2.3}
function lgWater(x,y){var e=lgE(x,y)+.09*Math.sin(x*.7+1.3)+.08*Math.cos(y*.9+.4)+.05*Math.sin((x+y)*.5);return e<1&&!lgIsle(x,y)}
function lgPier(x,y){return((x===22||x===23)&&y>=17&&y<=24)||(y===13&&x>=6&&x<=10)||(y===14&&x>=6&&x<=7)}
function lgTile(x,y){
  if(lgPier(x,y))return 5;
  if(lgWater(x,y))return 3;
  var i,j;for(i=-1;i<=1;i++)for(j=-1;j<=1;j++)if(lgWater(x+i,y+j)&&!lgPier(x+i,y+j))return 4;
  if(lgIsle(x,y))return 4;
  var e=lgE(x,y);
  if(e>1.5&&e<1.78&&y<LH-2&&x>0&&x<LW-1&&y>0)return 2;          /* trilha em volta do lago */
  if((x===22||x===23)&&y>=24)return 2;                             /* entrada e píer */
  return 0;
}
function lgDepth(x,y){
  var d=1;
  for(;d<=3;d++){var i,j,hit=false;for(i=-d;i<=d&&!hit;i++)for(j=-d;j<=d;j++)if(!lgWater(x+i,y+j)&&!lgPier(x+i,y+j)){hit=true;break}if(hit)break}
  return Math.min(1,(d-1)/2.6);
}
function lgDraw(c2,x,y,t,X,Y,h,a){
  var k;
  if(t===3||t===5){c2.clearRect(X,Y,16,16);return}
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
var LGTR=[];
function lgPut(id,x,y,r){
  var isT=id==='arvore'||id==='pinheiro'||id==='cerejeira';
  /* árvores grandes precisam de espaço: nada de copa em cima de copa */
  if(isT&&LGTR.some(function(p){return Math.hypot(p[0]-x,p[1]-y)<2.4}))return null;
  var o=fp({id:id,x:x,y:y,r:r||0});
  for(var i=0;i<o.w;i++)for(var j=0;j<o.h;j++){var tx=x+i,ty=y+j;if(tx<0||ty<0||tx>=PW||ty>=PH||PZ.solid[ty*PW+tx]||pzTile(tx,ty)===3||pzTile(tx,ty)===5)return null}
  var d=pzPut(id,x,y,r);
  /* na lagoa as árvores ficam bem maiores que o personagem */
  if(d&&isT){LGTR.push([x,y]);var m=PZ.g.children[PZ.g.children.length-1];if(m)m.scale.multiplyScalar(1.75+((x*7+y*3)%5)*.08)}
  return d;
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
  var g=PZ.g=new THREE.Group();scene.add(g);PZ.solid=new Uint8Array(PW*PH);PZ.benches=[];LGTR=[];
  var tx=new THREE.CanvasTexture(pzGroundCanvas());tx.magFilter=THREE.NearestFilter;
  var gr=new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),new THREE.MeshLambertMaterial({map:tx}));
  gr.rotation.x=-Math.PI/2;gr.position.set(PW/2,0,PH/2);gr.receiveShadow=true;gr.renderOrder=-10;
  /* o chão tem um buraco onde é lago e grava profundidade: tudo que fica abaixo do chão (bacia, pedras) só aparece pelo buraco */
  gr.material.alphaTest=.5;gr.material.depthWrite=true;g.add(gr);
  var bd=mesh(new THREE.BoxGeometry(PW+.4,.3,PH+.4),0x8a5a33,PW/2,-.16,PH/2);bd.renderOrder=-11;bd.material.depthWrite=false;g.add(bd);
  var x,y;
  for(y=0;y<PH;y++)for(x=0;x<PW;x++){var t=pzTile(x,y);if(t===3)PZ.solid[y*PW+x]=1}
  lgBasin(g);
  var T=['arvore','pinheiro','cerejeira','arvore','pinheiro'];
  /* entrada: barraca do Mestre Zeca e o depósito */
  pzStruct('barraca',16,26,0);
  [['barril',19,28],['caixotes',14,29],['feno',13,27],['aboboras',19,30],['lenha',14,26]].forEach(function(p){lgPut(p[0],p[1],p[2],0)});
  /* lampiões ao longo da trilha */
  [[0.25],[0.75],[1.25],[1.75],[1.0],[0.5],[1.5],[0]].forEach(function(a,n){var ang=a[0]*Math.PI+.2,px=Math.round(LGC.cx-.5+Math.cos(ang)*LGC.A*1.26),py=Math.round(LGC.cy-.5+Math.sin(ang)*LGC.B*1.26);lgPutF('lampiao',px,py,0)});
  lgPutF('lampiao',20,26,0);lgPutF('lampiao',25,26,0);
  lgExitMark(g);
  /* bancos virados para a água, em volta do lago */
  [[.5,2],[.62,2],[.38,2],[1.5,0],[1.36,0],[1.64,0],[1.0,3],[0.0,1],[1.12,3],[1.88,1],[.86,2],[.14,2]].forEach(function(b){var ang=b[0]*Math.PI,px=Math.round(LGC.cx-.5+Math.cos(ang)*LGC.A*1.18),py=Math.round(LGC.cy-.5+Math.sin(ang)*LGC.B*1.2);var d=lgPutF('banco',px,py,b[1]);if(d)PZ.benches.push(d)});
  /* cantinho do piquenique e do poço */
  lgPutF('piquenique',33,29,0);lgPutF('piquenique',8,29,0);lgPutF('poco',38,27,0);lgPutF('fonte',5,25,0);
  [['lavanda',3,22],['lavanda',4,22],['margarida',41,20],['margarida',42,21],['tulipas',30,31],['rosas',35,31],['girassol',3,28],['flores',41,26],['lavanda',27,30],['margarida',11,31],['flores',24,31],['lavanda',9,4],['margarida',37,3],['tulipas',15,3],['rosas',31,2],['girassol',43,12],['flores',2,10]].forEach(function(p){lgPutF(p[0],p[1],p[2])});
  /* borda de árvores e bosques */
  /* árvores grandes só nas bordas do fundo (não tapam a visão); nas bordas da frente, cerca baixa, arbustos e canteiros */
  for(x=0;x<PW;x++)lgPut(T[thash(x,1)%5],x,0,0);
  for(y=1;y<PH-1;y++)lgPut(T[thash(3,y)%5],0,y,0);
  [[4,6],[1,4],[12,2],[33,4],[20,2],[26,1],[38,2],[2,12],[3,18]].forEach(function(p,i){lgPutF(T[(i+1)%5],p[0],p[1],0)});
  for(x=1;x<PW-1;x++)if(x<20||x>26)lgPut('cerca',x,PH-1,0);
  for(y=1;y<PH-1;y++)lgPut('cerca',PW-1,y,1);
  /* canto da cerca: dois meios-trechos que se encontram no meio do quadradinho */
  [[0,-.25,0],[1,0,-.25]].forEach(function(c){if(pzPut('cerca',PW-1,PH-1,c[0],false)){var m=PZ.g.children[PZ.g.children.length-1];m.scale.x*=.5;m.position.x+=c[1];m.position.z+=c[2]}});
  /* cantinhos para preencher o mapa */
  [['feno',40,30],['carrinho',38,31],['aboboras',41,32],['espantalho',43,27],['bebedouro',36,33],['lenha',6,31],['barril',4,32],['caixotes',5,33],
   ['girassol',30,33],['girassol',31,33],['tulipas',32,33],['rosas',12,33],['lavanda',13,33],['margarida',14,33],['tulipas',43,18],['rosas',43,19],['lavanda',43,10],['margarida',42,11],['flores',39,19],['girassol',28,28]].forEach(function(p){lgPutF(p[0],p[1],p[2],0)});
  lgBushes(g);
  lgPut('cerejeira',30,11,0);
  /* vida no lago */
  lgLife(g);
  FSH.g=new THREE.Group();g.add(FSH.g);fshGfxInit();
}
/* bacia funda como a do Lago de pesca: fundo escuro, paredes de terra e pedra, pedras na borda, água translúcida que corre e uma cascata */
function lgWet(x,y){var t=pzTile(x,y);return t===3||t===5}
function lgBasin(g){
  dnInit();
  var x,y,P=[],C=[],I=[],n=0,col=new THREE.Color();
  function quad(a,b,c,d,ca,cb){P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2]);[ca,ca,cb,cb].forEach(function(h){col.setHex(h);C.push(col.r,col.g,col.b)});I.push(n,n+1,n+2,n,n+2,n+3);n+=4}
  for(y=0;y<PH;y++)for(x=0;x<PW;x++){if(!lgWet(x,y))continue;
    var dp=lgDepth(x,y),c=new THREE.Color(0x2a5f8e).lerp(new THREE.Color(0x0f2f5c),dp).getHex();
    quad([x,LGBT,y],[x+1,LGBT,y],[x+1,LGBT,y+1],[x,LGBT,y+1],c,c);
    if(!lgWet(x,y-1))quad([x,0,y],[x+1,0,y],[x+1,LGBT,y],[x,LGBT,y],0x6b5a44,0x2e3a44);
    if(!lgWet(x-1,y))quad([x,0,y+1],[x,0,y],[x,LGBT,y],[x,LGBT,y+1],0x5f5040,0x2a343d);
    if(!lgWet(x,y+1))quad([x+1,.04,y+.98],[x,.04,y+.98],[x,LGWS-.02,y+.98],[x+1,LGWS-.02,y+.98],0x5d666e,0x3a434b);
    if(!lgWet(x+1,y))quad([x+.98,.04,y],[x+.98,.04,y+1],[x+.98,LGWS-.02,y+1],[x+.98,LGWS-.02,y],0x5d666e,0x3a434b);
}
  var bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));bg.setAttribute('color',new THREE.Float32BufferAttribute(C,3));bg.setIndex(I);bg.computeVertexNormals();
  var bm=new THREE.Mesh(bg,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));bm.renderOrder=-8;g.add(bm);
  /* superfície: duas camadas de ondinhas que escorrem em direções diferentes */
  var SP=[],SU=[],SI=[],k=0;
  for(y=0;y<PH;y++)for(x=0;x<PW;x++){if(!lgWet(x,y))continue;SP.push(x,LGWS,y,x+1,LGWS,y,x+1,LGWS,y+1,x,LGWS,y+1);SU.push(x/4,y/4,(x+1)/4,y/4,(x+1)/4,(y+1)/4,x/4,(y+1)/4);SI.push(k,k+3,k+2,k,k+2,k+1);k+=4}
  var sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(SP,3));sg.setAttribute('uv',new THREE.Float32BufferAttribute(SU,2));sg.setIndex(SI);sg.computeVertexNormals();
  var surf=new THREE.Mesh(sg,new THREE.MeshLambertMaterial({color:0x2c6db3,transparent:true,opacity:.55,depthWrite:false}));surf.renderOrder=3;g.add(surf);
  function rip(seed){var cv=document.createElement('canvas');cv.width=cv.height=64;var c=cv.getContext('2d');c.fillStyle='rgba(255,255,255,.75)';
    for(var q=0;q<26;q++){var h=thash(q*7+seed,q*13+seed*3),px=h&63,py=(h>>6)&63,w=3+(h>>12)%6;c.fillRect(px,py,w,1);c.fillRect(px+1,py+1,Math.max(1,w-2),1)}
    var t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
  FSH.sh=[0,1].map(function(i){var m=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({map:rip(i*11+5),transparent:true,opacity:i?.22:.32,depthWrite:false}));m.position.y=.004+i*.002;m.renderOrder=4;g.add(m);return m});
  /* contorno de pedras em volta do lago, como no Lago de pesca: blocos de alturas diferentes, colados um no outro, com musgo e sombra no chão */
  var R=[],SH=[];
  function wetNP(x,y){return lgWet(x,y)&&pzTile(x,y)!==5}
  function seg(cx,cz,lx,lz,n){for(var q=0;q<n;q++){var u=(q+.5)/n-.5;R.push([cx+lx*u,cz+lz*u,lx?Math.abs(lx)/n+.04:.36,lz?Math.abs(lz)/n+.04:.36])}}
  for(y=0;y<PH;y++)for(x=0;x<PW;x++){if(lgWet(x,y))continue;
    var N=wetNP(x,y-1),S2=wetNP(x,y+1),Wt=wetNP(x-1,y),E=wetNP(x+1,y);
    if(N){seg(x+.5,y+.18,1,0,3);SH.push([x+.5,y+.42,1,.18])}if(S2){seg(x+.5,y+.82,1,0,3);SH.push([x+.5,y+.58,1,.18])}
    if(Wt){seg(x+.18,y+.5,0,1,3);SH.push([x+.42,y+.5,.18,1])}if(E){seg(x+.82,y+.5,0,1,3);SH.push([x+.58,y+.5,.18,1])}
    if(!N&&!Wt&&wetNP(x-1,y-1))R.push([x+.18,y+.18,.38,.38]);if(!N&&!E&&wetNP(x+1,y-1))R.push([x+.82,y+.18,.38,.38]);
    if(!S2&&!Wt&&wetNP(x-1,y+1))R.push([x+.18,y+.82,.38,.38]);if(!S2&&!E&&wetNP(x+1,y+1))R.push([x+.82,y+.82,.38,.38])}
  var stn=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:0xffffff}),R.length),mos=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:0xffffff}),R.length),cc=new THREE.Color();
  R.forEach(function(q,i){var h=thash(Math.floor(q[0]*13+3),Math.floor(q[1]*17+5)),H=.05+((h>>2)%4)*.025,B0=LGWS-.25;
    DNO.position.set(q[0],(H+B0)/2,q[1]);DNO.scale.set(q[2],H-B0,q[3]);DNO.updateMatrix();stn.setMatrixAt(i,DNO.matrix);
    cc.setHex([0x7f878e,0x8c949a,0x737b82,0x979ea4,0x868e95][h%5]);stn.setColorAt(i,cc);
    var mz=(h>>5)%3!==0;DNO.position.y=H+.02;DNO.scale.set(mz?q[2]*.9:.001,.05,mz?q[3]*.9:.001);DNO.updateMatrix();mos.setMatrixAt(i,DNO.matrix);cc.setHex((h>>7)%2?0x5f9a3a:0x77b04a);mos.setColorAt(i,cc)});
  g.add(stn);g.add(mos);
  var shm=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0x1f2a14,transparent:true,opacity:.22,depthWrite:false}),SH.length);
  SH.forEach(function(q,i){DNO.rotation.set(-Math.PI/2,0,0);DNO.position.set(q[0],.012,q[1]);DNO.scale.set(q[2],q[3],1);DNO.updateMatrix();shm.setMatrixAt(i,DNO.matrix)});DNO.rotation.set(0,0,0);shm.renderOrder=-6;g.add(shm);
  /* píeres de madeira por cima da água, com estacas */
  var PK=[];for(y=0;y<PH;y++)for(x=0;x<PW;x++)if(pzTile(x,y)===5)PK.push([x,y]);
  var plank=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:0xc8925a}),PK.length*2),post=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:0x6a4424}),PK.length*2);
  PK.forEach(function(p,i){for(var q=0;q<2;q++){DNO.position.set(p[0]+.5,.03,p[1]+.25+q*.5);DNO.scale.set(.98,.07,.46);DNO.updateMatrix();plank.setMatrixAt(i*2+q,DNO.matrix);
    DNO.position.set(p[0]+(q?.92:.08),(LGBT+.03)/2,p[1]+.5);DNO.scale.set(.1,-LGBT+.06,.1);DNO.updateMatrix();post.setMatrixAt(i*2+q,DNO.matrix)}});
  g.add(plank);g.add(post);
  /* cascata: paredão de pedra na margem de cima, com riacho correndo e água caindo */
  var top=99,fx=23;for(y=0;y<PH;y++)if(pzTile(fx,y)===3){top=y;break}
  var cl=[],cz=top-1;for(x=fx-5;x<=fx+5;x++)for(y=cz-1;y<=cz;y++){if(lgWet(x,y))continue;var hh=2.3+((thash(x,y)>>3)%5)/5-Math.max(0,Math.abs(x-fx)-2)*.4-(cz-y===0?0:-.3);cl.push([x,y,hh]);PZ.solid[y*PW+x]=1}
  var rock=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:0x7d858c}),cl.length*3),moss2=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:0x6aa83f}),cl.length);
  cl.forEach(function(c,i){for(var q=0;q<3;q++){var h=thash(c[0]*3+q,c[1]*7);DNO.position.set(c[0]+.5+((h&3)-1.5)*.08,c[2]*(q+.5)/3,c[1]+.5);DNO.scale.set(1.02-q*.06,c[2]/3+.02,1-q*.08);DNO.updateMatrix();rock.setMatrixAt(i*3+q,DNO.matrix)}
    DNO.position.set(c[0]+.5,c[2]+.03,c[1]+.5);DNO.scale.set(.9,.07,.8);DNO.updateMatrix();moss2.setMatrixAt(i,DNO.matrix)});
  g.add(rock);g.add(moss2);
  var lip=2.35,stream=new THREE.Mesh(new THREE.BoxGeometry(2.6,.06,3.2),new THREE.MeshBasicMaterial({color:0x5fb8e8,transparent:true,opacity:.8}));stream.position.set(fx+.5,lip,cz-.9);g.add(stream);
  var NS=70,fall=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:0xeaf7ff}),NS),foam=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:0xffffff}),30);
  fall.frustumCulled=foam.frustumCulled=false;g.add(fall);g.add(foam);
  var sheet=new THREE.Mesh(new THREE.PlaneGeometry(2.6,lip-LGWS),new THREE.MeshBasicMaterial({color:0x8fd0f2,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}));sheet.position.set(fx+.5,(lip+LGWS)/2,cz+1.02);g.add(sheet);
  (PZ.an=PZ.an||[]).push(function(ts){var t=ts/1000,i,u;
    FSH.sh[0].material.map.offset.set(t*.05,t*.018);FSH.sh[1].material.map.offset.set(-t*.03,t*.04);
    for(i=0;i<NS;i++){u=((t*1.3+i/NS*3.1)%1);DNO.position.set(fx+.5+(((i*37)%23)/23-.5)*2.5,lip-(lip-LGWS)*u,cz+1.05+u*.12);DNO.scale.set(.07,.22+.14*u,.04);DNO.updateMatrix();fall.setMatrixAt(i,DNO.matrix)}
    for(i=0;i<30;i++){u=((t*.9+i/30)%1);var s=.09+.13*Math.sin(u*3.14);DNO.position.set(fx+.5+(((i*29)%17)/17-.5)*2.9,LGWS+.03+u*.12,cz+1.25+((i*17)%7)/7*.8);DNO.scale.set(s,s*.6,s);DNO.updateMatrix();foam.setMatrixAt(i,DNO.matrix)}
    fall.instanceMatrix.needsUpdate=foam.instanceMatrix.needsUpdate=true;
  });
}
/* caminho de volta para a fazenda: faixa de terra com setas no chão */
function lgExitMark(g){
  var cv=document.createElement('canvas');cv.width=64;cv.height=32;var c=cv.getContext('2d');c.fillStyle='rgba(255,243,196,.9)';
  [[10,8],[34,8]].forEach(function(p){c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+20,p[1]);c.lineTo(p[0]+10,p[1]+16);c.closePath();c.fill()});
  var t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;
  var m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.3),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(23,.02,PH-1.1);m.renderOrder=-5;g.add(m);
  (PZ.an=PZ.an||[]).push(function(ts){m.material.opacity=.55+.45*Math.sin(ts/300)});
}
/* arbustos baixos (moitas de voxel) espalhados pela grama, longe da trilha */
function lgBushes(g){
  var B=[],x,y;for(y=2;y<PH-1;y++)for(x=2;x<PW-1;x++){if(pzTile(x,y)!==0||PZ.solid[y*PW+x])continue;var h=thash(x*13+7,y*29+3);if(h%100<9&&lgE(x,y)>1.9)B.push([x+.5,y+.5,h])}
  var C=[0x4f9a35,0x5fae3f,0x3f8a2e,0x6cb84a],FC=[0xff6b6b,0xffd84a,0xffffff],L=C.map(function(){return []}),FL=FC.map(function(){return []});
  B.forEach(function(b){var s=.3+((b[2]>>4)&3)*.05;[[0,0,1,0],[-.22,.1,.8,1],[.22,-.08,.82,2],[.05,.2,.75,3],[-.05,-.2,.7,1],[0,0,.7,2]].forEach(function(o,q){var ss=s*o[2],top=q===5;L[top?3:((b[2]>>(q+2))&3)%3].push([b[0]+o[0]*s*2,top?s*1.05:ss*.45,b[1]+o[1]*s*2,ss])})
    if((b[2]>>7)%3===0)FL[((b[2]>>9)&255)%3].push([b[0],s*.85,b[1]])});
  L.forEach(function(arr,ci){if(!arr.length)return;var m=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:C[ci]}),arr.length);arr.forEach(function(a,k){DNO.position.set(a[0],a[1],a[2]);DNO.scale.set(a[3],a[3]*.8,a[3]);DNO.updateMatrix();m.setMatrixAt(k,DNO.matrix)});g.add(m)});
  FL.forEach(function(arr,ci){if(!arr.length)return;var m=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:FC[ci]}),arr.length);arr.forEach(function(a,k){DNO.position.set(a[0],a[1],a[2]);DNO.scale.set(.1,.08,.1);DNO.updateMatrix();m.setMatrixAt(k,DNO.matrix)});g.add(m)});
}
/* juncos, vitórias-régias, pedras, barquinho, peixes nadando e peixe pulando */
function lgLife(g){
  dnInit();var box=DNG.box,Q=[],x,y,i;
  function mat(c){return new THREE.MeshLambertMaterial({color:c})}
  function rs(n){var v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)}
  for(y=0;y<PH;y++)for(x=0;x<PW;x++){var t=pzTile(x,y);if(t===4)Q.push([x,y])}
  /* juncos na margem */
  var reeds=[];Q.forEach(function(p,n){if(rs(n+3)<.28)for(var k=0;k<3+Math.floor(rs(n)*3);k++)reeds.push([p[0]+.15+rs(n*7+k)*.7,p[1]+.15+rs(n*11+k)*.7,.35+rs(n*13+k)*.45])});
  var rm=new THREE.InstancedMesh(box,mat(0x5f9d3a),reeds.length),rt=new THREE.InstancedMesh(box,mat(0x7a4a22),reeds.length);
  reeds.forEach(function(r,k){DNO.position.set(r[0],r[2]/2,r[1]);DNO.scale.set(.05,r[2],.05);DNO.rotation.set(0,0,(rs(k)-.5)*.2);DNO.updateMatrix();rm.setMatrixAt(k,DNO.matrix);
    DNO.position.set(r[0],r[2]+.06,r[1]);DNO.scale.set(.08,.14,.08);DNO.updateMatrix();rt.setMatrixAt(k,DNO.matrix)});
  DNO.rotation.set(0,0,0);g.add(rm);g.add(rt);
  /* pedras na margem */
  var st=[];Q.forEach(function(p,n){if(rs(n+91)<.1)st.push([p[0]+.2+rs(n)*.6,p[1]+.2+rs(n+5)*.6,.18+rs(n+9)*.22])});
  var sm=new THREE.InstancedMesh(box,mat(0x9aa0a6),st.length);st.forEach(function(r,k){DNO.position.set(r[0],r[2]*.35,r[1]);DNO.scale.set(r[2],r[2]*.7,r[2]*.85);DNO.rotation.set(0,rs(k)*3,0);DNO.updateMatrix();sm.setMatrixAt(k,DNO.matrix)});DNO.rotation.set(0,0,0);g.add(sm);
  /* vitórias-régias */
  var W=[];for(y=0;y<PH;y++)for(x=0;x<PW;x++)if(pzTile(x,y)===3&&lgDepth(x,y)<.75&&rs(x*31+y*17)<.16)W.push([x+.5,y+.5]);
  var lp=new THREE.InstancedMesh(new THREE.CylinderGeometry(.32,.32,.02,10),mat(0x3f9a3a),W.length),fl=new THREE.InstancedMesh(box,mat(0xf28cb8),W.length);
  W.forEach(function(w,k){var s=.6+rs(k)*.6;DNO.position.set(w[0]+(rs(k+1)-.5)*.5,LGWS+.012,w[1]+(rs(k+2)-.5)*.5);DNO.scale.set(s,1,s);DNO.updateMatrix();lp.setMatrixAt(k,DNO.matrix);
    DNO.position.y=LGWS+.06;DNO.scale.set(rs(k+3)<.5?.12:0.001,.08,.12);DNO.updateMatrix();fl.setMatrixAt(k,DNO.matrix)});
  lp.renderOrder=4;g.add(lp);g.add(fl);
  /* barquinho amarrado no píer */
  var boat=new THREE.Group(),bw=mat(0xa86a34),bd2=mat(0x7a4a22);
  [[0,0,0,1.5,.16,.62,bw],[0,.12,.27,1.5,.14,.08,bd2],[0,.12,-.27,1.5,.14,.08,bd2],[.72,.12,0,.08,.14,.62,bd2],[-.72,.12,0,.08,.14,.62,bd2],[0,.1,0,.14,.05,.6,bd2]].forEach(function(b){var m=new THREE.Mesh(box,b[6]);m.position.set(b[0],b[1],b[2]);m.scale.set(b[3],b[4],b[5]);boat.add(m)});
  boat.position.set(24.8,LGWS+.04,20.5);boat.rotation.y=Math.PI/2;g.add(boat);
  /* peixes nadando: as mesmas espécies e o mesmo modelo do Lago de pesca */
  var SPS=['tilapia','lambari','acara','bagre','carpa','traira','pacu','tucunare','dourado'],F=[],IM={},cnt={};
  for(i=0;i<24;i++){var sp=SPS[Math.floor(Math.pow(rs(i+200),1.6)*SPS.length)];if(!LGP.SP[sp])sp='tilapia';cnt[sp]=(cnt[sp]||0)+1;F.push({sp:sp})}
  Object.keys(cnt).forEach(function(sp){var im=new THREE.InstancedMesh(lgpFishGeo(sp),VMAT||(VMAT=new THREE.MeshLambertMaterial({vertexColors:true})),cnt[sp]);im.frustumCulled=false;im.userData.n=0;g.add(im);IM[sp]=im});
  F.forEach(function(f,i){var C=LGP.SP[f.sp];f.im=IM[f.sp];f.k=f.im.userData.n++;f.sc=C[4]*1.7*(.8+.4*rs(i+7));f.ph=rs(i)*6.28;f.v=.05+rs(i+3)*.06;f.dir=rs(i+17)>.5?1:-1;
    f.rx=LGC.A*(.15+.55*rs(i+5));f.rz=LGC.B*(.15+.5*rs(i+9));f.cx=LGC.cx+(rs(i+11)-.5)*LGC.A*.5;f.cz=LGC.cy+(rs(i+13)-.5)*LGC.B*.5;f.y=-.4+rs(i+15)*.08});
  var jf=new THREE.Mesh(lgpFishGeo('lambari'),VMAT);jf.visible=false;g.add(jf);var jt={t0:-99,x:0,z:0};
  var spl=new THREE.InstancedMesh(box,mat(0xeefaff),8);spl.frustumCulled=false;g.add(spl);
  var last={};
  (PZ.an=PZ.an||[]).push(function(ts){var t=ts/1000;
    F.forEach(function(f,i){var a=f.ph+t*f.v*f.dir,x=f.cx+Math.cos(a)*f.rx,z=f.cz+Math.sin(a*1.3)*f.rz;
      if(!lgWater(Math.floor(x),Math.floor(z))){var L=last[i];if(L){x=L[0];z=L[1]}}else last[i]=[x,z];
      var dx=-Math.sin(a)*f.rx*f.dir,dz=Math.cos(a*1.3)*1.3*f.rz*f.dir;
      DNO.position.set(x,f.y+.01*Math.sin(t*2+i)-f.sc,z);DNO.rotation.set(0,Math.atan2(-dz,dx)+.18*Math.sin(t*8+i*2),0);DNO.scale.setScalar(f.sc);DNO.updateMatrix();f.im.setMatrixAt(f.k,DNO.matrix)});
    DNO.rotation.set(0,0,0);Object.keys(IM).forEach(function(k){IM[k].instanceMatrix.needsUpdate=true});
    /* um peixe pula de vez em quando */
    if(t-jt.t0>5+rs(Math.floor(t))*4){for(var q=0;q<20;q++){var cx=LGC.cx+(rs(t+q)-.5)*LGC.A*1.4,cz=LGC.cy+(rs(t+q+9)-.5)*LGC.B*1.4;if(lgWater(Math.floor(cx),Math.floor(cz))&&lgDepth(Math.floor(cx),Math.floor(cz))>.4){jt={t0:t,x:cx,z:cz};break}}}
    var u=(t-jt.t0)/.9;
    if(u>=0&&u<=1){jf.visible=true;jf.position.set(jt.x+u*.6,.1+Math.sin(u*Math.PI)*.55,jt.z);jf.rotation.set(0,0,-(u-.5)*2.2);jf.scale.setScalar(.32)}else jf.visible=false;
    for(var s2=0;s2<8;s2++){var uu=(t-jt.t0-.85)/.6,an=s2/8*6.28;if(uu>0&&uu<1){DNO.position.set(jt.x+.6+Math.cos(an)*uu*.35,.1+Math.sin(uu*3.14)*.18,jt.z+Math.sin(an)*uu*.35);DNO.scale.setScalar(.05)}else DNO.scale.setScalar(.0001);DNO.updateMatrix();spl.setMatrixAt(s2,DNO.matrix)}
    spl.instanceMatrix.needsUpdate=true;
    if(PZ.on&&PZ.area==='lagoa'){var inZ=S.py>PH-2.4&&S.px>21.5&&S.px<24.5;if(!inZ)LGX.arm=true;else if(LGX.arm){LGX.arm=false;try{pzMsg('🏡 Voltando para a fazenda…')}catch(e){}setTimeout(function(){try{pzLeave()}catch(e){}},0)}}
    boat.position.y=LGWS+.04+.02*Math.sin(t*1.3);boat.rotation.z=.03*Math.sin(t*1.1);
  });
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
    if(PZ.area==='lagoa'&&F.st!=='cast')by+=LGWS;
    F.bob.position.set(bx,by,bz);fshSetLine(F.line,tx,ty,tz,bx,by+.1,bz,sag);
    F.line.material.color.setHex(F.st==='reel'&&F.T>.7?0xff7766:0xffffff);
  }
  /* linhas dos outros jogadores */
  Object.keys(PZ.av).forEach(function(id){
    var a=PZ.av[id],f=a.fs;
    if(!f||f.s<1){if(a.fsO){a.fsO.line.visible=a.fsO.bob.visible=false}return}
    if(!a.fsO){a.fsO={line:fshLine(),bob:fshBob()};F.g.add(a.fsO.line);F.g.add(a.fsO.bob)}
    var o=a.fsO,by2=.03+(f.s===2?-.06*Math.abs(Math.sin(now/70)):Math.sin(now/600)*.015);
    o.line.visible=o.bob.visible=true;o.bob.position.set(f.x,by2+(PZ.area==='lagoa'?LGWS:0),f.y);
    fshSetLine(o.line,a.x,1.15,a.y,f.x,by2+.1,f.y,.3);
  });
  try{fshRodPost(ts)}catch(e){reportErr(e)}
  fshBubble();
}
function fshRipple(x,z,now,per,sc){var u=(now%per)/per;FSH.rip.position.set(x,PZ.area==='lagoa'?LGWS+.012:.035,z);FSH.rip.scale.setScalar((.6+u*1.6)*sc);FSH.rip.material.opacity=.6*(1-u)}
function fshPeer(a,p){var f=p.fs;a.fs=(f&&typeof f==='object'&&+f.s>0)?{x:+f.x||0,y:+f.y||0,s:+f.s|0,r:typeof f.r==='string'?f.r:'bambu',f:typeof f.f==='string'?f.f:''}:null}
function fshPres(){
  var F=FSH,s=F.pega?3:(F.st==='cast'||F.st==='wait'?1:(F.st==='bite'||F.st==='reel'?2:0)),o={x:Math.round(F.tx*10)/10,y:Math.round(F.ty*10)/10,s:s,r:(F.d&&F.d.rod)||'bambu'};
  if(F.pega)o.f=F.pega.sp;mpPres({fs:o});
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