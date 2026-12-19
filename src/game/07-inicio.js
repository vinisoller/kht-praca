
var VF=[[0,1,2,1],[0,-1,2,1],[2,1,0,1],[2,-1,0,1],[1,1,0,2]],VMAT=null,GEOC={};
function vcuts(lo,hi,per){var r=[lo];for(var k=Math.floor(lo/per+1e-9)+1;k*per<hi-1e-6;k++)r.push(k*per);r.push(hi);return r}
/* padrão artístico das construções (VXART): pedra em tijolos desencontrados com tons variados, tábuas com tons diferentes,
   leve variação por bloco, sujeira perto do chão e topo um pouco mais claro */
var VXART=1;
function vxh(a,b,c){var v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v)}
function vxmix(a,b,t){var r=(a>>16&255)*(1-t)+(b>>16&255)*t,g=(a>>8&255)*(1-t)+(b>>8&255)*t,bl=(a&255)*(1-t)+(b&255)*t;return (Math.round(r)<<16)|(Math.round(g)<<8)|Math.round(bl)}
function vxss(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u)}
/* oclusão de ambiente nos vértices (estilo voxel): cantos e encontros de blocos ficam um pouco mais escuros.
   Calculada uma vez ao montar o modelo, sem custo por quadro. window.VXAO=false desliga. */
var VXAOL=[1,.8,.66,.54];
function vxAoIdx(a){
  var CS=.25,H={},big=[],i;
  for(i=0;i<a.length;i+=10){
    if(a[i]>=a[i+1]||a[i+2]>=a[i+3]||a[i+4]>=a[i+5])continue;
    var b=[a[i]/1000,a[i+2]/1000,a[i+4]/1000,a[i+1]/1000,a[i+3]/1000,a[i+5]/1000];
    var x0=Math.floor(b[0]/CS),x1=Math.floor(b[3]/CS),y0=Math.floor(b[1]/CS),y1=Math.floor(b[4]/CS),z0=Math.floor(b[2]/CS),z1=Math.floor(b[5]/CS);
    if((x1-x0+1)*(y1-y0+1)*(z1-z0+1)>300){big.push(b);continue}
    for(var x=x0;x<=x1;x++)for(var y=y0;y<=y1;y++)for(var z=z0;z<=z1;z++){var k=x+'|'+y+'|'+z;(H[k]||(H[k]=[])).push(b)}
  }
  function inb(b,x,y,z){return x>b[0]&&x<b[3]&&y>b[1]&&y<b[4]&&z>b[2]&&z<b[5]}
  return function(x,y,z){
    if(y<=0)return 1;   /* abaixo do chão conta como cheio (encontro com o chão escurece) */
    var L=H[Math.floor(x/CS)+'|'+Math.floor(y/CS)+'|'+Math.floor(z/CS)],j;
    if(L)for(j=0;j<L.length;j++)if(inb(L[j],x,y,z))return 1;
    for(j=0;j<big.length;j++)if(inb(big[j],x,y,z))return 1;
    return 0;
  };
}
function voxArr(a){
  var P=[],N=[],C=[],I=[],nv=0,occ=window.VXAO===false?null:vxAoIdx(a),AE=.09;
  for(var i=0;i<a.length;i+=10){
    if(a[i]>=a[i+1]||a[i+2]>=a[i+3]||a[i+4]>=a[i+5])continue;
    var lo=[a[i]/1000,a[i+2]/1000,a[i+4]/1000],hi=[a[i+1]/1000,a[i+3]/1000,a[i+5]/1000],pt=a[i+7],per=a[i+9]/2000,c1=a[i+6],c2=a[i+8],raw=pt===4,rock=pt===5;if(raw||rock)pt=3;
    var bf=VXART?1+(vxh(i,lo[0]+hi[2],lo[1])-.5)*.07:1;
    for(var fi=0;fi<5;fi++){
      var F=VF[fi],ax=F[0],sg=F[1],ua=F[2],va=F[3],fv=sg>0?hi[ax]:lo[ax];
      var pp=(pt===3&&ax===1)?Math.max(per,.08):per,R=[];
      if(VXART&&!raw&&!rock&&pt===3&&pp>0&&ax!==1){
        /* tijolos: fileiras na altura, largura 2× com junta desencontrada a cada fileira */
        var bh=Math.max(per,.08),bw=bh*2,vr=vcuts(lo[va],hi[va],bh);
        for(var iv=0;iv<vr.length-1;iv++){var row=Math.floor((vr[iv]+vr[iv+1])/2/bh+1e-9),off=(row&1)?bw/2:0,ur=vcuts(lo[ua]-off,hi[ua]-off,bw);
          for(var iu=0;iu<ur.length-1;iu++){var u0=ur[iu]+off,u1=ur[iu+1]+off,cu=Math.floor(((u0+u1)/2-off)/bw+1e-9),t=vxh(cu*3.1+ax,row,fv*7.3);var bc=t<.5?c1:c2;if(vr[iv+1]<.3&&vxh(cu,row,fv+3.3)<.22)bc=vxmix(bc,0x5f8a3a,.45);R.push([u0,u1,vr[iv],vr[iv+1],bc,1+(vxh(row,cu,ax+fv)-.5)*.24,1])}}
      }else{
        var uc=(pt===1||pt===3)&&pp>0?vcuts(lo[ua],hi[ua],pp):[lo[ua],hi[ua]];
        var vc=(pt===2||pt===3)&&pp>0?vcuts(lo[va],hi[va],pp):[lo[va],hi[va]];
        for(var iu=0;iu<uc.length-1;iu++)for(var iv=0;iv<vc.length-1;iv++){
          var col=c1,f=bf;
          if(pt){var mu=Math.floor((uc[iu]+uc[iu+1])/2/pp+1e-9),mv=Math.floor((vc[iv]+vc[iv+1])/2/pp+1e-9),sel=(pt===1?mu:(pt===2?mv:mu+mv));
            if(rock){var t3=vxh(mu+fv*3.7,mv,i*.37+ax);col=t3<.34?c1:(t3<.67?c2:vxmix(c1,c2,.5));f=1+(vxh(mv*1.3,mu,i+ax)-.5)*.34}
            else if(VXART&&!raw&&pt===3){var t2=vxh(mu,mv,fv*5.1+i);col=t2<.5?c2:c1;f=1+(vxh(mv,mu,i)-.5)*.2}
            else{if(((sel&1)===0))col=c2;if(VXART)f=1+(vxh(sel,i,ax)-.5)*.18}}
          R.push([uc[iu],uc[iu+1],vc[iv],vc[iv+1],col,raw?1:f,VXART&&!raw&&!rock&&pt&&pp>=.05?1:0]);
        }
      }
      var cyc=((ua+1)%3===va),flip=(cyc?1:-1)*sg<0,J=[];
      if(VXART)R.forEach(function(r){if(r[6]){J.push([r[0],r[1],r[2],r[3],r[4],r[5]*.55,0,-1]);var g=Math.min(.012,(r[1]-r[0])*.12,(r[3]-r[2])*.12);r[0]+=g;r[1]-=g;r[2]+=g;r[3]-=g}});
      R=J.concat(R);
      for(var ri=0;ri<R.length;ri++){
        var r=R[ri],col=r[4],cr=(col>>16&255)/255,cg=(col>>8&255)/255,cb=(col&255)/255,fz=fv+(r[7]===-1?-.003*sg:0);
        var us=[r[0],r[1],r[1],r[0]],vs=[r[2],r[2],r[3],r[3]],ord=flip?[3,2,1,0]:[0,1,2,3];
        for(var k=0;k<4;k++){var p=[0,0,0],j=ord[k];p[ax]=fz;p[ua]=us[j];p[va]=vs[j];P.push(p[0],p[1],p[2]);var n=[0,0,0];n[ax]=sg;N.push(n[0],n[1],n[2]);
          var m=r[5];if(VXART){if(ax!==1)m*=.66+.34*vxss(p[1]/.5);else if(sg>0)m*=1.05}
          if(occ&&r[7]!==-1){var du=us[j]>(r[0]+r[1])/2?1:-1,dv=vs[j]>(r[2]+r[3])/2?1:-1,b0=p.slice();b0[ax]+=sg*AE;
            var q1=b0.slice(),q2=b0.slice(),q3=b0.slice();q1[ua]+=du*AE;q2[va]+=dv*AE;q3[ua]+=du*AE;q3[va]+=dv*AE;
            var s1=occ(q1[0],q1[1],q1[2]),s2=occ(q2[0],q2[1],q2[2]),lv=(s1&&s2)?3:s1+s2+occ(q3[0],q3[1],q3[2]);m*=VXAOL[lv]}
          C.push(Math.min(1,cr*m),Math.min(1,cg*m),Math.min(1,cb*m))}
        I.push(nv,nv+1,nv+2,nv,nv+2,nv+3);nv+=4;
      }
    }
  }
  return {P:P,N:N,C:C,I:I};
}
function voxGeo(a,key){
  if(key&&GEOC[key])return GEOC[key];
  var r=voxArr(a),g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(r.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(r.N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(r.C,3));g.setIndex(r.I);
  if(key)GEOC[key]=g;return g;
}
function vLevel(id,d){
  if(BLD[id]||WSLIM[id]||id==='galpao'||id==='centro')return Math.min(3,(d&&d.lv)||1);
  return 1;
}
/* oficinas e galpão: antes o visual dependia do nível do jogador; agora cada uma tem o próprio nível (começa em 1) */
function wsMigrate(){
  if(S.wsv)return;S.wsv=1;var L=level().l;
  function old(id){if(id==='galpao')return L>=26?3:(L>=18?2:1);return Math.max(1,Math.min(3,WSLIM[id].filter(function(l){return L>=l}).length))}
  S.deco.concat(S.stor||[]).forEach(function(d){if((WSLIM[d.id]||d.id==='galpao')&&d.lv===undefined)d.lv=old(d.id)});
}
var WSUPL={lagop:[16,24],moinho:[18,26],padaria:[20,28],queijaria:[22,30],composteira:[25,33],galpao:[18,26]};
function wsUpCost(id,lv){return Math.round(DECO[id].cost*(lv===1?1:2.2)/50)*50}
function upgradeWs(d){
  var lv=d.lv||1,O=DECO[d.id];if(lv>=3)return;
  var rq=WSUPL[d.id][lv-1],c=wsUpCost(d.id,lv);
  if(level().l<rq){say('Evoluir exige o nível '+rq+'.');return}
  var miss=S.coins<c;
  showInfo(ic2({ic:pvimg(d.id,O.e,56),name:'Evoluir '+O.n,tags:['Nível '+lv+' → '+(lv+1),'de 3'],cols:2,tiles:[{e:'🪙',l:'Custo',v:NF(c),s:miss?'<span style="color:#c0392b">faltam '+NF(c-S.coins)+'</span>':''},{e:'✨',l:'Ganha',v:(d.id==='lagop'?'+10 peixes · '+(5+lv)+'×'+(4+lv):d.id==='galpao'?'Visual melhor':'+2 vagas na fila'),s:(d.id!=='lagop'&&d.id!=='galpao'?'fila '+wsMax(d)+' → '+wsMax({lv:lv+1}):'')}]}),[{t:'⬆️ Evoluir',f:function(){
    if(S.coins<c){say('Faltam '+(c-S.coins)+' Koins para evoluir.');return}
    if(d.id==='lagop'&&!pondRoom(d)){say('Não há espaço livre ao redor do lago. Mova ou guarde o que está encostado nele.');return}
    if(SV.on){SV.upgrade(d);return}
    S.coins-=c;S.st.spent+=c;d.lv=lv+1;rebuildDeco();save();hud();
    var gg=DG[S.deco.indexOf(d)];if(gg)buildFx(d,gg);
  }}]);
}
/* utilidades de blocos (BMD): remove blocos por índice / extrai blocos deslocados */
function bxDrop(a,idx){var s={},o=[],i,k;for(k=0;k<idx.length;k++)s[idx[k]]=1;for(i=0;i<a.length;i+=10)if(!s[i/10])for(k=0;k<10;k++)o.push(a[i+k]);return o}

/* ===== Animações das construções em voxel — parte pura (estado em função do tempo, sem three) =====
   BFXD[id+nível]: sm = índices dos blocos de fumaça parada no modelo (removidos e trocados por fumaça animada) · ch = chaminés [x,y,z]
   vn = cata-vento {i: bloco da seta antiga (removido), p: centro do cata-vento [x,y,z]} · ft = penas [x0,x1,z0,z1,y] · hy = palha [x0,x1,z0,z1,topo]
   fl = moscas [cx,cy,cz,rx,rz] · bb = bolhas/vapor [x0,x1,z0,z1,y] · sp = brilhos [x,y,z,deslize]
   Coordenadas = unidades do modelo (BMD/1000). make(k).step(t,act,vento,rot) preenche g[i].a = n×7 floats: x,y,z,sx,sy,sz,rotY (tamanho 0 = oculto). */
var BFXD={
 casa1:{sm:[56,57,58],ch:[[-0.603,2.16,-0.37]]},
 casacampo1:{sm:[55,56,57],ch:[[-0.885,2.11,-0.35]]},
 casagrande1:{sm:[77,78,79,82,83,84],ch:[[-0.58,3.11,-0.7],[0.52,3.06,-0.2]]},
 padaria1:{sm:[60,61,62],ch:[[0.545,2.21,-0.325]]},
 padaria2:{sm:[60,61,62,68,69,70],ch:[[0.475,2.21,-0.315],[1.145,1.29,-0.115]]},
 padaria3:{sm:[94,95,96,102,103,104],ch:[[0.575,2.66,-0.38],[1.245,1.29,-0.18]]},
 queijaria1:{sm:[59,60,61],ch:[[-0.755,2.06,-0.31]],sp:[[.675,.23,.79],[.525,.13,.84]]},
 queijaria2:{sm:[59,60,61],ch:[[-1.037,2.06,-0.31]],sp:[[.392,.33,.79],[.242,.13,.84]]},
 queijaria3:{sm:[59,60,61],ch:[[-1.037,2.76,-0.31]],sp:[[.392,.33,.79],[.242,.13,.84]]},
 galinheiro1:{ft:[-.7,.7,.4,.8,.85]},
 galinheiro2:{ft:[-.8,.8,.4,.85,.85]},
 galinheiro3:{ft:[-.8,.8,.45,.9,.85],vn:{i:28,p:[.065,2.32,-.125]}},
 chiqueiro1:{fl:[0,.42,.4,.75,.4]},
 chiqueiro2:{fl:[-.15,.5,.4,.8,.45]},
 chiqueiro3:{fl:[-.15,.5,.4,.8,.45]},
 celeiro1:{hy:[[-.9,-.5,.6,.9,.3],[-.35,-.05,.69,.91,.22]]},
 celeiro2:{hy:[[-1.05,-.65,.7,1,.52],[-.55,-.25,.72,.98,.24]]},
 celeiro3:{hy:[[-1.125,-.725,.725,1.025,.52],[-.645,-.305,.745,1.005,.26]],vn:{i:80,p:[-.025,2.87,-.225]}},
 composteira1:{bb:[[-.28,.5,-.26,.13,.28]],st:.55},
 composteira2:{bb:[[.04,.53,-.3,.07,.28],[-.58,-.1,-.3,.07,.28]],st:.55},
 composteira3:{bb:[[.32,.68,-.26,.02,.28],[-.18,.18,-.26,.02,.28],[-.68,-.32,-.26,.02,.28]],st:.35},
 galpao1:{sp:[[-.87,.25,.855]]},
 galpao2:{sp:[[-1.17,.25,.865],[.63,.23,.865],[1.13,.25,.315]]},
 galpao3:{sp:[[-1.17,.25,.79],[1.13,.25,.24],[-.64,1.4,.7,.66]]}
};
/* cata-vento: 4 pás coloridas (vermelha, amarela, azul e verde) em volta de um miolo claro; blocos em milésimos, eixo no centro, pás no plano x-y */
var VANEB=[34,189,0,88,-16,16,15222060,0,0,0,-88,0,34,189,-16,16,15911244,0,0,0,-189,-34,-88,0,-16,16,4165590,0,0,0,0,88,-189,-34,-16,16,6076462,0,0,0,-35,35,-35,35,-40,40,16183520,0,0,0];
var BFX=(function(){
  function H(a,b){var v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
  function fr(x){return x-Math.floor(x)}
  function ss(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u)}
  function sz(a,i,x,y,z,sx,sy,sz2,ry){var k=i*7;a[k]=x;a[k+1]=y;a[k+2]=z;a[k+3]=sx;a[k+4]=sy;a[k+5]=sz2;a[k+6]=ry}
  function make(key){
    var D=BFXD[key];if(!D)return null;
    var g=[],fn=[];
    function add(c,n,l,f){var o={c:c,n:n,l:l||0,a:new Float32Array(n*7)};g.push(o);fn.push(f(o.a));return o}
    /* fumaça das chaminés no estilo da Peixaria: blocos translúcidos que nascem pequenos na boca da chaminé,
       crescem, giram, são levados pelo vento e somem aos poucos (opacidade por partícula em o.op) */
    if(D.ch){var och=add(0xeef1f5,D.ch.length*5,0,function(a){return function(t,act,wd,cs,sn){
      var NP=5,P=4,e=.8+.2*act,nv=act>.5?5:3,op=och.op;
      D.ch.forEach(function(c,ci){for(var i=0;i<NP;i++){
        var u=fr(t/P+i/NP+ci*.37),k=ci*NP+i;
        if(i>=nv){sz(a,k,0,0,0,0,0,0,0);op[k]=0;continue}
        var s=(.09+.26*u)*e,w=(.03+.38*u*u)*wd,wob=.03*Math.sin(u*9+ci+i),
            dx=w*.7071+wob*.7071,dz=-w*.7071-wob*.7071;
        sz(a,k,c[0]+dx*cs-dz*sn,c[1]+.02+1.0*u*(.7+.3*act),c[2]+dx*sn+dz*cs,s,s,s,.6+u*1.6+i*1.7+ci);
        op[k]=.6*(1-u)*Math.min(1,u*7)*(.75+.25*act)
      }})}});och.op=new Float32Array(D.ch.length*5);och.sm=1}
    if(D.ft)add(0xfffbe8,3,0,function(a){return function(t,act,wd,cs,sn){
      var r=D.ft,P=6.5;
      for(var j=0;j<3;j++){
        var q=t/P+j/3,kk=Math.floor(q),u=q-kk,x0=r[0]+(r[1]-r[0])*H(j,kk),z0=r[2]+(r[3]-r[2])*H(j+7,kk),
            wx=.35*wd*u,wz=-.2*wd*u,x=x0+.1*Math.sin(u*13+j*2)+wx*cs-wz*sn,z=z0+.07*Math.cos(u*10+j)+wx*sn+wz*cs,y=r[4]-(r[4]-.04)*u,s=.095*(1-ss((u-.88)/.12))*ss(u/.06);
        sz(a,j,x,y,z,s,s*.3,s*.6,u*9+j)
      }}});
    if(D.hy)add(0xe3bf5f,D.hy.length*3,0,function(a){return function(t,act,wd,cs,sn){
      for(var ri=0;ri<D.hy.length;ri++){var r=D.hy[ri];for(var j=0;j<3;j++){
        var id=ri*3+j,P=4.2+j*.8+ri*.5,q=t/P+j*.31+ri*.17,kk=Math.floor(q),u=q-kk,x0=r[0]+(r[1]-r[0])*H(id,kk),z0=r[2]+(r[3]-r[2])*H(id+9,kk),
            wx=.8*wd*u,wz=-.45*wd*u,x=x0+.04*Math.sin(u*17+id)+wx*cs-wz*sn,z=z0+wx*sn+wz*cs,y=r[4]+.05+.5*(4*u*(1-u))*(.6+.4*H(id+3,kk)),s=.08*ss(u/.08)*(1-ss((u-.9)/.1));
        sz(a,id,x,y,z,s,s*.4,s*.8,u*8+id)
      }}}});
    if(D.fl)add(0x2b2b2b,3,0,function(a){return function(t,act,wd,cs,sn){
      var r=D.fl;
      for(var j=0;j<3;j++){
        var x=r[0]+r[3]*Math.sin(t*1.9+j*2.1)*Math.cos(t*.7+j)+.012*Math.sin(t*31+j),z=r[2]+r[4]*Math.sin(t*2.3+j*1.4)+.012*Math.cos(t*27+j),y=r[1]+.07*Math.sin(t*6.5+j*3)+.03*Math.sin(t*23+j);
        sz(a,j,x,y,z,.05,.04,.05,t*5+j)
      }}});
    if(D.bb){
      var nb=D.bb.length;
      add(0xa8d86e,nb*3,0,function(a){return function(t,act,wd,cs,sn){
        for(var ri=0;ri<nb;ri++){var r=D.bb[ri];for(var j=0;j<3;j++){
          var id=ri*3+j,P=2.3+H(id,3)*1.1,q=t/P+H(id,5),kk=Math.floor(q),u=q-kk,x=r[0]+(r[1]-r[0])*(.1+.8*H(id+kk*3,11)),z=r[2]+(r[3]-r[2])*(.1+.8*H(id+kk*5,13)),
              s=u<.8?(.015+.075*ss(u/.8)):0;
          sz(a,id,x,r[4]+s*.5,z,s,s,s,0)
        }}}});
      add(0xeaf5dc,nb*2,0,function(a){return function(t,act,wd,cs,sn){
        var hh=D.st;
        for(var ri=0;ri<nb;ri++){var r=D.bb[ri];for(var j=0;j<2;j++){
          var id=ri*2+j,P=3.4,u=fr(t/P+j*.5+H(id,7)),wx=.25*wd*u*u,wz=-.12*wd*u*u,x=(r[0]+r[1])/2+(j?.08:-.08)+.03*Math.sin(u*9+id)+wx*cs-wz*sn,z=(r[2]+r[3])/2+wx*sn+wz*cs,
              s=(.05+.07*u)*(1-ss((u-.55)/.45));
          sz(a,id,x,r[4]+.05+hh*u,z,s,s,s,u*3+id)
        }}}});
    }
    if(D.sp)add(0xfff3b0,D.sp.length,1,function(a){return function(t,act,wd,cs,sn){
      for(var i=0;i<D.sp.length;i++){
        var p=D.sp[i],per=3.2+i*.7,q=fr(t/per+i*.29),v=q<.22?Math.sin(q/.22*3.1416):0,sw=p[3]?p[3]*(q/.22):0,x=p[0]+sw,s=.12*v;
        sz(a,i,x,p[1]+.03*v,p[2],s,s,s,t*2.5+i)
      }}});
    /* farinha saindo pela porta do moinho (só produzindo) */
    if(D.fd)add(0xfbf6ea,6,0,function(a){return function(t,act,wd,cs,sn){var r=D.fd;
      for(var j=0;j<6;j++){var P=2.6+H(j,2)*.8,q=t/P+H(j,4),kk=Math.floor(q),u=q-kk,on=act>.5||j<1;
        if(!on){sz(a,j,0,0,0,0,0,0,0);continue}
        var x=r[0]+(r[1]-r[0])*H(j+kk*3,6),z=r[2]+(r[3]-r[2])*u*.7,y=r[4]+.55*u+.08*Math.sin(u*7+j),s=(.09+.17*u)*(1-ss((u-.55)/.45))*ss(u/.1),wx=.25*wd*u;
        sz(a,j,x+wx*cs,y,z+wx*sn,s,s*.8,s,u*4+j)}}});
    /* forno da padaria: brilho tremulando na boca e brasas subindo */
    /* forno da padaria: fundo em brasa, carvões acesos, chamas laranja com miolo amarelo dançando e faíscas subindo.
       gw=[x da face, y centro, z centro, espessura, altura da boca, largura da boca] (a face aponta para +x) */
    if(D.gw){
      var NF=5,fl=function(t,j,i){var v=.5+.5*Math.sin(t*11.3+j*1.9+i)*Math.sin(t*6.7+j*2.7)+.18*Math.sin(t*23+j*5.1);return Math.max(.15,Math.min(1.1,v))};
      add(0x7a1d0a,D.gw.length,1,function(a){return function(t,act,wd,cs,sn){
        for(var i=0;i<D.gw.length;i++){var g2=D.gw[i];sz(a,i,g2[0]-.001,g2[1],g2[2],g2[3],g2[4],g2[5],0)}}});
      add(0xff5a14,D.gw.length*4,1,function(a){return function(t,act,wd,cs,sn){
        for(var i=0;i<D.gw.length;i++){var g2=D.gw[i],y0=g2[1]-g2[4]/2;for(var j=0;j<4;j++){var p2=.7+.3*Math.sin(t*3.1+j*2.3+i),w=g2[5]/4.4;
          sz(a,i*4+j,g2[0]+.002,y0+g2[4]*.07,g2[2]+(j-1.5)*g2[5]/4.1,g2[3],g2[4]*.13*p2,w*.92,0)}}}});
      function flame(a,i,g2,act,t,lay,x,wk,hk,col0){
        var y0=g2[1]-g2[4]/2+g2[4]*.1,k2=act>.5?1:.55,SEG=lay;
        for(var j=0;j<NF;j++){
          var off=act<=.5&&(j===0||j===NF-1),h=g2[4]*(.3+.52*fl(t,j,i))*k2*hk,w=g2[5]/(NF+.3)*wk,zc=g2[2]+(j-(NF-1)/2)*g2[5]/(NF+.4),y=y0;
          for(var sgi=0;sgi<SEG;sgi++){var id=(i*NF+j)*SEG+sgi;if(off){sz(a,id,0,0,0,0,0,0,0);continue}
            var fh=h*[.46,.32,.22][sgi]*(SEG===2?1.25:1),fw=w*[1,.66,.36][sgi],sw=(.004+.012*sgi)*Math.sin(t*(7+sgi*2.5)+j*3.1+i);
            sz(a,id,x,y+fh/2,zc+sw,g2[3],fh,fw,0);y+=fh*.92}}
      }
      add(0xff7a1e,D.gw.length*NF*3,1,function(a){return function(t,act,wd,cs,sn){for(var i=0;i<D.gw.length;i++){var g2=D.gw[i];flame(a,i,g2,act,t,3,g2[0]+.004,1,1)}}});
      add(0xffd447,D.gw.length*NF*2,1,function(a){return function(t,act,wd,cs,sn){for(var i=0;i<D.gw.length;i++){var g2=D.gw[i];flame(a,i,g2,act,t,2,g2[0]+.007,.55,.5)}}});
    }
    if(D.em)add(0xffc04a,D.em.length*6,1,function(a){return function(t,act,wd,cs,sn){
      for(var i=0;i<D.em.length;i++){var e=D.em[i];for(var j=0;j<6;j++){var id=i*6+j,P=1.4+H(id,3)*1.1,q=t/P+H(id,8),kk=Math.floor(q),u=q-kk,on=act>.5||j<3;
        if(!on){sz(a,id,0,0,0,0,0,0,0);continue}
        var x=e[0]+.05*u+.04*(H(id+kk,5)-.5),z=e[2]+.08*(H(id+kk,9)-.5)+.03*Math.sin(u*9+id),y=e[1]+.7*u,tw=.6+.4*Math.sin(t*25+id*3),s=.03*(1-u)*ss(u/.05)*tw;
        sz(a,id,x+.15*wd*u*cs,y,z+.15*wd*u*sn,s,s,s,u*6)}}}});
    /* coraçõezinhos subindo do centro de cruzamento (só com casal cruzando) */
    if(D.ht)add(0xff6f9a,D.ht.length*3*3,1,function(a){return function(t,act,wd,cs,sn){
      for(var i=0;i<D.ht.length;i++){var h0=D.ht[i];for(var j=0;j<3;j++){var P=3.2,q=t/P+j/3+i*.37,kk=Math.floor(q),u=q-kk,b=(i*3+j)*3;
        if(act<.5){for(var m=0;m<3;m++)sz(a,b+m,0,0,0,0,0,0,0);continue}
        var sc2=.9*ss(u/.12)*(1-ss((u-.75)/.25)),x=h0[0]+.18*(H(i*3+j,kk)-.5)+.05*Math.sin(u*6+j),y=h0[1]+.8*u,z=h0[2]+.18*(H(i*3+j+7,kk)-.5),e=.075*sc2;
        sz(a,b,x-e*.55,y+e*.35,z,e,e,e*.6,0);sz(a,b+1,x+e*.55,y+e*.35,z,e,e,e*.6,0);sz(a,b+2,x,y-e*.35,z,e*1.15,e*1.15,e*.6,.785)}}}});
    /* bolhas de lama nas poças do chiqueiro */
    if(D.mb)add(0x8d6a48,D.mb.length*2,0,function(a){return function(t,act,wd,cs,sn){
      for(var i=0;i<D.mb.length;i++){var m=D.mb[i];for(var j=0;j<2;j++){var id=i*2+j,P=2.1+H(id,3)*1.5,q=t/P+H(id,6),kk=Math.floor(q),u=q-kk,
        x=m[0]+m[2]*(H(id+kk,4)-.5)*1.2,z=m[1]+m[2]*.6*(H(id+kk,7)-.5)*1.2,s=u<.85?(.02+.075*ss(u/.85)):0;
        sz(a,id,x,m[3]+s*.35,z,s,s*.7,s,0)}}}});
    var S={g:g,vane:D.vn||null,step:function(t,act,wd,rot){
      var cs=Math.cos(rot||0),sn=Math.sin(rot||0); /* vento do mundo → local: x_l = cosθ·x_w − sinθ·z_w ; z_l = sinθ·x_w + cosθ·z_w, θ = rotação Y do grupo */
      for(var i=0;i<fn.length;i++)fn[i](t,act===undefined?1:act,wd===undefined?1:wd,cs,sn);
      S.vaneRot=D.vn?(t*1.7+.8*Math.sin(t*.37)):0;
    },vaneRot:0};
    return S;
  }
  return {make:make};
})();

/* janelas acesas à noite: desenhadas na camada de brilho (acima do escurecimento), só as que olham para a câmera */
var WINB=[],_wv=new THREE.Vector3(),_wn=new THREE.Vector3(),_wd=new THREE.Vector3();
function winAlive(o){while(o){if(o===scene)return true;o=o.parent}return false}
function winInScene(o){while(o){if(!o.visible)return false;if(o===scene)return true;o=o.parent}return false}   /* só janelas visíveis (a praça fica escondida na cena quando você está na fazenda) */
/* visibilidade por pedaços: cada janela é dividida em células; um raio da câmera confere se a primeira coisa vista é o vidro
   (colunas, telhados, árvores e pás na frente tapam a luz). Recalcula aos poucos quando a câmera ou a fazenda mudam. */
var WINR=new THREE.Raycaster(),WINQ={key:'',q:[],t:0,dirty:1},_wo=new THREE.Vector3();
function winCells(w){var nx=w[3]<.01,uw=nx?w[5]:w[3],vh=w[4];return {nu:Math.max(2,Math.round(uw/.05)),nv:Math.max(2,Math.round(vh/.05)),nx:nx}}
function winPt(e,w,c,iu,iv,out){var fu=(iu+.5)/c.nu-.5,fv=(iv+.5)/c.nv-.5;
  if(c.nx)out.set(w[0],w[1]+fv*w[4],w[2]+fu*w[5]);else out.set(w[0]+fu*w[3],w[1]+fv*w[4],w[2]);return e.g.localToWorld(out)}
function winTargets(){var T=DG.slice();for(var k in TG)T.push(TG[k]);return T}
function winUpdate(){
  var me=cam.matrixWorld.elements,pe=cam.projectionMatrix.elements,key=[me[12],me[13],me[14],me[0],me[2],pe[0],pe[5],WINB.length,DG.length].map(function(v){return typeof v==='number'?v.toFixed(2):v}).join(',');
  if(key!==WINQ.key)WINQ.dirty=1;
  if(!WINQ.q.length&&(WINQ.dirty||!WINQ.key)){WINQ.key=key;WINQ.dirty=0;WINB.forEach(function(e){e.vis=e.vis||[];e.w.forEach(function(w,i){var c=winCells(w);if(!e.vis[i])e.vis[i]=new Array(c.nu*c.nv).fill(0);for(var iu=0;iu<c.nu;iu++)for(var iv=0;iv<c.nv;iv++)WINQ.q.push([e,i,iu,iv])})})}
  if(!WINQ.q.length)return;
  var T=winTargets(),n=Math.min(40,WINQ.q.length);cam.getWorldDirection(_wd);WINR.far=200;WINR.camera=cam;
  for(var k=0;k<n;k++){var it=WINQ.q.shift(),e=it[0],w=e.w[it[1]],c=winCells(w);if(!winInScene(e.g))continue;
    winPt(e,w,c,it[2],it[3],_wv);_wo.copy(_wv).addScaledVector(_wd,-60);WINR.set(_wo,_wd);
    var h=[];try{h=WINR.intersectObjects(T,true)}catch(er){h=[]}
    h=h.filter(function(x){if(x.object.isSprite||x.object.isPoints||x.object.isLine||x.object.isInstancedMesh||x.object.userData.fx)return false;var o=x.object;while(o){if(MILLBL.indexOf(o)>-1)return false;o=o.parent}return true}),vis=!h.length||h[0].distance>=60-.012;e.vis[it[1]][it[2]*c.nv+it[3]]=vis?1:0}
}
function winDraw(cx,t,night,proj){
  if(night<.02||!WINB.length)return;
  WINB=WINB.filter(function(e){return winAlive(e.g)});
  try{winUpdate()}catch(er){WINQ.q=[]}
  cam.getWorldDirection(_wd);cx.globalCompositeOperation='lighter';
  var gl=typeof lampGlow==='function'?lampGlow():null;
  WINB.forEach(function(e){if(!e.vis||!winInScene(e.g))return;
    e.w.forEach(function(w,i){var V=e.vis[i];if(!V)return;
      var c=winCells(w),tot=0,fl=.88+.12*Math.sin(t*2.1+i*1.7)*Math.sin(t*1.3+i),du=1/c.nu,dv=1/c.nv;
      cx.globalAlpha=Math.min(1,(w[6]?.48:.62)*night*fl);cx.fillStyle=w[6]||'#ffc865';
      for(var iu=0;iu<c.nu;iu++)for(var iv=0;iv<c.nv;iv++){if(!V[iu*c.nv+iv])continue;tot++;
        var P=[];[[0,0],[1,0],[1,1],[0,1]].forEach(function(q){var fu=(iu+q[0])*du-.5,fv=(iv+q[1])*dv-.5;
          if(c.nx)_wv.set(w[0],w[1]+fv*w[4],w[2]+fu*w[5]);else _wv.set(w[0]+fu*w[3],w[1]+fv*w[4],w[2]);e.g.localToWorld(_wv);P.push(proj(_wv.x,_wv.y,_wv.z))});
        cx.beginPath();cx.moveTo(P[0][0],P[0][1]);for(var k=1;k<4;k++)cx.lineTo(P[k][0],P[k][1]);cx.closePath();cx.fill()}
      var fr2=tot/(c.nu*c.nv);
      if(gl&&fr2>.35){winPt(e,w,{nu:1,nv:1,nx:c.nx},0,0,_wv);var pc=proj(_wv.x,_wv.y,_wv.z);_wo.set(w[0],w[1]+w[4]/2,w[2]);e.g.localToWorld(_wo);var pt=proj(_wo.x,_wo.y,_wo.z),R=Math.abs(pt[1]-pc[1])*2.2;
        cx.globalAlpha=Math.min(1,.34*night*fl*fr2);cx.drawImage(gl,pc[0]-R,pc[1]-R,R*2,R*2)}
    })});
  cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
}
/* adaptador three: fumaça, cata-vento e demais efeitos das construções (InstancedMesh por cor; o cata-vento é um grupo que fica virado para a câmera e gira) */
var OVGT=null;function ovenGlowTex(){if(OVGT)return OVGT;var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),gr=x.createRadialGradient(32,34,2,32,32,32);
  gr.addColorStop(0,'rgba(255,200,110,.95)');gr.addColorStop(.3,'rgba(255,140,50,.5)');gr.addColorStop(.65,'rgba(255,100,30,.14)');gr.addColorStop(1,'rgba(255,90,20,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);OVGT=new THREE.CanvasTexture(c);return OVGT}
function bfxAttach(g,k){
  var X=BFXD[k],s=BFX.make(k);if(!s)return;dnInit();
  if(X.wl&&X.wl.length)WINB.push({g:g,w:X.wl});
  var ims=[],pg=null,sp=null,fz=false;
  s.g.forEach(function(G){
    if(G.sm){var ps=[];for(var q0=0;q0<G.n;q0++){var pm=new THREE.Mesh(DNG.box,new THREE.MeshBasicMaterial({color:G.c,transparent:true,opacity:0,depthWrite:false}));pm.renderOrder=4;pm.visible=false;pm.userData.fx=1;g.add(pm);ps.push(pm)}ims.push({sm:ps});return}
    var im=new THREE.InstancedMesh(DNG.box,G.l?new THREE.MeshBasicMaterial({color:G.c}):new THREE.MeshLambertMaterial({color:G.c}),G.n);
    im.frustumCulled=false;im.visible=false;g.add(im);ims.push(im);
  });
  var gsp=null;if(X.gw&&X.gw.length){var g0=X.gw[0];gsp=new THREE.Sprite(new THREE.SpriteMaterial({map:ovenGlowTex(),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.4}));gsp.position.set(g0[0]+.05,g0[1]-g0[4]*.05,g0[2]);gsp.scale.set(g0[5]*4.2,g0[4]*3.6,1);gsp.renderOrder=5;g.add(gsp)}
  if(X.vn){pg=new THREE.Group();pg.position.set(X.vn.p[0],X.vn.p[1],X.vn.p[2]);sp=new THREE.Group();var vm=new THREE.Mesh(voxGeo(VANEB,'vane'),VMAT);vm.castShadow=true;sp.add(vm);pg.add(sp);g.add(pg)}
  g.userData.an=function(ts){
    if(pg)pg.rotation.y=Math.atan2(CAMDIR.x,CAMDIR.z)-g.rotation.y;
    var on=cfg('bfx');
    if(!on&&fz)return;
    fz=!on;
    var t=on?ts/1000:1.7,d=g.userData.dd,act=1,i,j,a,im,q;
    if(d&&WS[d.id])act=(d.jobs||[]).some(function(jb){return !jobDone(jb)})?1:.35;
    if(d&&d.id==='centro')act=(typeof brdAt==='function'&&brdAt(d).length)?1:0;
    s.step(t,act,.7+.4*WIND.uA.value,g.rotation.y);
    for(i=0;i<ims.length;i++){
      a=s.g[i].a;im=ims[i];
      if(im.sm){var lm=.62+.38*(typeof LUM==='number'?Math.min(1,LUM):1);for(j=0;j<im.sm.length;j++){var pm2=im.sm[j],o2=s.g[i].op[j];q=j*7;if(!(o2>.01)||!(a[q+3]>0)){pm2.visible=false;continue}pm2.visible=true;pm2.position.set(a[q],a[q+1],a[q+2]);pm2.rotation.set(0,a[q+6],.3*(a[q+6]%1));pm2.scale.set(a[q+3],a[q+4],a[q+5]);pm2.material.opacity=o2;pm2.material.color.setHex(s.g[i].c).multiplyScalar(lm)}continue}
      for(j=0;j<s.g[i].n;j++){q=j*7;DNO.position.set(a[q],a[q+1],a[q+2]);DNO.rotation.y=a[q+6];DNO.scale.set(a[q+3],a[q+4],a[q+5]);DNO.updateMatrix();im.setMatrixAt(j,DNO.matrix)}
      im.instanceMatrix.needsUpdate=true;im.visible=true;
    }
    DNO.rotation.y=0;
    if(sp)sp.rotation.z=s.vaneRot;
    if(gsp){var nt=(typeof lampNight==='function')?lampNight():0,fk=.8+.12*Math.sin(t*9.7)+.08*Math.sin(t*23.3);gsp.material.opacity=(act>.5?.42:.24)*fk*(1+1.1*nt);gsp.visible=on}
  };
  g.userData.an(1700);
}
function voxMesh(id,lv){
  var g=new THREE.Group(),M=BMD[id],D=M[Math.min(lv,M.length)-1],k=id+(Math.min(lv,M.length)),X=BFXD[k],ab=D.b;
  if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
  if(X){var dr=(X.sm||[]).slice();if(X.vn)dr.push(X.vn.i);ab=bxDrop(D.b,dr)}
  var m=new THREE.Mesh(voxGeo(ab,X?k+'f':k),VMAT);m.castShadow=true;m.receiveShadow=true;g.add(m);
  if(D.sa){var sg=new THREE.Group();sg.position.set(D.hub[0]/1000,D.hub[1]/1000,D.hub[2]/1000);var sm=new THREE.Mesh(voxGeo(D.sa,k+'s'),VMAT);sm.castShadow=true;sg.add(sm);g.add(sg);MILLBL.push(sg)}
  if(X)bfxAttach(g,k);
  return g;
}
/* Decorações em blocos (voxel), no estilo das construções: flores, árvores, espantalhos, poço e adereços de fazenda.
   Cada uma: u=tamanho do bloco, c=centro [x,z], p=paleta, q=[direção(eixo*2+sinal), plano, u, v, largura, altura, cor] */
CROPS.forEach(function(c){DECO['tf_'+c.id]={e:'🏆',n:'Troféu: '+c.n,cost:0,w:1,h:1,trophy:c.id}});
