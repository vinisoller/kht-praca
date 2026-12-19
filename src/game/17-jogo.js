/* ---------- jogo ---------- */
/* número com ponto de milhar (pt-BR): 1791324 -> 1.791.324 */
function NF(n){n=Math.round(Number(n)||0);var neg=n<0;return (neg?'−':'')+String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
function hud(){
  if(typeof dockGroups==='function')dockGroups();
  var lv=level();var pkEl=document.getElementById('pcoins');if(pkEl){if(typeof kxCount==='function')kxCount(pkEl,S.pk||0);else pkEl.textContent=NF(S.pk||0)}
  coinRoll(S.coins);xpPulse();
  document.getElementById('lvl').textContent=S.fn||'Fazendeiro';
  document.getElementById('fm').textContent='Nível '+lv.l+(S.fz?' · '+S.fz:'');
  document.getElementById('xpf').style.width=Math.min(100,lv.cur/lv.max*100)+'%';
  document.getElementById('lvlbadge').textContent=lv.l;
  (function(){var av=document.querySelector('#hud .avatar');if(av)av.style.setProperty('--p',Math.min(100,lv.cur/lv.max*100))})();
  if(typeof achCheck==='function')achCheck();
  document.getElementById('hoebtn').classList.toggle('on',!!(mode&&mode.type==='plot'));document.getElementById('spadebtn').classList.toggle('on',!!(mode&&mode.type==='spade'));document.getElementById('msbtn').classList.toggle('on',!!(mode&&(mode.type==='msel'||mode.type==='mmove')));
  (function(){var gb=document.getElementById('galbtn');if(!gb)return;var hv=hasGalpao();gb.classList.toggle('off',!hv);gb.title=hv?'Galpão: estoque e itens guardados':'Galpão (libera ao comprar, nível '+DECO.galpao.lvl+')';gb.setAttribute('aria-disabled',hv?'false':'true')})();
  (function(){var fb=document.getElementById('fertbtn');if(!fb||!FERT)return;var tn=0;FERT.forEach(function(f){tn+=fertHave(f)});fb.hidden=!(tn>0||level().l>=17||(mode&&mode.type==='fert'));fb.classList.toggle('on',!!(mode&&mode.type==='fert'));document.getElementById('fertn').textContent=tn})();
  if(typeof helpBadge==='function')helpBadge();
  document.getElementById('need').textContent=NF(lv.cur)+' / '+NF(lv.max)+' XP';
  var bn=document.getElementById('banner');bn.hidden=!(mode||seedSel);if(!mode&&seedSel)document.getElementById('bt').textContent='Plantando '+crop(seedSel).e+' '+crop(seedSel).n+' · '+prShort(crop(seedSel))+'. Toque fora de um canteiro para parar.';
  if(mode)document.getElementById('bt').textContent=mode.type==='tile'?(mode.t==='clear'?'Removendo piso':'Pintando: '+TILET[mode.t].n)+' · toque ou arraste no mapa':mode.type==='tree'?'Plantando '+crop(mode.id).e+' '+crop(mode.id).n+' · toque num quadrado livre':mode.type==='msel'?'Mover vários: toque ou arraste para marcar ('+MS.sel.length+')':mode.type==='mmove'?'Escolha o novo lugar do grupo ('+MS.sel.length+')':mode.type==='expand'?'Expandir: toque numa seta no mapa':mode.type==='remove'?'Modo remover: toque num item':mode.type==='spade'?'🪏 Pá: toque ou segure e arraste para remover canteiros vazios':mode.type==='fert'?'Adubando com '+(/^</.test(PROD[mode.id].e)?'':PROD[mode.id].e+' ')+PROD[mode.id].n+' ('+fertHave(mode.id)+') · toque ou arraste nas plantas':'Posicionando: '+(mode.type==='deco'?DECO[mode.id].n:mode.type==='animal'?ANIMALS[mode.id].n:(mode.plot&&mode.plot.id?(ANIMALS[mode.plot.id]?'Animal':DECO[mode.plot.id].n):'Canteiro'))+'. Toque'+(mode.type==='plot'?' ou arraste':'')+' no mapa.'+(rotatable()?' Gire com ↻ ou R.':'');
  wrap.className=mode?'build':'';
  document.getElementById('rotbtn').hidden=!rotatable();
  var qb=document.getElementById('qbadge'),qn=mqReady();if(lgState().st!=='done')qn++;qb.hidden=!qn;qb.textContent=qn;
}
var SEEDCAT=null,SEEDQ='';
function seedsUI(){
  var sd=document.getElementById('seeds'),tb=document.getElementById('seedtabs'),L=level().l;sd.innerHTML='';tb.innerHTML='';
  var shd=document.getElementById('seedhd');if(shd){shd.hidden=!PICKALL;shd.textContent='🌱 Plantar tudo: escolha a semente ('+S.plots.filter(function(p){return !p.c}).length+' canteiros vazios)'}
  var smf=document.querySelector('#menu .menufoot');if(smf)smf.style.display=PICKALL?'none':'';
  if(!SEEDCAT)SEEDCAT=(S.lastSeed&&CROPCAT[S.lastSeed]&&CROPCAT[S.lastSeed]!=='arv')?CROPCAT[S.lastSeed]:CROPCAT[CROPS[0].id];
  SUBS.forEach(function(s){
    if(s[0]==='todos'||s[0]==='arv')return;
    var b=document.createElement('button');b.className='tab'+(s[0]===SEEDCAT&&!SEEDQ?' on':'');b.textContent=s[1];
    b.onclick=function(){SEEDCAT=s[0];SEEDQ='';document.getElementById('seedq').value='';seedsUI()};tb.appendChild(b);
  });
  CROPS.forEach(function(c){
    if(c.tree)return;
    if(SEEDQ?norm(c.n).indexOf(SEEDQ)<0:c.cat!==SEEDCAT)return;
    var skl=c.lvl<=L&&!skOk(c.id),lock=c.lvl>L||skl,pl=prestige(c.id),d=document.createElement('div');d.className='sc pl2'+(lock?' lock':'');
    var isNew=!lock&&c.lvl>=L-1;
    d.innerHTML='<span class="lvc">'+(lock?'🔒 ':'')+'Nv '+c.lvl+'</span>'+(isNew?'<span class="nwr">NOVO</span>':'')+'<div class="ic">'+cicon(c.id,64)+'</div><h3>'+c.n+'</h3>'+psHTML(prShort(c))+'<div class="chs"><span><i>Tempo</i>⏱ '+fmtEff(effTime(c,pl))+'</span><span><i>XP</i><b class="cv">⭐ '+c.xp+'</b></span><span><i>Vende</i><b class="cv">🪙 '+(c.sell+goldBonus(c,pl))+'</b></span></div>'+(L>=10?'<div class="st">💹 '+pph(c)+' 🪙/h</div>':'')+(lock?(skl?'<div class="lk sk">🌳 Desbloqueie na<br>Árvore de Habilidades</div>':'<div class="lk">🔒 Bloqueado<br>Nível '+c.lvl+'</div>'):'');
    if(!lock){
      var b=document.createElement('button');b.className='buy';b.innerHTML=(PICKALL?'Plantar tudo':'Plantar')+' <span class="bcost">🪙 '+NF(c.cost)+'</span>';
      if(S.coins<c.cost){d.className+=' nomoney';b.textContent='Faltam '+NF(c.cost-S.coins)}
      b.onclick=function(){
        if(S.coins<c.cost){say('Koins insuficientes para '+c.n+'.');return}
        var pa=PICKALL,pp=openPlot;closeMenu();if(pa){plantAllWith(c.id);return}
        if(plantAt(pp,c.id))setSeed(c.id);
      };
      d.appendChild(b);
    }else if(skl){var b2=document.createElement('button');b2.className='buy';b2.textContent='🌳 Ver na árvore';b2.onclick=function(){closeMenu();skOpen(skNodeOf(c.id))};d.appendChild(b2)}
    sd.appendChild(d);
  });
}
var clk={x:innerWidth/2,y:innerHeight/2};
function hideQM(){var q=document.getElementById('qm');if(q)q.hidden=true}
function quickMenu(d,opts){
  var q=document.getElementById('qm'),o=DECO[d.id];q.innerHTML='';
  function add(ic,t,f,cls){var b=document.createElement('button');if(cls)b.className=cls;b.innerHTML='<i>'+ic+'</i>'+t;b.title=t;b.onclick=function(e){e.stopPropagation();hideQM();f()};q.appendChild(b)}
  if(opts.open)add(opts.oi||'🧺',opts.ol||'Abrir',function(){(opts.openFn||galpaoDialog)(d)});
  if(opts.manage)add('⚙️','Gerenciar',function(){bldDialog(d)});
  if(opts.up&&(d.lv||1)<3)add('⬆️','Evoluir',function(){upgradeWs(d)});
  if(opts.rotate)add('↻','Girar',function(){rotateObj(d)});
  add('✥','Mover',function(){startMove(d)});
  if(opts.store&&storable(d))add('📦','Guardar',function(){storeItem(d)});
  if(opts.sell)add('💰','Vender '+Math.floor(o.cost/2),function(){sellDeco(d)},'sell');
  q.hidden=false;q.classList.remove('dn');q.style.left='0px';q.style.top='0px';
  var w=q.offsetWidth,hh=q.offsetHeight,x=Math.min(innerWidth-w/2-6,Math.max(w/2+6,clk.x)),y=clk.y-12,dn=y-hh<8;
  if(dn){y=clk.y+12;q.classList.add('dn')}
  q.style.left=x+'px';q.style.top=y+'px';q.style.setProperty('--ax',(w/2+(clk.x-x))+'px');
}
function closeMenu(){PICKALL=false;SEEDQ='';var sq=document.getElementById('seedq');if(sq)sq.value='';openPlot=null;document.getElementById('menu').hidden=true;hideQM()}


/* ===== caminhos e pisos ===== */
/* ===== terrenos em voxel: cada quadrado tem 8x8 colunas; altura em 1/32 de quadrado ===== */
/* ---------- pisos novos (pintados no chão como os do Terreno; construções podem ficar por cima) ----------
   Cada piso é uma grade 8×8 por quadrado: set(i,j,altura,cor) com altura em 1/32 (0 = mostra a grama). */
var TVXP=(function(){
  function hx(n){return [(n>>16)&255,(n>>8)&255,n&255]}
  function pk(a,r){return hx(a[Math.min(a.length-1,Math.floor(r*a.length))])}
  function rd(i,j,cx,cy){var dx=i+.5-cx,dy=j+.5-cy;return Math.sqrt(dx*dx+dy*dy)}
  var GR=[0x9c9c94,0xa9a8a0,0x8f8e86,0xb5b4ab];
  return {
    cascalho:function(i,j,set,r,edge){if(edge&&r(i,j,9)<.3)return;var c=pk([0xd4cbb8,0xa59a86,0xc6bba5,0x938a78,0xe2dacb,0xb8ad97],r(i,j,1));set(i,j,r(i,j,2)<.3?2:1,c)},
    passo:function(i,j,set,r,edge,tx,ty,hs){var v=hs(tx,ty,3,1)<.5,Q=v?[[0,0,4,4],[4,4,8,8]]:[[0,4,4,8],[4,0,8,4]];
      for(var k=0;k<2;k++){var q=Q[k],x0=q[0]+.4,y0=q[1]+.4,x1=q[2]-.4,y1=q[3]-.4;if(i>=Math.floor(x0)&&i<Math.ceil(x1)&&j>=Math.floor(y0)&&j<Math.ceil(y1)){var ci=(i===q[0]||i===q[2]-1),cj=(j===q[1]||j===q[3]-1);if(ci&&cj)return;set(i,j,ci||cj?2:3,hx(ci||cj?0x8a8a82:GR[(k+(r(i,j,4)<.3?1:0))%4]));return}}},
    pedras:function(i,j,set,r,edge,tx,ty,hs){var sx=hs(tx,ty,5,2)<.5?3:4,sy=hs(tx,ty,6,2)<.5?4:3,qi=i<sx?0:1,qj=j<sy?0:1;
      if(i===sx||j===sy||(edge&&r(i,j,8)<.25)){set(i,j,1,hx(r(i,j,3)<.3?0x6f9455:0x7a6a50));return}
      var c=GR[(qi+qj*2+Math.floor(hs(tx,ty,7,1)*4))%4];set(i,j,(i===0||j===0)&&r(i,j,5)<.4?2:3,mxs(hx(c),.95+r(i,j,6)*.1))},
    troncos:function(i,j,set,r,edge,tx,ty,hs){var v=hs(tx,ty,4,3)<.5,Q=v?[[0,0],[4,4]]:[[4,0],[0,4]];
      for(var k=0;k<2;k++){var li=i-Q[k][0],lj=j-Q[k][1];if(li<0||lj<0||li>3||lj>3)continue;var ci=(li===0||li===3),cj=(lj===0||lj===3);if(ci&&cj)return;
        set(i,j,4,hx(ci||cj?0x7a5232:((li===1||li===2)&&(lj===1||lj===2)?(li===1&&lj===1?0xb98a55:0xd8b27a):0xc49a62)));return}},
    tijolo:function(i,j,set,r,edge,tx,ty,hs){var B=[0xb5523b,0xa8472f,0xc25e45,0x9e4430,0xb8583f],row=Math.floor(j/2),o=row%2?2:0,bi=Math.floor((i+o+tx*8)/4);
      if(j%2===1&&false){}if((i+o)%4===3||j%2===1&&false){set(i,j,2,hx(0xcfc6b0));return}var c=B[(bi*3+row*7+ty*5)%5];set(i,j,j%2?3:3,mxs(hx(c),j%2?.92:1+r(i,j,2)*.05))},
    paralelepipedo:function(i,j,set,r,edge,tx,ty,hs){var o=(Math.floor(j/2)%2)?1:0,ci=Math.floor((i+o)/2),cj=Math.floor(j/2),c=hx([0x8f8f87,0x9a9a92,0x84847c,0xa3a39a][(hs(tx*5+ci,ty*5+cj,2,1)*4)|0]);
      var corner=((i+o)%2===1)&&(j%2===1);set(i,j,corner?2:3,corner?mxs(c,.78):c)},
    musgo:function(i,j,set,r,edge,tx,ty,hs){var v=hs(tx,ty,9,1)<.5,C=v?[[2.2,2.2,1.9],[5.8,2.6,1.6],[3.5,5.8,1.9]]:[[2.5,5.6,1.8],[5.8,5.5,1.6],[4,2.1,1.9]];
      for(var k=0;k<3;k++){var d=rd(i,j,C[k][0],C[k][1]);if(d<C[k][2]){var m=r(i,j,3)<.32;set(i,j,m?4:3,hx(m?(r(i,j,4)<.5?0x5c9a3c:0x4b8a34):GR[(k+1)%4]));return}}
      if(r(i,j,6)<.08)set(i,j,2,hx([0xffffff,0xf7d24a,0xc77dd6][(r(i,j,7)*3)|0]))},
    ladrilho:function(i,j,set,r){var g=(i%4===3)||(j%4===3);set(i,j,g?2:3,g?hx(0xcfc6b0):hx([0xf1e6cc,0xeadfc3,0xf5ecd6,0xe5d9bb][(Math.floor(i/4)+Math.floor(j/4)*2)%4]))}
  };
  function mxs(c,f){return [Math.min(255,Math.round(c[0]*f)),Math.min(255,Math.round(c[1]*f)),Math.min(255,Math.round(c[2]*f))]}
})();
var TVX=(function(){
var R=8,U=1/32,SL=.1;
function hs(a,b,c,d){var h=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,1274126177)+Math.imul(d|0,1103515245))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296}
function hx(s){return [parseInt(s.substr(1,2),16),parseInt(s.substr(3,2),16),parseInt(s.substr(5,2),16)]}
function mx(c,f){return [Math.max(0,Math.min(255,Math.round(c[0]*f))),Math.max(0,Math.min(255,Math.round(c[1]*f))),Math.max(0,Math.min(255,Math.round(c[2]*f)))]}
function pk(a,r){return a[Math.min(a.length-1,Math.floor(r*a.length))]}
var P={
 terra:['#a97c50','#9a6e42','#b98a5c','#8f6538'].map(hx),terraPb:['#d6bb92','#c2a478'].map(hx),terraDk:hx('#7e5733'),
 stone:['#9aa0a6','#a4aab0','#92989e','#a09a94'].map(hx),mortar:hx('#59606a'),moss:hx('#6f9455'),
 g:['#3f8a2a','#4f9a33'].map(hx),gl:['#6cc04a','#7fd05a'].map(hx),gt:hx('#92dc64'),gd:hx('#2f7a22'),fl:['#ffffff','#ffe35a','#ff9ec4'].map(hx),
 road:['#c49a6c','#b98a5c','#d2ab7a','#c9a06c'].map(hx),rut:['#8b6137','#7e5733'].map(hx),rim:hx('#a67c4e'),roadPb:hx('#e0cba5'),
 plank:['#a8743a','#b9824a','#9a6a35','#c08c52'].map(hx),gap:hx('#3b2a1a'),nail:hx('#4a3220'),beam:hx('#6b4423'),earth:hx('#6b4a2b')
};
function gen(t,tx,ty,A,S,clean){
  var H=new Uint8Array(64),C=new Uint8Array(192);
  function set(i,j,h,c){var k=j*8+i;H[k]=h;C[k*3]=c[0];C[k*3+1]=c[1];C[k*3+2]=c[2]}
  function r(i,j,s){return hs(tx*8+i,ty*8+j,s,7)}
  var hz=(S.l||S.r)&&!(S.u||S.d)?1:((S.u||S.d)&&!(S.l||S.r)?2:((S.l||S.r)&&(S.u||S.d)?0:1));
  var i,j;
  for(j=0;j<8;j++)for(i=0;i<8;i++){
    var gx=tx*8+i,gz=ty*8+j,edge=(i===0&&!A.l)||(i===7&&!A.r)||(j===0&&!A.u)||(j===7&&!A.d);
    if(clean)edge=false;
    if(typeof TVXP!=='undefined'&&TVXP[t]){TVXP[t](i,j,set,r,edge,tx,ty,hs);continue}
    if(t==='terra'){
      if(edge&&r(i,j,9)<.38)continue;
      var c=mx(pk(P.terra,r(i,j,1)),.94+r(i,j,11)*.12),h=1+(r(i,j,2)<.22?1:0);
      if(r(i,j,3)<.05){c=pk(P.terraPb,r(i,j,13));h=2}else if(r(i,j,4)<.07)c=P.terraDk;
      set(i,j,h,c);
    }else if(t==='grama'){
      var bk=hs(gx>>1,gz>>1,6,3),has=hs(gx>>1,gz>>1,7,3)<.6,c2=pk(P.g,r(i,j,1)),h2=1;
      if(has){h2=Math.max(2,Math.min(9,3+Math.floor(bk*6)+Math.floor(r(i,j,3)*3)-1));
        c2=h2>=7?P.gt:(h2>=5?pk(P.gl,r(i,j,4)):(h2>=4?P.g[1]:(r(i,j,4)<.4?P.gd:P.g[0])));
        if(hs(tx,ty,8,1)>.5&&r(i,j,5)<.07){h2++;c2=pk(P.fl,r(i,j,6))}}
      set(i,j,h2,c2);
    }else if(t==='pedra'){
      var row=j<4?0:1,gj=(j===3||j===7),gi=row===0?(i===3||i===7):(i===1||i===5);
      if(gj||gi){var m=P.mortar;if(r(i,j,2)<.18)m=mx(P.moss,.8);set(i,j,2,m);continue}
      var id,bw,bi;
      if(row===0){if(i<3){id=0;bi=i;bw=3}else{id=1;bi=i-4;bw=3}}
      else{if(i>=2&&i<=4){id=2;bi=i-2;bw=3}else{id=3;bi=(i+2)%8-4;bw=3;if(i===0)bi=2;if(i===6)bi=0;if(i===7)bi=1}}
      var bj=j%4,h3=4+Math.floor(hs(tx*2+id,ty*2+row,5,1)*2),corner=(bi===0||bi===bw-1)&&(bj===0||bj===2);
      var c3=mx(pk(P.stone,hs(tx*2+id,ty*2+row,6,1)),.95+r(i,j,7)*.1);
      if(corner){h3-=1;if(r(i,j,8)<.12)c3=P.moss}else if(bi===1&&bj===1)c3=mx(c3,1.08);
      set(i,j,h3,c3);
    }else if(t==='estrada'){
      var rutH=(hz===1&&(j===2||j===5))||(hz===2&&(i===2||i===5)),cr=mx(pk(P.road,r(i,j,1)),.95+r(i,j,2)*.1),hr=2;
      if(rutH&&r(i,j,12)<.78){cr=mx(cr,.78);hr=1}
      else if(edge){cr=mx(P.rim,.95+r(i,j,5)*.1);hr=2}
      else if(r(i,j,4)<.05){cr=P.roadPb;hr=3}
      set(i,j,hr,cr);
    }else if(t==='madeira'){
      var a=hz===2?j:i,b=hz===2?i:j,gp=Math.floor((hz===2?gz:gx)/4),pg=(hz===2?gz:gx)%4;
      var beamSide=hz===2?((i===0&&!A.l)||(i===7&&!A.r)):((j===0&&!A.u)||(j===7&&!A.d));
      if(clean)beamSide=false;
      if(beamSide){set(i,j,4,mx(P.beam,.92+r(i,j,1)*.16));continue}
      if(a%4===3){set(i,j,2,P.gap);continue}
      var pc=mx(pk(P.plank,hs(gp,Math.floor((hz===2?gx:gz)/4),9,2)),.96+r(i,j,3)*.08);
      if(r(i,j,4)<.14)pc=mx(pc,.86);
      if(a%4===1&&(b===1||b===6))pc=P.nail;
      set(i,j,3,pc);
    }
  }
  return {H:H,C:C};
}
var GC={},GN=0;
/* tiles: {'x,y':tipo}. opts.clean: sem bordas irregulares; opts.slab: profundidade da base de terra (ícones); opts.only: lista de quadrados a gerar */
function build(tiles,o){
  o=o||{};var sl=o.slab||0,SLD=typeof sl==='number'?sl:SL,FL=o.flat||null;
  function tile(k){
    var t=tiles[k];if(!t)return null;
    var q=k.split(','),x=+q[0],y=+q[1];
    function g(dx,dy){return tiles[(x+dx)+','+(y+dy)]}
    var A={l:!!g(-1,0),r:!!g(1,0),u:!!g(0,-1),d:!!g(0,1)},S={l:g(-1,0)===t,r:g(1,0)===t,u:g(0,-1)===t,d:g(0,1)===t};
    var ck=k+'|'+t+'|'+(A.l|A.r<<1|A.u<<2|A.d<<3|S.l<<4|S.r<<5|S.u<<6|S.d<<7)+(o.clean?'c':''),d=GC[ck];
    if(!d){d=gen(t,x,y,A,S,o.clean);d.x=x;d.y=y;GC[ck]=d;if(++GN>6000){GC={};GN=0}}
    return d;
  }
  function hAt(gx,gz){var tx=Math.floor(gx/8),tz=Math.floor(gz/8),d=tile(tx+','+tz);if(!d)return 0;var h0=d.H[(gz-tz*8)*8+(gx-tx*8)];return (FL&&h0>1&&FL[tx+','+tz])?1:h0}
  var Pp=[],N=[],Cc=[],I=[],nv=0,s=1/R,sd=P.earth,TONE=.9;
  function quad(v,nx,ny,nz,c){
    for(var k=0;k<4;k++){Pp.push(v[k][0],v[k][1],v[k][2]);N.push(nx*127,ny*127,nz*127);Cc.push(Math.round(c[0]*TONE),Math.round(c[1]*TONE),Math.round(c[2]*TONE))}
    I.push(nv,nv+1,nv+2,nv,nv+2,nv+3);nv+=4;
  }
  (o.only||Object.keys(tiles)).forEach(function(k){
    var d=tile(k),i,j;if(!d)return;
    for(j=0;j<8;j++)for(i=0;i<8;i++){
      var kk=j*8+i,h=d.H[kk];if(!h)continue;if(FL&&h>1&&FL[k])h=1;
      var gx=d.x*8+i,gz=d.y*8+j,x=gx*s,z=gz*s,y=h*U,c=[d.C[kk*3],d.C[kk*3+1],d.C[kk*3+2]];
      var hl=hAt(gx-1,gz),hr=hAt(gx+1,gz),hu=hAt(gx,gz-1),hd=hAt(gx,gz+1),tl=(hl>h)+(hr>h)+(hu>h)+(hd>h),ct=tl?mx(c,1-.07*tl):c;
      quad([[x,y,z],[x,y,z+s],[x+s,y,z+s],[x+s,y,z]],0,1,0,ct);
      var X=x+s,Z=z+s,lo;
      if(hl<h){lo=hl*U;quad([[x,y,z],[x,lo,z],[x,lo,Z],[x,y,Z]],-1,0,0,c);if(sl&&!hl)quad([[x,0,z],[x,-SLD,z],[x,-SLD,Z],[x,0,Z]],-1,0,0,sd)}
      if(hr<h){lo=hr*U;quad([[X,y,Z],[X,lo,Z],[X,lo,z],[X,y,z]],1,0,0,c);if(sl&&!hr)quad([[X,0,Z],[X,-SLD,Z],[X,-SLD,z],[X,0,z]],1,0,0,sd)}
      if(hu<h){lo=hu*U;quad([[X,y,z],[X,lo,z],[x,lo,z],[x,y,z]],0,0,-1,c);if(sl&&!hu)quad([[X,0,z],[X,-SLD,z],[x,-SLD,z],[x,0,z]],0,0,-1,sd)}
      if(hd<h){lo=hd*U;quad([[x,y,Z],[x,lo,Z],[X,lo,Z],[X,y,Z]],0,0,1,c);if(sl&&!hd)quad([[x,0,Z],[x,-SLD,Z],[X,-SLD,Z],[X,0,Z]],0,0,1,sd)}
    }
  });
  return {P:new Float32Array(Pp),N:new Int8Array(N),C:new Uint8Array(Cc),I:nv>65535?new Uint32Array(I):new Uint16Array(I)};
}
/* altura do piso (em unidades do mundo) sob um ponto: maior coluna num pequeno raio dos pés. Grama alta conta pouco (são só tufos) */
function tdat(tiles,k){
  var t=tiles[k];if(!t)return null;
  var q=k.split(','),x=+q[0],y=+q[1];
  function g(dx,dy){return tiles[(x+dx)+','+(y+dy)]}
  var A={l:!!g(-1,0),r:!!g(1,0),u:!!g(0,-1),d:!!g(0,1)},S={l:g(-1,0)===t,r:g(1,0)===t,u:g(0,-1)===t,d:g(0,1)===t};
  var ck=k+'|'+t+'|'+(A.l|A.r<<1|A.u<<2|A.d<<3|S.l<<4|S.r<<5|S.u<<6|S.d<<7),d=GC[ck];
  if(!d){d=gen(t,x,y,A,S,false);d.x=x;d.y=y;GC[ck]=d;if(++GN>6000){GC={};GN=0}}
  return d;
}
function ground(tiles,wx,wz){
  var best=0,gx0=Math.floor((wx-.07)*R),gx1=Math.floor((wx+.07)*R),gz0=Math.floor((wz-.07)*R),gz1=Math.floor((wz+.07)*R);
  for(var gz=gz0;gz<=gz1;gz++)for(var gx=gx0;gx<=gx1;gx++){
    var tx=Math.floor(gx/R),tz=Math.floor(gz/R),k=tx+','+tz,t=tiles[k];
    if(!t||!TILET[t])continue;
    var d=tdat(tiles,k);if(!d)continue;
    var h=d.H[(gz-tz*R)*R+(gx-tx*R)];if(t==='grama'&&h>2)h=2;
    if(h>best)best=h;
  }
  return best*U;
}
return {build:build,gen:gen,ground:ground};
})();

var TILET={terra:{n:'Trilha de terra',cost:3},pedra:{n:'Piso de pedra',cost:8},grama:{n:'Grama alta',cost:5},estrada:{n:'Estrada de chão',cost:6},madeira:{n:'Estrada de madeira',cost:12}};
(function(){
  var N={cascalho:['Cascalho',4],passo:['Pedras de passo',5],pedras:['Caminho de pedras',6],troncos:['Rodelas de tronco',6],tijolo:['Tijolo trançado',8],paralelepipedo:['Paralelepípedo',8],musgo:['Pedras com musgo',9],ladrilho:['Ladrilho de praça',10]};
  for(var k in N)if(!TILET[k])TILET[k]={n:N[k][0],cost:N[k][1]};
})();
var TILEG=new THREE.Group();scene.add(TILEG);var TEXC={};
function tileCanvas(t,v){v=v||0;
  var c=document.createElement('canvas');c.width=32;c.height=32;var x=c.getContext('2d'),sd=(t==='terra'?11:(t==='pedra'?23:37))+v*977;
  function rnd(){sd=(sd*1664525+1013904223)>>>0;return sd/4294967296}
  if(t==='terra'){x.fillStyle='#a97c50';x.fillRect(0,0,32,32);for(var i=0;i<100;i++){x.fillStyle=['#8f6538','#c19a6b','#9a6e42','#b98a5c'][Math.floor(rnd()*4)];x.fillRect(Math.floor(rnd()*32),Math.floor(rnd()*32),1+Math.floor(rnd()*2),1)}
    for(var pb=0;pb<2+v%3;pb++){var bx=2+Math.floor(rnd()*26),by=2+Math.floor(rnd()*26);x.fillStyle='rgba(60,35,15,.35)';x.fillRect(bx,by+2,4,1);x.fillStyle=pb%2?'#d6bb92':'#c2a478';x.fillRect(bx,by,3,2);x.fillStyle='#e6d2b0';x.fillRect(bx,by,2,1)}
    if(v%2===1){x.fillStyle='rgba(90,60,30,.35)';x.fillRect(4+v*3,10,12,3);x.fillRect(8,20+v,10,2)}}
  else if(t==='pedra'){
    x.fillStyle='#5f666d';x.fillRect(0,0,32,32);
    [[0,0],[16,0],[0,16],[16,16]].forEach(function(o,k){var ox=o[0]+(k>1?0:0),oy=o[1];var sc0=['#9aa0a6','#a4aab0','#92989e','#a09a94'][Math.floor(rnd()*4)];x.fillStyle=sc0;x.fillRect(ox+2,oy+1,12,13);x.fillRect(ox+1,oy+2,14,11);x.fillStyle='#b9bfc4';x.fillRect(ox+2,oy+1,12,1);x.fillRect(ox+1,oy+2,1,10);x.fillStyle='#80878e';x.fillRect(ox+2,oy+13,12,1);for(var i=0;i<6;i++){x.fillStyle=rnd()<.5?'#8a9096':'#a9afb5';x.fillRect(ox+3+Math.floor(rnd()*9),oy+3+Math.floor(rnd()*9),1,1)}if((v+k)%3===0){x.fillStyle='#6f9455';x.fillRect(ox+3,oy+11,4,2);x.fillRect(ox+4,oy+10,2,1)}if((v+k)%4===1){x.fillStyle='#6c7379';x.fillRect(ox+5,oy+3,1,5);x.fillRect(ox+6,oy+7,2,1)}});
  }else if(t==='estrada'||t==='madeira'){x.fillStyle=t==='estrada'?'#c49a6c':'#a8743a';x.fillRect(0,0,32,32);if(t==='madeira'){x.fillStyle='#3b2a1a';for(var pl=3;pl<32;pl+=8)x.fillRect(pl,0,2,32)}
  }else{x.fillStyle='#4f9a33';x.fillRect(0,0,32,32);for(var j=0;j<50;j++){x.fillStyle=['#3f8a2a','#6cc04a','#2f7a22'][Math.floor(rnd()*3)];x.fillRect(Math.floor(rnd()*32),Math.floor(rnd()*30),1,2+Math.floor(rnd()*3))}
    if(v>=2){for(var fl=0;fl<2;fl++){var fx=4+Math.floor(rnd()*24),fy=6+Math.floor(rnd()*20);x.fillStyle=['#ffffff','#ffe35a','#ff9ec4'][(v+fl)%3];x.fillRect(fx-1,fy,3,1);x.fillRect(fx,fy-1,1,3);x.fillStyle='#ffd23a';x.fillRect(fx,fy,1,1)}}}
  return c;
}
var TVI={};
function tileIconURL(t){
  if(TVI[t])return TVI[t];
  var o={},u=null;for(var a=0;a<2;a++)for(var b=0;b<2;b++)o[a+','+b]=t;
  try{u=vxIconRender('tile:'+t,[TVX.build(o,{clean:true,slab:.3})])}catch(e){u=null}
  return u?(TVI[t]=u):tileCanvas(t).toDataURL();
}
function thash(x,y){return ((x*73856093)^(y*19349663))>>>0}
var TVC={},TVD={},TVALL=true,TVR=0,TVCH=8,TVFL={},TVSG='',TVT=0;
/* o piso fica por baixo de construções, canteiros e decorações: onde algo está em cima, as pedras ficam rasas (não cobrem a base) */
function tvOccStep(){
  var n=performance.now();if(n<TVT)return;TVT=n+250;
  var fl={},tl=S.tiles||{},i,j,k,any=false;
  for(k in tl){any=true;break}
  if(!any&&!TVSG)return;
  S.deco.forEach(function(d){var q=fp(d);for(i=0;i<q.w;i++)for(j=0;j<q.h;j++){k=(d.x+i)+','+(d.y+j);if(tl[k])fl[k]=1}});
  S.plots.forEach(function(p){k=p.x+','+p.y;if(tl[k])fl[k]=1});
  var s=Object.keys(fl).sort().join(';');
  if(s!==TVSG){TVSG=s;TVFL=fl;rebuildTiles()}
}
function rebuildTiles(x,y){
  if(x===undefined)TVALL=true;else for(var dx=-1;dx<=1;dx++)for(var dy=-1;dy<=1;dy++)TVD[Math.floor((x+dx)/TVCH)+','+Math.floor((y+dy)/TVCH)]=1;
  if(TVR)return;TVR=requestAnimationFrame(function(){TVR=0;rebuildTilesNow()});
}
function rebuildTilesNow(){
  var tl=S.tiles||{},t2={},by={};
  Object.keys(tl).forEach(function(k){if(!TILET[tl[k]]||TVH[k])return;t2[k]=tl[k];var q=k.split(','),ck=Math.floor(q[0]/TVCH)+','+Math.floor(q[1]/TVCH);(by[ck]=by[ck]||[]).push(k)});
  var dirty=TVD;if(TVALL){dirty={};Object.keys(by).forEach(function(k){dirty[k]=1});Object.keys(TVC).forEach(function(k){dirty[k]=1})}
  TVALL=false;TVD={};
  Object.keys(dirty).forEach(function(ck){
    var old=TVC[ck];if(old){TILEG.remove(old);if(old.geometry)old.geometry.dispose();delete TVC[ck]}
    var ks=by[ck];if(!ks||!ks.length)return;
    var r=TVX.build(t2,{only:ks,flat:TVFL}),g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(r.P,3));
    g.setAttribute('normal',new THREE.BufferAttribute(r.N,3,true));
    g.setAttribute('color',new THREE.BufferAttribute(r.C,3,true));
    g.setIndex(new THREE.BufferAttribute(r.I,1));
    if(!VMAT)VMAT=new THREE.MeshLambertMaterial({vertexColors:true});
    var m=new THREE.Mesh(g,(typeof LGP!=='undefined'&&LGP.tmat)?LGP.tmat:VMAT);TVC[ck]=m;TILEG.add(m);
  });
}
function paintTile(tx,ty){if(SV.on)return SV.paintTile(tx,ty);
  if(!mode||mode.type!=='tile'||!inZone(tx,ty))return;
  S.tiles=S.tiles||{};var k=tx+','+ty,t=mode.t;
  if(t==='clear'){
    if(!S.tiles[k])return;var rf=Math.floor(TILET[S.tiles[k]].cost/2),told=S.tiles[k];tileFx(tx,ty,told,true);delete S.tiles[k];S.coins+=rf;S.st.spent=Math.max(0,S.st.spent-rf);rebuildTiles(tx,ty);save();hud();return;
  }
  if(S.tiles[k]===t||!isFree(tx,ty))return;
  var c=TILET[t].cost;if(S.coins<c){say('Faltam '+(c-S.coins)+' Koins.');return}
  S.coins-=c;S.st.spent+=c;S.tiles[k]=t;tileFx(tx,ty,t,false);rebuildTiles(tx,ty);save();hud();sfx('plant');
}
function pickTile(t,n){document.getElementById('shop').hidden=true;setMode({type:'tile',t:t});say((t==='clear'?'Toque ou arraste para remover o piso: ':'Toque ou arraste no mapa para pintar: ')+n+'.')}
