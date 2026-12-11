/* ---------- cena 3D ---------- */
var wrap=document.getElementById('wrap');
var dark=matchMedia('(prefers-color-scheme:dark)').matches;
var renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;
wrap.appendChild(renderer.domElement);
var scene=new THREE.Scene();
scene.background=new THREE.Color(dark?0x1c2b45:0xbfe6f7);
var cam=new THREE.OrthographicCamera(-1,1,1,-1,-300,300);
cam.position.set(W/2+12,11,H/2+12);cam.lookAt(W/2,0,H/2);
scene.add(new THREE.AmbientLight(0xffffff,dark?.55:.75));
var sun=new THREE.DirectionalLight(0xfff2d0,dark?.5:.7);
sun.position.set(W/2+6,14,H/2+3);sun.target.position.set(W/2,0,H/2);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
var sc=sun.shadow.camera;sc.left=-12;sc.right=12;sc.top=12;sc.bottom=-12;
scene.add(sun,sun.target);
var Z=1,Zt=1,camAng=Math.PI/4,tgtAng=Math.PI/4,camF={x:W/2,z:H/2},panHold=false,dragMoved=false;
function applyZoom(){
  var w=wrap.clientWidth||innerWidth,h=wrap.clientHeight||innerHeight,a=w/h,s=Math.max(8.6,9.6/a)*Math.max(1,Math.min(1.45,(W+H)/24))*Z;
  cam.left=-s*a;cam.right=s*a;cam.top=s;cam.bottom=-s;cam.updateProjectionMatrix();
}
function resize(){
  var w=wrap.clientWidth||innerWidth,h=wrap.clientHeight||innerHeight;
  renderer.setSize(w,h,false);applyZoom();
}
function updateCam(){
  var ox=16.97*Math.cos(camAng),oz=16.97*Math.sin(camAng);
  cam.position.set(camF.x+ox,11,camF.z+oz);cam.lookAt(camF.x,0,camF.z);
  CAMDIR.set(ox,11,oz).normalize();
}
var RECENTER=false;
function camStep(dt,moving){
  camAng+=(tgtAng-camAng)*Math.min(1,dt*9);
  Z+=(Zt-Z)*Math.min(1,dt*10);
  if(moving){panHold=false;RECENTER=false}
  if(panHold)RECENTER=false;
  var rb=document.getElementById('recbtn');if(rb){var far=Math.hypot(camF.x-S.px,camF.z-S.py)>5&&(panHold||!(Z<.95||W+H>26||RECENTER));if(rb.hidden===far)rb.hidden=!far}
  if(!panHold){var k=Math.min(1,dt*6),fol=Z<.95||W+H>26||RECENTER,tx=fol?S.px:W/2,tz=fol?S.py:H/2;camF.x+=(tx-camF.x)*k;camF.z+=(tz-camF.z)*k}
  camF.x=Math.min(W,Math.max(0,camF.x));camF.z=Math.min(H,Math.max(0,camF.z));
  updateCam();applyZoom();
}
addEventListener('resize',resize);resize();

function mat(c){return new THREE.MeshLambertMaterial({color:c})}
function mesh(g,c,x,y,z){var m=new THREE.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m}
var outer=new THREE.Mesh(new THREE.PlaneGeometry(220,220),mat(dark?0x2c5a20:0x5e9e36));
outer.rotation.x=-Math.PI/2;outer.position.set(W/2,-.02,H/2);scene.add(outer);
var cvs=document.createElement('canvas');cvs.width=W*16;cvs.height=H*16;
var cx=cvs.getContext('2d');
function paintGround(){
  var z={x0:0,y0:0,x1:W-1,y1:H-1};
  for(var gy=0;gy<H;gy++)for(var gx=0;gx<W;gx++){
    var on=gx>=z.x0&&gx<=z.x1&&gy>=z.y0&&gy<=z.y1,a=(gx+gy)%2;
    cx.fillStyle=on?(a?(dark?'#3d7a2b':'#7cc04a'):(dark?'#377326':'#74b843')):(a?(dark?'#2d4126':'#9bb384'):(dark?'#293b23':'#93ac7d'));
    cx.fillRect(gx*16,gy*16,16,16);
    var h=thash(gx*7+3,gy*13+5);
    if(on){
      var v=((h>>3)&7)-3;if(v){cx.fillStyle=v>0?'rgba(255,255,230,'+(.04*v)+')':'rgba(20,60,10,'+(-.05*v)+')';cx.fillRect(gx*16,gy*16,16,16)}
      for(var k=0;k<6;k++){var px=(h>>(k*4))&15,py=(h>>(k*3+2))&15;cx.fillStyle=k%3===0?(dark?'#2f6523':'#6aae3c'):(k%3===1?(dark?'#456f33':'#8ecf5a'):(dark?'#2a5a20':'#659f38'));cx.fillRect(gx*16+px,gy*16+py,1,k%2?2:1)}
      if((h&31)===7){var fx=gx*16+3+((h>>6)&9),fy=gy*16+3+((h>>10)&9),fc=['#ffffff','#ffe35a','#ff9ec4','#c9a8ff'][(h>>14)&3];cx.fillStyle='#3d7a2b';cx.fillRect(fx,fy+1,1,2);cx.fillStyle=fc;cx.fillRect(fx-1,fy,3,1);cx.fillRect(fx,fy-1,1,3);cx.fillStyle='#ffd23a';cx.fillRect(fx,fy,1,1)}
      if((h%53)===0){cx.fillStyle='rgba(0,0,0,.18)';cx.fillRect(gx*16+5,gy*16+11,5,2);cx.fillStyle='#9a9ea3';cx.fillRect(gx*16+5,gy*16+9,5,3);cx.fillStyle='#bfc3c8';cx.fillRect(gx*16+6,gy*16+9,3,1)}
    }
  }
  if(tex)tex.needsUpdate=true;
}
paintGround();
var tex=new THREE.CanvasTexture(cvs);tex.magFilter=THREE.NearestFilter;
var ground=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshLambertMaterial({map:tex}));
ground.rotation.x=-Math.PI/2;ground.position.set(W/2,0,H/2);ground.receiveShadow=true;scene.add(ground);
var border=mesh(new THREE.BoxGeometry(W+.4,.3,H+.4),0x8a5a33,W/2,-.16,H/2);scene.add(border);
[[outer,-12],[border,-11],[ground,-10]].forEach(function(a){a[0].renderOrder=a[1];a[0].material.depthWrite=false});
function applyWorld(){
  camF.x=W/2;camF.z=H/2;
  sun.position.set(W/2+6,14,H/2+3);sun.target.position.set(W/2,0,H/2);
  var sc2=sun.shadow.camera,r=Math.max(12,(W+H)/2);sc2.left=-r;sc2.right=r;sc2.top=r;sc2.bottom=-r;sc2.updateProjectionMatrix();
  outer.position.set(W/2,-.02,H/2);
  cvs.width=W*16;cvs.height=H*16;paintGround();
  tex.dispose();tex=new THREE.CanvasTexture(cvs);tex.magFilter=THREE.NearestFilter;
  ground.material.map=tex;ground.material.needsUpdate=true;
  ground.geometry.dispose();ground.geometry=new THREE.PlaneGeometry(W,H);ground.position.set(W/2,0,H/2);
  border.geometry.dispose();border.geometry=new THREE.BoxGeometry(W+.4,.3,H+.4);border.position.set(W/2,-.16,H/2);
  resize();
}

/* cenário */

var HIVEB=[];
var DECO={
 lago:{e:'💧',n:'Lago',cost:0,w:2,h:2},
 galpao:{e:'📦',n:'Galpão',cost:5000,w:5,h:4,lvl:11},
 moinho:{e:'⚙️',n:'Moinho',cost:6500,w:3,h:3,lvl:12},
 padaria:{e:'🥖',n:'Padaria',cost:9000,w:5,h:4,lvl:14},
 queijaria:{e:'🧀',n:'Queijaria',cost:12000,w:5,h:4,lvl:17},
 composteira:{e:'♻️',n:'Composteira',cost:15000,w:3,h:2,lvl:19},
 colmeia:{e:'🐝',n:'Colmeia',cost:1500,w:1,h:1,lvl:10},
 galinheiro:{e:'🛖',n:'Galinheiro',cost:250,w:4,h:4},
 chiqueiro:{e:'🐷',n:'Chiqueiro',cost:700,w:5,h:4},
 celeiro:{e:'🏚️',n:'Celeiro',cost:1800,w:5,h:5},
 casa:{e:'🏠',n:'Casa simples',cost:150,w:4,h:4,lvl:1},
 casacampo:{e:'🏡',n:'Casa de campo',cost:450,w:5,h:3,lvl:4},
 casagrande:{e:'🏘️',n:'Casa grande',cost:1200,w:5,h:5,lvl:9},
 cerca:{e:'🪵',n:'Cerca',cost:5,w:1,h:1},
 porteira:{e:'🚪',n:'Porteira',cost:30,w:2,h:1},
 arvore:{e:'🌳',n:'Árvore',cost:20,w:1,h:1},
 flores:{e:'🌷',n:'Flores do campo',cost:8,w:1,h:1},
 banco:{e:'🪑',n:'Banco',cost:25,w:1,h:1},
 poco:{e:'🪣',n:'Poço',cost:60,w:1,h:1},
 espantalho:{e:'🌾',n:'Espantalho',cost:35,w:1,h:1},
 girassol:{e:'🌻',n:'Girassóis',cost:12,w:1,h:1},
 margarida:{e:'🌼',n:'Margaridas',cost:10,w:1,h:1},
 tulipas:{e:'🌷',n:'Canteiro de tulipas',cost:18,w:1,h:1},
 lavanda:{e:'🪻',n:'Lavanda',cost:14,w:1,h:1},
 rosas:{e:'🌹',n:'Roseira',cost:22,w:1,h:1},
 pinheiro:{e:'🌲',n:'Pinheiro',cost:28,w:1,h:1},
 cerejeira:{e:'🌸',n:'Cerejeira',cost:60,w:1,h:1,lvl:5},
 espantalho2:{e:'🎃',n:'Espantalho abóbora',cost:45,w:1,h:1},
 espantalho3:{e:'🧑‍🌾',n:'Espantalho fazendeiro',cost:55,w:1,h:1},
 feno:{e:'🌾',n:'Fardo de feno',cost:15,w:1,h:1},
 carrinho:{e:'🛒',n:'Carrinho de mão',cost:30,w:1,h:1},
 barril:{e:'🛢️',n:'Barris',cost:14,w:1,h:1},
 caixotes:{e:'📦',n:'Caixotes de maçã',cost:18,w:1,h:1},
 lenha:{e:'🪵',n:'Pilha de lenha',cost:16,w:1,h:1},
 aboboras:{e:'🎃',n:'Abóboras',cost:20,w:1,h:1},
 correio:{e:'📬',n:'Caixa de correio',cost:25,w:1,h:1},
 placa:{e:'🪧',n:'Placa de madeira',cost:12,w:1,h:1},
 bebedouro:{e:'💧',n:'Bebedouro',cost:35,w:1,h:1},
 piquenique:{e:'🧺',n:'Mesa de piquenique',cost:70,w:2,h:2,lvl:4},
 fonte:{e:'⛲',n:'Fonte de pedra',cost:180,w:2,h:2,lvl:9},
 lampiao:{e:'🏮',n:'Lampião',cost:30,w:1,h:1}
};
var MILLBL=[];
var BMS={"casa": 2, "casacampo": 2.0, "casagrande": 1.966, "galinheiro": 1.959, "chiqueiro": 2, "celeiro": 2, "moinho": 2, "padaria": 1.94, "queijaria": 2, "composteira": 2, "galpao": 1.986};