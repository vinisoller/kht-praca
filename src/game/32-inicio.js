function animGeo(id,pi){
  var key=id+pi;if(AGEO[key])return AGEO[key];
  var D=ANV[id],pt=D.parts[pi],q=pt.q,pal=D.p.map(function(c){return[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]}),P=[],N=[],C=[],I=[],nv=0,S=.02;
  var body=pt.n==='body',off=body?[D.c[0],0,D.c[1]]:pt.pv,sh=body?1:.985;
  for(var i=0;i<q.length;i+=7){
    var d=q[i],ax=d>>1,sg=(d&1)?-1:1,pl=q[i+1],u0=q[i+2],v0=q[i+3],w=q[i+4],h=q[i+5],cl=pal[q[i+6]],ua=(ax+1)%3,va=(ax+2)%3;
    var us=[u0,u0+w,u0+w,u0],vs=[v0,v0,v0+h,v0+h],ord=sg>0?[0,1,2,3]:[3,2,1,0];
    for(var k=0;k<4;k++){var j=ord[k],p=[0,0,0];p[ax]=pl;p[ua]=us[j];p[va]=vs[j];
      P.push((p[0]-off[0])*S*sh,(p[1]-off[1])*S*sh,(p[2]-off[2])*S*sh);var n=[0,0,0];n[ax]=sg;N.push(n[0],n[1],n[2]);C.push(cl[0],cl[1],cl[2])}
    I.push(nv,nv+1,nv+2,nv,nv+2,nv+3);nv+=4;
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);
  AGEO[key]=g;return g;
}

/* Raças: cada uma é o modelo da espécie com outra pelagem/plumagem e tamanho; produto próprio */
(function(){
  function hx(n){return[n>>16&255,n>>8&255,n&255]}
  function ix(c){return(Math.round(Math.max(0,Math.min(255,c[0])))<<16)|(Math.round(Math.max(0,Math.min(255,c[1])))<<8)|Math.round(Math.max(0,Math.min(255,c[2])))}
  function lum(c){return(.299*c[0]+.587*c[1]+.114*c[2])/255}
  function tint(c,t,ref){var f=lum(c)/(ref||.93);return[t[0]*f,t[1]*f,t[2]*f]}
  var dark=function(c){return lum(c)<.3},wh=function(c){return lum(c)>.55&&Math.abs(c[0]-c[2])<14},W=function(c){return lum(c)>.55&&c[2]>180};
  function mk(base,id,fn){
    var B=ANV[base],n=B.p.length,np=[];
    B.parts.forEach(function(pt){B.p.forEach(function(c,k){np.push(ix(fn(pt.n,hx(c),k)))})});
    var parts=B.parts.map(function(pt,pi){var q=pt.q.slice();for(var j=6;j<q.length;j+=7)q[j]+=pi*n;return{n:pt.n,pv:pt.pv,q:q}});
    ANV[id]={c:B.c,p:np,parts:parts};
  }
  var FN={
   g_caipira:function(pn,c){if(wh(c))return tint(c,pn==='tail'?[70,40,28]:[176,78,34]);return c},
   g_garnise:function(pn,c){if(wh(c))return tint(c,[222,170,70]);return c},
   g_pedres:function(pn,c,k){if(wh(c))return k%2?[58,58,64]:tint(c,[226,226,226],.9);return c},
   g_orpington:function(pn,c){if(wh(c))return tint(c,[232,176,58]);return c},
   g_sedosa:function(pn,c){if(pn==='head'&&c[0]>200&&c[1]<80)return[60,40,110];return c},
   v_jersey:function(pn,c){if(W(c))return tint(c,[200,142,86],.95);if(dark(c))return[96,60,38];return c},
   v_angus:function(pn,c){if(W(c))return tint(c,[44,44,50],.95);return c},
   v_hereford:function(pn,c){if(pn==='head'||pn.indexOf('leg')===0){if(dark(c)&&pn==='head')return[150,70,32];return c}if(W(c))return tint(c,[160,76,34],.95);if(dark(c))return[130,60,28];return c},
   v_nelore:function(pn,c){if(W(c))return tint(c,[222,220,212],.95);if(dark(c))return[110,108,104];return c},
   v_bufala:function(pn,c){if(W(c))return tint(c,[84,84,92],.95);if(dark(c))return[34,34,38];return c},
   o_suffolk:function(pn,c){if(pn==='head'||pn.indexOf('leg')===0){if(lum(c)>.5&&!(c[0]>240&&c[1]>240))return[30,30,32];return c}return c},
   o_negra:function(pn,c){if(lum(c)>.5)return tint(c,[52,46,44],.93);return[22,20,20]},
   o_marrom:function(pn,c){if(lum(c)>.5)return tint(c,[150,112,76],.93);return[60,40,28]},
   o_cinza:function(pn,c){if(lum(c)>.5)return tint(c,[160,160,160],.93);return[52,52,54]},
   o_santaines:function(pn,c){if(lum(c)>.5)return tint(c,[188,124,66],.93);return[70,44,28]},
   p_duroc:function(pn,c){if(lum(c)>.45)return tint(c,[176,84,44],.75);return c},
   p_pietrain:function(pn,c,k){if(lum(c)>.45)return k%3===0?[44,44,50]:tint(c,[244,200,206],.75);return c},
   p_preto:function(pn,c){if(lum(c)>.45)return tint(c,[56,52,56],.75);return[26,24,26]},
   p_javali:function(pn,c){if(lum(c)>.45)return tint(c,[104,80,60],.75);return[40,30,24]},
   p_mini:function(pn,c){if(lum(c)>.45)return tint(c,[60,56,62],.75);return[26,24,26]}
  };
  var SPE={galinha:'🐔',vaca:'🐄',ovelha:'🐑',porco:'🐖'},HOME={galinha:'galinheiro',vaca:'celeiro',ovelha:'celeiro',porco:'chiqueiro'};
  /* id, espécie, nome, ícone do produto, nome do produto, custo, intervalo(s), venda, xp, nível, escala */
  [
   ['g_caipira','galinha','Galinha Caipira','🪺','Ovo caipira',450,9000,96,16,7,.6],
   ['g_garnise','galinha','Galinha Garnisé','🪹','Ovo de garnisé',900,5400,216,12,12,.42],
   ['g_pedres','galinha','Galinha Pedrês','🟤','Ovo pedrês',2200,10800,450,25,20,.6],
   ['g_orpington','galinha','Galinha Orpington','🟡','Ovo dourado',5000,14400,720,40,29,.72],
   ['g_sedosa','galinha','Galinha Sedosa','🪶','Pluma de seda',12000,21600,1440,80,39,.5],
   ['v_jersey','vaca','Vaca Jersey','🫙','Creme de leite',1800,21600,1320,55,13,1],
   ['v_angus','vaca','Vaca Angus','🥩','Carne de vaca',4500,28800,2040,85,22,1],
   ['v_hereford','vaca','Vaca Hereford','🦴','Costela Hereford',9000,36000,2970,125,31,1],
   ['v_nelore','vaca','Vaca Nelore','🔪','Picanha Nelore',18000,43200,4290,190,40,1.08],
   ['v_bufala','vaca','Búfala','🍼','Leite de búfala',40000,57600,7020,300,50,1.12],
   ['o_suffolk','ovelha','Ovelha Suffolk','🧵','Fio Suffolk',3500,72000,4800,190,17,1],
   ['o_negra','ovelha','Ovelha Negra','🖤','Lã negra',7000,72000,7200,280,24,1],
   ['o_marrom','ovelha','Ovelha Jacob','🧦','Lã Jacob',14000,64800,10800,400,33,1],
   ['o_cinza','ovelha','Ovelha Karakul','🧥','Pele Karakul',28000,64800,16500,600,42,1],
   ['o_santaines','ovelha','Ovelha Santa Inês','🍢','Cordeiro',55000,57600,24000,850,51,.9],
   ['p_duroc','porco','Porco Duroc','🌭','Linguiça Duroc',900,10800,765,34,11,1],
   ['p_pietrain','porco','Porco Pietrain','🍖','Presunto Pietrain',2000,14400,1170,52,19,1],
   ['p_preto','porco','Porco Preto','🍿','Torresmo',4500,18000,1710,76,28,1],
   ['p_javali','porco','Javali','🍗','Lombo de javali',10000,21600,2475,110,37,1],
   ['p_mini','porco','Mini-porco','🍄','Trufa',22000,14400,3600,160,47,.6]
  ].forEach(function(r){
    mk(r[1],r[0],FN[r[0]]);
    ANIMALS[r[0]]={e:SPE[r[1]],n:r[2],prod:r[3],pn:r[4],home:HOME[r[1]],cost:r[5],time:r[6],sell:r[7],xp:r[8],lvl:r[9],sp:r[1],sc:r[10],br:1};
  });
  var SO=['galinha','vaca','ovelha','porco'],NA={};
  SO.forEach(function(sp){Object.keys(ANIMALS).filter(function(k){return ANIMALS[k].sp===sp}).sort(function(a,b){return ANIMALS[a].lvl-ANIMALS[b].lvl}).forEach(function(k){NA[k]=ANIMALS[k]})});
  ANIMALS=NA;
  var SPA={galinha:1,porco:.9,vaca:.65,ovelha:.8};
  Object.keys(ANIMALS).forEach(function(k){ASC[k]=SPA[ANIMALS[k].sp]*ANIMALS[k].sc});
})();
/* ícone de raça na loja/guia: desenhado na hora a partir do modelo */
var ANIC={},ANQ=[],ANT=0,ANBL='@@IMG:img-23.gif@@';
var ANROT=-Math.PI/2;
function animIconParts(id){
  var D=ANV[id],out=[],ca=Math.cos(ANROT),sa=Math.sin(ANROT);if(!D)return null;
  D.parts.forEach(function(pt,pi){
    var g=animGeo(id,pi),P0=g.attributes.position.array,N0=g.attributes.normal.array,C0=g.attributes.color.array,n=P0.length,body=pt.n==='body';
    var ox=body?0:(pt.pv[0]-D.c[0])*.02,oy=body?0:pt.pv[1]*.02,oz=body?0:(pt.pv[2]-D.c[1])*.02;
    var P=new Float32Array(n),N=new Int8Array(n),C=new Uint8Array(n),i;
    for(i=0;i<n;i+=3){var x=P0[i]+ox,y=P0[i+1]+oy,z=P0[i+2]+oz;P[i]=x*ca+z*sa;P[i+1]=y;P[i+2]=-x*sa+z*ca;
      var nx=N0[i],nz=N0[i+2];N[i]=Math.round((nx*ca+nz*sa)*127);N[i+1]=Math.round(N0[i+1]*127);N[i+2]=Math.round((-nx*sa+nz*ca)*127);
      C[i]=Math.round(C0[i]*255);C[i+1]=Math.round(C0[i+1]*255);C[i+2]=Math.round(C0[i+2]*255)}
    out.push({P:P,N:N,C:C,I:new Uint32Array(g.index.array)});
  });
  return out;
}
function animalImg(id,h){
  var u=ANIC[id],st='height:'+h+'px;width:'+h+'px';
  if(u===undefined){if(ANQ.indexOf(id)<0)ANQ.push(id);if(!ANT)ANT=setTimeout(anStepI,30);return '<img class="pvi" data-ani="'+id+'" src="'+ANBL+'" alt="" style="'+st+'">'}
  return u?'<img class="pvi" src="'+u+'" alt="" style="'+st+'">':'<span style="font-size:'+Math.round(h*.7)+'px">'+ANIMALS[id].e+'</span>';
}
function anStepI(){
  ANT=0;var c=ANQ.shift();
  if(c){var u=null;try{var P=animIconParts(c);u=P?vxIconRender('an_'+c,P):null}catch(e){u=null}ANIC[c]=u;
    if(u)Array.prototype.forEach.call(document.querySelectorAll('img[data-ani="'+c+'"]'),function(im){im.src=u;im.removeAttribute('data-ani')})}
  if(ANQ.length)ANT=setTimeout(anStepI,30);
}
function animalMesh(id){
  var g=new THREE.Group();
  if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
  var D=ANV[id];if(!D)return g;
  var PP={legs:[],id:id},S=.02;
  D.parts.forEach(function(pt,pi){
    var m=new THREE.Mesh(animGeo(id,pi),VMAT);m.castShadow=true;m.receiveShadow=true;
    if(pt.n==='body'){g.add(m);return}
    var pg=new THREE.Group();pg.position.set((pt.pv[0]-D.c[0])*S,pt.pv[1]*S,(pt.pv[2]-D.c[1])*S);pg.add(m);g.add(pg);
    if(pt.n==='head')PP.head=pg;else if(pt.n==='tail')PP.tail=pg;
    else if(pt.n==='wing+')PP.wp=pg;else if(pt.n==='wing-')PP.wm=pg;
    else if(pt.n.indexOf('leg')===0){pg.userData.sg=(pt.n==='legF+'||pt.n==='legB-'||pt.n==='legA+')?1:-1;PP.legs.push(pg)}
  });
  g.userData.P=PP;return g;
}
/* animação das partes: st = walk | eat | hop | idle | sleep */
function animPose(m,st,t,ph){
  var P=m.userData&&m.userData.P;if(!P)return;
  var ch=(ANIMALS[P.id]||{}).sp==='galinha',hd=0,tl=0,lg=0,all=false,wa=0,f,k=Math.min(1,(FDT||.016)*14);
  if(st==='walk'){f=2*Math.PI*(t+ph)/1.1;lg=(ch?.7:.45)*Math.sin(f);hd=.07*Math.sin(2*f)+(ch?.12*Math.sin(f):0);tl=.25*Math.sin(f)}
  else if(st==='eat'){hd=ch?-1+.45*Math.sin(2*Math.PI*(t+ph)/.45):-.85+.14*Math.sin(2*Math.PI*(t+ph)/.9);tl=.15*Math.sin(2*Math.PI*t/1.2)}
  else if(st==='hop'){f=2*Math.PI*(t+ph)/.9;lg=-.3*Math.abs(Math.sin(f));all=true;tl=.5*Math.sin(3*f);hd=.1*Math.sin(f);if(ch)wa=.55+.55*Math.sin(3*f)}
  else if(st==='sleep'){hd=-.55}
  else{hd=.05*Math.sin(2*Math.PI*(t+ph)/2.4);tl=.18*Math.sin(2*Math.PI*(t+ph)/1.6)}
  function sm(g,ax,v){if(g)g.rotation[ax]+=(v-g.rotation[ax])*k}
  sm(P.head,'z',hd);sm(P.tail,'z',tl);
  P.legs.forEach(function(g){sm(g,'z',all?lg:g.userData.sg*lg)});
  sm(P.wp,'x',-wa);sm(P.wm,'x',wa);
}
function rebuildAnimals(){
  AG.forEach(function(o){scene.remove(o.g)});AG=[];
  S.animals.forEach(function(a){
    var g=new THREE.Group(),m=animalMesh(a.id);m.rotation.y=a.r!=null?-a.r*Math.PI/2:((a.x*3+a.y*5)%4)*Math.PI/2;m.scale.setScalar(SCLA*(ANIMALS[a.id].sc||1));g.add(m);
    g.position.set(a.x+.5,0,a.y+.5);scene.add(g);var oo={g:g,m:m,a:a};AG.push(oo);anDress(oo);
  });
  if(typeof brdLayout==='function')brdLayout();
}
var ZZT=null;
function zzTex(){
  if(ZZT)return ZZT;var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d');
  x.font='900 34px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=7;x.strokeStyle='#27406b';x.fillStyle='#e8f1ff';
  x.strokeText('z',22,40);x.fillText('z',22,40);x.font='900 24px sans-serif';x.strokeText('Z',44,22);x.fillText('Z',44,22);
  ZZT=new THREE.CanvasTexture(c);return ZZT;
}
function isNight(){if(!cfg('dn'))return false;var h=gameHour();return h>=20.5||h<5.5}
function zzOf(o){
  if(!o.zz){var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:zzTex(),transparent:true,depthTest:false}));sp.scale.set(.5,.5,1);sp.renderOrder=24;sp.visible=false;o.m.add(sp);o.zz=sp}
  return o.zz;
}
function sleepAnim(o,sleeping,base,ts,ph){
  var k=o.sy===undefined?1:o.sy;k+=((sleeping?.72:1)-k)*Math.min(1,FDT*5);o.sy=k;
  o.m.scale.y=base*k;
  var z=zzOf(o);z.visible=sleeping;
  if(sleeping){var f=((ts/1200+ph)%1);z.position.set(.1,.75+f*.45,0);z.material.opacity=1-f*.8;z.scale.set(.4+f*.15,.4+f*.15,1)}
}
function syncAnimals(ts){
  var now=Date.now(),night=isNight();
  BA.forEach(function(o){
    var ready=(now-o.a.t)/1000>=ANIMALS[o.a.id].time,sl=night&&!ready;
    o.m.position.y=ready?Math.abs(Math.sin(ts/220+o.ph))*.1:(sl?0:Math.abs(Math.sin(ts/600+o.ph))*.012);
    animPose(o.m,sl?'sleep':(ready?'hop':'idle'),ts/1000,o.ph);
    sleepAnim(o,sl,ASC[o.a.id]||1,ts,o.ph*.37);
  });
  var wd=Math.min(.05,FDT);
  AG.forEach(function(o,i){
    var ready=(now-o.a.t)/1000>=ANIMALS[o.a.id].time,sl=night&&!ready;
    if(o.ox===undefined){o.ox=0;o.oz=0;o.tx=0;o.tz=0;o.wait=Math.random()*3;o.eat=0;o.hop=0}
    var cx=o.a.x+.5+o.ox,cz=o.a.y+.5+o.oz,pd=Math.hypot(S.px-cx,S.py-cz),near=!sl&&pd<2.2;
    var yb=ready?Math.abs(Math.sin(ts/220))*.12:(sl?0:Math.abs(Math.sin(ts/600+i))*.015);
    if(sl){o.tx=o.ox;o.tz=o.oz;o.eat=0}
    var dx=o.tx-o.ox,dz=o.tz-o.oz,d=Math.hypot(dx,dz),mv=false;
    if(near){
      o.tx=o.ox;o.tz=o.oz;o.eat=0;
      o.m.rotation.y=-Math.atan2(S.py-cz,S.px-cx);
      o.hop-=wd;if(o.hop<=0){o.hop=3+Math.random()*2;o.hopT=ts}
      if(o.hopT&&ts-o.hopT<320)yb+=Math.sin((ts-o.hopT)/320*Math.PI)*.22;
    }else if(d>.02){mv=true;var st=Math.min(d,.42*wd);o.ox+=dx/d*st;o.oz+=dz/d*st;o.m.rotation.y=-Math.atan2(dz,dx)}
    else if(!sl){
      if(o.eat>0){o.eat-=wd}
      else{o.wait-=wd;if(o.wait<=0){
        if(Math.random()<.4){o.eat=1.8+Math.random()*1.4;o.wait=1+Math.random()*3}
        else{o.tx=(Math.random()-.5)*.6;o.tz=(Math.random()-.5)*.6;o.wait=2+Math.random()*5}
      }}
    }
    o.m.rotation.z=0;
    animPose(o.m,sl?'sleep':(mv?'walk':(o.eat>0?'eat':((ready||(near&&o.hopT&&ts-o.hopT<700))?'hop':'idle'))),ts/1000,i*.37);
    o.m.position.y=yb;
    sleepAnim(o,sl,SCLA*(ANIMALS[o.a.id].sc||1),ts,i*.31);
    o.m.position.x=o.ox;o.m.position.z=o.oz;
  });
  if(HRG&&HRG.until&&now>HRG.until&&!HRG.hold){HRG.g.visible=false;HRG.until=0}
  WATERA.forEach(function(w){
    if(!cfg('wat')){w.rings.forEach(function(rg){rg.material.opacity=0});w.sparks.forEach(function(sp){sp.m.material.opacity=0});return}
    w.rings.forEach(function(rg,i){var ph=((ts/3200)+i/3)%1;rg.scale.set(.35+ph*.7,1,.35+ph*.7);rg.material.opacity=.45*(1-ph)*Math.min(1,ph*6)});
    w.sparks.forEach(function(sp){var v=Math.sin(ts/380+sp.ph);sp.m.material.opacity=v>.55?(v-.55)/.45*.95:0;var k=.8+(v>.55?(v-.55):0)*1.6;sp.m.scale.set(k,1,k)});
  });
  dnTick(ts);
}
var HRG=null;
function hiveRadius(d,sec,hold){
  if(!HRG){
    var g=new THREE.Group();
    var f=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshBasicMaterial({color:0xffd54a,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}));
    var r=new THREE.Mesh(new THREE.RingGeometry(.96,1,64),new THREE.MeshBasicMaterial({color:0xffb000,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));
    f.rotation.x=r.rotation.x=-Math.PI/2;f.renderOrder=-2;r.renderOrder=-2;f.position.y=.08;r.position.y=.09;g.add(f);g.add(r);g.scale.set(3.2,1,3.2);g.visible=false;scene.add(g);HRG={g:g,until:0,hold:false};
  }
  if(!d){HRG.g.visible=false;HRG.until=0;HRG.hold=false;return}
  HRG.g.position.set(d.x+.5,0,d.y+.5);HRG.g.visible=true;HRG.hold=!!hold;HRG.until=hold?0:Date.now()+(sec||5)*1000;
}
function sellAnimal(an){if(SV.on)return SV.sellAnimal(an);
  var a=ANIMALS[an.id],rf=Math.floor(a.cost/2);
  S.animals.splice(S.animals.indexOf(an),1);S.coins+=rf;S.st.spent=Math.max(0,S.st.spent-rf);
  rebuildAnimals();save();hud();say(a.n+' vendida: +'+rf+' Koins.');
}
function interactAnimal(an){
  var a=ANIMALS[an.id];
  if(!an.bs&&!anBaby(an)&&(Date.now()-an.t)/1000>=a.time){
    if(SV.on)return SV.animal(an,a);
    var before=level().l;
    var hg=hasGalpao();S.xp+=a.xp;S.st.prod=(S.st.prod||0)+1;qAdd('animal',1);colAdd('a:'+an.id);an.t=Date.now();sfx('a:'+an.id);
    if(hg)invAdd('a:'+an.id,1);else{S.coins+=a.sell;S.st.earned+=a.sell;qAdd('earn',a.sell)}
    say(a.prod+' '+a.pn+(hg?' guardado no galpão: +':' coletado: +'+a.sell+' Koins, +')+a.xp+' XP.');
    if(level().l>before)lvlUpShow();
    save();hud();return;
  }
  animalInfo(an);
}
function ic2(o){
  var t=(o.tiles||[]).map(function(x){return '<div class="ic2c'+(x.k?' '+x.k:'')+'"><span class="e">'+x.e+'</span><small>'+x.l+'</small><b>'+x.v+'</b>'+(x.s?'<em>'+x.s+'</em>':'')+'</div>'}).join('');
  return '<div class="ic2"><div class="ic2h"><div class="ic2i">'+o.ic+'</div><div class="ic2n"><h3>'+o.name+'</h3><div class="ic2tg">'+(o.tags||[]).map(function(x,i){return '<span'+(i?' class="lt"':'')+'>'+x+'</span>'}).join('')+'</div></div></div>'
   +(o.bar?'<div class="ic2b" id="ic2b"><i></i><span id="ic2bt"></span></div>':'')
   +(t?'<div class="ic2g c'+(o.cols||3)+'">'+t+'</div>':'')+(o.extra||'')+'</div>';
}
function ic2Bar(frac,txt,rdy){var b=document.getElementById('ic2b');if(!b)return;b.className='ic2b'+(rdy?' rdy':'');b.firstChild.style.width=Math.round(Math.max(0,Math.min(1,frac))*100)+'%';document.getElementById('ic2bt').textContent=txt}
function showInfo(html,btns){
  showModal('',html,btns);var m=document.getElementById('modal');m.classList.add('m2');
  var sc=document.querySelectorAll('#mbtns .sec');if(sc.length===3)[].forEach.call(sc,function(e){e.style.gridColumn='span 2'});else if(sc.length%2)sc[sc.length-1].style.gridColumn='1/-1';
}
function ic2Tick(fn){var my=MID;clearInterval(infoT);fn();infoT=setInterval(function(){var m=document.getElementById('modal');if(m.hidden||my!==MID){clearInterval(infoT);return}fn()},500)}
function animalInfo(an){
  var a=ANIMALS[an.id],tr=an.tr||1,bb=anBaby(an),br=!!an.bs,m=brdMult(tr),c=brdCfg();
  var tags=[anTierTag(tr),bb?'🍼 Bebê crescendo':(br?'💞 No Centro de Cruzamento':'🌾 Solto no mapa')];if(tr===5)tags.push('🔒 Não cruza');
  var html=ic2({ic:pvimg(an.id,a.e,56),name:a.n+' '+anSexBadge(an),tags:tags,bar:1,cols:2,tiles:[
    {e:a.prod,l:bb?'Produz (adulto)':'Produz',v:m+' '+anPl(m,a.pn)+(m>1?' ('+m+'x)':'')},{e:an.sx==='m'?'♂':'♀',l:'Sexo',v:an.sx==='m'?'Macho':'Fêmea'},
    {e:'💞',l:'Cruzamento',v:tr>=5?'Nunca':(bb?'Quando adulto':(br?'Cruzando agora':'Pode cruzar'))},{e:'⌛',l:'A cada',v:fmtDur(a.time)}],
    extra:bb?'<div class="anote">Enquanto é bebê, não produz, não cruza e não pode ser vendido.</div>':''});
  var B=[];
  if(!bb&&!br){B.push({t:'🏠 Mover para o '+DECO[a.home].n,f:function(){moveIntoBld(an)}})}
  B.push({t:'↻ Girar',f:function(){rotAnimal(an);animalInfo(an)}});B.push({t:'✋ Mover',f:function(){startMove(an)}});
  if(!bb&&!br&&tr>=2&&SV.on)B.push({t:'🏪 Anunciar no mercado',f:function(){mkAnSell(an)}});
  if(!bb&&!br)B.push({t:'💰 Vender animal (+'+NF(Math.round(Math.floor(a.cost/2)*anSellF(an)))+' Koins)',f:function(){sellAnimal(an)}});
  showInfo(html,B);
  ic2Tick(function(){
    var now=Date.now();
    if(bb){var tot=(c.grow[tr-1]||900)*1000,lf=Math.max(0,an.ad-now);if(lf<=0){ic2Bar(1,'✅ Já é adulto!',true);return}ic2Bar(1-lf/tot,'🍼 Vira adulto em '+fmtDur(Math.ceil(lf/1000)),false);return}
    if(br){var b0=brdOf(an.u);if(b0){var tl=Math.max(0,b0.t1-now);ic2Bar(1-tl/Math.max(1,b0.t1-b0.t0),tl>0?'💞 Filhote em '+fmtDur(Math.ceil(tl/1000)):'🐣 Filhote pronto no Centro!',tl<=0)}return}
    var left=Math.max(0,Math.ceil(a.time-(now-an.t)/1000));ic2Bar((now-an.t)/1000/a.time,left>0?'⏳ '+(m>1?m+' '+anPl(m,a.pn):a.pn)+' em '+fmtDur(left):'✅ '+a.pn+' pronto!',left<=0)});
}

var qmT=0;
function plotQuick(p){
  var c=crop(p.c),q=document.getElementById('qm');q.innerHTML='';
  var info=document.createElement('div');info.className='qinfo';q.appendChild(info);
  function upd(){
    var left=Math.max(0,Math.ceil((p.d||c.time)-(Date.now()-p.t)/1000));
    var bf=[];if(p.fz)bf.push('🌱 '+PROD[p.fz].n);if(p.pn)bf.push('🐝 −'+Math.round(polPct(p.pn)*100)+'%');
    info.innerHTML='<span>'+c.e+' '+c.n+'</span><span>⏳ '+(left>0?fmtDur(left):'Pronta!')+'</span>'+(bf.length?'<small>'+bf.join(' · ')+'</small>':'');
  }
  upd();
  var b=document.createElement('button');b.className='more';b.innerHTML='<i>⋯</i>Mais opções';b.title='Mais opções';
  b.onclick=function(e){e.stopPropagation();hideQM();plotMore(p)};q.appendChild(b);
  q.hidden=false;q.classList.remove('dn');q.style.left='0px';q.style.top='0px';
  var w=q.offsetWidth,hh=q.offsetHeight,x=Math.min(innerWidth-w/2-6,Math.max(w/2+6,clk.x)),y=clk.y-12,dn=y-hh<8;
  if(dn){y=clk.y+12;q.classList.add('dn')}
  q.style.left=x+'px';q.style.top=y+'px';q.style.setProperty('--ax',(w/2+(clk.x-x))+'px');
  clearInterval(qmT);qmT=setInterval(function(){if(q.hidden||!p.c||!info.isConnected){clearInterval(qmT);return}upd()},500);
}
function plotMore(p){
  var c=crop(p.c),sell=c.sell+(p.b||0),pr=prestige(c.id);
  var html=ic2({ic:cicon(c.id,56),name:c.n,tags:['Nv '+c.lvl,p.tree?'🌳 Árvore':'🌱 Planta','⭐ Prestígio '+pr+'/4'],bar:1,cols:3,tiles:[
    {e:'🪙',l:'Vende por',v:NF(sell),s:'lucro +'+NF(sell-c.cost)},
    {e:'💹',l:'Lucro por hora',v:'+'+pph(c,p),s:p.tree?'sem replantio':'Koins/h'},
    {e:'⭐',l:'XP ao colher',v:'+'+c.xp},
    {e:'⌛',l:'Tempo total',v:fmtEff(p.d||c.time)},
    {e:'📈',l:'Nível da planta',v:c.lvl},
    {e:'🛒',l:p.tree?'Custo da muda':'Custo da semente',v:NF(c.cost)}]});
  showInfo(html,[{t:'✋ Mover',f:function(){startMove(p)}}].concat(p.tree?[]:[{t:'🌱 Remover planta',f:function(){clearPlant(p)}}]).concat([{t:p.tree?'🪓 Remover árvore':'🧹 Remover canteiro',f:function(){removePlot(p)}}]));
  var mbt=document.getElementById('mbtns'),bs=document.querySelectorAll('#mbtns .act');if(mbt&&bs.length>1){mbt.style.gridTemplateColumns='repeat('+bs.length+',minmax(0,1fr))';mbt.style.gap='10px';[].forEach.call(bs,function(b){b.classList.add('sec');b.style.gridColumn='auto';b.style.minHeight='58px';b.style.padding='10px 8px';b.style.fontSize='15px';b.style.lineHeight='1.15'})}
  var tot=(p.d||c.time);
  ic2Tick(function(){var left=Math.max(0,Math.ceil(tot-(Date.now()-p.t)/1000));ic2Bar((Date.now()-p.t)/1000/tot,left>0?'⏳ Pronta em '+fmtDur(left):'✅ Pronta para colher!',left<=0)});
}

function clearPlant(p,ok){
  if(!p||!p.c||p.tree)return;
  if(!ok){showInfo(ic2({ic:cicon(p.c,48),name:'Remover planta?',tags:[crop(p.c).n,'Canteiro mantido'],extra:'<div class="ic2s">A planta é perdida. O canteiro continua no lugar.</div>'}),[{t:'🗑 Remover planta',f:function(){clearPlant(p,1)}}]);return}
  var wipe=function(){p.c=null;p.t=0;p.b=0;p.d=0;p.pn=0;p.fz=0;p.re=0;actT=performance.now();sfx('plant');hud();say('Planta removida. O canteiro foi mantido.')};
  if(SV.on){SV.act('fm_plot_clear',{p_x:p.x,p_y:p.y},function(){var q=plotAt(p.x,p.y);if(q&&q.c)wipe();else{hud();say('Planta removida. O canteiro foi mantido.')}})}
  else{wipe();save()}
}
function startMove(p){setMode({type:'move',plot:p});say(p.tree?'Toque no novo lugar da árvore.':'Toque no novo lugar do canteiro.')}
function removePlot(p,ok){if(p.c&&!p.tree&&!ok){showInfo(ic2({ic:cicon(p.c,48),name:'Remover canteiro?',tags:[crop(p.c).n,'Com planta'],extra:'<div class="ic2s">Ao remover, a planta é perdida.</div>'}),[{t:'🗑 Remover mesmo assim',f:function(){removePlot(p,1)}}]);return}
  if(SV.on)return SV.removePlot(p);
  var rf=Math.floor((p.tree&&crop(p.c)?crop(p.c).cost:PLOT_COST)/2);
  S.plots.splice(S.plots.indexOf(p),1);S.coins+=rf;S.st.spent=Math.max(0,S.st.spent-rf);
  clearPlots();save();hud();say((p.tree?'Árvore removida: +':'Canteiro removido: +')+rf+' Koins.');
}
document.getElementById('mvbtn').onclick=function(){var p=openPlot;closeMenu();if(p)startMove(p)};
document.getElementById('rmbtn').onclick=function(){var p=openPlot;closeMenu();if(p)removePlot(p)};
function showModal(title,html,btns){
  var m=document.getElementById('modal');
  var mtE=document.getElementById('mt');if(title&&typeof title==='object')mtE.innerHTML=title.h;else mtE.textContent=title;
  document.getElementById('mb').innerHTML=html;
  var bx=document.getElementById('mbtns');bx.innerHTML='';
  var prim=false;btns.forEach(function(b){var el=document.createElement('button'),k='';if(b.f){k='act';if(/^(vender|remover|apagar|resetar|excluir|descartar|soltar tudo)/i.test(b.t.replace(/^[^A-Za-zÀ-ú]+/,'')))k+=' dng';else if(prim||/^(cancelar|fechar|voltar|n[aã]o)/i.test(b.t.replace(/^[^A-Za-zÀ-ú]+/,'')))k+=' sec';else prim=true}else k='link';el.className=k;el.textContent=b.t;el.onclick=function(){m.hidden=true;if(b.f)b.f()};bx.appendChild(el)});
  MID++;m.querySelector('.mbox').classList.toggle('nt',!title);document.getElementById('mx').hidden=false;m.classList.remove('q');m.classList.remove('w');m.classList.remove('ww');m.classList.remove('m2');m.classList.remove('mkw');m.classList.remove('fzw');m.classList.remove('pn');m.classList.remove('fr');m.classList.remove('sm');m.classList.remove('nq');m.classList.remove('qcp');m.removeAttribute('data-gw');m.onclick=function(e){if(e.target===m)m.hidden=true};
  m.classList.add('gw');m.hidden=false;Promise.resolve().then(function(){gwFit();gwInit();gwPage()});
}