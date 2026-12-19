/* ===== estruturas da praça em voxels (mesmo estilo dos outros modelos) ===== */
var PZV={};
function pzVoxGrid(nx,ny,nz){
  var a=new Uint8Array(nx*ny*nz),V={nx:nx,ny:ny,nz:nz,a:a};
  V.set=function(x,y,z,c){if(x>=0&&y>=0&&z>=0&&x<nx&&y<ny&&z<nz)a[(y*nz+z)*nx+x]=c};
  V.box=function(x0,y0,z0,x1,y1,z1,c){for(var y=y0;y<y1;y++)for(var z=z0;z<z1;z++)for(var x=x0;x<x1;x++)V.set(x,y,z,c)};
  return V;
}
function pzVoxGeo(V,pal,S){
  var n=[V.nx,V.ny,V.nz],a=V.a,P=[],N=[],C=[],I=[],nv=0,col=pal.map(function(c){return[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]});
  function get(x,y,z){return(x<0||y<0||z<0||x>=n[0]||y>=n[1]||z>=n[2])?0:a[(y*n[2]+z)*n[0]+x]}
  for(var ax=0;ax<3;ax++){
    var ua=(ax+1)%3,va=(ax+2)%3,nu=n[ua],nw=n[va];
    for(var sg=-1;sg<=1;sg+=2){
      for(var pl=0;pl<n[ax];pl++){
        var mask=new Int32Array(nu*nw),any=0,u,v,k,j,AOK=window.VXAO!==false;
        for(v=0;v<nw;v++)for(u=0;u<nu;u++){
          var p=[0,0,0];p[ax]=pl;p[ua]=u;p[va]=v;
          var c=get(p[0],p[1],p[2]);
          if(c){p[ax]+=sg;if(!get(p[0],p[1],p[2])){
            var ao=0;   /* sombra nos 4 cantos desta face (vizinhos na frente dela); faces só se juntam com cantos iguais */
            if(AOK)for(var cc=0;cc<4;cc++){var du=(cc===1||cc===2)?1:-1,dv=cc>=2?1:-1,q1=p.slice(),q2=p.slice(),q3=p.slice();q1[ua]+=du;q2[va]+=dv;q3[ua]+=du;q3[va]+=dv;
              var s1=get(q1[0],q1[1],q1[2])?1:0,s2=get(q2[0],q2[1],q2[2])?1:0,lv=(s1&&s2)?3:s1+s2+(get(q3[0],q3[1],q3[2])?1:0);ao|=lv<<(cc*2)}
            mask[v*nu+u]=c|(ao<<8);any=1}}
        }
        if(!any)continue;
        for(v=0;v<nw;v++)for(u=0;u<nu;u++){
          var c0=mask[v*nu+u];if(!c0)continue;
          var w=1,h=1,ok=true;
          while(u+w<nu&&mask[v*nu+u+w]===c0)w++;
          while(v+h<nw&&ok){for(k=0;k<w;k++)if(mask[(v+h)*nu+u+k]!==c0){ok=false;break}if(ok)h++}
          for(j=0;j<h;j++)for(k=0;k<w;k++)mask[(v+j)*nu+u+k]=0;
          var plane=pl+(sg>0?1:0),us=[u,u+w,u+w,u],vs=[v,v,v+h,v+h],ord=sg>0?[0,1,2,3]:[3,2,1,0],cl=col[(c0&255)-1],aoc=c0>>8;
          for(k=0;k<4;k++){
            var jj=ord[k],q=[0,0,0];q[ax]=plane;q[ua]=us[jj];q[va]=vs[jj];
            P.push((q[0]-n[0]/2)*S,q[1]*S,(q[2]-n[2]/2)*S);
            var nn=[0,0,0];nn[ax]=sg;N.push(nn[0],nn[1],nn[2]);var km=VXAOL[(aoc>>(jj*2))&3];C.push(cl[0]*km,cl[1]*km,cl[2]*km);
          }
          I.push(nv,nv+1,nv+2,nv,nv+2,nv+3);nv+=4;
        }
      }
    }
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);
  return g;
}
/* cada modelo: tamanho em tiles (w×h, de frente para +Z) e função que desenha os voxels (16 voxels = 1 tile) */
var PZS={
  igreja:{w:6,h:6,ny:100,pal:[0xefe3c8,0xbdb4a2,0xb04a36,0x55657a,0x6a4126,0x78bfe6,0x2e2a2a,0xf0c14b,0xfaf6ec,0xa03e2c,0xd8ccb0],draw:function(V){
    var WL=1,ST=2,RF=3,SP=4,WD=5,GL=6,DK=7,GD=8,TR=9,RF2=10,SH=11,x,y,z,k;
    V.box(22,0,6,74,3,74,ST);                    /* base da nave */
    V.box(24,3,8,72,26,72,WL);                    /* nave */
    V.box(30,0,62,66,3,94,ST);                    /* base da torre */
    V.box(32,3,64,64,64,92,WL);                   /* torre */
    V.box(72,3,22,86,16,46,WL);V.box(70,0,20,88,3,48,ST);V.box(72,16,22,86,18,46,RF2);  /* sacristia */
    for(k=0;k<26;k++){var x0=21+k,x1=75-k;if(x1-x0<2)break;V.box(x0,26+k,6,x1,27+k,74,k%2?RF:RF2)}  /* telhado da nave */
    V.box(22,26,6,26,28,74,SH);V.box(70,26,6,74,28,74,SH);  /* beiral */
    for(z=16;z<=56;z+=14){                        /* janelas laterais */
      V.box(24,8,z-1,25,24,z+7,TR);V.box(24,10,z,25,22,z+6,GL);V.box(24,22,z+1,25,23,z+5,GL);
      V.box(71,8,z-1,72,24,z+7,TR);V.box(71,10,z,72,22,z+6,GL);V.box(71,22,z+1,72,23,z+5,GL);
    }
    /* fachada da torre (plano z=91) */
    V.box(41,3,91,55,21,92,ST);V.box(43,3,91,53,17,92,WD);V.box(44,17,91,52,18,92,WD);V.box(45,18,91,51,19,92,WD);V.box(46,19,91,50,20,92,WD);
    V.box(47,3,91,48,19,92,SH);
    V.box(38,0,92,58,2,96,ST);V.box(40,2,92,56,3,94,ST);   /* degraus */
    for(y=24;y<=36;y++)for(x=42;x<=54;x++){var dx=x-48,dy=y-30,d2=dx*dx+dy*dy;if(d2<=40)V.set(x,y,91,d2<=22?GL:TR)}   /* rosácea */
    V.box(47,25,91,49,36,92,TR);V.box(43,29,91,53,31,92,TR);
    V.box(31,38,63,65,41,93,ST);                  /* cornija */
    V.box(31,3,63,33,64,65,ST);V.box(63,3,63,65,64,65,ST);V.box(31,3,90,33,64,92,ST);V.box(63,3,90,65,64,92,ST);   /* quinas */
    V.box(40,44,91,56,58,92,DK);V.box(44,58,91,52,60,92,DK);   /* campanário: frente */
    V.box(32,44,72,33,58,84,DK);V.box(32,58,74,33,60,82,DK);V.box(63,44,72,64,58,84,DK);V.box(63,58,74,64,60,82,DK);
    V.box(30,62,62,66,65,94,ST);                  /* aba da torre */
    for(k=0;k<18;k++){var a0=30+k,a1=66-k,z0=62+k,z1=94-k;if(a1-a0<2||z1-z0<2)break;V.box(a0,65+k,z0,a1,66+k,z1,SP)}   /* flecha */
    V.box(47,78,77,49,96,79,GD);V.box(44,88,77,52,90,79,GD);   /* cruz */
  }},
  coreto:{w:4,h:4,ny:80,pal:[0xbdb4a2,0xc79a63,0xf6f1e7,0xb5483a,0xe8dccb,0xf0c14b,0x9a3b2b,0xa03e2c],draw:function(V){
    var ST=1,WD=2,WH=3,RF=4,CR=5,GD=6,DR=7,k,x,z,i,j;
    V.box(2,0,2,62,4,62,ST);V.box(6,4,6,58,5,58,WD);V.box(22,0,60,42,2,64,ST);V.box(24,2,58,40,4,62,ST);
    var P=[8,30,52];
    for(i=0;i<3;i++)for(j=0;j<3;j++){if(i===1&&j===1)continue;V.box(P[i]-1,5,P[j]-1,P[i]+3,7,P[j]+3,CR);V.box(P[i],7,P[j],P[i]+2,36,P[j]+2,WH);V.box(P[i]-1,36,P[j]-1,P[i]+3,38,P[j]+3,CR)}
    V.box(10,8,8,52,11,10,WH);V.box(8,8,10,10,11,52,WH);V.box(52,8,10,54,11,52,WH);   /* guarda-corpo (frente aberta no meio) */
    V.box(10,8,52,24,11,54,WH);V.box(40,8,52,52,11,54,WH);
    for(k=0;k<28;k++){var a0=0+k,a1=64-k;if(a1-a0<4)break;V.box(a0,38+k,a0,a1,39+k,a1,k%2?RF:DR)}
    V.box(0,36,0,64,38,64,DR);
    V.box(28,66,28,36,72,36,WH);V.box(30,72,30,34,74,34,RF);V.box(31,74,31,33,78,33,GD);
  }},
  barraca:{w:3,h:2,ny:42,pal:[0x7a4f2c,0xc99a62,0xf6f1e7,0xd8d0c0,0xd94b3d,0xe8a23a,0x7cb342,0xf4d03f,0x4a90d9,0x4a2f19,0xb88a55,0xd6ab74],draw:function(V,vr){
    var WD=1,WL=2,WH=3,AW=[5,9,7,6][vr%4],A2=3,x,z,y,k,h;
    var GO=[[5,8,7],[8,6,5],[7,5,6],[6,8,5]][vr%4];
    V.box(2,0,2,6,33,6,WD);V.box(42,0,2,46,33,6,WD);V.box(2,0,26,6,27,30,WD);V.box(42,0,26,46,27,30,WD);
    V.box(4,0,2,44,26,4,WL);                      /* fundo */
    /* tábuas horizontais em três tons de madeira, dos dois lados do fundo */
    for(y=0;y<26;y+=3){k=[WL,11,12,WL,12,11][(y/3)%6];V.box(4,y,2,44,Math.min(26,y+3),4,k);V.box(4,y,2,44,y+1>26?26:y+1,4,k)}
    for(y=2;y<26;y+=3)V.box(4,y,2,44,y+1,4,11);
    V.box(6,0,20,42,11,28,WD);V.box(4,11,18,44,13,30,WL);   /* balcão */
    for(y=0;y<11;y+=3){k=[12,WD,12,WD][(y/3)%4];V.box(6,y,27,42,Math.min(11,y+3),28,k)}
    V.box(8,13,3,40,15,8,WD);                      /* prateleira */
    for(k=0;k<4;k++)V.box(10+k*8,15,4,15+k*8,19,7,GO[k%3]);
    for(k=0;k<3;k++){x=8+k*12;V.box(x,13,20,x+10,17,26,WL);V.box(x+1,17,21,x+9,19,25,GO[k])}   /* caixas com frutas */
    for(z=0;z<32;z++){y=33-Math.floor(z*7/32);for(x=0;x<48;x++){var cc=Math.floor(x/6)%2?A2:AW;V.set(x,y,z,cc);V.set(x,y-1,z,cc)}}   /* toldo listrado */
    for(x=0;x<48;x++){h=(Math.floor(x/6)%2)?4:6;for(y=27-h;y<=27;y++)V.set(x,y,31,Math.floor(x/6)%2?A2:AW)}   /* babado */
  }}
};
function pzVoxModel(kind,vr){
  var key=kind+(vr||0);if(PZV[key])return PZV[key];
  var D=PZS[kind],V=pzVoxGrid(D.w*16,D.ny,D.h*16);D.draw(V,vr||0);
  return PZV[key]=pzVoxGeo(V,D.pal,1/16);
}
function pzStruct(kind,x,y,r,vr){
  var D=PZS[kind],w=(r%2)?D.h:D.w,h=(r%2)?D.w:D.h;
  if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
  var m=new THREE.Mesh(pzVoxModel(kind,vr),VMAT);m.castShadow=true;m.receiveShadow=true;
  var g=new THREE.Group();g.add(m);g.rotation.y=-(r||0)*Math.PI/2;g.position.set(x+w/2,0,y+h/2);PZ.g.add(g);
  for(var i=0;i<w;i++)for(var j=0;j<h;j++)PZ.solid[(y+j)*PW+x+i]=1;
  return g;
}
function pzPutF(id,x,y,r){   /* enfeite que só entra se o lugar estiver livre e não for caminho */
  var o=fp({id:id,x:x,y:y,r:r||0});
  for(var i=0;i<o.w;i++)for(var j=0;j<o.h;j++){var tx=x+i,ty=y+j;if(tx<0||ty<0||tx>=PW||ty>=PH||PZ.solid[ty*PW+tx]||pzTile(tx,ty)!==0)return null}
  return pzPut(id,x,y,r);
}
function pzPut(id,x,y,r,solid){
  var d={id:id,x:x,y:y,r:r||0},o=fp(d),g=offWrap(id,decoMesh(id,d));
  try{g.traverse(function(n){var u=n.userData;if(!u)return;if(u.an){(PZ.an=PZ.an||[]).push(u.an)}if(u.lamp){(PZ.lamps=PZ.lamps||[]).push({mat:u.lamp.mat,x:x+o.w/2,y:u.lamp.y,z:y+o.h/2,ph:((x*7+y*13)%17)*.37})}})}catch(e){}
  g.rotation.y=-(d.r||0)*Math.PI/2;g.scale.setScalar(SCL(id));g.position.set(x+o.w/2,0,y+o.h/2);PZ.g.add(g);
  if(solid!==false)for(var i=0;i<o.w;i++)for(var j=0;j<o.h;j++)PZ.solid[(y+j)*PW+x+i]=1;
  return d;
}
/* estrutura de voxel em escala maior (igreja, coreto, barracas no tamanho certo para o personagem); hitbox acompanha o tamanho */
function pzStructK(kind,x,y,r,k,vr){
  var D=PZS[kind],w0=(r%2)?D.h:D.w,h0=(r%2)?D.w:D.h,w=Math.ceil(w0*k),h=Math.ceil(h0*k);
  if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
  var m=new THREE.Mesh(pzVoxModel(kind,vr),VMAT);m.castShadow=true;m.receiveShadow=true;
  var g=new THREE.Group();g.add(m);g.rotation.y=-(r||0)*Math.PI/2;g.scale.setScalar(k);g.position.set(x+w/2,0,y+h/2);PZ.g.add(g);
  for(var i=0;i<w;i++)for(var j=0;j<h;j++)PZ.solid[(y+j)*PW+x+i]=1;
  return g;
}
/* construção da fazenda em tamanho maior (moinho, padaria, queijaria...), com as animações dela */
function pzPutK(id,x,y,r,k){
  var d={id:id,x:x,y:y,r:r||0},o=fp(d),W=Math.ceil(o.w*k),H=Math.ceil(o.h*k),m0=MILLBL.length,g=offWrap(id,decoMesh(id,d));
  MILLBL.splice(m0).forEach(function(b,i){var z0=b.rotation.z;(PZ.an=PZ.an||[]).push(function(ts){b.rotation.z=z0+ts/1000*.6})});
  try{g.traverse(function(n){var u=n.userData;if(u&&u.an)(PZ.an=PZ.an||[]).push(u.an)})}catch(e){}
  g.rotation.y=-(d.r||0)*Math.PI/2;g.scale.setScalar(SCL(id)*k);g.position.set(x+W/2,0,y+H/2);PZ.g.add(g);
  for(var i=0;i<W;i++)for(var j=0;j<H;j++)PZ.solid[(y+j)*PW+x+i]=1;
  return d;
}
/* matinhos e moitas na grama (só onde é grama livre, longe dos caminhos) */
function pzGrass(g){
  dnInit();var x,y,T=[[],[],[]],B=[[],[],[]],TC=[0x5aa83a,0x6cbd45,0x4a9632],BC=[0x4f9a35,0x5fae3f,0x3f8a2e];
  for(y=1;y<PH-1;y++)for(x=1;x<PW-1;x++){if(pzTile(x,y)!==0||PZ.solid[y*PW+x])continue;var h=thash(x*17+5,y*31+9)>>>0;
    if(h%100<22)for(var q=0;q<5;q++){var hh=h>>>(q*3);T[(hh>>>1)%3].push([x+.2+((hh>>>2)&7)/10,y+.2+((hh>>>5)&7)/10,.14+((hh>>>8)&3)*.05])}
    else if(h%100<27){var s=.28+((h>>>6)&3)*.05;[[0,0,1],[-.2,.1,.8],[.2,-.08,.82],[0,0,.7]].forEach(function(o,k){B[k%3].push([x+.5+o[0],y+.5+o[1],s*o[2],k===3])})}}
  T.forEach(function(L,c){if(!L.length)return;var m=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:TC[c]}),L.length);
    L.forEach(function(t,k){DNO.position.set(t[0],t[2]/2,t[1]);DNO.scale.set(.05,t[2],.05);DNO.rotation.set(((k*7)%5-2)*.12,0,((k*3)%5-2)*.12);DNO.updateMatrix();m.setMatrixAt(k,DNO.matrix)});DNO.rotation.set(0,0,0);g.add(m)});
  B.forEach(function(L,c){if(!L.length)return;var m=new THREE.InstancedMesh(DNG.box,new THREE.MeshLambertMaterial({color:BC[c]}),L.length);
    L.forEach(function(b,k){DNO.position.set(b[0],b[3]?b[2]*1.05:b[2]*.45,b[1]);DNO.scale.set(b[2],b[2]*.8,b[2]);DNO.updateMatrix();m.setMatrixAt(k,DNO.matrix)});g.add(m)});
}
function pzBuild(){
  if(PZ.g)return;
  var g=PZ.g=new THREE.Group();scene.add(g);PZ.solid=new Uint8Array(PW*PH);PZ.benches=[];
  var tx=new THREE.CanvasTexture(pzGroundCanvas());tx.magFilter=THREE.NearestFilter;
  var gr=new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),new THREE.MeshLambertMaterial({map:tx}));
  gr.rotation.x=-Math.PI/2;gr.position.set(PW/2,0,PH/2);gr.receiveShadow=true;gr.renderOrder=-10;gr.material.depthWrite=false;g.add(gr);
  var bd=mesh(new THREE.BoxGeometry(PW+.4,.3,PH+.4),0x8a5a33,PW/2,-.16,PH/2);bd.renderOrder=-11;bd.material.depthWrite=false;g.add(bd);
  var T=['arvore','pinheiro','cerejeira','arvore','pinheiro'],x,y,C=PZC;
  /* igreja grande no norte (1,8x) e coreto grande no largo leste */
  pzStructK('igreja',23,2,0,1.8);
  pzStructK('coreto',45,22,3,1.6);
  /* feira: barracas maiores dos dois lados da rua da feira */
  [[3,7,3,0],[3,12,3,1],[3,17,3,2],[3,29,3,3],[12,7,1,1],[12,12,1,2],[12,29,1,0],[12,37,1,3],[3,37,3,1]].forEach(function(b){pzStructK('barraca',b[0],b[1],b[2],1.45,b[3])});
  /* construções que dão vida: moinho girando, padaria com forno e fumaça, queijaria */
  pzPutK('moinho',4,1,0,1.6);pzPutK('padaria',40,3,0,1.4);pzPutK('queijaria',47,31,0,1.3);pzPutK('padaria',16,38,0,1.2);
  /* chafariz grande no meio da praça */
  var fo=pzPutK('fonte',C.x-2,C.y-2,0,3);
  /* bancos em volta da praça, virados para o chafariz, e ao longo das avenidas */
  /* bancos só nas extremidades da praça: fileiras retas na borda de cada lado, viradas para o chafariz */
  var a,an,BN=[];
  [-5,-4,-3,2,3,4].forEach(function(d){BN.push([C.x+d,C.y-9,0],[C.x+d,C.y+8,2])});
  [-6,-5,-4,3,4,5].forEach(function(d){BN.push([C.x-9,C.y+d,3],[C.x+8,C.y+d,1])});
  /* cada fileira entra junta (reta) até todos os bancos dela ficarem em cima dos ladrilhos */
  [0,1,2,3].forEach(function(side){var R=BN.filter(function(b){return b[2]===side}),dx=side===3?1:side===1?-1:0,dy=side===0?1:side===2?-1:0;
    for(var q=0;q<8&&R.some(function(b){return pzTile(b[0],b[1])!==1});q++)R.forEach(function(b){b[0]+=dx;b[1]+=dy});
    R.forEach(function(b){if(pzTile(b[0],b[1])===1&&!PZ.solid[b[1]*PW+b[0]])PZ.benches.push(pzPut('banco',b[0],b[1],b[2]))})});
  /* lampiões nas avenidas e em volta da praça */
  for(y=17;y<PH-2;y+=4){pzPutF('lampiao',26,y,0);pzPutF('lampiao',31,y,0)}
  for(x=5;x<54;x+=5){pzPutF('lampiao',x,C.y-3,0);pzPutF('lampiao',x,C.y+2,0)}
  for(a=0;a<10;a++){an=a/10*Math.PI*2;pzPutF('lampiao',Math.round(C.x-.5+Math.cos(an)*10),Math.round(C.y-.5+Math.sin(an)*10),0)}
  /* cantinhos: piqueniques, poço, carrinhos e canteiros */
  [['piquenique',36,30],['piquenique',39,33],['piquenique',20,31],['poco',35,16],['carrinho',8,25],['barril',16,8],['feno',16,14],['caixotes',2,24],['aboboras',16,30],['bebedouro',42,16],['espantalho',52,12],['carrinho',37,10],['barril',38,15],['caixotes',39,9]].forEach(function(p){pzPutF(p[0],p[1],p[2],0)});
  var FL=['tulipas','rosas','lavanda','girassol','margarida','flores'];
  for(a=0;a<24;a++){an=a/24*Math.PI*2+.13;pzPutF(FL[a%6],Math.round(C.x-.5+Math.cos(an)*11.5),Math.round(C.y-.5+Math.sin(an)*11.5),0)}
  [[22,12],[35,12],[21,16],[36,16],[44,20],[53,20],[44,31],[53,31],[18,20],[40,20],[18,30],[40,30],[6,40],[22,40],[34,40],[50,40]].forEach(function(p,i){pzPutF(FL[i%6],p[0],p[1],0)});
  /* árvores só nas bordas do fundo (norte e oeste); na frente, cerca baixa, com a entrada ao sul */
  var TR=[];function tree(id,x,y){if(TR.some(function(q){return Math.hypot(q[0]-x,q[1]-y)<2.4}))return;var d=pzPutF(id,x,y,0);if(d){TR.push([x,y]);var m=PZ.g.children[PZ.g.children.length-1];m.scale.multiplyScalar(1.7+((x*7+y*3)%5)*.08)}}
  for(x=0;x<PW;x++)tree(T[thash(x,1)%5],x,0);for(y=1;y<PH-1;y++)tree(T[thash(3,y)%5],0,y);
  [[20,2],[37,2],[18,6],[44,9],[2,22],[6,32],[19,10],[49,2],[55,6]].forEach(function(p,i){tree(T[(i+1)%5],p[0],p[1])});
  for(x=1;x<PW-1;x++)if(x<26||x>31)pzPut('cerca',x,PH-1,0);
  for(y=1;y<PH-1;y++)pzPut('cerca',PW-1,y,1);
  [[0,-.25,0],[1,0,-.25]].forEach(function(c){pzPut('cerca',PW-1,PH-1,c[0],false);var m=PZ.g.children[PZ.g.children.length-1];m.scale.x*=.5;m.position.x+=c[1];m.position.z+=c[2]});
  pzGrass(g);
  /* NPCs começam em lugares livres da praça */
  try{Object.keys(MQNPC).forEach(function(id,i){var N=MQNPC[id];for(var q=0;q<60;q++){var px=3+Math.floor(Math.random()*(PW-6)),py=3+Math.floor(Math.random()*(PH-6));if(!PZ.solid[py*PW+px]&&pzTile(px,py)){N.x=px+.5;N.y=py+.5;break}}})}catch(e){}
}
function pzSolid(x,y){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=PW||y>=PH)return true;return PZ.solid[y*PW+x]===1}
function pzHit(x,y){var r=.2;return pzSolid(x-r,y-r)||pzSolid(x+r,y-r)||pzSolid(x-r,y+r)||pzSolid(x+r,y+r)}
function pzPath(sx,sy,tx,ty){
  var s0=Math.floor(sx),s1=Math.floor(sy),t0=Math.floor(tx),t1=Math.floor(ty);
  if(pzSolid(t0,t1))return null;
  var N=PW*PH,prev=new Int16Array(N).fill(-2),st=s1*PW+s0,q=[st],qi=0,goal=t1*PW+t0,found=false,D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  if(st<0||st>=N)return null;
  prev[st]=-1;
  while(qi<q.length){
    var c=q[qi++];if(c===goal){found=true;break}
    var cx=c%PW,cy=(c/PW)|0;
    for(var k=0;k<8;k++){
      var nx=cx+D[k][0],ny=cy+D[k][1];if(pzSolid(nx,ny))continue;
      if(D[k][0]&&D[k][1]&&(pzSolid(cx+D[k][0],cy)||pzSolid(cx,cy+D[k][1])))continue;
      var ni=ny*PW+nx;if(prev[ni]!==-2)continue;prev[ni]=c;q.push(ni);
    }
  }
  if(!found)return null;
  var out=[],c2=goal;while(c2!==-1){out.push({x:(c2%PW)+.5,y:((c2/PW)|0)+.5});c2=prev[c2]}
  out.reverse();out.shift();
  if(out.length)out[out.length-1]={x:tx,y:ty};else out=[{x:tx,y:ty}];
  return out;
}

/* ---- dados dos outros jogadores: nunca confiar, sempre validar ---- */
function pzNum(v,lo,hi){v=+v;return isFinite(v)?Math.min(hi,Math.max(lo,v)):null}
var PZBAD=new RegExp('['+[0,31,127,159,8203,8207,8232,8238,8288,8303,65279].reduce(function(a,c,k,arr){return k%2?a+String.fromCharCode(arr[k-1])+'-'+String.fromCharCode(c):a},'')+']','g');
function pzClean(t,n){return Array.from(String(t==null?'':t).replace(PZBAD,'').replace(/\s+/g,' ').trim()).slice(0,n).join('')}
function pzHRs(h,g){
  h=h&&typeof h==='object'?h:{};var d=HAIRDEF[g],f=h.fc&&typeof h.fc==='object'?h.fc:{};
  function pk(l,k,df){return l.some(function(a){return a[0]===f[k]})?f[k]:df}
  return {s:HSTY.indexOf(h.s)>-1?h.s:d.s,c:HCOLS.some(function(c){return c[0]===h.c})?h.c:d.c,m:HMUS.indexOf(h.m)>-1?h.m:null,
    fc:{sk:pk(FSK,'sk','padrao'),e:pk(FEY,'e','padrao'),ec:pk(FEC,'ec','padrao'),br:pk(FBR,'br','padrao'),mo:pk(FMO,'mo','padrao'),dt:pk(FDX,'dt','padrao'),bd:pk(FBD,'bd','nenhuma')}};
}
function pzEqs(e){
  var o={},n=0;if(!e||typeof e!=='object')return o;
  Object.keys(e).forEach(function(k){if(n>=16||!/^[a-z_]{1,16}$/.test(k))return;var v=e[k];if(typeof v==='string'&&/^[a-z0-9_]{1,40}$/.test(v)){o[k]=v;n++}});
  return o;
}

/* ---- avatares e etiquetas ---- */
function pzNewEl(me){
  var el=document.createElement('div');el.className='pzn'+(me?' me':'');
  var sp=document.createElement('span');el.appendChild(sp);
  var st=document.createElement('div');st.className='pzs';el.appendChild(st);
  document.getElementById('pzl').appendChild(el);return el;
}
function pzNewAv(id){return {id:id,el:pzNewEl(false),R:null,key:'',x:0,y:0,tx:0,ty:0,yaw:0,yt:0,ph:0,wk:0,t:0,sw:0,sit:-1,init:0,n:'',h:2,bub:null,bubUntil:0,ei:0,ek:null,si:0,sk:null}}
function pzFree(a){
  if(a.R){(a.R.root.parent||PZ.g).remove(a.R.root);a.R.root.traverse(function(o){if(o.isMesh&&o.geometry)o.geometry.dispose()});a.R=null}
}
function pzRemoveAv(id){var a=PZ.av[id];if(!a)return;pzFree(a);if(a.el.parentNode)a.el.parentNode.removeChild(a.el);delete PZ.av[id]}
function pzRig(a,p){
  var g=p.g==='m'?'m':'f',hr=pzHRs(p.hr,g),eq=pzEqs(p.eq),key=g+JSON.stringify(hr)+JSON.stringify(eq);
  if(a.R&&a.key===key)return;
  pzFree(a);a.key=key;
  try{
    a.R=vxRig(g,vxHR(hr),eq,VXMAT);(a.cont||PZ.g).add(a.R.root);
    var b=new THREE.Box3().setFromObject(a.R.root);a.h=Math.max(1.5,b.max.y)+.1;
  }catch(e){a.R=null;reportErr(e)}
}
function pzShowBubble(a,t){
  if(!t)return;var st=a.el.querySelector('.pzs');
  if(!a.bub){a.bub=document.createElement('div');a.bub.className='pzb';st.appendChild(a.bub)}
  a.bub.textContent=t.length>72?t.slice(0,70)+'…':t;a.bubUntil=performance.now()+6500;
}
function pzShowEmote(a,e){
  var st=a.el.querySelector('.pzs'),d=document.createElement('div');d.className='pze';d.textContent=e;st.insertBefore(d,st.firstChild);
  setTimeout(function(){if(d.parentNode)d.parentNode.removeChild(d)},2400);
}
function pzSyncPeers(){
  var seen={};
  MPT.peers.forEach(function(pe){
    var p=pe.p;if(pe.me||!p||p.pz!==1)return;
    if((p.ar==='lagoa'?'lagoa':'praca')!==PZ.area)return;
    var x=pzNum(p.x,0,PW),y=pzNum(p.y,0,PH);if(x===null||y===null)return;
    var a=PZ.av[pe.id],fresh=!a;if(fresh){a=PZ.av[pe.id]=pzNewAv(pe.id);a.ek=p.em&&typeof p.em==='object'?p.em.k:null;a.sk=p.sy&&typeof p.sy==='object'?p.sy.k:null}seen[pe.id]=1;
    a.tx=x;a.ty=y;if(!a.init){a.x=x;a.y=y;a.init=1}
    a.fr=(typeof p.fr==='string'&&/^KHT-[A-Z2-9]{5}$/.test(p.fr))?p.fr:'';a.lv=(+p.lv>0)?Math.round(+p.lv):0;
    var nm=pzClean(p.n,14)||'Visitante';if(nm!==a.n){a.n=nm;a.el.firstChild.textContent=nm}if(fresh)pzLog('sys',null,nm+(PZ.area==='lagoa'?' chegou à lagoa':' entrou na praça'));
    pzRig(a,p);fshPeer(a,p);
    a.sit=(typeof p.s==='number'&&p.s>=0&&p.s<PZ.benches.length)?(p.s|0):-1;
    var em=p.em;if(em&&typeof em==='object'&&em.k!==a.ek){a.ek=em.k;if(PZE.indexOf(em.e)>-1)pzShowEmote(a,em.e)}
    var sy=p.sy;if(sy&&typeof sy==='object'&&sy.k!==a.sk){a.sk=sy.k;var st0=pzClean(sy.t,100);pzShowBubble(a,st0);if(st0)pzLog('msg',a.n||nm,st0)}
  });
  Object.keys(PZ.av).forEach(function(id){if(!seen[id]){var a0=PZ.av[id];pzLog('sys',null,((a0&&a0.n)||'Visitante')+(PZ.area==='lagoa'?' saiu da lagoa':' saiu da praça'));pzRemoveAv(id)}});
}
function pzAvFrame(a,ts,dt){
  var R=a.R;if(!R)return;
  var ox=a.x,oy=a.y,k=1-Math.exp(-dt*8),dx=a.tx-a.x,dy=a.ty-a.y;
  if(Math.hypot(dx,dy)>5){a.x=a.tx;a.y=a.ty}else{a.x+=dx*k;a.y+=dy*k}
  var mx=a.x-ox,mz=a.y-oy,dist=Math.hypot(mx,mz),walk=dt>0&&dist/dt>.45&&a.sit<0;
  if(walk)a.yt=Math.atan2(mx,mz);
  else if(a.sit>=0){var b=PZ.benches[a.sit];if(b)a.yt=-(b.r||0)*Math.PI/2}
  var dd=a.yt-a.yaw;dd=Math.atan2(Math.sin(dd),Math.cos(dd));a.yaw+=dd*(1-Math.exp(-dt*12));
  if(walk)a.ph=(a.ph+dist/VXU/(4*VXS0))%1;
  a.wk+=((walk?1:0)-a.wk)*(1-Math.exp(-dt*14));
  var pz=vxLerp(vxIdlePose(a.t),vxWalkPose(a.ph),a.wk);
  a.sw=a.sit>=0?Math.min(1,a.sw+dt/.38):Math.max(0,a.sw-dt/.3);
  if(a.sw>0)pz=vxLerp(pz,vxSitPose(a.t),vxSm(a.sw));
  var off=vxApply(R,pz);
  R.root.position.set(a.x,off*VXU,a.y);R.root.rotation.y=a.yaw;R.root.visible=true;
  if(a.fs||a.fsR){try{fshPosePeer(a,ts)}catch(e){}}   /* pescando: segura a vara */
}
function pzPlace(a,x,y,h,ts){
  var s=w2s(x,h,y),el=a.el;
  if(s.x<-80||s.x>innerWidth+80||s.y<-40||s.y>innerHeight+160){if(el.style.display!=='none')el.style.display='none';return}
  if(el.style.display==='none')el.style.display='';
  el.style.transform='translate('+s.x.toFixed(1)+'px,'+s.y.toFixed(1)+'px) translate(-50%,-100%)';
  if(a.bub&&performance.now()>a.bubUntil){if(a.bub.parentNode)a.bub.parentNode.removeChild(a.bub);a.bub=null}
}
function pzFx(ts){
  var i,t=ts/1000;
  if(PZ.an)for(i=PZ.an.length-1;i>=0;i--){try{PZ.an[i](ts)}catch(e){PZ.an.splice(i,1)}}
  var L=PZ.lamps||[],on=cfg('lamp')&&L.length;
  for(i=0;i<L.length;i++)L[i].mat.color.setScalar(on?1-(1-Math.min(1,.55+.45*lampFl(t,L[i].ph)))*.6:1);
  var cv=GL.cv;if(!cv||!GL.cx)return;
  /* sem bolinhas de luz desenhadas por cima da tela (atrasavam com a câmera e pesavam): o brilho fica nas próprias lâmpadas */
  if(GL.shown){GL.cx.clearRect(0,0,cv.width,cv.height);GL.shown=false}return;
  var cw=cv.clientWidth||innerWidth,ch=cv.clientHeight||innerHeight;
  if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
  GL.shown=true;GL.cx.clearRect(0,0,cv.width,cv.height);
  var r=renderer.domElement.getBoundingClientRect(),cr=cv.getBoundingClientRect(),sc=Math.max(1,ch/700);
  var proj=function(x,y,z){_v.set(x,y,z).project(cam);return[r.left-cr.left+(_v.x+1)/2*r.width,r.top-cr.top+(1-_v.y)/2*r.height]};
  lampDraw(GL.cx,t,L,1,proj,sc);
}
function pzLabels(ts){
  Object.keys(PZ.npc||{}).forEach(function(id){var a=PZ.npc[id];pzPlace(a,a.x,a.y,a.h+.05,ts)});
  Object.keys(PZ.av).forEach(function(id){var a=PZ.av[id];pzPlace(a,a.x,a.y,a.h+.05,ts)});
  var m=PZ.me;if(m){
    if(!m.h2&&VX.R){try{var b=new THREE.Box3().setFromObject(VX.R.root);m.h2=Math.max(1.5,b.max.y)+.1}catch(e){m.h2=2}}
    var py=SIT?.2:0;pzPlace(m,S.px,S.py,(m.h2||2)+.05-py*0,ts)}
}

/* ---- jogador local ---- */
function pzStand(){
  if(!SIT)return;
  var y=sitYaw(),cx=SIT.d.x+.5,cy=SIT.d.y+.5,sn=Math.sin(y),cs=Math.cos(y),C=[],i,a,r;
  [[.95,0],[.95,.8],[.95,-.8],[0,.95],[0,-.95],[-.95,0],[1.6,0],[1.6,.9],[1.6,-.9],[.95,1.6],[.95,-1.6]].forEach(function(o){C.push([cx+sn*o[0]+cs*o[1],cy+cs*o[0]-sn*o[1]])});
  for(r=1.2;r<=3.6;r+=.6)for(a=0;a<12;a++)C.push([cx+Math.cos(a/12*6.2832)*r,cy+Math.sin(a/12*6.2832)*r]);
  SIT=null;
  for(i=0;i<C.length;i++){if(!pzHit(C[i][0],C[i][1])){S.px=C[i][0];S.py=C[i][1];return}}
}
function pzBenchBusy(i){return MPT.peers.some(function(pe){return !pe.me&&pe.p&&pe.p.pz===1&&pe.p.s===i})}
function pzGoSit(i){
  var b=PZ.benches[i];if(!b)return;
  if(SIT&&SIT.d===b){pzStand();return}
  if(pzBenchBusy(i)){pzMsg('Este banco está ocupado.');return}
  if(SIT)pzStand();
  var yw=-(b.r||0)*Math.PI/2,C=[[b.x+.5+Math.sin(yw)*.95,b.y+.5+Math.cos(yw)*.95],[b.x+1.5,b.y+.5],[b.x-.5,b.y+.5],[b.x+.5,b.y+1.5],[b.x+.5,b.y-.5]],p=null,k;
  for(k=0;k<C.length&&!p;k++){if(!pzHit(C[k][0],C[k][1]))p=pzPath(S.px,S.py,C[k][0],C[k][1])}
  if(!p){pzMsg('Não dá para chegar nesse banco.');return}
  PZ.path=p;PZ.wsit=b;
}
function pzSit(b){
  var i=PZ.benches.indexOf(b);
  if(pzBenchBusy(i)){pzMsg('Este banco está ocupado.');return}
  startSit(b);
}
