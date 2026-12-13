/* ===== anéis de progresso (missões, pedidos, conquistas, jornada) ===== */
function ringUI(root){
  function num(s){return parseInt(String(s).replace(/\./g,''))||0}
  root.querySelectorAll('.quest').forEach(function(q){var ap=q.querySelector('.apb span'),qi=q.querySelector('.qi');if(!ap||!qi||q.getAttribute('data-rg'))return;q.setAttribute('data-rg',1);
    var m=ap.textContent.match(/([\d.]+)\s*\/\s*([\d.]+)/),p=m?Math.min(100,num(m[1])/Math.max(1,num(m[2]))*100):0;
    var rg=document.createElement('div');rg.className='rgp'+(p>=100?' full':'');rg.style.setProperty('--p',p);qi.replaceWith(rg);rg.appendChild(qi);var em=document.createElement('em');em.textContent=ap.textContent;rg.appendChild(em);q.querySelector('.apb').style.display='none'});
  root.querySelectorAll('.bgc.acm').forEach(function(q){var ap=q.querySelector('.apb span'),bd=q.querySelector('.bdg');if(!ap||!bd||q.getAttribute('data-rg'))return;q.setAttribute('data-rg',1);
    var m=ap.textContent.match(/([\d.]+)\s*\/\s*([\d.]+)/),p=m?Math.min(100,num(m[1])/Math.max(1,num(m[2]))*100):0;
    var rg=document.createElement('div');rg.className='rgp bd'+(p>=100?' full':'');rg.setAttribute('style',(bd.getAttribute('style')||'').replace(/width:[^;]+;?|height:[^;]+;?/g,'')+';--p:'+p);bd.replaceWith(rg);rg.appendChild(bd);var em=document.createElement('em');em.textContent=ap.textContent;rg.appendChild(em);q.querySelector('.apb').style.display='none'});
  root.querySelectorAll('.ord').forEach(function(o){var av=o.querySelector('.oav');if(!av||o.getAttribute('data-rg'))return;o.setAttribute('data-rg',1);
    var h=0,n=0,c=0,t=0;o.querySelectorAll('.oc b').forEach(function(b2){var m=b2.textContent.match(/(\d+)\/(\d+)/);if(m){h+=+m[1];n+=+m[2];t++;if(+m[1]>=+m[2])c++}});
    var p=n?h/n*100:0,rg=document.createElement('div');rg.className='rgp av'+(p>=100?' full':'');rg.style.setProperty('--p',p);av.replaceWith(rg);rg.appendChild(av);var em=document.createElement('em');em.textContent=c+'/'+t;rg.appendChild(em)});
}
(function(){var mb=document.getElementById('mb');if(!mb)return;var pend=0;
  new MutationObserver(function(){if(pend)return;pend=1;requestAnimationFrame(function(){pend=0;try{ringUI(mb)}catch(e){}})}).observe(mb,{childList:true,subtree:true});
})();
/* ===== dock agrupada por função ===== */
function dockGroups(force){
  var d=document.getElementById('dock'),fb=document.getElementById('fertbtn');if(!d||!fb)return;
  var sig=innerWidth+'x'+innerHeight+(fb.hidden?'h':'s');
  if(!force&&d.getAttribute('data-gs')===sig)return;d.setAttribute('data-gs',sig);
  d.querySelectorAll('.gp').forEach(function(e){e.remove()});
  var G=[['Terreno','#a8642a',['hoebtn','spadebtn','msbtn']],['Colheita','#3f9a2a',['plantbtn','harvbtn']],['Itens','#2f7fc0',['fertbtn','galbtn']],['Geral','#7a5a8a',['shopbtn','setbtn']]];
  var dr=d.getBoundingClientRect();
  G.forEach(function(g){
    var rs=g[2].map(function(id){return document.getElementById(id)}).filter(function(e){return e&&!e.hidden}).map(function(e){return e.getBoundingClientRect()});if(!rs.length)return;
    var l=Math.min.apply(0,rs.map(function(r){return r.left})),r2=Math.max.apply(0,rs.map(function(r){return r.right})),t=Math.min.apply(0,rs.map(function(r){return r.top})),bt=Math.max.apply(0,rs.map(function(r){return r.bottom}));
    var e=document.createElement('div');e.className='gp';e.style.cssText='--gc:'+g[1]+';left:'+(l-dr.left-5)+'px;top:'+(t-dr.top-5)+'px;width:'+(r2-l+10)+'px;height:'+(bt-t+10)+'px';e.innerHTML='<i>'+g[0]+'</i>';d.appendChild(e)});
}
window.addEventListener('resize',function(){setTimeout(function(){dockGroups(true)},60)});
setTimeout(function(){dockGroups(true)},300);setTimeout(function(){dockGroups(true)},2000);
document.getElementById('hud').onclick=function(){openStats('p')};
document.getElementById('hud').onkeydown=function(e){if(e.key==='Enter')openStats('p')};document.getElementById('achbtn').onclick=function(){openStats('c')};
function decoAt(tx,ty){return S.deco.filter(function(d){var o=fp(d);return tx>=d.x&&tx<d.x+o.w&&ty>=d.y&&ty<d.y+o.h})[0]}
function isFree(tx,ty,ig2){
  var ig=ig2||(mode&&mode.type==='move'?mode.plot:null),a=plotAt(tx,ty),b=decoAt(tx,ty),c=animalAt(tx,ty);
  return inZone(tx,ty)&&!BLOCK[tx+','+ty]&&(!a||a===ig)&&(!b||b===ig)&&(!c||c===ig);
}
function msize(){var o=mode&&mode.type==='deco'?DECO[mode.id]:(mode&&mode.type==='move'&&DECO[mode.plot.id]?DECO[mode.plot.id]:null);if(!o)return{w:1,h:1};var gx=0;if(mode.type==='move'&&mode.plot.id==='lagop')gx=Math.max(0,(mode.plot.lv||1)-1);else if(mode.type==='deco'&&mode.id==='lagop')gx=Math.max(0,((mode.stored&&mode.stored.lv)||1)-1);var ow=o.w+gx,oh=o.h+gx;return curRot%2?{w:oh,h:ow}:{w:ow,h:oh}}
function canPlace(tx,ty){var s=msize();for(var i=0;i<s.w;i++)for(var j=0;j<s.h;j++)if(!isFree(tx+i,ty+j))return false;return true}
function setMode(m){mode=m;if(HRG&&HRG.hold)hiveRadius(null);if(!m||m.type!=='expand')closeExp();if(!m||(m.type!=='msel'&&m.type!=='mmove')){MS.sel=[];if(MS.g){scene.remove(MS.g);MS.g=null}}else{if(m.type==='msel')msDraw(0,0,0x33aaff);else msPreview()}msPanel();ghost.visible=false;closeMenu();if(m)setSeed(null);curRot=(m&&m.type==='move'&&m.plot.r)||0;confirmT=null;rebuildPreview();hud()}
function placeAt(tx,ty){
  if(mode.type==='expand')return;
  if(mode.type==='msel'){msToggle(tx,ty,false);return}
  if(mode.type==='mmove'){msApply(tx,ty);return}
  if(mode.type==='tile'){paintTile(tx,ty);return}
  if(mode.type==='fert'){fertPlot(plotAt(tx,ty),true);return}
  if(mode.type==='spade'){spadeAt({x:tx,y:ty},true);return}
  if(SV.on)return SV.placeMode(tx,ty);
  if(mode.type==='animal'){
    var an=ANIMALS[mode.id];
    if(level().l<an.lvl){say('Precisa do nível '+an.lvl+'.');return}
    if(!canPlace(tx,ty)){say('Espaço ocupado ou fora do mapa.');return}
    if(S.coins<an.cost){say('Faltam '+(an.cost-S.coins)+' Koins para '+an.n+'.');return}
    S.coins-=an.cost;S.st.spent+=an.cost;S.animals.push({id:mode.id,x:tx,y:ty,t:Date.now(),r:curRot});S.st.ab=(S.st.ab||0)+1;S.st.abk=S.st.abk||{};S.st.abk[mode.id]=(S.st.abk[mode.id]||0)+1;
    rebuildAnimals();save();hud();say(an.n+' comprada! Produz '+an.pn+' a cada '+fmtDur(an.time)+'.');return;
  }
  if(mode.type==='tree'){
    var tc=crop(mode.id);
    if(level().l<tc.lvl){say('Precisa do nível '+tc.lvl+'.');return}
    if(!canPlace(tx,ty)){say('Espaço ocupado ou fora do mapa.');return}
    if(S.coins<tc.cost){say('Faltam '+(tc.cost-S.coins)+' Koins para '+tc.n+'.');return}
    S.coins-=tc.cost;S.st.spent+=tc.cost;
    S.pr=S.pr||{};var tpb=prestige(tc.id);S.pr[tc.id]=(S.pr[tc.id]||0)+1;var tpa=prestige(tc.id);
    var np={x:tx,y:ty,c:tc.id,t:Date.now(),tree:1,d:effTime(tc,tpa),b:goldBonus(tc,tpa)};
    polFix(np);S.plots.push(np);TRP=true;qAdd('plant',1);
    say(tpa>tpb?'⭐ Prestígio '+tpa+' em '+tc.n+'!':tc.n+' plantada! Ela dá frutos de novo depois de cada colheita.');
    fxPlant(np,tc);save();hud();return;
  }
  if(mode.type==='move'){
    if(!canPlace(tx,ty)){say('Espaço ocupado ou fora do mapa.');return}
    mode.plot.x=tx;mode.plot.y=ty;if(mode.plot.id)mode.plot.r=curRot;clearPlots();rebuildAnimals();rebuildDeco();save();say(mode.plot.id?(ANIMALS[mode.plot.id]?'Animal movido!':'Item movido!'):(mode.plot.tree?'Árvore movida!':'Canteiro movido!'));setMode(null);return;
  }
  if(mode.type==='remove'){
    var d=decoAt(tx,ty),p=plotAt(tx,ty),an0=animalAt(tx,ty);
    if(an0){sellAnimal(an0);return}
    if(d&&d.id==='lago'){say('O lago não pode ser removido. Toque nele para mover.');return}
    if(d&&d.id==='galpao'&&((S.stor||[]).length||invTotal())){say('Esvazie o galpão antes de vendê-lo.');return}
    if(d&&BLD[d.id]&&(d.an||[]).length){say('Venda os animais antes de remover a construção.');return}
    if(d){var o=DECO[d.id],rf=Math.floor(o.cost/2),gOut=DG[S.deco.indexOf(d)];S.deco.splice(S.deco.indexOf(d),1);S.coins+=rf;S.st.spent=Math.max(0,S.st.spent-rf);rebuildDeco();decoOut(gOut,d);say(o.n+' removida: +'+rf+' Koins.')}
    else if(p&&!p.c){S.plots.splice(S.plots.indexOf(p),1);S.coins+=Math.floor(PLOT_COST/2);S.st.spent=Math.max(0,S.st.spent-Math.floor(PLOT_COST/2));plotOut(p);say('Canteiro removido.')}
    else say(p?'Esse canteiro tem planta. Toque nele fora do modo Remover.':'Nada para remover aí.');
    save();hud();return;
  }
  var isD=mode.type==='deco',o2=isD?DECO[mode.id]:{n:'Canteiro',cost:PLOT_COST};
  if(isD&&WS[mode.id]&&!mode.stored){if(wsHave(mode.id)>=wsAllowed(mode.id)){say('Limite de '+o2.n+' atingido para o seu nível.');return}o2=Object.assign({},o2,{cost:wsCost(mode.id)})}
  if(isD&&mode.id==='colmeia'&&!mode.stored){if(wsHave('colmeia')>=hiveAllowed()){say('Limite de colmeias atingido para o seu nível.');return}o2=Object.assign({},o2,{cost:hiveCost()})}
  if(!canPlace(tx,ty)){say('Espaço ocupado ou fora do mapa.');return}
  if(o2.lvl&&level().l<o2.lvl){say('Precisa do nível '+o2.lvl+'.');return}
  if(isD&&BLD[mode.id]&&!mode.stored&&bldCount(mode.id)>=bldAllowed(mode.id)){say('Limite de '+o2.n+' atingido para o seu nível.');return}
  if(isD&&DECO[mode.id].trophy){var tc=DECO[mode.id].trophy;if(prestige(tc)<4){say('Chegue ao prestígio máximo em '+crop(tc).n+' para liberar este troféu.');return}if(!mode.stored&&wsHave(mode.id)>0){say('Você já tem este troféu.');return}}
  var stor=mode.stored||null;
  if(ONE[mode.id]&&!stor&&S.deco.some(function(d){return d.id===mode.id})){say('Você já tem '+o2.n+'.');return}
  if(!stor&&S.coins<o2.cost){say('Faltam '+(o2.cost-S.coins)+' Koins para '+o2.n+'.');return}
  if(!stor){S.coins-=o2.cost;S.st.spent+=o2.cost;if(isD&&NOBT.indexOf(mode.id)<0)S.st.bt=(S.st.bt||0)+1}
  var hxp=0,hlv=level().l;
  if(!stor&&isD&&(HOUSES.indexOf(mode.id)>-1||ONE[mode.id]||WS[mode.id])){S.hx=S.hx||{};if(!S.hx[mode.id]){S.hx[mode.id]=1;hxp=Math.round(o2.cost*.4);S.xp+=hxp}}
  if(isD){S.deco.push(BLD[mode.id]?{id:mode.id,x:tx,y:ty,r:curRot,lv:stor?(stor.lv||1):1,an:[]}:((WSLIM[mode.id]||mode.id==='galpao')?{id:mode.id,x:tx,y:ty,r:curRot,lv:stor?(stor.lv||1):1}:{id:mode.id,x:tx,y:ty,r:curRot}));if(stor)S.stor.splice(S.stor.indexOf(stor),1);if(mode.id==='colmeia'){S.deco[S.deco.length-1].t=Date.now();if(!stor)S.st.hb=(S.st.hb||0)+1;polAll()}rebuildDeco();placeFx(S.deco[S.deco.length-1],DG[DG.length-1])}else{S.plots.push({x:tx,y:ty,c:null,t:0});plotIn(S.plots[S.plots.length-1])}
  say(o2.n+(stor?' colocado!':' posicionado!')+(hxp?' Marco da fazenda: +'+hxp+' XP!'+(level().l>hlv?' Subiu para o nível '+level().l+'!':''):''));save();
  if(isD&&(HOUSES.indexOf(mode.id)>-1||BLD[mode.id]||ONE[mode.id]||WS[mode.id]||stor||DECO[mode.id].trophy))setMode(null);else hud();
}
var TAB='plantas',HOUSES=['casa','casacampo','casagrande'];
var TABS=[['plantas','🌱 Plantas'],['arvores','🌳 Árvores'],['animais','🐾 Animais'],['roupas','👕 Roupas'],['constr','🏚️ Construções'],['mobilia','🌼 Decoração'],['terreno','🟫 Terreno']];
var CAT={mobilia:["casa","casacampo","casagrande","flores", "girassol", "margarida", "tulipas", "lavanda", "rosas", "arvore", "pinheiro", "cerejeira", "espantalho", "espantalho2", "espantalho3", "cerca", "porteira", "poco", "banco", "feno", "carrinho", "barril", "caixotes", "lenha", "aboboras", "correio", "placa", "bebedouro", "piquenique", "fonte", "lampiao"],casas:['casa','casacampo','casagrande']};
function fmtDur(s){s=Math.ceil(s);if(s<60)return s+'s';if(s<3600){var m=Math.floor(s/60),c=s%60;return m+'min'+(c?' '+c+'s':'')}var h=Math.floor(s/3600),mm=Math.floor(s%3600/60);return h+'h'+(mm?' '+mm+'min':'')}
var SUB='todos',SHOPQ='',SHOPF='todos',NOBT=["lago", "cerca", "flores", "arvore", "girassol", "margarida", "tulipas", "lavanda", "rosas", "pinheiro", "cerejeira", "feno", "barril", "caixotes", "lenha", "aboboras", "placa"];
var DKIND={"casa":"casa","casacampo":"casa","casagrande":"casa","porteira":"rur","flores":"flor","girassol":"flor","margarida":"flor","tulipas":"flor","lavanda":"flor","rosas":"flor","arvore":"arv","pinheiro":"arv","cerejeira":"arv","espantalho":"esp","espantalho2":"esp","espantalho3":"esp","poco":"rur","banco":"rur","feno":"rur","carrinho":"rur","barril":"rur","caixotes":"rur","lenha":"rur","aboboras":"rur","correio":"rur","placa":"rur","bebedouro":"rur","piquenique":"rur","fonte":"rur","lampiao":"rur","cerca":"rur"},DKN={casa:'Casa',flor:'Flor',arv:'Árvore',esp:'Espantalho',rur:'Decoração'},SUBS_D=[['todos','📋 Todos'],['casa','🏠 Casas'],['flor','🌷 Flores'],['arv','🌳 Árvores'],['esp','🌾 Espantalhos'],['rur','🪵 Fazenda']];
CROPS.forEach(function(c){var k='tf_'+c.id;DKIND[k]='tro';CAT.mobilia.push(k);SOLID[k]=1;SCLD[k]=1;NOBT.push(k)});
DKN.tro='Troféu';SUBS_D.push(['tro','🏆 Troféus']);
var SUBS_R=[['todos','📋 Todos'],['conjuntos','🎁 Conjuntos'],['cabelo','💇 Cabelo'],['rosto','🙂 Rosto'],['camisa','👕 Camisas'],['calca','👖 Calças e saias'],['macacao','👗 Macacão/vestido'],['casaco','🧥 Casacos'],['calcado','👟 Calçados'],['chapeu','🎩 Chapéus'],['oculos','🕶️ Óculos/máscara'],['acess','🧣 Pescoço e mãos'],['costas','🎒 Costas e cintos']];
var SUBS_A=[['todos','📋 Todos'],['galinha','🐔 Galinhas'],['vaca','🐄 Vacas'],['ovelha','🐑 Ovelhas'],['porco','🐖 Porcos']];
var SUBS=[['todos','📋 Todos'],['fol','Folhosas'],['rai','Raízes'],['leg','Legumes'],['gra','Grãos'],['erv','Ervas'],['fru','Frutas'],['flo','Flores'],['esp','Especiais'],['mag','Mágicas']];
var SUBIC={fol:'alface',rai:'cenoura',leg:'tomate',gra:'milho',erv:'salsinha',fru:'morango',flo:'rosa_vermelha',esp:'champignon',mag:'flor_lunar'};
function vxHairIcon(g,s,h,m){
  var e={};Object.keys(S.eq||{}).forEach(function(k){if(k!=='chapeu')e[k]=S.eq[k]});
  var hr={s:m?h.s:s,c:h.c,m:m||(m===null?null:h.m),fc:h.fc},key='h|'+g+'|'+hr.s+'|'+hr.c+'|'+(hr.m||'')+'|'+JSON.stringify(h.fc)+'|'+(m?'m':'s')+'|'+JSON.stringify(e);
  return vxQImg(key,function(){return vxShot(g,e,hr,m?'fc':'hair',45)},'');
}
/* ---- painéis Cabelo e Rosto ---- */
function vxFcIcon(g,h,over,kind){
  var e={};Object.keys(S.eq||{}).forEach(function(k){if(k!=='chapeu'&&k!=='oculos'&&k!=='costas')e[k]=S.eq[k]});
  var fc=Object.assign({},h.fc,over.fc||{}),hr={s:h.s,c:h.c,m:('m' in over)?over.m:h.m,fc:fc},
  key='f|'+g+'|'+kind+'|'+hr.s+'|'+hr.c+'|'+(hr.m||'')+'|'+JSON.stringify(fc)+'|'+JSON.stringify(e);
  return vxQImg(key,function(){return vxShot(g,e,hr,kind,45)},'');
}
function hpCell(sec,st,k,on,inner,label,title){
  var b=document.createElement('button');b.type='button';b.className='hcell'+(on?' on':'');b.setAttribute('data-k',k);b.setAttribute('data-sec',sec);b.setAttribute('data-st',st);
  if(title){b.title=title;b.setAttribute('aria-label',title)}
  b.innerHTML='<span class="hci">'+inner+'</span><span class="hcn">'+label+'</span>';return b;
}
function hpBand(g,h,noHat,note){
  var band=document.createElement('div');band.className='hpvb';
  band.innerHTML='<img id="hpvi" alt=""><div class="hpn">'+note+'</div>';
  var e={};Object.keys(S.eq||{}).forEach(function(k){if(k!=='chapeu'&&!(noHat==='f'&&(k==='oculos')))e[k]=S.eq[k]});
  whenReady(function(){var im=band.querySelector('#hpvi');if(im)try{im.src=vxShot(g,e,h,'head',45)}catch(x){}});
  return band;
}
function hpTitle(){var d=document.createElement('div');d.className='hpst';return d}
function hpWire(el,cells){
  cells.forEach(function(b){
    el.appendChild(b);
    b.onclick=function(){
      var k=b.getAttribute('data-k').split(':');
      if(k[0]==='s'){S.hair=S.hair||{};S.hair.s=k[1]}
      else if(k[0]==='c'){S.hair=S.hair||{};S.hair.c=k[1]}
      else if(k[0]==='m')S.bg=k[1]||null;
      else{S.face=S.face||{};S.face[k[0]]=k[1]}
      save();applyChar();shopUI();
    };
  });
}
function hairPanel(el,g,redraw){
  el.classList.add('hpg');
  var h=pHR(),cells=[];
  function hx(n){return '#'+('000000'+n.toString(16)).slice(-6)}
  el.appendChild(hpBand(g,h,'h','Tudo grátis: troque quando quiser. Bigode e barba ficam na aba Rosto.'));el.appendChild(hpTitle());
  HSTY.forEach(function(s2){cells.push(hpCell(0,'Penteado','s:'+s2,h.s===s2,vxHairIcon(g,s2,h,null),HLAB[s2]))});
  HCOLS.forEach(function(c){cells.push(hpCell(1,'Cor do cabelo','c:'+c[0],h.c===c[0],'<i class="hsw" style="background:'+hx(c[2])+'"></i>',c[1],c[1]))});
  hpWire(el,cells);
}
function facePanel(el,g,redraw){
  el.classList.add('hpg');
  var h=pHR(),fc=h.fc,cells=[],sec=0;
  el.appendChild(hpBand(g,h,'f','Tudo grátis: troque quando quiser. Bigode e barba usam a cor do cabelo.'));el.appendChild(hpTitle());
  function sw(title,list,cur,key){var n=sec++;list.forEach(function(c){cells.push(hpCell(n,title,key+':'+c[0],cur===c[0],'<i class="hsw" style="background:rgb('+c[2].join(',')+')"></i>',c[1],c[1]))})}
  function gr(title,list,cur,key,kind){var n=sec++;list.forEach(function(c){var o={fc:{}};o.fc[key]=c[0];cells.push(hpCell(n,title,key+':'+c[0],cur===c[0],vxFcIcon(g,h,o,kind),c[1]))})}
  sw('Tom de pele',FSK,fc.sk,'sk');
  gr('Olhos',FEY,fc.e,'e','fc');
  sw('Cor dos olhos',FEC,fc.ec,'ec');
  gr('Sobrancelhas',FBR,fc.br,'br','fc');
  gr('Boca',FMO,fc.mo,'mo','face');
  gr('Detalhes do rosto',FDX,fc.dt,'dt','face');
  (function(){var n=sec++;cells.push(hpCell(n,'Bigode','m:',!h.m,'<span class="hno">✕</span>','Nenhum'));HMUS.forEach(function(m){cells.push(hpCell(n,'Bigode','m:'+m,h.m===m,vxFcIcon(g,h,{m:m},'face'),MLAB[m]))})})();
  gr('Barba',FBD,fc.bd,'bd','face');
  hpWire(el,cells);
}

/* ---- conjuntos de roupas: compra de um visual inteiro de uma vez ---- */
var SETS=[
 {id:'fazendeiro',n:'Fazendeiro clássico',e:'🌾',p:['camisa_xadrez_verde','macacao_jeans','botas_marrons','chapeu_palha_vermelho','luvas_trabalho']},
 {id:'colheita',n:'Colheita de outono',e:'🍂',p:['camisa_manga_laranja','calca_marrom','botina_marrom','chapeu_palha_verde','colete_marrom','cesto_colheita']},
 {id:'jardineiro',n:'Jardineiro',e:'🌻',p:['camiseta_girassol','jardineira_verde','galocha_verde','chapeu_palha_verde','luvas_trabalho','cesto_colheita']},
 {id:'chuva',n:'Dia de chuva',e:'🌧️',p:['capa_de_chuva_amarela','calca_dobrada_azul','galocha_amarela','capuz_amarelo']},
 {id:'inverno',n:'Inverno',e:'❄️',p:['flanela_azul','calca_cinza','bota_neve','gorro_vermelho','cachecol_azul','luvas_la','casaco_inverno_azul']},
 {id:'verao',n:'Verão',e:'☀️',p:['camisa_havaiana','shorts_jeans','chinelo_azul','oculos_sol_redondo','chapeu_pescador'],f:['vestido_verao','sandalia_branca','chapeu_palha_rosa','oculos_sol']},
 {id:'piquenique',n:'Piquenique',e:'🧺',p:['camisa_poa_vermelha','bermuda_verde','sandalia_marrom','chapeu_panama','cesto_colheita','oculos_redondo'],f:['vestido_xadrez_rosa','sandalia_branca','chapeu_palha_rosa','cesto_flores','colar_flores']},
 {id:'chef',n:'Chef de cozinha',e:'👨‍🍳',p:['camisa_social_branca','avental_chef','calca_preta','sapato_social','chapeu_chef']},
 {id:'garcom',n:'Garçom',e:'🍽️',p:['camisa_social_branca','calca_preta','sapato_social','borboleta_preta','avental_garcom']},
 {id:'apicultor',n:'Apicultor',e:'🐝',p:['jaleco_branco','camiseta_branca','calca_branca','galocha_amarela','chapeu_sol_branco','luvas_trabalho']},
 {id:'abelhinha',n:'Abelhinha',e:'🍯',p:['camiseta_amarela','calca_preta','botina_amarela','antenas_abelha','asas_abelha','luvas_amarelas']},
 {id:'aventureiro',n:'Aventureiro',e:'🧭',p:['camisa_jeans','calca_cargo_bege','bota_preta','chapeu_pescador_verde','mochila_aventura','cinto_couro','oculos_protecao']},
 {id:'cowboy',n:'Cowboy',e:'🤠',p:['camisa_xadrez_amarela','calca_jeans_clara','bota_vaqueiro','chapeu_vaqueiro_preto','cinto_couro','colete_jeans','bandana_vermelha']},
 {id:'elegante',n:'Elegante',e:'🎩',p:['camisa_social_branca','calca_preta','sapato_social','sobretudo_cinza','gravata_vermelha','cartola_preta'],f:['vestido_azul','sapatilha_rosa','cardigan_bege','colar_perolas','boina_bege']},
 {id:'gala',n:'Noite de gala',e:'✨',p:['camisa_social_azul','calca_preta','sapato_social','borboleta_preta','luvas_pretas','oculos_quadrado'],f:['vestido_festa','sapatilha_vermelha','colar_perolas','luvas_longas_brancas','coroa_flores']},
 {id:'esportivo',n:'Esportivo',e:'🏃',p:['camisa_time_verde','shorts_esportivo','tenis_verde','faixa_esportiva','oculos_esportivo','corta_vento_amarelo']},
 {id:'cientista',n:'Cientista',e:'🔬',p:['camisa_social_azul','jaleco_branco','calca_cinza','sapato_social','oculos_quadrado','gravata_azul','luvas_trabalho']},
 {id:'lenhador',n:'Lenhador',e:'🪓',p:['flanela_azul','casaco_lenhador','calca_jeans_preta','bota_preta','gorro_cinza','luvas_trabalho','cinto_ferramentas']},
 {id:'pescador',n:'Pescador',e:'🎣',p:['camisa_listrada','calca_dobrada_azul','galocha_verde','chapeu_pescador','colete_jeans','mochila_azul']},
 {id:'marinheiro',n:'Marinheiro',e:'⚓',p:['camisa_listrada','calca_branca','tenis_branco','chapeu_marinheiro','bandana_azul','cinto_preto']},
 {id:'obra',n:'Construtor',e:'🏗️',p:['camiseta_branca','calca_cargo_bege','botina_amarela','capacete_obra','colete_refletivo','luvas_amarelas','cinto_ferramentas']},
 {id:'heroi',n:'Super-herói',e:'🦸',p:['camiseta_estrela','calca_vermelha','bota_preta','capa_vermelha','mascara_heroi','luvas_vermelhas','cinto_preto']},
 {id:'pirata',n:'Pirata',e:'🏴‍☠️',p:['camisa_listrada_vermelha','calca_preta','bota_preta','bandana_cabeca_vermelha','tapa_olho','colete_marrom','cinto_couro']},
 {id:'bruxa',n:'Bruxo(a)',e:'🧙',p:['camiseta_preta','calca_preta','bota_preta','chapeu_bruxa','capa_preta','luvas_pretas','colar_dourado']},
 {id:'fada',n:'Fada da floresta',e:'🧚',p:['camisa_verde','calca_verde','botina_marrom','chapeu_pescador_verde','asas_fada','colar_flores'],f:['vestido_verde','sapatilha_rosa','coroa_flores','asas_fada','colar_flores']},
 {id:'anjo',n:'Anjo',e:'😇',p:['camiseta_branca','calca_branca','tenis_branco','aureola','asas_anjo'],f:['vestido_branco','sandalia_branca','aureola','asas_anjo','luvas_longas_brancas']},
 {id:'gato',n:'Gatinho',e:'🐱',p:['camiseta_preta','calca_cinza','tenis_preto','orelhas_gato','cachecol_cinza']},
 {id:'natal',n:'Natal',e:'🎄',p:['casaco_vermelho','calca_vermelha','bota_preta','gorro_natal','cachecol_verde','luvas_pretas']},
 {id:'festa',n:'Festa',e:'🎉',p:['camisa_poa_vermelha','calca_jeans_clara','tenis_amarelo','chapeu_festa','borboleta_vermelha'],f:['vestido_poa','sapatilha_vermelha','chapeu_festa','colar_perolas']}
];
function setPieces(s,g){return (s[g]||s.p).filter(function(id){var it=itemById(id);return it&&(it.g==='u'||it.g===g)})}
function setEq(pcs){
  var eq={};pcs.forEach(function(id){eq[itemById(id).slot]=id});
  var dr=!!(eq.macacao&&VXI[eq.macacao]&&VXI[eq.macacao].k==='dr');
  if(!eq.calca&&!dr)eq.calca=STARTER.calca;
  if(!eq.camisa&&!dr)eq.camisa=STARTER.camisa;
  return eq;
}
function setMiss(pcs){return pcs.filter(function(id){return S.own.indexOf(id)<0})}
function setSum(pcs){var t=0;setMiss(pcs).forEach(function(id){t+=itemById(id).cost});return t}
function setPrice(pcs){var t=setSum(pcs);return t?r5(t*.8):0}
function setLvl(pcs){var m=1;setMiss(pcs).forEach(function(id){m=Math.max(m,itemById(id).lvl)});return m}
function setWorn(pcs){return pcs.every(function(id){return S.eq[itemById(id).slot]===id})}
function setFind(id){return SETS.filter(function(s){return s.id===id})[0]}
function buySet(id){if(SV.on)return SV.buySet(id);
  var s=setFind(id),g=S.g||'f',pcs=setPieces(s,g),miss=setMiss(pcs);
  if(!miss.length){wearSet(id);return}
  var pr=setPrice(pcs),lv=setLvl(pcs);
  if(level().l<lv){say('Precisa do nível '+lv+'.');return}
  if(S.coins<pr){say('Faltam '+(pr-S.coins)+' Koins.');return}
  S.coins-=pr;S.st.spent+=pr;miss.forEach(function(p){S.own.push(p)});S.eq=setEq(pcs);
  save();hud();applyChar();shopUI();say('Conjunto '+s.n+' comprado e vestido!');
}
function wearSet(id){
  var s=setFind(id),g=S.g||'f',pcs=setPieces(s,g);
  if(setWorn(pcs)){pcs.forEach(function(p){var it=itemById(p);if(S.eq[it.slot]===p)delete S.eq[it.slot]});if(!S.eq.calca)S.eq.calca=STARTER.calca;if(!S.eq.camisa)S.eq.camisa=STARTER.camisa}
  else S.eq=setEq(pcs);
  save();applyChar();shopUI();
}

/* vitrine de conjuntos: um visual por vez no seu personagem, com setas */
var SWI=0,SWY=45,SWD=0,SWW=false;
function setShow(el,gg,L){
  var h=pHR(),list=SETS.filter(function(s){return setPieces(s,gg).length>=3});
  if(!list.length)return;if(SWI>=list.length||SWI<0)SWI=0;
  el.innerHTML='';var box=document.createElement('div');box.className='sw';el.appendChild(box);
  function go(d){SWD=d;SWI=(SWI+d+list.length)%list.length;draw()}
  function draw(){
    var s=list[SWI],pcs=setPieces(s,gg),miss=setMiss(pcs),price=setPrice(pcs),lv=setLvl(pcs),eq=setEq(pcs),worn=setWorn(pcs),sum=setSum(pcs),hue=(SETS.indexOf(s)*47+20)%360,im='';
    try{im=vx3()?'<img src="'+vxShot(gg,eq,h,'full',SWY)+'" alt="">':'<span class="swe">'+s.e+'</span>'}catch(e){im='<span class="swe">'+s.e+'</span>'}
    var lock=miss.length&&L<lv,nomoney=miss.length&&!lock&&S.coins<price;
    var kind=lock?'lock':(miss.length?(nomoney?'poor':'buy'):(worn?'off':'wear')),kic=lock?'🔒':(miss.length?'🛒':'👕'),ktx=lock?'Nível '+lv:(miss.length?(nomoney?'Faltam '+NF(price-S.coins):'Comprar conjunto'):(worn?'Tirar conjunto':'Vestir conjunto')),bh='<div class="swinf">'+(miss.length?'<span class="swi1">'+miss.length+'/'+pcs.length+' peças · Nv '+lv+'</span>'+(miss.length>1&&sum>price?'<span class="swsv2">Economize 🪙 '+NF(sum-price)+'</span>':''):'<span class="swi1 ok">✔ Você tem tudo</span>')+'</div><button class="swcta '+kind+'"><span class="swbi">'+kic+'</span><span class="swbt">'+ktx+'</span>'+((kind==='buy'||kind==='poor')?'<span class="swbp">🪙 '+NF(price)+'</span>':'')+'</button>';
    box.innerHTML='<div class="swst" style="--h:'+hue+';--dx:'+SWD+'"><button class="swa l" aria-label="Conjunto anterior">‹</button><button class="swa r" aria-label="Próximo conjunto">›</button><div class="swct">'+(SWI+1)+' de '+list.length+'</div><button class="swwalk" aria-label="Andar" title="Simular caminhada">🚶</button><button class="swrot" aria-label="Girar" title="Girar">↻</button><div class="swim">'+im+'</div>'+bh+'<div class="swn">'+s.e+' '+s.n+'</div></div>'
     +'<div class="swpv">Prévia no seu personagem · toque na imagem para girar</div>'
     +'<div class="swpc">'+pcs.map(function(id){var it=itemById(id),own=S.own.indexOf(id)>-1;return '<span class="'+(own?'ok':'')+'"><i>'+vxItemIcon(it,gg)+'</i>'+it.n+(own?' ✓':'')+'</span>'}).join('')+'</div>'
;
    box.querySelector('.swa.l').onclick=function(){go(-1)};box.querySelector('.swa.r').onclick=function(){go(1)};
    var rot=function(){SWY=(SWY+90)%360;SWD=0;draw()};
    box.querySelector('.swrot').onclick=rot;
    var st=box.querySelector('.swst'),x0=null,mv=0;
    st.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;x0=e.clientX;mv=0});
    st.addEventListener('pointerup',function(e){if(x0===null)return;var dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40)go(dx<0?1:-1);else if(Math.abs(dx)<8)rot()});
    box.querySelector('.swcta').onclick=function(){if(lock){say('Precisa do nível '+lv+'.');return}if(nomoney){say('Faltam '+NF(price-S.coins)+' Koins.');return}buySet(s.id)};
    box.querySelector('.swwalk').onclick=function(){SWW=!SWW;draw()};
    clearInterval(window.SWT);window.SWT=0;box.querySelector('.swwalk').classList.toggle('on',!!SWW);
    if(SWW&&vx3()){var im0=box.querySelector('.swim img');
      if(im0){var cv=document.createElement('canvas');cv.width=256;cv.height=416;im0.replaceWith(cv);var cx=cv.getContext('2d'),ph=0;
        window.SWT=setInterval(function(){if(!document.body.contains(cv)){clearInterval(window.SWT);window.SWT=0;return}ph=(ph+.07)%1;try{cx.clearRect(0,0,256,416);vxShotTo(cx,gg,eq,h,SWY,ph)}catch(e){}},40)}}
  }
  draw();
}
document.addEventListener('keydown',function(e){var b=document.querySelector('#shop .sw'),sh=document.getElementById('shop');if(!b||!sh||sh.hidden)return;
  if(e.key==='ArrowLeft'){var l=b.querySelector('.swa.l');if(l)l.click()}else if(e.key==='ArrowRight'){var r=b.querySelector('.swa.r');if(r)r.click()}});
function setCards(gg,L,card){
  var h=pHR();
  SETS.forEach(function(s){
    var pcs=setPieces(s,gg);if(pcs.length<3)return;
    var miss=setMiss(pcs),price=setPrice(pcs),lv=setLvl(pcs),eq=setEq(pcs),worn=setWorn(pcs),sum=setSum(pcs);
    var ic=vx3()?vxQImg('s|'+gg+'|'+s.id+'|'+h.s+'|'+h.c+'|'+(h.m||'')+'|'+JSON.stringify(h.fc),function(){return vxShot(gg,eq,h,'full',45)},'height:128px;width:auto;max-width:100%'):'<span style="font-size:44px">'+s.e+'</span>';
    var list='<div class="stl">'+pcs.map(function(id){var own=S.own.indexOf(id)>-1;return '<span class="'+(own?'ok':'')+'">'+(own?'✓ ':'• ')+itemById(id).n+'</span>'}).join('')+'</div>';
    var lines=[miss.length?pcs.length+' peças · Nível '+lv:'✔ Você tem todas as peças'];
    if(miss.length>1&&sum>price)lines.push('Economize 🪙 '+(sum-price));
    card({n:s.e+' '+s.n,e:ic,lock:(miss.length&&L<lv)?lv:0,lines:lines,note:list,price:miss.length?price:null,btn:miss.length?'Comprar conjunto':(worn?'Tirar conjunto':'Vestir conjunto'),fn:function(){buySet(s.id)}});
  });
}



function shopFit(){
  var s=document.getElementById('shop');if(!s)return;
  var vw=Math.max(200,innerWidth-16),vh=Math.max(200,innerHeight-16),sc=Math.max(.8,Math.min(1,vh/760)),W=Math.min(900,vw/sc),H=Math.min(760,vh/sc);
  if(W<vw/sc&&vw<W*sc)sc=vw/W;
  s.style.setProperty('--shw',Math.floor(W)+'px');s.style.setProperty('--shh',Math.floor(H)+'px');s.style.setProperty('--shs',sc.toFixed(3));
  s.classList.toggle('shn',W<700);
}
addEventListener('resize',shopFit);
var SHPG={key:'',p:0,pages:[]};
function rptToggle(slot,id){window.RPTRY=window.RPTRY||{};if(window.RPTRY[slot]===id)delete window.RPTRY[slot];else window.RPTRY[slot]=id;shopUI()}
function shopPg(){
  var el=document.getElementById('items'),shp=el.parentNode,bar=document.getElementById('pgbar'),pl=document.getElementById('pgl'),pr=document.getElementById('pgr');
  if(!bar){
    bar=document.createElement('div');bar.id='pgbar';bar.className='pgb';bar.hidden=true;shp.appendChild(bar);
    pl=document.createElement('button');pl.id='pgl';pl.className='pgn';pl.type='button';pl.textContent='‹';pl.setAttribute('aria-label','Página anterior');shp.appendChild(pl);
    pr=document.createElement('button');pr.id='pgr';pr.className='pgn';pr.type='button';pr.textContent='›';pr.setAttribute('aria-label','Próxima página');shp.appendChild(pr);
    pl.onclick=function(){shopGo(SHPG.p-1)};pr.onclick=function(){shopGo(SHPG.p+1)};
    var tx=0,ty=0;
    el.addEventListener('touchstart',function(e){var t=e.touches[0];tx=t.clientX;ty=t.clientY},{passive:true});
    el.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;if(Math.abs(dx)>55&&Math.abs(dy)<45)shopGo(SHPG.p+(dx<0?1:-1))},{passive:true});
  }
  el.classList.remove('pgd');el.classList.remove('pgd2');el.style.gridTemplateRows='';bar.hidden=true;pl.hidden=true;pr.hidden=true;SHPG.pages=[];
  /* antes de qualquer medida, só os primeiros cards participam do layout (o shopGo mostra a página certa depois) */
  var KC=el.children,KI,KS={};
  if(KC.length>24){
    /* amostra = 24 primeiros + os 12 de texto mais longo (os mais altos); ler textContent não força layout */
    var KL=Array.prototype.map.call(KC,function(n,i){return [i,(n.textContent||'').length+n.getElementsByTagName('*').length*2]});
    KL.sort(function(x,y){return y[1]-x[1]});for(KI=0;KI<12&&KI<KL.length;KI++)KS[KL[KI][0]]=1;
    for(KI=24;KI<KC.length;KI++)if(!KS[KI])KC[KI].style.display='none';
  }
  var rop=el.classList.contains('rop');
  var hpg=el.classList.contains('hpg');
  if(TAB==='roupas'&&!hpg&&(!rop||el.clientWidth<520)){for(KI=24;KI<KC.length;KI++)KC[KI].style.display='';el.classList.remove('rop');var _pv=el.querySelector('.rpv');if(_pv){_pv.style.gridColumn='1/-1';_pv.style.gridRow=''}return}
  bar.hidden=false;bar.style.visibility='hidden';bar.textContent='\u00a0';
  var NC=rop?(el.clientWidth>=700?4:3):(hpg?(el.clientWidth>=420?4:2):(el.clientWidth>=600?5:(el.clientWidth>=420?4:2)));el.classList.add('pgd');el.classList.toggle('pgd2',NC===2);el.classList.toggle('pgd5',NC===5);el.classList.toggle('pgd3',!!rop&&NC===3);
  var pvn=rop?el.querySelector('.rpv'):null;
  var nodes=Array.prototype.slice.call(el.children).filter(function(n){if(n===pvn)return false;if(hpg&&!n.classList.contains('hcell'))return false;if(n.classList.contains('shh')&&!n.style.opacity){n.style.display='none';return false}return true});
  var gp=8,avail=el.clientHeight-8,R=3,rowH=0,smp=null;
  var bandH=0,titH=26,cellsAvail=0;
  if(avail>0){
    if(hpg){bandH=avail>=560?112:92;cellsAvail=avail-bandH-titH-2*gp;R=cellsAvail>=3*96+2*gp?3:2;rowH=(cellsAvail-(R-1)*gp)/R;
      var cw0=(el.clientWidth-(NC===4?60:60)-(NC-1)*gp)/NC;
      while(R<4&&rowH>cw0*1.3&&cellsAvail>=(R+1)*96+R*gp){R++;rowH=(cellsAvail-(R-1)*gp)/R}}
    else{var mh=0;/* mede só a amostra (ver acima): os demais seguem escondidos para não recalcular o layout de 200 cards */smp=nodes.filter(function(n){return n.style.display!=='none'});smp.forEach(function(n){n.style.alignSelf='start'});smp.forEach(function(n){if(!n.style.opacity)mh=Math.max(mh,n.offsetHeight)});smp.forEach(function(n){n.style.alignSelf=''});var R0=Math.floor((avail+gp)/(mh+gp)),R1=Math.floor((avail+gp)/(mh*.85+gp));R=mh>0?Math.max(1,Math.min(4,R1>R0?R1:R0)):2;rowH=(avail-(R-1)*gp)/R}
  }
  var pages=[],k;SHPG.titles=null;
  if(hpg){
    var cur=null,lastSec=null,cnt={};
    nodes.forEach(function(n){var sc=n.getAttribute('data-sec');if(!cur||sc!==lastSec||cur.length>=R*NC){cur=[];pages.push(cur);lastSec=sc;cnt[sc]=(cnt[sc]||0)+1}cur.push(n)});
    var seen={};SHPG.titles=pages.map(function(pg){var n=pg[0],sc=n.getAttribute('data-sec');seen[sc]=(seen[sc]||0)+1;return n.getAttribute('data-st')+(cnt[sc]>1?' ('+seen[sc]+'/'+cnt[sc]+')':'')});
  }else for(k=0;k<nodes.length;k+=R*NC)pages.push(nodes.slice(k,k+R*NC));
  if(!pages.length)pages.push([]);
  if(pvn){pvn.style.gridColumn='1';pvn.style.gridRow='1 / span '+R}
  if(hpg&&rowH){
    el.style.gridTemplateRows=bandH+'px '+titH+'px repeat('+R+',minmax(0,'+rowH+'px))';
  }else if(rowH){
    el.style.gridTemplateRows='repeat('+R+',minmax(0,'+rowH+'px))';
    var mx=0;nodes.forEach(function(n){if(!n.style.opacity)n.style.alignSelf='stretch'});(smp||nodes).forEach(function(n){if(!n.style.opacity)mx=Math.max(mx,n.scrollHeight)});
    var z=mx>rowH+1?Math.max(.6,rowH/mx):1;
    if(z<1)nodes.forEach(function(n){n.style.zoom=z});
  }else el.style.gridTemplateRows='';
  SHPG.pages=pages;var key=TAB+'|'+SUB+'|'+SHOPQ+'|'+SHOPF;if(key!==SHPG.key){SHPG.key=key;SHPG.p=0}
  shopGo(SHPG.p,1);
}
addEventListener('resize',function(){clearTimeout(SHPG.rt);SHPG.rt=setTimeout(function(){var sh=document.getElementById('shop');if(sh&&!sh.hidden){try{shopUI()}catch(e){}}},200)});
function shopGo(p,keep){
  var el=document.getElementById('items'),pages=SHPG.pages,n=pages.length,bar=document.getElementById('pgbar'),pl=document.getElementById('pgl'),pr=document.getElementById('pgr');
  if(!n||!bar)return;
  p=Math.max(0,Math.min(n-1,p));SHPG.p=p;
  pages.forEach(function(pg,i){pg.forEach(function(x){x.style.display=i===p?'':'none'})});
  if(!keep)el.scrollTop=0;
  var ttl=el.querySelector('.hpst');if(ttl)ttl.textContent=(SHPG.titles&&SHPG.titles[p])||'';
  var multi=n>1;bar.hidden=false;bar.style.visibility=multi?'visible':'hidden';pl.hidden=!multi;pr.hidden=!multi;
  if(multi){
    pl.disabled=p===0;pr.disabled=p===n-1;bar.textContent='';
    for(var i=0;i<(n<=9?n:0);i++){var d=document.createElement('i');d.className=i===p?'on':'';(function(k){d.onclick=function(){shopGo(k)}})(i);bar.appendChild(d)}
    var t=document.createElement('span');t.textContent='Página '+(p+1)+' de '+n;bar.appendChild(t);
  }
}
function shopUI(){
  shopFit();
  var tb=document.getElementById('tabs'),sb=document.getElementById('subtabs'),el=document.getElementById('items'),L=level().l;
  tb.innerHTML='';sb.innerHTML='';el.innerHTML='';el.classList.toggle('setg',TAB==='roupas'&&SUB==='conjuntos');el.classList.remove('rop');el.classList.remove('hpg');document.getElementById('shop').classList.toggle('shw',TAB==='roupas'&&SUB!=='cabelo'&&SUB!=='rosto'&&SUB!=='conjuntos');
  TABS.forEach(function(t){var b=document.createElement('button');b.className='tab'+(t[0]===TAB?' on':'');b.textContent=t[1];b.onclick=function(){TAB=t[0];SUB='todos';SHOPQ='';document.getElementById('shopq').value='';shopUI()};tb.appendChild(b);
    if(t[0]===TAB&&(TAB==='plantas'||TAB==='roupas'||TAB==='mobilia'||TAB==='animais'))(TAB==='roupas'?SUBS_R:(TAB==='mobilia'?SUBS_D:(TAB==='animais'?SUBS_A:SUBS))).forEach(function(s){var c=document.createElement('button');c.className='tab sub'+(s[0]===SUB?' on':'');c.innerHTML='<span>'+(TAB==='plantas'&&SUBIC[s[0]]?cicon(SUBIC[s[0]],17)+' ':'')+s[1]+'</span>';c.onclick=function(){SUB=s[0];shopUI()};tb.appendChild(c)});
  });
  var sq=document.getElementById('shopq');sq.hidden=false;
  var CARDS=[],SCASE=false;
  sb.hidden=true;
  function card(o){
    var d=document.createElement('div');d.className='sc'+(o.lock?' lock':'');
    var Ln=o.lines||[],lvm=(Ln[0]||'').match(/^📈 Nível (\d+)/),m2=(Ln[1]||'').match(/^XP:\s*(\d+)\s*·\s*⏱\s*(.+)$/),m3=(Ln[2]||'').match(/^Vender por:\s*(\d+)/);
    if(lvm&&m2&&m3){
      var lv=+lvm[1],isNew=!o.lock&&lv>=level().l-1;d.className+=' pl2';
      d.innerHTML='<span class="lvc">'+(o.lock?'🔒 ':'')+'Nv '+lv+'</span>'+(isNew?'<span class="nwr">NOVO</span>':'')+'<div class="ic">'+o.e+'</div><h3>'+o.n+'</h3>'+psHTML(o.note)+'<div class="chs"><span><i>Tempo</i>⏱ '+m2[2]+'</span><span><i>XP</i><b class="cv">⭐ '+m2[1]+'</b></span><span><i>Vende</i><b class="cv">🪙 '+m3[1]+'</b></span></div>'+Ln.slice(3).map(function(l){return '<div class="st">'+l+'</div>'}).join('')+'<div class="pr">'+(o.price!=null?'🪙 '+o.price:'')+'</div>'+(o.lock?'<div class="lk">🔒 Bloqueado<br>Nível '+o.lock+'</div>':'');
    }else if(o.pg){
      var G=o.pg,lv3=G.lv||0,isNew3=lv3>=2&&!o.lock&&!o.off&&lv3>=level().l-1;d.className+=' pl2'+(G.dim?' lock':'');
      d.innerHTML=(lv3?'<span class="lvc">'+(o.lock?'🔒 ':'')+'Nv '+lv3+'</span>':(G.tag?'<span class="lvc">'+G.tag+'</span>':''))+(isNew3?'<span class="nwr">NOVO</span>':'')+'<div class="ic">'+o.e+'</div><h3>'+o.n+'</h3>'+((G.pst&&G.pst.length)?'<div class="pst">'+G.pst.map(function(t){return '<span>'+t+'</span>'}).join('')+'</div>':'')+((G.chips&&G.chips.length)?'<div class="chs">'+G.chips.map(function(t){return '<span>'+t+'</span>'}).join('')+'</div>':'')+'<div class="pr">'+(o.price!=null?'🪙 '+o.price:'')+'</div>'+(o.lock?'<div class="lk">🔒 Bloqueado<br>Nível '+o.lock+'</div>':'');
    }else if(o.an){
      var A=o.an,isNew2=!o.lock&&A.lv>=level().l-1;d.className+=' pl2';
      d.innerHTML='<span class="lvc">'+(o.lock?'🔒 ':'')+'Nv '+A.lv+'</span>'+(isNew2?'<span class="nwr">NOVO</span>':'')+'<div class="ic">'+o.e+'</div><h3>'+o.n+'</h3><div class="pst"><span>🏠 '+A.home+'</span><span>ou solto</span></div><div class="chs"><span>'+A.prod+'</span><span>⏱ '+String(A.time).replace(/ /g,'').replace(/h(\d+)min/,'h$1')+'</span><span>⭐ '+A.xp+'</span><span>🪙 '+A.sell+'</span></div><div class="pr">'+(o.price!=null?'🪙 '+o.price:'')+'</div>'+(o.lock?'<div class="lk">🔒 Bloqueado<br>Nível '+o.lock+'</div>':'');
    }else
    d.innerHTML='<h3>'+o.n+'</h3><div class="ic">'+o.e+'</div>'+(o.lines||[]).map(function(l){return '<div class="st">'+l+'</div>'}).join('')+(o.note?'<div class="pst">'+o.note+'</div>':'')+'<div class="pr">'+(o.price!=null?'🪙 '+o.price:'')+'</div>'+(o.lock?'<div class="lk">🔒 Bloqueado<br>Nível '+o.lock+'</div>':'');
    if(!o.lock){var b=document.createElement('button');b.className='buy';b.textContent=o.btn||'Comprar';b.disabled=!!o.off;b.onclick=o.fn;d.appendChild(b);
      if(!o.off&&!o.nonm&&o.price!=null&&o.price>S.coins){d.className+=' nomoney';b.textContent='Faltam '+NF(o.price-S.coins)}}
    if(o.tr&&!o.tr.worn){var tb=document.createElement('button');tb.type='button';tb.className='tryb'+(o.tr.on?' on':'');tb.title='Provar';tb.textContent=o.tr.on?'✓ Provando':'👁 Provar';tb.onclick=function(ev){ev.stopPropagation();rptToggle(o.tr.slot,o.tr.id)};var bb=d.querySelector('.buy'),wr=document.createElement('div');wr.className='cbw';if(bb){d.insertBefore(wr,bb);wr.appendChild(tb);wr.appendChild(bb)}else{d.appendChild(wr);wr.appendChild(tb)}if(o.tr.on)d.className+=' trying'}
  d.className+=(o.cls?' '+o.cls:'')+(!o.lock&&!o.off&&(o.price==null||o.price<=S.coins)&&o.price!=null?' can':'');CARDS.push({d:d,o:o,i:CARDS.length});
  }
  function flushCards(){
    if(SCASE)return;
    var q=SHOPQ,HD=['✅ Pode comprar agora','🪙 Faltam Koins','✔ Já tem / indisponível','🔒 Bloqueados'];
    function rk(o){if(o.rk!=null)return o.rk;return o.lock?3:(o.off?2:((o.price!=null&&o.price>S.coins)?1:0))}
    if(TAB==='roupas'&&(SUB==='cabelo'||SUB==='rosto'))return;
    var SETV=TAB==='roupas'&&SUB==='conjuntos';
    var arr=CARDS.filter(function(c){c.r=rk(c.o);if(q&&norm(String(c.o.n||'')).indexOf(q)<0)return false;if(SHOPF==='comprar')return c.r===0;if(SHOPF==='liberados')return c.r<3;return true});
    if(!SETV)arr.sort(function(a,b){return a.r-b.r||(a.r===3?((a.o.lock||0)-(b.o.lock||0)):0)||((a.o.sk||0)-(b.o.sk||0))||a.i-b.i});
    if(!arr.length){var e=document.createElement('div');e.className='shh';e.style.opacity='.8';e.textContent=q?'Nada encontrado para "'+q+'".':(SHOPF==='comprar'?'Nada para comprar agora nesta aba. Junte Koins ou suba de nível!':'Nada aqui.');el.appendChild(e);return}
    var groups={};arr.forEach(function(c){groups[c.r]=1});var multi=Object.keys(groups).length>1&&SHOPF==='todos'&&TAB!=='terreno'&&!SETV&&!(TAB==='mobilia'&&SUB==='tro'),last=-1;
    arr.forEach(function(c){if(multi&&c.r!==last){last=c.r;var h=document.createElement('div');h.className='shh';h.textContent=HD[c.r];el.appendChild(h)}el.appendChild(c.d)});
  }
  function pick(k,n){document.getElementById('shop').hidden=true;setMode(k==='plot'?{type:'plot'}:{type:'deco',id:k});say('Escolha o quadrante no mapa para: '+n+'.')}
  if(TAB==='plantas'||TAB==='arvores'){
    CROPS.forEach(function(c){
      if(!!c.tree!==(TAB==='arvores'))return;
      if(SHOPQ){if(norm(c.n).indexOf(SHOPQ)<0)return}else if(TAB==='plantas'&&SUB!=='todos'&&CROPCAT[c.id]!==SUB)return;
      var pl=prestige(c.id),skl=c.lvl<=L&&!skOk(c.id);
      if(skl){card({n:c.n,e:cicon(c.id,64),lock:0,rk:3,cls:'skl',pg:{lv:c.lvl,pst:['🌳 Desbloqueie na','Árvore de Habilidades'],chips:['⭐ '+c.xp,'🪙 '+(c.sell+goldBonus(c,pl))]},btn:'🌳 Ver na árvore',fn:function(){document.getElementById('shop').hidden=true;skOpen(skNodeOf(c.id))}});return}
      card({n:c.n,e:cicon(c.id,64),lock:c.lvl>L?c.lvl:0,lines:['📈 Nível '+c.lvl,'XP: '+c.xp+' · ⏱ '+fmtEff(effTime(c,pl)),'Vender por: '+(c.sell+goldBonus(c,pl))].concat(c.tree?['🌳 Fica no chão para sempre','Dá frutos de novo a cada colheita']:[]),note:prShort(c),price:c.cost,btn:c.tree?'Plantar árvore':'Plantar',fn:function(){document.getElementById('shop').hidden=true;if(c.tree){setMode({type:'tree',id:c.id});say('Toque num quadrado livre para plantar '+c.n+'.');return}setSeed(c.id);say('Toque nos canteiros vazios para plantar '+c.n+'.')}});
    });
  }else if(TAB==='animais'){
    Object.keys(ANIMALS).forEach(function(k){
      var a=ANIMALS[k];
      if(!SHOPQ&&SUB!=='todos'&&a.sp!==SUB)return;
      card({n:a.n,e:pvimg(k,a.e),lock:L<a.lvl?a.lvl:0,lines:[a.prod+' '+a.pn+' a cada '+fmtDur(a.time),'XP: '+a.xp+' · Vender por: '+a.sell,'🏠 Mora no '+DECO[a.home].n+' (ou solto)'],an:{lv:a.lvl,prod:a.prod+' '+a.pn,time:fmtDur(a.time),xp:a.xp,sell:a.sell,home:DECO[a.home].n},price:a.cost,fn:function(){buyAnimal(k)}});
    });
  }else if(TAB==='constr'){
    Object.keys(BLD).forEach(function(k){
      var b=BLD[k],o=DECO[k],al=bldAllowed(k),have=bldCount(k),nxt=b.lims.filter(function(t){return t>L})[0];
      card({n:o.n,e:pvimg(k,o.e),lock:al<1?b.lims[0]:0,lines:[o.w+'×'+o.h+' · cabem '+b.cap[0]+' '+b.houses+' (até '+b.cap[b.cap.length-1]+')','Abriga: '+b.houses,'Rende +'+Math.round((b.mult[0]-1)*100)+'%','Possui '+have+'/'+al+(nxt?' · próximo: nível '+nxt:'')],pg:{lv:b.lims[0],pst:['Abriga: '+b.houses,'Possui '+have+'/'+al+(nxt?' · próx. nv '+nxt:'')],chips:['📐 '+o.w+'×'+o.h,'👥 '+b.cap[0]+(b.cap.length>1?'–'+b.cap[b.cap.length-1]:''),'📈 +'+Math.round((b.mult[0]-1)*100)+'%']},price:o.cost,off:have>=al,btn:have>=al?'Limite atingido':'Comprar',fn:function(){pick(k,o.n)}});
    });
    ['moinho','padaria','queijaria','composteira','peixaria'].forEach(function(k){
      var o=DECO[k],have=wsHave(k),al=wsAllowed(k),nxt=WSLIM[k].filter(function(l){return l>L})[0],first=!(S.hx&&S.hx[k]);
      card({n:o.n,e:pvimg(k,o.e),lock:al<1?WSLIM[k][0]:0,lines:[o.w+'×'+o.h+' · '+(k==='moinho'?'grãos viram farinhas, óleos, açúcar e mais':k==='padaria'?'pães, bolos, tortas, doces, pizzas e mais':k==='composteira'?'adubos e fertilizantes para as plantas':k==='peixaria'?'peixes e ovas viram pratos, sushi e caviar':'queijo e manteiga'),'Possui '+have+'/'+al+(nxt?' · próximo: nível '+nxt:' · máximo'),first?'⭐ +'+Math.round(o.cost*.4)+' XP (1ª compra)':'Marco já conquistado','Vender por: '+Math.floor(o.cost/2)],pg:{lv:WSLIM[k][0],pst:[(k==='moinho'?'Grãos viram farinhas, óleos, açúcar e mais':k==='padaria'?'Pães, bolos, tortas, doces, pizzas e mais':k==='composteira'?'Adubos e fertilizantes para as plantas':k==='peixaria'?'Peixes e ovas viram pratos, sushi e caviar':'Queijo e manteiga'),'Possui '+have+'/'+al+(nxt?' · próx. nv '+nxt:' · máximo')],chips:['📐 '+o.w+'×'+o.h,first?'⭐ '+NF(Math.round(o.cost*.4)):'⭐ ✔','🪙 '+NF(Math.floor(o.cost/2))]},price:wsCost(k),off:have>=al,btn:have>=al?'Limite atingido':'Comprar',fn:function(){pick(k,o.n)}});
    });
    (function(){var o=DECO.colmeia,have=wsHave('colmeia'),al=hiveAllowed(),nxt=HLIM.filter(function(l){return l>L})[0];
      card({n:o.n,e:pvimg('colmeia',o.e),lock:al<1?HLIM[0]:0,lines:['1×1 · mel a cada '+fmtDur(HIVET),'🐝 Poliniza num raio de 3 quadrados','Plantas crescem 10% mais rápido e podem render extra','Possui '+have+'/'+al+(nxt?' · próximo: nível '+nxt:' · máximo'),'Vender por: '+Math.floor(o.cost/2)],pg:{lv:HLIM[0],pst:['🐝 Poliniza num raio de 3 quadrados · plantas +10% mais rápidas','Possui '+have+'/'+al+(nxt?' · próx. nv '+nxt:' · máximo')],chips:['🍯 Mel a cada '+fmtDur(HIVET),'📐 1×1','🪙 '+NF(Math.floor(o.cost/2))]},price:hiveCost(),off:have>=al,btn:have>=al?'Limite atingido':'Comprar',fn:function(){pick('colmeia',o.n)}});
    })();
    (function(){var o=DECO.centro,has=S.deco.some(function(d){return d.id==='centro'}),c=brdCfg();
      card({n:o.n,e:pvimg('centro',o.e),lock:L<o.lvl?o.lvl:0,lines:[o.w+'×'+o.h+' · cruze macho e fêmea da mesma raça e tier','Filhotes podem nascer num tier acima','Vender por: '+Math.floor(o.cost/2)],pg:{lv:o.lvl,pst:['Cruze macho e fêmea da mesma raça e tier','Filhotes podem nascer num tier acima (até o Tier 5)'],chips:['📐 '+o.w+'×'+o.h,'💞 '+c.cap[0]+'–'+c.cap[c.cap.length-1]+' casais','🪙 '+NF(Math.floor(o.cost/2))]},price:o.cost,off:has,btn:has?'Comprado ✓':'Comprar',fn:function(){if(!SV.on){say('O Centro de Cruzamento funciona no jogo online.');return}pick('centro',o.n)}});
    })();
    (function(){var o=DECO.galpao,has=S.deco.some(function(d){return d.id==='galpao'}),first=!(S.hx&&S.hx.galpao);
      card({n:o.n,e:pvimg('galpao',o.e),lock:L<o.lvl?o.lvl:0,lines:[o.w+'×'+o.h+' · guarda itens da fazenda','Casas, decorações e construções vazias',first?'⭐ +'+Math.round(o.cost*.4)+' XP (1ª compra)':'Marco já conquistado','Vender por: '+Math.floor(o.cost/2)],pg:{lv:o.lvl,pst:['Guarda itens da fazenda','Casas, decorações e construções vazias'],chips:['📐 '+o.w+'×'+o.h,first?'⭐ '+NF(Math.round(o.cost*.4)):'⭐ ✔','🪙 '+NF(Math.floor(o.cost/2))]},price:o.cost,off:has,btn:has?'Comprado ✓':'Comprar',fn:function(){pick('galpao',o.n)}});
    })();
    (function(){var o=DECO.lagop,has=S.deco.some(function(d){return d.id==='lagop'}),first=!(S.hx&&S.hx.lagop);
      card({n:o.n,e:pvimg('lagop',o.e),lock:L<o.lvl?o.lvl:0,lines:[o.w+'×'+o.h+' · solte peixes e colete ovas','Peixes do balde viram ovas com o tempo',first?'⭐ +'+Math.round(o.cost*.4)+' XP (1ª compra)':'Marco já conquistado','Vender por: '+Math.floor(o.cost/2)],pg:{lv:o.lvl,pst:['Solte peixes e colete ovas','Peixes do balde viram ovas com o tempo'],chips:['📐 '+o.w+'×'+o.h,first?'⭐ '+NF(Math.round(o.cost*.4)):'⭐ ✔','🪙 '+NF(Math.floor(o.cost/2))]},price:o.cost,off:has,btn:has?'Comprado ✓':'Comprar',fn:function(){pick('lagop',o.n)}});
    })();
  }else if(TAB==='roupas'){
    var gg=S.g||'f',SLN={calca:'Cal\u00e7a',calcado:'Cal\u00e7ado',camisa:'Camisa',macacao:'Macac\u00e3o',casaco:'Casaco',cachecol:'Pesco\u00e7o',luvas:'Luvas',oculos:'\u00d3culos',chapeu:'Chap\u00e9u',costas:'Costas',cintura:'Cinto'};
    var pv=document.createElement('div');pv.className='sc rpv';pv.style.gridColumn='1/-1';if(SUB!=='cabelo'&&SUB!=='rosto'&&SUB!=='conjuntos')el.classList.add('rop');
    var worn=Object.keys(S.eq||{}).map(function(k){var w=itemById(S.eq[k]);return w?w.n:''}).filter(Boolean),tryn=Object.keys(window.RPTRY||{}).map(function(k){var w=itemById(window.RPTRY[k]);return w?w.n:''}).filter(Boolean);
    pv.innerHTML='<h3>Seu visual</h3><canvas id="rpvc" width="'+CFW*2+'" height="'+CFH*2+'" title="Toque para girar"></canvas><div class="pst">'+(tryn.length?'👁 Provando: '+esc(tryn.join(' · ')):(worn.length?esc(worn.join(' · ')):'Sem peças'))+'</div><div class="rpb"><button class="act" id="rpl" title="Girar para a esquerda">\u21ba</button><button class="act" id="rpg" title="Girar para a direita">\u21bb<span class="tx"> Girar</span></button><button class="act" id="rpw" title="Andar">\ud83d\udeb6<span class="tx"> Andar</span></button><button class="act" id="rpr" title="Visual b\u00e1sico"><span class="tx">Visual </span>b\u00e1sico</button></div><div class="pst">Compre, vista e tire as pe\u00e7as para montar o seu personagem.</div>';
    el.appendChild(pv);
    var rc=pv.querySelector('#rpvc'),rx=rc.getContext('2d');rc.width=CFW*4;rc.height=CFH*4;
    window.RPD=window.RPD||0;window.RPY=window.RPY==null?45:window.RPY;window.RPH=-1;
    function rdraw(f){
      try{rx.clearRect(0,0,rc.width,rc.height);vxShotTo(rx,gg,Object.assign({},S.eq||{},window.RPTRY||{}),pHR(),window.RPY,window.RPH)}catch(e){VXB=null}
    }
    rdraw(0);whenReady(function(){if(document.getElementById('rpvc'))rdraw(0)});
    if(window.RPT){clearInterval(window.RPT);window.RPT=0}
    function rturn(d){
      d=d===-1?-1:1;{if(window.RPA)return;var y0=window.RPY,n=0;window.RPA=setInterval(function(){n++;window.RPY=y0+90*d*Math.min(1,n/6);rdraw(0);if(n>=6){clearInterval(window.RPA);window.RPA=0}},33);return}
    }
    pv.querySelector('#rpg').onclick=function(){rturn(1)};var rpl=pv.querySelector('#rpl');if(rpl)rpl.onclick=function(){rturn(-1)};
    (function(){var dn=false,mv=false,x0=0,y0=0;
      rc.onpointerdown=function(e){dn=true;mv=false;x0=e.clientX;y0=window.RPY;try{rc.setPointerCapture(e.pointerId)}catch(_){}};
      rc.onpointermove=function(e){if(!dn)return;var dx=e.clientX-x0;if(Math.abs(dx)>5)mv=true;if(mv){window.RPY=y0+dx*.8;rdraw(0)}};
      rc.onpointerup=rc.onpointercancel=function(){if(dn&&!mv)rturn(1);dn=false};
    })();
    pv.querySelector('#rpw').onclick=function(){
      if(window.RPT){clearInterval(window.RPT);window.RPT=0;window.RPH=-1;rdraw(0);return}
      var f=0;window.RPH=0;window.RPT=setInterval(function(){if(!document.getElementById('rpvc')){clearInterval(window.RPT);window.RPT=0;window.RPH=-1;return}f=(f+1)%8;window.RPH=(window.RPH+.07)%1;rdraw(0)},40);
    };
    pv.querySelector('#rpr').onclick=function(){window.RPTRY=null;S.eq={calca:'calca_jeans',camisa:'camiseta_azul'};save();applyChar();shopUI()};
    var rdr=function(){rdraw(0);whenReady(function(){if(document.getElementById('rpvc'))rdraw(0)})};
    if(SUB==='cabelo')hairPanel(el,gg,rdr);
    if(SUB==='rosto')facePanel(el,gg,rdr);
    if(SUB==='conjuntos'){if(SHOPQ)setCards(gg,L,card);else{SCASE=true;setShow(el,gg,L)}}
    (SUB==='cabelo'||SUB==='rosto'||SUB==='conjuntos'?[]:ITEMS.filter(function(i){return (i.g==='u'||i.g===gg)&&(SUB==='todos'||i.cat===SUB)})).forEach(function(it){
      var own=S.own.indexOf(it.id)>-1,wn=S.eq[it.slot]===it.id;
      card({n:it.n,e:vxItemIcon(it,gg),lock:(!own&&L<it.lvl)?it.lvl:0,lines:[SLN[it.slot]+' · '+(own?(wn?'Vestindo agora':'Comprado'):'Nível '+it.lvl)],cls:'rpc',pg:{lv:it.lvl||0,pst:[SLN[it.slot]+(own?(wn?' · vestindo agora':' · comprado'):'')],chips:[]},price:own?null:it.cost,btn:wn?'Tirar':(own?'Vestir':'Comprar'),fn:function(){buyItem(it.id)},tr:{slot:it.slot,id:it.id,worn:wn,on:(window.RPTRY||{})[it.slot]===it.id}});
    });
  }else if(TAB==='terreno'){
    ['terra','pedra','grama','estrada','madeira'].forEach(function(t){var T=TILET[t];card({n:T.n,e:'<img src="'+tileIconURL(t)+'" alt="" style="width:76px;height:76px;max-height:none;image-rendering:auto">',lines:['Pinte os quadrados do mapa','Arraste para pintar vários','Remover devolve metade'],pg:{lv:0,tag:'Piso',pst:['Preço por quadrado','Arraste para pintar vários'],chips:['Remover devolve ½']},nonm:1,price:T.cost,btn:'Pintar',fn:function(){pickTile(t,T.n)}})});
    card({n:'Remover piso',e:'🧹',lines:['Toque ou arraste para limpar','Devolve metade do valor'],pg:{lv:0,tag:'Ferramenta',pst:['Toque ou arraste para limpar'],chips:['Devolve ½ do valor']},btn:'Remover',fn:function(){pickTile('clear','remover piso')}});
    var nx=COSTS[S.exp+1];
    if(nx&&(W<CAPW||H<CAPH))card({n:'Expandir fazenda',e:'🗺️',lock:L<nx.lvl?nx.lvl:0,lines:['Fazenda atual: '+W+'×'+H+' (máx. '+CAPW+'×'+CAPH+')','Toque numa seta no mapa para escolher o lado','+2 quadrados por expansão · exige nível '+nx.lvl],pg:{lv:nx.lvl,pst:['Fazenda '+W+'×'+H+' (máx. '+CAPW+'×'+CAPH+')','Toque numa seta no mapa'],chips:['➕ +2 quadrados']},price:nx.gold,btn:'Expandir',fn:expandFarm});
    else card({n:'Tamanho máximo',e:'🗺️',lines:['Fazenda '+W+'×'+H],pg:{lv:0,pst:['Fazenda '+W+'×'+H],chips:[]},off:true,btn:'Máximo'});
  }else{
    var owned={};S.deco.forEach(function(d){owned[d.id]=1});(S.stor||[]).forEach(function(d){owned[d.id]=1});
    CAT[TAB].forEach(function(k){
      if(DECO[k].trophy){if(!SHOPQ&&SUB!=='tro')return;trophyCard(k,card,pick);return}
      if(TAB==='mobilia'&&!SHOPQ&&SUB!=='todos'&&DKIND[k]!==SUB)return;
      var o=DECO[k],isH=HOUSES.indexOf(k)>-1,low=o.lvl&&L<o.lvl,first=isH&&!(S.hx&&S.hx[k]),lines=[];
      lines.push(o.w>1||o.h>1?'Tamanho: '+o.w+'×'+o.h:(DKN[DKIND[k]]||'Decoração'));
      if(isH)lines.push(first?'⭐ +'+Math.round(o.cost*.4)+' XP (1ª compra)':'Marco já conquistado');
      lines.push('Vender por: '+Math.floor(o.cost/2));
      card({n:o.n,e:pvimg(k,o.e),lock:low?o.lvl:0,lines:lines,pg:{lv:o.lvl||0,tag:(isH?'Casa':(DKN[DKIND[k]]||'Decoração')),pst:[],chips:(o.w>1||o.h>1?['📐 '+o.w+'×'+o.h]:[]).concat(isH?[first?'⭐ '+NF(Math.round(o.cost*.4)):'⭐ ✔']:[]).concat(['🪙 '+(!(o.w>1||o.h>1)&&!isH?'Venda ':'')+Math.floor(o.cost/2)])},price:o.cost,off:isH&&owned[k],btn:isH&&owned[k]?'Comprada ✓':'Comprar',fn:function(){pick(k,o.n)}});
    });
  }
  flushCards();shopPg();
}

/* ===================== MERCADO (protótipo: API simulada no aparelho) ===================== */
var MKFEE=0.05,MKLO=0.8,MKHI=5,MKEXPH=48,MKMINLV=5;
var MK={tab:'m',cat:'a',all:false,sel:null,dq:1,side:'sell',fk:null,fq:1,fp:1,osub:'a',msg:'',bad:false};
var MKBOTS=['Dona Cleo','Zé da Roça','Lia','Tião','Mestre Bento','Nina','Seu Raimundo','Duda','Capitã Rosa','Fabi','Tio Gil','Marina'];
function mkAllKeys(){var r=[];CROPS.forEach(function(c){r.push('c:'+c.id)});Object.keys(ANIMALS).forEach(function(k){if(ANIMALS[k].pn&&ANIMALS[k].sell>0)r.push('a:'+k)});Object.keys(PROD).forEach(function(k){if(PROD[k].sell>0)r.push('p:'+k)});return r}
/* preço de referência = preço-base da loja (sem bônus de prestígio, igual para todos) */
function mkRef(k){var id=k.slice(2),c=k.charAt(0);if(c==='c')return crop(id).sell;if(c==='p')return PROD[id].sell;return ANIMALS[id].sell}
function mkBand(k){var r=mkRef(k);return{ref:r,lo:Math.max(1,Math.ceil(r*MKLO)),hi:Math.max(2,Math.floor(r*MKHI))}}
function mkCatOf(k){var c=k.charAt(0);return c==='c'?'p':(c==='a'?'n':'r')}
function mkMaxOrd(){return Math.min(20,3+Math.floor(level().l/3))}
function mkS(){if(mkRemote())return MKR.m;if(!S.mkm||!S.mkm.v){S.mkm={v:1,seq:1,o:[],box:{c:0,e:0,i:{}},tr:[],lt:Date.now(),fees:0};mkSeed()}return S.mkm}
function mkMk(owner,side,key,qty,price,t){var m=S.mkm;t=t||Date.now();return{id:m.seq++,owner:owner,side:side,key:key,qty:qty,left:qty,filled:0,got:0,price:price,t:t,exp:t+MKEXPH*3600e3,status:'open'}}
function mkMineAll(){return mkS().o.filter(function(o){return o.owner==='me'})}
function mkOpenMine(){return mkMineAll().filter(function(o){return o.status==='open'})}
function mkBook(k,side){var a=mkS().o.filter(function(o){return o.status==='open'&&o.key===k&&o.side===side});a.sort(function(x,y){return (side==='sell'?x.price-y.price:y.price-x.price)||x.t-y.t});return a}
function mkLast(k){var m=mkS();if(m.last)return m.last[k]||0;var t=m.tr;for(var i=0;i<t.length;i++)if(t[i].k===k)return t[i].p;return 0}
function mkBot(){return MKBOTS[Math.floor(Math.random()*MKBOTS.length)]}
function mkQtyFor(ref){var base=ref<50?40:(ref<500?20:(ref<5000?8:3));return 1+Math.floor(Math.random()*base)}
function mkSeedKey(k,now,fresh){
  var m=S.mkm,ref=mkRef(k),lo=Math.max(1,Math.ceil(ref*MKLO)),minAsk=1e15,i,p;
  var nS=Math.random()<(fresh?.55:1)?1+(Math.random()<.4?1:0):0;
  for(i=0;i<nS;i++){p=Math.max(lo,Math.round(ref*(1.05+Math.random()*.65)));minAsk=Math.min(minAsk,p);m.o.push(mkMk(mkBot(),'sell',k,mkQtyFor(ref),p,now-Math.random()*(fresh?6:1)*3600e3))}
  if(Math.random()<(fresh?.5:1)){p=Math.max(lo,Math.round(ref*(.8+Math.random()*.22)));var ex=mkBook(k,'sell')[0];if(ex)minAsk=Math.min(minAsk,ex.price);if(p>=minAsk)p=minAsk-1;if(p>=lo)m.o.push(mkMk(mkBot(),'buy',k,mkQtyFor(ref),p,now-Math.random()*(fresh?6:1)*3600e3))}
  if(fresh&&nS){for(i=0;i<2;i++)m.tr.push({t:now-(i+1)*3e6*Math.random()-3e5,k:k,q:1+Math.floor(Math.random()*5),p:Math.max(lo,Math.round(ref*(.95+Math.random()*.45))),b:mkBot(),s:mkBot()})}
}
function mkSeed(){var now=Date.now();mkAllKeys().forEach(function(k){mkSeedKey(k,now,true)});S.mkm.tr.sort(function(a,b){return b.t-a.t})}
/* pagamento: tomador recebe na hora; quem estava na fila recebe na caixa de entrega */
function mkPay(o,c,it,key,direct,earn){
  if(o.owner!=='me')return;var m=S.mkm;
  if(direct){S.coins+=c;if(it){S.inv=S.inv||{};S.inv[key]=(S.inv[key]||0)+it}if(earn&&c>0)S.st.earned+=c}
  else{m.box.c+=c;if(earn)m.box.e=(m.box.e||0)+c;if(it)m.box.i[key]=(m.box.i[key]||0)+it}
}
function mkFill(b,s,q,p,tk){
  var m=S.mkm,gross=q*p,net=Math.floor(gross*(1-MKFEE));
  b.left-=q;b.filled+=q;s.left-=q;s.filled+=q;s.got+=net;b.got+=q;m.fees=(m.fees||0)+(gross-net);
  if(b.left<=0)b.status='done';if(s.left<=0)s.status='done';
  m.tr.unshift({t:Date.now(),k:b.key,q:q,p:p,b:b.owner,s:s.owner});if(m.tr.length>300)m.tr.length=300;
  mkPay(s,net,0,s.key,tk===s,true);
  mkPay(b,(b.price-p)*q,q,b.key,tk===b,false);
}
function mkMatch(o){
  var m=S.mkm,opp=o.side==='sell'?'buy':'sell';
  var c=m.o.filter(function(x){return x.status==='open'&&x.key===o.key&&x.side===opp&&x.owner!==o.owner&&(o.side==='sell'?x.price>=o.price:x.price<=o.price)});
  c.sort(function(a,b){return (o.side==='sell'?b.price-a.price:a.price-b.price)||a.t-b.t});
  for(var i=0;i<c.length&&o.left>0;i++){var x=c[i],q=Math.min(o.left,x.left),p=x.price;if(o.side==='buy')mkFill(o,x,q,p,o);else mkFill(x,o,q,p,o)}
}
function mkEnd(o,st,direct){
  if(o.status!=='open')return;o.status=st;if(o.owner!=='me'||o.left<=0)return;
  mkPay(o,o.side==='buy'?o.left*o.price:0,o.side==='sell'?o.left:0,o.key,direct,false);
}
function mkCreateL(side,key,qty,price,ioc){
  var m=mkS();qty=Math.floor(qty);price=Math.floor(price);
  if(level().l<MKMINLV)return{err:'O Mercado abre no nível '+MKMINLV+'.'};
  if(!(qty>=1)||!(price>=1))return{err:'Informe quantidade e preço.'};
  var b=mkBand(key);if(price<b.lo||price>b.hi)return{err:'O preço deve ficar entre 🪙 '+NF(b.lo)+' e 🪙 '+NF(b.hi)+'.'};
  if(!ioc&&mkOpenMine().length>=mkMaxOrd())return{err:'Limite de '+mkMaxOrd()+' ordens ativas atingido.'};
  if(side==='sell'){var have=(S.inv&&S.inv[key])||0;if(have<qty)return{err:'Você tem só '+have+' no estoque.'};S.inv[key]=have-qty}
  else{if(S.coins<qty*price)return{err:'Faltam 🪙 '+NF(qty*price-S.coins)+' Koins.'};S.coins-=qty*price}
  var o=mkMk('me',side,key,qty,price);m.o.push(o);
  mkMatch(o);
  if(o.left>0&&ioc)mkEnd(o,'cancel',true);else if(o.left<=0)o.status='done';
  save();hud();mkBadge();
  return{o:o,filled:o.filled,left:o.left,got:o.got};
}
function mkCancelL(id){
  var o=mkS().o.filter(function(x){return x.id===id&&x.owner==='me'&&x.status==='open'})[0];if(!o)return null;
  mkEnd(o,'cancel',true);save();hud();mkBadge();return o;
}
function mkClaimL(){
  var m=mkS(),b=m.box,ks=Object.keys(b.i);if(!b.c&&!ks.length)return null;
  S.coins+=b.c;S.st.earned+=(b.e||0);ks.forEach(function(k){S.inv=S.inv||{};S.inv[k]=(S.inv[k]||0)+b.i[k]});
  var r={c:b.c,i:b.i};m.box={c:0,e:0,i:{}};save();hud();mkBadge();return r;
}
function mkBadge(){
  var e=document.getElementById('mkbadge'),m0=mkRemote()?MKR.m:S.mkm;if(!e||!m0)return;var b=m0.box,n=Object.keys(b.i).length+(b.c>0?1:0);e.hidden=!n;e.textContent=n;
}
/* simulação: expira ordens, jogadores simulados reagem às ordens do jogador e o mercado se renova */
function mkTick(n){
  var m=mkS(),now=Date.now(),i;
  m.o.forEach(function(o){if(o.status==='open'&&now>o.exp){if(o.owner==='me')mkEnd(o,'exp',false);else o.status='exp'}});
  for(i=0;i<(n||1);i++){
    mkOpenMine().forEach(function(o){
      var r=o.price/mkRef(o.key),ch;
      if(o.side==='sell')ch=r<=1.15?.55:(r<=1.5?.35:(r<=2.2?.15:(r<=3.5?.06:.02)));
      else ch=r>=1.25?.5:(r>=1.05?.35:(r>=.9?.2:.08));
      if(Math.random()<ch){
        var q=Math.min(o.left,1+Math.floor(Math.random()*Math.max(1,Math.ceil(o.qty/2)))),bot={owner:mkBot(),side:o.side==='sell'?'buy':'sell',key:o.key,qty:q,left:q,filled:0,got:0,price:o.price,status:'open'};
        if(o.side==='sell')mkFill(bot,o,q,o.price,null);else mkFill(o,bot,q,o.price,null);
      }
    });
    if(Math.random()<.6){var ks=mkAllKeys(),k=ks[Math.floor(Math.random()*ks.length)],cnt=m.o.length;mkSeedKey(k,now,false);for(var j=cnt;j<m.o.length;j++)if(m.o[j].owner!=='me')mkMatch(m.o[j])}
  }
  var stale=now-14*3600e3;
  m.o=m.o.filter(function(o){return o.owner==='me'?(o.status==='open'||true):(o.status==='open'&&o.t>stale)});
  var mine=m.o.filter(function(o){return o.owner==='me'&&o.status!=='open'}).sort(function(a,b){return b.t-a.t});
  if(mine.length>40){var drop={};mine.slice(40).forEach(function(o){drop[o.id]=1});m.o=m.o.filter(function(o){return !drop[o.id]})}
  m.lt=now;
}
function mkCatch(){var m=mkS(),n=Math.min(40,Math.floor((Date.now()-m.lt)/20000));mkTick(Math.max(1,n))}
var MKPOLL=0;
setInterval(function(){try{
  var r=document.getElementById('mkroot'),md=document.getElementById('modal'),open=!!(r&&md&&!md.hidden),typing=document.activeElement&&document.activeElement.tagName==='INPUT';
  if(mkRemote()){
    MKPOLL++;
    if(open||(S.mkuse&&MKPOLL%4===0))mkSync().then(function(){mkBadge();if(open&&!typing&&!MK.busy)mkRender(true)});
    return;
  }
  if(!S.mkm)return;mkTick(1);mkBadge();
  if(open&&MK.tab==='o'&&!typing)mkRender(true);
}catch(e){}},20000);

/* ---------------- interface ---------------- */
