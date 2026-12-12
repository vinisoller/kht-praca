/* ===== Cruzamento, tiers e crescimento dos animais =====
   Regras e sorteios ficam no servidor (fm_breed_start / fm_breed_claim / fm_pend_place / mk_an_*).
   Aqui: visual (sexo e tier no corpo do animal), Centro de Cruzamento, janelas e mercado de animais. */
function brdCfg(){var c=S.bcfg;return (c&&c.mult&&c.cap)?c:BRDDEF}
function brdMult(tr){return brdCfg().mult[(tr||1)-1]||1}
function anSellF(a){return (a&&brdCfg().sellf[(a.tr||1)-1])||1}
function anBaby(a){return !!(a&&a.ad&&a.ad>Date.now())}
function anTierTag(tr){return '⭐ Tier '+(tr||1)}
function anTierChip(tr){tr=tr||1;return '<span class="tchip t'+tr+'">T'+tr+'</span>'}
function anSexBadge(a){if(!a||!a.sx)return '';return '<span class="sxb '+a.sx+'" title="'+(a.sx==='m'?'Macho':'Fêmea')+'">'+(a.sx==='m'?'♂':'♀')+'</span>'}
function brdOf(u){return (S.brd||[]).filter(function(b){return b.um===u||b.uf===u})[0]}
function brdAt(d){return (S.brd||[]).filter(function(b){return b.cx===d.x&&b.cy===d.y}).sort(function(a,b){return a.id-b.id})}
function brdPct(tr){var p=brdCfg().p[(tr||1)-1];return p>=.01?Math.round(p*100)+'%':(p*100).toFixed(1).replace('.',',')+'%'}
function anPl(n,w){return n>1&&/[aeiouáéíóú]$/i.test(w)&&w.indexOf(' ')<0?w+'s':w}
function brdFee(id,tr){var A=ANIMALS[id];return Math.round(A.cost*(brdCfg().fee[(tr||1)-1]||0))}
(function(){var E=SV.ERR,N={breeding:'Este animal está no Centro de Cruzamento agora.',baby:'Ainda é bebê: espere crescer.',sexo:'Escolha um macho e uma fêmea.',
  raca:'Os dois precisam ser da mesma raça.',tier:'Os dois precisam ter o mesmo tier.',t5:'Animais Tier 5 não cruzam.',slot:'Todas as vagas do Centro estão ocupadas. Evolua o Centro para ter mais vagas.',
  nocentro:'Centro de Cruzamento não encontrado.',par:'Escolha o casal.',tier1:'Animais Tier 1 não podem ir ao mercado.',indisp:'Esse anúncio não está mais disponível.',
  proprio:'Esse anúncio é seu.',fechado:'Esse anúncio já foi encerrado.'};
  Object.keys(N).forEach(function(k){E[k]=N[k]});
  [['preco','Preço fora da faixa permitida para esse animal.'],['limite','Você já tem o máximo de anúncios abertos.'],['cota','Limite diário do mercado atingido.'],['nivel','O mercado abre no nível 5.']].forEach(function(q){if(!E[q[0]])E[q[0]]=q[1]});
})();

/* ---------- visual: sexo e tier no corpo do animal ---------- */
function anFirstMesh(g){var r=null;g.traverse(function(o){if(!r&&o.isMesh)r=o});return r}
function anBB(m){m.geometry.computeBoundingBox();return m.geometry.boundingBox}
function anRecolor(m,fn){var g=m.geometry.clone(),c=g.attributes.color,p=g.attributes.position;
  for(var i=0;i<c.count;i++){var o=fn(c.getX(i),c.getY(i),c.getZ(i),p.getX(i),p.getY(i),p.getZ(i));if(o)c.setXYZ(i,o[0],o[1],o[2])}c.needsUpdate=true;m.geometry=g}
function anHx(h){return [(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]}
function anLerp(a,b,t){return a+(b-a)*t}
function anCube(par,x,y,z,w,h,d,col){var q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),ANBM[col]||(ANBM[col]=new THREE.MeshLambertMaterial({color:col})));q.position.set(x,y,z);q.castShadow=true;par.add(q);return q}
function anSparkTex(){if(ANSPK)return ANSPK;var c=document.createElement('canvas');c.width=c.height=96;var x=c.getContext('2d');
  [[20,30,7],[70,22,9],[78,64,6],[30,72,5],[50,48,4]].forEach(function(s){var X=s[0],Y=s[1],r=s[2];x.fillStyle='#fff3a6';x.beginPath();x.moveTo(X,Y-r*1.8);x.lineTo(X+r*.4,Y-r*.4);x.lineTo(X+r*1.8,Y);x.lineTo(X+r*.4,Y+r*.4);x.lineTo(X,Y+r*1.8);x.lineTo(X-r*.4,Y+r*.4);x.lineTo(X-r*1.8,Y);x.lineTo(X-r*.4,Y-r*.4);x.closePath();x.fill()});
  ANSPK=new THREE.CanvasTexture(c);return ANSPK}
function anDress(o){
  try{
  var a=o.a,m=o.m,P=m&&m.userData&&m.userData.P,A=ANIMALS[a.id];if(!P||!A)return;
  var tr=a.tr||1,sex=a.sx,sp=A.sp||a.id,light=function(r,g,b){return r+g+b>2.25};
  if(anBaby(a)){m.scale.multiplyScalar(.55);o.baby=1}
  else m.scale.multiplyScalar([1,1,1.04,1.08,1.12,1.16][tr]);
  /* tier: T2-T4 pontas das asas/rabo na cor do tier (e anilha na galinha); T5 dourado com brilho */
  if(tr===5){var gd=anHx(0xf6c64a),lt5=sp==='porco'?function(r,g,b){return r+g+b>1.5}:light;m.traverse(function(x){if(x.isMesh&&x.geometry.attributes.color)anRecolor(x,function(r,g,b){if(lt5(r,g,b))return [anLerp(r,gd[0],.62),anLerp(g,gd[1],.62),anLerp(b,gd[2],.62)]})})}
  else if(tr>=2){var tc=anHx(parseInt(TIERC[tr].slice(1),16));[P.wp,P.wm,P.tail].forEach(function(gr){if(!gr)return;var me=anFirstMesh(gr),B=anBB(me),mid=anLerp(B.min.y,B.max.y,.45);
      anRecolor(me,function(r,g,b,px,py){if(py<mid&&light(r,g,b))return [anLerp(r,tc[0],.55),anLerp(g,tc[1],.55),anLerp(b,tc[2],.55)]})});
    if(sp==='galinha')P.legs.forEach(function(lg){var me=anFirstMesh(lg),B=anBB(me),h=B.max.y-B.min.y,w=B.max.x-B.min.x,d=B.max.z-B.min.z;
      anCube(lg,me.position.x+(B.min.x+B.max.x)/2,me.position.y+B.min.y+h*.535,me.position.z+(B.min.z+B.max.z)/2,w*1.5,h*.17,d*1.5,parseInt(TIERC[tr].slice(1),16))})}
  if(tr>=2&&tr<=4&&sp!=='galinha'&&P.head){var hdE=anFirstMesh(P.head),HE=anBB(hdE),ec=parseInt(TIERC[tr].slice(1),16);
    anCube(P.head,HE.min.x+(HE.max.x-HE.min.x)*.32,HE.max.y-(HE.max.y-HE.min.y)*.3,HE.max.z+.004,.034,.04,.014,ec);anCube(P.head,HE.min.x+(HE.max.x-HE.min.x)*.32,HE.max.y-(HE.max.y-HE.min.y)*.3,HE.min.z-.004,.034,.04,.014,ec)}
  if(sex==='m'){
    var hd=anFirstMesh(P.head),H=anBB(hd),hw=H.max.x-H.min.x,hh=H.max.y-H.min.y,hz=H.max.z-H.min.z,u=.02;
    if(sp==='galinha'){
      var red=0xd8262b;
      [[.05,3],[.09,4],[.13,3.5],[.165,2]].forEach(function(c){anCube(P.head,c[0],H.max.y+c[1]*u/2,0,u*1.8,c[1]*u,u*1.2,red)});
      anCube(P.head,.175,.07,0,u*1.6,u*3,u*1.4,0xc81f25);
      var gc=tr===5?anHx(0xf0a020):anHx(0xe6a54a);
      anRecolor(hd,function(r,g,b,px,py){if(py<.2&&px<.12&&light(r,g,b)){var t=Math.min(.85,.55+(.2-py)*1.2);return [anLerp(r,gc[0],t),anLerp(g,gc[1],t),anLerp(b,gc[2],t)]}});
      if(P.tail){var tl=anFirstMesh(P.tail),t1=tr===5?anHx(0xd98a1c):anHx(0x1f4a3a),t2=tr===5?anHx(0xf2b61f):anHx(0x2f6b52);
        anRecolor(tl,function(r,g,b,px,py){return (Math.floor(py/.04)%2)?t1:t2});
        var arc=[[0,0],[-.5,2],[-1,4],[-2,5.5],[-3.5,6.5],[-5,6.5],[-6.5,5.5],[-7.5,4]];
        [[.022,1],[-.022,.85]].forEach(function(f){arc.forEach(function(pt,i){var col=i>5?(tr===5?0xffd35a:0x4f9a78):(i%2?(tr===5?0xd98a1c:0x1d3b2c):(tr===5?0xf2b61f:0x2a5a46));anCube(P.tail,-.05+pt[0]*u*f[1],.18+pt[1]*u*f[1],f[0],u*2,u*2,u*1.2,col)})})}
    }else if(sp==='vaca'){
      P.head.scale.set(1.06,1.06,1.14);var bd=null;m.children.forEach(function(c){if(c.isMesh)bd=c});if(bd)bd.scale.set(1.02,1.04,1.1);
      var dk=function(r,g,b){if(r+g+b>2.6)return [anLerp(r,.84,.22),anLerp(g,.81,.22),anLerp(b,.76,.22)]};
      if(bd)anRecolor(bd,function(r,g,b){if(r>.85&&g<.75&&b<.8&&r-g>.2)return [.95,.94,.91];return dk(r,g,b)});anRecolor(hd,dk);
      var c1=tr===5?0xf6d26b:0xf1e6c6,c2=tr===5?0xe8b830:0xdcc99a,c3=tr===5?0xb07a10:0x5e4e38;
      [-1,1].forEach(function(s){anCube(P.head,.06,.135,s*.075,.06,.05,.05,c1);anCube(P.head,.06,.15,s*.115,.055,.05,.045,c1);anCube(P.head,.065,.175,s*.145,.045,.05,.04,c2);anCube(P.head,.075,.21,s*.155,.035,.04,.035,c2);anCube(P.head,.085,.24,s*.15,.025,.03,.025,c3)});
      var gr=tr===5?0xffe08a:0xd4a017;anCube(P.head,.205,-.115,0,.012,.012,.05,gr);anCube(P.head,.205,-.1,.022,.012,.025,.012,gr);anCube(P.head,.205,-.1,-.022,.012,.025,.012,gr);
    }else if(sp==='porco'){
      /* cachaço: cabeça um pouco maior, pele mais forte e presas curvas saindo do focinho */
      P.head.scale.set(1.06,1.06,1.08);
      var pk=tr===5?null:anHx(0xd77d93);
      if(pk){m.traverse(function(x){if(x.isMesh&&x.geometry.attributes.color&&x.geometry.attributes.color.count>40)anRecolor(x,function(r,g,b){if(r>.8&&g>.45&&g<.8&&b>.5)return [anLerp(r,pk[0],.25),anLerp(g,pk[1],.25),anLerp(b,pk[2],.25)]})})}
      var tk=tr===5?0xfff0b0:0xfbf7ea,tt=tr===5?0xe8b830:0xe6dcc4;
      [-1,1].forEach(function(s){anCube(P.head,.186,-.062,s*.072,.026,.026,.024,tk);anCube(P.head,.2,-.038,s*.08,.022,.026,.02,tk);anCube(P.head,.207,-.012,s*.076,.018,.022,.018,tt)});
    }else if(sp==='ovelha'){
      /* carneiro: chifres grossos enrolados dos dois lados da cabeça */
      var h1=tr===5?0xf2c84b:0xe6d6ac,h2=tr===5?0xd6a12a:0xcdb98c,h3=tr===5?0xb07a10:0x9c8761;
      var C=[[.035,.175,.105,.042],[.0,.17,.112,.04],[-.028,.138,.12,.038],[-.03,.098,.126,.036],[-.008,.068,.13,.033],[.022,.07,.132,.03],[.038,.094,.13,.026]];
      [-1,1].forEach(function(s){C.forEach(function(q,i){anCube(P.head,q[0],q[1],s*q[2],q[3],q[3],q[3]*.9,i<2?h1:(i<5?h2:h3))})});
    }
  }
  if(tr===5){var sp2=new THREE.Sprite(new THREE.SpriteMaterial({map:anSparkTex(),transparent:true,depthWrite:false}));sp2.scale.set(.6,.6,1);sp2.position.set(0,sp==='galinha'?.45:.9,0);sp2.renderOrder=20;(o.g||m).add(sp2)}
  }catch(e){try{reportErr(e)}catch(e2){}}
}

/* ---------- Centro de Cruzamento: modelo em blocos (mesmo formato das outras construções) ---------- */
function centroBoxes(lv){
  var b=[];
  function bx(x0,x1,y0,y1,z0,z1,c,pt,c2,per){b.push(x0,x1,y0,y1,z0,z1,c,pt||0,c2||0,per||0)}
  var WD=0x845631,WD2=0x6e4524,PL=0xe9c98f,PL2=0xd9b277,RF=0xc0503a,RF2=0xa8432f,ST=0x9c9a90,ST2=0x8b897f;
  var H=[[0,1,1,0,1,1,0],[1,1,1,1,1,1,1],[1,1,1,1,1,1,1],[0,1,1,1,1,1,0],[0,0,1,1,1,0,0],[0,0,0,1,0,0,0]];
  bx(-920,920,0,130,-820,180,ST,3,ST2,140);
  bx(-860,860,130,800,-760,120,PL,1,PL2,110);
  bx(-860,860,130,230,-765,125,0xc79b5e,1,0xb8894f,110);
  [-880,860].forEach(function(x){[-780,100].forEach(function(z){bx(x,x+40,120,840,z,z+40,WD)})});
  bx(-880,900,790,840,-790,150,WD2);
  [[840,940,-690,30],[940,1040,-600,-60],[1040,1140,-510,-150],[1140,1240,-420,-240]].forEach(function(s){bx(-935,-900,s[0],s[1],s[2],s[3],PL,1,PL2,110);bx(900,935,s[0],s[1],s[2],s[3],PL,1,PL2,110)});
  bx(-935,-900,800,840,-780,140,PL);bx(900,935,800,840,-780,140,PL);
  [[820,920,-900,260],[920,1020,-810,170],[1020,1120,-720,80],[1120,1220,-630,-10],[1220,1320,-540,-100]].forEach(function(s,i){bx(-900,900,s[0],s[1],s[2],s[3],i%2?RF2:RF,1,i%2?RF:RF2,140)});
  bx(-940,940,1320,1390,-420,-220,0x7a3324);
  [[820,920,-900,-780],[820,920,140,260]].forEach(function(e){bx(-960,960,e[0],e[1],e[2],e[3],RF2)});
  bx(935,950,890,1130,-440,-220,0x5a3820);bx(950,958,905,1115,-425,-235,0xfff1d6);
  H.forEach(function(r,j){r.forEach(function(v,i){if(v)bx(958,978,1080-j*25,1105-j*25,-407+i*22,-385+i*22,j===0&&(i===1||i===4)?0xff8fb0:0xe0414f)})});
  bx(-230,230,130,640,120,150,0x9a3f2c);
  bx(-245,245,630,665,120,160,WD2);bx(-245,-215,130,665,120,160,WD2);bx(215,245,130,665,120,160,WD2);bx(-12,12,130,640,150,160,WD2);
  [[-200,-20],[20,200]].forEach(function(p){bx(p[0],p[1],370,400,150,165,0xe8c28a)});
  bx(-30,-15,360,420,160,175,0xf2b61f);bx(15,30,360,420,160,175,0xf2b61f);
  [-560,560].forEach(function(x){
    bx(x-150,x+150,400,640,120,140,WD2);bx(x-125,x+125,420,620,135,145,0xbfe6f7);bx(x-8,x+8,420,620,140,150,WD2);bx(x-125,x+125,512,528,140,150,WD2);
    if(lv>=2){bx(x-170,x+170,350,410,125,210,0x8a5a33);[-130,-60,0,60,130].forEach(function(o,i){bx(x+o-22,x+o+22,410,460,150,190,i%2?0xf06f9a:0xffd34d);bx(x+o-8,x+o+8,400,420,160,180,0x4f9a2c)})}
  });
  bx(-940,940,0,70,180,960,0xc9a066,1,0xb88f58,120);
  [-900,-300,300,860].forEach(function(x){bx(x,x+40,70,680,880,920,WD)});
  bx(-960,960,700,740,150,960,RF,1,RF2,140);bx(-960,960,680,705,940,975,0x7a3324);
  bx(-8,8,590,680,930,940,0x3b2a14);
  bx(-210,210,420,580,925,945,0xfff1d6);bx(-225,225,575,595,920,950,WD2);bx(-225,225,405,425,920,950,WD2);
  H.forEach(function(r,j){r.forEach(function(v,i){if(v)bx(-80+i*23,-57+i*23,545-j*22,567-j*22,945,962,j===0&&(i===1||i===4)?0xff8fb0:0xe0414f)})});
  [-600,0,600].forEach(function(x,i){
    var on=i<lv;
    bx(x-260,x-240,70,330,220,860,WD);if(i===2)bx(x+240,x+260,70,330,220,860,WD);
    if(on){bx(x-235,x+235,70,130,240,820,0xe6c35c,3,0xd2ab45,70);bx(x-150,x-30,130,170,560,700,0xd8b35a);bx(x+40,x+170,130,165,380,500,0xe9cc73);
      bx(x-120,x+120,70,200,240,300,0xc59a62,1,0xb4884f,60);[[-30,-10],[10,30]].forEach(function(o){bx(x+o[0],x+o[1],200,240,250,290,0xfff4dc)})}
    else{bx(x-235,x+235,70,320,800,830,0x9c7a50,1,0x8a6b44,80);bx(x-235,x+235,180,215,805,840,WD2);bx(x-30,x+30,230,300,830,850,0x5a5a5a)}
    bx(x-235,x+235,250,285,840,870,0xb98a55);bx(x-235,x+235,140,175,840,870,0xb98a55);
  });
  [-880,880].forEach(function(x){bx(x-30,x+30,520,600,925,985,0x3b2a14);bx(x-20,x+20,530,590,930,980,0xffd96b)});
  bx(-1000,-940,0,190,-700,-380,0xe6c35c,2,0xd2ab45,60);bx(-1000,-940,190,330,-620,-440,0xe9cc73,2,0xd2ab45,60);
  bx(930,1000,0,150,-650,-250,0x8a5a33);bx(940,990,100,150,-630,-270,0x6fb6e6);
  if(lv>=3){bx(-15,15,1390,1650,-335,-305,0x3b2a14);bx(-120,120,1560,1580,-330,-310,0x3b2a14);
    H.forEach(function(r,j){r.forEach(function(v,i){if(v)bx(-17,17,1760-j*24,1784-j*24,-404+i*24,-380+i*24,0xf2b61f)})});bx(-17,17,1590,1640,-340,-300,0xf2b61f)}
  return b;
}

/* ---------- casal no Centro (os pais aparecem na baia) e barra de progresso ---------- */
function brdBarTex(frac,txt,rdy){
  var c=document.createElement('canvas');c.width=256;c.height=64;var x=c.getContext('2d');
  function rr(X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
  rr(4,4,248,56,18);x.fillStyle='#3b2a14';x.fill();
  x.font='30px sans-serif';x.textBaseline='middle';x.textAlign='center';x.fillText(rdy?'🐣':'💞',34,33);
  rr(62,18,180,28,12);x.fillStyle='#5b4423';x.fill();
  rr(62,18,Math.max(16,180*Math.min(1,frac)),28,12);x.fillStyle=rdy?'#8fd14f':'#f06f9a';x.fill();
  x.fillStyle='#fff';x.font='800 19px sans-serif';x.fillText(txt,152,33);
  var t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;return t;
}
function brdBayPos(d,i){
  var o=fp(d),sc=SCL('centro'),bx=[-600,0,600][Math.min(i,2)]*sc/1000,bz=560*sc/1000,r=-(d.r||0)*Math.PI/2,c=Math.cos(r),s=Math.sin(r);
  return {x:d.x+o.w/2+bx*c+bz*s,z:d.y+o.h/2-bx*s+bz*c,r:r};
}
function brdLayout(){
  BRDSPR.forEach(function(s){scene.remove(s.sp);if(s.sp.material.map)s.sp.material.map.dispose()});BRDSPR=[];
  if(!S.brd||!S.brd.length)return;
  S.deco.filter(function(d){return d.id==='centro'}).forEach(function(d){
    brdAt(d).forEach(function(b,i){
      var p=brdBayPos(d,i);
      [b.um,b.uf].forEach(function(u,k){var o=AG.filter(function(q){return q.a.u===u})[0];if(!o)return;
        o.g.position.set(p.x+(k?.22:-.22)*Math.cos(p.r),.12,p.z-(k?.22:-.22)*Math.sin(p.r));o.m.rotation.y=p.r+(k?-Math.PI/2:Math.PI/2)*.6;o.brd=1});
      var o0=fp(d),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:brdBarTex(0,'',false),transparent:true,depthTest:false}));sp.scale.set(1.4,.35,1);sp.position.set(d.x+o0.w/2,3.55+i*.42,d.y+o0.h/2);sp.renderOrder=26;scene.add(sp);
      BRDSPR.push({sp:sp,b:b,k:''});
    });
  });
  brdTick(true);
}
function brdTick(force){
  var now=Date.now();
  BRDSPR.forEach(function(s){var b=s.b,tl=Math.max(0,b.t1-now),rdy=tl<=0,txt=rdy?'Pronto!':fmtDur(Math.ceil(tl/1000)),k=txt+rdy;
    if(!force&&k===s.k)return;s.k=k;var old=s.sp.material.map;s.sp.material.map=brdBarTex(1-tl/Math.max(1,b.t1-b.t0),txt,rdy);s.sp.material.needsUpdate=true;if(old)old.dispose()});
}
setInterval(function(){
  try{
    if(BRDSPR.length)brdTick(false);
    /* bebê que virou adulto: refaz o modelo no tamanho normal */
    if(AG.some(function(o){return o.baby&&!anBaby(o.a)}))rebuildAnimals();
  }catch(e){}
},1000);

/* ---------- toque no Centro ---------- */
function centroTap(d){
  if(!SV.on){say('O Centro de Cruzamento funciona no jogo online.');return}
  var bs=brdAt(d),rd=bs.filter(function(b){return Date.now()>=b.t1})[0];
  if(rd){brdClaim(rd,d);return}
  quickMenu(d,{open:true,oi:'💞',ol:'Cruzar',openFn:centroDialog,rotate:true,sell:!bs.length});
}
function brdCard(inner,dash){return '<div class="brdc'+(dash?' dash':'')+'">'+inner+'</div>'}
function brdBar(id,frac,txt,col){return '<div class="brdb"><i id="'+id+'" style="width:'+Math.round(frac*100)+'%;background:'+col+'"></i><span id="'+id+'t">'+txt+'</span></div>'}
function centroDialog(d){
  var lv=d.lv||1,c=brdCfg(),cap=c.cap[Math.min(lv,c.cap.length)-1],bs=brdAt(d),o=DECO.centro,now=Date.now();
  var slots='';
  for(var i=0;i<3;i++){
    var b=bs[i];
    if(b){var A=ANIMALS[b.a],m=S.animals.filter(function(q){return q.u===b.um})[0]||{sx:'m',tr:b.tr},f=S.animals.filter(function(q){return q.u===b.uf})[0]||{sx:'f',tr:b.tr},tl=Math.max(0,b.t1-now);
      slots+=brdCard('<div class="brdr"><b>Casal '+(i+1)+'</b>'+pvimg(b.a,A.e,30)+anSexBadge(m)+anTierChip(b.tr)+'<span class="hrt">❤️</span>'+pvimg(b.a,A.e,30)+anSexBadge(f)+anTierChip(b.tr)+
        '<span class="brdch">'+(b.tr<5?'Chance de <b>T'+(b.tr+1)+'</b>: '+brdPct(b.tr):'')+'</span></div>'+brdBar('bb'+i,1-tl/Math.max(1,b.t1-b.t0),tl>0?'💞 Nasce em '+fmtDur(Math.ceil(tl/1000)):'🐣 Pronto! Toque para ver o filhote',tl>0?'#f06f9a':'#8fd14f')+
        (tl<=0?'<button class="brdgo" data-cl="'+b.id+'">🐣 Ver filhote</button>':''));
    }else if(i<cap)slots+=brdCard('<div class="brdr"><b>Casal '+(i+1)+'</b><span class="mut">Vaga livre: escolha um macho e uma fêmea</span></div>',1);
    else slots+=brdCard('<div class="brdr off"><b>Casal '+(i+1)+'</b><span>🔒 Melhore o Centro para o Nível '+(i+1)+'</span></div>',1);
  }
  var html=ic2({ic:'<span style="font-size:44px">💞</span>',name:o.n,tags:['Nível '+lv,cap+(cap>1?' casais':' casal')+' ao mesmo tempo'],cols:4,
    tiles:[{e:'🐣',l:'Filhote',v:'Sempre nasce'},{e:'⚧',l:'Macho/Fêmea',v:'50/50'},{e:'⏫',l:'Subir de tier',v:'1 chance'},{e:'🔒',l:'Tier 5 cruza?',v:'Não'}],extra:slots});
  var B=[];
  if(bs.length<cap)B.push({t:'💞 Escolher casal',f:function(){pickPair(d)}});
  if(lv<c.cap.length)B.push({t:'⬆️ Melhorar para o Nível '+(lv+1)+' · '+NF(c.upCost[lv-1])+' 🪙 · requer nível '+c.upLvl[lv-1],f:function(){centroUp(d)}});
  B.push({t:'↻ Girar',f:function(){rotateObj(d)}});B.push({t:'✋ Mover',f:function(){startMove(d)}});
  showInfo(html,B);
  [].forEach.call(document.querySelectorAll('#mb [data-cl]'),function(el){el.onclick=function(){var b=(S.brd||[]).filter(function(q){return q.id===+el.getAttribute('data-cl')})[0];if(b)brdClaim(b,d)}});
  ic2Tick(function(){var n2=Date.now();bs.forEach(function(b,i){var e=document.getElementById('bb'+i),t=document.getElementById('bb'+i+'t');if(!e)return;var tl=Math.max(0,b.t1-n2);
    e.style.width=Math.round((1-tl/Math.max(1,b.t1-b.t0))*100)+'%';t.textContent=tl>0?'💞 Nasce em '+fmtDur(Math.ceil(tl/1000)):'🐣 Pronto! Toque para ver o filhote';if(tl<=0)e.style.background='#8fd14f'})});
}
function centroUp(d){
  var lv=d.lv||1,c=brdCfg(),rq=c.upLvl[lv-1],cost=c.upCost[lv-1];
  if(level().l<rq){say('Melhorar o Centro exige o nível '+rq+'.');return}
  var miss=S.coins<cost;
  showInfo(ic2({ic:pvimg('centro',DECO.centro.e,56),name:'Melhorar '+DECO.centro.n,tags:['Nível '+lv+' → '+(lv+1),'de '+c.cap.length],cols:2,
    tiles:[{e:'🪙',l:'Custo',v:NF(cost),s:miss?'<span style="color:#c0392b">faltam '+NF(cost-S.coins)+'</span>':''},{e:'💞',l:'Ganha',v:'+1 casal ao mesmo tempo'}]}),
    [{t:'⬆️ Melhorar',f:function(){if(S.coins<cost){say('Faltam '+NF(cost-S.coins)+' Koins para melhorar.');return}SV.upgrade(d,'Centro melhorado! Agora cabem '+c.cap[lv]+' casais.')}}]);
}

/* ---------- escolher o casal ---------- */
function pickPair(d,keep){
  if(!keep)PP={m:null,f:null};
  var now=Date.now(),L=S.animals.filter(function(a){return a.u&&ANIMALS[a.id]});
  var M=PP.m&&S.animals.filter(function(a){return a.u===PP.m})[0];
  function why(a){if(a.bs)return '💞 Já está cruzando';if(anBaby(a))return '🍼 Bebê crescendo';if((a.tr||1)>=5)return '🔒 T5 nunca cruza';
    if(a.sx==='f'&&M){if(a.id!==M.id)return 'Outra raça';if((a.tr||1)!==(M.tr||1))return 'Tier diferente do macho'}return ''}
  function col(sx){
    var G={},ord=[];L.filter(function(a){return a.sx===sx}).forEach(function(a){var w=why(a),k=a.id+'|'+(a.tr||1)+'|'+w;if(!G[k]){G[k]={a:a,n:0,w:w,us:[]};ord.push(k)}G[k].n++;G[k].us.push(a.u)});
    ord.sort(function(x,y){var bm=M?M.id:null;return (G[x].w?1:0)-(G[y].w?1:0)||((G[x].a.id===bm)?0:1)-((G[y].a.id===bm)?0:1)||ANIMALS[G[x].a.id].lvl-ANIMALS[G[y].a.id].lvl||(G[y].a.tr||1)-(G[x].a.tr||1)});
    if(!ord.length)return '<div class="mut sm">Nenhum '+(sx==='m'?'macho':'fêmea')+' solto no mapa.</div>';
    return ord.map(function(k){var g=G[k],A=ANIMALS[g.a.id],sel=(sx==='m'?PP.m:PP.f),on=g.us.indexOf(sel)>=0;
      return '<button type="button" class="ppr'+(on?' on':'')+(g.w?' off':'')+'" data-pp="'+sx+'" data-u="'+(on?sel:g.us[0])+'"'+(g.w?' disabled':'')+'>'+pvimg(g.a.id,A.e,30)+'<span class="ppn">'+A.n+(g.n>1?' ×'+g.n:'')+'</span>'+anSexBadge(g.a)+anTierChip(g.a.tr||1)+'</button>'+(g.w?'<div class="ppw">'+g.w+'</div>':'')}).join('');
  }
  var F=PP.f&&S.animals.filter(function(a){return a.u===PP.f})[0],info='';
  if(M&&F){var tr=M.tr||1,A=ANIMALS[M.id],c=brdCfg(),fee=brdFee(M.id,tr);
    info='<div class="ppok">✅ Mesma raça &nbsp; ✅ Mesmo tier &nbsp; ✅ Macho e fêmea &nbsp; ✅ Adultos e livres</div><div class="ppst"><span>⏫ Chance de <b>T'+(tr+1)+'</b>: <b>'+brdPct(tr)+'</b></span><span>⌛ Tempo: <b>'+fmtDur(c.t[tr-1])+'</b></span><span>🐣 Se falhar: nasce <b>T'+tr+'</b></span><span>🪙 Taxa: <b>'+NF(fee)+'</b></span></div>';
  }else info='<div class="mut">Escolha um <b>macho</b> e depois uma <b>fêmea</b> da mesma raça e do mesmo tier. Só animais adultos soltos no mapa podem cruzar.</div>';
  var html=ic2({ic:'<span style="font-size:44px">💞</span>',name:'Escolher casal',tags:[M?ANIMALS[M.id].n:'Mesma raça','Mesmo tier']})+
    '<div class="ppcols"><div class="ppc"><b class="pph">♂ Macho</b>'+col('m')+'</div><div class="ppc"><b class="pph">♀ Fêmea</b>'+col('f')+'</div></div>'+brdCard(info);
  var B=[];
  if(M&&F)B.push({t:'💞 Iniciar cruzamento · 🪙 '+NF(brdFee(M.id,M.tr||1)),f:function(){brdStart(d,M,F)}});
  B.push({t:'↩ Voltar',f:function(){centroDialog(d)}});
  showInfo(html,B);
  [].forEach.call(document.querySelectorAll('#mb [data-pp]'),function(el){el.onclick=function(){var sx=el.getAttribute('data-pp'),u=el.getAttribute('data-u');
    if(sx==='m'){PP.m=PP.m===u?null:u;var nm=PP.m&&S.animals.filter(function(a){return a.u===PP.m})[0],nf=PP.f&&S.animals.filter(function(a){return a.u===PP.f})[0];if(nf&&(!nm||nf.id!==nm.id||(nf.tr||1)!==(nm.tr||1)))PP.f=null}
    else PP.f=PP.f===u?null:u;pickPair(d,true)}});
}
function brdStart(d,M,F){
  var fee=brdFee(M.id,M.tr||1);if(S.coins<fee){say('Faltam '+NF(fee-S.coins)+' Koins para a taxa do cruzamento.');return}
  SV.act('fm_breed_start',{p_cx:d.x,p_cy:d.y,p_um:M.u,p_uf:F.u},function(){say('💞 Cruzamento iniciado! O filhote nasce em '+fmtDur(brdCfg().t[(M.tr||1)-1])+'.');var nd=SV.fd('centro',d.x,d.y);if(nd)centroDialog(nd)});
}
function brdClaim(b,d){
  if(SV.bz['brd'+b.id])return;SV.bz['brd'+b.id]=1;
  SV.act('fm_breed_claim',{p_id:b.id},function(j){SV.bz['brd'+b.id]=0;if(j.res){try{if(j.res.pend&&hasGalpao()){var o=fp(d),sc=w2s(d.x+o.w/2,1.2,d.y+o.h/2);itemFly(pvimg(j.res.id,ANIMALS[j.res.id].e,30),sc.x,sc.y)}}catch(e){}birthDialog(j.res,d)}},function(){SV.bz['brd'+b.id]=0});
}
function birthDialog(r,d){
  var A=ANIMALS[r.id],evo=!!r.evo,tr=r.tr||1,m=brdMult(tr),g=brdCfg().grow[tr-1];
  try{sfx('a:'+r.id)}catch(e){}
  var html=ic2({ic:pvimg(r.id,A.e,56),name:evo?'Nasceu! A genética evoluiu ✨':'Nasceu um filhote!',tags:[A.n,'🍼 Bebê'],cols:3,
    tiles:[{e:evo?'⭐':'🧬',l:'Tier',v:'T'+tr+(evo?' (subiu!)':' (igual aos pais)'),k:evo?'up':''},{e:r.sx==='m'?'♂':'♀',l:'Sexo',v:r.sx==='m'?'Macho':'Fêmea'},{e:A.prod,l:'Quando adulto',v:m+' '+anPl(m,A.pn)+' a cada '+fmtDur(A.time)}],
    extra:brdCard('O filhote '+(r.pend?(hasGalpao()?'foi para o <b>Galpão</b>: abra o Galpão, aba Itens, e toque em Colocar para escolher o lugar dele na fazenda.':'está esperando um lugar livre: toque em 🐣 na tela para colocá-lo na fazenda.'):'foi para a fazenda, perto do Centro,')+' Ele cresce em <b>'+fmtDur(g)+'</b>. Os pais já estão livres de novo.')});
  var B=[{t:'👍 Legal!',f:function(){document.getElementById('modal').hidden=true}}];
  if(d)B.push({t:'💞 Cruzar de novo',f:function(){var nd=SV.fd('centro',d.x,d.y);if(nd)pickPair(nd)}});
  showInfo(html,B);
}

/* ---------- filhotes e animais comprados esperando lugar no mapa ---------- */
function pendBtn(){
  var n=(S.pend||[]).length,b=document.getElementById('pendbtn');
  /* com Galpão, os animais esperando lugar ficam guardados nele (aba Itens) e o selo vai para o botão do Galpão */
  try{var gb=document.getElementById('galbtn');if(gb){var ge=gb.querySelector('em.gpe');if(!ge){ge=document.createElement('em');ge.className='gpe';gb.appendChild(ge)}var gg=hasGalpao()&&n>0;ge.hidden=!gg;ge.textContent=gg?n:''}}catch(e){}
  if(n&&hasGalpao()){if(b)b.hidden=true;return}
  if(!n){if(b)b.hidden=true;return}
  if(!b){b=document.createElement('button');b.id='pendbtn';b.type='button';b.title='Animais esperando lugar na fazenda';b.onclick=function(e){e.stopPropagation();pendDialog()};document.body.appendChild(b)}
  b.hidden=false;b.innerHTML='<span>🐣</span><em>'+n+'</em>';
}
function pendPlace(p){if(!p||!ANIMALS[p.id])return;document.getElementById('modal').hidden=true;setMode({type:'animal',id:p.id,pend:p.u});say('Toque num quadrado livre para colocar '+ANIMALS[p.id].n+'.')}
function pendDialog(){
  var L=S.pend||[];if(!L.length)return;
  var rows=L.map(function(p,i){var A=ANIMALS[p.id];if(!A)return '';return '<div class="ic2a"><span class="ai">'+pvimg(p.id,A.e,30)+'</span><b>'+A.n+' '+anSexBadge(p)+' '+anTierChip(p.tr)+(p.ad&&p.ad>Date.now()?' 🍼':'')+'</b><button data-pl="'+i+'">Colocar</button></div>'}).join('');
  showInfo(ic2({ic:'<span style="font-size:44px">🐣</span>',name:'Esperando lugar',tags:['Coloque cada animal num quadrado livre'],extra:rows}),[]);
  [].forEach.call(document.querySelectorAll('#mb [data-pl]'),function(el){el.onclick=function(){var p=L[+el.getAttribute('data-pl')];document.getElementById('modal').hidden=true;
    setMode({type:'animal',id:p.id,pend:p.u});say('Toque num quadrado livre para colocar '+ANIMALS[p.id].n+'.')}});
}
(function(){var pm=SV.placeMode;SV.placeMode=function(tx,ty){
  if(mode&&mode.type==='animal'&&mode.pend){
    if(SV.bz.pm)return;
    if(!canPlace(tx,ty)){say('Espaço ocupado ou fora do mapa.');return}
    var u=mode.pend,n=ANIMALS[mode.id].n;SV.bz.pm=1;
    SV.act('fm_pend_place',{p_u:u,p_x:tx,p_y:ty,p_r:curRot},function(){SV.bz.pm=0;setMode(null);say(n+' agora está na fazenda!')},function(){SV.bz.pm=0});
    return;
  }
  return pm(tx,ty);
}})();
setTimeout(function(){try{pendBtn()}catch(e){}},1500);

/* ---------- mercado de animais (Tier 2 a 5, adultos) ---------- */
function mkAnLoad(){
  if(MKA.busy||!SV.on)return;MKA.busy=1;
  SV.call('mk_an_list',{},true).then(function(j){MKA.busy=0;if(!j||!j.ok)return;MKA.list=j.list||[];MKA.mine=j.mine||[];MKA.ok=1;
    if(j.pend){S.pend=pendX(j.pend,SV.T);pendBtn()}
    var md=document.getElementById('modal');if(md&&!md.hidden&&document.getElementById('mkroot')&&((MK.tab==='m'&&MK.cat==='n')||MK.tab==='o'))mkRender(true)},function(){MKA.busy=0});
}
/* animais vivos aparecem na aba Mercado, no filtro 🐾 Animais; meus anúncios ficam em Minhas ordens */
function mkAnRow(o){var A=ANIMALS[o.a];if(!A)return '';
  return '<button type="button" class="mkit mks'+(MK.asel===o.id?' sel':'')+'" data-ank="'+o.id+'"><span class="mki2">'+pvimg(o.a,A.e,36)+'</span><span class="mkn2"><b>'+esc(A.n)+'</b><small>'+anSexBadge(o)+' '+anTierChip(o.tr)+' '+brdMult(o.tr)+'x'+(o.mine?' · seu':'')+'</small><span class="mkpx">🪙 '+NF(o.p)+'</span></span></button>'}
function mkAtr(){return Array.isArray(MK.atr)?MK.atr:[]}
function mkAnTierFil(){
  var h='<div class="mktrf"><h4>TIER</h4><div class="mktr">';
  var on=mkAtr();[2,3,4,5].forEach(function(t){h+='<button type="button" class="mkcat'+(on.indexOf(t)>=0?' on':'')+'" data-atr="'+t+'" aria-pressed="'+(on.indexOf(t)>=0)+'" title="Tier '+t+' · produz '+brdMult(t)+'x · marque um ou vários; nenhum marcado mostra todos">'+(on.indexOf(t)>=0?'✓':'')+'T'+t+'</button>'});
  return h+'</div></div>';
}
function mkAnGrid(){
  if(!SV.on)return '';
  if(!MKA.ok){mkAnLoad();return '<div class="mks2" style="margin:0 0 6px">⏳ Carregando animais à venda…</div>'}
  var L=MKA.list.filter(function(o){var A=ANIMALS[o.a],q=(MK.q||'').trim().toLowerCase();return A&&(!mkAtr().length||mkAtr().indexOf(o.tr)>=0)&&(!q||A.n.toLowerCase().indexOf(q)>=0)&&(!MK.afford||o.mine||o.p<=S.coins)});
  return '<div class="mks2" style="margin:0 0 6px;display:flex;justify-content:space-between"><span>🐾 Animais vivos: '+L.length+'</span><span style="font-weight:700;opacity:.85">'+(mkAtr().length?'Tier '+mkAtr().slice().sort().join(', '):'Tier 2 a 5')+' · adultos</span></div>'
    +(L.length?'<div class="mkitl">'+L.map(mkAnRow).join('')+'</div>':'<div class="mkemp" style="margin-bottom:8px">Nenhum animal vivo à venda agora.</div>')
    +'<div class="mks2" style="margin:10px 0 6px"><span>🥚 Produtos de animais</span></div>';
}
function mkAnDetail(){
  var o=MKA.list.filter(function(q){return q.id===MK.asel})[0];if(!o)return '<div class="mkd" style="text-align:center;padding:18px 10px"><b>Esse anúncio não está mais disponível.</b></div>';
  var A=ANIMALS[o.a],left=Math.max(0,o.exp-Date.now());
  return '<div class="mkd"><div style="text-align:center">'+pvimg(o.a,A.e,64)+'</div><div style="text-align:center;font-size:16px"><b>'+esc(A.n)+'</b> '+anSexBadge(o)+' '+anTierChip(o.tr)+'</div>'
    +'<div class="mks2" style="margin-top:6px;line-height:1.6">'+A.prod+' Produz <b>'+brdMult(o.tr)+' '+esc(anPl(brdMult(o.tr),A.pn))+'</b> a cada '+fmtDur(A.time)+'<br>'+((o.tr||1)>=5?'🔒 Tier 5: não cruza':'💞 Pode cruzar no Centro')+'<br>⏳ Anúncio vence em '+fmtDur(Math.ceil(left/1000))+'</div>'
    +(o.mine?'<div class="mkemp">Esse anúncio é seu. Cancele em <b>📋 Minhas ordens</b>.</div>':'<button type="button" class="act" data-anb="'+o.id+'" style="width:100%;margin-top:8px">Comprar · 🪙 '+NF(o.p)+'</button>')
    +'<small style="display:block;margin-top:6px;opacity:.8">Depois de comprar, toque em 🐣 para colocar o animal na sua fazenda.</small></div>';
}
function mkAnMine(){
  if(!SV.on)return '';
  if(!MKA.ok){mkAnLoad();return ''}
  var Mn=MKA.mine.filter(function(o){return MK.osub==='h'?o.st!=='open':o.st==='open'});
  if(!Mn.length)return '';
  return '<div class="mks2" style="margin:10px 0 6px"><b>🐾 Animais anunciados</b></div>'+Mn.map(function(o){var A=ANIMALS[o.a];if(!A)return '';
    var st={open:'À venda',sold:'✅ Vendido',cancel:'✖ Cancelado',exp:'⌛ Venceu (voltou para você)'}[o.st]||o.st;
    return '<div class="mko"><div>'+pvimg(o.a,A.e,34)+'</div><div><span class="mtg s">VENDA</span><b>'+esc(A.n)+'</b> '+anSexBadge(o)+' '+anTierChip(o.tr)+' · 🪙 '+NF(o.p)+'<small style="display:block">'+st+'</small></div>'
      +(o.st==='open'?'<button type="button" class="act dng" data-anc="'+o.id+'">Cancelar anúncio<small>o animal volta</small></button>':'')+'</div>'}).join('');
}
function mkAnBind(){
  var R=document.getElementById('mkroot');if(!R)return;
  if(!R.__an){R.__an=1;R.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-k]');if(t)MK.asel=null},true)}
  [].forEach.call(R.querySelectorAll('[data-atr]'),function(b){b.onclick=function(){var t=+b.getAttribute('data-atr'),a=mkAtr().slice(),i=a.indexOf(t);if(i>=0)a.splice(i,1);else a.push(t);MK.atr=a;MK.asel=null;mkRender(true)}});
  [].forEach.call(R.querySelectorAll('[data-ank]'),function(b){b.onclick=function(){MK.asel=+b.getAttribute('data-ank');MK.sel=null;mkRender(true)}});
  [].forEach.call(R.querySelectorAll('[data-anb]'),function(b){b.onclick=function(){var o=MKA.list.filter(function(q){return q.id===+b.getAttribute('data-anb')})[0];if(!o)return;
    if(S.coins<o.p){say('Faltam '+NF(o.p-S.coins)+' Koins.');return}
    SV.act('mk_an_buy',{p_id:o.id},function(){say('🐾 '+ANIMALS[o.a].n+' comprado! Toque em 🐣 para colocá-lo na fazenda.');MK.asel=null;MKA.ok=0;mkAnLoad();pendBtn()},function(){MKA.ok=0;mkAnLoad()})}});
  [].forEach.call(R.querySelectorAll('[data-anc]'),function(b){b.onclick=function(){
    SV.act('mk_an_cancel',{p_id:+b.getAttribute('data-anc')},function(){say('Anúncio cancelado. O animal voltou: toque em 🐣 para colocá-lo na fazenda.');MKA.ok=0;mkAnLoad()})}});
}
function mkAnSell(an){
  var A=ANIMALS[an.id],tr=an.tr||1,c=brdCfg(),lo=Math.ceil(A.cost*c.mklo[tr-1]),hi=Math.floor(A.cost*c.mkhi[tr-1]),sug=Math.min(hi,Math.round(lo*1.3));
  if(level().l<5){say('O mercado abre no nível 5.');return}
  var html=ic2({ic:pvimg(an.id,A.e,56),name:'Anunciar '+A.n+' '+anSexBadge(an),tags:[anTierTag(tr),'Fica 48h à venda'],cols:3,
    tiles:[{e:'⬇️',l:'Mínimo',v:NF(lo)},{e:'⬆️',l:'Máximo',v:NF(hi)},{e:'🧾',l:'Taxa',v:'5%'}],
    extra:'<div class="brdc"><label class="nl" for="anpr">Preço (Koins)</label><input class="nm" id="anpr" type="number" min="'+lo+'" max="'+hi+'" step="1" value="'+sug+'"><div class="mut sm" id="annet"></div><div class="mut sm">Enquanto estiver anunciado, o animal sai da fazenda e não produz. Se cancelar ou vencer, ele volta para você.</div></div>'});
  showInfo(html,[{t:'🏪 Anunciar',f:function(){var v=Math.round(+document.getElementById('anpr').value||0);if(v<lo||v>hi){say('O preço precisa ficar entre '+NF(lo)+' e '+NF(hi)+'.');return}
    SV.act('mk_an_create',{p_u:an.u,p_price:v},function(){say('🏪 '+A.n+' anunciado por '+NF(v)+' Koins.');MKA.ok=0})}}]);
  var inp=document.getElementById('anpr'),nt=document.getElementById('annet');function up(){var v=Math.round(+inp.value||0);nt.textContent=v>=lo&&v<=hi?'Você recebe '+NF(Math.floor(v*.95))+' Koins se vender.':'Escolha entre '+NF(lo)+' e '+NF(hi)+'.'}
  inp.oninput=up;up();inp.onkeydown=function(e){e.stopPropagation()};
}
function mkAnOpenN(){return (MKA.mine||[]).filter(function(o){return o.st==='open'}).length}
/* Centro de Cruzamento é sólido: o personagem não atravessa a construção */
SOLID.centro=1;BLEAK.centro=[[0,0,0,0]];COLR=null;
// Centro com casal cruzando não pode ser vendido nem guardado
(function(){function busy(d){return d&&d.id==='centro'&&brdAt(d).length>0}
var sd=SV.sellDeco,st=SV.store;
SV.sellDeco=function(d){if(busy(d)){say('Termine os cruzamentos antes de vender o Centro de Cruzamento.');return}return sd.apply(this,arguments)};
SV.store=function(d){if(busy(d)){say('Termine os cruzamentos antes de guardar o Centro de Cruzamento.');return}return st.apply(this,arguments)};})();

// miniatura do Centro na loja (definida no fim para não trocar o emoji 💞 dos textos)
BPRV.centro=[124,112,"@@IMG:centro.webp@@"];

/* colisão acompanha o formato novo (galinheiro, chiqueiro, celeiro): quanto o modelo passa da área ocupada em cada lado */
(function(){try{['galinheiro','chiqueiro','celeiro'].forEach(function(id){if(!BMD[id]||!DECO[id])return;var o=DECO[id],sc=SCL(id);
  BLEAK[id]=BMD[id].map(function(D){var b=D.b,a=[1e9,-1e9,1e9,-1e9];for(var i=0;i<b.length;i+=10){if(b[i]>=b[i+1])continue;a[0]=Math.min(a[0],b[i]);a[1]=Math.max(a[1],b[i+1]);a[2]=Math.min(a[2],b[i+4]);a[3]=Math.max(a[3],b[i+5])}
    function r(v){return Math.round(Math.max(0,v)*100)/100}return [r(-a[0]/1000*sc-o.w/2),r(a[1]/1000*sc-o.w/2),r(-a[2]/1000*sc-o.h/2),r(a[3]/1000*sc-o.h/2)]});
});COLR=null}catch(e){console.error('colisão',e)}})();

/* corações subindo do Centro de Cruzamento enquanto há casal cruzando */
(function(){try{if(!BMD.centro)return;BMD.centro.forEach(function(D,l){var b=D.b,my=0;for(var i=0;i<b.length;i+=10){if(b[i]<b[i+1])my=Math.max(my,b[i+3])}
  var k='centro'+(l+1);BFXD[k]=BFXD[k]||{};BFXD[k].ht=[[-.3,my/1000*.9,.15],[.3,my/1000*.9,-.1]]})}catch(e){console.error('corações',e)}})();
