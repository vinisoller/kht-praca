/* ===== Personagem 3D em voxel =====
   1 voxel = 1 px do quadro 1x do sprite = VXU unidades de mundo. y para cima, z para frente, x = lado direito do personagem
   (o modelo é espelhado em x ao gerar a malha, porque o mundo do three é destro e o personagem olha para +z).
   Esqueleto: tronco (quadril) > cabeça / braços (ombro > cotovelo); pernas (quadril > joelho > tornozelo).
   Roupas = recolorir voxels do corpo + camadas extras. Cabelos/chapéus = voxels na cabeça (ou na parte "pendurada" que balança). */
var VXU=.019,VXCM=.93,VXDEG=Math.PI/180;
var VXC={sk:[211,163,128],skd:[194,139,106],skdd:[176,120,92],skl:[236,190,158],uw:[195,187,169],uwd:[176,168,150],ft:[170,116,82],bt:[147,138,88],
  ew:[203,200,194],ep:[34,20,14],eg:[226,226,226],mo:[164,74,54],mof:[186,88,76],bl:[222,148,138],ls:[52,30,20],br:[78,46,28],gold:[182,154,66],wh:[240,240,240]};
function vxL(c,f){return [Math.min(255,Math.round(c[0]*f)),Math.min(255,Math.round(c[1]*f)),Math.min(255,Math.round(c[2]*f))]}
function vxK(x,y,z){return (x+48)|((y+8)<<7)|((z+48)<<14)}
function VxP(salt){this.v=new Map();this.salt=salt|0}
VxP.prototype.box=function(x0,x1,y0,y1,z0,z1,c){for(var x=x0;x<x1;x++)for(var y=y0;y<y1;y++)for(var z=z0;z<z1;z++)this.v.set(vxK(x,y,z),c)};
VxP.prototype.paint=function(x,y,z,c){var k=vxK(x,y,z);if(this.v.has(k))this.v.set(k,c)};
VxP.prototype.add=function(x,y,z,c){this.v.set(vxK(x,y,z),c)};
VxP.prototype.del=function(x,y,z){this.v.delete(vxK(x,y,z))};
VxP.prototype.has=function(x,y,z){return this.v.has(vxK(x,y,z))};
/* percorre os voxels: fn(x,y,z,cor) -> nova cor ou null (mantém) */
VxP.prototype.rc=function(fn){var s=this;this.v.forEach(function(c,k){var r=fn((k&127)-48,((k>>7)&127)-8,((k>>14)&127)-48,c);if(r)s.v.set(k,r)})};
VxP.prototype.each=function(fn){this.v.forEach(function(c,k){fn((k&127)-48,((k>>7)&127)-8,((k>>14)&127)-48,c)})};
/* engrossa: acrescenta 1 camada nos lados (x,z) dos voxels entre y0 e y1; nx=0 -> não cresce para o lado de dentro (x<0 / x>0 conforme side) */
VxP.prototype.inflate=function(y0,y1,c,keepIn){
  var s=this,add=[];
  this.each(function(x,y,z){if(y<y0||y>=y1)return;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){if(keepIn&&((keepIn>0&&d[0]<0)||(keepIn<0&&d[0]>0)))return;if(!s.has(x+d[0],y,z+d[1]))add.push([x+d[0],y,z+d[1]])})});
  add.forEach(function(a){s.add(a[0],a[1],a[2],c)});
};
VxP.prototype.ell=function(cx,cz,rx,rz,y0,y1,c){ // disco elíptico
  for(var y=y0;y<y1;y++)for(var x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++)for(var z=Math.floor(cz-rz);z<=Math.ceil(cz+rz);z++){var a=(x+.5-cx)/rx,b=(z+.5-cz)/rz;if(a*a+b*b<=1){var cc=typeof c==='function'?c(x,y,z):c;if(cc)this.v.set(vxK(x,y,z),cc)}}
};
VxP.prototype.dome=function(cx,cz,rx,rz,y0,h,c){ // meia elipsoide
  for(var y=y0;y<y0+h;y++){var t=(y+.5-y0)/h,k=Math.sqrt(Math.max(0,1-t*t));this.ell(cx,cz,rx*k+.5,rz*k+.5,y,y+1,typeof c==='function'?c:c)}
};
/* malha: só as faces expostas, cor por vértice com variação sutil por voxel, espelhada em x */
VxP.prototype.geo=function(){
  var P=[],N=[],C=[],I=[],nv=0,self=this;
  this.v.forEach(function(c,k){
    var x=(k&127)-48,y=((k>>7)&127)-8,z=((k>>14)&127)-48;
    var h=(Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791)^self.salt)&0xffff;
    var nz=(1+((h%1000)/1000-.5)*.05)*VXCM/255,r=c[0]*nz,g=c[1]*nz,b=c[2]*nz;
    for(var f=0;f<6;f++){
      var a=f>>1,s=(f&1)?-1:1,d=[0,0,0];d[a]=s;
      if(self.v.has(vxK(x+d[0],y+d[1],z+d[2])))continue;
      var sg=a===0?-s:s,m=[-x-1,y,z],ua=(a+1)%3,va=(a+2)%3,fv=m[a]+(sg>0?1:0),n=[0,0,0];n[a]=sg;
      var us=[m[ua],m[ua]+1,m[ua]+1,m[ua]],vs=[m[va],m[va],m[va]+1,m[va]+1],ord=sg<0?[3,2,1,0]:[0,1,2,3];
      for(var q=0;q<4;q++){var j=ord[q],p=[0,0,0],k2=1;p[a]=fv;p[ua]=us[j];p[va]=vs[j];P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);
        if(window.VXAO!==false){   /* oclusão nos cantos: vizinhos na frente da face (x espelhado no modelo) */
          var ou=(j===1||j===2)?1:0,ov=(j>=2)?1:0,du=ua===0?(ou?-1:1):(ou?1:-1),dv=va===0?(ov?-1:1):(ov?1:-1),b0=[x+d[0],y+d[1],z+d[2]],e1=[0,0,0],e2=[0,0,0];e1[ua]=du;e2[va]=dv;
          var s1=self.v.has(vxK(b0[0]+e1[0],b0[1]+e1[1],b0[2]+e1[2]))?1:0,s2=self.v.has(vxK(b0[0]+e2[0],b0[1]+e2[1],b0[2]+e2[2]))?1:0,
            cn=self.v.has(vxK(b0[0]+e1[0]+e2[0],b0[1]+e1[1]+e2[1],b0[2]+e1[2]+e2[2]))?1:0;k2=VXAOL[(s1&&s2)?3:s1+s2+cn]}
        C.push(r*k2,g*k2,b*k2)}
      I.push(nv,nv+1,nv+2,nv,nv+2,nv+3);nv+=4;
    }
  });
  var ge=new THREE.BufferGeometry();
  ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ge.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
  ge.setAttribute('color',new THREE.Float32BufferAttribute(C,3));ge.setIndex(I);
  return ge;
};
function vxHsh(a,b){return (Math.imul(a+7,2654435761)^Math.imul(b+13,40503))>>>0}

/* ---- roupas: cores medidas nos sprites ---- */
var VXI={
 camiseta_azul:{k:'sh',c:[50,102,186],c2:[66,130,238],sl:1},
 camisa_verde:{k:'sh',c:[50,114,62],c2:[66,146,78],sl:1,btn:[202,198,174]},
 camisa_xadrez_vermelha:{k:'sh',c:[170,50,42],c2:[114,26,26],sl:3,pat:'chk',btn:[206,198,174]},
 flanela_azul:{k:'sh',c:[46,90,138],c2:[26,50,90],sl:3,pat:'chk',btn:[200,200,200]},
 camisa_listrada:{k:'sh',c:[34,62,102],c2:[198,198,198],sl:3,pat:'str'},
 polo_amarela:{k:'sh',c:[230,182,46],c2:[250,214,90],sl:1,polo:1,btn:[210,198,154]},
 regata_branca:{k:'sh',c:[202,202,202],c2:[250,250,250],sl:0},
 calca_jeans:{k:'pa',c:[38,74,138],pk:[70,106,166],sm:[82,120,184],jn:1},
 bermuda_jeans:{k:'pa',c:[50,82,150],pk:[70,106,166],sm:[82,120,184],jn:1,sh:1},
 bermuda_caqui:{k:'pa',c:[170,150,114],pk:[186,170,130],sh:1},
 calca_verde:{k:'pa',c:[74,86,46],pk:[88,100,58]},
 calca_marrom:{k:'pa',c:[102,70,38],pk:[130,90,50]},
 tenis_branco:{k:'sp',c:[220,220,220],c2:[250,250,250],tr:[66,130,238],h:0},
 tenis_vermelho:{k:'sp',c:[206,50,42],c2:[250,250,250],tr:[170,42,38],h:0},
 botas_marrons:{k:'sp',c:[86,50,26],c2:[62,34,14],tr:[134,102,74],h:14},
 galochas_pretas:{k:'sp',c:[30,30,34],c2:[58,58,70],tr:[74,74,86],h:17,gr:1},
 macacao_jeans:{k:'mc',c:[38,74,138],pk:[70,106,166],btn:[182,154,66],sm:[82,120,184]},
 avental:{k:'av',c:[200,186,150],c2:[170,152,118]},
 capa_de_chuva_amarela:{k:'cs',c:[230,182,46],c2:[202,162,38],hem:20,hood:1,btn:[114,86,14],long:1,sl:3},
 casaco_inverno_azul:{k:'cs',c:[30,54,102],c2:[38,66,134],hem:36,btn:[182,154,66],trim:[194,194,202],sl:3},
 colete_marrom:{k:'cs',c:[114,74,34],c2:[86,54,26],hem:39,btn:[166,130,86],sl:0,vest:1},
 moletom_cinza:{k:'cs',c:[114,118,122],c2:[150,154,162],hem:37,hood:1,pocket:[90,94,98],sl:3},
 jaqueta_jeans:{k:'cs',c:[62,98,150],c2:[78,130,198],hem:38,btn:[182,154,66],sl:2,sm:[38,70,118]},
 cachecol_vermelho:{k:'sc',c:[198,50,44],c2:[240,240,240]},
 bandana_vermelha:{k:'bd',c:[162,42,38],c2:[220,220,220]},
 luvas_marrons:{k:'lv',c:[102,62,30]},
 luvas_brancas:{k:'lv',c:[236,236,236]},
 chapeu_palha_vermelho:{k:'ht',t:'palha',c:[238,202,110],c2:[254,230,146],b:[200,50,40]},
 chapeu_palha_azul:{k:'ht',t:'palha',c:[238,202,110],c2:[254,230,146],b:[60,100,190]},
 chapeu_sol_branco:{k:'ht',t:'sol',c:[250,250,240],c2:[238,234,218],b:[74,134,174]},
 chapeu_cowboy:{k:'ht',t:'cow',c:[146,98,46],c2:[170,120,64],b:[78,50,22]},
 bone_vermelho:{k:'ht',t:'bone',c:[218,54,46],c2:[170,42,34],b:[230,230,230]},
 boina_preta:{k:'ht',t:'boina',c:[42,42,50],c2:[64,64,76]},
 gorro_de_la:{k:'ht',t:'gorro',c:[50,130,82],c2:[38,102,62],b:[250,250,250]},
 capuz_amarelo:{k:'ht',t:'capuz',c:[254,206,50],c2:[202,162,38]},
 oculos_redondo:{k:'og',t:'r',c:[182,146,34],l:[174,194,202]},
 oculos_sol:{k:'og',t:'s',c:[22,22,26],l:[30,30,40]},
 camiseta_vermelha:{"k":"sh","c":[194,59,52],"c2":[232,90,80],"sl":1},
 camiseta_preta:{"k":"sh","c":[38,38,44],"c2":[60,60,70],"sl":1},
 camiseta_branca:{"k":"sh","c":[230,230,230],"c2":[255,255,255],"sl":1},
 camiseta_amarela:{"k":"sh","c":[232,185,46],"c2":[248,216,96],"sl":1},
 camiseta_rosa:{"k":"sh","c":[227,125,166],"c2":[244,163,194],"sl":1},
 regata_preta:{"k":"sh","c":[42,42,48],"c2":[60,60,70],"sl":0},
 regata_azul:{"k":"sh","c":[58,120,200],"c2":[90,150,224],"sl":0},
 camiseta_cenoura:{"k":"sh","c":[240,240,240],"c2":[255,255,255],"sl":1,"print":"carrot","pr":[[236,122,34],[74,154,60]]},
 camiseta_girassol:{"k":"sh","c":[74,143,208],"c2":[106,170,232],"sl":1,"print":"sun","pr":[[248,208,40],[106,68,32]]},
 camiseta_coracao:{"k":"sh","c":[244,240,240],"c2":[255,255,255],"sl":1,"print":"heart","pr":[[226,64,106]]},
 camiseta_estrela:{"k":"sh","c":[42,60,120],"c2":[60,80,152],"sl":1,"print":"star","pr":[[250,214,70]]},
 camiseta_kht:{"k":"sh","c":[62,142,72],"c2":[82,168,92],"sl":1,"print":"kht","pr":[[250,250,240]]},
 camisa_social_branca:{"k":"sh","c":[238,238,238],"c2":[216,216,216],"sl":3,"btn":[180,180,180],"collar":[250,250,250]},
 camisa_social_azul:{"k":"sh","c":[142,180,224],"c2":[122,160,204],"sl":3,"btn":[240,240,240],"collar":[168,200,238]},
 camisa_xadrez_verde:{"k":"sh","c":[58,122,70],"c2":[30,74,42],"sl":3,"pat":"chk","btn":[208,200,168]},
 camisa_xadrez_amarela:{"k":"sh","c":[216,168,56],"c2":[138,90,32],"sl":3,"pat":"chk","btn":[224,216,184]},
 camisa_jeans:{"k":"sh","c":[74,112,168],"c2":[56,88,140],"sl":3,"btn":[208,192,112],"pkt":1,"collar":[60,94,148]},
 camisa_havaiana:{"k":"sh","c":[44,140,168],"c2":[244,228,236],"c3":[244,160,48],"sl":1,"pat":"flr","collar":[244,228,236]},
 camisa_poa_vermelha:{"k":"sh","c":[200,58,58],"c2":[250,250,250],"sl":1,"pat":"dot"},
 camisa_listrada_vermelha:{"k":"sh","c":[184,48,48],"c2":[240,240,240],"sl":3,"pat":"str"},
 camisa_time_verde:{"k":"sh","c":[46,139,74],"c2":[244,244,244],"sl":1,"pat":"vst"},
 camisa_manga_laranja:{"k":"sh","c":[232,122,40],"c2":[248,154,72],"sl":3},
 blusa_lilas:{"k":"sh","c":[168,120,208],"c2":[200,160,232],"sl":1},
 calca_preta:{"k":"pa","c":[38,38,46],"pk":[58,58,70]},
 calca_cinza:{"k":"pa","c":[108,110,116],"pk":[132,134,140]},
 calca_vermelha:{"k":"pa","c":[176,58,58],"pk":[200,80,80]},
 calca_branca:{"k":"pa","c":[228,226,218],"pk":[242,240,232]},
 calca_jeans_clara:{"k":"pa","c":[106,146,200],"pk":[134,168,216],"sm":[160,188,228],"jn":1},
 calca_jeans_preta:{"k":"pa","c":[44,48,56],"pk":[68,72,79],"sm":[92,96,104],"jn":1},
 calca_cargo_verde:{"k":"pa","c":[90,106,60],"pk":[110,126,76],"cg":1},
 calca_cargo_bege:{"k":"pa","c":[176,154,112],"pk":[196,174,132],"cg":1},
 calca_xadrez:{"k":"pa","c":[58,58,74],"c2":[90,90,112],"pat":"chk","pk":[74,74,92]},
 calca_listrada:{"k":"pa","c":[70,80,110],"c2":[108,116,148],"pat":"vst","pk":[90,98,128]},
 calca_camuflada:{"k":"pa","c":[92,106,62],"c2":[60,74,40],"c3":[138,122,74],"pat":"cam","pk":[106,120,76]},
 calca_dobrada_azul:{"k":"pa","c":[62,110,176],"pk":[90,136,200],"cuff":[138,174,220]},
 shorts_jeans:{"k":"pa","c":[74,120,184],"pk":[106,146,204],"sm":[138,174,220],"jn":1,"sh":2},
 shorts_vermelho:{"k":"pa","c":[200,64,60],"pk":[216,90,84],"sh":2},
 shorts_esportivo:{"k":"pa","c":[46,92,176],"pk":[74,116,200],"side":[240,240,240],"sh":2},
 bermuda_verde:{"k":"pa","c":[90,122,68],"pk":[110,144,88],"sh":1},
 bermuda_cargo:{"k":"pa","c":[168,148,104],"pk":[188,168,124],"cg":1,"sh":1},
 bermuda_xadrez:{"k":"pa","c":[184,72,58],"c2":[122,42,32],"pat":"chk","pk":[200,90,76],"sh":1},
 saia_vermelha:{"k":"sk","c":[192,58,68],"c2":[160,42,52],"hem":29,"fl":0.5},
 saia_xadrez:{"k":"sk","c":[58,76,128],"c2":[42,53,96],"pat":"chk","hem":29,"fl":0.5,"trim":[42,53,96]},
 saia_jeans:{"k":"sk","c":[74,120,184],"c2":[56,96,142],"hem":30,"fl":0.3},
 saia_rodada_rosa:{"k":"sk","c":[232,144,176],"c2":[200,110,144],"hem":26,"fl":0.75},
 saia_floral:{"k":"sk","c":[106,168,96],"c2":[244,224,160],"c3":[240,128,144],"pat":"flr","hem":25,"fl":0.8,"trim":[74,136,68]},
 saia_plissada:{"k":"sk","c":[44,44,92],"c2":[68,68,124],"pat":"vst","hem":28,"fl":0.55,"pleat":1},
 tenis_verde:{"k":"sp","c":[58,140,84],"c2":[244,244,244],"tr":[30,90,50],"h":0,"lace":[244,244,244]},
 tenis_azul:{"k":"sp","c":[62,110,200],"c2":[244,244,244],"tr":[40,68,140],"h":0,"lace":[244,244,244]},
 tenis_preto:{"k":"sp","c":[42,42,48],"c2":[244,244,244],"tr":[26,26,30],"h":0,"lace":[208,208,208]},
 tenis_rosa:{"k":"sp","c":[240,140,180],"c2":[255,255,255],"tr":[200,94,136],"h":0,"lace":[255,255,255]},
 tenis_amarelo:{"k":"sp","c":[240,200,64],"c2":[255,255,255],"tr":[192,154,32],"h":0,"lace":[255,255,255]},
 sapato_social:{"k":"sp","c":[28,28,32],"c2":[16,16,20],"tr":[52,52,60],"h":0},
 sapatilha_rosa:{"k":"sp","c":[242,160,190],"c2":[216,120,152],"bal":1},
 sapatilha_vermelha:{"k":"sp","c":[200,60,72],"c2":[154,40,50],"bal":1},
 sandalia_marrom:{"k":"sp","c":[154,106,58],"c2":[122,76,38],"sd":1},
 sandalia_branca:{"k":"sp","c":[238,238,238],"c2":[207,207,207],"sd":1},
 chinelo_azul:{"k":"sp","c":[58,120,216],"c2":[232,232,232],"fl":1},
 chinelo_verde:{"k":"sp","c":[58,168,90],"c2":[232,232,232],"fl":1},
 bota_preta:{"k":"sp","c":[30,30,34],"c2":[18,18,22],"tr":[58,58,68],"h":17},
 bota_vaqueiro:{"k":"sp","c":[138,90,46],"c2":[90,56,24],"tr":[216,184,96],"h":15,"pt":1,"st":[216,184,96]},
 botina_amarela:{"k":"sp","c":[216,168,56],"c2":[90,74,48],"tr":[138,106,40],"h":9},
 botina_marrom:{"k":"sp","c":[122,74,40],"c2":[58,40,20],"tr":[164,120,72],"h":9},
 galocha_amarela:{"k":"sp","c":[240,200,48],"c2":[192,154,24],"tr":[255,230,128],"h":17,"gr":1},
 galocha_verde:{"k":"sp","c":[58,138,74],"c2":[38,96,47],"tr":[90,176,106],"h":17,"gr":1},
 galocha_vermelha:{"k":"sp","c":[200,58,58],"c2":[144,40,40],"tr":[232,90,90],"h":17,"gr":1},
 bota_neve:{"k":"sp","c":[232,232,240],"c2":[168,168,184],"tr":[255,255,255],"h":14,"gr":1},
 jardineira_verde:{"k":"mc","c":[76,122,66],"pk":[106,154,92],"btn":[216,192,96],"nojn":1},
 jardineira_vermelha:{"k":"mc","c":[184,60,60],"pk":[216,90,90],"btn":[216,192,96],"nojn":1},
 macacao_listrado:{"k":"mc","c":[46,74,120],"c2":[232,232,232],"pat":"vst","pk":[78,106,152],"btn":[216,192,96],"nojn":1},
 macacao_preto:{"k":"mc","c":[42,42,50],"pk":[68,68,78],"btn":[200,200,200],"nojn":1},
 jardineira_curta:{"k":"mc","c":[74,120,184],"pk":[106,146,204],"btn":[216,192,96],"sm":[138,174,220],"sh":1},
 macacao_amarelo:{"k":"mc","c":[232,184,48],"pk":[244,208,96],"btn":[138,106,24],"nojn":1},
 avental_xadrez:{"k":"av","c":[216,106,106],"c2":[244,234,228],"pat":"chk"},
 avental_chef:{"k":"av","c":[244,244,242],"c2":[216,216,212],"al":22},
 avental_couro:{"k":"av","c":[138,90,50],"c2":[106,64,32],"al":24},
 avental_rosa:{"k":"av","c":[244,168,192],"c2":[216,128,152]},
 vestido_florido:{"k":"dr","c":[244,232,200],"c2":[240,128,152],"c3":[120,184,104],"pat":"flr","sl":0,"hem":27,"fl":0.55},
 vestido_azul:{"k":"dr","c":[74,136,208],"c2":[46,92,160],"sl":0,"hem":27,"fl":0.5,"waist":[244,244,244]},
 vestido_poa:{"k":"dr","c":[200,52,60],"c2":[250,250,250],"pat":"dot","sl":1,"hem":27,"fl":0.6},
 vestido_verao:{"k":"dr","c":[240,200,64],"c2":[216,168,32],"sl":0,"hem":28,"fl":0.5,"waist":[255,255,255]},
 vestido_verde:{"k":"dr","c":[74,154,92],"c2":[46,112,64],"sl":1,"hem":25,"fl":0.75},
 vestido_festa:{"k":"dr","c":[106,60,152],"c2":[74,40,112],"sl":0,"hem":23,"fl":0.9,"waist":[232,196,64],"trim":[232,196,64]},
 vestido_branco:{"k":"dr","c":[244,242,238],"c2":[216,212,204],"sl":1,"hem":24,"fl":0.8},
 vestido_xadrez_rosa:{"k":"dr","c":[232,138,170],"c2":[244,208,220],"pat":"chk","sl":1,"hem":27,"fl":0.5},
 casaco_vermelho:{"k":"cs","c":[176,44,44],"c2":[200,64,64],"hem":36,"btn":[216,192,96],"trim":[232,232,232],"sl":3},
 jaqueta_couro:{"k":"cs","c":[38,38,44],"c2":[58,58,66],"hem":38,"zip":[200,200,208],"collar":[58,58,68],"sl":3},
 jaqueta_bomber:{"k":"cs","c":[74,106,58],"c2":[90,124,72],"hem":38,"zip":[232,122,40],"trim":[46,68,38],"sl":3},
 colete_jeans:{"k":"cs","c":[74,112,168],"c2":[90,132,188],"hem":39,"btn":[216,192,96],"sl":0,"vest":1},
 colete_refletivo:{"k":"cs","c":[240,138,32],"c2":[232,232,232],"pat":"band","hem":39,"sl":0,"vest":1},
 colete_acolchoado:{"k":"cs","c":[58,90,154],"c2":[46,74,128],"pat":"quilt","hem":38,"sl":0,"vest":1},
 cardigan_bege:{"k":"cs","c":[200,176,144],"c2":[168,144,112],"hem":36,"btn":[106,74,48],"open":1,"sl":3},
 cardigan_rosa:{"k":"cs","c":[232,160,184],"c2":[200,120,152],"hem":36,"btn":[244,240,232],"open":1,"sl":3},
 sobretudo_cinza:{"k":"cs","c":[85,87,94],"c2":[106,108,116],"hem":22,"long":1,"btn":[42,42,48],"collar":[67,69,75],"sl":3},
 sobretudo_bege:{"k":"cs","c":[184,162,124],"c2":[204,184,148],"hem":22,"long":1,"btn":[106,80,48],"collar":[160,138,102],"sl":3},
 jaleco_branco:{"k":"cs","c":[240,240,240],"c2":[208,208,212],"hem":24,"long":1,"btn":[176,176,184],"pocket":[220,220,224],"sl":3},
 casaco_lenhador:{"k":"cs","c":[176,58,48],"c2":[38,38,42],"pat":"chk","hem":37,"btn":[64,64,64],"sl":3},
 moletom_azul:{"k":"cs","c":[58,100,176],"c2":[76,124,200],"hem":37,"hood":1,"pocket":[44,76,136],"sl":3},
 moletom_vermelho:{"k":"cs","c":[184,58,58],"c2":[208,80,80],"hem":37,"hood":1,"pocket":[138,42,42],"sl":3},
 moletom_verde:{"k":"cs","c":[62,138,82],"c2":[84,164,104],"hem":37,"hood":1,"pocket":[44,106,60],"sl":3},
 corta_vento_amarelo:{"k":"cs","c":[240,200,48],"c2":[216,174,24],"hem":38,"zip":[248,248,248],"hood":1,"sl":3},
 casaco_pelucia:{"k":"cs","c":[240,236,228],"c2":[216,208,196],"hem":36,"fur":[255,255,255],"btn":[184,168,144],"sl":3,"trim":[255,255,255]},
 cachecol_azul:{"k":"sc","c":[46,92,176],"c2":[240,240,240]},
 cachecol_verde:{"k":"sc","c":[46,122,74],"c2":[232,224,192]},
 cachecol_amarelo:{"k":"sc","c":[232,184,48],"c2":[138,90,32]},
 cachecol_cinza:{"k":"sc","c":[122,124,132],"c2":[176,178,184]},
 bandana_azul:{"k":"bd","c":[46,92,176],"c2":[232,232,232]},
 bandana_preta:{"k":"bd","c":[38,38,42],"c2":[208,208,208]},
 bandana_verde:{"k":"bd","c":[58,122,70],"c2":[232,232,208]},
 gravata_vermelha:{"k":"gv","c":[176,42,52],"c2":[138,30,40]},
 gravata_azul:{"k":"gv","c":[46,76,152],"c2":[30,52,112]},
 gravata_listrada:{"k":"gv","c":[40,50,92],"c2":[216,176,64],"str":1},
 borboleta_preta:{"k":"bw","c":[30,30,34],"c2":[52,52,58]},
 borboleta_vermelha:{"k":"bw","c":[192,48,58],"c2":[138,32,40]},
 colar_flores:{"k":"cl","c":[240,106,144],"c2":[248,208,64],"c3":[248,248,240]},
 colar_dourado:{"k":"ch","c":[216,184,64],"c2":[224,72,88]},
 colar_perolas:{"k":"ch","c":[244,240,232],"c2":[232,228,216],"pearl":1},
 luvas_pretas:{"k":"lv","c":[38,38,42]},
 luvas_amarelas:{"k":"lv","c":[240,208,48],"cuff":[232,184,32]},
 luvas_vermelhas:{"k":"lv","c":[184,58,58]},
 luvas_la:{"k":"lv","c":[232,224,208],"cuff":[184,58,58]},
 luvas_longas_brancas:{"k":"lv","c":[244,244,244],"long":1},
 luvas_longas_pretas:{"k":"lv","c":[38,38,42],"long":1},
 luvas_trabalho:{"k":"lv","c":[176,178,184],"cuff":[216,176,48]},
 oculos_quadrado:{"k":"og","t":"q","c":[38,38,44],"l":[176,200,216]},
 oculos_quadrado_vermelho:{"k":"og","t":"q","c":[192,58,58],"l":[200,216,224]},
 oculos_aviador:{"k":"og","t":"a","c":[216,184,64],"l":[58,74,90]},
 oculos_coracao:{"k":"og","t":"h","c":[224,72,120],"l":[248,176,200]},
 oculos_sol_redondo:{"k":"og","t":"r","c":[216,184,64],"l":[42,42,54]},
 oculos_esportivo:{"k":"og","t":"w","c":[232,106,32],"l":[58,58,74]},
 oculos_protecao:{"k":"og","t":"g","c":[106,138,154],"l":[208,232,240],"c2":[58,58,64]},
 tapa_olho:{"k":"og","t":"e","c":[30,30,34],"l":[30,30,34]},
 mascara_heroi:{"k":"og","t":"m","c":[200,58,58],"l":[200,58,58]},
 chapeu_pescador:{"k":"ht","t":"bucket","c":[200,184,144],"c2":[176,160,120],"b":[122,106,72]},
 chapeu_pescador_verde:{"k":"ht","t":"bucket","c":[90,122,74],"c2":[70,98,58],"b":[46,68,38]},
 cartola_preta:{"k":"ht","t":"cart","c":[30,30,36],"c2":[52,52,60],"b":[138,30,40]},
 chapeu_chef:{"k":"ht","t":"chef","c":[246,246,244],"c2":[220,220,216]},
 viseira_branca:{"k":"ht","t":"viseira","c":[244,244,244],"c2":[224,224,224]},
 viseira_azul:{"k":"ht","t":"viseira","c":[58,104,192],"c2":[42,78,152]},
 coroa_flores:{"k":"ht","t":"flores","c":[244,208,72],"c2":[246,244,238],"b":[240,138,176]},
 orelhas_gato:{"k":"ht","t":"orelhas","an":"gato","c":[46,46,52],"c2":[240,160,184]},
 orelhas_coelho:{"k":"ht","t":"orelhas","an":"coelho","c":[244,244,244],"c2":[240,160,184]},
 orelhas_urso:{"k":"ht","t":"orelhas","an":"urso","c":[138,90,48],"c2":[200,152,112]},
 orelhas_raposa:{"k":"ht","t":"orelhas","an":"raposa","c":[232,120,42],"c2":[244,240,232]},
 laco_vermelho:{"k":"ht","t":"laco","c":[200,48,64],"c2":[160,32,48]},
 laco_rosa:{"k":"ht","t":"laco","c":[240,144,184],"c2":[208,104,144]},
 bone_azul:{"k":"ht","t":"bone","c":[46,92,176],"c2":[34,68,136],"b":[240,240,240]},
 bone_verde:{"k":"ht","t":"bone","c":[58,138,74],"c2":[38,96,47],"b":[240,240,240]},
 bone_preto:{"k":"ht","t":"bone","c":[38,38,44],"c2":[24,24,28],"b":[216,184,64]},
 bone_virado:{"k":"ht","t":"bone","rev":1,"c":[232,160,32],"c2":[184,122,16],"b":[240,240,240]},
 gorro_vermelho:{"k":"ht","t":"gorro","c":[184,58,58],"c2":[144,42,42],"b":[244,244,244]},
 gorro_listrado:{"k":"ht","t":"gorro","hs":1,"c":[232,224,208],"c2":[58,90,154],"b":[232,184,48]},
 gorro_cinza:{"k":"ht","t":"gorro","c":[122,124,132],"c2":[98,100,108],"b":[176,178,184]},
 chapeu_vaqueiro_preto:{"k":"ht","t":"cow","c":[38,38,44],"c2":[58,58,68],"b":[200,160,64]},
 chapeu_vaqueiro_branco:{"k":"ht","t":"cow","c":[232,224,200],"c2":[244,240,224],"b":[138,106,58]},
 boina_vermelha:{"k":"ht","t":"boina","c":[184,58,58],"c2":[216,90,90]},
 boina_bege:{"k":"ht","t":"boina","c":[200,176,140],"c2":[220,200,164]},
 chapeu_palha_verde:{"k":"ht","t":"palha","c":[238,202,110],"c2":[254,230,146],"b":[58,138,74]},
 chapeu_palha_rosa:{"k":"ht","t":"palha","c":[238,202,110],"c2":[254,230,146],"b":[240,138,176]},
 chapeu_panama:{"k":"ht","t":"sol","c":[240,230,200],"c2":[224,212,176],"b":[42,42,48]},
 capacete_obra:{"k":"ht","t":"hard","c":[240,200,48],"c2":[216,174,24]},
 chapeu_marinheiro:{"k":"ht","t":"sailor","c":[244,244,244],"c2":[224,224,224],"b":[46,62,120]},
 chapeu_festa:{"k":"ht","t":"festa","c":[232,90,154],"c2":[74,176,232],"b":[248,216,64]},
 chapeu_bruxa:{"k":"ht","t":"bruxa","c":[42,34,48],"c2":[62,50,72],"b":[138,74,176]},
 gorro_natal:{"k":"ht","t":"noel","c":[196,42,42],"c2":[248,248,248]},
 bandana_cabeca_vermelha:{"k":"ht","t":"bandana","c":[192,58,58],"c2":[240,240,240]},
 bandana_cabeca_azul:{"k":"ht","t":"bandana","c":[46,92,176],"c2":[240,240,240]},
 faixa_esportiva:{"k":"ht","t":"faixa","c":[232,232,232],"c2":[200,58,58]},
 fones_ouvido:{"k":"ht","t":"fone","c":[38,38,44],"c2":[216,58,58]},
 aureola:{"k":"ht","t":"aureola","c":[248,216,96]},
 antenas_abelha:{"k":"ht","t":"antena","c":[38,38,44],"c2":[240,200,48]},
 mochila_marrom:{"k":"bk","t":"bp","c":[138,90,50],"c2":[106,64,34],"st":[216,176,96]},
 mochila_verde:{"k":"bk","t":"bp","c":[74,106,58],"c2":[52,80,42],"st":[200,192,128]},
 mochila_azul:{"k":"bk","t":"bp","c":[46,92,176],"c2":[232,184,48],"st":[240,240,240]},
 mochila_aventura:{"k":"bk","t":"bp","big":1,"c":[160,72,42],"c2":[106,46,24],"st":[232,192,96],"roll":[90,122,74]},
 cesto_colheita:{"k":"bk","t":"basket","c":[200,160,96],"c2":[168,128,62],"veg":"carrot","vc":[[236,122,34],[74,154,60]]},
 cesto_flores:{"k":"bk","t":"basket","c":[216,176,112],"c2":[184,140,76],"veg":"flowers"},
 mochila_cenoura:{"k":"bk","t":"carrotbp","c":[236,122,34],"c2":[200,94,20],"leaf":[74,154,60]},
 capa_vermelha:{"k":"bk","t":"cape","c":[200,40,58],"c2":[232,80,96],"clasp":[232,196,64],"hem":34},
 capa_azul:{"k":"bk","t":"cape","c":[42,58,138],"c2":[62,80,168],"clasp":[232,232,240],"hem":34},
 capa_preta:{"k":"bk","t":"cape","c":[38,34,46],"c2":[138,30,40],"clasp":[200,200,208],"hem":32},
 asas_fada:{"k":"bk","t":"wings","ws":"fairy","c":[190,232,244],"c2":[120,184,216]},
 asas_borboleta:{"k":"bk","t":"wings","ws":"butterfly","c":[240,136,58],"c2":[38,34,46]},
 asas_anjo:{"k":"bk","t":"wings","ws":"angel","c":[250,250,250],"c2":[216,216,224]},
 asas_abelha:{"k":"bk","t":"wings","ws":"fairy","c":[244,240,208],"c2":[200,184,112]},
 cinto_couro:{"k":"bt","t":"couro","c":[106,68,36],"buckle":[216,176,64]},
 cinto_preto:{"k":"bt","t":"couro","c":[38,38,42],"buckle":[200,200,208]},
 cinto_ferramentas:{"k":"bt","t":"ferr","c":[122,78,42],"c2":[90,56,24],"buckle":[216,176,64]},
 faixa_vermelha:{"k":"bt","t":"faixa","c":[192,58,58],"c2":[144,40,40]},
 faixa_azul:{"k":"bt","t":"faixa","c":[46,92,176],"c2":[30,68,136]},
 suspensorio_vermelho:{"k":"bt","t":"susp","c":[184,58,58],"clip":[216,176,64]},
 suspensorio_preto:{"k":"bt","t":"susp","c":[38,38,44],"clip":[200,200,208]},
 avental_garcom:{"k":"bt","t":"avc","c":[38,38,44],"c2":[62,62,72]}
};
/* ---- cabelo ---- */
function vxHairShell(h,HC,HT,f,zf,nape){
  h.rc(function(x,y,z){return y>=77?HC:null});
  (f?[-10,-9,9,2,3]:[-10,-9,-8,4,5]).forEach(function(x){h.add(x,76,zf,HC)});
  for(var y=81;y<86;y++)for(var x=-12;x<12;x++)for(var z=-11;z<11;z++)h.add(x,y,z,y===85?HT:HC);
  for(y=71;y<81;y++)for(z=-11;z<11;z++)[-12,-11,10,11].forEach(function(x){h.add(x,y,z,HC)});
  for(y=61;y<81;y++)for(x=-12;x<12;x++)for(z=-11;z<-9;z++)h.add(x,y,z,HC);
  if(nape){
    for(y=55;y<61;y++)for(x=-9;x<9;x++)for(z=-11;z<-8;z++)h.add(x,y,z,HC);
    for(y=61;y<71;y++)[-12,-11,10,11].forEach(function(x){for(var z=-11;z<-6;z++)h.add(x,y,z,HC)});
  }
}
/* cabelo pendurado (balança com a cabeça): lado e costas até 'bot' */
function vxHang(hl,HC,bot,sideZ,stripes){
  for(var xi=0;xi<3;xi++)[10+xi,-13+xi].forEach(function(x){
    for(var y=62;y<81;y++)for(var z=-11;z<8;z++)if(y>=71||z<sideZ)hl.add(x,y,z,HC);
    var bt=bot+(vxHsh(x,xi)%3);
    for(y=bt;y<62;y++)for(z=-12;z<-4;z++)hl.add(x,y,z,HC);
  });
  for(var x=-10;x<10;x++){var bt=bot-1+(vxHsh(x,99)%3);for(var y=bt;y<81;y++)for(var z=-12;z<-9;z++)hl.add(x,y,z,HC)}
  if(stripes){
    var LI=vxL(HC,1.18),DK=vxL(HC,.82);
    for(x=-10;x<10;x++){
      [56,57,58].forEach(function(y){for(var z=-12;z<-9;z++)hl.paint(x,y,z,LI)});
      [66,67,68,69,70,48,49,50].forEach(function(y){for(var z=-12;z<-9;z++)hl.paint(x,y,z,DK)});
    }
  }
}

/* ---- penteados novos ---- */
function vxMix(a,b,t){return [Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t)]}
function vxBall(h,cx,cy,cz,rx,ry,rz,fn){
  for(var y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(var x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++)for(var z=Math.floor(cz-rz);z<=Math.ceil(cz+rz);z++){
    var a=(x+.5-cx)/rx,b=(y+.5-cy)/ry,c=(z+.5-cz)/rz;if(a*a+b*b+c*c<=1){var cc=typeof fn==='function'?fn(x,y,z):fn;if(cc)h.add(x,y,z,cc)}}
}
/* tubo ao longo de uma linha quebrada [[x,y,z],...], raio r0 -> r1 */
function vxTube(h,pts,r0,r1,fn){
  var tot=0,i;for(i=1;i<pts.length;i++)tot+=Math.max(Math.abs(pts[i][0]-pts[i-1][0]),Math.abs(pts[i][1]-pts[i-1][1]),Math.abs(pts[i][2]-pts[i-1][2]));
  var done=0;
  for(i=1;i<pts.length;i++){
    var a=pts[i-1],b=pts[i],n=Math.max(1,Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2])));
    for(var s=0;s<=n;s++){
      var u=(done+s)/Math.max(1,tot),r=r0+(r1-r0)*u,cx=a[0]+(b[0]-a[0])*s/n,cy=a[1]+(b[1]-a[1])*s/n,cz=a[2]+(b[2]-a[2])*s/n;
      vxBall(h,cx,cy,cz,r,r,r,function(x,y,z){return fn(x,y,z,u)});
    }
    done+=n;
  }
}
function vxWave(hl,fn){var a=[];hl.each(function(x,y,z,c){a.push([x,y,z,c])});hl.v.clear();a.forEach(function(p){var d=fn(p[0],p[1],p[2]);hl.add(p[0]+d[0],p[1],p[2]+d[1],p[3])})}
/* laterais e nuca raspadas (barbeado degradê) */
function vxStubble(h,HC){
  var sk=VXC.sk;
  h.rc(function(x,y,z){
    if(y<66)return null;
    if(!(x===-10||x===9||z===-9))return null;
    return y>=75?vxMix(sk,HC,.82):(y>=71?vxMix(sk,HC,.58):vxMix(sk,HC,.3));
  });
}
var HNEW=['ondulado','trancao','rabo_alto','coques','afro','dreads','undercut','pompadour','mullet','espetado','tigela','rabos_duplos','cachos','assimetrico','boxeadoras','coque_baixo'];
function vxHairNew(h,hl,hr,f,zf,tz){
  var HC=hr.c,HT=vxL(HC,1.06),DK=vxL(HC,.8),LI=vxL(HC,1.2),s=hr.s,PK=[222,100,150],x,y,z;
  if(HNEW.indexOf(s)<0)return false;
  if(s==='ondulado'){
    vxHairShell(h,HC,HT,f,zf,false);vxHang(hl,HC,47,2,false);
    vxWave(hl,function(x,y,z){
      var dx=0,dz=0;
      if(y<62&&Math.abs(x)>=10)dx=Math.round(2.4*Math.sin(y*.45))*(x>0?1:-1);
      if(y<62&&z<-9&&Math.abs(x)<10)dz=Math.round(1.8*Math.sin(y*.5+x*.3));
      return [dx,dz]});
    hl.rc(function(x,y,z){return (y<62&&((y+(x>>1))%6===0))?LI:null});
    return true;
  }
  if(s==='trancao'){
    vxHairShell(h,HC,HT,f,zf,false);
    for(y=80;y>=33;y--){
      var w=y>66?6:(y<44?4:6),x0=-(w>>1);
      for(x=x0;x<x0+w;x++)for(z=-14;z<-10;z++)hl.add(x,y,z,((((y>>1)+x)&1)?HC:DK));
    }
    hl.box(-3,3,32,36,-14,-10,PK);
    return true;
  }
  if(s==='rabo_alto'){
    vxHairShell(h,HC,HT,f,zf,false);
    h.box(-3,3,83,87,-13,-9,PK);
    vxTube(hl,[[0,86,-11],[0,90,-14],[0,91,-18],[0,89,-22],[0,85,-25],[0,79,-26],[0,72,-26],[0,64,-24]],3.4,2,function(x,y,z,u){return ((y+z)>>1)&1?LI:HC});
    return true;
  }
  if(s==='coques'){
    vxHairShell(h,HC,HT,f,zf,false);
    [1,-1].forEach(function(sx){
      h.box(sx>0?5:-10,sx>0?10:-5,85,88,-3,3,PK);
      vxBall(h,sx*7.5,91,0,5,4.6,5,function(x,y,z){return (x+y+z)%7===0?LI:(y>93?HT:HC)});
    });
    return true;
  }
  if(s==='afro'){
    h.rc(function(x,y,z){return y>=77?HC:null});
    for(y=62;y<96;y++)for(x=-18;x<18;x++)for(z=-18;z<17;z++){
      var a=x+.5,b=(y-79)*1.02,c=z+.5,nn=(vxHsh(x*3+y,z)%100)/100;
      var d=Math.sqrt(a*a/(17*17)+b*b/(16.5*16.5)+c*c/(17*17));
      if(d<=1+(nn-.5)*.12&&!(z>=8&&y<78&&Math.abs(x)<10)&&!h.has(x,y,z))h.add(x,y,z,(vxHsh(x,y+z)%5)===0?LI:(y>88?HT:HC));
      else if(d<=1+(nn-.5)*.12&&y>=77&&h.has(x,y,z))h.add(x,y,z,HC);
    }
    return true;
  }
  if(s==='dreads'){
    vxHairShell(h,HC,HT,f,zf,false);
    var pos=[];for(x=-11;x<=9;x+=4)pos.push([x,-12]);
    [-9,-6].forEach(function(zz){pos.push([-14,zz]);pos.push([11,zz])});
    pos.forEach(function(p){
      var bot=80-(30+(vxHsh(p[0],p[1])%14));
      for(y=bot;y<80;y++)hl.box(p[0],p[0]+3,y,y+1,p[1],p[1]+3,((y>>2)&1)?HC:DK);
      hl.box(p[0],p[0]+3,bot,bot+2,p[1],p[1]+3,HT);
    });
    return true;
  }
  if(s==='undercut'){
    h.rc(function(x,y,z){return y>=78?HC:null});vxStubble(h,HC);
    for(y=81;y<87;y++)for(x=-8;x<8;x++)for(z=-9;z<10;z++)h.add(x,y,z,y===86?HT:HC);
    for(y=86;y<89;y++)for(x=-7;x<7;x++)for(z=1+(y-86)*2;z<13;z++)h.add(x,y,z,y===88?LI:HC);
    return true;
  }
  if(s==='pompadour'){
    h.rc(function(x,y,z){return y>=78?HC:null});vxStubble(h,HC);
    for(y=81;y<93;y++){var k=y-81,zmin=-9+Math.floor(k*.5),zmax=10+Math.floor(k*1.1),x0=y>=89?-7:-8,x1=y>=89?7:8;
      for(x=x0;x<x1;x++)for(z=zmin;z<=zmax;z++)h.add(x,y,z,y===92?HT:(z===zmax?LI:(z<zmin+2?DK:HC)))}
    return true;
  }
  if(s==='mullet'){
    vxHairShell(h,HC,HT,f,zf,false);
    var dl=[];h.each(function(x,y,z){if(y>=71&&y<75&&(x<-11||x>10)&&z>-4)dl.push([x,y,z])});dl.forEach(function(d){h.del(d[0],d[1],d[2])});
    for(x=-11;x<11;x++){var bt=49+(vxHsh(x,5)%5);for(y=bt;y<81;y++)for(z=-13;z<-9;z++)hl.add(x,y,z,(y<62&&((y+x)%6===0))?LI:HC)}
    [-13,11].forEach(function(x0){for(y=60;y<76;y++)for(z=-11;z<-4;z++)hl.box(x0,x0+2,y,y+1,z,z+1,HC)});
    return true;
  }
  if(s==='espetado'){
    h.rc(function(x,y,z){return y>=77?HC:((y>=69&&(x===-10||x===9||z===-9))?vxL(HC,.9):null)});
    for(y=81;y<83;y++)for(x=-11;x<11;x++)for(z=-10;z<10;z++)h.add(x,y,z,HC);
    for(var gx=-9;gx<=9;gx+=4)for(var gz=-9;gz<=9;gz+=4){
      var hh=5+(vxHsh(gx+3,gz+9)%4),ox=gx<0?-1:1,oz=gz<-4?-1:(gz>4?1:0);
      for(var l=0;l<hh;l++){
        var sz=l<hh*.4?3:(l<hh*.75?2:1),sx=gx+Math.round(ox*l*.28),sz2=gz+Math.round(oz*l*.28);
        for(var i=0;i<sz;i++)for(var j=0;j<sz;j++)h.add(sx+i-(sz>>1),83+l,sz2+j-(sz>>1),l>=hh-2?HT:HC);
      }
    }
    return true;
  }
  if(s==='tigela'){
    vxHairShell(h,HC,HT,f,zf,false);
    for(y=66;y<71;y++)for(z=-11;z<9;z++)[-12,-11,10,11].forEach(function(x){h.add(x,y,z,y===66?DK:HC)});
    return true;
  }
  if(s==='rabos_duplos'){
    vxHairShell(h,HC,HT,f,zf,false);
    [1,-1].forEach(function(sx){
      h.box(sx>0?6:-10,sx>0?10:-6,84,87,-2,3,PK);
      vxTube(hl,[[sx*8,87,0],[sx*12,91,-1],[sx*16,89,-2],[sx*18,83,-3],[sx*18,76,-5],[sx*17,67,-7],[sx*16,57,-8]],3,1.8,function(x,y,z,u){return ((y+x)>>1)&1?LI:HC});
    });
    return true;
  }
  if(s==='cachos'){
    h.rc(function(x,y,z){return y>=77?HC:null});
    for(y=64;y<91;y++)for(x=-15;x<15;x++)for(z=-14;z<14;z++){
      var a=x+.5,b=(y-77)*1.18,c=(z+.5+1),nn=(vxHsh(x*3+y,z)%100)/100;
      var d=Math.sqrt(a*a/(14*14)+b*b/(13.5*13.5)+c*c/(13.5*13.5));
      if(d<=1+(nn-.5)*.16&&!(z>=8&&y<78&&Math.abs(x)<10)&&!h.has(x,y,z))h.add(x,y,z,(vxHsh(x,y+z)%5)===0?LI:(y>86?HT:HC));
      else if(d<=1+(nn-.5)*.16&&y>=77&&h.has(x,y,z))h.add(x,y,z,HC);
    }
    for(y=54;y<68;y+=4)for(x=-12;x<=10;x+=4){var jy=y+(vxHsh(x,y)%3)-1;vxBall(hl,x+1,jy,-12,3.3,3.3,3.3,function(xx,yy,zz){return ((xx+yy*2+zz)%7===0)?LI:HC})}
    for(y=56;y<68;y+=4)[-14,12].forEach(function(sx){[-9,-5].forEach(function(zz){vxBall(hl,sx,y,zz,3,3,3,function(xx,yy,zz2){return ((xx+yy+zz2)%6===0)?LI:HC})})});
    return true;
  }
  if(s==='assimetrico'){
    h.rc(function(x,y,z){return y>=77?HC:null});
    vxHairShell(h,HC,HT,f,zf,false);
    for(x=-10;x<10;x++){var ym2=x<-6?75:(x<-2?76:77);for(y=ym2;y<77;y++)h.add(x,y,zf,HC)}
    for(x=-12;x<12;x++)for(z=-12;z<-9;z++){var bt=51+Math.round((x+12)*.5);for(y=bt;y<62;y++)hl.add(x,y,z,y===bt?DK:HC)}
    for(y=51;y<72;y++)for(z=-12;z<-3;z++)[-13,-12].forEach(function(x){if(y>=62||z<-4)hl.add(x,y,z,HC)});
    for(y=64;y<72;y++)for(z=-12;z<-3;z++)[10,11,12].forEach(function(x){hl.add(x,y,z,HC)});
    return true;
  }
  if(s==='boxeadoras'){
    h.rc(function(x,y,z){return y>=78?HC:null});vxStubble(h,HC);
    for(y=81;y<83;y++)for(x=-9;x<9;x++)for(z=-9;z<10;z++)h.add(x,y,z,(((x+9)%3)===0)?DK:HC);
    [-6,3].forEach(function(bx){
      for(y=80;y>=36;y--)for(var xx=bx;xx<bx+3;xx++)for(z=-13;z<-9;z++)hl.add(xx,y,z,(((y>>1)+xx)&1)?HC:DK);
      hl.box(bx,bx+3,34,38,-13,-9,[236,236,236]);
    });
    return true;
  }
  if(s==='coque_baixo'){
    vxHairShell(h,HC,HT,f,zf,false);
    vxBall(hl,0,69,-16,6.4,5.6,5.4,function(x,y,z){return ((x+y*2+z)%7===0)?LI:((y+z)%5===0?DK:HC)});
    hl.box(-6,6,68,70,-21,-11,PK);
    return true;
  }
  return false;
}

function vxHair(h,hl,hr,f,zf,tz){
  var HC=hr.c,HT=vxL(HC,1.06),DK=vxL(HC,.8),LI=vxL(HC,1.2),s=hr.s;
  if(s==='careca')return;
  if(vxHairNew(h,hl,hr,f,zf,tz))return;
  if(s==='raspado'){h.rc(function(x,y,z){return y>=77?HC:null});h.box(-10,10,81,82,-9,11,HT);
    for(var y=71;y<81;y++){for(var z=-9;z<-4;z++){h.add(-10,y,z,HC);h.add(9,y,z,HC)}}for(y=64;y<81;y++)for(var x=-10;x<10;x++)h.add(x,y,-10,HC);return}
  if(s==='moicano'){
    h.rc(function(x,y,z){return y>=79?DK:null});h.box(-10,10,81,82,-9,11,DK);
    for(var z=-11;z<10;z++){var top=92-Math.max(0,(z+11)>14?(z+11-14)*.9:0)|0;for(var x=-3;x<3;x++)for(var y=82;y<top;y++)h.add(x,y,z,y===top-1?LI:HC)}
    for(y=62;y<80;y++)for(x=-3;x<3;x++)for(z=-11;z<-9;z++)h.add(x,y,z,HC);return}
  if(s==='cacheado'){
    h.rc(function(x,y,z){return y>=77?HC:null});
    for(var y=64;y<91;y++)for(var x=-15;x<15;x++)for(var z=-14;z<14;z++){
      var a=x+.5,b=(y-77)*1.18,c=(z+.5+1)*1.0,nn=(vxHsh(x*3+y,z)%100)/100;
      var d=Math.sqrt(a*a/(14*14)+b*b/(13.5*13.5)+c*c/(13.5*13.5));
      if(d<=1+(nn-.5)*.16&&!(z>=8&&y<78&&Math.abs(x)<10)&&!h.has(x,y,z))h.add(x,y,z,(vxHsh(x,y+z)%5)===0?LI:(y>86?HT:HC));
      else if(d<=1+(nn-.5)*.16&&y>=77&&h.has(x,y,z))h.add(x,y,z,HC)}
    return}
  vxHairShell(h,HC,HT,f,zf,s==='curto');
  if(s==='longo')vxHang(hl,HC,45,2,true);
  else if(s==='chanel'){vxHang(hl,HC,58,-2,false);for(var x=-10;x<10;x++)for(var z=-12;z<-9;z++){hl.paint(x,58,z,DK);hl.paint(x,59,z,DK)}}
  else if(s==='chiquinhas'){
    [1,-1].forEach(function(sx){
      var x0=sx>0?12:-17;hl.box(x0,x0+5,62,77,-6,3,HC);hl.box(x0+1,x0+4,50,62,-5,2,HC);hl.box(x0,x0+5,61,63,-6,3,[222,100,150]);hl.box(x0+1,x0+4,49,51,-5,2,vxL(HC,.85))});
  }
  else if(s==='coque'){h.box(-5,5,86,95,-10,0,HC);h.box(-5,5,86,87,-10,0,vxL(HC,.8));h.box(-4,4,94,95,-9,-1,HT)}
  else if(s==='rabo'){
    hl.box(-3,3,72,80,-14,-11,vxL(HC,.8));
    for(var y=48;y<72;y++){var bz=-15-Math.round((72-y)/9);hl.box(-3,3,y,y+1,bz,bz+4,y%7===0?vxL(HC,1.15):HC)}
  }
  else if(s==='topete'){
    for(var y=85;y<90;y++)for(var x=-8;x<8;x++)for(var z=1+(y-85);z<13;z++)h.add(x,y,z,y===89?HT:HC);
  }
  else if(s==='trancas'){
    [1,-1].forEach(function(sx){
      var x0=sx>0?8:-11;
      for(var y=40;y<63;y++){var tc=((y>>2)&1)?HC:DK;hl.box(x0,x0+3,y,y+1,tz,tz+3,tc)}
      hl.box(x0,x0+3,38,41,tz,tz+3,[222,100,150]);
      for(y=63;y<72;y++)hl.box(x0,x0+3,y,y+1,2,tz+3,HC)});
  }
}
function vxMust(h,m,HC,zf){
  var z=zf+1;
  if(m==='classico'){for(var x=-6;x<6;x++){h.add(x,67,z,HC);h.add(x,66,z,HC);if(Math.abs(x)>1)h.add(x,68,z,HC)}h.add(-1,68,z,HC);h.add(0,68,z,HC)}
  else if(m==='fino'){for(x=-5;x<5;x++){h.add(x,67,z,HC);if(Math.abs(x)<3)h.add(x,66,z,HC)}}
  else if(m==='pontas'){for(x=-5;x<5;x++){h.add(x,67,z,HC);h.add(x,66,z,HC)}[-7,-6,5,6].forEach(function(x){h.add(x,67,z,HC);h.add(x,68,z,HC);h.add(x,69,z,vxL(HC,1.1))});h.add(-8,69,z,HC);h.add(7,69,z,HC)}
}
/* ---- chapéus: apagam o topo do cabelo e põem a copa ---- */
function vxHat(h,it){
  var c=it.c,c2=it.c2,b=it.b,t=it.t;
  if(HKEEP.indexOf(t)<0){var del=[];h.each(function(x,y,z){if(y>=81)del.push([x,y,z])});del.forEach(function(d){h.del(d[0],d[1],d[2])})}
  if(vxHatNew(h,it,t))return;
  if(t==='palha'||t==='sol'){
    var big=t==='sol'?17.5:16.5;
    h.ell(0,0,big,big+.5,80,82,function(x,y,z){return (Math.abs(x)>big-2||Math.abs(z)>big-1.5)?c2:c});
    h.ell(0,.5,10,11,82,90,function(x,y,z){return y<84?b:(y===89?c2:c)});
  }else if(t==='cow'){
    for(var y=80;y<83;y++)h.ell(0,0,18,14.5,y,y+1,c);
    [-1,1].forEach(function(sx){for(var x=13;x<18;x++)for(var z=-4;z<5;z++)h.add(sx*x-(sx<0?1:0),83,z,c2)});
    h.ell(0,.5,9.5,10.5,83,92,function(x,y,z){return y<85?b:((y>=91&&Math.abs(x)<2)?null:c)});
    h.del(0,91,0);h.del(-1,91,0);
    for(var zz=-9;zz<10;zz++)for(var xx=-1;xx<1;xx++){h.del(xx,91,zz)}
  }else if(t==='bone'){
    h.dome(0,.5,11,11.8,81,9,function(){return c});
    if(it.rev){h.box(-8,8,81,83,-17,-9,c2);h.box(-7,7,80,81,-17,-15,c2)}else{h.box(-8,8,81,83,10,17,c2);h.box(-7,7,80,81,15,17,c2)}h.box(-1,1,90,91,-1,1,c2);
    for(var ly=83;ly<87;ly++)for(var lx=-3;lx<3;lx++)for(var lz=15;lz>=0;lz--){if(h.has(lx,ly,lz)){h.paint(lx,ly,lz,b);break}}
  }else if(t==='boina'){
    h.ell(1.5,0,13,12.5,81,84,c);h.ell(1.5,0,13.5,13,84,86,c);h.ell(1.5,0,12,11.5,86,88,function(x,y,z){return y===87?c2:c});
    h.box(0,3,88,91,-1,2,c2);
  }else if(t==='gorro'){
    /* barra dobrada com nervuras verticais, copa arredondada que cobre o cabelo e pompom fofo */
    /* o cabelo fica por dentro: some o que está dos lados/atrás na altura da touca; só o que passa da barra (nuca, pontas) aparece por baixo */
    var dl=[];h.each(function(x,y,z){if(x<-10||x>9||z<-9||z>10)dl.push([x,y,z])});dl.forEach(function(d){h.del(d[0],d[1],d[2])});
    /* a barra cobre as orelhas e a nuca: baixa nas laterais e atrás, mais alta na testa (aba arredondada) */
    var cb=function(z){return z>=7?76:(z===6?74:(z===5?72:(z===4?70:(z>=-3?69:65))))};
    for(var y=65;y<81;y++)for(var x=-15;x<15;x++)for(var z=-16;z<15;z++){
      if(y<cb(z))continue;
      var a=(x+.5)/12.9,b2=(z+1)/13.7;if(a*a+b2*b2>1)continue;
      h.add(x,y,z,it.hs?(((y>>1)&1)?c2:c):(((x+40)>>1)&1?c2:c));
    }
    for(y=81;y<90;y++){var kk=Math.sqrt(Math.max(0,1-Math.pow((y-81+.5)/9,2)));h.ell(0,-.5,12.6*kk+.7,13.2*kk+.7,y,y+1,function(x,yy,z){return yy%3===2?vxL(c,.93):c})}
    for(y=89;y<96;y++){var qq=Math.sqrt(Math.max(0,1-Math.pow((y+.5-92.5)/3.5,2)));h.ell(0,-.5,3.5*qq+.3,3.5*qq+.3,y,y+1,function(x,yy,z){return ((x+yy+z)&3)?b:vxL(b,.88)})}
  }else if(t==='capuz'){
    /* capuz de chuva: anel em volta da cabeça (laterais e nuca descem até o pescoço), copa arredondada, frente aberta para o rosto */
    var inE=function(x,z,rx,rz){var a=(x+.5)/rx,b2=(z+1)/rz;return a*a+b2*b2<=1};
    var dl2=[];h.each(function(x,y,z){if(x<-10||x>9||z<-9||z>10)dl2.push([x,y,z])});dl2.forEach(function(d){h.del(d[0],d[1],d[2])});
    for(var y=61;y<81;y++)for(var x=-16;x<16;x++)for(var z=-16;z<14;z++){
      if(!inE(x,z,14.6,13.8)||inE(x,z,12.3,11.4))continue;
      if(z>=7&&Math.abs(x+.5)<11)continue;
      h.add(x,y,z,(z>=4||y===61)?c2:c);
    }
    for(y=81;y<92;y++){var kk=Math.sqrt(Math.max(0,1-Math.pow((y-81+.5)/11,2)));h.ell(0,-.5,14.6*kk+.5,13.8*kk+.5,y,y+1,function(x,yy,z){return z>=9&&yy<83?c2:c})}
    h.box(-11,11,79,81,11,13,c2);
  }
}
function vxGlass(h,it,zf){
  var z=zf+1,c=it.c,l=it.l;
  if(vxGlassNew(h,it,zf))return;
  if(it.t==='r'){
    [-8,3].forEach(function(ex){for(var dx=-1;dx<6;dx++)for(var dy=-1;dy<6;dy++){var ring=dx===-1||dx===5||dy===-1||dy===5;if((dx===-1||dx===5)&&(dy===-1||dy===5))continue;h.add(ex+dx,71+dy,z,ring?c:l)}});
    for(var x=-2;x<3;x++)h.add(x,74,z,c);
    [-10,9].forEach(function(x){for(var zz=-1;zz<=zf;zz++)h.paint(x,74,zz,c)});
  }else{
    [-8,3].forEach(function(ex){for(var dx=-1;dx<6;dx++)for(var dy=0;dy<5;dy++){var ring=dx===-1||dx===5||dy===0||dy===4;h.add(ex+dx,71+dy,z,ring?c:l)}});
    for(var x=-2;x<3;x++)h.add(x,74,z,c);
    [-10,9].forEach(function(x){for(var zz=-1;zz<=zf;zz++)h.paint(x,74,zz,c)});
  }
}
/* ---- corpo ---- */
function vxDims(g){
  var f=g==='f';
  return {f:f,aw:f?5:9,ad:f?3:4,lw:f?9:10,td:f?5:6,tz:f?8:6,
    hw:function(y){if(!f)return y>=50?11:10;if(y<=42)return 10;if(y<=44)return 8;if(y<=47)return 6;return 8},
    dp:function(y){return f&&y>=44?5:6}};
}
/* monta todas as partes. g = 'f'|'m'; hr = {s,c:[r,g,b],m}; eq = {slot:id} */

/* ---- rosto: tom de pele, olhos, sobrancelhas, boca, detalhes e barba ---- */
var FSK=[['clarissima','Clarinha',[238,200,176]],['clara','Clara',[226,181,148]],['padrao','Padrão',[211,163,128]],['dourada','Dourada',[196,146,104]],['morena','Morena',[166,112,76]],['morena_escura','Morena escura',[134,88,60]],['escura','Escura',[100,66,46]],['profunda','Profunda',[74,48,36]]];
var FEY=[['padrao','Padrão'],['brilho','Brilhantes'],['feliz','Felizes'],['sono','Sonolentos'],['pisca','Piscadinha'],['botao','Botões'],['cilios','Cílios longos'],['arregalado','Arregalados']];
var FEC=[['padrao','Padrão',[34,20,14]],['castanho','Castanhos',[118,70,36]],['mel','Mel',[184,124,40]],['verde','Verdes',[70,132,72]],['azul','Azuis',[56,112,200]],['cinza','Cinza',[116,126,138]],['violeta','Violeta',[136,86,186]]];
var FBR=[['padrao','Padrão'],['fina','Finas'],['curta','Curtas'],['brava','Bravas'],['triste','Tristes'],['unica','Monocelha'],['sem','Sem']];
var FMO=[['padrao','Padrão'],['sorriso','Sorriso'],['aberto','Aberto'],['neutra','Neutra'],['surpresa','Surpresa'],['lingua','Língua'],['beicinho','Beicinho'],['dentes','Dentinhos'],['ladinho','Ladinho']];
var FDX=[['padrao','Padrão'],['nenhum','Nenhum'],['sardas','Sardas'],['bochechas','Bochechas'],['sardas_boch','Sardas e bochechas'],['pintinha','Pintinha'],['cicatriz','Cicatriz'],['curativo','Curativo'],['estrelas','Estrelinhas'],['coracoes','Corações'],['tinta','Pintura de guerra'],['batom_verm','Batom vermelho'],['batom_rosa','Batom rosa'],['batom_roxo','Batom roxo'],['batom_preto','Batom preto']];
var FBD=[['nenhuma','Nenhuma'],['barbinha','Barbinha'],['costeleta','Costeletas'],['cavanhaque','Cavanhaque'],['bode','Bode'],['cheia','Barba cheia'],['longa','Barba longa']];
function pFC(){var f=S.face||{},o={};
  function ok(l,k,d){var v=f[k];o[k]=l.some(function(a){return a[0]===v})?v:d}
  ok(FSK,'sk','padrao');ok(FEY,'e','padrao');ok(FEC,'ec','padrao');ok(FBR,'br','padrao');ok(FMO,'mo','padrao');ok(FDX,'dt','padrao');ok(FBD,'bd','nenhuma');
  return o}
function fcTab(l,id){for(var i=0;i<l.length;i++)if(l[i][0]===id)return l[i];return l[0]}
function vxSkinSwap(id){
  if(!id||id==='padrao')return null;
  var rgb=fcTab(FSK,id)[2],K=['sk','skd','skdd','skl','ft','mo','mof','bl'],old={};
  K.forEach(function(k){old[k]=VXC[k]});
  VXC.sk=rgb;VXC.skd=vxL(rgb,.92);VXC.skdd=vxL(rgb,.84);VXC.skl=vxL(rgb,1.1);VXC.ft=vxL(rgb,.82);
  VXC.mo=vxMix(rgb,[150,56,46],.62);VXC.mof=vxMix(rgb,[178,70,70],.6);VXC.bl=vxMix(rgb,[222,104,100],.38);
  return function(){K.forEach(function(k){VXC[k]=old[k]})};
}
var FEYB={
  padrao:['WWWWW','WGIIW','WIKIW','WIIIW','WWWWW'],
  brilho:['WWWWW','WGJJW','WJKJW','WJIGW','WWWWW'],
  feliz:['.....','.....','.LLL.','L...L','.....'],
  sono:['LLLLL','DDDDD','WIIIW','WWWWW','.....'],
  botao:['.....','.GKK.','.KKK.','.KKK.','.....'],
  cilios:['WWWWW','WGIIW','WIKIW','WIIIW','WWWWW'],
  arregalado:['WWWWW','WWGWW','WWKWW','WWKWW','WWWWW']
};
function vxFace(h,fc,f,zf,HC){
  if(!fc)return;
  var S=VXC,sk=S.sk,ir=fcTab(FEC,fc.ec)[2],ex=[-8,3],i,x,y;
  function P(x,y,c){h.paint(x,y,zf,c)}
  function R(x0,x1,yy,c){for(var xx=x0;xx<=x1;xx++)P(xx,yy,c)}
  // ---- olhos
  var eb=fc.e;
  if(eb!=='padrao'||fc.ec!=='padrao'){
    ex.forEach(function(e0,ei){
      var st=eb;if(eb==='pisca')st=ei===1?'feliz':'padrao';
      var bm=FEYB[st]||FEYB.padrao;
      for(var r=0;r<5;r++)for(var c=0;c<5;c++){
        var ch=bm[r].charAt(c),dy=4-r,col=null;
        if(ch==='W')col=(r===0&&f&&st!=='arregalado')?S.ls:S.ew;
        else if(ch==='I')col=ir;else if(ch==='J')col=vxMix(ir,[255,255,255],.38);else if(ch==='K')col=S.ep;
        else if(ch==='G')col=S.eg;else if(ch==='L')col=S.ls;else if(ch==='D')col=S.skd;else if(ch==='.')col=sk;
        if(col)P(e0+c,71+dy,col);
      }
      if(st==='cilios'){for(var c2=0;c2<5;c2++)P(e0+c2,75,S.ls);P(ei===0?e0-1:e0+5,75,S.ls);P(ei===0?e0-1:e0+5,76,S.ls)}
    });
  }
  // ---- sobrancelhas
  var br=fc.br;
  if(br!=='padrao'){
    var BC=f?S.br:vxL(HC,.9);
    for(x=-9;x<9;x++){P(x,76,sk);P(x,77,sk)}
    if(br==='fina'){R(-9,-4,76,BC);R(2,7,76,BC)}
    else if(br==='curta'){R(-8,-5,76,BC);R(3,6,76,BC)}
    else if(br==='unica'){R(-9,7,76,BC);R(-9,7,77,BC)}
    else if(br==='brava'){R(-9,-4,76,BC);R(2,7,76,BC);R(-6,-4,75,BC);R(2,4,75,BC)}
    else if(br==='triste'){R(-9,-4,76,BC);R(2,7,76,BC);R(-9,-8,75,BC);R(6,7,75,BC)}
  }
  // ---- boca
  var mo=fc.mo,dt=fc.dt,mc0=f?S.mof:S.mo,mc=mc0,MI=[120,40,46],TT=[246,244,240],TG=[226,104,118];
  if(dt==='batom_verm')mc=[196,30,50];else if(dt==='batom_rosa')mc=[232,104,146];else if(dt==='batom_roxo')mc=[122,52,136];else if(dt==='batom_preto')mc=[34,26,34];
  if(mo!=='padrao'||mc!==mc0){
    for(x=-5;x<5;x++)for(y=62;y<67;y++)P(x,y,sk);
    if(mo==='padrao'||mo==='lingua'||mo==='dentes'){R(-2,1,64,mc);P(-3,65,mc);P(2,65,mc);if(mo==='lingua'){R(-1,0,63,TG);R(-1,0,62,TG)}if(mo==='dentes'){R(-1,0,63,TT)}}
    else if(mo==='sorriso'){R(-3,2,64,mc);P(-4,65,mc);P(3,65,mc)}
    else if(mo==='aberto'){R(-3,2,65,TT);R(-2,1,64,MI);P(-3,64,mc);P(2,64,mc);R(-2,1,63,mc);P(-4,66,mc);P(3,66,mc)}
    else if(mo==='neutra'){R(-2,1,64,mc)}
    else if(mo==='surpresa'){R(-1,0,65,mc);P(-2,64,mc);P(1,64,mc);R(-1,0,64,MI);R(-1,0,63,mc)}
    else if(mo==='beicinho'){R(-1,0,65,mc);R(-1,0,64,mc);P(-2,64,vxMix(mc,sk,.5));P(1,64,vxMix(mc,sk,.5))}
    else if(mo==='ladinho'){R(-2,1,64,mc);P(2,65,mc);P(3,66,mc)}
  }
  // ---- detalhes
  var FR=vxMix(sk,[118,66,36],.52),BL=S.bl;
  if(dt==='nenhum'&&f)for(y=67;y<69;y++)[-9,-8,-7,6,7,8].forEach(function(xx){P(xx,y,sk)});
  if(dt==='bochechas'||dt==='sardas_boch')for(y=67;y<69;y++)[-9,-8,-7,6,7,8].forEach(function(xx){P(xx,y,BL)});
  if(dt==='sardas'||dt==='sardas_boch')[[-8,70],[-6,69],[-5,70],[-7,68],[-4,68],[5,68],[3,69],[4,70],[6,69],[7,70]].forEach(function(p){P(p[0],p[1],FR)});
  if(dt==='pintinha')P(4,65,[58,34,28]);
  if(dt==='cicatriz'){var SC=vxMix(sk,[214,110,112],.6);for(y=70;y<=77;y++)P(-6,y,SC);[[-7,71],[-5,71],[-7,74],[-5,74]].forEach(function(p){P(p[0],p[1],vxL(SC,1.12))})}
  if(dt==='curativo'){var BA=[236,208,168],BP=[250,238,214];for(x=-3;x<3;x++){P(x,70,BA);P(x,71,BA)}[[-1,70],[0,70],[-1,71],[0,71]].forEach(function(p){P(p[0],p[1],BP)});P(-3,71,vxL(BA,.86));P(2,70,vxL(BA,.86))}
  if(dt==='estrelas')[[-7,68],[6,68]].forEach(function(p){var G=[248,208,72];[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){P(p[0]+d[0],p[1]+d[1],G)})});
  if(dt==='coracoes')[[-7,68],[6,68]].forEach(function(p){var Hh=[226,64,98];[[-1,1],[1,1],[-1,0],[0,0],[1,0],[0,-1]].forEach(function(d){P(p[0]+d[0],p[1]+d[1],Hh)})});
  if(dt==='tinta'){var WP=[196,44,40];for(x=-9;x<=-5;x++){P(x,68,WP);P(x,69,WP)}for(x=4;x<=8;x++){P(x,68,WP);P(x,69,WP)}}
}
function vxBeard(h,bd,HC,zf){
  var S=VXC,z=zf+1,sk=S.sk,x,y,zz;
  function isSkin(c){return c===S.sk||c===S.skd||c===S.skdd||c===S.skl}
  function stub(x,y,zz,t){var k=vxK(x,y,zz);if(h.v.has(k)&&isSkin(h.v.get(k)))h.v.set(k,vxMix(sk,HC,t))}
  if(bd==='barbinha'){
    for(y=62;y<68;y++)for(x=-10;x<10;x++)stub(x,y,zf,y<65?.42:.3);
    for(y=62;y<70;y++)for(zz=-9;zz<=zf;zz++){stub(-10,y,zz,.36);stub(9,y,zz,.36)}
    for(x=-10;x<10;x++)for(zz=-9;zz<=zf;zz++)stub(x,62,zz,.4);
  }else if(bd==='costeleta'){
    for(y=63;y<77;y++)for(zz=-1;zz<=zf;zz++){h.add(-11,y,zz,HC);h.add(10,y,zz,HC)}
    for(y=66;y<77;y++){h.add(-10,y,z,HC);h.add(9,y,z,HC)}
  }else if(bd==='cavanhaque'){
    for(x=-3;x<3;x++)for(y=62;y<64;y++)h.add(x,y,z,HC);
    [-4,3].forEach(function(xx){for(y=63;y<67;y++)h.add(xx,y,z,HC)});
    for(x=-3;x<3;x++)h.add(x,62,z+1,vxL(HC,.85));
  }else if(bd==='bode'){
    for(x=-2;x<2;x++)for(y=61;y<64;y++)h.add(x,y,z,HC);
    for(x=-1;x<1;x++)for(y=58;y<61;y++)h.add(x,y,z,vxL(HC,.9));
    h.add(-1,57,z,vxL(HC,.8));h.add(0,57,z,vxL(HC,.8));
  }else if(bd==='cheia'||bd==='longa'){
    for(y=62;y<69;y++)for(x=-10;x<10;x++){
      if(y>=67&&Math.abs(x+.5)<4.5)continue;
      if(y>=63&&y<=66&&x>=-3&&x<=2)continue;
      if(y>=67&&y<=68&&Math.abs(x+.5)>=8)continue;
      h.add(x,y,z,(y+x)%4===0?vxL(HC,1.12):HC);
    }
    for(y=62;y<71;y++)for(zz=-4;zz<=zf;zz++){h.add(-11,y,zz,HC);h.add(10,y,zz,HC)}
    for(x=-10;x<10;x++)for(zz=-4;zz<=zf+1;zz++)h.add(x,61,zz,vxL(HC,.85));
    if(bd==='longa'){
      for(y=50;y<61;y++){var w=Math.max(2,9-Math.round((61-y)*.6)),zo=Math.max(7,z+1-Math.round((61-y)*.35));
        for(x=-w;x<w;x++)for(zz=zo;zz<zo+2;zz++)h.add(x,y,zz,((y+x)%4===0)?vxL(HC,1.12):HC)}
    }
  }
}
function vxParts(g,hr,eq){
  var fc=hr&&hr.fc,rs=vxSkinSwap(fc&&fc.sk);
  try{return vxParts0(g,hr,eq)}finally{if(rs)rs()}
}

function vxParts0(g,hr,eq){
  var D=vxDims(g),f=D.f,aw=D.aw,ad=D.ad,lw=D.lw,P={},S=VXC,HC=hr.c;eq=eq||{};
  var items=[];['calca','calcado','camisa','macacao','casaco','cachecol','luvas','cintura','costas'].forEach(function(sl){if(eq[sl]&&VXI[eq[sl]]){if(sl==='calca'&&eq.macacao&&VXI[eq.macacao]&&VXI[eq.macacao].k==='dr')return;items.push(VXI[eq[sl]])}});
  // ---- tronco (roupa de baixo bege) com cintura/quadril/busto
  var t=new VxP(1);
  for(var y=39;y<61;y++){var w=D.hw(y),d=D.dp(y);t.box(-w,w,y,y+1,-d,d,S.uw)}
  if(f){ // busto
    for(var y=50;y<57;y++){t.box(-6,-1,y,y+1,5,6,S.uw);t.box(1,6,y,y+1,5,6,S.uw)}
    for(y=51;y<56;y++){t.box(-6,-1,y,y+1,6,7,S.uw);t.box(1,6,y,y+1,6,7,S.uw)}
    for(y=52;y<55;y++){t.box(-5,-2,y,y+1,7,8,S.uw);t.box(2,5,y,y+1,7,8,S.uw)}
  }
  var nw=f?2:3;for(var x=-nw;x<nw;x++)for(var z=-3;z<3;z++)for(y=61;y<63;y++)t.add(x,y,z,S.skd);
  P.torso=t;
  // ---- cabeça
  var h=new VxP(2);h.box(-10,10,62,81,-9,11,S.sk);var zf=10;
  for(y=69;y<73;y++)for(x=-1;x<1;x++)h.paint(x,y,zf,S.skd);
  for(x=-1;x<1;x++)h.paint(x,69,zf,S.skdd);
  var mc=f?S.mof:S.mo;
  for(x=-2;x<2;x++)h.paint(x,64,zf,mc);
  h.paint(-3,65,zf,mc);h.paint(2,65,zf,mc);
  [-8,3].forEach(function(ex){for(var dx=0;dx<5;dx++)for(var dy=0;dy<5;dy++){
    var ring=dx===0||dx===4||dy===0||dy===4,c=ring?S.ew:S.ep;
    if(dx===1&&dy===3)c=S.eg;if(f&&dy===4)c=S.ls;h.paint(ex+dx,71+dy,zf,c)}});
  if(f){
    [[-9,-3],[2,8]].forEach(function(r){for(var x=r[0];x<r[1];x++)h.paint(x,76,zf,S.br)});
    for(y=67;y<69;y++)[-9,-8,-7,6,7,8].forEach(function(x){h.paint(x,y,zf,S.bl)});
    [-9,8].forEach(function(x){h.paint(x,70,zf,S.ls)}); // cílios externos
  }else{ // sobrancelha grossa
    var bc=vxL(HC,.9);[[-9,-2],[1,8]].forEach(function(r){for(var x=r[0];x<r[1];x++){h.paint(x,77,zf,bc);h.paint(x,76,zf,bc)}});
  }
  vxFace(h,hr.fc,f,zf,HC);
  var hl=new VxP(3);
  vxHair(h,hl,hr,f,zf,D.tz);
  if(hr.m&&!f||hr.m)vxMust(h,hr.m,HC,zf);
  if(hr.fc&&hr.fc.bd&&hr.fc.bd!=='nenhuma')vxBeard(h,hr.fc.bd,HC,zf);
  P.head=h;if(hl.v.size)P.hairlong=hl;
  // ---- braços e pernas
  var shw=D.hw(60);
  [1,-1].forEach(function(side){
    var nm=side>0?'R':'L',xs0=side>0?shw:-shw-aw;
    var ua=new VxP(10+side);ua.box(xs0,xs0+aw,49,61,-ad,ad,S.sk);
    ua.rc(function(x,y){return y>=56?S.uw:null});
    P['uarm'+nm]=ua;
    var fa=new VxP(20+side);fa.box(xs0,xs0+aw,35,49,-ad,ad,S.sk);
    fa.rc(function(x,y,z){return (y===41&&(x===xs0||x===xs0+aw-1||z===-ad||z===ad-1))?S.skl:null});
    P['farm'+nm]=fa;
    var x0=side>0?0:-lw,th=new VxP(30+side);th.box(x0,x0+lw,22,39,-5,5,S.sk);
    th.rc(function(x,y){return y>=30?S.uw:null});
    P['thigh'+nm]=th;
    var sh=new VxP(40+side);sh.box(x0,x0+lw,5,22,-5,5,S.sk);P['shin'+nm]=sh;
    var ft=new VxP(50+side);ft.box(x0+1,x0+lw-1,0,5,-5,8,S.sk);
    for(x=x0+1;x<x0+lw-1;x++)for(y=0;y<5;y++)for(var z=2;z<8;z++)ft.paint(x,y,z,S.ft);
    P['foot'+nm]=ft;
  });
  items.forEach(function(it){vxDress(P,D,it)});
  if(P.hairlong&&items.some(function(it){return it.k==='bk'&&it.t!=='wings'})){var hd=[];P.hairlong.each(function(x,y,z){if(y<61)hd.push([x,y,z])});hd.forEach(function(d){P.hairlong.del(d[0],d[1],d[2])});if(!P.hairlong.v.size)delete P.hairlong}
  if(f)P.torso.rc(function(x,y,z,c){if(z<5||y<49||y>57||Math.abs(x)>6)return null;var m=y===50?.84:(y===51?.93:(y===55?1.07:(y===56?1.04:1)));if(z===5&&y<52)m*=.94;return [Math.min(255,Math.round(c[0]*m)),Math.min(255,Math.round(c[1]*m)),Math.min(255,Math.round(c[2]*m))]});
  if(eq.oculos&&VXI[eq.oculos])vxGlass(P.head,VXI[eq.oculos],zf);
  if(eq.chapeu&&VXI[eq.chapeu]){vxHat(P.head,VXI[eq.chapeu]);
    if((VXI[eq.chapeu].t==='capuz'||VXI[eq.chapeu].t==='gorro')&&P.hairlong){var dkY=VXI[eq.chapeu].t==='capuz'?61:-9,dk=[];P.hairlong.each(function(x,y,z){if(y>=dkY)dk.push([x,y,z])});dk.forEach(function(d){P.hairlong.del(d[0],d[1],d[2])});if(!P.hairlong.v.size)delete P.hairlong}}
  return P;
}

/* ---- roupas novas: padrões, estampas, saias, calçados abertos, cintos e itens de costas ---- */
function vxPat(it,c,x,y,z){
  var c2=it.c2,p=it.pat;
  if(!p)return c;
  if(p==='chk')return ((Math.floor((x+30)/3)+Math.floor(y/3))&1)?c2:c;
  if(p==='str')return ((y>>1)&1)?c2:c;
  if(p==='vst')return (Math.floor((x+30)/2)&1)?c2:c;
  if(p==='hs')return (Math.floor(y/4)&1)?c2:c;
  if(p==='band')return (y===47||y===48||y===53||y===54)?c2:c;
  if(p==='dot')return ((((x+40)%5)===0&&y%5===0)||(((x+40)%5)===2&&(y+2)%5===0))?c2:c;
  if(p==='flr'){var q=vxHsh(Math.floor((x+40)/3),Math.floor(y/3))%7;if((x+40)%3===1&&y%3===1)return q<3?c2:(it.c3||c2);return (q===6&&(y%3===0))?vxL(c,.93):c}
  if(p==='cam'){var q2=vxHsh(Math.floor((x+40)/3)*7+Math.floor(y/3),Math.floor(z/3))%6;return q2<2?c2:(q2===2?(it.c3||vxL(c,.7)):c)}
  if(p==='quilt')return (y%5===0||(x+40)%6===0)?vxL(c,.8):c;
  return c;
}
/* estampas de peito (bitmaps 'a','b','c' = it.pr[0..2]) */
var VXPR={
  star:['...a...','..aaa..','aaaaaaa','.aaaaa.','..aaa..','.aa.aa.','.a...a.'],
  heart:['.aa.aa.','aaaaaaa','aaaaaaa','.aaaaa.','..aaa..','...a...'],
  carrot:['.b.b.b.','..bbb..','..aaa..','..aaa..','...aa..','...a...','...a...'],
  sun:['..aaa..','.aabaa.','aabbbaa','.aabaa.','..aaa..'],
  kht:['a.a.a.a.aaa','a.a.a.a..a.','aa..aaa..a.','a.a.a.a..a.','a.a.a.a..a.']
};
function vxPrint(T,D,it){
  var bm=VXPR[it.print];if(!bm)return;
  var w=bm[0].length,h=bm.length,x0=-(w>>1),y0=(it.print==='kht'?54:57)-h+1;
  T.rc(function(x,y,z){
    if(z<D.dp(y)-1)return null;
    var cx=(w-1)-(x-x0),ry=(y0+h-1)-y;if(cx<0||cx>=w||ry<0||ry>=h)return null;
    var ch=bm[ry].charAt(cx);return ch==='a'?it.pr[0]:(ch==='b'?it.pr[1]:(ch==='c'?it.pr[2]:null));
  });
}
/* saia / vestido: preso ao tronco, abre para baixo; as pernas ficam de fora */
function vxSkirt(P,D,it){
  var hem=it.hem||28,fl=it.fl==null?.5:it.fl,c=it.c,c2=it.c2||vxL(c,.82),T=P.torso,S=VXC;
  ['R','L'].forEach(function(n){P['thigh'+n].rc(function(){return S.sk})});
  for(var y=hem;y<39;y++){
    var t=(38-y)*fl,w=D.hw(39)+1+t*.55,d=D.dp(39)+1+t*.5;
    for(var x=-Math.ceil(w);x<Math.ceil(w);x++)for(var z=-Math.ceil(d);z<Math.ceil(d);z++){
      var a=Math.abs(x+.5)/w,b=Math.abs(z+.5)/d;
      if(Math.pow(a,2.8)+Math.pow(b,2.8)>1)continue;
      var col=(y===hem)?(it.trim||c2):vxPat(it,c,x,y,z);
      if(it.pleat&&((x+40)&1)&&y>hem)col=vxL(col,.9);
      T.add(x,y,z,col);
    }
  }
}
/* calçados abertos: sandália, chinelo, sapatilha */
function vxShoeOpen(P,D,it){
  var lw=D.lw,c=it.c,c2=it.c2;
  ['R','L'].forEach(function(n,i){
    var sd=i===0?1:-1,x0=sd>0?0:-lw,ft=P['foot'+n],cx=sd>0?5:-5;
    if(it.sd){
      ft.rc(function(x,y,z){return y===0?c2:((z===1||z===2||z===6)&&y>=1?c:null)});
      ft.rc(function(x,y,z){return (y===1&&z>=-4&&z<=-3)?c:null});
    }else if(it.fl){
      ft.rc(function(x,y,z){return y===0?c2:(y===1&&z>=-5?c2:null)});
      ft.rc(function(x,y,z){return ((z===4||z===3)&&y>=1)?c:((z>=5&&z<=7&&y>=1&&(x===cx-1||x===cx))?c:null)});
    }else if(it.bal){
      ft.rc(function(x,y,z){return y===0?c2:((z>=0&&y<=2)?c:null)});
      ft.rc(function(x,y,z){return (y===3&&z>=0&&z<=1)?c:null});
    }
  });
}
function vxBelt(P,D,it){
  var T=P.torso,c=it.c,t=it.t,f=D.f;
  if(t==='couro'||t==='ferr'){
    T.inflate(40,42,c);
    T.rc(function(x,y,z){return (y===40||y===41)?((t==='ferr'&&y===41)?vxL(c,1.12):c):null});
    var zf=D.dp(40)+1;T.box(-2,2,39,43,zf,zf+1,it.buckle||[216,176,64]);T.box(-1,1,40,42,zf,zf+1,vxL(c,.7));
    if(t==='ferr'){
      [[9,13],[-14,-9]].forEach(function(r){T.box(r[0]+(r[0]<0?0:1),r[1]+(r[0]<0?0:1),33,41,-3,4,it.c2);T.box(r[0]+(r[0]<0?0:1),r[1]+(r[0]<0?0:1),39,41,-3,4,vxL(it.c2,1.2))});
      T.box(-5,1,34,41,-D.dp(40)-3,-D.dp(40),it.c2);T.box(-5,1,39,41,-D.dp(40)-3,-D.dp(40),vxL(it.c2,1.2));
      T.box(12,13,41,48,-1,1,[150,150,160]);T.box(11,14,48,50,-2,2,[110,110,120]);
    }
  }else if(t==='faixa'){
    T.inflate(39,44,c);T.rc(function(x,y,z){return (y>=39&&y<=43)?((y===43||y===39)?vxL(c,.85):c):null});
    T.box(9,12,36,43,-1,2,c);T.box(9,12,28,36,0,2,vxL(c,.85));T.box(12,14,30,38,0,2,it.c2);T.box(12,13,26,30,0,2,it.c2);
  }else if(t==='susp'){
    T.rc(function(x,y,z){
      if(y<41||y>60)return null;
      var sx=Math.abs(x+.5);if(sx<3.5||sx>5.5)return null;
      var front=z>=D.dp(y)-1,back=z<=-D.dp(y),top=y>=59;
      if(front||back||top){return (y===41||y===42)&&front?it.clip:c}
      return null;
    });
  }else if(t==='avc'){
    T.inflate(40,42,c);T.rc(function(x,y,z){return (y===40||y===41)?vxL(c,1.15):null});
    ['R','L'].forEach(function(n,i){var x0=i===0?0:-D.lw;P['thigh'+n].box(x0,x0+D.lw,29,39,5,6,c);P['thigh'+n].box(x0,x0+D.lw,29,30,5,6,it.c2)});
    T.box(-3,3,32,36,D.dp(35)+0,D.dp(35)+1,it.c2);
  }
}
/* itens de costas: mochilas, cestos, capas e asas */
function vxBack(P,D,it){
  var T=P.torso,c=it.c,c2=it.c2,t=it.t,f=D.f,x,y,z,zb=function(y){return -D.dp(y)-1};
  function strap(col){
    T.rc(function(x,y,z){
      if(y<44||y>60)return null;var sx=x+.5;if(!((sx>=-6&&sx<=-4)||(sx>=4&&sx<=6)))return null;
      var front=z>=D.dp(y)-1,top=y>=59;
      return (front&&y>=46&&y<=60)||top?col:null});
  }
  if(t==='bp'){
    var big=it.big?1:0,y0=40-big*4,y1=58+big*2,xw=big?7:6;
    for(y=y0;y<y1;y++)for(x=-xw;x<xw;x++)for(z=zb(y)-(big?7:6);z<=zb(y);z++){
      var col=c;if(y>=y1-5&&!big)col=c2;if(y>=y1-4&&big)col=c2;
      if(z===zb(y)-(big?7:6)&&y<y0+8)col=vxL(c2,.95);
      if(x===-xw||x===xw-1)col=vxL(c,.88);
      T.add(x,y,z,col);
    }
    for(x=-3;x<3;x++)T.paint(x,y1-5,zb(y1-5)-(big?7:6),it.st||c2);
    if(it.roll){for(x=-xw-1;x<xw+1;x++)for(y=y0-5;y<y0;y++)for(z=zb(y0)-8;z<=zb(y0);z++){var rr=Math.pow((y-(y0-2.5))/2.7,2)+Math.pow((z-(zb(y0)-4))/4.4,2);if(rr<=1)T.add(x,y,z,((x+40)&3)===0?vxL(it.roll,.8):it.roll)}}
    strap(c2);
  }else if(t==='basket'){
    for(y=38;y<56;y++){var wi=6+Math.floor((y-38)/6),dd=7+Math.floor((y-38)/9);
      for(x=-wi;x<wi;x++)for(z=zb(y)-dd;z<=zb(y);z++){
        var edge=(x===-wi||x===wi-1||z===zb(y)-dd||y===38),col=((x+y+z)&1)?c:c2;
        if(!edge&&y<55&&Math.abs(x+.5)<wi-1&&z>zb(y)-dd+0&&z<zb(y))continue;
        T.add(x,y,z,col)}}
    for(x=-8;x<8;x++)for(z=zb(55)-9;z<=zb(55);z++){if(x===-8||x===7||z===zb(55)-9||z===zb(55))T.add(x,55,z,c2);else T.add(x,55,z,vxL(c,.6))}
    var vz=zb(55)-4;
    if(it.veg==='carrot'){[-4,-1,2,5].forEach(function(vx,i){for(y=56;y<62+(i%2);y++)T.box(vx-1,vx+1,y,y+1,vz-1+(i>>1),vz+1+(i>>1),it.vc[0]);T.box(vx-2,vx+2,61+(i%2),64+(i%2),vz-2+(i>>1),vz+2+(i>>1),it.vc[1])})}
    else{[-5,-2,1,4].forEach(function(vx,i){var cc=[[240,110,150],[250,210,60],[250,250,244],[180,110,220]][i];for(y=56;y<60+(i%2);y++)T.box(vx,vx+1,y,y+1,vz,vz+1,[70,150,70]);T.box(vx-1,vx+2,59+(i%2),62+(i%2),vz-1,vz+2,cc);T.add(vx,60+(i%2),vz,[250,220,80])})}
    strap(c2);
  }else if(t==='carrotbp'){
    for(y=36;y<60;y++){var w=Math.max(1,Math.round(1+(y-36)*.26)),zz0=zb(y)-5;
      for(x=-w;x<w;x++)for(z=zz0;z<=zb(y);z++)T.add(x,y,z,(((y-36)>>2)&1)?c2:c)}
    [-3,0,3].forEach(function(lx,i){for(y=60;y<64+(i%2)*2;y++)T.box(lx-1,lx+1,y,y+1,zb(y)-3,zb(y)-1,it.leaf)});
    strap(c2);
  }else if(t==='cape'){
    var hm=it.hem||36;
    for(y=hm;y<62;y++){var k=(60-y)*.19,w=D.hw(Math.min(y,60))+1+Math.round(k*1.4);
      for(x=-w;x<w;x++){var zz=zb(y)-Math.round(k*1.2);T.add(x,y,zz,(y===hm)?vxL(c,.78):(((x+y)%7===0)?vxL(c,.93):c));T.add(x,y,zz-1,c2)}}
    for(x=-5;x<5;x++)for(z=-D.dp(60)-1;z<D.dp(60)+1;z++)T.add(x,60,z,c2);
    T.box(-5,5,59,61,D.dp(59),D.dp(59)+1,it.clasp||c2);T.box(-1,1,58,60,D.dp(58),D.dp(58)+1,it.clasp||c2);
  }else if(t==='wings'){
    var st=it.ws||'fairy',vein=it.c2;
    function wing(sx,cx,cy,rx,ry,tilt,zo){
      for(var yy=cy-ry-2;yy<=cy+ry+2;yy++)for(var xx=-rx-2;xx<=rx+2;xx++){
        var ux=xx*Math.cos(tilt)+(yy-cy)*Math.sin(tilt),uy=-xx*Math.sin(tilt)+(yy-cy)*Math.cos(tilt);
        var e=Math.pow(ux/rx,2)+Math.pow(uy/ry,2);if(e>1)continue;
        var col=c;if(e>.72)col=vein;else if(st==='angel'){col=((Math.floor(uy)+3)&2)?c:vxL(c,.93)}else if((Math.abs(ux)<.7)||(Math.abs(uy-ux*.4)<.6))col=vxL(vein,1.05);
        var px=sx*(cx+xx),pz=zb(Math.round(Math.min(60,Math.max(40,yy))))-zo;
        T.add(Math.round(px)-(sx<0?1:0),yy,pz,col);
      }
    }
    if(st==='angel'){
      [1,-1].forEach(function(sx){wing(sx,12,56,10,12,-.35*sx*sx,1);wing(sx,13,48,8,9,-.25,2);wing(sx,12,42,6,7,-.15,3)});
    }else if(st==='butterfly'){
      [1,-1].forEach(function(sx){wing(sx,12,57,10,11,.35,1);wing(sx,10,44,7,8,-.3,2);});
    }else{
      [1,-1].forEach(function(sx){wing(sx,11,57,9,12,.38,1);wing(sx,9,45,6,8,-.32,2)});
    }
    for(y=44;y<59;y++)T.box(-1,1,y,y+1,zb(y)-1,zb(y),c2);
  }
}

/* ---- chapéus novos, óculos e máscaras ---- */
var HKEEP=['viseira','coroa','flores','orelhas','laco','fone','aureola','antena','faixa'];
function vxRingE(h,rx,rz,w,y0,y1,fn){ // anel elíptico de espessura w
  for(var y=y0;y<y1;y++)for(var x=-Math.ceil(rx)-1;x<=Math.ceil(rx);x++)for(var z=-Math.ceil(rz)-1;z<=Math.ceil(rz);z++){
    var a=(x+.5)/rx,b=(z+.5)/rz,a2=(x+.5)/(rx-w),b2=(z+.5)/(rz-w);
    if(a*a+b*b<=1&&a2*a2+b2*b2>1){var cc=fn(x,y,z);if(cc)h.add(x,y,z,cc)}}
}
function vxHatNew(h,it,t){
  var c=it.c,c2=it.c2,b=it.b,x,y,z,i;
  if(t==='bucket'){
    h.ell(0,.5,15.2,15,79,80,function(x,y,z){return c2});
    h.ell(0,.5,14.2,14,80,81,function(x,y,z){return ((x+z)&1)?c:c2});
    h.ell(0,.5,12.4,12.4,81,82,c);
    for(y=81;y<89;y++){var rr=12-(y-81)*.12;h.ell(0,.5,rr,rr+.3,y,y+1,function(x,yy,z){return yy<83?b:c})}
    h.ell(0,.5,10.2,10.4,89,90,c2);h.ell(0,.5,8.6,8.8,90,91,c);
    return true;
  }
  if(t==='cart'){
    h.ell(0,.5,14.5,14.5,80,82,function(x,y,z){return y===80?c2:c});
    for(y=82;y<97;y++)h.ell(0,.5,10.3-(y>94?1:0),10.6-(y>94?1:0),y,y+1,function(x,yy,z){return (yy>=83&&yy<87)?b:((x>6)?c2:c)});
    h.ell(0,.5,9.5,9.8,97,98,c2);
    return true;
  }
  if(t==='chef'){
    for(y=81;y<86;y++)h.ell(0,.5,11.4,11.7,y,y+1,function(x,yy,z){return ((x+40)%3===0)?c2:c});
    for(y=86;y<98;y++){var rr2=11.4+3.2*Math.sin((y-85)/12*Math.PI);h.ell(0,.5,rr2,rr2+.3,y,y+1,function(x,yy,z){return ((x+z+40)%4===0)?c2:c})}
    h.ell(0,.5,9.5,9.8,98,99,c2);
    return true;
  }
  if(t==='viseira'){
    vxRingE(h,12.8,12.4,1.3,77,80,function(){return c});
    h.box(-9,9,78,80,11,19,c2);h.box(-8,8,78,79,18,20,c2);h.box(-7,7,79,80,12,19,vxL(c2,1.1));
    return true;
  }
  if(t==='coroa'){
    vxRingE(h,11.8,11.6,1.6,81,84,function(x,y,z){return y===82?c2:c});
    for(i=0;i<8;i++){var an=i*Math.PI/4,px=Math.round(Math.cos(an)*10.4-.5),pz=Math.round(Math.sin(an)*10.2+.5);
      var ph=i%2?5:7;for(y=84;y<84+ph;y++){var s2=y<84+ph-3?2:1;for(var dx=0;dx<s2;dx++)for(var dz=0;dz<s2;dz++)h.add(px+dx,y,pz+dz,y===83+ph?vxL(c,1.2):c)}
      h.add(px,87,pz,b)}
    h.box(-1,1,82,84,11,12,b);h.box(-6,-4,82,84,10,11,it.b2||b);h.box(3,5,82,84,10,11,it.b2||b);
    return true;
  }
  if(t==='flores'){
    var GR=[70,140,66];vxRingE(h,12.8,12.6,1.3,80,82,function(){return GR});
    for(i=0;i<16;i++){var an2=i*Math.PI/8,fx=Math.round(Math.cos(an2)*12.4-.5),fz=Math.round(Math.sin(an2)*12.2+.5),cc=[c,c2,[250,248,240],b][i%4];
      h.box(fx,fx+2,81,83,fz,fz+2,cc);h.add(fx,82,fz,[250,220,80]);h.add(fx,83,fz,[70,150,70])}
    return true;
  }
  if(t==='orelhas'){
    // arco da cabeça + orelhas
    for(x=-11;x<11;x++){var yy=82+Math.round(5*(1-Math.pow((x+.5)/11.2,2)));h.box(x,x+1,yy-1,yy+1,-1,2,(it.an==='coelho'||it.an==='urso')?c2:vxL(c,.9))}
    [-1,1].forEach(function(sx){
      var cx=sx*6.5;
      if(it.an==='gato'||it.an==='raposa'){
        var hh=it.an==='raposa'?10:8;
        for(y=0;y<hh;y++){var ww=Math.max(1,Math.round((5.5*(1-y/hh))+ (y<hh-2?0:0)));for(var xx=-ww;xx<ww+(ww>2?1:0);xx++)for(z=0;z<2;z++){var X=Math.round(cx+xx-.5);h.add(X,87+y-3,z,(Math.abs(xx)<ww-1&&y<hh-2&&y>1&&z===1)?c2:c)}}
      }else if(it.an==='coelho'){
        for(y=0;y<16;y++){var ww2=y<12?2:(y<14?2:1);for(var xx2=-ww2;xx2<ww2;xx2++)for(z=-1;z<2;z++){var X2=Math.round(cx*.75+xx2-.5)+(sx>0?0:0);h.add(X2+Math.round(sx*y*.12),84+y,z,(Math.abs(xx2+.5)<1&&z===1&&y>1&&y<13)?c2:c)}}
      }else{
        for(y=0;y<4;y++)h.ell(sx*8,0,3.4-(y>2?1:0),3.4-(y>2?1:0),84+y,85+y,function(x,yy,z){return (Math.abs(x+.5-sx*8)<1.8&&Math.abs(z+.5)<1.8&&yy<86)?c2:c});
      }
    });
    return true;
  }
  if(t==='laco'){
    var cx2=5,cy=86;
    for(x=-5;x<-1;x++)for(y=-3;y<4;y++)for(z=0;z<4;z++){if(Math.abs(y)+Math.abs(x+3.5)*1.5>5.5)continue;h.add(cx2+x-2,cy+y,z,c)}
    for(x=1;x<5;x++)for(y=-3;y<4;y++)for(z=0;z<4;z++){if(Math.abs(y)+Math.abs(x-2.5)*1.5>5.5)continue;h.add(cx2+x+2,cy+y,z,c)}
    h.box(cx2-1,cx2+3,cy-2,cy+3,0,4,c2);
    return true;
  }
  if(t==='fone'){
    for(x=-12;x<12;x++){var yy2=80+Math.round(8*Math.sqrt(Math.max(0,1-Math.pow((x+.5)/12.4,2))));h.box(x,x+1,yy2-1,yy2+1,-1,2,c);if(Math.abs(x)>=11)h.box(x,x+1,70,yy2,-1,2,c)}
    [[-15,-12],[11,14]].forEach(function(r){h.box(r[0],r[1],67,79,-5,5,c);h.box(r[0]+(r[0]<0?2:0),r[0]+(r[0]<0?3:1),68,78,-4,4,c2);h.box(r[0],r[1],77,79,-5,5,vxL(c,1.2))});
    return true;
  }
  if(t==='aureola'){
    vxRingE(h,8.8,8.6,2,93,95,function(x,y,z){return y===94?vxL(c,1.1):c});
    return true;
  }
  if(t==='antena'){
    for(x=-11;x<11;x++){var yy3=82+Math.round(3*(1-Math.pow((x+.5)/11.2,2)));h.box(x,x+1,yy3-1,yy3+1,-1,2,c)}
    [-1,1].forEach(function(sx){for(y=83;y<96;y++){var ox=Math.round(sx*(4+(y-83)*.32));h.box(ox-(sx<0?1:0),ox+(sx<0?0:1),y,y+1,0,1,c)}
      vxBall(h,sx*8.6-.5,97,.5,2.6,2.6,2.6,function(x,yy,z){return yy>97?vxL(c2,1.15):c2})});
    return true;
  }
  if(t==='faixa'){
    vxRingE(h,12.9,12.6,1.5,77,80,function(x,y,z){return (y===78&&z>6)?c2:c});
    return true;
  }
  if(t==='bandana'){
    h.dome(0,.5,11.9,12.3,80,6,function(x,y,z){return (((x+40)%4===0&&y%3===0)||((x+42)%4===0&&(y+1)%3===0))?c2:c});
    vxRingE(h,12.5,12.3,1.8,76,81,function(x,y,z){return ((x+z+y)%5===0)?c2:c});
    h.box(-2,2,76,81,-15,-12,c);h.box(-3,-1,68,77,-15,-13,c);h.box(1,3,66,76,-15,-13,c2);
    return true;
  }
  if(t==='hard'){
    h.dome(0,.5,12,12.5,80,10,function(x,y,z){return c});
    h.ell(0,1,14.5,15.5,80,81,c2);h.box(-9,9,80,81,10,17,c2);
    for(z=-11;z<12;z++){var yt=Math.round(80+9.4*Math.sqrt(Math.max(0,1-Math.pow((z-.5)/12,2))));h.box(-1,1,yt,yt+1,z,z+1,c2)}
    h.box(-2,2,84,88,12,13,[250,240,180]);
    return true;
  }
  if(t==='sailor'){
    for(y=80;y<85;y++)h.ell(0,.5,11.4,11.7,y,y+1,function(x,yy,z){return yy<82?b:c});
    h.ell(0,.5,12.6,12.9,85,87,c);h.ell(0,.5,12.6,12.9,85,86,c2);
    h.box(-3,3,82,84,12,13,b);
    return true;
  }
  if(t==='festa'){
    for(y=81;y<99;y++){var rr3=Math.max(.6,9.6*(1-(y-81)/18));h.ell(0,.5,rr3,rr3,y,y+1,function(x,yy,z){return ((yy+Math.floor((x+z+60)/3))&2)?c2:c})}
    vxBall(h,-.5,99.5,.5,2.6,2.6,2.6,b);
    return true;
  }
  if(t==='bruxa'){
    h.ell(0,.5,17.2,17.2,80,82,function(x,y,z){return y===80?c2:c});
    for(y=82;y<98;y++){var k2=(y-82)/16,rr4=Math.max(.7,10.6*(1-k2)),sh=Math.round(Math.max(0,y-90)*.55);h.ell(0,.5-sh,rr4,rr4,y,y+1,function(x,yy,z){return yy<86?b:c})}
    h.ell(0,.5,11,11,85,87,b);h.box(-2,2,84,87,11,12,[216,184,64]);
    return true;
  }
  if(t==='noel'){
    h.dome(0,-.5,12.2,12.6,80,9,c);
    vxTube(h,[[0,87,-3],[0,86,-10],[0,82,-15],[0,76,-17]],5.6,3,function(){return c});
    vxBall(h,0,74.5,-17,3.3,3.3,3.3,function(x,y,z){return ((x+y+z)&3)?c2:vxL(c2,.92)});
    vxRingE(h,12.8,12.6,3,78,82,function(x,y,z){return ((x+y+z)&3)?c2:vxL(c2,.9)});
    return true;
  }
  return false;
}
function vxGlassNew(h,it,zf){
  var z=zf+1,c=it.c,l=it.l,t=it.t,x,y;
  function temples(yy){[-10,9].forEach(function(xx){for(var zz=-1;zz<=zf;zz++)h.paint(xx,yy,zz,c)})}
  if(t==='q'){
    [-8,3].forEach(function(ex){for(var dx=-1;dx<6;dx++)for(var dy=-1;dy<6;dy++){var ring=dx===-1||dx===5||dy===-1||dy===5;h.add(ex+dx,71+dy,z,ring?c:l)}});
    for(x=-2;x<3;x++)h.add(x,74,z,c);temples(74);return true;
  }
  if(t==='a'){
    [-8,3].forEach(function(ex){for(var dy=-1;dy<6;dy++){var x0=dy<=0?1:(dy<=1?0:-1),x1=dy>=4?3:(dy===3?4:5);if(dy>=4){x0=dy===4?0:1;x1=dy===4?4:3}
      x0=dy<=1?(dy===1?-1:0):(dy===2?-1:(dy===3?-1:(dy===4?0:1)));
      for(var dx=-1;dx<6;dx++){var w=dy>=5?(dx>=1&&dx<=3):(dy===4?(dx>=0&&dx<=4):(dy>=2?(dx>=-1&&dx<=5):(dx>=-1&&dx<=5)));if(!w)continue;var edge=dy===-1||dy===5||dx===-1||dx===5||(dy===4&&(dx===0||dx===4))||(dy===5);h.add(ex+dx,71+dy,z,edge?c:l)}}});
    for(x=-2;x<3;x++){h.add(x,75,z,c);}h.add(-1,73,z,c);h.add(0,73,z,c);temples(75);return true;
  }
  if(t==='h'){
    var M=['.XX.XX.','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'];
    [-8,3].forEach(function(ex){for(var r=0;r<6;r++)for(var cx=0;cx<7;cx++){if(M[r].charAt(cx)!=='X')continue;
      var up=r>0&&M[r-1].charAt(cx)==='X',dn=r<5&&M[r+1].charAt(cx)==='X',lf=cx>0&&M[r].charAt(cx-1)==='X',rt=cx<6&&M[r].charAt(cx+1)==='X';
      var ring=!(up&&dn&&lf&&rt);h.add(ex-1+cx,76-r,z,ring?c:l)}});
    h.add(-2,75,z,c);h.add(-1,75,z,c);h.add(0,75,z,c);h.add(1,75,z,c);temples(75);return true;
  }
  if(t==='w'){
    for(x=-10;x<10;x++)for(y=70;y<76;y++){if((x===-1||x===0)&&y<73)continue;h.add(x,y,z,(y===70||y===75||x===-10||x===9)?c:l)}
    temples(73);return true;
  }
  if(t==='e'){
    for(x=-9;x<-2;x++)for(y=70;y<77;y++){if((x===-9||x===-3)&&(y===70||y===76))continue;h.add(x,y,z,c)}
    for(var k=0;k<19;k++){var sx2=-9+k,sy=Math.round(76+k*.2);h.add(sx2,sy,z,c)}
    [-10,9].forEach(function(xx){for(var zz=-9;zz<=zf;zz++)h.paint(xx,78,zz,c)});
    for(x=-10;x<10;x++)h.paint(x,78,-9,c);
    return true;
  }
  if(t==='m'){
    for(x=-10;x<10;x++)for(y=69;y<77;y++){
      var hole=((x>=-8&&x<=-4)||(x>=3&&x<=7))&&y>=71&&y<=75;if(hole)continue;
      if((y===69||y===76)&&(x<-9||x>8))continue;h.add(x,y,z,c)}
    [-10,9].forEach(function(xx){for(y=70;y<76;y++)for(var zz=1;zz<=zf;zz++)h.paint(xx,y,zz,c)});
    return true;
  }
  if(t==='g'){
    [-8,3].forEach(function(ex){for(var dx=-2;dx<7;dx++)for(var dy=-2;dy<7;dy++){
      if((dx===-2||dx===6)&&(dy===-2||dy===6))continue;
      var ring=dx<=-1||dx>=5||dy<=-1||dy>=5;h.add(ex+dx,71+dy,z,ring?c:l)}});
    for(x=-3;x<3;x++)h.add(x,74,z,it.c2);
    vxRingE(h,13,12.6,1.3,72,76,function(){return it.c2});
    return true;
  }
  return false;
}

function vxDress(P,D,it){
  var k=it.k,f=D.f,lw=D.lw,td=D.td,tz=D.tz,aw=D.aw,ad=D.ad,S=VXC,c=it.c,c2=it.c2;
  var fr=function(z,y){return z>=D.dp(y)-1}; // face da frente do tronco
  if(k==='sh'){
    var pat=function(x,y,z){return vxPat(it,c,x,y,z)};
    var y0=it.sl===0?41:40;
    P.torso.rc(function(x,y,z){
      if(y<y0||y>60)return null;
      if(it.sl===0&&(y>=59&&Math.abs(x)>=D.hw(y)-2))return null;  // regata: ombros de fora
      if(it.collar&&((y>=59&&Math.abs(x+.5)<=4.6)||(fr(z,y)&&y>=56&&y<59&&Math.abs(x+.5)>=1.5&&Math.abs(x+.5)<3.6)))return it.collar;
      if(it.pkt&&fr(z,y)&&y>=51&&y<=54&&x>=2&&x<=5)return (y===54||x===2||x===5)?vxL(c,.78):vxL(c,.92);
      if(y===y0&&!it.pat)return vxL(c,.82);
      if(it.polo&&y>=58&&fr(z,y)&&Math.abs(x)>=2&&Math.abs(x)<5)return c2;
      if(y>=59&&fr(z,y)&&Math.abs(x)<3&&!it.polo)return vxL(c,.8);
      if(it.btn&&fr(z,y)&&(x===-1||x===0)&&y>=42&&y<=58&&(y-42)%4===0)return it.btn;
      if(it.polo&&fr(z,y)&&(x===-1||x===0)&&y>=52)return c2;
      return pat(x,y,z)});
    if(it.print)vxPrint(P.torso,D,it);
    ['R','L'].forEach(function(n){
      if(it.sl===0){P['uarm'+n].rc(function(x,y){return y>=57?c:null});return}
      P['uarm'+n].rc(function(x,y,z){return y===49?(it.pat?pat(x,y,z):vxL(c,1.12)):pat(x,y,z)});
      if(it.sl>=2)P['farm'+n].rc(function(x,y,z){var lo=it.sl===3?39:43;return y>=lo?(y===lo?vxL(pat(x,y,z),1.15):pat(x,y,z)):null});
    });
  }else if(k==='pa'){
    var ylo=it.sh===2?30:(it.sh?27:5),pcn=function(x,y,z){return vxPat(it,c,x,y,z)};
    ['R','L'].forEach(function(n,i){
      var sd=i===0?1:-1,ox=sd>0?lw-1:-lw,px0=sd>0?2:-lw+2,hasPk=!!it.pk;
      P['thigh'+n].rc(function(x,y,z){
        if(y<ylo)return it.sh&&y<ylo?S.sk:null;
        if(y===38&&z===4&&(sd>0?x===0:x===-1))return S.bt;
        if(it.side&&x===ox)return it.side;
        if(it.jn&&(x===ox)&&(z===0||z===-1))return it.sm;
        if(hasPk&&z===4&&y>=29&&y<35&&x>=px0&&x<px0+lw-4)return it.pk;
        return pcn(x,y,z)});
      P['shin'+n].rc(function(x,y,z){if(it.sh)return S.sk;if(it.side&&x===ox)return it.side;if(it.jn&&x===ox&&(z===0||z===-1))return it.sm;if(it.cuff&&y<8)return it.cuff;return pcn(x,y,z)});
      if(it.cg){var xo=sd>0?lw:-lw-1;P['thigh'+n].box(xo,xo+1,27,35,-3,4,vxL(c,.92));P['thigh'+n].box(xo,xo+1,33,35,-3,4,vxL(c,.78))}
    });
    if(it.sh)['R','L'].forEach(function(n){P['thigh'+n].rc(function(x,y){return y<ylo?S.sk:null});P['thigh'+n].rc(function(x,y){return (y===ylo)?vxL(c,.85):null})});
  }else if(k==='sp'){
    if(it.sd||it.fl||it.bal){vxShoeOpen(P,D,it);return}
    ['R','L'].forEach(function(n,i){
      var sd=i===0?1:-1,x0=sd>0?0:-lw;
      var ft=P['foot'+n],sh=P['shin'+n];
      ft.rc(function(x,y,z){return y===0?it.c2:((z>=6&&y<3&&it.h===0)?it.c2:c)});
      if(it.lace)ft.rc(function(x,y,z){return (y===4&&z>=0&&z<=4&&(z&1)===0)?it.lace:null});
      if(it.pt){var tx0=x0+2;ft.box(tx0,tx0+lw-4,0,3,8,11,c);ft.box(tx0,tx0+lw-4,0,1,8,11,it.c2)}
      if(it.h===0){ft.rc(function(x,y,z){return (y===3||y===4)&&z<-1?it.tr:null});sh.rc(function(x,y,z){return y<8?it.c2:null})}
      if(it.st)sh.rc(function(x,y,z){return (y>=6&&y<it.h-2&&(((x+y)%5)===0)&&z>=2)?it.st:null});
      if(it.h>0){
        sh.rc(function(x,y,z){return y<it.h?(y===it.h-1?it.tr:c):null});
        if(it.gr){ // galocha: bota de borracha mais grossa
          var xa=sd>0?0:-lw-1,xb=sd>0?lw+1:0;
          sh.box(xa,xb,5,it.h,-6,6,c);ft.box(xa,xb,0,5,-6,9,c);ft.box(xa,xb,0,1,-6,9,it.c2);sh.box(xa,xb,it.h-2,it.h,-6,6,it.c2);
        }else{ft.rc(function(x,y,z){return y>=3&&z>2?c:null})}
      }
    });
  }else if(k==='mc'){
    var pcm=function(x,y,z){return vxPat(it,c,x,y,z)};
    vxDress(P,D,{k:'pa',c:c,c2:it.c2,pat:it.pat,pk:it.pk,sm:it.sm,jn:it.nojn?0:1,sh:it.sh});
    P.torso.rc(function(x,y,z){
      if(y<42||y>60)return null;
      var front=fr(z,y),back=z<-D.dp(y)+2,w=D.hw(y)-1;
      if(front&&y<=58&&Math.abs(x)<5)return (y===50&&Math.abs(x)<3&&z>=D.dp(y)-1&&(x===-1||x===0)?vxL(c,1.2):(y>=47&&y<=50&&Math.abs(x)>=1&&Math.abs(x)<4&&y===48?(it.pk||c):pcm(x,y,z)));
      if(y>=59&&Math.abs(x)>=2&&Math.abs(x)<5&&(front||back))return pcm(x,y,z);
      if(y>=59&&Math.abs(x)>=2&&Math.abs(x)<5&&z>=-2&&z<2)return pcm(x,y,z);
      if(y===58&&front&&Math.abs(x)===4)return it.btn;
      return null});
    P.torso.rc(function(x,y,z){return (y>=42&&y<=46&&fr(z,y)&&Math.abs(x)<5)?pcm(x,y,z):null});
  }else if(k==='av'){
    P.torso.rc(function(x,y,z){
      if(y>=41&&y<=57&&fr(z,y)&&Math.abs(x)<6)return (y>=44&&y<=46&&Math.abs(x)<3)?c2:vxPat(it,c,x,y,z);
      if(y>=58&&y<=60&&Math.abs(x)>=2&&Math.abs(x)<4&&(fr(z,y)||z<-D.dp(y)+1))return c2;
      return null});
    ['R','L'].forEach(function(n,i){var x0=i===0?0:-lw;  // saia: segue as pernas
      var al=it.al||25;for(var yy=al;yy<39;yy++)P['thigh'+n].box(x0,x0+lw,yy,yy+1,5,6,vxPat(it,c,0,yy,0));P['thigh'+n].box(x0,x0+lw,al,al+1,5,6,c2);
    });
  }else if(k==='cs'){
    var ylo=it.hem,T=P.torso;
    T.inflate(ylo>=39?39:ylo,61,c);
    if(it.long||ylo<39){['R','L'].forEach(function(n,i){var sd=i===0?1:-1;P['thigh'+n].inflate(ylo,39,c,sd);if(ylo<22){P['shin'+n].inflate(ylo,22,c,sd);P['shin'+n].rc(function(x,y){return y===ylo?vxL(c,.8):null})}})}
    if(it.open){var od=[];T.each(function(x,y,z){if(y>=ylo&&z>=D.dp(y)&&x>=-2&&x<=1)od.push([x,y,z])});od.forEach(function(d){T.del(d[0],d[1],d[2])})}
    T.rc(function(x,y,z){
      if(y<ylo)return null;
      var front=z>=D.dp(y),edge=Math.abs(x)>=D.hw(y)+1;
      if(it.vest&&y>=39&&(Math.abs(x)>=D.hw(y)-1)&&y>=52)return null;
      if(it.open&&y>=40&&x>=-2&&x<=1&&z>=D.dp(y)-1)return null;
      if(it.open&&front&&(x===-3||x===2)&&y>=40)return it.c2;
      if(it.pocket&&y>=39&&y<=46&&front&&Math.abs(x)<6)return it.pocket;
      if(it.zip&&front&&(x===-1||x===0)&&y>=40)return it.zip;
      if(it.collar&&y>=58&&Math.abs(x+.5)<=5.5&&(front||z<=-D.dp(y)||y>=60))return it.collar;
      if(front&&(x===-1||x===0)){if(it.btn&&y>=40&&y<=58&&(y-40)%5===0)return it.btn;return it.c2?vxL(c,.9):null}
      if(it.trim&&y===ylo)return it.trim;
      if(y===ylo)return vxL(c,.8);
      return vxPat(it,c,x,y,z)});
    if(it.fur){T.rc(function(){return null});for(var fx=-7;fx<7;fx++)for(var fy=58;fy<62;fy++)for(var fz=-7;fz<7;fz++)T.add(fx,fy,fz,((fx+fy+fz)&3)?it.fur:vxL(it.fur,.9))}
    ['R','L'].forEach(function(n){
      if(it.sl===0){return}
      var U=P['uarm'+n],F=P['farm'+n];
      U.inflate(49,61,c);U.rc(function(x,y,z){return c});
      if(it.sl>=2){F.inflate(it.sl===3?39:43,49,c);F.rc(function(x,y,z){var lo=it.sl===3?39:43;return y>=lo?c:null});}
      if(it.sl===3)F.rc(function(x,y,z){return y===39?(it.trim||vxL(c,.8)):null});
    });
    if(it.vest){['R','L'].forEach(function(n){P['uarm'+n].rc(function(x,y){return y>=56?VXC.uw:(VXC.sk)});});
      T.rc(function(x,y,z){return (y>=52&&Math.abs(x)>=D.hw(y)&&false)?null:null})}
    if(it.hood){T.box(-6,6,56,64,-9,-5,c);T.box(-6,6,60,64,-5,-3,c2||c)}
    T.rc(function(x,y,z){return null});
    if(it.k==='cs'&&it.sm)['R','L'].forEach(function(n){P['uarm'+n].rc(function(x,y,z){return y===49?it.sm:null})});
  }else if(k==='sc'){
    P.torso.box(-5,5,59,63,-5,5,c);P.torso.rc(function(x,y,z){return (y===60||y===62)?c2:null});
    P.torso.box(-4,0,44,59,tz,tz+1,c);
    for(var y=44;y<59;y+=3)P.torso.box(-4,0,y,y+1,tz,tz+1,c2);
  }else if(k==='bd'){
    P.torso.box(-5,5,59,62,-5,5,c);
    for(var r=0;r<5;r++)P.torso.box(-4+r,4-r,58-r,59-r,tz-1,tz,r%2?c:c);
    [[-2,59],[1,59],[-1,57],[0,57],[-1,59]].forEach(function(p){P.torso.paint(p[0],p[1],tz-1,c2)});
    P.torso.box(-1,1,54,55,tz-1,tz,c);
  }else if(k==='gv'){
    var TT=P.torso,zq=function(y){return D.dp(y)};
    TT.box(-1,1,56,59,zq(57),zq(57)+1,it.c2);
    for(var gy=46;gy<56;gy++)TT.box(gy>=49?-1:-2,gy>=49?1:2,gy,gy+1,zq(gy),zq(gy)+1,(it.str&&(gy&1))?it.c2:c);
    TT.box(-1,1,45,46,zq(45),zq(45)+1,it.c2);
  }else if(k==='bw'){
    var TW=P.torso,zw=D.dp(58);
    TW.box(-5,-1,57,60,zw,zw+1,c);TW.box(1,5,57,60,zw,zw+1,c);TW.box(-1,1,57,60,zw,zw+2,it.c2);TW.box(-4,-2,58,59,zw+1,zw+2,vxL(c,1.15));TW.box(2,4,58,59,zw+1,zw+2,vxL(c,1.15));
  }else if(k==='cl'||k==='ch'){
    var TC=P.torso,cols=[c,c2,it.c3||c],gr=[70,150,70];
    for(var ci=0;ci<9;ci++){var cy=59-ci,cx=Math.round(5-ci*.5),zc=D.dp(cy);
      [1,-1].forEach(function(sg){var xx=sg>0?cx:-cx-1;
        if(k==='cl'){TC.box(xx,xx+1,cy,cy+1,zc,zc+1,cols[ci%3]);if(ci%2)TC.box(xx-(sg>0?1:-1),xx-(sg>0?1:-1)+1,cy,cy+1,zc,zc+1,gr)}
        else TC.box(xx,xx+1,cy,cy+1,zc,zc+1,it.pearl?cols[ci%2]:c)})}
    var zq2=D.dp(50);
    if(k==='cl'){TC.box(-2,2,49,52,zq2,zq2+1,cols[0]);TC.box(-1,1,50,51,zq2,zq2+1,cols[1])}
    else{TC.box(-1,1,48,51,zq2,zq2+1,it.pearl?c:c2);TC.box(-1,1,50,51,zq2,zq2+2,it.pearl?c:c2)}
  }else if(k==='bt'){
    vxBelt(P,D,it);
  }else if(k==='bk'){
    vxBack(P,D,it);
  }else if(k==='dr'){
    vxDress(P,D,{k:'sh',c:c,c2:it.c2,c3:it.c3,pat:it.pat,sl:it.sl,y0:41});
    if(it.waist)P.torso.rc(function(x,y,z){return (y===44||y===45)?it.waist:null});
    vxSkirt(P,D,it);
  }else if(k==='sk'){
    vxSkirt(P,D,it);
  }else if(k==='lv'){
    var yh=it.long?47:41;
    ['R','L'].forEach(function(n){P['farm'+n].rc(function(x,y,z){return y<=yh?((it.cuff&&y===yh)?it.cuff:c):null});P['farm'+n].inflate(35,yh,vxL(c,1.1))});
  }
}
/* esqueleto de grupos (pivôs). Tudo em unidades de voxel; o grupo raiz tem escala VXU. x espelhado: lado direito do personagem = -x */
function vxRig(g,hr,eq,mat){
  var parts=vxParts(g,hr,eq),D=vxDims(g),shx=D.hw(60)+D.aw/2,hx=D.lw/2,root=new THREE.Group(),G={};
  function node(name,parent,pv,pp,part){
    var gr=new THREE.Group();gr.position.set(pv[0]-pp[0],pv[1]-pp[1],pv[2]-pp[2]);parent.add(gr);G[name]=gr;
    if(part){var m=new THREE.Mesh(part.geo(),mat);m.position.set(-pv[0],-pv[1],-pv[2]);m.castShadow=true;gr.add(m)}
    return gr;
  }
  var Z=[0,0,0],hip=[0,39,0];
  node('upper',root,hip,Z,parts.torso);
  node('head',G.upper,[0,62,0],hip,parts.head);
  if(parts.hairlong)node('hairlong',G.upper,[0,86,-6],hip,parts.hairlong);
  [['R',-1],['L',1]].forEach(function(s){
    var n=s[0],sx=s[1],sh=[sx*shx,60,0],el=[sx*shx,49,0],hp=[sx*hx,39,0],kn=[sx*hx,22,0],an=[sx*hx,5,0];
    node('uarm'+n,G.upper,sh,hip,parts['uarm'+n]);node('farm'+n,G['uarm'+n],el,sh,parts['farm'+n]);
    node('thigh'+n,root,hp,Z,parts['thigh'+n]);node('shin'+n,G['thigh'+n],kn,hp,parts['shin'+n]);node('foot'+n,G['shin'+n],an,kn,parts['foot'+n]);
  });
  root.scale.set(VXU,VXU,VXU);
  return {root:root,G:G,g:g};
}

/* ---- marcha: pé apoiado no chão (sem deslizar) ---- */
var VXLEG=34,VXS0=17,VXDUTY=.5;
function vxSm(w){w=w<0?0:(w>1?1:w);return w*w*(3-2*w)}
function vxLeg(s,k,fa){var a=s/(VXLEG*Math.cos(k/2));a=Math.max(-.98,Math.min(.98,a));return {h:k/2+Math.asin(a),k:k,fa:fa}}
function vxGait(ph,s0){
  var o={},nm=['R','L'],of=[0,.5];
  for(var i=0;i<2;i++){
    var u=(ph+of[i])%1,s,k,fa,w;
    if(u<VXDUTY){s=s0*(1-2*u/VXDUTY);k=0;w=u/VXDUTY;fa=10*VXDEG*(1-vxSm(w/.25))-24*VXDEG*vxSm((w-.7)/.3)}
    else{w=(u-VXDUTY)/(1-VXDUTY);s=-s0+2*s0*vxSm(w);k=72*VXDEG*Math.pow(Math.sin(Math.PI*Math.min(1,w)),1.1);fa=-24*VXDEG+34*VXDEG*vxSm(w)}
    o[nm[i]]=vxLeg(s,k,fa);
  }
  return o;
}
