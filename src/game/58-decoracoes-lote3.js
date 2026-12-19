/* ===== Decorações lote 3: assentos e mesas, plantas e vasos, árvores, vida na roça =====
   Mesmo padrão do lote 2 (voxel via dkB/voxGeo, animações em g.userData.an, só na tela). Assentos usam o sistema de sentar do banco. */
function dk3List(){return [
  ['banco_pedra','Banco de pedra','🪨',35,6,1,1,'sent',.36],
  ['banco_troncos','Banco de troncos','🪵',30,4,1,1,'sent',.36],
  ['banco_ferro','Banco de ferro e madeira','🪑',55,10,1,1,'sent',.36],
  ['cadeira_balanco','Cadeira de balanço','🪑',60,8,1,1,'sent',.3],
  ['espreguicadeira','Espreguiçadeira','🏖️',70,12,1,2,'sent','S'],
  ['toquinhos','Toquinhos de sentar','🪵',15,2,1,1,'sent',.34],
  ['balanco_varanda','Balanço de varanda','🛋️',140,14,2,1,'sent','S'],
  ['balanco_arvore','Balanço de árvore','🌳',160,15,2,2,'sent','S'],
  ['rede','Rede entre postes','🏝️',120,13,2,1,'sent','S'],
  ['mesa_guardasol','Mesa com guarda-sol','⛱️',150,11,2,2,'sent','S'],
  ['mesa_ferro','Mesa de jardim de ferro','☕',110,9,2,1,'sent','S'],
  ['vaso_barro_p','Vaso de barro pequeno','🪴',8,1,1,1,'vaso',.16],
  ['vaso_barro_m','Vaso de barro médio','🪴',12,2,1,1,'vaso',.22],
  ['vaso_barro_g','Vaso de barro grande','🪴',18,3,1,1,'vaso',.3],
  ['vaso_madeira','Vaso de madeira','🪴',20,4,1,1,'vaso',.3],
  ['vaso_pedra','Vaso de pedra','🏺',26,6,1,1,'vaso',.3],
  ['vaso_suspenso','Vaso suspenso','🌿',30,7,1,1,'vaso',.12],
  ['canteiro_elevado','Canteiro elevado','🥬',40,5,2,1,'vaso','S'],
  ['trelica','Treliça com trepadeira','🌿',35,8,1,1,'vaso',.2],
  ['hortinha','Hortinha de temperos','🌱',28,5,1,1,'vaso',.36],
  ['topiaria_bola','Topiaria bola','🟢',30,9,1,1,'vaso',.34],
  ['topiaria_cubo','Topiaria cubo','🟩',30,9,1,1,'vaso',.36],
  ['topiaria_galinha','Topiaria galinha','🐔',60,13,1,1,'vaso',.36],
  ['bambuzal','Bambuzal','🎋',35,10,1,1,'vaso',.3],
  ['samambaia','Samambaia','🌿',15,3,1,1,'vaso',.2],
  ['cogumelos','Cogumelos gigantes','🍄',40,12,1,1,'vaso',.3],
  ['girassol_gigante','Girassol gigante','🌻',45,11,1,1,'vaso',.14],
  ['milho_decorativo','Pés de milho','🌽',20,6,1,1,'vaso',.3],
  ['macieira','Macieira','🍎',70,8,1,1,'arv',.2],
  ['laranjeira','Laranjeira','🍊',70,9,1,1,'arv',.2],
  ['ipe_amarelo','Ipê amarelo','🌼',90,12,1,1,'arv',.2],
  ['ipe_roxo','Ipê roxo','💜',90,12,1,1,'arv',.2],
  ['palmeira','Palmeira','🌴',80,14,1,1,'arv',.16],
  ['coqueiro','Coqueiro','🥥',85,15,1,1,'arv',.16],
  ['bananeira','Bananeira','🍌',60,10,1,1,'arv',.2],
  ['salgueiro','Salgueiro-chorão','🌳',110,16,1,1,'arv',.22],
  ['arvore_outono','Árvore de outono','🍂',75,11,1,1,'arv',.2],
  ['bonsai','Bonsai em vaso','🎍',50,13,1,1,'arv',.26],
  ['arvore_seca','Árvore seca com corvo','🐦‍⬛',40,7,1,1,'arv',.16],
  ['arvore_casinha','Árvore com casinha','🏡',250,18,2,2,'arv','S'],
  ['trator','Trator antigo','🚜',220,15,2,1,'rur','S'],
  ['carroca_feno','Carroça de feno','🛒',120,10,2,1,'rur','S'],
  ['latoes_leite','Latões de leite','🥛',25,4,1,1,'rur',.3],
  ['ferramentas','Regador e ferramentas','🧑‍🌾',25,5,1,1,'rur',.3],
  ['varal_roupas','Varal de roupas','👕',45,6,2,1,'rur',0],
  ['fardo_redondo','Fardo de feno redondo','🌾',20,4,1,1,'rur',.38],
  ['arado','Arado antigo','⚒️',60,8,2,1,'rur','S'],
  ['sino_fazenda','Sino da fazenda','🔔',70,9,1,1,'rur',.16],
  ['cata_vento','Cata-vento com galo','🐓',80,11,1,1,'rur',.12],
  ['moinho_pequeno','Moinho de vento pequeno','🌬️',90,12,1,1,'rur',.34],
  ['tonel_vinho','Tonel de vinho','🍷',45,10,1,1,'rur',.38],
  ['prensa_uva','Prensa de uva','🍇',55,11,1,1,'rur',.34],
  ['cocho','Cocho de madeira','🪵',35,5,2,1,'rur','S'],
  ['toco_machado','Toco com machado','🪓',18,3,1,1,'rur',.3],
  ['pilha_sacas','Pilha de sacas','🧺',22,4,1,1,'rur',.38]
]}
/* assentos: 0 = parado; 'rock' = cadeira de balanço; 'swing' = balanço/rede */
var DK3SEAT={banco_pedra:0,banco_troncos:0,banco_ferro:0,cadeira_balanco:'rock',toquinhos:0,balanco_varanda:'swing',balanco_arvore:'swing',rede:'swing'};
var DK3={},DK3B={};
(function(){
  dk3List().forEach(function(r){
    var id=r[0];DK3[id]=r;DECO[id]={e:r[2],n:r[1],cost:r[3],w:r[5],h:r[6],lvl:r[4]};
    if(CAT.mobilia.indexOf(id)<0)CAT.mobilia.push(id);DKIND[id]=r[7];SCLD[id]=1;
    if(r[8]){SOLID[id]=1;if(r[8]!=='S')DHIT[id]=r[8]}
    if(NOBT.indexOf(id)<0)NOBT.push(id);
  });
  DK2HB.varal_roupas=[[-.85,0,.06,.06],[.85,0,.06,.06]];
  DKN.sent='Assento e mesa';DKN.vaso='Planta e vaso';
  DKTAB.sent=['banco_ferro','Assentos e mesas'];DKTAB.vaso=['vaso_barro_g','Plantas e vasos'];
  function tab(k){var T=DKTAB[k],a=[k];Object.defineProperty(a,1,{enumerable:true,get:function(){var u=dkTabIcon(T[0]);return (u?'<img class="kc ki" alt="" src="'+u+'">':'')+T[1]}});return a}
  if(!SUBS_D.some(function(s){return s[0]==='sent'})){var i=SUBS_D.findIndex(function(s){return s[0]==='bich'});SUBS_D.splice(i<0?1:i+1,0,tab('sent'),tab('vaso'))}
})();

/* ---------- utilidades ---------- */
var W3={a:0x8a5a33,b:0x6e4524,c:0xa87a48,d:0xc4975f,e:0x5e3d22},S3=[0xa9a8a0,0x9c9c94,0xb5b4ab,0x8f8e86],G3=[0x3f8f3a,0x4a9c42,0x55a84b,0x2f7d32,0x5cb04f];
function dk3M(k,fn){return dk2M('l3_'+k,fn)}
/* copa em blocos: caixas sobrepostas com variação (estilo das árvores do jogo) */
function dk3Crown(a,cx,cy,cz,rx,ry,rz,cols,seed){
  /* copa arredondada em blocos pequenos: só a casca de um elipsoide com bordas irregulares; topo mais claro */
  var R=dkRng(seed||7),c=Math.max(.06,Math.min(.11,Math.min(rx,ry,rz)/4)),h=c/2,x,y,z,nx=Math.ceil(rx/c),ny=Math.ceil(ry/c),nz=Math.ceil(rz/c);
  for(var i=-nx;i<=nx;i++)for(var j=-ny;j<=ny;j++)for(var k=-nz;k<=nz;k++){
    x=i*c;y=j*c;z=k*c;var d=(x*x)/(rx*rx)+(y*y)/(ry*ry)+(z*z)/(rz*rz),t=1+(R()-.5)*.32;
    if(d>t||d<t*.5)continue;
    var top=j>ny*.35,col=top?cols[Math.min(cols.length-1,2+(R()<.5?0:1))%cols.length]:cols[Math.floor(R()*Math.min(cols.length,3))];if(j<-ny*.4)col=cols[(cols.length>3?3:0)];
    dkB(a,cx+x-h,cx+x+h,cy+y-h,cy+y+h,cz+z-h,cz+z+h,col);
  }
}
function dk3Dots(a,cx,cy,cz,rx,ry,rz,col,n,seed,sz){var R=dkRng(seed||3);sz=sz||.05;for(var i=0;i<n;i++){var u=R()*Math.PI*2,v=R()*Math.PI-.3,x=cx+Math.cos(u)*Math.cos(v)*(rx+.02),y=cy+Math.sin(v)*(ry+.02)*.8,z=cz+Math.sin(u)*Math.cos(v)*(rz+.02);dkB(a,x-sz,x+sz,y-sz,y+sz,z-sz,z+sz,col)}}
function dk3Sway(g,inner,amp,ph,sp){dk2An(g,function(t){inner.rotation.z=Math.sin(t*(sp||1.3)+ph)*amp;inner.rotation.x=Math.sin(t*(sp||1.3)*.8+ph*1.7)*amp*.7})}
/* folhas/pétalas caindo (instâncias) */
function dk3Fall(g,col,n,h,r,ph){
  var R={g:new THREE.BoxGeometry(.05,.012,.05),m:new THREE.MeshLambertMaterial({color:col})},m=new THREE.InstancedMesh(R.g,R.m,n),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),Sc=new THREE.Vector3(1,1,1);
  m.frustumCulled=false;g.add(m);
  dk2An(g,function(t){for(var i=0;i<n;i++){var u=(t*.12+i/n+ph)%1,a=i*2.4;P.set(Math.cos(a)*r*(.4+((i*37)%10)/14)+Math.sin(t*1.5+i)*.12,h*(1-u),Math.sin(a)*r*(.4+((i*53)%10)/14));E.set(t*2+i,t*1.3+i,0);Q.setFromEuler(E);Sc.setScalar(u>.96?0:1);M.compose(P,Q,Sc);m.setMatrixAt(i,M)}m.instanceMatrix.needsUpdate=true});
}
function dk3Seated(g){return typeof SIT!=='undefined'&&SIT&&SIT.d&&g.userData&&g.userData.dd===SIT.d}

/* ---------- ASSENTOS E MESAS (sentam de frente para +z, encosto em -z, assento a ~0,42) ---------- */
DK3B.banco_pedra=function(){var g=new THREE.Group();g.add(dk3M('banco_pedra2',function(){var a=[];[-.32,.32].forEach(function(x,i){dkB(a,x-.09,x+.09,0,.3,-.16,.16,S3[i]);dkB(a,x-.11,x+.11,0,.06,-.18,.18,S3[3])});dkB(a,-.48,.48,.29,.36,-.2,.2,S3[2]);dkB(a,-.46,.46,.36,.37,-.18,.18,0xbdbcb4);dkB(a,-.3,-.18,.29,.3,.12,.2,0x6f9a4a);return a}));return g};
DK3B.banco_troncos=function(){var g=new THREE.Group();g.add(dk3M('banco_troncos2',function(){var a=[];[-.32,.32].forEach(function(x){dkB(a,x-.11,x+.11,0,.24,-.11,.11,W3.e);dkB(a,x-.08,x+.08,.24,.245,-.08,.08,W3.d)});dkB(a,-.5,.5,.24,.35,-.17,.17,W3.b);dkB(a,-.48,.48,.35,.37,-.14,.14,W3.c);dkB(a,-.52,-.48,.25,.34,-.16,.16,W3.d);dkB(a,.48,.52,.25,.34,-.16,.16,W3.d);
  dkB(a,-.5,.5,.55,.68,-.3,-.2,W3.b);dkB(a,-.52,-.48,.55,.68,-.3,-.2,W3.d);dkB(a,.48,.52,.55,.68,-.3,-.2,W3.d);[-.34,.34].forEach(function(x){dkB(a,x-.04,x+.04,.3,.58,-.28,-.21,W3.e)});return a}));return g};
DK3B.banco_ferro=function(){var g=new THREE.Group(),I=0x2f3236;g.add(dk3M('banco_ferro2',function(){var a=[];[-.47,.47].forEach(function(x){dkB(a,x-.03,x+.03,0,.36,.1,.16,I);dkB(a,x-.03,x+.03,0,.86,-.27,-.21,I);dkB(a,x-.03,x+.03,.52,.57,-.24,.16,I);dkB(a,x-.04,x+.04,.57,.61,.08,.18,I)});
  for(var i=0;i<4;i++){var z=-.2+i*.095;dkB(a,-.47,.47,.34,.37,z,z+.08,i%2?0x8a5a33:0x9a6a3a)}for(var j=0;j<3;j++){var y=.48+j*.11;dkB(a,-.47,.47,y,y+.08,-.27,-.235,j%2?0x8a5a33:0x9a6a3a)}return a}));return g};
DK3B.cadeira_balanco=function(dd){var g=new THREE.Group(),r=dk2Grp(0,0,0),ph=dk2Ph(dd);g.add(r);
  r.add(dk3M('cadeira_balanco2',function(){var a=[];[-.4,.4].forEach(function(x){for(var k=0;k<10;k++){var z=-.42+k*.09,y=.02+Math.pow(z/.45,2)*.1;dkB(a,x-.03,x+.03,y,y+.045,z-.05,z+.05,W3.b)}dkB(a,x-.03,x+.03,.04,.36,.12,.17,W3.a);dkB(a,x-.03,x+.03,.04,1.05,-.27,-.22,W3.a);dkB(a,x-.035,x+.035,.58,.63,-.25,.2,W3.c);dkB(a,x-.025,x+.025,.36,.58,.14,.17,W3.a)});
    dkB(a,-.41,.41,.32,.37,-.24,.18,W3.c);for(var i=0;i<7;i++){var x=-.3+i*.1;dkB(a,x-.025,x+.025,.42,.98,-.27,-.24,W3.c)}dkB(a,-.43,.43,.98,1.06,-.28,-.22,W3.a);dkB(a,-.32,.32,.37,.39,-.2,.14,0xc0392b);return a}));
  g.userData.seatB=-.05;dk2An(g,function(t){var k=dk3Seated(g)?.08:.015,a=Math.sin(t*1.6+ph)*k;r.rotation.x=a;g.userData.seatZ=-.42*Math.sin(a)});return g};
DK3B.espreguicadeira=function(){var g=new THREE.Group();g.add(dk3M('espreguicadeira',function(){var a=[];[-.26,.26].forEach(function(x){dkB(a,x-.03,x+.03,0,.28,.7,.76,W3.b);dkB(a,x-.03,x+.03,0,.28,-.7,-.64,W3.b);dkB(a,x-.03,x+.03,.24,.3,-.72,.78,W3.a)});
  for(var i=0;i<10;i++){var z=-.68+i*.13;dkB(a,-.28,.28,.3,.34,z,z+.11,i%2?0xf4f1ea:0x3b82c4)}for(var j=0;j<5;j++){var y=.34+j*.09,z2=.66+j*.06;dkB(a,-.28,.28,y,y+.09,z2,z2+.06,j%2?0xf4f1ea:0x3b82c4)}return a}));g.children[0].rotation.y=Math.PI;return g};
DK3B.toquinhos=function(){var g=new THREE.Group();g.add(dk3M('toquinhos2',function(){var a=[],T=[[0,0,.36,.15],[-.34,-.3,.3,.11],[.34,-.28,.26,.1]];T.forEach(function(q){var x=q[0],z=q[1],h=q[2],r=q[3];dkB(a,x-r,x+r,0,h,z-r*.75,z+r*.75,W3.e);dkB(a,x-r*.75,x+r*.75,0,h,z-r,z+r,W3.e);dkB(a,x-r*.8,x+r*.8,h,h+.01,z-r*.6,z+r*.6,W3.d);dkB(a,x-r*.6,x+r*.6,h,h+.01,z-r*.8,z+r*.8,W3.d);dkB(a,x-r*.3,x+r*.3,h+.01,h+.012,z-r*.3,z+r*.3,0xb98a55)});return a}));return g};
DK3B.balanco_varanda=function(dd){var g=new THREE.Group(),ph=dk2Ph(dd);
  g.add(dk3M('balanco_varanda_aframe',function(){var a=[];[-.9,.9].forEach(function(x){dkB(a,x-.05,x+.05,0,1.9,-.38,-.3,W3.a);dkB(a,x-.05,x+.05,0,1.9,.3,.38,W3.a);dkB(a,x-.05,x+.05,1.8,1.95,-.36,.36,W3.b);dkB(a,x-.04,x+.04,.3,.36,-.34,.34,W3.b)});dkB(a,-.95,.95,1.9,1.98,-.05,.05,W3.b);
    for(var i=0;i<6;i++){var w=1.05-i*.13;dkB(a,-w,w,1.98+i*.07,2.05+i*.07,-.48+i*.07,.48-i*.07,i%2?0xb8452f:0xa33a26)}return a}));
  var p=dk2Grp(0,1.9,0);p.add(dk3M('balanco_varanda_banco2',function(){var a=[];[-.6,.6].forEach(function(x){dkB(a,x-.012,x+.012,-1.58,0,-.012,.012,0x4a4a4a)});dkB(a,-.68,.68,-1.6,-1.55,-.22,.2,0xf4f1ea);dkB(a,-.68,.68,-1.55,-1.12,-.27,-.23,0xf4f1ea);dkB(a,-.72,-.66,-1.6,-1.3,-.27,.2,0xe8e3d8);dkB(a,.66,.72,-1.6,-1.3,-.27,.2,0xe8e3d8);
    dkB(a,-.6,-.08,-1.55,-1.53,-.2,.16,0x6b8fd0);dkB(a,.08,.6,-1.55,-1.53,-.2,.16,0x6b8fd0);return a}));g.add(p);
  g.userData.seatB=-.06;dk2An(g,function(t){var a=Math.sin(t*1.4+ph)*(dk3Seated(g)?.13:.04);p.rotation.x=a;g.userData.seatZ=-1.53*Math.sin(a)});return g};
DK3B.balanco_arvore=function(dd){var g=new THREE.Group(),ph=dk2Ph(dd),c=dk2Grp();
  g.add(dk3M('balanco_arvore_tronco',function(){var a=[];dkB(a,-.82,-.48,0,1.9,-.82,-.48,0x6e4524);dkB(a,-.9,-.4,0,.12,-.9,-.4,0x5a381c);dkB(a,-.6,.75,1.8,1.95,-.6,-.5,0x6e4524);dkB(a,-.5,.75,1.78,1.92,-.12,.02,0x6e4524);dkB(a,-.55,-.45,1.7,1.85,-.55,-.05,0x6e4524);return a}));
  c.add(dk3M('balanco_arvore_copa',function(){var a=[];dk3Crown(a,-.5,2.45,-.45,.75,.55,.7,G3,11);dk3Crown(a,.35,2.3,-.2,.6,.45,.55,G3,12);return a}));g.add(c);dk3Sway(g,c,.012,ph);
  var p=dk2Grp(.25,1.85,-.05);p.add(dk3M('balanco_arvore_assento2',function(){var a=[];[-.3,.3].forEach(function(x){dkB(a,x-.012,x+.012,-1.5,0,-.012,.012,0xc9a96a)});dkB(a,-.36,.36,-1.54,-1.48,-.14,.14,W3.c);return a}));g.add(p);
  g.userData.seatB=.0;g.userData.seatAX=.25;g.userData.seatAZ=-.05;dk2An(g,function(t){var a=Math.sin(t*1.5+ph)*(dk3Seated(g)?.18:.06);p.rotation.x=a;g.userData.seatZ=-1.5*Math.sin(a)});return g};
DK3B.rede=function(dd){var g=new THREE.Group(),ph=dk2Ph(dd),o=dk2Grp(0,0,-.14);g.add(o);
  o.add(dk3M('rede_postes',function(){var a=[];[-.9,.9].forEach(function(x){dkB(a,x-.06,x+.06,0,1.35,-.06,.06,W3.a);dkB(a,x-.07,x+.07,1.35,1.4,-.07,.07,W3.e)});return a}));
  var p=dk2Grp(0,1.02,0);p.add(dk3M('rede_pano2',function(){var a=[],C=[0xe8472f,0xf7d24a,0x3b82c4,0x4f9a3c];for(var u=-.84;u<.84;u+=.07){var y=-.62*(1-Math.pow(u/.86,2));dkB(a,u,u+.075,y-.03,y+.01,-.24,-.08,C[0]);dkB(a,u,u+.075,y-.03,y+.01,-.08,.08,C[1]);dkB(a,u,u+.075,y-.03,y+.01,.08,.24,C[2]);dkB(a,u,u+.075,y-.01,y+.03,-.27,-.24,C[3]);dkB(a,u,u+.075,y-.01,y+.03,.24,.27,C[3])}
    [-.88,.88].forEach(function(x){dkB(a,x-.02,x+.02,-.08,0,-.02,.02,0xc9a96a)});return a}));o.add(p);
  g.userData.seatB=-.12;dk2An(g,function(t){var a=Math.sin(t*1.2+ph)*(dk3Seated(g)?.12:.05);p.rotation.x=a;g.userData.seatZ=-.6*Math.sin(a)});return g};
DK3B.mesa_guardasol=function(dd){var g=new THREE.Group(),C=0xe8472f;
  g.add(dk3M('mesa_guardasol',function(){var a=[];for(var i=0;i<16;i++){var an=i/16*Math.PI*2,x=Math.cos(an)*.34,z=Math.sin(an)*.34;dkB(a,x-.1,x+.1,.66,.72,z-.1,z+.1,0xf4f1ea)}dkB(a,-.3,.3,.66,.72,-.3,.3,0xf4f1ea);dkB(a,-.04,.04,0,.66,-.04,.04,0x8a8a8a);dkB(a,-.18,.18,0,.04,-.18,.18,0x8a8a8a);
    dkB(a,-.025,.025,.72,2.1,-.025,.025,0xd9d4c8);for(var k=0;k<5;k++){var rr=.95-k*.2,y=1.86+k*.06,st=.1;for(var gx=-rr;gx<=rr+1e-6;gx+=st)for(var gz=-rr;gz<=rr+1e-6;gz+=st){if(gx*gx+gz*gz>rr*rr||(k<4&&gx*gx+gz*gz<(rr-.22)*(rr-.22)))continue;var an=Math.atan2(gz,gx),sec=Math.floor((an+Math.PI)/(Math.PI/4))%2;dkB(a,gx-st/2,gx+st/2,y,y+.06,gz-st/2,gz+st/2,sec?C:0xf4f1ea)}}dkB(a,-.04,.04,2.14,2.22,-.04,.04,0xd9d4c8);
    [[0,.75,0],[0,-.75,Math.PI]].forEach(function(q){var z=q[1],s=z>0?1:-1;dkB(a,-.2,.2,.38,.43,z-.18,z+.18,0x2f6fd0);dkB(a,-.2,.2,.43,.82,z+s*.15,z+s*.18,0x2f6fd0);[-.17,.17].forEach(function(x){dkB(a,x-.02,x+.02,0,.38,z-.16,z-.12,0xd9d4c8);dkB(a,x-.02,x+.02,0,.38,z+.12,z+.16,0xd9d4c8)})});
    dkB(a,-.06,.06,.72,.8,.1,.2,0xf2c230);dkB(a,.1,.18,.72,.77,-.12,-.04,0xf4f1ea);return a}));return g};
DK3B.mesa_ferro=function(){var g=new THREE.Group(),I=0xf4f1ea,I2=0xd9d4c8;g.add(dk3M('mesa_ferro',function(){var a=[];dkB(a,-.26,.26,.64,.68,-.26,.26,I);dkB(a,-.22,.22,.6,.64,-.22,.22,I2);dkB(a,-.035,.035,0,.6,-.035,.035,I);[[-1,0],[1,0],[0,-1],[0,1]].forEach(function(q){dkB(a,q[0]*.12-.03,q[0]*.12+.03,0,.03,q[1]*.12-.03,q[1]*.12+.03,I)});
    [-.66,.66].forEach(function(x){var s=x>0?1:-1;dkB(a,x-.17,x+.17,.38,.42,-.17,.17,I);for(var k=0;k<4;k++){var y=.46+k*.1;dkB(a,x+s*.15,x+s*.18,y,y+.05,-.16,.16,I)}dkB(a,x+s*.15,x+s*.18,.42,.86,-.17,-.13,I);dkB(a,x+s*.15,x+s*.18,.42,.86,.13,.17,I);
      [-.14,.14].forEach(function(z){dkB(a,x-.15,x-.12,0,.38,z-.015,z+.015,I);dkB(a,x+.12,x+.15,0,.38,z-.015,z+.015,I)})});
    dkB(a,-.06,.06,.68,.76,-.06,.06,0xf4f1ea);dkB(a,-.04,.04,.76,.82,-.04,.04,0xe86a8e);dkB(a,.12,.18,.68,.72,.06,.12,0x8a5a33);return a}));return g};

/* ---------- PLANTAS E VASOS ---------- */
function dk3Pot(a,w,h,c1,c2,rim){dkB(a,-w*.8,w*.8,0,h*.25,-w*.8,w*.8,c2);dkB(a,-w,w,h*.25,h,-w,w,c1);dkB(a,-w-.02,w+.02,h-.05,h,-w-.02,w+.02,rim||c2);dkB(a,-w+.03,w-.03,h-.04,h-.02,-w+.03,w-.03,0x5a4030)}
function dk3Bush(a,y,r,seed,fl){dk3Crown(a,0,y+r*.7,0,r,r*.75,r,G3,seed);if(fl)dk3Dots(a,0,y+r*.7,0,r,r*.75,r,fl,10,seed+3,.04)}
DK3B.vaso_barro_p=function(dd){var g=new THREE.Group(),c=dk2Grp(0,.18,0);g.add(dk3M('vaso_p',function(){var a=[];dk3Pot(a,.1,.18,0xc2683a,0xa8552f);return a}));c.add(dk3M('vaso_p_planta',function(){var a=[];dk3Bush(a,0,.13,21,0xf2a6c0);return a}));g.add(c);dk3Sway(g,c,.03,dk2Ph(dd),1.6);return g};
DK3B.vaso_barro_m=function(dd){var g=new THREE.Group(),c=dk2Grp(0,.3,0);g.add(dk3M('vaso_m',function(){var a=[];dk3Pot(a,.15,.3,0xc2683a,0xa8552f);return a}));c.add(dk3M('vaso_m_planta',function(){var a=[];dk3Bush(a,0,.2,22,0xf7d24a);return a}));g.add(c);dk3Sway(g,c,.025,dk2Ph(dd),1.5);return g};
DK3B.vaso_barro_g=function(dd){var g=new THREE.Group(),c=dk2Grp(0,.46,0);g.add(dk3M('vaso_g',function(){var a=[];dk3Pot(a,.24,.46,0xc2683a,0xa8552f);dkB(a,-.25,.25,.2,.24,-.25,.25,0xd88a4a);return a}));
  c.add(dk3M('vaso_g_planta',function(){var a=[];for(var i=0;i<7;i++){var an=i/7*Math.PI*2,x=Math.cos(an)*.12,z=Math.sin(an)*.12;for(var k=0;k<5;k++)dkB(a,x*(1+k*.5)-.03,x*(1+k*.5)+.03,k*.09,k*.09+.1,z*(1+k*.5)-.03,z*(1+k*.5)+.03,G3[(i+k)%4])}dkB(a,-.06,.06,0,.5,-.06,.06,G3[1]);return a}));g.add(c);dk3Sway(g,c,.03,dk2Ph(dd),1.3);return g};
DK3B.vaso_madeira=function(dd){var g=new THREE.Group(),c=dk2Grp(0,.36,0);g.add(dk3M('vaso_madeira',function(){var a=[];dkB(a,-.26,.26,0,.36,-.26,.26,W3.a);for(var i=0;i<5;i++){var x=-.26+i*.13;dkB(a,x,x+.012,.02,.36,.26,.265,W3.e);dkB(a,-.265,-.26,.02,.36,x,x+.012,W3.e)}dkB(a,-.28,.28,.08,.12,-.28,.28,0x4a4a4a);dkB(a,-.28,.28,.26,.3,-.28,.28,0x4a4a4a);dkB(a,-.23,.23,.34,.36,-.23,.23,0x5a4030);return a}));
  c.add(dk3M('vaso_madeira_planta',function(){var a=[];dk3Bush(a,0,.24,24,0xe8472f);return a}));g.add(c);dk3Sway(g,c,.02,dk2Ph(dd));return g};
DK3B.vaso_pedra=function(dd){var g=new THREE.Group(),c=dk2Grp(0,.62,0);g.add(dk3M('vaso_pedra',function(){var a=[];dkB(a,-.22,.22,0,.08,-.22,.22,S3[1]);dkB(a,-.08,.08,.08,.34,-.08,.08,S3[0]);dkB(a,-.12,.12,.3,.36,-.12,.12,S3[2]);dkB(a,-.26,.26,.36,.6,-.26,.26,S3[0]);dkB(a,-.29,.29,.56,.62,-.29,.29,S3[2]);dkB(a,-.24,.24,.6,.62,-.24,.24,0x5a4030);dkB(a,-.27,-.2,.38,.46,.25,.27,0x6f9a4a);return a}));
  c.add(dk3M('vaso_pedra_planta',function(){var a=[];for(var i=0;i<9;i++){var an=i/9*Math.PI*2;for(var k=0;k<4;k++){var r=.08+k*.08,x=Math.cos(an)*r,z=Math.sin(an)*r;dkB(a,x-.04,x+.04,k*.06-k*k*.025+.02,k*.06-k*k*.025+.06,z-.04,z+.04,G3[(i+k)%4])}}dk3Dots(a,0,.12,0,.18,.08,.18,0xc77dd6,8,33,.035);return a}));g.add(c);dk3Sway(g,c,.025,dk2Ph(dd));return g};
DK3B.vaso_suspenso=function(dd){var g=new THREE.Group(),p=dk2Grp(.28,1.62,0),ph=dk2Ph(dd);g.add(dk3M('vaso_suspenso_poste',function(){var a=[];dkB(a,-.12,.12,0,.05,-.12,.12,0x8f8e86);dkB(a,-.04,.04,0,1.75,-.04,.04,0x2f3236);dkB(a,-.04,.34,1.68,1.72,-.02,.02,0x2f3236);dkB(a,.06,.1,1.56,1.68,-.015,.015,0x2f3236);dkB(a,-.06,-.02,1.75,1.82,-.06,.06,0x2f3236);return a}));
  p.add(dk3M('vaso_suspenso_cesto',function(){var a=[];[-1,1].forEach(function(s){dkB(a,s*.1-.006,s*.1+.006,-.36,0,-.006,.006,0x7a6a50);dkB(a,-.006,.006,-.36,0,s*.1-.006,s*.1+.006,0x7a6a50)});dkB(a,-.14,.14,-.5,-.36,-.14,.14,0x8a6a45);dkB(a,-.16,.16,-.38,-.34,-.16,.16,0x7a5a35);
    for(var i=0;i<10;i++){var an=i/10*Math.PI*2,x=Math.cos(an)*.13,z=Math.sin(an)*.13;for(var k=0;k<4;k++)dkB(a,x*(1+k*.15)-.03,x*(1+k*.15)+.03,-.38-k*.09,-.3-k*.09,z*(1+k*.15)-.03,z*(1+k*.15)+.03,G3[(i+k)%4]);if(i%2)dkB(a,x*1.4-.03,x*1.4+.03,-.66,-.62,z*1.4-.03,z*1.4+.03,0xe86a8e)}dk3Bush(a,-.4,.12,41,0xffffff);return a}));g.add(p);
  dk2An(g,function(t){p.rotation.z=Math.sin(t*1.3+ph)*.08;p.rotation.x=Math.sin(t*1.1+ph)*.05});return g};
DK3B.canteiro_elevado=function(dd){var g=new THREE.Group(),c=dk2Grp(0,.34,0);g.add(dk3M('canteiro_elevado',function(){var a=[];dkB(a,-.92,.92,0,.34,-.4,.4,W3.a);for(var i=0;i<3;i++){var y=.02+i*.11;dkB(a,-.925,.925,y,y+.012,.4,.405,W3.e);dkB(a,-.925,.925,y,y+.012,-.405,-.4,W3.e)}[-.92,.92].forEach(function(x){dkB(a,x-.04,x+.04,0,.4,-.42,-.36,W3.b);dkB(a,x-.04,x+.04,0,.4,.36,.42,W3.b)});dkB(a,-.86,.86,.33,.35,-.34,.34,0x5a4030);return a}));
  c.add(dk3M('canteiro_elevado_horta',function(){var a=[],i;for(i=0;i<4;i++){var x=-.66+i*.44;for(var k=0;k<5;k++){var an=k/5*Math.PI*2;dkB(a,x+Math.cos(an)*.08-.05,x+Math.cos(an)*.08+.05,.02,.14+(k%2)*.04,Math.sin(an)*.08-.05-.12,Math.sin(an)*.08+.05-.12,k%2?0x7ac04a:0x5cae3c)}}
    for(i=0;i<4;i++){var x2=-.66+i*.44;dkB(a,x2-.02,x2+.02,.02,.22,.12,.16,0x4f8f3e);dkB(a,x2-.05,x2+.05,.12,.2,.17,.22,0x5cae3c);if(i%2)dkB(a,x2-.04,x2+.04,.04,.1,.2,.26,0xe8472f)}return a}));g.add(c);dk3Sway(g,c,.006,dk2Ph(dd),1.8);return g};
DK3B.trelica=function(dd){var g=new THREE.Group(),c=dk2Grp(),ph=dk2Ph(dd);g.add(dk3M('trelica',function(){var a=[];dkB(a,-.44,.44,0,.05,-.1,.1,W3.b);[-.4,.4].forEach(function(x){dkB(a,x-.03,x+.03,0,1.7,-.03,.03,0xf4f1ea)});for(var i=0;i<8;i++){var y=.2+i*.2;dkB(a,-.4,.4,y,y+.025,-.02,.02,0xf4f1ea)}for(var k=0;k<5;k++){var x=-.3+k*.15;dkB(a,x-.012,x+.012,.05,1.7,-.015,.015,0xf4f1ea)}dkB(a,-.46,.46,1.68,1.74,-.04,.04,0xf4f1ea);return a}));
  c.add(dk3M('trelica_planta',function(){var a=[],R=dkRng(51);for(var i=0;i<46;i++){var x=(R()-.5)*.8,y=.05+R()*1.65,s=.05+R()*.05,z=(R()<.5?-1:1)*(.03+R()*.04);dkB(a,x-s,x+s,y-s,y+s,z-s,z+s,G3[i%4]);if(i%3===0)dkB(a,x-.03,x+.03,y+s,y+s+.04,z-.03,z+.03,[0xc77dd6,0x9f6bd0,0xe86a8e][i%3])}return a}));g.add(c);
  dk2An(g,function(t){c.rotation.x=Math.sin(t*1.4+ph)*.012});return g};
DK3B.hortinha=function(dd){var g=new THREE.Group(),c=dk2Grp(0,.14,0);g.add(dk3M('hortinha',function(){var a=[];dkB(a,-.4,.4,0,.14,-.4,.4,W3.c);dkB(a,-.36,.36,.13,.15,-.36,.36,0x5a4030);dkB(a,-.02,.02,.14,.16,-.36,.36,W3.b);dkB(a,-.36,.36,.14,.16,-.02,.02,W3.b);
    dkB(a,.3,.34,.14,.46,.3,.34,W3.b);dkB(a,.18,.42,.4,.5,.31,.33,0xf4f1ea);return a}));
  c.add(dk3M('hortinha_ervas',function(){var a=[],P=[[-.18,-.18,0x5cae3c],[.18,-.18,0x8fd16a],[-.18,.18,0x3f8f3a],[.14,.14,0x6fbf4a]];P.forEach(function(p,k){for(var i=0;i<6;i++){var an=i/6*Math.PI*2,x=p[0]+Math.cos(an)*.07,z=p[1]+Math.sin(an)*.07,h=.12+((i+k)%3)*.04;dkB(a,x-.02,x+.02,0,h,z-.02,z+.02,p[2]);dkB(a,x-.035,x+.035,h-.04,h,z-.035,z+.035,p[2])}});return a}));g.add(c);dk3Sway(g,c,.02,dk2Ph(dd),1.7);return g};
function dk3Topi(k,fn){return function(dd){var g=new THREE.Group();g.add(dk3M('topi_vaso',function(){var a=[];dkB(a,-.2,.2,0,.24,-.2,.2,0xd9d4c8);dkB(a,-.22,.22,.2,.26,-.22,.22,0xe8e3d8);dkB(a,-.04,.04,.24,.36,-.04,.04,0x6e4524);return a}));g.add(dk3M('topi_'+k,fn));return g}}
DK3B.topiaria_bola=dk3Topi('bola',function(){var a=[];for(var y=-3;y<=3;y++)for(var x=-3;x<=3;x++)for(var z=-3;z<=3;z++){var d=Math.sqrt(x*x+y*y+z*z);if(d<=3.2&&d>2.2)dkB(a,x*.075-.04,x*.075+.04,.6+y*.075-.04,.6+y*.075+.04,z*.075-.04,z*.075+.04,G3[(x+y+z+9)%3])}dkB(a,-.18,.18,.42,.78,-.18,.18,G3[1]);return a});
DK3B.topiaria_cubo=dk3Topi('cubo',function(){var a=[];dkB(a,-.27,.27,.34,.86,-.27,.27,G3[1]);for(var i=0;i<14;i++){var R=dkRng(61+i),x=(R()-.5)*.5,y=.38+R()*.44,s=.04;dkB(a,x-s,x+s,y-s,y+s,.26,.3,G3[i%3]);dkB(a,.26,.3,y-s,y+s,x-s,x+s,G3[(i+1)%3])}return a});
DK3B.topiaria_galinha=dk3Topi('galinha',function(){var a=[];dkB(a,-.2,.18,.34,.66,-.17,.17,G3[1]);dkB(a,-.3,-.16,.5,.84,-.12,.12,G3[0]);dkB(a,.1,.28,.6,.88,-.11,.11,G3[2]);dkB(a,.28,.34,.72,.76,-.03,.03,0xf2a020);dkB(a,.14,.22,.88,.96,-.03,.03,0xd8402e);dkB(a,.22,.25,.78,.81,-.115,-.1,0x111111);dkB(a,.22,.25,.78,.81,.1,.115,0x111111);return a});
DK3B.bambuzal=function(dd){var g=new THREE.Group(),c=dk2Grp(),ph=dk2Ph(dd);g.add(dk3M('bambuzal_base',function(){var a=[];dkB(a,-.32,.32,0,.04,-.32,.32,0x6b5a3e);return a}));
  c.add(dk3M('bambuzal',function(){var a=[],R=dkRng(71),i;for(i=0;i<9;i++){var x=(R()-.5)*.5,z=(R()-.5)*.5,h=1.5+R()*.9,c1=[0x8fb84a,0x7aa63c,0xa3c45a][i%3];dkB(a,x-.03,x+.03,0,h,z-.03,z+.03,c1);for(var y=.35;y<h;y+=.35)dkB(a,x-.035,x+.035,y,y+.03,z-.035,z+.035,0x6b8a2e);for(var k=0;k<3;k++){var ly=h-.1-k*.3,s=k%2?1:-1;dkB(a,x,x+s*.22,ly,ly+.025,z-.04,z+.04,G3[k%3])}}return a}));g.add(c);
  dk2An(g,function(t){c.rotation.z=Math.sin(t*1.3+ph)*.035;c.rotation.x=Math.sin(t*1.05+ph)*.025});return g};
DK3B.samambaia=function(dd){var g=new THREE.Group(),c=dk2Grp();g.add(dk3M('samambaia_base',function(){var a=[];dkB(a,-.14,.14,0,.05,-.14,.14,0x5a4030);return a}));c.add(dk3M('samambaia',function(){var a=[];for(var i=0;i<9;i++){var an=i/9*Math.PI*2;for(var k=0;k<6;k++){var r=.04+k*.06,x=Math.cos(an)*r,z=Math.sin(an)*r,y=.05+k*.07-k*k*.012;dkB(a,x-.03,x+.03,y,y+.035,z-.03,z+.03,G3[(i+k)%4]);var px=-Math.sin(an)*.04,pz=Math.cos(an)*.04;dkB(a,x+px-.015,x+px+.015,y,y+.02,z+pz-.015,z+pz+.015,G3[2]);dkB(a,x-px-.015,x-px+.015,y,y+.02,z-pz-.015,z-pz+.015,G3[2])}}return a}));g.add(c);dk3Sway(g,c,.04,dk2Ph(dd),1.6);return g};
DK3B.cogumelos=function(dd){var g=new THREE.Group(),ph=dk2Ph(dd);g.add(dk3M('cogumelos',function(){var a=[],M=[[-.12,-.1,.62,.24,0xd8402e],[.2,.14,.42,.17,0xe86a2e],[-.18,.22,.28,.12,0xd8402e]];dkB(a,-.4,.4,0,.03,-.4,.4,0x6f9a4a);
  M.forEach(function(m,k){var x=m[0],z=m[1],h=m[2],r=m[3];dkB(a,x-r*.3,x+r*.3,0,h,z-r*.3,z+r*.3,0xf4f1ea);dkB(a,x-r,x+r,h,h+r*.35,z-r,z+r,m[4]);dkB(a,x-r*.75,x+r*.75,h+r*.35,h+r*.6,z-r*.75,z+r*.75,m[4]);dkB(a,x-r*.85,x+r*.85,h-.01,h+.01,z-r*.85,z+r*.85,0xf1e6cc);
    [[.5,.3],[-.4,.5],[.1,-.6],[-.6,-.2]].forEach(function(p){dkB(a,x+p[0]*r-.025,x+p[0]*r+.025,h+r*.35,h+r*.62,z+p[1]*r-.025,z+p[1]*r+.025,0xffffff)})});return a}));
  var gl=dk2Grp(),pts=[];for(var i=0;i<5;i++){var m=dk2Box(.025,.025,.025,0xf7ffb0,.9);gl.add(m);pts.push(m)}g.add(gl);dk2An(g,function(t){pts.forEach(function(m,i){var u=(t*.25+i/5+ph)%1;m.position.set(Math.sin(i*2.3+t*.7)*.3,.15+u*.6,Math.cos(i*1.7+t*.6)*.3);m.material.opacity=.8*(1-u)})});return g};
DK3B.girassol_gigante=function(dd){var g=new THREE.Group(),h=dk2Grp(.06,1.72,0),ph=dk2Ph(dd);g.add(dk3M('girassol_gigante_haste',function(){var a=[];dkB(a,-.1,.1,0,.04,-.1,.1,0x5a4030);dkB(a,-.035,.035,0,1.75,-.035,.035,0x4f8f3e);[[.45,1],[.85,-1],[1.25,1]].forEach(function(q){dkB(a,q[1]>0?.03:-.3,q[1]>0?.3:-.03,q[0],q[0]+.05,-.08,.08,0x5cae3c)});return a}));
  h.add(dk3M('girassol_gigante_flor',function(){var a=[];for(var i=0;i<16;i++){var an=i/16*Math.PI*2;dkB(a,.04,.08,Math.sin(an)*.26-.07,Math.sin(an)*.26+.07,Math.cos(an)*.26-.07,Math.cos(an)*.26+.07,i%2?0xf7c823:0xf2b51c)}dkB(a,.06,.12,-.17,.17,-.17,.17,0x6e4524);dkB(a,.11,.13,-.1,.1,-.1,.1,0x4a3020);dkB(a,0,.06,-.06,.06,-.06,.06,0x4f8f3e);return a}));g.add(h);
  dk2An(g,function(t){h.rotation.y=Math.sin(t*.2+ph)*.5;h.rotation.z=Math.sin(t*1.2+ph)*.05});return g};
DK3B.milho_decorativo=function(dd){var g=new THREE.Group(),c=dk2Grp(),ph=dk2Ph(dd);g.add(dk3M('milho_base',function(){var a=[];dkB(a,-.38,.38,0,.03,-.38,.38,0x6b5a3e);return a}));
  c.add(dk3M('milho',function(){var a=[],P=[[-.2,-.18],[.2,-.12],[-.12,.2],[.22,.22]];P.forEach(function(p,k){var x=p[0],z=p[1],h=1.25+k*.12;dkB(a,x-.03,x+.03,0,h,z-.03,z+.03,0x6fae3c);for(var i=0;i<4;i++){var y=.3+i*.25,s=i%2?1:-1;dkB(a,x,x+s*.26,y,y+.04,z-.03,z+.03,0x7ac04a);dkB(a,x+s*.2,x+s*.3,y-.06,y,z-.03,z+.03,0x7ac04a)}
    dkB(a,x-.02,x+.02,h,h+.14,z-.02,z+.02,0xd9b86a);dkB(a,x+.03,x+.1,.62,.84,z-.035,z+.035,0xf2c230);dkB(a,x+.03,x+.1,.58,.66,z-.04,z+.04,0x9fc46a)});return a}));g.add(c);dk3Sway(g,c,.03,ph,1.2);return g};

/* ---------- ÁRVORES ---------- */
function dk3Tree(k,trunk,crown,extra){return function(dd){var g=new THREE.Group(),c=dk2Grp(),ph=dk2Ph(dd);g.add(dk3M(k+'_tronco',trunk));c.add(dk3M(k+'_copa',crown));g.add(c);dk3Sway(g,c,.018,ph,1.1);if(extra)extra(g,dd,ph);return g}}
function dk3Trunk(h,w,col){return function(){var a=[];dkB(a,-w,w,0,h,-w,w,col);dkB(a,-w-.04,w+.04,0,.1,-w-.04,w+.04,col);dkB(a,-.04,.3,h*.7,h*.7+.08,-.04,.04,col);dkB(a,-.3,.04,h*.82,h*.82+.08,-.04,.04,col);return a}}
DK3B.macieira=dk3Tree('macieira',dk3Trunk(.95,.09,0x7a5232),function(){var a=[];dk3Crown(a,0,1.35,0,.55,.42,.55,G3,81);dk3Dots(a,0,1.35,0,.55,.42,.55,0xd8402e,16,82,.05);return a},function(g){g.add(dk3M('macieira_chao',function(){var a=[];[[.3,.2],[-.25,.3],[.1,-.3]].forEach(function(p){dkB(a,p[0]-.04,p[0]+.04,0,.08,p[1]-.04,p[1]+.04,0xd8402e)});return a}))});
DK3B.laranjeira=dk3Tree('laranjeira',dk3Trunk(.85,.09,0x7a5232),function(){var a=[];dk3Crown(a,0,1.25,0,.52,.45,.52,[0x2f7d32,0x3f8f3a,0x2a6e2c],91);dk3Dots(a,0,1.25,0,.52,.45,.52,0xf28a1e,18,92,.05);return a});
function dk3Ipe(col,col2,k){return dk3Tree(k,dk3Trunk(1.25,.085,0x6e5a44),function(){var a=[];dk3Crown(a,0,1.75,0,.65,.45,.65,[col,col2,col],k.length*13);dk3Crown(a,.25,2.05,-.15,.4,.3,.4,[col2,col,col2],k.length*17);return a},function(g,dd,ph){dk3Fall(g,col,10,1.8,.7,ph)})}
DK3B.ipe_amarelo=dk3Ipe(0xf7d24a,0xf2b51c,'ipe_amarelo');DK3B.ipe_roxo=dk3Ipe(0xc77dd6,0xa45fc0,'ipe_roxo');
function dk3Palm(k,coco){return function(dd){var g=new THREE.Group(),c=dk2Grp(0,2.3,0),ph=dk2Ph(dd);g.add(dk3M(k+'_tronco',function(){var a=[];for(var i=0;i<12;i++){var y=i*.19,x=Math.sin(i*.25)*.12;dkB(a,x-.08,x+.08,y,y+.2,-.08,.08,i%2?0xa07a4f:0x8a6a45);dkB(a,x-.09,x+.09,y+.17,y+.2,-.09,.09,0x7a5a35)}if(coco)[[.06,.06],[-.08,.04],[0,-.09]].forEach(function(p){dkB(a,p[0]-.07+.12,p[0]+.07+.12,2.1,2.24,p[1]-.07,p[1]+.07,0x6e4a2a)});return a}));
  c.position.x=Math.sin(11*.25)*.12;c.add(dk3M(k+'_folhas',function(){var a=[];for(var i=0;i<7;i++){var an=i/7*Math.PI*2;for(var s=0;s<7;s++){var r=.1+s*.13,x=Math.cos(an)*r,z=Math.sin(an)*r,y=.12-s*s*.018+(s<2?s*.06:0);dkB(a,x-.06,x+.06,y,y+.04,z-.06,z+.06,G3[(i+s)%4]);var px=-Math.sin(an)*.08,pz=Math.cos(an)*.08;dkB(a,x+px-.03,x+px+.03,y-.03,y+.01,z+pz-.03,z+pz+.03,G3[2]);dkB(a,x-px-.03,x-px+.03,y-.03,y+.01,z-pz-.03,z-pz+.03,G3[2])}}return a}));g.add(c);
  dk2An(g,function(t){c.rotation.z=Math.sin(t*1.2+ph)*.06;c.rotation.x=Math.sin(t*.9+ph)*.04;c.rotation.y=Math.sin(t*.4+ph)*.1});return g}}
DK3B.palmeira=dk3Palm('palmeira',0);DK3B.coqueiro=dk3Palm('coqueiro',1);
DK3B.bananeira=function(dd){var g=new THREE.Group(),c=dk2Grp(0,1.2,0),ph=dk2Ph(dd);g.add(dk3M('bananeira_tronco',function(){var a=[];dkB(a,-.11,.11,0,1.25,-.11,.11,0x8fa64a);dkB(a,-.13,.13,0,.3,-.13,.13,0x7a9040);dkB(a,.1,.22,.75,1.05,-.08,.08,0xf2d54a);dkB(a,.1,.22,.68,.76,-.05,.05,0x6e4524);dkB(a,.12,.2,.58,.68,-.04,.04,0x8a2a4a);return a}));
  c.add(dk3M('bananeira_folhas',function(){var a=[];for(var i=0;i<6;i++){var an=i/6*Math.PI*2+.3;for(var s=0;s<6;s++){var r=.08+s*.14,x=Math.cos(an)*r,z=Math.sin(an)*r,y=.25+s*.08-s*s*.03;dkB(a,x-.09,x+.09,y,y+.03,z-.09,z+.09,s%2?0x5cb04f:0x4a9c42)}}return a}));g.add(c);
  dk2An(g,function(t){c.rotation.z=Math.sin(t*1.1+ph)*.05;c.rotation.x=Math.sin(t*.8+ph)*.04});return g};
DK3B.salgueiro=function(dd){var g=new THREE.Group(),c=dk2Grp(0,1.7,0),ph=dk2Ph(dd),F=[];g.add(dk3M('salgueiro_tronco',function(){var a=[];dkB(a,-.12,.12,0,1.75,-.12,.12,0x6e5a44);dkB(a,-.16,.16,0,.15,-.16,.16,0x5e4a34);dkB(a,-.4,.4,1.6,1.72,-.05,.05,0x6e5a44);dkB(a,-.05,.05,1.6,1.72,-.4,.4,0x6e5a44);return a}));
  c.add(dk3M('salgueiro_copa',function(){var a=[];dk3Crown(a,0,.35,0,.72,.38,.72,[0x8fb85a,0x7aa64a,0xa8d06a,0x6a9a3c],101);return a}));g.add(c);
  for(var i=0;i<20;i++){var an=i/20*Math.PI*2,rr=.5+(i%3)*.12,f=dk2Grp(Math.cos(an)*rr,1.8+(i%2)*.08,Math.sin(an)*rr);f.add(dk3M('salgueiro_fio2'+(i%3),(function(k){return function(){var a=[];for(var s=0;s<7;s++)dkB(a,-.04,.04,-s*.15-.15,-s*.15,-.04,.04,[0xc4e08a,0xb6d878,0xd0e89a][(s+k)%3]);return a}})(i%3)));f.children[0].receiveShadow=false;f.children[0].castShadow=false;g.add(f);F.push(f)}
  dk2An(g,function(t){c.rotation.z=Math.sin(t*1.1+ph)*.015;F.forEach(function(f,i){f.rotation.z=Math.sin(t*1.4+ph+i*.6)*.09;f.rotation.x=Math.sin(t*1.2+ph+i*.4)*.06})});return g};
DK3B.arvore_outono=dk3Tree('arvore_outono',dk3Trunk(1.0,.1,0x6e4524),function(){var a=[];dk3Crown(a,0,1.45,0,.6,.48,.6,[0xe8742e,0xd8572a,0xf2a03a,0xc8452a],111);return a},function(g,dd,ph){dk3Fall(g,0xe8742e,10,1.5,.65,ph);g.add(dk3M('outono_chao',function(){var a=[],R=dkRng(113);for(var i=0;i<14;i++){var x=(R()-.5)*.9,z=(R()-.5)*.9;dkB(a,x-.04,x+.04,0,.012,z-.04,z+.04,[0xe8742e,0xd8572a,0xf2a03a][i%3])}return a}))});
DK3B.bonsai=function(dd){var g=new THREE.Group(),c=dk2Grp(),ph=dk2Ph(dd);g.add(dk3M('bonsai',function(){var a=[];dkB(a,-.28,.28,0,.04,-.2,.2,0x2a2a2a);dkB(a,-.25,.25,.04,.16,-.17,.17,0x3b6fa0);dkB(a,-.27,.27,.14,.17,-.19,.19,0x2f5a86);dkB(a,-.22,.22,.16,.17,-.14,.14,0x5a4030);dkB(a,-.18,-.08,.17,.19,-.1,0,0x9c9c94);
  for(var i=0;i<6;i++){var x=-.04+Math.sin(i*.9)*.08,y=.17+i*.07;dkB(a,x-.035,x+.035,y,y+.08,-.035,.035,0x6e4524)}dkB(a,.0,.2,.52,.56,-.025,.025,0x6e4524);return a}));
  c.add(dk3M('bonsai_copa',function(){var a=[];[[-.08,.62,0,.16,.08],[.18,.58,0,.12,.07],[0,.74,0,.13,.07]].forEach(function(p,k){dkB(a,p[0]-p[3],p[0]+p[3],p[1]-p[4],p[1]+p[4],p[2]-p[3]*.8,p[2]+p[3]*.8,G3[k%4]);dkB(a,p[0]-p[3]*.7,p[0]+p[3]*.7,p[1]+p[4],p[1]+p[4]+.03,p[2]-p[3]*.6,p[2]+p[3]*.6,G3[(k+1)%4])});return a}));g.add(c);dk3Sway(g,c,.012,ph,1.4);return g};
DK3B.arvore_seca=function(dd){var g=new THREE.Group(),ph=dk2Ph(dd),cr=dk2Grp(.38,1.36,0),C=0x5a4a3e;g.add(dk3M('arvore_seca',function(){var a=[];dkB(a,-.09,.09,0,1.5,-.09,.09,C);dkB(a,-.13,.13,0,.12,-.13,.13,0x4a3a2e);
  [[.06,.45,1.3,1],[-.4,-.06,1.05,1],[.04,.3,.85,0]].forEach(function(b){dkB(a,b[0],b[1],b[2],b[2]+.06,-.03,.03,C);var e=b[3]?b[1]:b[0];dkB(a,e-.03,e+.03,b[2],b[2]+.25,-.03,.03,C)});dkB(a,-.03,.03,1.5,1.75,-.03,.03,C);dkB(a,-.03,.03,1.2,1.24,.04,.3,C);dkB(a,-.03,.03,1.24,1.4,.27,.3,C);return a}));
  cr.add(dkMesh(dk2Geo('dk2|l3_corvo',function(){var a=[];dkB(a,-.09,.07,0,.1,-.05,.05,0x1e1e24);dkB(a,-.15,-.07,.03,.07,-.03,.03,0x1e1e24);dkB(a,.04,.12,.07,.15,-.04,.04,0x26262e);dkB(a,.12,.17,.09,.11,-.012,.012,0x3a3a3a);dkB(a,.09,.105,.12,.135,-.042,-.035,0xf2c230);dkB(a,.09,.105,.12,.135,.035,.042,0xf2c230);dkB(a,-.01,.01,-.05,0,-.03,-.02,0x3a3a3a);dkB(a,-.01,.01,-.05,0,.02,.03,0x3a3a3a);return a})));g.add(cr);
  dk2An(g,function(t){var c=(t+ph*2)%6;cr.rotation.z=c<.3?Math.sin(c/.3*Math.PI)*.3:0;cr.rotation.y=c>3&&c<4?Math.PI*.8:0;cr.position.y=1.36+(c>2&&c<2.25?Math.sin((c-2)/.25*Math.PI)*.08:0)});return g};
DK3B.arvore_casinha=function(dd){var g=new THREE.Group(),c=dk2Grp(),ph=dk2Ph(dd);g.add(dk3M('arvore_casinha',function(){var a=[];dkB(a,-.22,.22,0,2.8,-.22,.22,0x6e4524);dkB(a,-.3,.3,0,.15,-.3,.3,0x5a381c);
  dkB(a,-.75,.75,1.3,1.38,-.75,.75,W3.c);for(var i=0;i<6;i++){var x=-.75+i*.3;dkB(a,x,x+.012,1.3,1.39,-.75,.75,W3.e)}[[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]].forEach(function(p){dkB(a,p[0]-.04,p[0]+.04,1.38,1.68,p[1]-.04,p[1]+.04,W3.b)});dkB(a,-.74,.74,1.6,1.65,.68,.74,W3.b);dkB(a,.68,.74,1.6,1.65,-.74,.74,W3.b);
  dkB(a,-.62,.2,1.38,1.95,-.62,.1,0xd8a96a);dkB(a,-.4,-.15,1.38,1.72,.1,.105,0x5a3a1c);dkB(a,-.05,.1,1.6,1.75,.1,.105,0x8fd0f0);dkB(a,.2,.205,1.6,1.75,-.4,-.25,0x8fd0f0);
  for(var k=0;k<5;k++){var w=.5-k*.11;dkB(a,-.21-w,-.21+w,1.95+k*.07,2.02+k*.07,-.26-w,-.26+w,k%2?0xb8452f:0xa33a26)}
  for(var s=0;s<7;s++){var y=.15+s*.18;dkB(a,.75,.9,y,y+.03,.55,.6,W3.c)}[[.73,.77],[.88,.92]].forEach(function(q){dkB(a,q[0],q[1],0,1.38,.53,.62,W3.b)});
  dkB(a,.22,.75,.55,.58,-.2,.2,0xc9a96a);dkB(a,.4,.7,.48,.55,-.12,.12,W3.c);return a}));
  c.add(dk3M('arvore_casinha_copa',function(){var a=[];dk3Crown(a,0,3.05,0,.9,.6,.9,G3,121);dk3Crown(a,.5,3.25,.25,.45,.35,.45,G3,122);return a}));g.add(c);dk3Sway(g,c,.01,ph,1);return g};

/* ---------- VIDA NA ROÇA ---------- */
DK3B.trator=function(dd){var g=new THREE.Group(),R=0xc0392b,R2=0x9e2d22,ph=dk2Ph(dd),fu=[];g.add(dk3M('trator',function(){var a=[];
  [-1,1].forEach(function(s){var z0=Math.min(s*.28,s*.46),z1=Math.max(s*.28,s*.46),k,an;for(k=0;k<16;k++){an=k/16*Math.PI*2;dkB(a,-.47+Math.cos(an)*.26-.06,-.47+Math.cos(an)*.26+.06,.3+Math.sin(an)*.26-.06,.3+Math.sin(an)*.26+.06,z0,z1,k%2?0x2a2a2a:0x1e1e1e)}dkB(a,-.62,-.32,.15,.45,z0+.02,z1-.02,0xd9b86a);dkB(a,-.52,-.42,.25,.35,z0,z1,0x8a7a4a);
      var w0=Math.min(s*.25,s*.37),w1=Math.max(s*.25,s*.37);for(k=0;k<12;k++){an=k/12*Math.PI*2;dkB(a,.58+Math.cos(an)*.13-.04,.58+Math.cos(an)*.13+.04,.15+Math.sin(an)*.13-.04,.15+Math.sin(an)*.13+.04,w0,w1,0x2a2a2a)}dkB(a,.52,.64,.09,.21,w0+.01,w1-.01,0xd9b86a)});
  dkB(a,-.4,.85,.3,.62,-.22,.22,R);dkB(a,.35,.85,.62,.72,-.2,.2,R2);dkB(a,.82,.9,.34,.62,-.16,.16,0x6a6a6a);for(var k=0;k<4;k++)dkB(a,.9,.91,.38+k*.06,.41+k*.06,-.14,.14,0x3a3a3a);
  dkB(a,-.5,-.2,.6,.66,-.2,.2,0x2a2a2a);dkB(a,-.55,-.45,.66,1.0,-.18,.18,0x2a2a2a);dkB(a,-.2,-.16,.6,.92,-.02,.02,0x4a4a4a);dkB(a,-.22,-.14,.9,.93,-.1,.1,0x2a2a2a);dkB(a,.55,.6,.72,1.05,.1,.15,0x4a4a4a);dkB(a,.53,.62,1.05,1.08,.08,.17,0x2a2a2a);dkB(a,.86,.9,.48,.54,-.2,-.14,0xf7d24a);dkB(a,.86,.9,.48,.54,.14,.2,0xf7d24a);return a}));
  for(var i=0;i<3;i++){var m=dk2Box(.08,.08,.08,0x8a8a8a,.4);g.add(m);fu.push(m)}dk2An(g,function(t){fu.forEach(function(m,i){var u=(t*.35+i/3+ph)%1;m.position.set(.575+u*.1,1.1+u*.6,.125+u*.05);m.scale.setScalar(.6+u*1.5);m.material.opacity=.35*(1-u)})});g.children[0].rotation.y=0;return g};
DK3B.carroca_feno=function(){var g=new THREE.Group();g.add(dk3M('carroca_feno',function(){var a=[],H=[0xe6c25a,0xd9b04a,0xf0d070];[-1,1].forEach(function(s){dkB(a,-.4,.0,0,.4,s*.42,s*.42+s*.06,W3.e);dkB(a,-.36,-.04,.04,.36,s*.42,s*.42+s*.07,W3.b);dkB(a,-.22,-.18,.16,.24,s*.48,s*.49,0x4a4a4a);for(var k=0;k<4;k++){var an=k/4*Math.PI;dkB(a,-.2+Math.cos(an)*.16-.015,-.2+Math.cos(an)*.16+.015,.2+Math.sin(an)*.16-.015,.2+Math.sin(an)*.16+.015,s*.43,s*.47,W3.d)}});
  dkB(a,-.7,.7,.36,.44,-.4,.4,W3.a);dkB(a,-.7,.7,.44,.62,-.42,-.38,W3.c);dkB(a,-.7,.7,.44,.62,.38,.42,W3.c);dkB(a,-.72,-.68,.44,.62,-.4,.4,W3.c);dkB(a,.7,1.0,.38,.42,-.03,.03,W3.b);dkB(a,.96,1.0,.38,.42,-.2,.2,W3.b);
  dkB(a,-.66,.66,.44,.78,-.36,.36,H[0]);dkB(a,-.5,.5,.78,.92,-.28,.28,H[1]);dkB(a,-.2,.3,.92,1.0,-.15,.15,H[2]);for(var i=0;i<12;i++){var x=-.6+i*.11;dkB(a,x,x+.015,.78,.84,-.37,-.36,0xc9a03a)}return a}));return g};
DK3B.latoes_leite=function(){var g=new THREE.Group();g.add(dk3M('latoes',function(){var a=[];[[-.15,-.1,.5],[.17,-.06,.44],[.0,.2,.4]].forEach(function(p,k){var x=p[0],z=p[1],h=p[2];dkB(a,x-.11,x+.11,0,h*.7,z-.11,z+.11,0xbfc6cc);dkB(a,x-.12,x+.12,h*.1,h*.15,z-.12,z+.12,0x9aa4ad);dkB(a,x-.12,x+.12,h*.55,h*.6,z-.12,z+.12,0x9aa4ad);dkB(a,x-.07,x+.07,h*.7,h*.88,z-.07,z+.07,0xbfc6cc);dkB(a,x-.09,x+.09,h*.88,h*.95,z-.09,z+.09,0x8a949d);dkB(a,x-.03,x+.03,h*.95,h,z-.03,z+.03,0x8a949d);dkB(a,x-.13,x-.11,h*.6,h*.72,z-.02,z+.02,0x8a949d);dkB(a,x+.11,x+.13,h*.6,h*.72,z-.02,z+.02,0x8a949d)});return a}));return g};
DK3B.ferramentas=function(){var g=new THREE.Group();g.add(dk3M('ferramentas',function(){var a=[];dkB(a,-.4,.4,.0,.5,-.32,-.28,W3.c);dkB(a,-.42,.42,.42,.46,-.33,-.27,W3.b);dkB(a,-.42,.42,.12,.16,-.33,-.27,W3.b);[-.4,.4].forEach(function(x){dkB(a,x-.04,x+.04,0,.55,-.34,-.26,W3.b)});
  dkB(a,-.32,-.28,0,.95,-.26,-.22,W3.d);dkB(a,-.36,-.24,0,.18,-.27,-.21,0x8a949d);dkB(a,-.34,-.26,.95,.99,-.26,-.22,W3.b);
  dkB(a,-.08,-.05,0,.9,-.27,-.24,W3.d);for(var i=0;i<5;i++)dkB(a,-.14+i*.03,-.13+i*.03,.88,.95,-.27,-.24,0x8a949d);dkB(a,-.15,.02,.86,.89,-.27,-.24,0x8a949d);
  dkB(a,.08,.32,0,.24,-.05,.15,0x4f9a3c);dkB(a,.1,.3,.22,.26,-.03,.13,0x3f8a2c);dkB(a,.3,.46,.14,.18,.03,.07,0x4f9a3c);dkB(a,.44,.5,.16,.2,.01,.09,0x3f8a2c);dkB(a,.14,.26,.26,.32,.02,.08,0x3f8a2c);
  dkB(a,-.25,-.05,0,.12,.1,.3,0xb98a55);dkB(a,-.22,-.08,.12,.16,.13,.27,0xc9a96a);return a}));return g};
DK3B.varal_roupas=function(dd){var g=new THREE.Group(),ph=dk2Ph(dd),R=[];g.add(dk3M('varal_roupas',function(){var a=[];[-.85,.85].forEach(function(x){dkB(a,x-.04,x+.04,0,1.55,-.04,.04,W3.a);dkB(a,x-.03,x+.03,1.45,1.5,-.2,.2,W3.a)});dkB(a,-.85,.85,1.44,1.452,-.006,.006,0xd9d4c8);return a}));
  [[-.55,0x3b82c4,'c'],[-.15,0xe8472f,'t'],[.25,0xf7d24a,'c'],[.6,0xf4f1ea,'l']].forEach(function(q,i){var p=dk2Grp(q[0],1.44,0);p.add(dk3M('roupa_'+q[2]+q[1].toString(16),function(){var a=[];if(q[2]==='c'){dkB(a,-.16,.16,-.42,-.02,-.012,.012,q[1]);dkB(a,-.24,-.16,-.16,-.02,-.012,.012,q[1]);dkB(a,.16,.24,-.16,-.02,-.012,.012,q[1])}else if(q[2]==='t'){dkB(a,-.14,.14,-.2,-.02,-.012,.012,q[1]);dkB(a,-.14,-.02,-.48,-.2,-.012,.012,q[1]);dkB(a,.02,.14,-.48,-.2,-.012,.012,q[1])}else{dkB(a,-.18,.18,-.3,-.02,-.01,.01,q[1]);dkB(a,-.18,.18,-.26,-.22,-.011,.011,0xe8472f)}
    dkB(a,-.12,-.1,-.04,.02,-.015,.015,0xc8a05a);dkB(a,.1,.12,-.04,.02,-.015,.015,0xc8a05a);return a}));g.add(p);R.push(p)});
  dk2An(g,function(t){R.forEach(function(p,i){p.rotation.x=Math.sin(t*1.7+ph+i*.9)*.22+.06;p.rotation.z=Math.sin(t*1.3+i)*.04})});return g};
DK3B.fardo_redondo=function(){var g=new THREE.Group();g.add(dk3M('fardo_redondo',function(){var a=[],H=[0xe6c25a,0xd9b04a,0xf0d070,0xc9a03a];for(var k=0;k<10;k++){var an=k/10*Math.PI*2,y=.38+Math.sin(an)*.34,z=Math.cos(an)*.34;dkB(a,-.36,.36,y-.12,y+.12,z-.12,z+.12,H[k%4])}dkB(a,-.36,.36,.12,.64,-.26,.26,H[0]);
  [-.37,.37].forEach(function(x){for(var r=.08;r<.34;r+=.09)for(var k2=0;k2<8;k2++){var an=k2/8*Math.PI*2;dkB(a,x-.012,x+.012,.38+Math.sin(an)*r-.03,.38+Math.sin(an)*r+.03,Math.cos(an)*r-.03,Math.cos(an)*r+.03,H[(k2+2)%4])}});[-.15,.15].forEach(function(x){dkB(a,x-.015,x+.015,.03,.74,-.36,.36,0xc8452a)});return a}));return g};
DK3B.arado=function(){var g=new THREE.Group();g.add(dk3M('arado',function(){var a=[];dkB(a,-.8,.5,.36,.44,-.04,.04,W3.b);dkB(a,.4,.9,.44,.7,-.04,.04,W3.b);[-1,1].forEach(function(s){dkB(a,.5,.9,.58,.65,s*.12-.025,s*.12+.025,W3.a);dkB(a,.86,.95,.62,.68,s*.12-.03,s*.12+.03,W3.e)});
  dkB(a,-.25,-.15,.05,.4,-.04,.04,W3.b);dkB(a,-.4,-.05,0,.12,-.05,.1,0x6a6f75);dkB(a,-.45,-.36,0,.06,-.03,.12,0x8a949d);dkB(a,-.6,-.52,.1,.44,-.04,.04,W3.b);
  [-1,1].forEach(function(s){for(var k=0;k<8;k++){var an=k/8*Math.PI*2;dkB(a,-.72+Math.cos(an)*.22-.025,-.72+Math.cos(an)*.22+.025,.24+Math.sin(an)*.22-.025,.24+Math.sin(an)*.22+.025,s*.1-.02,s*.1+.02,W3.e)}dkB(a,-.74,-.7,.04,.44,s*.1-.012,s*.1+.012,W3.b);dkB(a,-.94,-.5,.22,.26,s*.1-.012,s*.1+.012,W3.b)});dkB(a,-.76,-.68,.2,.28,-.12,.12,0x4a4a4a);return a}));return g};
DK3B.sino_fazenda=function(dd){var g=new THREE.Group(),b=dk2Grp(0,1.62,0),ph=dk2Ph(dd);g.add(dk3M('sino_poste',function(){var a=[];dkB(a,-.14,.14,0,.06,-.14,.14,0x8f8e86);[-.22,.22].forEach(function(x){dkB(a,x-.05,x+.05,0,1.85,-.05,.05,W3.a)});dkB(a,-.3,.3,1.82,1.9,-.07,.07,W3.b);for(var k=0;k<3;k++){var w=.36-k*.1;dkB(a,-w,w,1.9+k*.06,1.96+k*.06,-.12,.12,k%2?0xb8452f:0xa33a26)}dkB(a,.22,.26,.5,1.15,.05,.08,0xc9a96a);return a}));
  b.add(dk3M('sino',function(){var a=[];dkB(a,-.025,.025,-.08,.2,-.025,.025,0x4a4a4a);dkB(a,-.08,.08,-.18,-.06,-.08,.08,0xd8a93a);dkB(a,-.12,.12,-.32,-.18,-.12,.12,0xc99a2a);dkB(a,-.14,.14,-.36,-.32,-.14,.14,0xb8892a);dkB(a,-.03,.03,-.42,-.32,-.03,.03,0x6a5a2a);dkB(a,-.05,.05,-.07,-.04,-.13,.13,0xe6c46a);return a}));g.add(b);
  dk2An(g,function(t){var c=(t+ph*3)%9;b.rotation.z=c<2?Math.sin(c*6)*.45*(1-c/2):Math.sin(t*1.1)*.02});return g};
DK3B.cata_vento=function(dd){var g=new THREE.Group(),v=dk2Grp(0,1.95,0),r=dk2Grp(0,0,.0),ph=dk2Ph(dd);g.add(dk3M('cata_vento_poste',function(){var a=[];dkB(a,-.12,.12,0,.05,-.12,.12,0x8f8e86);dkB(a,-.035,.035,0,1.95,-.035,.035,0x2f3236);dkB(a,-.2,.2,1.7,1.72,-.008,.008,0x2f3236);dkB(a,-.008,.008,1.7,1.72,-.2,.2,0x2f3236);
  [['N',0,-.22],['S',0,.22],['L',.22,0],['O',-.22,0]].forEach(function(q){dkB(a,q[1]-.025,q[1]+.025,1.68,1.75,q[2]-.025,q[2]+.025,0x2f3236)});return a}));
  v.scale.setScalar(1.6);v.add(dk3M('galo_cata',function(){var a=[];dkB(a,-.14,.12,.0,.14,-.012,.012,0x2f3236);dkB(a,-.24,-.12,.06,.3,-.012,.012,0x2f3236);dkB(a,.06,.16,.1,.26,-.012,.012,0x2f3236);dkB(a,.14,.2,.18,.21,-.012,.012,0xd8a93a);dkB(a,.08,.14,.26,.3,-.012,.012,0xd8402e);dkB(a,-.02,.02,-.04,0,-.012,.012,0x2f3236);dkB(a,.3,.42,.04,.07,-.012,.012,0x2f3236);return a}));
  r.position.set(-.3,.06,0);r.add(dk3M('cata_helice',function(){var a=[];dkB(a,-.02,.02,-.02,.02,-.02,.02,0x2f3236);for(var k=0;k<4;k++){}dkB(a,-.006,.006,-.16,.16,-.03,.03,0xc0392b);dkB(a,-.006,.006,-.03,.03,-.16,.16,0xc0392b);return a}));v.add(r);g.add(v);
  dk2An(g,function(t){v.rotation.y=Math.sin(t*.25+ph)*.9+ph;r.rotation.x=t*7});return g};
DK3B.moinho_pequeno=function(dd){var g=new THREE.Group(),p=dk2Grp(0,1.55,.33),ph=dk2Ph(dd);g.add(dk3M('moinho_pequeno',function(){var a=[];dkB(a,-.32,.32,0,.08,-.32,.32,0x8f8e86);for(var k=0;k<6;k++){var w=.28-k*.03,y=.08+k*.24;dkB(a,-w,w,y,y+.24,-w,w,k%2?0xf4f1ea:0xe8e3d8)}dkB(a,-.12,.12,.08,.42,.24,.26,W3.b);dkB(a,-.06,.06,.7,.82,.2,.21,0x8fd0f0);
  for(var j=0;j<4;j++){var w2=.24-j*.06;dkB(a,-w2,w2,1.52+j*.08,1.6+j*.08,-w2,w2,j%2?0xb8452f:0xa33a26)}dkB(a,-.04,.04,1.45,1.6,.2,.33,W3.b);return a}));
  p.add(dk3M('moinho_pas',function(){var a=[];dkB(a,-.05,.05,-.05,.05,-.02,.05,W3.b);for(var k=0;k<4;k++){}dkB(a,-.035,.035,-.7,.7,0,.03,W3.b);dkB(a,-.7,.7,-.035,.035,0,.03,W3.b);[[0,1],[1,0],[0,-1],[-1,0]].forEach(function(q){var x=q[0],y=q[1];if(x)dkB(a,x>0?.18:-.68,x>0?.68:-.18,y-.0+.04,.2,.01,.02,0xf4f1ea);else dkB(a,-.2,-.04,y>0?.18:-.68,y>0?.68:-.18,.01,.02,0xf4f1ea)});return a}));g.add(p);
  dk2An(g,function(t){p.rotation.z=-t*1.6-ph});return g};
DK3B.tonel_vinho=function(){var g=new THREE.Group();g.add(dk3M('tonel',function(){var a=[];[-.3,.3].forEach(function(z){dkB(a,-.32,.32,0,.12,z-.05,z+.05,W3.b)});for(var k=0;k<12;k++){var an=k/12*Math.PI*2,y=.46+Math.sin(an)*.34,z=Math.cos(an)*.34;dkB(a,-.4,.4,y-.1,y+.1,z-.1,z+.1,k%2?0x8a4a2a:0x7a3f22)}dkB(a,-.4,.4,.16,.76,-.28,.28,0x8a4a2a);
  [-.3,.3].forEach(function(x){for(var k2=0;k2<12;k2++){var an=k2/12*Math.PI*2;dkB(a,x-.02,x+.02,.46+Math.sin(an)*.36-.03,.46+Math.sin(an)*.36+.03,Math.cos(an)*.36-.03,Math.cos(an)*.36+.03,0x4a4a4a)}});dkB(a,.4,.42,.38,.54,-.08,.08,0x6a3a1c);dkB(a,.42,.48,.4,.44,-.02,.02,0xb8892a);dkB(a,.0,.2,0,.01,.0,.2,0x7a1a3a);return a}));return g};
DK3B.prensa_uva=function(){var g=new THREE.Group();g.add(dk3M('prensa',function(){var a=[];dkB(a,-.38,.38,0,.12,-.38,.38,W3.b);dkB(a,.3,.4,.04,.1,-.04,.04,0x7a1a3a);for(var k=0;k<10;k++){var x=-.24+k*.053;dkB(a,x,x+.04,.12,.5,-.25,-.24,W3.c);dkB(a,x,x+.04,.12,.5,.24,.25,W3.c);dkB(a,-.25,-.24,.12,.5,x,x+.04,W3.c);dkB(a,.24,.25,.12,.5,x,x+.04,W3.c)}
  [.18,.42].forEach(function(y){dkB(a,-.27,.27,y,y+.04,-.27,.27,0x4a4a4a)});dkB(a,-.22,.22,.12,.46,-.22,.22,0x5a1a3a);[-.34,.34].forEach(function(x){dkB(a,x-.04,x+.04,.12,1.05,-.04,.04,W3.b)});dkB(a,-.38,.38,1.0,1.08,-.06,.06,W3.b);dkB(a,-.03,.03,.5,1.0,-.03,.03,0x6a6f75);dkB(a,-.2,.2,.52,.58,-.2,.2,W3.b);dkB(a,-.3,.3,1.1,1.13,-.015,.015,0x6a6f75);
  [[.1,.2],[-.12,.18],[.02,.28]].forEach(function(p){dkB(a,p[0]-.06,p[0]+.06,0,.1,p[1]+.18,p[1]+.26,0x6a2a7a)});return a}));return g};
DK3B.cocho=function(){var g=new THREE.Group();g.add(dk3M('cocho',function(){var a=[];[-.7,.7].forEach(function(x){dkB(a,x-.08,x+.08,0,.2,-.3,.3,W3.b)});dkB(a,-.9,.9,.2,.26,-.26,.26,W3.a);dkB(a,-.9,.9,.26,.5,-.28,-.22,W3.c);dkB(a,-.9,.9,.26,.5,.22,.28,W3.c);dkB(a,-.92,-.86,.26,.5,-.28,.28,W3.c);dkB(a,.86,.92,.26,.5,-.28,.28,W3.c);
  dkB(a,-.86,.86,.26,.42,-.22,.22,0xd9b86a);for(var i=0;i<16;i++){var x=-.8+i*.1;dkB(a,x,x+.05,.42,.45,-.18+(i%3)*.12,-.14+(i%3)*.12,[0xe6c25a,0xb8892a,0x9fc46a][i%3])}return a}));return g};
DK3B.toco_machado=function(){var g=new THREE.Group();g.add(dk3M('toco_machado',function(){var a=[];dkB(a,-.22,.22,0,.38,-.16,.16,W3.e);dkB(a,-.16,.16,0,.38,-.22,.22,W3.e);dkB(a,-.18,.18,.38,.39,-.12,.12,W3.d);dkB(a,-.12,.12,.38,.39,-.18,.18,W3.d);dkB(a,-.06,.06,.39,.392,-.06,.06,0xb98a55);dkB(a,-.27,.27,0,.06,-.2,.2,0x4a3020);
  dkB(a,-.01,.01,.39,.82,.04,.07,W3.d);dkB(a,-.1,.1,.32,.44,.02,.09,0x8a949d);dkB(a,-.1,.1,.3,.33,.03,.08,0xbfc6cc);
  [[.3,.2],[.32,-.12],[-.32,.22]].forEach(function(p,k){dkB(a,p[0]-.08,p[0]+.08,0,.12,p[1]-.05,p[1]+.05,k%2?0xb98a55:0x9a6e42);dkB(a,p[0]-.08,p[0]-.06,0,.12,p[1]-.05,p[1]+.05,0xd8b27a)});return a}));return g};
DK3B.pilha_sacas=function(){var g=new THREE.Group();g.add(dk3M('sacas',function(){var a=[],C=[0xd9c49a,0xcbb488,0xe4d2aa];[[-.18,0,-.15],[.18,0,-.15],[-.18,0,.17],[.18,0,.17],[0,.32,0],[0,.32,-.02]].slice(0,5).forEach(function(p,k){var x=p[0],y=p[1],z=p[2];dkB(a,x-.17,x+.17,y,y+.3,z-.14,z+.14,C[k%3]);dkB(a,x-.15,x+.15,y+.3,y+.33,z-.12,z+.12,C[(k+1)%3]);dkB(a,x-.04,x+.04,y+.33,y+.38,z-.04,z+.04,C[(k+2)%3]);dkB(a,x-.17,x+.17,y+.12,y+.17,z+.14,z+.145,0x8a5a33)});return a}));return g};

function dk3Mesh(id,dd){var f=DK3B[id];var g=f?f(dd||null):new THREE.Group();return g||new THREE.Group()}

/* ---------- liga no jogo: montagem, sentar, ícones ---------- */
(function(){
  var dm=decoMesh;decoMesh=function(id,dd){if(DK3[id])return dk3Mesh(id,dd);return dm(id,dd)};
  /* sentar no centro da peça (vale para 1×2 e 2×1) e balançar junto na cadeira de balanço e nos balanços */
  function seatG(d){for(var i=0;i<DG.length;i++)if(DG[i].userData&&DG[i].userData.dd===d)return DG[i];return null}
  sitPos=function(){var y=sitYaw(),o=fp(SIT.d),cx=SIT.d.x+o.w/2,cy=SIT.d.y+o.h/2;
    if(!DK3SEAT.hasOwnProperty(SIT.d.id))return {x:cx+Math.sin(y)*.03,y:cy+Math.cos(y)*.03};
    var g=seatG(SIT.d),u=(g&&g.userData)||{},lz=(u.seatB!=null?u.seatB:.03)+(u.seatZ||0)+(u.seatAZ||0),lx=u.seatAX||0;
    return {x:cx+Math.sin(y)*lz+Math.cos(y)*lx,y:cy+Math.cos(y)*lz-Math.sin(y)*lx}};
  standUp=function(){if(!SIT)return;var y=sitYaw(),o=fp(SIT.d),cx=SIT.d.x+o.w/2,cy=SIT.d.y+o.h/2,r=Math.max(o.w,o.h)/2+.45,fx=cx+Math.sin(y)*r,fy=cy+Math.cos(y)*r;SIT=null;if(!hitAt(fx,fy)){S.px=fx;S.py=fy}};
  var so=sitOnBench;sitOnBench=function(d){if(!DK3SEAT.hasOwnProperty(d.id))return so(d);if(SIT&&SIT.d===d)return;if(SIT)standUp();var o=fp(d);HA=false;PA=false;pending={x:d.x,y:d.y,sit:d,r:1.5+Math.max(o.w,o.h)/2};target={x:d.x+o.w/2,y:d.y+o.h/2};ppathFor=null;ppath=null};
})();
function dk3Icons(){
  if(window.DK3IC)return;window.DK3IC=1;
  try{
    var cv=document.createElement('canvas');cv.width=240;cv.height=200;
    var r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true}),sc=new THREE.Scene(),sn=new THREE.DirectionalLight(0xfff2d0,.75);
    r.setClearColor(0,0);sc.add(new THREE.AmbientLight(0xffffff,.72));sn.position.set(5,12,7);sc.add(sn);
    var cam2=new THREE.OrthographicCamera(-1,1,1,-1,-50,50);
    dk3List().forEach(function(row){
      var id=row[0],g=dk3Mesh(id,{x:0,y:0,r:0});
      sc.add(g);var bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3()),s=Math.max(sz.x,sz.z)*.62+sz.y*.42+.15;
      cam2.left=-s*1.2;cam2.right=s*1.2;cam2.top=s;cam2.bottom=-s;cam2.position.set(c.x+5,c.y+4.4,c.z+5);cam2.lookAt(c);cam2.updateProjectionMatrix();
      r.render(sc,cam2);BPRV[id]=[240,200,cv.toDataURL('image/png')];sc.remove(g);
    });
    r.dispose();
  }catch(e){try{reportErr(e)}catch(x){}}
}
setTimeout(function(){try{dk3Icons()}catch(e){}},2300);
try{rebuildDeco();COLR=null}catch(e){try{reportErr(e)}catch(_){}}
