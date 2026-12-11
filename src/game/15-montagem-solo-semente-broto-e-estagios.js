/* ===== montagem: solo, semente, broto e estágios ===== */
function vCrop(id){var R=RECIPE[id];if(!R)throw new Error('sem receita '+id);return R}
function vDims(R,s){var st=R.st[s]||{h:4,w:4};return{H:Math.max(3,st.h*.70),W:Math.max(3,st.w*.59)}}
function buildCrop(id,s,opt){
  var R=vCrop(id),C=COLORS[id],g=new Grid(vHash(id)+s*977);
  R.cs=[vC(C.leaf),vC(C.leafD),vC(C.leafL)];R.acc=C.acc;R.st=C.st;
  var PP={};for(var k0 in R.P){var v0=R.P[k0];if(typeof v0==='string'&&/^a\d$/.test(v0))v0=(C.acc[+v0[1]]||C.acc[0]||{c:'888888'}).c;PP[k0]=v0}R.P=PP;if(PP.lc){var l0=vC(PP.lc);R.cs=[l0,vSh(l0,.78),vSh(l0,1.22)]}
  var soil=[0x4a3020,0x5a3c26,0x3f2918];
  for(var x=-7;x<=7;x++)for(var z=-7;z<=7;z++){var d=Math.hypot(x,z*1.0);if(d<=6.2+g.r()*1.2)g.set(x,0,z,soil[Math.floor(g.r()*3)])}
  if(s===0){var sc=vC(C.seed);if(((sc>>16&255)+(sc>>8&255)+(sc&255))<150)sc=0xc9a35e;g.ell(0,1,0,1.3,1,1.3,sc,{lit:.2});g.finish();return g}
  if(s===1){
    var l=vC(C.leafL);g.line(0,1,0,0,3,0,vSh(l,.8),0);g.leaf(0,3,0,.3,3.5,1.1,.7,-.3,[vC(C.leaf),vC(C.leafD),l]);g.leaf(0,3,0,3.44,3.5,1.1,.7,-.3,[vC(C.leaf),vC(C.leafD),l]);g.finish();return g;
  }
  var d=vDims(R,s);ARCH[R.a](g,R,s,d.H,d.W);g.finish();return g;
}

/* ===== Arquétipos extras ===== */
ARCH.climber=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,wood=vC(P.wood||'7a5230'),fc=vC(P.fc||'8a3aa8'),fc2=vC(P.fc2||vSh(fc,.7)),fl=vC(P.fl||'f4f0e0'),i,kind=P.kind||'trellis';
  var top=Math.max(8,H),hw=Math.max(5,W*.44),f=s===2?.45:s===3?.8:1;
  if(kind==='trellis'){
    g.box(-hw-1,-hw,0,top,0,1,wood);g.box(hw,hw+1,0,top,0,1,wood);g.box(-hw-1,hw+1,top,top+1,0,1,wood);g.box(-hw-1,hw+1,Math.round(top*.5),Math.round(top*.5),0,0,vSh(wood,.9));
  }else{g.line(0,0,0,0,top,0,wood,1)}
  var nb=Math.round((P.nb||34)*f);
  for(i=0;i<nb;i++){
    var y=2+r()*(top-3)*f,x=kind==='trellis'?(r()*2-1)*(hw+1):(r()*2-1)*3.5,z=(r()-.5)*1.6;
    g.ell(x,y,z,2+r()*1.2,1.7+r(),2+r()*1.2,cs[0],{lit:.18,nz:.2,c2:cs[1],c2p:.3});
  }
  if(s===3){for(i=0;i<8;i++){var xx=(r()*2-1)*(hw),yy=top*(.4+.5*r());g.set(xx,yy,2,fl);g.set(xx,yy+1,2,vSh(fl,.95))}}
  if(s===4){
    var nf=P.nf||(kind==='trellis'?10:6);
    for(i=0;i<nf;i++){
      var x2=kind==='trellis'?(-hw+1+(i+r()*.6)*(2*hw-2)/nf):(r()*2-1)*3,y2=kind==='trellis'?top-1-r()*3:top*(.3+.55*r()),z2=(i%2?3:-3);
      if(P.fk==='grape'){for(var ro=0;ro<5;ro++){var cnt=Math.max(1,4-Math.floor(ro*.8)),yy2=y2-ro*1.7;for(var q=0;q<cnt;q++)g.ell(x2-(cnt-1)*.75+q*1.5,yy2-2,z2,1.3,1.3,1.3,r()<.3?fc2:fc,{lit:.2,nz:.1})}}
      else if(P.fk==='pod'){g.ell(x2,y2-2,z2,.8,3.2,.8,fc,{lit:.15,c2:fc2,c2p:.3})}
      else if(P.fk==='root'){}
      else{g.ell(x2,y2-2,z2,2,2.2,2,fc,{lit:.2,c2:fc2,c2p:.2})}
    }
    if(P.fk==='root'){for(i=0;i<3;i++){var ra=i*2.1+.5;g.ell(Math.cos(ra)*3,1.5,Math.sin(ra)*3,2.2,1.6,2.2,fc,{lit:.12,c2:fc2,c2p:.25})}}
  }
};
ARCH.tree=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,trunk=vC(P.trunk||'7a5230'),fc=vC(P.fc||'d03030'),fl=vC(P.fl||'f8e8f0'),i;
  var ht=Math.max(5,H*(P.th||.5)),cr=Math.max(4,W*.46),ch=Math.max(4,(H-ht)*.5);
  g.line(0,0,0,0,ht+3,0,trunk,1);g.line(-1,0,0,-1,2,0,vSh(trunk,.8),0);g.line(1,0,1,2,1,1,vSh(trunk,.85),0);
  var nb=Math.round((P.nb||9)*(s===2?.5:s===3?.85:1)),cc=P.crown?vC(P.crown):cs[0];
  var cx=[0,1,-1,.5,-.6,.2,0,.7,-.5,0];
  for(i=0;i<nb;i++){var a=i/nb*6.283+r(),rad=cr*(.35+.5*r())*(i===0?0:1),by=ht+ch*(.75+.6*(i/nb))+ (r()-.5)*2;g.ell(Math.cos(a)*rad,by,Math.sin(a)*rad,cr*(.5+.25*r()),ch*(.6+.3*r()),cr*(.5+.25*r()),r()<.35?vC(P.crown2||vSh(cc,.8)):cc,{lit:.2,nz:.14,c2:vSh(cc,1.18),c2p:.25})}
  if(s===3)for(i=0;i<10;i++){var a2=r()*6.283,rr=cr*(.5+.5*r());g.set(Math.cos(a2)*rr,ht+ch*(.7+.9*r()),Math.sin(a2)*rr,fl)}
  if(s===4)for(i=0;i<(P.nf||12);i++){var a3=r()*6.283,rr3=cr*(.55+.45*r()),yy=ht+ch*(.35+1.0*r());g.ell(Math.cos(a3)*rr3,yy,Math.sin(a3)*rr3,1.4,1.4,1.4,fc,{lit:.2})}
};
ARCH.mush=function(g,R,s,H,W){
  var P=R.P,r=g.r,cap=vC(P.cap||'f2e9d9'),stem=vC(P.stem||'efe6d0'),n=Math.round((P.n||5)*(s===2?.4:s===3?.75:1)),i,ca=vC(P.cap2||vSh(cap,.82));
  for(i=0;i<n;i++){
    var a=i/n*6.283+r()*.6,rad=n===1?0:2+r()*Math.min(5,W*.3),x=Math.cos(a)*rad,z=Math.sin(a)*rad,sz=(P.sz||1)*(s===2?.6:s===3?.85:1)*(.7+.5*r());
    if(P.kind==='truffle'){g.ell(x,1.2,z,2.2*sz+.5,1.5,2.0*sz+.5,r()<.5?cap:ca,{lit:.12,nz:.2});continue}
    var hs=(P.hs||4)*sz,cr=(P.cr||3.4)*sz;
    if(hs>.5)g.line(x,1,z,x,hs,z,stem,sz>.85?1:0);
    g.ell(x,hs+1,z,cr,Math.max(1.2,cr*.55),cr,cap,{lit:.2,nz:.1,c2:ca,c2p:.2});
    if(P.kind==='champ')g.ell(x,hs,z,cr*.8,.6,cr*.8,vSh(stem,.85),{lit:0});
  }
};
ARCH.cactus=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,fl=vC(P.fl||'f26a8f'),spine=vC(P.sp||'f6f1d0');
  if(P.kind==='ball'){var rr=Math.max(3,Math.min(W*.5,H*.5));g.ell(0,rr,0,rr,rr*(P.ry||1),rr,cs[0],{lit:.18,c2:cs[1],c2p:.2});
    for(var i=0;i<(s>=3?26:10);i++){var th=r()*6.283,ph=Math.acos(r()*.9);g.set(Math.sin(ph)*Math.cos(th)*rr*1.02,rr+Math.cos(ph)*rr*(P.ry||1)*1.02,Math.sin(ph)*Math.sin(th)*rr*1.02,spine)}
    if(s===4)g.ell(0,rr*2*(P.ry||1)+.5,0,1.6,1.6,1.6,fl,{lit:.15});return}
  var cols=P.cols||3,i;
  for(i=0;i<cols;i++){var a=i*2.4+.4,off=i===0?0:Math.min(4,W*.28),x=Math.cos(a)*off,z=Math.sin(a)*off,hh=H*(i===0?1:.7-.1*i),rr=Math.max(2,W*(i===0?.2:.15));
    g.ell(x,hh/2+1,z,rr,hh/2,rr,i===0?cs[0]:cs[1],{lit:.12,c2:cs[2],c2p:.15});
    for(var y=3;y<hh;y+=2){g.set(x+rr+.5,y,z,spine);g.set(x-rr-.5,y+1,z,spine)}
    if(s===4&&i===0)g.ell(x,hh+2.2,z,1.8,1.8,1.8,fl,{lit:.15})}
};
ARCH.aloe=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,n=Math.round((P.n||10)*(s===2?.5:s===3?.8:1)),tooth=vC(P.tooth||'e9e4c0'),i;
  for(i=0;i<n;i++){var ly=i%2,a=i/n*6.283+r()*.3,len=Math.max(4,(H*(ly?.85:.7)+W*.2));
    var e=g.leaf(0,1+ly,0,a,len*.8,Math.max(1.4,len*.12),(ly?1.0:.75),-.35,cs,{vein:0,th:1,prof:function(t){return Math.pow(1-t*.9,.8)*Math.min(1,t*6+.4)}})}
  if(P.center==='pine'){var rr=Math.max(3,W*.2),hh=Math.max(5,H*.4),pc=vC(P.pc||'c8921c'),pc2=vC(P.pc2||'8e6511');
    if(s>=3){g.ell(0,hh*.6,0,rr*(s===3?.7:1),hh*(s===3?.6:.6),rr*(s===3?.7:1),pc,{lit:.15,c2:pc2,c2p:.35});for(i=0;i<5;i++){var a2=i/5*6.283;g.leaf(0,hh*1.1,0,a2,rr*1.1,.8,.9,-.3,cs,{prof:function(t){return 1-t*.8}})}}}
  if(P.flower&&s===4){var fcc=vC(P.flower);g.line(0,2,0,0,H*.8,0,vSh(cs[0],.8),0);g.ell(0,H*.85,0,1.6,2.4,1.6,fcc,{lit:.15})}
};
ARCH.palm=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,trunk=vC(P.trunk||'8a8f6a'),fc=vC(P.fc||'f0c040'),i,ht=Math.max(5,H*(P.th||.62)),n=Math.round((P.n||8)*(s===2?.6:s===3?.85:1));
  g.line(0,0,0,0,ht,0,trunk,P.thick==null?1:P.thick);
  for(i=0;i<n;i++){var a=i/n*6.283+r()*.3,len=Math.max(5,(H-ht)*1.1+W*.35);
    g.leaf(0,ht,0,a,len,Math.max(1.6,len*(P.lw||.16)),.95,-.95,cs,{vein:1,th:1})}
  if(P.fk==='root'&&s>=3)for(i=0;i<3;i++){var ra=i*2.1+.5;g.ell(Math.cos(ra)*3.4,1.6,Math.sin(ra)*3.4,2.4,1.6,1.7,vC(P.rt||'9d7350'),{lit:.12,c2:vC('69452b'),c2p:.2})}
  if(s===4&&P.fk!=='root'){var k=P.fk||'papaya';
    if(k==='papaya'){for(i=0;i<5;i++){var a2=i/5*6.283;g.ell(Math.cos(a2)*2.2,ht-2,Math.sin(a2)*2.2,1.6,2.4,1.6,fc,{lit:.15})}}
    else{g.line(2,ht-1,0,3,ht-6,1,vSh(trunk,.8),0);for(i=0;i<4;i++){g.ell(3+i*.1,ht-6-i*0,1+(i%2?1:-1),1,3,1,fc,{lit:.15});}for(i=0;i<8;i++){var yy=ht-5-(i%4)*1.2;g.ell(2.5+(i%2),yy,(i%3)-1,.9,1.5,.9,fc,{lit:.15})}}}
};
ARCH.cane=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,st=vC(P.st||vMix(cs[0],cs[2],.3)),nodeC=vSh(st,.7),n=Math.round((P.n||4)*(s===2?.6:1)),i;
  for(i=0;i<n;i++){var a=i/n*6.283,off=n>1?Math.min(4,W*.22):0,x=Math.cos(a)*off,z=Math.sin(a)*off,hh=H*(.82+.18*r());
    for(var y=1;y<=hh;y++){var nd=y%(P.seg||7)===0,c=nd?nodeC:st;g.set(x,y,z,vSh(c,1+(r()-.5)*.05));g.set(x+1,y,z,vSh(c,.92));g.set(x,y,z+1,vSh(c,.97));g.set(x+1,y,z+1,vSh(c,.88))}
    if(s>=3){var nl=P.nl||4;for(var k=0;k<nl;k++){var aa=k/nl*6.283+i;g.leaf(x,hh-1-(k%2)*3,z,aa,Math.max(4,H*.3),1.3,.9,-.8,cs,{vein:1,prof:function(t){return 1-.5*t}})}}
  }
};
ARCH.lotus=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,water=vC(P.water||'4a9fd8'),pc=vC(P.pc||'f55a9a'),cc=vC(P.cc||'f4d060'),i;
  g.ell(0,1,0,Math.max(5,W*.5),.5,Math.max(4,W*.4),water,{lit:0,nz:.08});
  var np=s===2?1:3;for(i=0;i<np;i++){var a=i*2.2+.4,x=Math.cos(a)*W*.22,z=Math.sin(a)*W*.2;g.ell(x,2,z,3.2,.5,3.2,cs[0],{lit:.1,nz:.1});g.set(x+2,2,z,water)}
  if(s===3)g.ell(0,3.4,0,1.6,2.2,1.6,vSh(pc,.8),{lit:.15});
  if(s===4){g.disc(0,4,0,0,1,0,Math.max(4,H*.3),{n:8,p:pc,c:cc,rc:2,th:1});g.ell(0,3.5,0,2,1.6,2,pc,{lit:.15})}
};
ARCH.mandrake=function(g,R,s,H,W){
  var P=R.P,cs=R.cs,r=g.r,body=vC(P.body||'bd9658'),i;
  ARCH.rosette(g,{P:{n:8,up:.5,w:.4},cs:cs,acc:R.acc},s,H*1.1,W);
  if(s>=3){var k=s===4?1:.7;g.ell(0,3.5*k+1,0,3.2*k,3.4*k,3.2*k,body,{lit:.18});g.set(-1,4*k+1,Math.round(3.2*k),0x2a1a0a);g.set(1,4*k+1,Math.round(3.2*k),0x2a1a0a);g.set(0,2*k+1,Math.round(3.2*k),vSh(body,.6))}
};

var RECIPE={};
(function(){
 function add(id,a,P){RECIPE[id]={id:id,a:a,P:P||{}}}
 var PEP={nb:14,br:2.3,fr:1.6,fh:1.6,fw:.95,nf:7,unr:'8cd060',lift:2};
 function pep(id,fc,o){var P={};for(var k in PEP)P[k]=PEP[k];P.fc=fc;for(var k2 in (o||{}))P[k2]=o[k2];add(id,'bush',P)}
 function herb(id,fc,o){var P={low:1,nb:12,br:2.2,fr:.9,nf:9,fc:fc,lift:1,tall:.7};for(var k in (o||{}))P[k]=o[k];add(id,'bush',P)}
 function pods(id,fc,o){var P={low:1,nb:14,br:2.1,fr:.8,fh:2.6,fw:.6,nf:9,fc:fc,unr:'8cc060',lift:1,tall:.9};for(var k in (o||{}))P[k]=o[k];add(id,'bush',P)}
 function berry(id,fc,o){var P={nb:16,br:2.3,fr:1.35,nf:13,fc:fc,unr:'a8c880',lift:1.5};for(var k in (o||{}))P[k]=o[k];add(id,'bush',P)}
 add('cenoura','tuft',{n:11,root:'carrot',nroot:3,lw:3,rs:6.4,rc:'f58a28',rc2:'c24526'});
 add('alface','head',{kind:'lettuce'});
 add('milho','corn',{});
 add('morango','bush',{low:1,nb:9,br:2.2,fr:1.5,nf:8,fc:'e13932',unr:'e9f0c0',lift:1,tall:.7});
 add('couve','rosette',{n:8,up:.6,w:.55});
 add('tomate','bush',{nb:22,br:2.6,fr:1.5,nf:20,fc:'de3730',unr:'a8d060',lift:2,tall:1.05});
 add('espinafre','rosette',{n:10,up:.1,w:.4});
 add('batata','rosette',{n:8,up:.35,w:.4,root:'potato',nroot:3,rc:'caa77f',rc2:'8e6a3a'});
 add('abobora','vine',{fc:'ee7e31',fc2:'c85a1c',ridges:7});
 add('rucula','rosette',{n:11,up:.2,w:.3});
 add('agriao','rosette',{n:12,up:.15,w:.28});
 add('batata_doce','rosette',{n:7,up:.1,w:.45,root:'potato',nroot:3,rc:'b36978',rc2:'7a3943'});
 add('pepino','vine',{ov:1,fc:'5aa43a',fc2:'3a7a2a',stripe:3,unr:'7bbf4a'});
 add('repolho','head',{kind:'cabbage',folds:5,outer:'4a9a3a',dome:'a8cf8a'});
 add('mandioca','palm',{fk:'root',thick:0,trunk:'9d7350',th:.85,n:6,lw:.11,rt:'9d7350'});
 pep('pimentao_verde','6cc040');
 add('trigo','cereal',{n:9,head:'ear'});
 add('salsinha','tuft',{n:12,lw:2});
 add('repolho_roxo','head',{kind:'cabbage',folds:5,dome:'a67db7',outer:'4a9a3a'});
 add('inhame','rosette',{n:6,up:.1,w:.5,root:'potato',nroot:3,rc:'ae8665',rc2:'755739'});
 add('cara','climber',{kind:'pole',fk:'root',fc:'b39278',fc2:'815d42',nb:24});
 pep('pimentao_vermelho','d03135');
 add('coentro','tuft',{n:10,lw:2,tops:'ffffff'});
 add('melancia','vine',{fc:'5fae4f',fc2:'1f5a28',stripe:5});
 add('acelga','rosette',{n:7,up:.75,w:.5});
 add('beterraba','rosette',{n:7,up:.5,w:.35,root:'beet',nroot:2,rc:'bb3058'});
 pep('pimentao_amarelo','e0b31d');
 add('arroz','cereal',{head:'droop',gc:'e7d38d',n:10});
 add('hortela','bush',{low:1,nb:12,br:2.2,nf:0,lift:1,tall:.7});
 add('rosa_vermelha','flower',{kind:'rose',pc:'df374c',ns:2,hr:3.4});
 add('chicoria','head',{kind:'lettuce',lc:'86bc77'});
 add('endivia','rosette',{n:9,up:1,w:.3,heart:'e1e8bf',lc:'a9c86a'});
 add('rabanete','rosette',{n:7,up:.3,w:.35,root:'radish',nroot:2,rc:'d22d46'});
 add('berinjela','bush',{nb:14,br:2.3,fr:1.7,fh:1.8,fw:.95,nf:5,fc:'5c2d6d',fc2:'9254ac',unr:'8a6aa0',lift:2});
 herb('manjericao','f7f7f7',{nf:8});
 add('rosa_branca','flower',{kind:'rose',pc:'f1ede6',ns:2,hr:3.4});
 add('escarola','head',{kind:'lettuce',lc:'9fca7c'});
 add('nabo','rosette',{n:7,up:.4,w:.4,root:'turnip',nroot:2,rc:'714694',rc2:'e5ddee'});
 add('abobrinha','vine',{ov:1,fc:'4f9a3a',fc2:'2f6a28',plain:1,unr:'7bbf4a'});
 add('aveia','cereal',{head:'plume',gc:'beb358',n:9});
 herb('oregano','dd9dcd');
 berry('morango_silvestre','e13932',{low:1,nb:9,br:2.2,fr:1.4,nf:8,unr:'e9f0c0',lift:1,tall:.7});
 add('couve_flor','head',{kind:'cauli',dome:'f4eddd'});
 add('rutabaga','rosette',{n:7,up:.4,w:.4,root:'turnip',nroot:2,rc:'a4c2a4',rc2:'d2ab5f'});
 add('chuchu','climber',{kind:'pole',fc:'a1be60',fc2:'d6e8b7'});
 herb('alecrim','98aafc',{tall:1.2,br:1.8});
 berry('framboesa','c23959');
 add('tulipa','flower',{kind:'cup',pc:'da3241',cc:'82090f',ns:3,hr:2.8});
 add('girassol','flower',{kind:'disc',pc:'f5c418',cc:'5a3414',hr:7,np:14,nl:5,tilt:.6,thick:1,lw:2.4,rcr:.5,lyspread:.9});
 add('brocolis','head',{kind:'broc',dome:'4d8c46'});
 add('couve_de_bruxelas','bush',{nb:22,br:1.8,tall:1.5,fr:1.6,nf:14,fc:'8cc860',unr:'8cc860',lift:1});
 add('pastinaca','tuft',{root:'carrot',nroot:2,rc:'ede1bc',n:9,lw:2});
 add('quiabo','bush',{nb:14,br:2,tall:1.3,fr:1.2,fh:2.4,fw:.6,nf:8,fc:'7dbb4a',unr:'a8d880',lift:2});
 add('cevada','cereal',{head:'ear',gc:'caaf59',n:9});
 herb('tomilho','dcacdc');
 add('margarida','flower',{kind:'disc',pc:'f4f4f4',cc:'f8d574',ns:3,hr:3,np:12});
 add('mostarda','rosette',{n:9,up:.55,w:.45});
 add('aipo_rabano','rosette',{n:7,up:.45,w:.35,root:'bulb',nroot:1,rc:'dbcfac'});
 add('gengibre','tuft',{feather:0,n:8,wid:1.6,root:'knob',nroot:1,rc:'dfc196',rc2:'705417'});
 add('jilo','bush',{nb:14,br:2.3,fr:1.5,nf:8,fc:'86b83c',unr:'a0d060',lift:2});
 add('centeio','cereal',{head:'ear',gc:'ab9863',sc:'ab9863',n:10});
 herb('salvia','7d5cc6',{nf:7});
 berry('amora','4a2a52',{fc2:'7d3e7f'});
 add('lirio','flower',{kind:'cup',pc:'f8f8f8',cc:'ecc45d',ns:2,hr:3.2});
 add('alface_roxa','head',{kind:'lettuce',lc:'ad5172'});
 add('curcuma','tuft',{feather:0,n:8,wid:2,root:'knob',nroot:1,rc:'ecaf6b',rc2:'d98513'});
 add('maxixe','vine',{ov:1,fc:'8cc04a',fc2:'5a9a30',plain:1,unr:'7bbf4a'});
 add('louro','tree',{trunk:'8a5a2d',nb:8,th:.45,nf:0});
 berry('mirtilo','3b468d',{fc2:'6d7cbc'});
 add('orquidea','flower',{kind:'disc',pc:'cb6fcc',cc:'f4de83',ns:2,hr:3.2,np:5});
 add('alface_crespa','head',{kind:'lettuce',lc:'abd681'});
 add('alho','tuft',{feather:0,n:7,wid:1,root:'bulb',nroot:1,rc:'f1ede1'});
 add('vagem','climber',{kind:'pole',fk:'pod',fc:'6cb040',fc2:'4a8a30'});
 add('sorgo','cereal',{head:'plume',gc:'ae5433',n:6,hl:.3,sc:'8fa04a'});
 add('endro','tuft',{n:10,lw:2,tops:'ecdb57',topr:2.2});
 berry('groselha','b71a11',{fr:1.3,nf:12});
 add('almeirao','rosette',{n:8,up:.7,w:.4});
 add('taioba','rosette',{n:5,up:.25,w:.6});
 add('cebola','tuft',{feather:0,n:7,wid:1,root:'bulb',nroot:1,rc:'cb9443'});
 add('ervilha','climber',{kind:'pole',fk:'pod',fc:'7bc050',fc2:'5a9a38'});
 add('cebolinha_francesa','tuft',{feather:0,n:12,wid:.8,tops:'a165fd',topr:1.8});
 herb('violeta','ab89d0');
 add('ora_pro_nobis','climber',{kind:'pole',fc:'d7ae24',fc2:'79512b'});
 add('cebola_roxa','tuft',{feather:0,n:7,wid:1,root:'bulb',nroot:1,rc:'b85e8e'});
 pods('feijao_preto','6f5c2c');
 add('painco','cereal',{head:'plume',gc:'dac68a',hl:.25,n:8});
 add('estragao','tuft',{feather:0,n:12,wid:1});
 berry('cranberry','a11622',{low:1,tall:.7,nf:10,lift:1,fr:1.2});
 add('cravo','flower',{kind:'rose',pc:'c3152b',ns:3,hr:2.6});
 add('bertalha','climber',{kind:'pole',fk:'grape',fc:'8a49a5',fc2:'6a2e82'});
 add('cebolinha','tuft',{feather:0,n:14,wid:.8});
 pods('feijao_carioca','886c3e');
 herb('manjerona','ebd8eb');
 add('uva_verde','climber',{kind:'trellis',fk:'grape',fc:'83b433',fc2:'9ccf4a',wood:'825a32'});
 add('crisantemo','flower',{kind:'rose',pc:'c69f0c',ns:3,hr:2.8});
 add('alho_poro','tuft',{feather:0,n:6,wid:1.8,stemh:.45,stem:'e0eac1'});
 add('chalota','tuft',{feather:0,n:7,wid:.9,root:'bulb',nroot:1,rc:'b47e5e'});
 pods('feijao_fradinho','decfb5');
 add('quinoa','cereal',{head:'plume',gc:'d75e7c',hl:.28,n:7});
 add('uva_roxa','climber',{kind:'trellis',fk:'grape',fc:'5c256a',fc2:'9946b3',wood:'825a32'});
 add('dalia','flower',{kind:'rose',pc:'9d2355',ns:1,hr:5.2});
 add('batata_baroa','rosette',{n:8,up:.5,w:.2,root:'carrot',nroot:2,rc:'ecc745'});
 pods('lentilha','ca8042');
 add('lavanda','flower',{kind:'spike',pc:'986bdd',ns:4,hr:2.2});
 add('raiz_forte','rosette',{n:7,up:.5,w:.4,root:'knob',nroot:1,rc:'dfd4bb',rc2:'8c7738'});
 pods('grao_de_bico','d4c48d');
 add('amaranto','cereal',{head:'plume',gc:'bc3a6b',hl:.3,n:7});
 add('camomila','flower',{kind:'disc',pc:'fbfbfb',cc:'ffde50',ns:4,hr:2.2,np:10});
 add('uva_rubi','climber',{kind:'trellis',fk:'grape',fc:'b12946',fc2:'d25c7a',wood:'845132'});
 add('jasmim','bush',{nb:16,br:2.4,fr:1,nf:14,fc:'f8f8f8',lift:2});
 add('jicama','rosette',{n:7,up:.1,w:.5,root:'potato',nroot:2,rc:'cba881',rc2:'6e5126'});
 pods('soja','cac17f');
 add('capim_limao','tuft',{feather:0,n:14,wid:1.1});
 add('melao','vine',{fc:'ecce56',fc2:'d8b80f',ridges:4});
 add('hortensia','bush',{nb:16,br:2.6,fr:3,nf:7,fc:'466cd6',fc2:'95ade3',lift:2});
 pods('fava','b8c070');
 add('milho_pipoca','corn',{});
 herb('erva_cidreira','f6f6f6');
 add('melao_cantaloupe','vine',{fc:'cab480',fc2:'ac9141',ridges:5});
 add('azaleia','bush',{nb:16,br:2.3,fr:2,nf:14,fc:'ec6ca5',fc2:'d81061',lift:2});
 add('tomate_cereja','bush',{nb:22,br:2.4,fr:1.2,nf:26,fc:'cd2d27',unr:'a8d060',lift:2,tall:1.0});
 add('linhaca','flower',{kind:'disc',pc:'6194fb',cc:'145bff',ns:4,hr:1.8,np:5});
 herb('boldo','9688dc');
 herb('begonia','d12d36',{fc2:'e27e89'});
 add('tomate_italiano','bush',{nb:22,br:2.6,fr:1.5,fh:1.4,nf:18,fc:'c02729',unr:'a8d060',lift:2,tall:1.05});
 herb('losna','a1b299');
 add('melao_honeydew','vine',{fc:'e2eabb',plain:1});
 pep('pimenta_malagueta','cf201a',{fh:2,fw:.6,fr:1.4,nf:9});
 add('gergelim','flower',{kind:'spike',pc:'efe1c8',ns:2,hr:1.8});
 herb('melissa','f6f6f6');
 add('abacaxi','aloe',{center:'pine',n:10});
 herb('petunia','b482d6',{fc2:'8a2ebc'});
 pep('pimenta_dedo_de_moca','d73b3a',{fh:2.4,fw:.7,fr:1.4,nf:7});
 add('citronela','tuft',{feather:0,n:12,wid:1});
 add('maracuja','climber',{kind:'trellis',fc:'e4bf44',fc2:'c19f13',wood:'7f5f21'});
 add('gerbera','flower',{kind:'disc',pc:'e24916',cc:'86572c',ns:3,hr:3.4});
 pep('pimenta_jalapeno','6cc040',{fh:1.9,fw:.8});
 add('canola','flower',{kind:'spike',pc:'f8d92b',ns:3,hr:2});
 add('acafrao','flower',{kind:'cup',pc:'873ed5',cc:'df4a3c',ns:3,hr:1.9});
 add('copo_de_leite','flower',{kind:'cup',pc:'fafafa',cc:'f4d95b',ns:2,hr:3});
 pep('pimenta_biquinho','dd3825',{fh:1.3,fw:.9});
 add('baunilha','climber',{kind:'pole',fk:'pod',fc:'774a36',fc2:'4a2c1f'});
 add('physalis','bush',{nb:14,br:2.3,fr:1.6,nf:10,fc:'eba447',lift:2});
 herb('amor_perfeito','a58eda',{fc2:'6e3ec5'});
 pep('pimenta_habanero','de7210',{fh:1.2,fw:1});
 add('cana_de_acucar','cane',{n:4,st:'674d72',nl:5,seg:7});
 add('pimenta_do_reino','climber',{kind:'pole',fk:'grape',fc:'d75a53',fc2:'8b3224'});
 add('kiwi','climber',{kind:'trellis',fc:'825d34',fc2:'bc9b73',wood:'7a5230'});
 add('champignon','mush',{kind:'champ',cap:'f2e9d9',n:5});
 add('moranga','vine',{fc:'e5824b',fc2:'c85c14',ridges:8});
 add('erva_doce','tuft',{n:10,lw:2,tops:'ebd449',topr:2.2});
 add('pitaya','cactus',{cols:3,fl:'dc4188'});
 add('narciso','flower',{kind:'cup',pc:'f0d622',cc:'eb913f',ns:3,hr:2.4});
 add('abobora_japonesa','vine',{fc:'2f6a45',fc2:'1f4a30',ridges:7});
 add('cominho','tuft',{n:10,lw:2,tops:'ffffff'});
 add('iris','flower',{kind:'disc',pc:'5340d5',cc:'f3dc60',ns:2,hr:3.2,np:6});
 add('shiitake','mush',{kind:'shii',cap:'8d5e3f',cap2:'6f4a30',stem:'e4d6b8',n:4,cr:3.6,hs:2});
 add('mamao','palm',{fk:'papaya',trunk:'a3a787',fc:'df8f1d',th:.7,n:7});
 add('papoula','flower',{kind:'disc',pc:'ca1d17',cc:'2a1a1a',ns:2,hr:3.6,np:6,dark:1});
 add('acerola','tree',{trunk:'8a5a2d',fc:'c82727'});
 herb('miosotis','549afc',{fc2:'93c1f9'});
 add('pitanga','tree',{trunk:'8a5a2d',fc:'b51d16'});
 add('shimeji','mush',{kind:'shim',cap:'e5d5bd',cap2:'c1a488',stem:'e5d5bd',n:9,cr:1.8,hs:3});
 add('camelia','bush',{nb:16,br:2.3,fr:2,nf:14,fc:'e33b6a',lift:2});
 add('jabuticaba','tree',{trunk:'4a3b4a',fc:'6d307f',th:.5,nf:16});
 add('hibisco','flower',{kind:'disc',pc:'c7211b',cc:'f2dd73',ns:2,hr:4.2,np:5});
 add('portobello','mush',{kind:'porto',cap:'826141',cap2:'6a4d33',stem:'e4d6c1',n:3,cr:4,hs:1.5});
 add('goiaba','tree',{trunk:'9a785b',fc:'c8d880'});
 add('bromelia','aloe',{n:9,flower:'d62721'});
 add('banana','palm',{fk:'banana',trunk:'c8c090',fc:'fbca23',th:.55,n:7,lw:.2});
 add('lotus','lotus',{pc:'fc94b8',cc:'f4d060',water:'458ecd'});
 add('trufa','mush',{kind:'truffle',cap:'5a463a',cap2:'3f2e24',n:4});
 add('figo','tree',{trunk:'7a5230',fc:'927182'});
 add('ipe_amarelo','tree',{trunk:'78695a',crown:'ecce64',crown2:'deba0f',nf:0,nb:10});
 add('algodao','bush',{nb:14,br:2.3,fr:1.6,nf:12,fc:'f9f9f9',lift:2,tall:1.2});
 add('roma','tree',{trunk:'8a5a2d',fc:'d2454a'});
 add('margarida_azul','flower',{kind:'disc',pc:'5478fc',cc:'f3dd6e',ns:3,hr:3});
 add('flor_de_lis','flower',{kind:'disc',pc:'e0b622',cc:'69430a',ns:2,hr:3.4,np:6});
 add('gladiolo','flower',{kind:'spike',pc:'e8133c',ns:1,hr:3.2});
 add('linho','flower',{kind:'disc',pc:'7099fc',cc:'205bfe',ns:4,hr:1.8,np:5});
 add('peonia','flower',{kind:'rose',pc:'e73976',ns:1,hr:5});
 add('bambu','cane',{n:4,st:'72ab45',seg:8,nl:2});
 add('zinia','flower',{kind:'disc',pc:'e74724',cc:'f3ce57',ns:3,hr:3});
 add('calendula','flower',{kind:'disc',pc:'e87e11',cc:'964a0a',ns:3,hr:3});
 add('babosa','aloe',{n:9,flower:'e67e13',lc:'718e3c'});
 add('celosia','flower',{kind:'spike',pc:'d2406d',ns:1,hr:3.4});
 add('cacto','cactus',{kind:'ball',fl:'ff084b'});
 add('anturio','flower',{kind:'disc',pc:'e83f4d',cc:'f4d95b',ns:2,hr:3.6,np:3});
 add('sempre_viva','flower',{kind:'disc',pc:'e3c953',cc:'978410',ns:3,hr:2.4});
 add('papiro','cereal',{head:'plume',gc:'63ab45',n:6,hl:.25,sc:'63ab45'});
 add('cha_verde','bush',{low:1,nb:13,br:2.2,fr:.9,nf:12,fc:'fcfcfc',lift:1,tall:.8});
 add('erva_mate','tree',{trunk:'8d502d',fc:'c74f54'});
 add('guarana','climber',{kind:'pole',fc:'de4942',fc2:'853020'});
 add('urucum','bush',{nb:14,br:2.3,fr:1.7,fh:1.3,nf:9,fc:'a82c27',lift:2});
 add('mandacaru','cactus',{cols:4,fl:'c7327b'});
 add('abobora_fantasma','vine',{fc:'e3e9f2',fc2:'95abb8',ridges:7});
 add('flor_lunar','flower',{kind:'disc',pc:'68a4ff',cc:'002469',ns:3,hr:3.4,sparks:1});
 add('flor_de_fogo','flower',{kind:'disc',pc:'fb330a',cc:'f8bc64',ns:3,hr:3.4,sparks:1});
 add('flor_de_cristal','flower',{kind:'disc',pc:'45dcfe',cc:'c0f5fb',ns:3,hr:3.4,sparks:1});
 add('trigo_dourado','cereal',{head:'ear',gc:'e0bb2f',n:9});
 add('maca_dourada','tree',{trunk:'876416',fc:'f2c32a'});
 add('arvore_do_dinheiro','tree',{trunk:'8e5a21',fc:'d89b1a'});
 add('mandragora','mandrake',{body:'bd9658'});
 add('planta_arco_iris','flower',{kind:'disc',pcs:['fc67c3','f2d030','5aa8f0'],cc:'fdfdfd',ns:3,hr:3.2,sparks:1});
 add('girassol_gigante','flower',{kind:'disc',pc:'fed52c',cc:'783605',hr:11,np:16,nl:7,thick:1,tilt:.6,lw:3,rcr:.5,lyspread:.9});
})();


/* malha indexada (4 vértices por face) com normais e cores em 8 bits, como a das árvores */
function vIdx(g){
  var P=[],N=[],C=[],I=[],sx=VNX,sz=VNZ,A=g.a,S=VU,nv=0;
  var F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  var Q=[[[.5,0,-.5],[.5,1,-.5],[.5,1,.5],[.5,0,.5]],[[-.5,0,.5],[-.5,1,.5],[-.5,1,-.5],[-.5,0,-.5]],[[-.5,1,-.5],[-.5,1,.5],[.5,1,.5],[.5,1,-.5]],[[-.5,0,.5],[-.5,0,-.5],[.5,0,-.5],[.5,0,.5]],[[.5,0,.5],[.5,1,.5],[-.5,1,.5],[-.5,0,.5]],[[-.5,0,-.5],[-.5,1,-.5],[.5,1,-.5],[.5,0,-.5]]];
  for(var y=0;y<VNY;y++)for(var z=0;z<sz;z++)for(var x=0;x<sx;x++){
    var v=A[(y*sz+z)*sx+x];if(!v)continue;var cr=Math.round((v>>16&255)*VK),cg=Math.round((v>>8&255)*VK),cb=Math.round((v&255)*VK);
    for(var f=0;f<6;f++){
      var nx=x+F[f][0],ny=y+F[f][1],nzz=z+F[f][2];
      if(f===3&&y===0)continue;
      if(nx>=0&&nx<sx&&ny>=0&&ny<VNY&&nzz>=0&&nzz<sz&&A[(ny*sz+nzz)*sx+nx])continue;
      var q=Q[f],wx=(x-VOX)*S,wy=y*S,wz=(z-VOX)*S;
      for(var k=0;k<4;k++){var c=q[k];P.push(wx+c[0]*S,wy+c[1]*S,wz+c[2]*S);N.push(F[f][0]*127,F[f][1]*127,F[f][2]*127);C.push(cr,cg,cb)}
      I.push(nv,nv+1,nv+2,nv,nv+2,nv+3);nv+=4;
    }
  }
  return {P:new Float32Array(P),N:new Int8Array(N),C:new Uint8Array(C),I:nv>65535?new Uint32Array(I):new Uint16Array(I)};
}
return {has:function(id){return !!(RECIPE[id]&&COLORS[id])},mesh:function(id,s){return vIdx(buildCrop(id,s))}};
})();
var VXM={},VXBAD={};
function vxGeo(id,fr){
  var k=id+'/'+fr,g=VXM[k];if(g)return g;
  var r=PVOX.mesh(id,fr);g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(r.P,3));
  g.setAttribute('normal',new THREE.BufferAttribute(r.N,3,true));
  g.setAttribute('color',new THREE.BufferAttribute(r.C,3,true));
  g.setIndex(new THREE.BufferAttribute(r.I,1));
  VXM[k]=g;return g;
}
var VXIC={},VXGL=null,VXQ=[],VXQT=0,BOOTING=false;
function vxTree(id){return typeof TREE!=='undefined'&&!!(TREE.TS&&TREE.TS[id])}
function vxLater(id){if(VXQ.indexOf(id)<0)VXQ.push(id);if(!VXQT)VXQT=setTimeout(vxStep,40)}
function vxStep(){
  VXQT=0;var id=VXQ.shift();
  if(id){
    var u=vxIconURL(id);
    if(u)try{Array.prototype.forEach.call(document.querySelectorAll('img[data-vxi="'+id+'"]'),function(im){var h=im.style.height;im.src=u;im.style.width=h;im.style.imageRendering='auto';im.removeAttribute('data-vxi')})}catch(e){}
  }
  if(VXQ.length)VXQT=setTimeout(vxStep,40);
}
function vxIconURL(id){
  if(id in VXIC)return VXIC[id];
  var u=null;try{u=vxIconRender(id)}catch(e){u=null}
  VXIC[id]=u;return u;
}
function vxIconParts(id){
  if(PVOX.has(id)&&!VXBAD[id])return [PVOX.mesh(id,4)];
  if(typeof TREE!=='undefined'&&TREE.TS&&TREE.TS[id]){
    var Q=TREE.parts(id,4);TREE.free();var out=[];
    [Q.body,Q.fruit].forEach(function(q){
      if(!q)return;
      if(q.I&&q.I.length){var n=q.N,c=q.C,N8=new Int8Array(n.length),C8=new Uint8Array(c.length),j;for(j=0;j<n.length;j++){N8[j]=Math.round(n[j]*127);C8[j]=Math.round(c[j]*255)}out.push({P:new Float32Array(q.P),N:N8,C:C8,I:new Uint32Array(q.I)});return}
      var g=q.g;if(g&&g.index&&g.attributes&&g.attributes.position)out.push({P:g.attributes.position.array,N:g.attributes.normal.array,C:g.attributes.color.array,I:g.index.array});
    });
    return out.length?out:null;
  }
  return null;
}
function vxIconRender(id,pp,YA,PA){
  var parts=pp||vxIconParts(id);if(VXGL===false||!parts)return null;
  var SZ=112;
  if(!VXGL){
    var cv=document.createElement('canvas');cv.width=cv.height=SZ;
    var gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true});
    if(!gl){VXGL=false;return null}
    function sh(t,src){var o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error('sh');return o}
    var pr=gl.createProgram();
    gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec3 position;attribute vec3 normal;attribute vec3 color;uniform mat4 VP;varying vec3 vc;void main(){vec3 L=normalize(vec3(6.,14.,3.));float d=max(dot(normalize(normal),L),0.);vc=color*(vec3(.75)+vec3(1.,.95,.82)*.7*d);gl_Position=VP*vec4(position,1.);}'));
    gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 vc;void main(){gl_FragColor=vec4(vc,1.);}'));
    gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){VXGL=false;return null}
    VXGL={cv:cv,gl:gl,pr:pr};
  }
  var G=VXGL,gl2=G.gl,pr2=G.pr;
  var yaw=(YA==null?45:YA)*Math.PI/180,pt=(PA==null?32.96:PA)*Math.PI/180;
  var R=[Math.cos(yaw),0,-Math.sin(yaw)],F=[-Math.sin(yaw)*Math.cos(pt),-Math.sin(pt),-Math.cos(yaw)*Math.cos(pt)];
  var U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]];if(U[1]<0)U=[-U[0],-U[1],-U[2]];
  var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,i;
  parts.forEach(function(m){var P=m.P;for(i=0;i<P.length;i+=3){var a=R[0]*P[i]+R[1]*P[i+1]+R[2]*P[i+2],b=U[0]*P[i]+U[1]*P[i+1]+U[2]*P[i+2];if(a<x0)x0=a;if(a>x1)x1=a;if(b<y0)y0=b;if(b>y1)y1=b}});
  if(!(x1>x0)||!(y1>y0))return null;
  var ppu=Math.min((SZ-8)/(x1-x0),(SZ-8)/(y1-y0)),k=ppu*2/SZ,cx=(x0+x1)/2,cy=(y0+y1)/2,dz=.1;
  var VP=new Float32Array([k*R[0],k*U[0],dz*F[0],0, k*R[1],k*U[1],dz*F[1],0, k*R[2],k*U[2],dz*F[2],0, -k*cx,-k*cy,0,1]);
  gl2.useProgram(pr2);gl2.viewport(0,0,SZ,SZ);gl2.enable(gl2.DEPTH_TEST);gl2.disable(gl2.CULL_FACE);
  gl2.clearColor(0,0,0,0);gl2.clear(gl2.COLOR_BUFFER_BIT|gl2.DEPTH_BUFFER_BIT);
  gl2.uniformMatrix4fv(gl2.getUniformLocation(pr2,'VP'),false,VP);
  var bufs=[];
  function at(n,arr,type,norm){var bf=gl2.createBuffer();bufs.push(bf);gl2.bindBuffer(gl2.ARRAY_BUFFER,bf);gl2.bufferData(gl2.ARRAY_BUFFER,arr,gl2.STATIC_DRAW);var l=gl2.getAttribLocation(pr2,n);gl2.enableVertexAttribArray(l);gl2.vertexAttribPointer(l,3,type,norm,0,0)}
  var u32=gl2.getExtension('OES_element_index_uint');
  parts.forEach(function(m){
    at('position',m.P,gl2.FLOAT,false);at('normal',m.N,gl2.BYTE,true);at('color',m.C,gl2.UNSIGNED_BYTE,true);
    var ib=gl2.createBuffer();bufs.push(ib);gl2.bindBuffer(gl2.ELEMENT_ARRAY_BUFFER,ib);gl2.bufferData(gl2.ELEMENT_ARRAY_BUFFER,m.I,gl2.STATIC_DRAW);
    var big=m.I instanceof Uint32Array;if(big&&!u32)return;
    gl2.drawElements(gl2.TRIANGLES,m.I.length,big?gl2.UNSIGNED_INT:gl2.UNSIGNED_SHORT,0);
  });
  var url=G.cv.toDataURL('image/png');
  bufs.forEach(function(bf){gl2.deleteBuffer(bf)});
  return url;
}
function vxPrune(){var n=0,k,used={};for(k in VXM)n++;if(n<=140)return;for(k in PM)if(PM[k].vk)used[PM[k].vk]=1;for(k in VXM)if(!used[k]){VXM[k].dispose();delete VXM[k]}}
/* Canteiro em voxel: terra em blocos com sulcos; 3 variações para não ficar tudo igual */
var PLG=[];
function plotBoxes(v){
  var a=[],n=10,u=.098,o=-n*u/2,rs=v*977+13,i,j,k;
  function rnd(){rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff}
  function bx(x0,x1,y0,y1,z0,z1,c){a.push(Math.round(x0*1000),Math.round(x1*1000),Math.round(y0*1000),Math.round(y1*1000),Math.round(z0*1000),Math.round(z1*1000),c,0,c,0)}
  var RID=[0x54341f,0x4c2e1b,0x5d3a24,0x442919],VAL=[0x28170c,0x301b0f,0x231409],RIM=[0x7a5233,0x70492e];
  bx(o+.01,-o-.01,0,.04,o+.01,-o-.01,0x2e1a0e);
  for(i=0;i<n;i++)for(j=0;j<n;j++){
    var x0=o+i*u,z0=o+j*u,edge=(i===0||j===0||i===n-1||j===n-1),val=(j%3===0);
    var top,c;
    if(val){top=.055;c=VAL[Math.floor(rnd()*VAL.length)]}
    else{top=.1+(rnd()<.22?.028:0)-(edge&&(i===0||i===n-1)?.022:0);c=RID[Math.floor(rnd()*RID.length)]}
    bx(x0,x0+u,.04,top,z0,z0+u,c);
  }
  for(k=0;k<3;k++){var pi=Math.floor(rnd()*n),pj=Math.floor(rnd()*n);if(pj%3===0)pj=(pj+1)%n;var px=o+pi*u+.025,pz=o+pj*u+.025;bx(px,px+.045,.1,.125,pz,pz+.045,0x7d786d)}
  return a;
}
function plotGeoV(v){return PLG[v]||(PLG[v]=voxGeo(plotBoxes(v),'plot'+v))}
var PLHI=null;
function plotHelpImg(){
  if(PLHI!==null)return PLHI;
  try{var r=voxArr(plotBoxes(0)),pp=[{P:new Float32Array(r.P),N:new Int8Array(r.N.map(function(x){return Math.round(x*127)})),C:new Uint8Array(r.C.map(function(x){return Math.round(x*255)})),I:new Uint16Array(r.I)}];PLHI=vxIconRender('plot',pp)||''}catch(e){PLHI=''}
  return PLHI;
}