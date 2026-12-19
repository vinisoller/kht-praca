/* ===== Decorações lote 2: iluminação, água, bichinhos e estátuas =====
   Cada peça é montada em voxel (dkB/voxGeo, com sombra nos cantos). Animações ficam em g.userData.an (o jogo chama a cada quadro via dnTrack).
   Luzes: g.userData.lamps=[{mat,dx,dy,dz}] viram pontos de brilho noturno (LAMPL), girando junto com a peça.
   Hitbox: peças 1×1 sólidas usam raio (DHIT); peças grandes sólidas usam a área toda; varais e pontes deixam passar, só os postes e corrimãos batem (DK2HB). */
function dk2List(){return [
  /* id, nome, emoji, custo, nível, w, h, aba, hitbox (raio para 1×1 sólido; 'S' = área toda; 0 = passa) */
  ['poste_duplo','Poste duplo de ferro','💡',80,10,1,1,'luz',.12],
  ['poste_madeira','Poste de madeira com lanterna','🪔',45,5,1,1,'luz',.12],
  ['lanterna_pedra','Lanterna de pedra','🏯',70,12,1,1,'luz',.27],
  ['tocha_bambu','Tocha de bambu','🔥',25,4,1,1,'luz',.08],
  ['lampiao_chao','Lampião de chão','🕯️',20,3,1,1,'luz',.1],
  ['varal_luzes','Varal de luzinhas','✨',90,15,2,1,'luz',0],
  ['varal_luzes_cor','Varal de luzinhas coloridas','🎆',100,17,2,1,'luz',0],
  ['lanternas_papel','Lanternas de papel','🏮',85,14,2,1,'luz',0],
  ['fogueira','Fogueira com pedras','🔥',60,8,1,1,'luz',.36],
  ['braseiro','Braseiro de ferro','♨️',75,11,1,1,'luz',.25],
  ['vela_pote','Velas em pote','🕯️',12,2,1,1,'luz',.2],
  ['chafariz_tijolo','Chafariz de tijolo','⛲',140,12,1,1,'agua',.42],
  ['banheira_passaro','Banheira de passarinhos','🐦',90,7,1,1,'agua',.26],
  ['bomba_agua','Bomba d’água com balde','🪣',60,6,1,1,'agua',.3],
  ['laguinho_patos','Laguinho de patos','🦆',300,16,3,2,'agua','S'],
  ['riacho','Riachinho','🌊',15,10,1,1,'agua',.45],
  ['ponte_madeira','Ponte de madeira','🌉',120,11,3,1,'agua',0],
  ['ponte_pedra','Ponte de pedra','🌁',200,15,3,1,'agua',0],
  ['cascata','Cascata de pedras','💦',320,20,3,3,'agua','S'],
  ['fonte_tijolo','Fonte de tijolo','⛲',220,13,2,2,'agua','S'],
  ['fonte_marmore','Fonte de mármore','🏛️',380,20,2,2,'agua','S'],
  ['anao_jardim','Anão de jardim','🧙',30,3,1,1,'bich',.14],
  ['anao_pescador','Anão pescador','🎣',45,7,1,1,'bich',.14],
  ['anao_lanterna','Anão com lanterna','🏮',50,9,1,1,'bich',.14],
  ['flamingo','Flamingo de jardim','🦩',25,4,1,1,'bich',.12],
  ['sapo_pedra','Sapo de pedra','🐸',22,3,1,1,'bich',.18],
  ['coruja_toco','Coruja no toco','🦉',40,8,1,1,'bich',.2],
  ['estatua_galinha','Estátua de galinha','🐔',60,10,1,1,'bich',.3],
  ['estatua_vaca','Estátua de vaca','🐄',140,15,2,1,'bich','S'],
  ['casinha_passaro','Casinha de passarinho','🏠',55,6,1,1,'bich',.1],
  ['comedouro_passaros','Comedouro de pássaros','🌾',65,8,1,1,'bich',.1],
  ['gato_telhadinho','Gato no telhadinho','🐈',70,9,1,1,'bich',.34],
  ['cachorro_casinha','Cachorro na casinha','🐕',110,12,2,1,'bich','S'],
  ['coelhos_toca','Coelhos na toca','🐇',45,6,1,1,'bich',.32],
  ['borboletario','Borboletário','🦋',180,14,2,2,'bich','S']
]}
var DK2={},DK2HB={
  varal_luzes:[[-.85,0,.07,.07],[.85,0,.07,.07]],varal_luzes_cor:[[-.85,0,.07,.07],[.85,0,.07,.07]],lanternas_papel:[[-.85,0,.08,.08],[.85,0,.08,.08]],
  portao_pedra:[[-.84,0,.2,.22],[.84,0,.2,.22]],arco_flores:[[-.86,0,.07,.15],[.86,0,.07,.15]],
  ponte_madeira:[[0,-.45,1.45,.04],[0,.45,1.45,.04]],ponte_pedra:[[0,-.41,1.45,.07],[0,.41,1.45,.07]]
};
(function dk2Register(){
  dk2List().forEach(function(r){
    var id=r[0];DK2[id]=r;DECO[id]={e:r[2],n:r[1],cost:r[3],w:r[5],h:r[6],lvl:r[4]};
    if(CAT.mobilia.indexOf(id)<0)CAT.mobilia.push(id);DKIND[id]=r[7];SCLD[id]=1;
    if(r[8]){SOLID[id]=1;if(r[8]!=='S')DHIT[id]=r[8]}
    if(NOBT.indexOf(id)<0)NOBT.push(id);
  });
  SCLD.cascata=1.5;SCLD.poste_duplo=1.4;SCLD.poste_madeira=1.35;
  DKN.luz='Iluminação';DKN.agua='Água';DKN.bich='Bichinho e estátua';
  if(!SUBS_D.some(function(s){return s[0]==='luz'})){var i=SUBS_D.findIndex(function(s){return s[0]==='cerc'});SUBS_D.splice(i<0?1:i+1,0,['luz','💡 Iluminação'],['agua','💧 Água'],['bich','🐸 Bichinhos e estátuas'])}
})();

/* ---------- ganchos: luzes que giram com a peça e hitbox dos postes/corrimãos ---------- */
(function(){
  var lr=lampReg;
  lampReg=function(g,d,o){
    lr(g,d,o);var L=g&&g.userData&&g.userData.lamps;if(!L)return;
    var r=((d.r||0)%4+4)%4,th=-r*Math.PI/2,c=Math.cos(th),s=Math.sin(th),k=SCL(d.id)||1;
    L.forEach(function(l,i){l.x=d.x+o.w/2+(l.dx*c+l.dz*s)*k;l.z=d.y+o.h/2+(-l.dx*s+l.dz*c)*k;l.y=l.dy*k;l.ph=((d.x*7+d.y*13+i*5)%17)*.37;LAMPL.push(l)});
  };
  var cr=colRects;
  colRects=function(){
    if(COLR)return COLR;var R=cr();
    S.deco.forEach(function(d){var H=DK2HB[d.id];if(!H)return;var o=fp(d),r=((d.r||0)%4+4)%4,cx=d.x+o.w/2,cy=d.y+o.h/2;
      H.forEach(function(h){var x=h[0],y=h[1],w=h[2],e=h[3];for(var k=0;k<r;k++){var t=x;x=-y;y=t;t=w;w=e;e=t}R.push([cx+x,cy+y,w,e])})});
    return R;
  };
})();

/* ---------- utilidades ---------- */
function dk2Geo(key,fn){return GEOC[key]||voxGeo(fn(),key)}
function dk2M(key,fn){return dkMesh(dk2Geo('dk2|'+key,fn))}
function dk2Glow(key,fn,mat){var m=new THREE.Mesh(dk2Geo('dk2g|'+key,fn),mat||new THREE.MeshBasicMaterial({vertexColors:true}));return m}
function dk2Lamp(g,mat,pts,o){var L=g.userData.lamps||(g.userData.lamps=[]);o=o||{};pts.forEach(function(p){L.push({mat:mat,dx:p[0],dy:p[1],dz:p[2],pool:o.pool,fire:o.fire})})}
var DKFR={t:-1,f:new THREE.Frustum(),m:new THREE.Matrix4(),s:new THREE.Sphere(),b:new THREE.Box3()};
function dk2OnScreen(g){
  if(window.DKALLAN)return true;
  try{var n=performance.now();if(n-DKFR.t>30){DKFR.t=n;cam.updateMatrixWorld();DKFR.m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);DKFR.f.setFromProjectionMatrix(DKFR.m)}
    if(!g.parent)return true;var r=g.userData.rad;if(r==null){DKFR.b.setFromObject(g);r=g.userData.rad=DKFR.b.isEmpty()?2:DKFR.b.getSize(new THREE.Vector3()).length()/2+.5}
    g.getWorldPosition(DKFR.s.center);DKFR.s.center.y+=r*.4;DKFR.s.radius=r;return DKFR.f.intersectsSphere(DKFR.s)}catch(e){return true}
}
function dk2An(g,fn){var L=g.userData.anl||(g.userData.anl=[]);L.push(fn);if(!g.userData.an)g.userData.an=function(ts){if(!dk2OnScreen(g))return;var t=ts/1000;for(var i=0;i<L.length;i++)L[i](t)}}
function dk2Grp(x,y,z){var g=new THREE.Group();g.position.set(x||0,y||0,z||0);return g}
function dk2Box(w,h,d,c,op){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),op!=null?new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthWrite:false}):new THREE.MeshLambertMaterial({color:c}))}
function dk2Ph(dd){return dd?((dd.x|0)*1.37+(dd.y|0)*2.11)%6.283:0}
var DK2W={a:0x4fa8d8,b:0x449bcf,c:0x5bb5e2,f:0xd8f1fb,deep:0x3584b8};
/* chama em voxel (MeshBasic com cores por vértice: o brilho noturno e o bloom usam o mesmo material) */
function dk2Flame(mat,s,seed){
  var g=new THREE.Group(),m=dk2Glow('flame',function(){var a=[];dkB(a,-.06,.06,0,.1,-.06,.06,0xff7a1e);dkB(a,-.045,.045,.06,.17,-.045,.045,0xffaa2a);dkB(a,-.025,.025,.13,.25,-.025,.025,0xffdc6a);dkB(a,-.032,.032,0,.07,-.032,.032,0xfff2c0);return a},mat);
  g.add(m);g.scale.setScalar(s);
  g.userData.fl=function(t){var k=1+.2*Math.sin(t*9.3+seed)+.09*Math.sin(t*17.1+seed*2.1);m.scale.set(1+.08*Math.sin(t*11+seed),k,1+.08*Math.cos(t*12.7+seed));m.rotation.y=t*.6+seed};
  return g;
}
/* pássaro pequeno (corpo, cabeça, bico, asas que batem) */
function dk2Bird(col,bel){
  var g=new THREE.Group(),b=dkMesh(dk2Geo('dk2|bird|'+col,function(){var a=[];dkB(a,-.06,.06,0,.07,-.04,.04,col);dkB(a,-.045,.045,.005,.05,-.042,.042,bel);dkB(a,-.11,-.05,.035,.06,-.025,.025,col);dkB(a,.03,.09,.05,.11,-.035,.035,col);dkB(a,.09,.12,.07,.085,-.01,.01,0xf0a020);dkB(a,.065,.08,.085,.1,-.037,-.03,0x111111);dkB(a,.065,.08,.085,.1,.03,.037,0x111111);return a}));
  g.add(b);var w1=dkMesh(dk2Geo('dk2|wing|'+col,function(){var a=[];dkB(a,-.05,.04,0,.015,0,.07,col);return a})),w2=w1.clone();
  var p1=dk2Grp(0,.055,.035),p2=dk2Grp(0,.055,-.035);p2.rotation.y=Math.PI;p1.add(w1);p2.add(w2);g.add(p1);g.add(p2);
  g.userData.flap=function(t,on){var r=on?Math.sin(t*38)*.9:-.15;p1.rotation.x=-r;p2.rotation.x=-r};
  g.userData.head=b;return g;
}

/* ---------- ILUMINAÇÃO ---------- */
var DK2B={};
DK2B.poste_duplo=function(){
  var g=new THREE.Group(),I=0x2b2d31,I2=0x3e4248,Au=0xc9a03a,mat=new THREE.MeshBasicMaterial({vertexColors:true});
  g.add(dk2M('poste_duplo',function(){var a=[];dkB(a,-.15,.15,0,.08,-.15,.15,I);dkB(a,-.1,.1,.08,.2,-.1,.1,I2);dkB(a,-.05,.05,.2,1.98,-.05,.05,I);dkB(a,-.07,.07,.9,.96,-.07,.07,I2);dkB(a,-.42,.42,1.95,2.02,-.035,.035,I);dkB(a,-.03,.03,2.02,2.14,-.03,.03,Au);
    [-.34,.34].forEach(function(x){dkB(a,x-.012,x+.012,1.9,1.95,-.012,.012,I);dkB(a,x-.1,x+.1,1.86,1.92,-.1,.1,I);dkB(a,x-.06,x+.06,1.92,1.95,-.06,.06,I2);dkB(a,x-.09,x+.09,1.58,1.62,-.09,.09,I);dkB(a,x-.03,x+.03,1.54,1.58,-.03,.03,Au);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){dkB(a,x+q[0]*.085-.012,x+q[0]*.085+.012,1.62,1.86,q[1]*.085-.012,q[1]*.085+.012,I)})});
    [-.22,.22].forEach(function(x){dkB(a,x-.012,x+.012,1.88,1.95,-.012,.012,I)});return a}));
  [-.34,.34].forEach(function(x){var m=dk2Glow('pd_luz',function(){var a=[];dkB(a,-.072,.072,1.62,1.86,-.072,.072,0xffd98a);dkB(a,-.03,.03,1.68,1.8,-.03,.03,0xfff4cc);return a},mat);m.position.x=x;g.add(m)});
  dk2Lamp(g,mat,[[-.34,1.74,0],[.34,1.74,0]],{pool:.55});return g;
};
DK2B.poste_madeira=function(dd){
  var g=new THREE.Group(),W=0x7a5232,W2=0x5e3d22,C=0x6b4a2a,mat=new THREE.MeshBasicMaterial({vertexColors:true});
  g.add(dk2M('poste_madeira',function(){var a=[];dkB(a,-.16,.16,0,.06,-.16,.16,0x8f8e86);dkB(a,-.07,.07,0,1.95,-.07,.07,W);dkB(a,-.08,.08,1.95,2,-.08,.08,W2);dkB(a,-.07,.42,1.8,1.88,-.035,.035,W2);
    dkB(a,.07,.13,1.62,1.8,-.025,.025,W2);dkB(a,.13,.19,1.7,1.8,-.025,.025,W2);dkB(a,.34,.38,1.88,1.92,-.02,.02,0x4a4a4a);return a}));
  var p=dk2Grp(.36,1.8,0);
  p.add(dk2M('pm_lant',function(){var a=[];dkB(a,-.008,.008,-.2,0,-.008,.008,0x3a3a3a);dkB(a,-.09,.09,-.24,-.2,-.09,.09,C);dkB(a,-.05,.05,-.2,-.17,-.05,.05,C);dkB(a,-.08,.08,-.5,-.47,-.08,.08,C);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){dkB(a,q[0]*.07-.012,q[0]*.07+.012,-.47,-.24,q[1]*.07-.012,q[1]*.07+.012,C)});return a}));
  var gl=dk2Glow('pm_luz',function(){var a=[];dkB(a,-.06,.06,-.47,-.24,-.06,.06,0xffcf72);dkB(a,-.025,.025,-.42,-.3,-.025,.025,0xfff2c0);return a},mat);p.add(gl);g.add(p);
  var ph=dk2Ph(dd);dk2An(g,function(t){p.rotation.z=Math.sin(t*1.4+ph)*.05;p.rotation.x=Math.sin(t*1.1+ph)*.03});
  dk2Lamp(g,mat,[[.36,1.44,0]],{pool:.8});return g;
};
DK2B.lanterna_pedra=function(){
  var g=new THREE.Group(),S1=0xa9a8a0,S2=0x93928a,S3=0xbdbcb4,Mo=0x6f9a4a,mat=new THREE.MeshBasicMaterial({vertexColors:true});
  g.add(dk2M('lanterna_pedra',function(){var a=[];dkB(a,-.28,.28,0,.08,-.28,.28,S2);dkB(a,-.2,.2,.08,.14,-.2,.2,S1);dkB(a,-.09,.09,.14,.46,-.09,.09,S1);dkB(a,-.11,.11,.3,.34,-.11,.11,S2);
    dkB(a,-.22,.22,.46,.53,-.22,.22,S3);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){dkB(a,q[0]*.13-.035,q[0]*.13+.035,.53,.76,q[1]*.13-.035,q[1]*.13+.035,S1)});
    dkB(a,-.3,.3,.76,.82,-.3,.3,S2);dkB(a,-.33,-.27,.8,.86,-.33,-.27,S2);dkB(a,.27,.33,.8,.86,.27,.33,S2);dkB(a,-.33,-.27,.8,.86,.27,.33,S2);dkB(a,.27,.33,.8,.86,-.33,-.27,S2);
    dkB(a,-.22,.22,.82,.88,-.22,.22,S1);dkB(a,-.12,.12,.88,.94,-.12,.12,S3);dkB(a,-.05,.05,.94,1.03,-.05,.05,S1);dkB(a,-.03,.03,1.03,1.07,-.03,.03,S3);
    dkB(a,-.28,-.1,.08,.1,.1,.28,Mo);dkB(a,.12,.3,.82,.84,-.3,-.1,Mo);dkB(a,-.09,-.03,.2,.28,.09,.1,Mo);return a}));
  g.add(dk2Glow('lp_luz',function(){var a=[];dkB(a,-.1,.1,.53,.76,-.1,.1,0xffc861);dkB(a,-.04,.04,.58,.7,-.04,.04,0xfff0b8);return a},mat));
  dk2Lamp(g,mat,[[0,.64,0]]);return g;
};
DK2B.tocha_bambu=function(dd){
  var g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({vertexColors:true});
  g.add(dk2M('tocha_bambu',function(){var a=[];dkB(a,-.1,.1,0,.05,-.1,.1,0x8a7a5a);dkB(a,-.035,.035,0,1.26,-.035,.035,0xb9ae5c);[.3,.62,.94].forEach(function(y){dkB(a,-.042,.042,y,y+.04,-.042,.042,0x9a8f45)});
    dkB(a,-.075,.075,1.24,1.38,-.075,.075,0x7a6a3a);dkB(a,-.08,.08,1.3,1.34,-.08,.08,0x5e5030);dkB(a,-.055,.055,1.36,1.38,-.055,.055,0x2a2420);return a}));
  var f=dk2Flame(mat,1.15,dk2Ph(dd));f.position.y=1.38;g.add(f);dk2An(g,f.userData.fl);
  dk2Lamp(g,mat,[[0,1.48,0]],{pool:.4,fire:1});return g;
};
DK2B.lampiao_chao=function(){
  var g=new THREE.Group(),I=0x2f3236,mat=new THREE.MeshBasicMaterial({vertexColors:true});
  g.add(dk2M('lampiao_chao',function(){var a=[];dkB(a,-.1,.1,0,.05,-.1,.1,0x8f8e86);dkB(a,-.05,.05,.05,.3,-.05,.05,I);dkB(a,-.1,.1,.3,.33,-.1,.1,I);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){dkB(a,q[0]*.08-.012,q[0]*.08+.012,.33,.52,q[1]*.08-.012,q[1]*.08+.012,I)});dkB(a,-.11,.11,.52,.56,-.11,.11,I);dkB(a,-.06,.06,.56,.6,-.06,.06,I);dkB(a,-.02,.02,.6,.64,-.02,.02,0xc9a03a);return a}));
  g.add(dk2Glow('lc_luz',function(){var a=[];dkB(a,-.068,.068,.33,.52,-.068,.068,0xffd47e);dkB(a,-.025,.025,.37,.47,-.025,.025,0xfff3c6);return a},mat));
  dk2Lamp(g,mat,[[0,.42,0]]);return g;
};
function dk2Varal(cor){return function(dd){
  var g=new THREE.Group(),W=0x7a5232,mat=new THREE.MeshBasicMaterial({vertexColors:true}),P=[0xff6b6b,0xffd34d,0x6bd06b,0x5cb3ff,0xd07bff];
  g.add(dk2M('varal_postes2',function(){var a=[];[-.85,.85].forEach(function(x){dkB(a,x-.13,x+.13,0,.06,-.13,.13,0x8f8e86);dkB(a,x-.06,x+.06,0,2.75,-.06,.06,W);dkB(a,x-.075,x+.075,2.75,2.8,-.075,.075,0x5e3d22);dkB(a,x-.02,x+.02,2.62,2.68,-.08,.08,0x3a3a3a);dkB(a,x-.07,x+.07,.9,.95,-.07,.07,0x5e3d22)});return a}));
  var s=dk2Grp(0,2.65,0),key='vr'+(cor?'c':'');
  s.add(dk2M('varal_fio',function(){var a=[];for(var u=-.82;u<.82;u+=.05){var y=-.26*(1-Math.pow(u/.85,2));dkB(a,u,u+.055,y-.012,y+.012,-.012,.012,0x2d2a26)}return a}));
  s.add(dk2Glow(key+'2',function(){var a=[];for(var i=0;i<9;i++){var u=-.68+i*.17,y=-.26*(1-Math.pow(u/.85,2)),c=cor?P[i%5]:(i%2?0xffe08a:0xffd06a);dkB(a,u-.008,u+.008,y-.05,y,-.008,.008,0x2d2a26);dkB(a,u-.045,u+.045,y-.15,y-.05,-.045,.045,c);dkB(a,u-.02,u+.02,y-.13,y-.07,-.047,.047,0xfff6d6)}return a},mat));
  g.add(s);var ph=dk2Ph(dd);dk2An(g,function(t){s.rotation.x=Math.sin(t*1.25+ph)*.07});
  dk2Lamp(g,mat,[[-.45,2.44,0],[0,2.37,0],[.45,2.44,0]],{pool:.35});return g;
}}
DK2B.varal_luzes=dk2Varal(0);DK2B.varal_luzes_cor=dk2Varal(1);
DK2B.lanternas_papel=function(dd){
  var g=new THREE.Group(),R=0xb8342a,mat=new THREE.MeshBasicMaterial({vertexColors:true}),Y=2.66,SG=.2;
  g.add(dk2M('papel_postes2',function(){var a=[];[-.85,.85].forEach(function(x){dkB(a,x-.13,x+.13,0,.06,-.13,.13,0x8f8e86);dkB(a,x-.065,x+.065,0,2.72,-.065,.065,R);dkB(a,x-.08,x+.08,2.72,2.78,-.08,.08,0x2a2420);dkB(a,x-.14,x+.14,2.78,2.83,-.05,.05,0x2a2420);dkB(a,x-.075,x+.075,.9,.95,-.075,.075,0x2a2420)});
    for(var u=-.82;u<.82;u+=.05){var y=Y-SG*(1-Math.pow(u/.85,2));dkB(a,u,u+.055,y-.012,y+.012,-.012,.012,0xc9a96a)}return a}));
  var ph=dk2Ph(dd),Ls=[];
  [-.46,0,.46].forEach(function(x,i){var y=Y-SG*(1-Math.pow(x/.85,2)),p=dk2Grp(x,y,0),q=dk2Grp();q.scale.setScalar(1.5);p.add(q);
    q.add(dk2M('papel_aros',function(){var a=[];dkB(a,-.006,.006,-.1,0,-.006,.006,0x2a2420);dkB(a,-.07,.07,-.13,-.1,-.07,.07,0x2a2420);dkB(a,-.07,.07,-.42,-.39,-.07,.07,0x2a2420);dkB(a,-.012,.012,-.5,-.42,-.012,.012,0xd8a93a);return a}));
    q.add(dk2Glow('papel_corpo',function(){var a=[];dkB(a,-.1,.1,-.37,-.15,-.1,.1,0xe8472f);dkB(a,-.12,.12,-.33,-.19,-.12,.12,0xf05a3a);dkB(a,-.105,.105,-.39,-.37,-.105,.105,0xd8a93a);dkB(a,-.105,.105,-.15,-.13,-.105,.105,0xd8a93a);dkB(a,-.125,.125,-.27,-.25,-.125,.125,0xc23a26);return a},mat));
    g.add(p);Ls.push(p)});
  dk2An(g,function(t){Ls.forEach(function(p,i){p.rotation.z=Math.sin(t*1.6+ph+i*1.3)*.08;p.rotation.x=Math.sin(t*1.2+ph+i)*.05;p.rotation.y=Math.sin(t*.5+i)*.3})});
  dk2Lamp(g,mat,[[-.46,2.05,0],[0,2.02,0],[.46,2.05,0]],{pool:.35});return g;
};
DK2B.fogueira=function(dd){
  var g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({vertexColors:true}),ph=dk2Ph(dd);
  g.add(dk2M('fogueira',function(){var a=[],i,S=[0x9c9c94,0x85857d,0xb0afa7,0x8f8e86];for(i=0;i<10;i++){var an=i/10*Math.PI*2,x=Math.cos(an)*.32,z=Math.sin(an)*.32,s=.09+(i%3)*.015;dkB(a,x-s,x+s,0,.1+(i%2)*.03,z-s,z+s,S[i%4])}
    dkB(a,-.22,.22,0,.02,-.22,.22,0x3a3028);dkB(a,-.24,.24,.02,.08,-.05,.05,0x6e4524);dkB(a,-.05,.05,.07,.13,-.24,.24,0x7a5232);dkB(a,-.18,.18,.12,.17,-.04,.04,0x5e3d22);
    dkB(a,-.25,-.2,.02,.08,-.05,.05,0xd2a86e);dkB(a,.2,.25,.02,.08,-.05,.05,0xd2a86e);dkB(a,-.05,.05,.07,.13,.2,.25,0xd2a86e);return a}));
  g.add(dk2Glow('brasas',function(){var a=[];dkB(a,-.14,.14,.02,.06,-.14,.14,0xff5a1e);dkB(a,-.06,.03,.06,.1,-.08,.05,0xffa22e);return a},mat));
  var F=[[0,0,1.7,0],[.07,.04,1.15,1.7],[-.07,-.03,1.25,3.1]].map(function(q){var f=dk2Flame(mat,q[2],ph+q[3]);f.position.set(q[0],.12,q[1]);g.add(f);return f});
  var em=[],sm=[];for(var i=0;i<6;i++){var e=dk2Box(.025,.025,.025,0xffb040,1);g.add(e);em.push(e)}
  for(i=0;i<3;i++){var s=dk2Box(.12,.12,.12,0x9a9a9a,.3);g.add(s);sm.push(s)}
  dk2An(g,function(t){F.forEach(function(f){f.userData.fl(t)});
    em.forEach(function(e,i){var u=(t*.55+i/6+ph)%1;e.position.set(Math.sin(i*2.1+t*1.3)*.12*u,.25+u*.9,Math.cos(i*1.7+t)*.12*u);e.material.opacity=1-u;e.scale.setScalar(1-u*.6)});
    sm.forEach(function(s,i){var u=(t*.18+i/3+ph)%1;s.position.set(Math.sin(t*.7+i)*.08+u*.15,.55+u*1.3,u*.06);s.scale.setScalar(.6+u*1.6);s.material.opacity=.32*(1-u)*Math.min(1,u*5)})});
  dk2Lamp(g,mat,[[0,.35,0]],{pool:.6,fire:1});return g;
};
DK2B.braseiro=function(dd){
  var g=new THREE.Group(),I=0x2f3236,I2=0x45494f,mat=new THREE.MeshBasicMaterial({vertexColors:true}),ph=dk2Ph(dd);
  g.add(dk2M('braseiro',function(){var a=[];[[-1,0],[.5,.87],[.5,-.87]].forEach(function(q){var x=q[0]*.17,z=q[1]*.17;dkB(a,x-.03,x+.03,0,.46,z-.03,z+.03,I);dkB(a,x-.05,x+.05,0,.03,z-.05,z+.05,I2)});
    dkB(a,-.12,.12,.2,.23,-.12,.12,I2);dkB(a,-.18,.18,.44,.5,-.18,.18,I);dkB(a,-.25,.25,.5,.6,-.25,.25,I);dkB(a,-.28,.28,.58,.62,-.28,.28,I2);
    [[-1,0],[1,0],[0,-1],[0,1]].forEach(function(q){dkB(a,q[0]*.27-.03,q[0]*.27+.03,.62,.66,q[1]*.27-.03,q[1]*.27+.03,0xc9a03a)});return a}));
  g.add(dk2Glow('braseiro_brasa',function(){var a=[];dkB(a,-.21,.21,.58,.63,-.21,.21,0xff5a1e);dkB(a,-.12,.08,.63,.66,-.1,.12,0xffa22e);return a},mat));
  var F=[[0,0,1.4,0],[.08,-.05,1,2]].map(function(q){var f=dk2Flame(mat,q[2],ph+q[3]);f.position.set(q[0],.63,q[1]);g.add(f);return f});
  dk2An(g,function(t){F.forEach(function(f){f.userData.fl(t)})});
  dk2Lamp(g,mat,[[0,.8,0]],{pool:.5,fire:1});return g;
};
DK2B.vela_pote=function(dd){
  var g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({vertexColors:true}),ph=dk2Ph(dd),J=[[-.14,-.06,.22],[.15,-.1,.17],[.02,.16,.13]];
  g.add(dk2M('vela_pote',function(){var a=[];J.forEach(function(j){var x=j[0],z=j[1],h=j[2],r=.075;dkB(a,x-r,x+r,0,.02,z-r,z+r,0x9fc3b0);dkB(a,x-r,x+r,.02,h,z-r,z-r+.012,0xc4dfd0);dkB(a,x-r,x+r,.02,h,z+r-.012,z+r,0xc4dfd0);dkB(a,x-r,x-r+.012,.02,h,z-r,z+r,0xb8d6c6);dkB(a,x+r-.012,x+r,.02,h,z-r,z+r,0xb8d6c6);dkB(a,x-r-.008,x+r+.008,h-.02,h,z-r-.008,z+r+.008,0x8a6a45);dkB(a,x-.035,x+.035,.02,h*.55,z-.035,z+.035,0xf4efe2)});return a}));
  var F=J.map(function(j,i){var f=dk2Flame(mat,.32,ph+i*2);f.position.set(j[0],j[2]*.55,j[1]);g.add(f);return f});
  dk2An(g,function(t){F.forEach(function(f){f.userData.fl(t)})});
  dk2Lamp(g,mat,[[0,.15,0]],{pool:.3,fire:1});return g;
};

/* ---------- ÁGUA ---------- */
function dk2Water(a,x0,x1,y,z0,z1){dkB(a,x0,x1,y-.012,y,z0,z1,DK2W.a)}
/* gotas que caem em arco e anéis na água */
var DK2IM={};
function dk2IM(kind){
  if(DK2IM[kind])return DK2IM[kind];
  var o=kind==='drop'?{g:new THREE.BoxGeometry(.03,.045,.03),m:new THREE.MeshBasicMaterial({color:0xcdeefa,transparent:true,opacity:.85,depthWrite:false})}
   :kind==='ring'?{g:new THREE.BoxGeometry(1,.004,1),m:new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.42,depthWrite:false})}
   :{g:new THREE.BoxGeometry(1,.004,1),m:new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.45,depthWrite:false})};
  return DK2IM[kind]=o;
}
var _dkM=new THREE.Matrix4(),_dkQ=new THREE.Quaternion(),_dkP=new THREE.Vector3(),_dkS=new THREE.Vector3(),_dkC=new THREE.Color(),_dkW=new THREE.Color(0x4fa8d8),_dkWh=new THREE.Color(0xffffff);
function dk2Inst(g,kind,n){var R=dk2IM(kind),m=new THREE.InstancedMesh(R.g,R.m,n);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(var i=0;i<n;i++){_dkP.set(0,-50,0);_dkS.set(0,0,0);_dkM.compose(_dkP,_dkQ,_dkS);m.setMatrixAt(i,_dkM)}g.add(m);return m}
function dk2Set(m,i,x,y,z,sx,sy,sz){_dkP.set(x,y,z);_dkS.set(sx,sy,sz);_dkM.compose(_dkP,_dkQ,_dkS);m.setMatrixAt(i,_dkM)}
/* gotas que caem em arco (somem encolhendo no fim) */
function dk2Drops(g,n,src,dst,dur,ph){
  var m=dk2Inst(g,'drop',n),S0=[],D0=[];for(var i=0;i<n;i++){S0.push(src(i));D0.push(dst(i))}
  return function(t){for(var i=0;i<n;i++){var u=(t/dur+i/n+ph)%1,s=S0[i],d=D0[i],k=u>.85?Math.max(0,1-(u-.85)*6):1;
    dk2Set(m,i,s[0]+(d[0]-s[0])*u,s[1]+(d[1]-s[1])*u+(s[3]||0)*u*(1-u)*4,s[2]+(d[2]-s[2])*u,k,k,k)}m.instanceMatrix.needsUpdate=true};
}
/* anéis na água: crescem e somem na cor da água */
function dk2Ripples(g,pts,y,ph,sz){
  var n=pts.length,m=dk2Inst(g,'ring',n);sz=sz||.2;for(var i=0;i<n;i++)m.setColorAt(i,_dkWh);
  return function(t){for(var i=0;i<n;i++){var u=(t*.7+i/n+ph)%1,p=pts[i],k=(.3+u*1.4)*sz;dk2Set(m,i,p[0],y,p[1],k,1,k);_dkC.copy(_dkWh).lerp(_dkW,u);m.setColorAt(i,_dkC)}
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true};
}
DK2B.chafariz_tijolo=function(dd){
  var g=new THREE.Group(),B=[0xb5523b,0xa8472f,0xc25e45,0x9e4430],ph=dk2Ph(dd);
  g.add(dk2M('chafariz',function(){var a=[],i,k=0;dkB(a,-.42,.42,0,.04,-.42,.42,0x8f8e86);
    for(var y=.04;y<.3;y+=.065){k++;for(i=0;i<6;i++){var x0=-.42+i*.14+(k%2?.07:0);dkB(a,Math.max(-.42,x0),Math.min(.42,x0+.135),y,y+.06,-.42,-.34,B[(i+k)%4]);dkB(a,Math.max(-.42,x0),Math.min(.42,x0+.135),y,y+.06,.34,.42,B[(i+k+1)%4]);dkB(a,-.42,-.34,y,y+.06,Math.max(-.34,x0),Math.min(.34,x0+.135),B[(i+k+2)%4]);dkB(a,.34,.42,y,y+.06,Math.max(-.34,x0),Math.min(.34,x0+.135),B[(i+k+3)%4])}}
    dkB(a,-.45,.45,.3,.34,-.45,.45,0xcfc6b0);dkB(a,-.34,.34,.04,.06,-.34,.34,DK2W.deep);dk2Water(a,-.34,.34,.27,-.34,.34);
    dkB(a,-.08,.08,.27,.6,-.08,.08,B[0]);dkB(a,-.11,.11,.6,.65,-.11,.11,0xcfc6b0);dkB(a,-.05,.05,.65,.72,-.05,.05,0xcfc6b0);dkB(a,-.025,.025,.72,.76,-.025,.025,0x7a8a8f);return a}));
  var dr=dk2Drops(g,12,function(i){return [0,.76,0,.18]},function(i){var an=i/12*Math.PI*2;return [Math.cos(an)*.26,.28,Math.sin(an)*.26]},.9,ph);
  var rp=dk2Ripples(g,[[.22,.1],[-.18,.17],[.05,-.24],[-.2,-.12]],.275,ph,.16);
  dk2An(g,function(t){dr(t);rp(t)});return g;
};
DK2B.banheira_passaro=function(dd){
  var g=new THREE.Group(),S1=0xb5b4ab,S2=0x9c9c94,ph=dk2Ph(dd);
  g.add(dk2M('banheira',function(){var a=[];dkB(a,-.18,.18,0,.07,-.18,.18,S2);dkB(a,-.12,.12,.07,.14,-.12,.12,S1);dkB(a,-.07,.07,.14,.5,-.07,.07,S1);dkB(a,-.1,.1,.28,.32,-.1,.1,S2);dkB(a,-.16,.16,.5,.55,-.16,.16,S2);
    dkB(a,-.28,.28,.55,.62,-.28,.28,S1);dkB(a,-.3,.3,.62,.66,-.3,-.24,S2);dkB(a,-.3,.3,.62,.66,.24,.3,S2);dkB(a,-.3,-.24,.62,.66,-.24,.24,S2);dkB(a,.24,.3,.62,.66,-.24,.24,S2);dk2Water(a,-.24,.24,.645,-.24,.24);
    dkB(a,-.2,-.12,.6,.62,.2,.26,0x6f9a4a);return a}));
  var b=dk2Bird(0x4a7fd0,0xf2e6c8);g.add(b);var rp=dk2Ripples(g,[[.05,0],[-.08,.06]],.65,ph,.12);
  dk2An(g,function(t){var c=(t+ph*3)%12,on=1,x=.27,y=.66,z=.1,fly=0,ry=Math.PI;
    if(c<1.4){var u=c/1.4;x=.27+1.6*(1-u);y=.66+1.2*(1-u)*(1-u);z=.1-.6*(1-u);fly=1}
    else if(c<8){var k=(c-1.4)%2.2;b.userData.head.rotation.z=k<.5?-.5*Math.sin(k/.5*Math.PI):0;if(c>4&&c<5.2){var w=(c-4)/1.2;x=.27-.5*w;y=.66+Math.sin(w*Math.PI)*.12;fly=1}if(c>=5.2){x=-.23;ry=0}}
    else if(c<9.4){var v=(c-8)/1.4;x=-.23-1.5*v;y=.66+1.3*v*v;z=.1+.5*v;fly=1;ry=Math.PI}else on=0;
    b.visible=!!on;b.position.set(x,y,z);b.rotation.y=ry;b.userData.flap(t,fly);rp(t)});
  return g;
};
DK2B.bomba_agua=function(dd){
  var g=new THREE.Group(),P=0x3f6b4a,P2=0x335a3d,ph=dk2Ph(dd);
  g.add(dk2M('bomba',function(){var a=[];dkB(a,-.34,.34,0,.06,-.3,.3,0x9c9c94);dkB(a,-.32,-.04,.06,.1,-.2,.2,0x8f8e86);dkB(a,-.27,-.05,.1,.16,-.11,.11,P2);dkB(a,-.24,-.08,.16,.72,-.08,.08,P);dkB(a,-.26,-.06,.72,.77,-.1,.1,P2);
    dkB(a,-.08,.16,.5,.56,-.035,.035,P);dkB(a,.12,.16,.44,.5,-.03,.03,P);dkB(a,-.2,-.12,.77,.86,-.02,.02,P2);
    dkB(a,.06,.34,.06,.08,-.12,.12,0x5e3d22);dkB(a,.08,.32,.08,.3,-.12,-.1,0x9a6a3a);dkB(a,.08,.32,.08,.3,.1,.12,0x9a6a3a);dkB(a,.08,.1,.08,.3,-.1,.1,0x8a5a33);dkB(a,.3,.32,.08,.3,-.1,.1,0x8a5a33);
    dkB(a,.075,.325,.13,.15,-.125,.125,0x6a6f75);dkB(a,.075,.325,.25,.27,-.125,.125,0x6a6f75);dk2Water(a,.1,.3,.24,-.1,.1);return a}));
  var h=dk2Grp(-.16,.86,0);h.add(dk2M('bomba_alavanca',function(){var a=[];dkB(a,-.02,.42,-.02,.02,-.018,.018,P2);dkB(a,.38,.46,-.03,.03,-.025,.025,0x2a2a2a);return a}));g.add(h);
  var dr=dk2Box(.03,.05,.03,0xcdeefa,.9);g.add(dr);var st=dk2Box(.035,.2,.035,0xbfe6f8,.75);st.position.set(.14,.36,0);g.add(st);var rp=dk2Ripples(g,[[.2,0]],.245,ph,.12);
  dk2An(g,function(t){var c=(t+ph*2)%7,pump=c<2.4;h.rotation.z=pump?.35+Math.sin(c*7.8)*.3:.18;st.visible=pump&&c>.4;
    var u=(t*1.4+ph)%1;dr.visible=!pump;dr.position.set(.14,.43-.19*u,0);rp(t)});
  return g;
};
DK2B.laguinho_patos=function(dd){
  var g=new THREE.Group(),ph=dk2Ph(dd);
  g.add(dk2M('laguinho',function(){var a=[],i,z,S=[0xa9a8a0,0x9c9c94,0xb5b4ab,0x8f8e86];
    for(z=-.8;z<.8;z+=.1){var e=Math.sqrt(Math.max(0,1-Math.pow((z+.05)/.82,2)))*1.3;dkB(a,-e,e,0,.02,z,z+.1,0x6b5a3e);dk2Water(a,-e+.02,e-.02,.07,z,z+.1)}
    for(i=0;i<30;i++){var an=i/30*Math.PI*2,x=Math.cos(an)*1.32,zz=Math.sin(an)*.84,s=.1+(i%3)*.018;dkB(a,x-s,x+s,0,.1+(i%2)*.035,zz-s,zz+s,S[i%4])}
    [[-.6,-.25],[.35,.38],[.75,-.3]].forEach(function(p,k){dkB(a,p[0]-.12,p[0]+.12,.07,.08,p[1]-.1,p[1]+.1,0x4f9a3c);dkB(a,p[0]-.08,p[0]+.12,.07,.081,p[1]-.02,p[1]+.02,DK2W.a);if(k!==1){dkB(a,p[0]-.03,p[0]+.03,.08,.12,p[1]-.03,p[1]+.03,0xf2a6c0);dkB(a,p[0]-.012,p[0]+.012,.12,.13,p[1]-.012,p[1]+.012,0xf7d24a)}});
    [[1.2,.55],[1.35,.4],[1.05,.68],[-1.25,-.55],[-1.1,-.68]].forEach(function(p,k){var h=.38+(k%3)*.1;dkB(a,p[0]-.015,p[0]+.015,0,h,p[1]-.015,p[1]+.015,0x5c8a34);if(k%2===0)dkB(a,p[0]-.03,p[0]+.03,h-.12,h-.02,p[1]-.03,p[1]+.03,0x7a4f2a)});return a}));
  function duck(m){var d=new THREE.Group();d.add(dkMesh(dk2Geo('dk2|pato'+m,function(){var a=[],B=m?0xf4f1e6:0x8a6a4a,H=m?0xf4f1e6:0x2e7d4a;var k=m===2?.55:1;
      dkB(a,-.13*k,.11*k,0,.1*k,-.07*k,.07*k,m===2?0xf2d54a:B);dkB(a,-.17*k,-.11*k,.05*k,.11*k,-.035*k,.035*k,m===2?0xf2d54a:B);dkB(a,.05*k,.12*k,.08*k,.2*k,-.045*k,.045*k,m===2?0xf2d54a:H);dkB(a,.12*k,.17*k,.12*k,.15*k,-.025*k,.025*k,0xf08a1e);
      dkB(a,.1*k,.115*k,.16*k,.18*k,-.047*k,-.035*k,0x111111);dkB(a,.1*k,.115*k,.16*k,.18*k,.035*k,.047*k,0x111111);if(!m)dkB(a,.04*k,.1*k,.07*k,.09*k,-.05*k,.05*k,0xf4f1e6);if(m!==2)dkB(a,-.06*k,.06*k,.08*k,.105*k,-.075*k,.075*k,m?0xe6e1d2:0x6a5038);return a})));return d}
  var D=[duck(0),duck(1),duck(2)];D.forEach(function(d){g.add(d)});var wk=dk2Ripples(g,[[-.4,.2],[.5,-.15]],.075,ph,.18);
  dk2An(g,function(t){var bs=[0,2.6,-.38];D.forEach(function(d,i){var an=t*.32+ph+bs[i],rx=i===1?.55:.78,rz=i===1?.3:.46;d.position.set(Math.cos(an)*rx,.06+Math.sin(t*2.4+i)*.008,Math.sin(an)*rz);d.rotation.y=Math.atan2(-Math.cos(an)*rz,-Math.sin(an)*rx);d.rotation.z=Math.sin(t*2+i)*.04});
    wk(t);});
  return g;
};
/* riacho: liga com riachos, laguinho, cascata e o meio das pontes */
function dk2WaterAt(x,y){var d=decoAt(x,y);if(!d)return false;if(d.id==='riacho'||d.id==='laguinho_patos'||d.id==='cascata')return true;if(/^ponte_/.test(d.id)){var r=(d.r||0)%2;return r?(x===d.x&&y===d.y+1):(x===d.x+1&&y===d.y)}return false}
DK2B.riacho=function(dd){
  var x=dd&&dd.x!=null?dd.x:-99,y=dd&&dd.y!=null?dd.y:-99,r=((dd&&dd.r||0)%4+4)%4,W=[[0,-1],[1,0],[0,1],[-1,0]],m='',i;
  for(i=0;i<4;i++){var w=W[i];m+=dk2WaterAt(x+w[0],y+w[1])?'1':'0'}
  if(m==='0000')m='0101';
  var g=new THREE.Group(),inner=dk2Grp();inner.rotation.y=r*Math.PI/2;g.add(inner);
  inner.add(dk2M('riacho|'+m,function(){var a=[],S=[0xa9a8a0,0x9c9c94,0xb5b4ab,0x8f8e86],R=dkRng(m.charCodeAt(0)+m.length*7+parseInt(m,2)*31);
    dkB(a,-.5,.5,0,.012,-.5,.5,0x6f8f3e);dkB(a,-.3,.3,.012,.02,-.3,.3,0x6b5a3e);dk2Water(a,-.3,.3,.045,-.3,.3);
    var D=[[0,-1,'n'],[1,0,'e'],[0,1,'s'],[-1,0,'w']];
    D.forEach(function(d,k){var on=m[k]==='1';if(on){if(d[0])dkB(a,d[0]>0?.3:-.5,d[0]>0?.5:-.3,.012,.02,-.3,.3,0x6b5a3e);else dkB(a,-.3,.3,.012,.02,d[1]>0?.3:-.5,d[1]>0?.5:-.3,0x6b5a3e);
        if(d[0])dk2Water(a,d[0]>0?.3:-.5,d[0]>0?.5:-.3,.045,-.3,.3);else dk2Water(a,-.3,.3,.045,d[1]>0?.3:-.5,d[1]>0?.5:-.3)}
      else{for(var j=0;j<4;j++){var p=-.27+j*.18+R()*.04,s=.06+R()*.03,q=.34;if(d[0])dkB(a,d[0]*q-s,d[0]*q+s,0,.07+R()*.04,p-s,p+s,S[(j+k)%4]);else dkB(a,p-s,p+s,0,.07+R()*.04,d[1]*q-s,d[1]*q+s,S[(j+k)%4])}}});
    [[-.38,-.38],[.38,-.38],[-.38,.38],[.38,.38]].forEach(function(c,k){dkB(a,c[0]-.08,c[0]+.08,0,.06+(k%2)*.03,c[1]-.08,c[1]+.08,S[k])});
    for(i=0;i<3;i++){var fx=(R()-.5)*.8,fz=(R()-.5)*.8;if(Math.abs(fx)>.36||Math.abs(fz)>.36)dkB(a,fx-.015,fx+.015,.012,.12,fz-.015,fz+.015,0x5c9a3c)}
    return a}));
  /* listras de correnteza andando no sentido do riacho */
  var ax=(m[1]==='1'||m[3]==='1')&&!(m[0]==='1'&&m[2]==='1')?'x':'z',L=dk2Inst(inner,'streak',4);
  var ph=dk2Ph(dd);dk2An(g,function(t){for(var i=0;i<4;i++){var u=((t*.45+i/4+ph)%1)-.5,o=((i*37)%10/10-.5)*.4,k=1-Math.abs(u)*2;if(ax==='x')dk2Set(L,i,u,.047,o,.16*k,1,.03);else dk2Set(L,i,o,.047,u,.03,1,.16*k)}L.instanceMatrix.needsUpdate=true});
  return g;
};
function dk2Ponte(pedra){return function(){
  var g=new THREE.Group(),W=[0xb98a55,0xa87a48,0xc4975f,0x9c6f40],S=[0xa9a8a0,0x9c9c94,0xb5b4ab,0x8f8e86];
  g.add(dk2M(pedra?'ponte_pedra':'ponte_madeira',function(){var a=[],i;
    dkB(a,-.5,.5,0,.006,-.5,.5,0x6b5a3e);dk2Water(a,-.5,.5,.014,-.5,.5);
    if(pedra){dkB(a,-1.5,1.5,.014,.04,-.4,.4,S[0]);for(i=0;i<12;i++){var x=-1.5+i*.25;dkB(a,x+.01,x+.24,.04,.05,-.38,.38,S[(i%3)+1])}
      [-1,1].forEach(function(sd){for(i=0;i<6;i++){var x2=-1.5+i*.5;dkB(a,x2+.01,x2+.49,.05,.36,sd*.41-.05,sd*.41+.05,S[i%4]);dkB(a,x2,x2+.5,.36,.41,sd*.41-.065,sd*.41+.065,S[(i+2)%4])}
        dkB(a,-1.5,-.5,0,.05,sd*.41-.05,sd*.41+.05,S[1]);dkB(a,.5,1.5,0,.05,sd*.41-.05,sd*.41+.05,S[1])});
      dkB(a,-.5,-.46,0,.1,-.4,.4,S[1]);dkB(a,.46,.5,0,.1,-.4,.4,S[1])}
    else{for(i=0;i<15;i++){var x3=-1.5+i*.2;dkB(a,x3+.008,x3+.192,.016,.045,-.44,.44,W[i%4]);dkB(a,x3+.09,x3+.11,.045,.048,-.4,-.36,0x5a5f63);dkB(a,x3+.09,x3+.11,.045,.048,.36,.4,0x5a5f63)}
      dkB(a,-1.45,1.45,0,.016,-.4,-.3,0x6e4524);dkB(a,-1.45,1.45,0,.016,.3,.4,0x6e4524);
      [-1,1].forEach(function(sd){[-1.38,-.5,.5,1.38].forEach(function(x){dkB(a,x-.045,x+.045,0,.52,sd*.45-.045,sd*.45+.045,0x7a5232)});dkB(a,-1.42,1.42,.46,.52,sd*.45-.035,sd*.45+.035,0x9c6f40);dkB(a,-1.38,1.38,.24,.28,sd*.45-.02,sd*.45+.02,0x8a5a33)})}
    return a}));
  return g;
}}
DK2B.ponte_madeira=dk2Ponte(0);DK2B.ponte_pedra=dk2Ponte(1);
DK2B.cascata=function(dd){
  var g=new THREE.Group(),ph=dk2Ph(dd);
  g.add(dk2M('cascata',function(){var a=[],S=[0x9c9c94,0x8a8a82,0xa9a8a0,0x7f7f78,0xb5b4ab],i,R=dkRng(77);
    dkB(a,-.95,.95,0,.02,-.25,.95,0x6b5a3e);dk2Water(a,-.82,.82,.08,-.2,.82);
    for(i=0;i<16;i++){var an=i/16*Math.PI,x=Math.cos(an)*.9,z=.3+Math.sin(an)*.6;dkB(a,x-.11,x+.11,0,.13+(i%2)*.03,z-.11,z+.11,S[i%5])}
    dkB(a,-.95,-.8,0,.14,-.25,.3,S[1]);dkB(a,.8,.95,0,.14,-.25,.3,S[2]);
    var L=[[-.95,.95,0,.45,-.95,-.25],[-.85,.85,.45,.8,-.95,-.35],[-.7,.65,.8,1.12,-.95,-.45],[-.5,.5,1.12,1.38,-.92,-.52],[-.32,.3,1.38,1.56,-.88,-.6]];
    L.forEach(function(l,k){var nx=Math.round((l[1]-l[0])/.22);for(var j=0;j<nx;j++){var x0=l[0]+j*(l[1]-l[0])/nx,x1=x0+(l[1]-l[0])/nx,jy=R()*.05;dkB(a,x0,x1,l[2],l[3]+jy,l[4]+R()*.05,l[5]-R()*.03,S[(j+k)%5])}});
    dkB(a,-.14,.14,1.4,1.57,-.6,-.32,S[3]);dk2Water(a,-.12,.12,1.56,-.58,-.36);
    dkB(a,-.13,.13,.3,1.42,-.34,-.3,DK2W.c);dkB(a,-.11,.11,.2,1.45,-.3,-.27,0xa8dcf2);
    [[-.7,.82,-.6],[.6,.5,-.7],[-.4,1.16,-.7],[.45,1.14,-.62],[-.75,.45,-.4]].forEach(function(p){dkB(a,p[0]-.1,p[0]+.1,p[1],p[1]+.05,p[2]-.08,p[2]+.08,0x5c9a3c);dkB(a,p[0]-.04,p[0]+.08,p[1]+.05,p[1]+.1,p[2]-.04,p[2]+.05,0x4b8a34)});
    [[-.6,.0],[.65,.1]].forEach(function(p){dkB(a,p[0]-.015,p[0]+.015,.08,.38,p[1]-.015,p[1]+.015,0x5c8a34)});return a}));
  var D=[];for(var i=0;i<9;i++){var m=dk2Box(.05,.14,.02,0xf2fbff,.8);g.add(m);D.push(m)}
  var rp=dk2Ripples(g,[[0,-.12],[-.18,0],[.2,.02],[0,.18]],.082,ph,.22);
  var fo=dk2Box(.3,.05,.12,0xffffff,.55);fo.position.set(0,.1,-.2);g.add(fo);
  dk2An(g,function(t){D.forEach(function(m,i){var u=(t*1.3+i/9+ph)%1;m.position.set(((i*3)%5-2)*.045,1.45-1.3*u,-.26+u*.05);m.scale.y=.6+u});rp(t);fo.scale.set(1+Math.sin(t*6)*.1,1,1+Math.cos(t*5)*.15)});
  return g;
};
function dk2Fonte(mar){return function(dd){
  var g=new THREE.Group(),ph=dk2Ph(dd),C=mar?[0xece8df,0xdedad0,0xf4f1ea,0xd2cec4]:[0xb5523b,0xa8472f,0xc25e45,0x9e4430],T=mar?0xf7f4ee:0xcfc6b0;
  g.add(dk2M(mar?'fonte_marmore':'fonte_tijolo',function(){var a=[],i;dkB(a,-.95,.95,0,.04,-.95,.95,mar?0xcfcac0:0x8f8e86);
    for(i=0;i<32;i++){var an=i/32*Math.PI*2,x=Math.cos(an)*.8,z=Math.sin(an)*.8;dkB(a,x-.09,x+.09,.04,.3,z-.09,z+.09,C[i%4]);dkB(a,x-.1,x+.1,.3,.36,z-.1,z+.1,T)}
    dkB(a,-.72,.72,.04,.06,-.72,.72,DK2W.deep);for(var zq=-.72;zq<.72;zq+=.08){var ew=Math.sqrt(Math.max(0,.53-zq*zq-.08*Math.abs(zq)));dk2Water(a,-ew,ew,.26,zq,zq+.08)}
    dkB(a,-.13,.13,.06,.75,-.13,.13,C[0]);dkB(a,-.17,.17,.2,.26,-.17,.17,T);
    dkB(a,-.4,.4,.72,.8,-.4,.4,T);dkB(a,-.4,.4,.8,.86,-.4,-.34,C[1]);dkB(a,-.4,.4,.8,.86,.34,.4,C[1]);dkB(a,-.4,-.34,.8,.86,-.34,.34,C[1]);dkB(a,.34,.4,.8,.86,-.34,.34,C[1]);dk2Water(a,-.34,.34,.845,-.34,.34);
    dkB(a,-.07,.07,.86,1.2,-.07,.07,C[0]);dkB(a,-.2,.2,1.18,1.23,-.2,.2,T);dkB(a,-.2,.2,1.23,1.27,-.2,-.16,C[2]);dkB(a,-.2,.2,1.23,1.27,.16,.2,C[2]);dkB(a,-.2,-.16,1.23,1.27,-.16,.16,C[2]);dkB(a,.16,.2,1.23,1.27,-.16,.16,C[2]);dk2Water(a,-.16,.16,1.26,-.16,.16);
    dkB(a,-.035,.035,1.26,1.42,-.035,.035,mar?0xd8b45a:T);dkB(a,-.05,.05,1.42,1.47,-.05,.05,mar?0xe6c46a:T);
    if(mar){[[.5,.5],[-.5,-.5]].forEach(function(p){dkB(a,p[0]-.2,p[0]+.2,.34,.345,p[1]-.01,p[1]+.01,0xb8b4aa)})}return a}));
  var d1=dk2Drops(g,8,function(i){var an=i/8*Math.PI*2;return [Math.cos(an)*.18,1.24,Math.sin(an)*.18]},function(i){var an=i/8*Math.PI*2;return [Math.cos(an)*.3,.85,Math.sin(an)*.3]},.6,ph);
  var d2=dk2Drops(g,12,function(i){var an=i/12*Math.PI*2;return [Math.cos(an)*.4,.83,Math.sin(an)*.4]},function(i){var an=i/12*Math.PI*2;return [Math.cos(an)*.58,.26,Math.sin(an)*.58]},.7,ph+.3);
  var d3=dk2Drops(g,5,function(){return [0,1.47,0,.12]},function(i){var an=i/5*Math.PI*2;return [Math.cos(an)*.12,1.26,Math.sin(an)*.12]},.55,ph);
  var rp=dk2Ripples(g,[[.55,.1],[-.5,.25],[.1,-.55],[-.2,.52]],.265,ph,.2);
  dk2An(g,function(t){d1(t);d2(t);d3(t);rp(t)});return g;
}}
DK2B.fonte_tijolo=dk2Fonte(0);DK2B.fonte_marmore=dk2Fonte(1);

/* ---------- BICHINHOS E ESTÁTUAS ---------- */
function dk2Gnome(a,hat,shirt){
  dkB(a,-.07,-.01,0,.05,-.05,.06,0x4a3424);dkB(a,.01,.07,0,.05,-.05,.06,0x4a3424);dkB(a,-.075,.075,.05,.14,-.055,.055,0x3b5a8a);
  dkB(a,-.09,.09,.14,.27,-.065,.065,shirt);dkB(a,-.092,.092,.14,.16,-.067,.067,0x3a2a1a);dkB(a,-.012,.012,.141,.159,.066,.07,0xd8a93a);
  dkB(a,-.065,.065,.27,.37,-.06,.06,0xf0c8a0);dkB(a,-.07,.07,.23,.32,.04,.085,0xf4f2ec);dkB(a,-.045,.045,.19,.24,.06,.09,0xf4f2ec);dkB(a,-.018,.018,.31,.335,.06,.085,0xe89a8a);
  dkB(a,-.045,-.025,.335,.35,.058,.062,0x111111);dkB(a,.025,.045,.335,.35,.058,.062,0x111111);
  dkB(a,-.08,.08,.36,.42,-.075,.075,hat);dkB(a,-.06,.06,.42,.48,-.06,.055,hat);dkB(a,-.04,.04,.48,.54,-.045,.035,hat);dkB(a,-.022,.022,.54,.6,-.03,.015,hat);dkB(a,-.012,.012,.6,.64,-.025,-.005,hat);
}
DK2B.anao_jardim=function(dd){
  var g=new THREE.Group();g.add(dk2M('anao_jardim',function(){var a=[];dkB(a,-.16,.16,0,.03,-.16,.16,0x6f9a4a);dk2Gnome(a,0xd8402e,0x4f8f3e);dkB(a,.09,.13,.16,.25,-.03,.03,0x4f8f3e);dkB(a,.1,.13,.25,.4,-.025,.025,0x4f8f3e);dkB(a,.095,.135,.4,.45,-.03,.03,0xf0c8a0);
    dkB(a,-.13,-.09,.16,.25,-.03,.03,0x4f8f3e);dkB(a,-.14,-.1,.1,.16,-.03,.03,0xf0c8a0);dkB(a,-.2,-.12,.02,.1,.08,.16,0xd8402e);dkB(a,-.18,-.14,.1,.12,.1,.14,0xf7d24a);return a}));return g};
DK2B.anao_pescador=function(dd){
  var g=new THREE.Group(),ph=dk2Ph(dd);g.add(dk2M('anao_pescador',function(){var a=[];dkB(a,-.18,.18,0,.03,-.18,.18,0x6f9a4a);dk2Gnome(a,0x3b6fd0,0xd88a2e);dkB(a,-.12,.12,.0,.05,.12,.34,0x6b5a3e);dkB(a,-.1,.1,.03,.055,.14,.32,DK2W.a);
    dkB(a,-.1,-.06,.16,.24,-.02,.06,0xd88a2e);dkB(a,.06,.1,.16,.24,-.02,.06,0xd88a2e);dkB(a,-.03,.03,.18,.22,.05,.1,0xf0c8a0);return a}));
  var rod=dk2Grp(0,.2,.08);rod.add(dk2M('anao_vara',function(){var a=[];for(var i=0;i<8;i++)dkB(a,-.008,.008,i*.035,i*.035+.04,i*.03,i*.03+.04,0x7a5232);dkB(a,-.003,.003,.05,.28,.25,.257,0xdddddd);return a}));g.add(rod);
  var bo=dk2Box(.03,.03,.03,0xe8402e);bo.position.set(0,.06,.25);g.add(bo);var rp=dk2Ripples(g,[[0,.25]],.058,ph,.08);
  dk2An(g,function(t){var c=(t+ph)%5,b=c>3.6&&c<4.1?-.02:0;rod.rotation.x=(c>3.6&&c<4.2?.12:0)+Math.sin(t*1.3)*.02;bo.position.y=.065+Math.sin(t*3+ph)*.006+b;rp(t)});return g};
DK2B.anao_lanterna=function(dd){
  var g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({vertexColors:true});g.add(dk2M('anao_lanterna',function(){var a=[];dkB(a,-.16,.16,0,.03,-.16,.16,0x6f9a4a);dk2Gnome(a,0x6b3fa0,0x2f7d8a);dkB(a,.09,.13,.16,.26,-.03,.06,0x2f7d8a);dkB(a,.1,.14,.2,.24,.05,.1,0xf0c8a0);
    dkB(a,.1,.14,.1,.2,.09,.11,0x2a2a2a);dkB(a,.07,.17,.06,.08,.07,.13,0x2a2a2a);dkB(a,.07,.17,-.0,.02,.07,.13,0x2a2a2a);return a}));
  g.add(dk2Glow('anao_luz',function(){var a=[];dkB(a,.08,.16,.02,.06,.08,.12,0xffcf72);return a},mat));dk2Lamp(g,mat,[[.12,.05,.1]]);return g};
DK2B.flamingo=function(dd){
  var g=new THREE.Group(),P=0xf28aa8,P2=0xe06f90,ph=dk2Ph(dd);
  g.add(dk2M('flamingo',function(){var a=[];dkB(a,-.012,.012,0,.36,-.03,-.006,P2);dkB(a,-.012,.012,.2,.22,-.03,.05,P2);dkB(a,-.012,.012,.22,.36,.03,.05,P2);dkB(a,-.03,.04,0,.012,-.04,.0,0x5a5f63);
    dkB(a,-.12,.08,.36,.5,-.065,.065,P);dkB(a,-.18,-.1,.42,.5,-.05,.05,P2);dkB(a,-.06,.06,.4,.47,-.07,.07,P2);return a}));
  var n=dk2Grp(.05,.48,0);n.add(dk2M('flamingo_pescoco',function(){var a=[];dkB(a,0,.04,0,.1,-.02,.02,P);dkB(a,.0,.04,.1,.2,-.02,.02,P);dkB(a,-.04,.01,.18,.26,-.02,.02,P);dkB(a,-.04,0,.26,.32,-.02,.02,P);dkB(a,-.04,.04,.32,.38,-.03,.03,P);dkB(a,.04,.08,.31,.36,-.015,.015,0xf4f2ec);dkB(a,.06,.09,.29,.33,-.012,.012,0x222222);dkB(a,.005,.02,.35,.365,-.032,-.025,0x111111);dkB(a,.005,.02,.35,.365,.025,.032,0x111111);return a}));g.add(n);
  dk2An(g,function(t){var c=(t+ph*2)%7;n.rotation.z=c<1.2?-Math.sin(c/1.2*Math.PI)*.9:Math.sin(t*1.5)*.04});return g};
DK2B.sapo_pedra=function(){var g=new THREE.Group();g.add(dk2M('sapo',function(){var a=[],S=0x8a9a7c,S2=0x7a8a6c,S3=0x9aaa8c;dkB(a,-.2,.2,0,.04,-.2,.2,S2);dkB(a,-.15,.13,.04,.18,-.13,.13,S);dkB(a,-.08,.15,.12,.24,-.11,.11,S3);
  dkB(a,.04,.12,.22,.28,-.11,-.04,S);dkB(a,.04,.12,.22,.28,.04,.11,S);dkB(a,.07,.11,.24,.27,-.1,-.06,0x3a3f34);dkB(a,.07,.11,.24,.27,.06,.1,0x3a3f34);dkB(a,.13,.155,.15,.165,-.07,.07,S2);
  dkB(a,-.18,-.06,.04,.12,-.18,-.12,S2);dkB(a,-.18,-.06,.04,.12,.12,.18,S2);dkB(a,.08,.18,.04,.08,-.16,-.1,S2);dkB(a,.08,.18,.04,.08,.1,.16,S2);dkB(a,-.06,.02,.16,.18,.0,.06,0x6f9a4a);return a}));return g};
DK2B.coruja_toco=function(dd){
  var g=new THREE.Group(),B=0xa07a4f,B2=0x86623c,ph=dk2Ph(dd);
  g.add(dk2M('coruja_corpo',function(){var a=[];dkB(a,-.2,.2,0,.3,-.2,.2,0x6e4524);dkB(a,-.22,.22,0,.06,-.22,.22,0x5a381c);dkB(a,-.17,.17,.3,.31,-.17,.17,0xd2a86e);dkB(a,-.1,.1,.31,.315,-.1,.1,0xb98a55);
    dkB(a,-.12,.12,.31,.55,-.1,.1,B);dkB(a,-.08,.08,.33,.5,.09,.11,0xe6d2a8);dkB(a,-.14,-.11,.35,.52,-.08,.06,B2);dkB(a,.11,.14,.35,.52,-.08,.06,B2);dkB(a,-.06,-.02,.31,.33,.06,.12,0xf0a020);dkB(a,.02,.06,.31,.33,.06,.12,0xf0a020);return a}));
  var h=dk2Grp(0,.55,0);h.add(dk2M('coruja_cabeca',function(){var a=[];dkB(a,-.12,.12,0,.18,-.1,.1,B);dkB(a,-.12,-.06,.18,.24,-.04,.04,B2);dkB(a,.06,.12,.18,.24,-.04,.04,B2);dkB(a,-.1,.1,.03,.15,.09,.11,0xe6d2a8);dkB(a,-.015,.015,.04,.08,.1,.13,0xc9a03a);return a}));
  var E=[-.05,.05].map(function(x){var e=dkMesh(dk2Geo('dk2|olho',function(){var a=[];dkB(a,-.035,.035,-.035,.035,0,.012,0xf7d24a);dkB(a,-.015,.015,-.015,.015,.012,.016,0x111111);return a}));e.position.set(x,.1,.11);h.add(e);return e});
  g.add(h);dk2An(g,function(t){var c=(t+ph*3)%8;h.rotation.y=c<2?0:c<3?(c-2)*1.1:c<5?1.1:c<6.5?1.1-(c-5)*1.47:c<7?-1.1+(c-6.5)*2.2:0;var bl=(t*1.7+ph)%4<.15;E.forEach(function(e){e.scale.y=bl?.15:1})});return g};
DK2B.estatua_galinha=function(){var g=new THREE.Group(),S=0xc9c6bc,S2=0xb5b2a8,S3=0xdcd9d0;g.add(dk2M('est_galinha',function(){var a=[];dkB(a,-.3,.3,0,.08,-.3,.3,S2);dkB(a,-.24,.24,.08,.3,-.24,.24,S);dkB(a,-.27,.27,.3,.35,-.27,.27,S3);
  dkB(a,-.14,.1,.35,.55,-.1,.1,S3);dkB(a,-.2,-.12,.45,.62,-.06,.06,S);dkB(a,.06,.16,.5,.68,-.07,.07,S3);dkB(a,.16,.21,.58,.61,-.02,.02,S);dkB(a,.08,.14,.68,.72,-.015,.015,S2);dkB(a,.12,.15,.52,.56,-.015,.015,S2);
  dkB(a,-.05,-.02,.35,.38,-.04,.04,S2);dkB(a,-.12,.06,.45,.52,-.105,-.1,S);dkB(a,-.12,.06,.45,.52,.1,.105,S);dkB(a,-.2,.2,.12,.2,.24,.245,0xa8a59b);return a}));return g};
DK2B.estatua_vaca=function(){var g=new THREE.Group(),S=0xa8a49a,S2=0x9a968c,S3=0xbab6ac;g.add(dk2M('est_vaca',function(){var a=[];dkB(a,-.9,.9,0,.08,-.42,.42,0xb5b2a8);dkB(a,-.82,.82,.08,.3,-.34,.34,0xc9c6bc);dkB(a,-.86,.86,.3,.35,-.38,.38,0xdcd9d0);
  [[-.38,-.12],[-.38,.12],[.32,-.12],[.32,.12]].forEach(function(p){dkB(a,p[0]-.06,p[0]+.06,.35,.62,p[1]-.06,p[1]+.06,S)});dkB(a,-.48,.42,.6,.92,-.18,.18,S3);dkB(a,.38,.62,.72,1.0,-.12,.12,S3);dkB(a,.56,.66,.72,.84,-.1,.1,S);
  dkB(a,.44,.5,1.0,1.06,-.16,-.1,S2);dkB(a,.44,.5,1.0,1.06,.1,.16,S2);dkB(a,.44,.5,.9,.95,-.17,-.12,S);dkB(a,.44,.5,.9,.95,.12,.17,S);dkB(a,-.52,-.48,.6,.88,-.02,.02,S2);dkB(a,-.2,.1,.58,.62,-.1,.1,S2);
  dkB(a,-.3,-.05,.75,.92,.18,.185,S2);dkB(a,.05,.25,.65,.82,-.185,-.18,S2);dkB(a,-.5,.5,.14,.24,.34,.345,0xa8a59b);return a}));return g};
DK2B.casinha_passaro=function(dd){
  var g=new THREE.Group(),ph=dk2Ph(dd),Bl=0x5b8fd0,R=0xc0392b;
  g.add(dk2M('casinha_passaro',function(){var a=[];dkB(a,-.12,.12,0,.05,-.12,.12,0x8f8e86);dkB(a,-.035,.035,0,1.22,-.035,.035,0x7a5232);dkB(a,-.15,.15,1.2,1.24,-.15,.15,0x6e4524);
    dkB(a,-.13,.13,1.24,1.5,-.13,.13,Bl);dkB(a,-.045,.045,1.35,1.44,.13,.135,0x1a1a1a);dkB(a,-.01,.01,1.3,1.32,.13,.2,0x6e4524);
    for(var i=0;i<4;i++){var w=.17-i*.045;dkB(a,-w,w,1.5+i*.04,1.54+i*.04,-.17,.17,i%2?R:0xa83226)}dkB(a,-.02,.02,1.66,1.7,-.17,.17,0x6e4524);dkB(a,-.13,.13,1.26,1.28,.131,.133,0xf4f1ea);return a}));
  var b=dk2Bird(0xd8402e,0xf2d6a0);g.add(b);
  dk2An(g,function(t){var c=(t+ph*2)%11,x=0,y=1.31,z=.12,fly=0,ry=-Math.PI/2,vis=1;
    if(c<.8){z=.06+c/.8*.12}else if(c<4){z=.18;b.userData.head.rotation.y=Math.sin(c*2.3)*.5}else if(c<7){var u=(c-4)/3,an=u*Math.PI*2;x=Math.sin(an)*.55;z=.18+(1-Math.cos(an))*.3;y=1.31+Math.sin(u*Math.PI)*.35;ry=Math.atan2(-Math.sin(an)*.3,Math.cos(an)*.55);fly=1}
    else if(c<7.8){z=.18;}else if(c<8.6){z=.18-(c-7.8)/.8*.14}else vis=0;
    b.visible=!!vis;b.position.set(x,y,z);b.rotation.y=ry;b.userData.flap(t,fly)});return g};
DK2B.comedouro_passaros=function(dd){
  var g=new THREE.Group(),ph=dk2Ph(dd);
  g.add(dk2M('comedouro',function(){var a=[];dkB(a,-.12,.12,0,.05,-.12,.12,0x8f8e86);dkB(a,-.035,.035,0,1.1,-.035,.035,0x7a5232);dkB(a,-.24,.24,1.1,1.14,-.2,.2,0x8a5a33);dkB(a,-.24,.24,1.14,1.18,-.2,-.17,0x6e4524);dkB(a,-.24,.24,1.14,1.18,.17,.2,0x6e4524);
    dkB(a,-.2,.2,1.14,1.16,-.16,.16,0xd9b86a);for(var i=0;i<6;i++)dkB(a,-.15+i*.06,-.13+i*.06,1.16,1.17,-.1+(i%3)*.08,-.08+(i%3)*.08,0xa8783a);
    [[-.2,-.16],[.2,-.16],[-.2,.16],[.2,.16]].forEach(function(p){dkB(a,p[0]-.015,p[0]+.015,1.14,1.38,p[1]-.015,p[1]+.015,0x6e4524)});dkB(a,-.28,.28,1.38,1.42,-.24,.24,0x8a5a33);dkB(a,-.2,.2,1.42,1.46,-.18,.18,0x6e4524);dkB(a,-.1,.1,1.46,1.5,-.1,.1,0x8a5a33);return a}));
  var B=[dk2Bird(0xc9a03a,0xf2e6c8),dk2Bird(0x6b4a2a,0xe0c8a0)];B.forEach(function(b){g.add(b)});
  dk2An(g,function(t){B.forEach(function(b,i){var c=(t+ph*2+i*4.3)%9,x=i?-.12:.12,y=1.17,z=i?.06:-.05,fly=0,vis=1,ry=i?0:Math.PI;
    if(c<1.2){var u=1-c/1.2;x+=(i?-1:1)*u*1.4;y+=u*u*1;fly=1}else if(c<6){var k=(c-1.2)%1.3;b.userData.head.rotation.z=k<.35?-.6:0}else if(c<7.2){var v=(c-6)/1.2;x+=(i?-1:1)*v*1.4;y+=v*v*1;fly=1}else vis=0;
    b.visible=!!vis;b.position.set(x,y,z);b.rotation.y=ry;b.userData.flap(t,fly)})});return g};
DK2B.gato_telhadinho=function(dd){
  var g=new THREE.Group(),ph=dk2Ph(dd),W=0xc4975f,W2=0xa87a48,O=0xe39a4a,O2=0xc8782e;
  g.add(dk2M('gato_casa',function(){var a=[];dkB(a,-.34,.34,0,.04,-.3,.3,0x8a5a33);dkB(a,-.3,.3,.04,.46,-.26,.26,W);for(var y=.1;y<.46;y+=.09)dkB(a,-.305,.305,y,y+.01,-.265,.265,W2);
    dkB(a,-.1,.1,.04,.3,.26,.265,0x2a2018);dkB(a,-.1,.1,.3,.33,.26,.27,W2);dkB(a,-.38,.38,.46,.52,-.33,.33,0xb8452f);dkB(a,-.35,.35,.52,.54,-.3,.3,0xa83a26);
    dkB(a,.12,.24,.04,.07,.3,.38,0x9aa6b0);dkB(a,.14,.22,.07,.075,.32,.36,0x7a5232);return a}));
  var c=dk2Grp(0,.54,0);c.add(dk2M('gato',function(){var a=[];dkB(a,-.17,.13,0,.11,-.1,.1,O);dkB(a,-.12,-.08,.105,.112,-.09,.09,O2);dkB(a,-.02,.02,.105,.112,-.09,.09,O2);dkB(a,.06,.1,.105,.112,-.09,.09,O2);
    dkB(a,.09,.22,0,.1,.0,.12,O);dkB(a,.11,.15,.1,.14,.0,.04,O2);dkB(a,.17,.21,.1,.14,.0,.04,O2);dkB(a,.12,.14,.05,.055,.12,.122,0x3a2a1a);dkB(a,.17,.19,.05,.055,.12,.122,0x3a2a1a);dkB(a,.15,.16,.03,.04,.12,.123,0xe89a8a);dkB(a,.06,.14,0,.04,.08,.13,0xf4f1ea);return a}));
  var tl=dk2Grp(-.16,.03,.05);tl.add(dk2M('gato_rabo',function(){var a=[];dkB(a,-.02,.02,0,.035,0,.18,O);dkB(a,-.022,.022,0,.037,.14,.2,O2);return a}));c.add(tl);g.add(c);
  dk2An(g,function(t){c.scale.y=1+Math.sin(t*1.9+ph)*.04;var k=(t+ph)%6;tl.rotation.y=k<1?Math.sin(k*Math.PI*3)*.4:Math.sin(t*.7)*.08});return g};
DK2B.cachorro_casinha=function(dd){
  var g=new THREE.Group(),ph=dk2Ph(dd),R=0xb8452f,R2=0xa33a26,D=0xc98a4a,D2=0x8a5a2a;
  g.add(dk2M('cao_casa',function(){var a=[];dkB(a,-.92,.02,0,.04,-.42,.42,0x8a5a33);dkB(a,-.86,-.04,.04,.6,-.36,.36,R);for(var y=.12;y<.6;y+=.12)dkB(a,-.865,-.035,y,y+.012,-.365,.365,R2);
    dkB(a,-.15,-.034,.04,.42,-.15,.15,0x1e1712);dkB(a,-.035,-.03,.42,.46,-.17,.17,0xf4f1ea);dkB(a,-.035,-.03,.04,.46,-.19,-.15,0xf4f1ea);dkB(a,-.035,-.03,.04,.46,.15,.19,0xf4f1ea);
    for(var i=0;i<5;i++){var w=.44-i*.09;dkB(a,-.9,0,.6+i*.07,.67+i*.07,-w,w,i%2?0x5a5f66:0x4a4f56)}dkB(a,-.035,-.028,.48,.56,-.1,.1,0xd8b06a);
    dkB(a,.62,.82,.0,.06,.18,.36,0x3b6fd0);dkB(a,.65,.79,.04,.065,.21,.33,0x8a5a2a);dkB(a,.4,.56,.0,.03,.3,.34,0xf4f1ea);dkB(a,.38,.42,.0,.04,.28,.36,0xf4f1ea);dkB(a,.54,.58,.0,.04,.28,.36,0xf4f1ea);return a}));
  var dog=dk2Grp(.35,0,-.05);g.add(dog);
  dog.add(dk2M('cao',function(){var a=[];dkB(a,-.22,.16,0,.16,-.11,.11,D);dkB(a,-.2,-.08,0,.06,-.16,.16,D);dkB(a,.06,.2,0,.06,.1,.18,D);dkB(a,.06,.2,0,.06,-.18,-.1,D);dkB(a,-.1,.1,.0,.12,-.112,.112,D);dkB(a,-.05,.15,.14,.17,-.06,.06,0xb87a3c);return a}));
  var hd=dk2Grp(.16,.12,0);hd.add(dk2M('cao_cabeca',function(){var a=[];dkB(a,0,.15,0,.15,-.09,.09,D);dkB(a,.12,.22,.0,.08,-.05,.05,0xe0b07a);dkB(a,.2,.235,.05,.085,-.025,.025,0x1a1a1a);dkB(a,.1,.13,.09,.12,-.092,-.06,0x1a1a1a);dkB(a,.1,.13,.09,.12,.06,.092,0x1a1a1a);
    dkB(a,.0,.08,-.03,.15,-.12,-.09,D2);dkB(a,.0,.08,-.03,.15,.09,.12,D2);dkB(a,.05,.09,-.01,.03,-.02,.02,0xe06a7a);dkB(a,-.02,.02,0,.04,-.095,.095,0xd8402e);return a}));dog.add(hd);
  var tl=dk2Grp(-.22,.12,0);tl.add(dk2M('cao_rabo',function(){var a=[];dkB(a,-.14,0,-.02,.02,-.02,.02,D);dkB(a,-.16,-.12,-.022,.022,-.022,.022,0xf4f1ea);return a}));dog.add(tl);
  dk2An(g,function(t){var c=(t+ph*2)%9,awake=c<5;tl.rotation.y=awake?Math.sin(t*16)*.6:Math.sin(t*2)*.1;tl.rotation.z=awake?.5:.1;hd.rotation.z=awake?.1+Math.sin(t*2.2)*.05:-.35;hd.rotation.y=awake?Math.sin(t*.9)*.35:0;dog.scale.y=1+(awake?0:Math.sin(t*2)*.03)});return g};
DK2B.coelhos_toca=function(dd){
  var g=new THREE.Group(),ph=dk2Ph(dd);
  g.add(dk2M('toca',function(){var a=[];dkB(a,-.4,.4,0,.06,-.4,.4,0x6f9a4a);dkB(a,-.34,.34,.06,.12,-.34,.34,0x7aa652);dkB(a,-.24,.24,.12,.16,-.24,.24,0x86b25c);dkB(a,-.2,-.04,.12,.165,-.18,-.02,0x1e1712);dkB(a,.06,.22,.06,.125,.08,.24,0x1e1712);
    dkB(a,.2,.24,.12,.22,-.22,-.18,0x5c9a3c);dkB(a,-.32,-.28,.06,.18,.2,.24,0x5c9a3c);dkB(a,.28,.31,.06,.09,-.05,-.02,0xffffff);dkB(a,-.06,-.03,.16,.19,.12,.15,0xf7d24a);dkB(a,.1,.14,.13,.15,-.2,-.16,0x9c9c94);return a}));
  function bun(col){var b=dk2Grp();b.add(dk2M('coelho'+col,function(){var a=[];dkB(a,-.06,.06,0,.12,-.05,.05,col);dkB(a,-.045,.045,.12,.2,-.045,.05,col);dkB(a,-.035,-.01,.2,.3,-.015,.005,col);dkB(a,.01,.035,.2,.3,-.015,.005,col);dkB(a,-.03,-.015,.21,.28,.0,.007,0xf2a6c0);dkB(a,.015,.03,.21,.28,.0,.007,0xf2a6c0);
    dkB(a,-.03,-.015,.16,.175,.05,.053,0x111111);dkB(a,.015,.03,.16,.175,.05,.053,0x111111);dkB(a,-.008,.008,.145,.155,.05,.055,0xe89a8a);dkB(a,-.02,.02,.0,.04,-.07,-.05,0xf4f1ea);return a}));return b}
  var B=[[bun(0xf4f1ea),-.12,-.1],[bun(0xa07a4f),.14,.16]];B.forEach(function(q){q[0].position.set(q[1],0,q[2]);g.add(q[0])});
  dk2An(g,function(t){B.forEach(function(q,i){var c=(t+ph*2+i*3.1)%7.5,h=c<.4?c/.4:c<4?1:c<4.4?1-(c-4)/.4:0;q[0].position.y=-.32+h*.44;q[0].rotation.y=c<4?Math.sin(c*1.7+i)*.6:0;q[0].visible=h>0})});return g};
DK2B.borboletario=function(dd){
  var g=new THREE.Group(),ph=dk2Ph(dd);
  g.add(dk2M('borboletario',function(){var a=[],i,R=dkRng(31),F=[0xf2a6c0,0xf7d24a,0xc77dd6,0xffffff,0xe8472f,0x7ab0f0];dkB(a,-.95,.95,0,.18,-.95,-.85,0x8a5a33);dkB(a,-.95,.95,0,.18,.85,.95,0x8a5a33);dkB(a,-.95,-.85,0,.18,-.85,.85,0x7a5232);dkB(a,.85,.95,0,.18,-.85,.85,0x7a5232);dkB(a,-.85,.85,0,.13,-.85,.85,0x5a4030);dkB(a,-.85,.85,.13,.15,-.85,.85,0x5c8f3a);
    for(i=0;i<56;i++){var x=(R()-.5)*1.6,z=(R()-.5)*1.6,h=.2+R()*.28,c=F[i%6];dkB(a,x-.012,x+.012,.15,h,z-.012,z+.012,0x4f8f3e);dkB(a,x-.06,x+.06,.15,.2+R()*.05,z-.06,z+.06,i%2?0x5c9a3c:0x4b8a34);dkB(a,x-.04,x+.04,h,h+.05,z-.04,z+.04,c);dkB(a,x-.015,x+.015,h+.05,h+.06,z-.015,z+.015,0xf7d24a)}
    [-.7,.7].forEach(function(x){dkB(a,x-.03,x+.03,.15,1.15,-.03,.03,0xf4f1ea)});dkB(a,-.73,.73,1.12,1.18,-.04,.04,0xf4f1ea);dkB(a,-.5,.5,1.18,1.22,-.03,.03,0xf4f1ea);
    for(i=0;i<8;i++){var y=.3+i*.11;dkB(a,-.72,-.66,y,y+.05,.03,.07,i%2?0x5c9a3c:0x4b8a34);dkB(a,.66,.72,y,y+.05,-.07,-.03,i%2?0x4b8a34:0x5c9a3c)}
    dkB(a,-.12,.12,.15,.17,.5,.6,0xd2c39a);return a}));
  var C=[0xf28a2e,0x7ab0f0,0xf7d24a,0xe86a8e,0xffffff,0xc77dd6],B=C.map(function(c,i){var b=dk2Grp(),w1=dk2Box(.08,.006,.06,c),w2=dk2Box(.08,.006,.06,c),bd=dk2Box(.012,.014,.06,0x2a2018);var p1=dk2Grp(),p2=dk2Grp();w1.position.x=.04;w2.position.x=-.04;p1.add(w1);p2.add(w2);b.add(p1);b.add(p2);b.add(bd);b.scale.setScalar(1.7);g.add(b);b.userData.w=[p1,p2];return b});
  dk2An(g,function(t){B.forEach(function(b,i){var s=t*(.35+i*.04)+ph+i*1.7,rest=((t+i*2.3+ph)%9)<1.6,x=Math.sin(s)*.62+Math.sin(s*2.3)*.12,z=Math.cos(s*1.3)*.62,y=rest?.5+(i%3)*.06:.55+Math.sin(s*3.1)*.22+(i%2)*.15;
    b.position.set(x,y,z);b.rotation.y=-s;var f=rest?.25+Math.sin(t*2+i)*.2:.2+Math.abs(Math.sin(t*20+i))*1.1;b.userData.w[0].rotation.z=f;b.userData.w[1].rotation.z=-f})});return g};

function dk2Mesh(id,dd){var f=DK2B[id];return f?f(dd||null):new THREE.Group()}

/* ---------- ícones da loja ---------- */
function dk2Icons(){
  if(window.DK2IC)return;window.DK2IC=1;
  try{
    var cv=document.createElement('canvas');cv.width=240;cv.height=200;
    var r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true}),sc=new THREE.Scene(),sn=new THREE.DirectionalLight(0xfff2d0,.75);
    r.setClearColor(0,0);sc.add(new THREE.AmbientLight(0xffffff,.72));sn.position.set(5,12,7);sc.add(sn);
    var cam=new THREE.OrthographicCamera(-1,1,1,-1,-50,50);
    dk2List().forEach(function(row){
      var id=row[0],g=dk2Mesh(id,{x:0,y:0,r:0});if(g.userData.an)try{g.userData.an(2400)}catch(e){}
      sc.add(g);
      var bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3()),s=Math.max(sz.x,sz.z)*.62+sz.y*.42+.15;
      cam.left=-s*1.2;cam.right=s*1.2;cam.top=s;cam.bottom=-s;cam.position.set(c.x+5,c.y+4.4,c.z+5);cam.lookAt(c);cam.updateProjectionMatrix();
      r.render(sc,cam);BPRV[id]=[240,200,cv.toDataURL('image/png')];sc.remove(g);
    });
    r.dispose();
  }catch(e){try{reportErr(e)}catch(x){}}
}
setTimeout(function(){try{dk2Icons()}catch(e){}},1900);


/* ---------- ícones das sub-abas da loja: foto 3D de uma peça (sem emoji) ---------- */
var DKTAB={cerc:['muro_tijolo','Cercas e muros'],luz:['lanterna_pedra','Iluminação'],agua:['fonte_tijolo','Água'],bich:['anao_jardim','Bichos e estátuas']},DKTI={};
function dkTabIcon(id){
  if(DKTI[id])return DKTI[id];var b=BPRV[id];if(!b||!b[2]||!window.__dkti_img){window.__dkti_img=1}
  if(!b||!b[2])return '';
  var im=new Image();im.onload=function(){try{
    var c=document.createElement('canvas');c.width=im.width;c.height=im.height;var x=c.getContext('2d');x.drawImage(im,0,0);
    var d=x.getImageData(0,0,c.width,c.height).data,x0=c.width,y0=c.height,x1=0,y1=0;
    for(var y=0;y<c.height;y++)for(var xx=0;xx<c.width;xx++)if(d[(y*c.width+xx)*4+3]>16){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}
    var w=x1-x0+1,h=y1-y0+1,s=Math.max(w,h)+4,o=document.createElement('canvas');o.width=o.height=64;var ox=o.getContext('2d');
    ox.drawImage(c,x0-(s-w)/2,y0-(s-h)/2,s,s,0,0,64,64);DKTI[id]=o.toDataURL('image/png');
    try{if(!document.getElementById('shop').hidden&&TAB==='mobilia')shopUI()}catch(e){}
  }catch(e){}};im.src=b[2];
  return '';
}
(function(){
  SUBS_D.forEach(function(s,i){var T=DKTAB[s[0]];if(!T)return;var a=[s[0]];
    Object.defineProperty(a,1,{enumerable:true,get:function(){var u=dkTabIcon(T[0]);return (u?'<img class="kc ki" alt="" src="'+u+'">':'')+T[1]}});SUBS_D[i]=a});
})();

/* ---------- peças que saíram da loja: caminhos antigos viram piso; o resto é ignorado (não trava o jogo) ---------- */
function dkFixOld(){
  if(!S||!S.deco)return;var bad=false;
  S.deco=S.deco.filter(function(d){
    var old=d&&(/^cam_/.test(d.id||'')||d.id==='roda_agua');if(!old)return true;bad=true;
    if(/^cam_/.test(d.id)){var t=d.id==='cam_terra'?'terra':(d.id==='cam_tabuas'?'madeira':d.id.slice(4));if(TILET[t]){S.tiles=S.tiles||{};var k=d.x+','+d.y;if(!S.tiles[k])S.tiles[k]=t}}
    return false});
  if(bad)try{rebuildTiles()}catch(e){}
  return bad;
}
(function(){var rb=rebuildDeco;rebuildDeco=function(){try{dkFixOld()}catch(e){}return rb.apply(this,arguments)}})();
/* a primeira montagem da fazenda acontece antes destes arquivos: monta de novo com todas as peças registradas */
try{dkFixOld()}catch(e){}

/* ---------- noite dentro da cena: o escurecimento é aplicado na cena 3D antes do vidro das lâmpadas e das chamas,
   então elas ficam acesas no escuro (sem bolinhas por cima da tela, sem atraso ao andar e respeitando o que está na frente) ---------- */
var NTQ=null;
function ntQuad(){
  if(NTQ!==null)return NTQ;
  try{
    var m=new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color(1,1,1)}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);}',
      depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.DstColorFactor,blendDst:THREE.ZeroFactor});
    var q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;q.renderOrder=9990;q.visible=false;scene.add(q);NTQ={q:q,m:m};
  }catch(e){NTQ=false}
  return NTQ;
}
function tintSet(c){
  var el=document.getElementById('tint'),Q=ntQuad(),on=c&&!(typeof PZ!=='undefined'&&PZ.on);
  if(!Q){el.style.background=c?'rgb('+c[0]+','+c[1]+','+c[2]+')':'#fff';return}
  el.style.background='#fff';Q.q.visible=!!on&&(c[0]+c[1]+c[2]<762);if(on)Q.m.uniforms.uC.value.setRGB(c[0]/255,c[1]/255,c[2]/255);
}
/* vidros e chamas acesos: desenhados depois do escurecimento */
(function(){var lr=lampReg;lampReg=function(g,d,o){lr(g,d,o);try{var M=new Set();if(g.userData.lamp&&g.userData.lamp.mat)M.add(g.userData.lamp.mat);(g.userData.lamps||[]).forEach(function(l){if(l.mat)M.add(l.mat)});
  if(M.size)g.traverse(function(x){if(x.isMesh&&M.has(x.material)){x.renderOrder=9999;x.material.transparent=true}})}catch(e){}}})();
try{rebuildDeco();COLR=null}catch(e){try{reportErr(e)}catch(_){}}

/* ---------- desempenho: sombras ----------
   1) peças rentes ao chão ou finas não fazem sombra (cercas, portões, pedrinhas do lago, riachos, pontes, laguinho)
   2) a sombra é redesenhada no máximo ~25 vezes por segundo (antes: a cada quadro) */
var NOSH={lago:1,riacho:1,ponte_madeira:1,ponte_pedra:1,laguinho_patos:1,lagop:0};
function shadowTrim(){try{DG.forEach(function(g){var d=g.userData&&g.userData.dd;if(!d)return;if(NOSH[d.id]||isFence(d.id)||isGate(d.id))g.traverse(function(o){if(o.isMesh)o.castShadow=false})})}catch(e){}}
(function(){var rb=rebuildDeco;rebuildDeco=function(){var r=rb.apply(this,arguments);shadowTrim();SHW.t=0;return r}})();
var SHW={t:0};
(function(){
  try{renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true}catch(e){return}
  var r0=renderer.render;
  renderer.render=function(s,c){var n=performance.now();if(n-SHW.t>=40){SHW.t=n;renderer.shadowMap.needsUpdate=true}return r0.apply(this,arguments)};
})();
shadowTrim();

/* ---------- desempenho: qualidade gráfica (Configurações › Gráficos)
   Alta resolução ligada = como antes (até 2× e bordas 4×); desligada = até 1,5× e bordas 2× (padrão no celular).
   Sombras desligadas = modo leve. ---------- */
(function(){
  var mob=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'')||(('ontouchstart' in window)&&Math.min(screen.width,screen.height)<820);
  S.cfg=S.cfg||{};if(S.cfg.hq===undefined&&mob)S.cfg.hq=0;
  try{var g=SETV.filter(function(x){return x[0]==='Gráficos'})[0];if(!g){g=['Gráficos',[]];SETV.push(g)}
    if(!g[1].some(function(c){return c[0]==='hq'}))g[1].push(['hq','🔍 Alta resolução','Imagem mais nítida, mas pesa mais. No celular já vem desligada; ligue só se o aparelho aguentar.'],['sh','🌗 Sombras','Sombras das construções, árvores, bichos e do personagem. Desligar deixa o jogo bem mais leve.'])}catch(e){}
  var Q={hq:null,sh:null};
  function mats(){scene.traverse(function(o){var m=o.material;if(!m)return;(Array.isArray(m)?m:[m]).forEach(function(x){x.needsUpdate=true})})}
  function apply(){
    var hq=cfg('hq'),sh=cfg('sh');
    if(hq!==Q.hq){var pr=Math.min(devicePixelRatio||1,hq?2:1.5);if(Math.abs(renderer.getPixelRatio()-pr)>.01){renderer.setPixelRatio(pr);try{resize()}catch(e){}}
      try{var E=window.EFX;if(E&&E.c){E.c.multisampling=Math.min(hq?4:2,(renderer.capabilities&&renderer.capabilities.maxSamples)||0);E.w=0}}catch(e){}Q.hq=hq}
    if(sh!==Q.sh){if(renderer.shadowMap.enabled!==sh){renderer.shadowMap.enabled=sh;mats();SHW.t=0}Q.sh=sh}
  }
  apply();setInterval(apply,800);
})();
