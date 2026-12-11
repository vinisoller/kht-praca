/* ===== Troféus dourados de prestígio (um por planta, desbloqueado no prestígio 4) ===== */
var TFP={},TFIC={},TFQ=[],TFT=0,TFS=[],TFG=null;
function tfBox(o,x0,y0,z0,x1,y1,z1,c){
  var r=c>>16&255,g=c>>8&255,b=c&255,F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],lo=[x0,y0,z0],hi=[x1,y1,z1];
  F.forEach(function(f){
    var ax=f[0]?0:(f[1]?1:2),sg=f[0]+f[1]+f[2],pl=sg>0?hi[ax]:lo[ax],ua=(ax+1)%3,va=(ax+2)%3,
      us=[lo[ua],hi[ua],hi[ua],lo[ua]],vs=[lo[va],lo[va],hi[va],hi[va]],ord=sg>0?[0,1,2,3]:[3,2,1,0],n0=o.P.length/3;
    for(var k=0;k<4;k++){var j=ord[k],p=[0,0,0];p[ax]=pl;p[ua]=us[j];p[va]=vs[j];o.P.push(p[0],p[1],p[2]);o.N.push(f[0]*127,f[1]*127,f[2]*127);o.C.push(r,g,b)}
    o.I.push(n0,n0+1,n0+2,n0,n0+2,n0+3);
  });
}
function tfPack(o){return{P:new Float32Array(o.P),N:new Int8Array(o.N),C:new Uint8Array(o.C),I:o.P.length/3>65535?new Uint32Array(o.I):new Uint16Array(o.I)}}
function tfGold(r,g,b,lo,hi){
  var l=(.299*r+.587*g+.114*b)/255,t=Math.max(0,Math.min(1,(l-lo)/Math.max(.05,hi-lo))),a,c,u;
  t=Math.pow(t,.9);
  if(t<.5){a=[96,56,0];c=[214,150,0];u=t*2}else{a=[214,150,0];c=[255,236,120];u=(t-.5)*2}
  return[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u,a[2]+(c[2]-a[2])*u];
}
function trophyParts(cid){
  if(TFP[cid]!==undefined)return TFP[cid];
  var src=null;try{src=vxIconParts(cid)}catch(e){src=null}
  if(!src||!src.length){TFP[cid]=null;return null}
  var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9,i;
  src.forEach(function(m){var P=m.P;for(i=0;i<P.length;i+=3){if(P[i]<x0)x0=P[i];if(P[i]>x1)x1=P[i];if(P[i+1]<y0)y0=P[i+1];if(P[i+1]>y1)y1=P[i+1];if(P[i+2]<z0)z0=P[i+2];if(P[i+2]>z1)z1=P[i+2]}});
  var h=y1-y0,w=Math.max(x1-x0,z1-z0);if(!(h>0)||!(w>0)){TFP[cid]=null;return null}
  var sc=Math.min(.95/h,.72/w),cx=(x0+x1)/2,cz=(z0+z1)/2,yb=.215,gp={P:[],N:[],C:[],I:[]},nv=0,lo=1,hi=0;
  src.forEach(function(m){var C=m.C;for(var q=0;q<C.length;q+=3){var l=(.299*C[q]+.587*C[q+1]+.114*C[q+2])/255;if(l<lo)lo=l;if(l>hi)hi=l}});
  src.forEach(function(m){
    var P=m.P,N=m.N,C=m.C,I=m.I,n=P.length/3,j;
    for(j=0;j<n;j++){
      gp.P.push((P[j*3]-cx)*sc,(P[j*3+1]-y0)*sc+yb,(P[j*3+2]-cz)*sc);
      gp.N.push(N[j*3],N[j*3+1],N[j*3+2]);
      var gc=tfGold(C[j*3],C[j*3+1],C[j*3+2],lo,hi);gp.C.push(Math.round(gc[0]),Math.round(gc[1]),Math.round(gc[2]));
    }
    for(j=0;j<I.length;j++)gp.I.push(I[j]+nv);nv+=n;
  });
  var pd={P:[],N:[],C:[],I:[]};
  tfBox(pd,-.44,0,-.44,.44,.1,.44,0x86837b);
  tfBox(pd,-.38,.1,-.38,.38,.17,.38,0xb3afa4);
  tfBox(pd,-.34,.17,-.34,.34,.215,.34,0xd9a400);
  tfBox(pd,-.17,.03,.44,.17,.09,.465,0xe8b000);
  var res={ped:tfPack(pd),gold:tfPack(gp)};TFP[cid]=res;return res;
}
function tfGeo(m){
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(m.P,3));g.setAttribute('normal',new THREE.BufferAttribute(m.N,3,true));g.setAttribute('color',new THREE.BufferAttribute(m.C,3,true));g.setIndex(new THREE.BufferAttribute(m.I,1));
  return g;
}
function trophyMesh(id){
  var cid=DECO[id].trophy,P=trophyParts(cid),g=new THREE.Group();
  if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
  if(!TFG)TFG=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x4a3300});
  if(!P){g.add(mesh(new THREE.BoxGeometry(.5,.6,.5),0xe0a800,0,.3,0));return g}
  var a=new THREE.Mesh(tfGeo(P.ped),VMAT),b=new THREE.Mesh(tfGeo(P.gold),TFG),gp=new THREE.Group();
  a.castShadow=a.receiveShadow=true;b.castShadow=true;gp.add(b);g.add(a);g.add(gp);g.userData.tf=gp;TFS.push(g);
  return g;
}
function tfAlive(o){for(var n=0;o&&o.parent&&n<40;n++)o=o.parent;return o===scene}
function tfSpin(ts){
  for(var i=TFS.length-1;i>=0;i--){var g=TFS[i];if(!tfAlive(g)){TFS.splice(i,1);continue}g.userData.tf.rotation.y=ts*.0007}
}
function trophyImg(cid,h){
  var u=TFIC[cid];
  if(u===undefined){if(TFQ.indexOf(cid)<0)TFQ.push(cid);if(!TFT)TFT=setTimeout(tfStepI,30);return '<img data-tfi="'+cid+'" src="@@IMG:img-23.gif@@" alt="" style="height:'+h+'px;width:'+h+'px">'}
  return u?'<img src="'+u+'" alt="" style="height:'+h+'px;width:'+h+'px">':'<span style="font-size:'+Math.round(h*.7)+'px">🏆</span>';
}
function tfStepI(){
  TFT=0;var c=TFQ.shift();
  if(c){var u=null;try{var P=trophyParts(c);u=P?vxIconRender('tf_'+c,[P.ped,P.gold]):null}catch(e){u=null}TFIC[c]=u;
    if(u)Array.prototype.forEach.call(document.querySelectorAll('img[data-tfi="'+c+'"]'),function(im){im.src=u;im.removeAttribute('data-tfi')})}
  if(TFQ.length)TFT=setTimeout(tfStepI,30);
}
function trophyOwned(k){return wsHave(k)>0}
function trophyCard(k,card,pick){
  var o=DECO[k],c=crop(o.trophy),pl=prestige(c.id),n=(S.pr&&S.pr[c.id])||0,un=pl>=4,own=trophyOwned(k);
  card({n:c.n,e:trophyImg(c.id,64),lock:0,rk:un?(own?2:0):3,sk:-n,
    pg:{lv:0,tag:'🏆 Troféu',dim:!un,pst:un?['Prestígio máximo!','Estátua dourada para a fazenda']:['Chegue ao prestígio 4','para liberar o troféu'],chips:[un?(own?'✔ Já está na fazenda':'✨ Desbloqueado'):prShort(c)]},
    price:null,off:!un||own,btn:own?'Na fazenda ✓':(un?'Colocar':'🔒 Prestígio 4'),fn:function(){pick(k,'Troféu: '+c.n)}});
}