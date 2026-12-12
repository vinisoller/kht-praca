/* ===== tela de carregamento: prepara imagens e menus antes de liberar o jogo ===== */
function bootLoad(){
  var el=document.getElementById('boot');if(!el)return;
  var fill=document.getElementById('bfill'),txt=document.getElementById('btxt'),t0=performance.now(),fin=false,cur=0;
  function set(p,t){cur=Math.max(cur,Math.min(1,p));fill.style.width=Math.round(cur*100)+'%';txt.textContent=(t||'Carregando')+'… '+Math.round(cur*100)+'%'}
  function finish(){
    if(fin)return;fin=true;BOOTING=false;
    try{TAB='plantas';SUB='todos';SHOPQ='';var q=document.getElementById('shopq');if(q)q.value='';var it=document.getElementById('items');if(it)it.innerHTML='';document.getElementById('shop').hidden=true}catch(e){}
    try{icSave(1)}catch(e){}set(1,'Pronto');el.classList.add('out');setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},520);
  }
  if(navigator.webdriver&&!window.__forceBoot){finish();return}
  if(VISIT&&!window.__forceBoot){finish();return}
  BOOTING=true;
  if(window.__ICC&&window.__ICC.d){el.classList.add('out');setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},520)}
  setTimeout(function(){if(!fin){finish()}},30000);
  var W1=.3,W2=.1,W3=.6,SKIPPED=false;
  /* 1) ícones de todas as plantas e árvores */
  var list=CROPS.slice(),i=0,tiles=Object.keys(TILET);
  set(0,'Carregando plantas');
  try{VIC_NAMES.forEach(function(n){VICU(n)});Object.keys(VGRID).forEach(function(k){VGI(k)})}catch(e){}
  (function s1(){
    try{
      var t=performance.now();
      while(i<list.length&&performance.now()-t<14){try{vxIconURL(list[i].id)}catch(e){}i++}
      set(W1*i/list.length,'Carregando plantas');
      if(i<list.length){setTimeout(s1,0);return}
      tiles.forEach(function(k){try{tileIconURL(k)}catch(e){}});
    }catch(e){}
    if(window.__ICC&&window.__ICC.d){SKIPPED=false;finish();return}
    s2();
  })();
  /* 2) monta cada aba da loja escondida (as imagens das roupas entram na fila) */
  function s2(){
    var tabs=[['plantas','todos'],['arvores','todos'],['animais','todos'],['casas','todos'],['constr','todos'],['mobilia','todos'],['terreno','todos']];
    if(S.g){tabs.push(['roupas','todos'],['roupas','conjuntos'],['roupas','cabelo'],['roupas','rosto'])}
    var k=0;set(W1,'Preparando a loja');
    (function s2s(){
      if(k<tabs.length){
        try{TAB=tabs[k][0];SUB=tabs[k][1];shopUI()}catch(e){}
        k++;set(W1+W2*k/tabs.length,'Preparando a loja');setTimeout(s2s,0);return;
      }
      s3(VCQ.length||1);
    })();
  }
  /* 3) espera as imagens das roupas terminarem */
  function s3(total){
    var rest=VCQ.length+VXQ.length;
    set(W1+W2+W3*(1-rest/Math.max(total,rest,1)),'Preparando as roupas');
    if(rest>0){setTimeout(function(){s3(total)},60);return}
    if(!VISIT)ICDONE=true;
    finish();
  }
}
[xpMigrate,gateMigrate,wsMigrate,rebuildDeco,rebuildAnimals,rebuildTiles,ensureQuests,achInit,function(){if(S.g)migrateChar()},applyChar,function(){if(!S.g)setTimeout(chooseChar,250);else if(!S.fn)setTimeout(askNames,250)},ensureOrders,hud].forEach(function(f){try{f()}catch(e){reportErr(e)}});requestAnimationFrame(frame);setInterval(save,5000);
(function(){if(S.tut===undefined){S.tut=((S.st&&(S.st.harv>0||S.st.earned>0))||S.xp>0||(S.plots&&S.plots.length>2))?'done':0}setTimeout(tutShow,900)})();
setTimeout(function(){try{bootLoad()}catch(e){var b=document.getElementById('boot');if(b)b.remove();BOOTING=false}},30);
(function(){

  (function(){
    function sw(id,nm,sz,x){var b=document.getElementById(id),u=VICU(nm);if(!b||!u)return;var s=b.querySelector('svg');if(!s)return;var im=document.createElement('img');im.className='kc';im.alt='';im.src=u;if(sz)im.style.cssText='width:'+sz+'px;height:'+sz+'px';s.parentNode.replaceChild(im,s)}
    sw('fertbtn','adubo');sw('msbtn','mover');sw('spadebtn','pa');sw('hoebtn','enxada');
  })();
  function fertPopClose(){var p=document.getElementById('fertpop'),b=document.getElementById('fertbtn');if(p)p.hidden=true;if(b)b.classList.remove('open')}
function fertPopOpen(){
  var p=document.getElementById('fertpop'),b=document.getElementById('fertbtn');if(!p||!b)return;
  var h='';
  FERT.forEach(function(id){
    var n=fertHave(id),on=mode&&mode.type==='fert'&&mode.id===id;
    h+='<button class="fi'+(n>0?'':' off')+(on?' on':'')+'" data-f="'+id+'" aria-label="'+PROD[id].n+'"><img alt="" src="'+(VICU(id)||'')+'"><b>'+n+'</b><div class="ft"><strong>'+PROD[id].n+'</strong>'+FERTD[id]+(n>0?(on?' <em>· em uso</em>':''):' <em>· você não tem</em>')+'</div></button>';
  });
  p.innerHTML=h;p.hidden=false;b.classList.add('open');
  var r=b.getBoundingClientRect();p.style.right=Math.max(4,innerWidth-r.right)+'px';p.style.bottom=Math.max(4,innerHeight-r.top+12)+'px';
  [].forEach.call(p.querySelectorAll('.fi'),function(el,i){
    var id=el.getAttribute('data-f'),lp=0,tm=0,sh=0;el.style.animationDelay=(i*.04)+'s';
    el.oncontextmenu=function(e){e.preventDefault()};
    el.onpointerdown=function(e){if(e.pointerType==='mouse')return;lp=0;clearTimeout(tm);tm=setTimeout(function(){lp=1;sh=1;el.classList.add('tip')},320)};
    var end=function(){clearTimeout(tm);if(sh){sh=0;setTimeout(function(){el.classList.remove('tip')},1800)}};
    el.onpointerup=end;el.onpointercancel=end;el.onpointerleave=function(e){if(e.pointerType!=='mouse')end()};
    el.onclick=function(){
      if(lp){lp=0;return}
      if(fertHave(id)<1){el.classList.add('tip');setTimeout(function(){el.classList.remove('tip')},1800);say('Você não tem '+PROD[id].n+'. Produza ou compre na Composteira.');return}
      fertPopClose();
      if(mode&&mode.type==='fert'&&mode.id===id){setMode(null);return}
      startFert(id);
    };
  });
}
(function(){
  var fb=document.getElementById('fertbtn');
  fb.onclick=function(e){e.stopPropagation();var p=document.getElementById('fertpop');if(!p.hidden){fertPopClose();return}document.getElementById('shop').hidden=true;fertPopOpen()};
  document.addEventListener('pointerdown',function(e){var p=document.getElementById('fertpop');if(!p||p.hidden)return;if(p.contains(e.target)||fb.contains(e.target))return;fertPopClose()},true);
})();

  (function(){var gb=document.getElementById('galbtn'),p=BPRV.galpao;if(p)gb.innerHTML='<img alt="" src="'+p[2]+'">';else gb.textContent='📦';
    gb.onclick=function(){
      var g=S.deco.filter(function(d){return d.id==='galpao'})[0];
      if(!g){say('Compre o galpão na loja (Construções, nível '+DECO.galpao.lvl+') para usar este botão.');return}
      document.getElementById('shop').hidden=true;if(mode)setMode(null);galpaoDialog(g);
    };hud()})();
  document.getElementById('msbtn').onclick=function(){if(mode&&(mode.type==='msel'||mode.type==='mmove')){setMode(null);return}if(mode)setMode(null);document.getElementById('shop').hidden=true;setSeed(null);setMode({type:'msel'});say('Mover vários: toque nos itens ou arraste o dedo para marcar.')};
  document.getElementById('spadebtn').onclick=function(){if(mode&&mode.type==='spade'){setMode(null);return}if(mode)setMode(null);document.getElementById('shop').hidden=true;setSeed(null);setMode({type:'spade'});say('Pá: toque num canteiro, ou segure e arraste para remover vários (devolve '+Math.floor(PLOT_COST/2)+' Koins cada).')};
  document.getElementById('hoebtn').onclick=function(){if(mode&&mode.type==='plot'){setMode(null);return}if(mode)setMode(null);document.getElementById('shop').hidden=true;setSeed(null);setMode({type:'plot'});say('Toque ou arraste no mapa para criar canteiros ('+PLOT_COST+' Koins cada).')};
  document.getElementById('setbtn').onclick=function(){openSettings('g')};
  document.getElementById('harvbtn').onclick=harvestAll;
  document.getElementById('plantbtn').onclick=plantAll;
  setTimeout(function(){if(!VISIT&&S.g&&S.fn){if(lgState().st!=='done'&&typeof S.tut!=='number')openDaily(function(){offlineSummary()});else offlineSummary()}},900);
})();

/* ===== amigos e visitas ===== */
var VFR=null;
function visitFriendFrame(ts){
  var a=VFR;if(!a||!a.R)return;
  a.t=ts/1000;var yt=Math.atan2(S.px-a.x,S.py-a.y),dd=yt-a.yaw;dd=Math.atan2(Math.sin(dd),Math.cos(dd));a.yaw+=dd*.08;
  var off=vxApply(a.R,vxIdlePose(a.t));
  a.R.root.position.set(a.x,off*VXU,a.y);a.R.root.rotation.y=a.yaw;a.R.root.visible=true;
  var sp=w2s(a.x,2.15,a.y);a.el.style.display='block';a.el.style.left=sp.x+'px';a.el.style.top=sp.y+'px';
}
function visitTap(e){
  pzCardClose();
  var oa=null,od=44;Object.keys(FM.av||{}).forEach(function(id){var a=FM.av[id];if(!a||!a.ow||!a.R)return;var s2=w2s(a.x,Math.max(.9,(a.h||1.9)*.5),a.y),d2=Math.hypot(e.clientX-s2.x,e.clientY-s2.y);if(d2<od){od=d2;oa=a}});
  if(oa){
    var c=document.getElementById('pzcard');
    c.innerHTML='<b>'+esc(oa.n||VISIT.name||'Fazendeiro')+'</b><small>'+(oa.lv?'Nível '+oa.lv:'Fazendeiro')+'</small><button data-pa="perf">👤 Ver perfil</button><button class="no" data-pa="x">Fechar</button>';c.style.display='block';
    var s=w2s(oa.x,(oa.h||1.9)+.3,oa.y),w=c.offsetWidth,hh=c.offsetHeight;
    c.style.left=Math.max(8,Math.min(innerWidth-w-8,s.x-w/2))+'px';c.style.top=Math.max(60,Math.min(innerHeight-hh-8,s.y-hh-10))+'px';
    c.onclick=function(ev){var b=ev.target.closest?ev.target.closest('button'):null;if(!b||!b.dataset.pa)return;pzCardClose();if(b.dataset.pa==='perf')pfView({uid:VISIT.uid})};
    return;
  }
  var r=renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),cam);
  if(!ray.ray.intersectPlane(plane,pt))return;
  var fx=pt.x,fy=pt.z,tx=Math.floor(fx),ty=Math.floor(fy);
  if(tx<0||ty<0||tx>=W||ty>=H)return;
  if(!inZone(tx,ty)&&!plotAt(tx,ty))return;
  pending=null;target={x:fx,y:fy};
}
var FR={list:[],code:'',ok:0,tab:'l',seen:{},conf:0,meT:0};
function frOn(){return !!(window.KHT&&KHT.on&&KHT.rpc&&!VISIT)}
function frShown(){var m=document.getElementById('modal');return !!m&&!m.hidden&&/Amigos$/.test(document.getElementById('mt').textContent.trim())}
function frBadge(){var n=FR.list.filter(function(f){return f.st==='in'}).length,b=document.getElementById('frbadge');if(b){b.hidden=!n;b.textContent=n}}
function frLook(){try{return S.g?{g:S.g==='m'?'m':'f',hr:pHR(),eq:S.eq||{}}:null}catch(e){return null}}
var FRMT=0;function frMeSoon(){if(!frOn())return;clearTimeout(FRMT);FRMT=setTimeout(function(){if(frOn())frMe()},3000)}
function frFace(f){
  try{
    var L=f.look;
    if(L&&typeof L==='object'&&vx3()){
      var g=L.g==='m'?'m':'f',hr=pzHRs(L.hr,g),eq=pzEqs(L.eq);
      return '<div class="fa">'+vxQImg('fr|'+g+'|'+JSON.stringify(hr)+'|'+JSON.stringify(eq),function(){return vxShot(g,eq,hr,'head',45)},'')+'</div>';
    }
  }catch(e){VXB=null}
  return '<div class="fa">🧑‍🌾</div>';
}
function frMe(){
  return KHT.rpc('kht_me',{p_name:S.fn||'Fazendeiro',p_lvl:level().l,p_look:frLook()}).then(function(r){
    if(r.ok&&r.j&&r.j.code){FR.code=r.j.code;KHT.code=r.j.code;if(PZ.on&&typeof mpPres==='function')mpPres({fr:FR.code})}
    return r;
  });
}
function frLoad(){
  return KHT.rpc('kht_friends').then(function(r){
    if(r.ok&&Array.isArray(r.j)){
      var first=!FR.ok;FR.ok=1;
      r.j.forEach(function(f){if(f.st==='in'&&!FR.seen[f.id]){FR.seen[f.id]=1;if(!first){say('Você recebeu um pedido de amizade de '+f.name+'.');if(PZ.on)pzLog('sys',null,f.name+' quer ser seu amigo. Abra 👥 na fazenda para responder.')}}});
      FR.list=r.j;frBadge();try{fmSync()}catch(e){}
      if(frShown()&&FR.tab!=='a')frRender();
    }
    return r;
  });
}
function frAgo(iso){if(!iso)return '';var m=Math.max(0,(Date.now()-new Date(iso).getTime())/60000);return m<6?'ativo agora':m<60?'ativo há '+Math.round(m)+' min':m<1440?'ativo há '+Math.round(m/60)+' h':'ativo há '+Math.round(m/1440)+' d'}
function frMsg(t,bad){var e=document.getElementById('frmsg');if(e){e.textContent=t;e.className=bad?'bad':''}}
function pfView(o){
  var back=o.back;
  showModal('👤 Perfil','<div class="frempty">Carregando perfil…</div>',[]);
  KHT.rpc('kht_profile',{p_code:o.code||null,p_uid:o.uid||null}).then(function(r){
    var j=r&&r.j;
    if(!r.ok||!j||!j.ok){showModal('👤 Perfil','<div class="frempty">'+(r.ok?'Perfil não encontrado.':'Não foi possível carregar o perfil agora.')+'</div>',[]);return}
    var L=j.look&&typeof j.look==='object'?j.look:null,img='',st=j.st||{},h='';
    try{if(L){var g=L.g==='m'?'m':'f';img='<img src="'+snapX(g,pzEqs(L.eq),2,0,pzHRs(L.hr,g))+'" alt="" style="'+snapSt()+'">'}}catch(e){}
    var lv=1,x=+j.xp||0;while(x>=need(lv)){x-=need(lv);lv++}
    var xpp=Math.min(100,x/need(lv)*100);
    /* conquistas do outro jogador: troca temporariamente os dados lidos por achList */
    var bk={pr:S.pr,st:S.st,ach:S.ach},E=[];
    try{S.pr=j.pr||{};S.st=st;S.ach=j.ach||{};
      achList().forEach(function(a){var q=achState(a);if(q.r>0)E.push({a:a,r:q.r,n:q.n})});
    }catch(e){}finally{S.pr=bk.pr;S.st=bk.st;S.ach=bk.ach}
    function c(i,l,v,pc){return '<div class="stc"><i>'+i+'</i><span>'+l+'</span><b>'+v+'</b>'+(pc!=null?'<div class="sbr"><s style="width:'+pc+'%"></s></div>':'')+'</div>'}
    h+='<div class="pf2 pfv"><div class="p2av"><div class="p2pl">'+img+'</div><em>Nível '+lv+'</em></div><div class="p2in"><div class="p2n">'+esc(j.name||'Fazendeiro')+'</div><div class="p2c"><span>🏡 '+esc(j.fz||'—')+'</span></div><div class="p2x"><div class="p2b"><i style="width:'+xpp+'%"></i><span>'+NF(x)+' / '+NF(need(lv))+' XP</span></div></div></div></div>';
    h+='<div class="stg">'+c('⏱️','Tempo de jogo',fmtTime(st.time||0))+c('🌱','Plantações colhidas',NF(st.harv||0))+c('🥚','Produtos coletados',NF(st.prod||0))+c('🪙','Koins ganhos',NF(st.earned||0))+c('💸','Koins gastos',NF(st.spent||0))+c('🗺️','Expansões',(+j.exp||0)+' de '+MAXEXP,Math.min(100,(+j.exp||0)/MAXEXP*100))+'</div>';
    var fav=(Array.isArray(j.fav)?j.fav:[]).slice(0,5),fh='';
    fav.forEach(function(k){var e=E.filter(function(z){return z.a.k===k})[0];if(e){var t=e.r-1;fh+='<div class="fvs" style="cursor:default">'+badgeH(t,e.a.ic,52,false)+'<small>'+esc(e.a.names[t])+'</small></div>'}});
    h+='<div class="pfh pfc">⭐ Insígnias em destaque</div>'+(fh?'<div class="fvg">'+fh+'</div>':'<div class="frempty">Nenhuma insígnia em destaque.</div>');
    if(j.fish){var fi=j.fish,bs=fi.best;
      h+='<div class="pfh pfc">🎣 Pesca · nível '+fi.lvl+'</div>';
      if(bs)h+='<div class="ftro"><div class="ftf">'+fishSvg2(bs,110)+'</div><div><b>'+esc(bs.n)+'</b><span>'+fmtCm(bs.l)+' · '+fmtKg(bs.w)+'</span><small>🏆 Maior peixe · '+NF(fi.n)+' pescados</small></div></div>';
      else h+='<div class="frempty">'+NF(fi.n)+' peixes pescados.</div>';
    }
    var btns=[];if(back)btns.push({t:'Voltar',f:function(){frOpen('l')}});
    showModal('',h,btns);document.getElementById('modal').classList.add('w');
  });
}
function frOpen(tab){if(!frOn())return;FR.tab=tab||FR.tab||'l';frRender();frLoad();frMe()}
function frRender(){
  var inN=FR.list.filter(function(f){return f.st==='in'}).length,h='';
  FR.pg=FR.pg||0;var frH=300,TB=[['l','Amigos'],['p','Pedidos'+(inN?' ('+inN+')':'')],['a','Adicionar']];
  h+='<div class="frh"><div class="fri">👥</div><b>Amigos</b><div class="tabs stabs">'+TB.map(function(t){return '<button class="tab'+(FR.tab===t[0]?' on':'')+'" data-ft="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div></div>';
  if(FR.tab==='a'){
    frH=325;
    h+='<div class="frg"><div class="frp2"><div class="frt">Seu código de amigo</div><div class="frc2"><b>'+esc(FR.code||'…')+'</b><button class="srst" id="frcopy">Copiar</button></div><small>Passe este código para quem você quer como amigo.</small></div>'
     +'<div class="frp2"><div class="frt">Adicionar por código</div><div class="frad"><input class="nm" id="frin" maxlength="10" placeholder="KHT-XXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="srst" id="frsend">Enviar pedido</button></div><small>O pedido aparece para a pessoa na aba Pedidos.</small><div id="frmsg"></div></div></div>'
     ;
  }else if(FR.tab==='p'){
    var ins=FR.list.filter(function(f){return f.st==='in'});
    frH=ins.length?140+Math.min(5,ins.length)*58:300;
    h+='<div class="frpn"><div class="frph"><b>Pedidos de amizade</b><span>'+ins.length+' pendente'+(ins.length===1?'':'s')+'</span></div>'
     +(ins.length?ins.map(function(f){return '<div class="frr">'+frFace(f)+'<div class="fi"><b>'+esc(f.name)+'</b><small>Nível '+f.lvl+' · quer ser seu amigo</small></div><button data-ok="'+f.id+'">Aceitar</button><button class="no" data-no="'+f.id+'" title="Recusar">✕</button></div>'}).join(''):'<div class="frem"><div class="fremi">✉️</div><b>Nenhum pedido por enquanto</b><small>Quando alguém te adicionar, o pedido aparece aqui.</small><button class="srst" data-ft="a">Adicionar um amigo</button></div>')+'</div>';
  }else{
    var fs=FR.list.filter(function(f){return f.st==='friend'}),os=FR.list.filter(function(f){return f.st==='out'});
    var FPG=5,fnp=Math.max(1,Math.ceil(fs.length/FPG));FR.pg=Math.min(Math.max(0,FR.pg),fnp-1);var fpg=fs.slice(FR.pg*FPG,FR.pg*FPG+FPG);
    frH=Math.max(230,146+Math.max(1,fpg.length)*58+(fnp>1?40:0)+(os.length?30+os.length*58:0));
    h+='<div class="frpn"><div class="frph"><b>Seus amigos</b><span>'+fs.length+' amigo'+(fs.length===1?'':'s')+'</span></div>'
     +(fs.length?fpg.map(function(f){return '<div class="frr"><div class="frp" data-prof="'+esc(f.uid)+'" title="Ver perfil" style="cursor:pointer;flex:none">'+frFace(f)+'<i class="frdot'+(frAgo(f.seen)==='ativo agora'?' on':'')+'"></i></div><div class="fi"><b>'+esc(f.name)+'</b><small>Nível '+f.lvl+(f.seen?' · '+frAgo(f.seen):'')+'</small></div><button data-visit="'+esc(f.uid)+'">Visitar</button><button class="no" data-rm="'+f.id+'" title="Remover amigo">✕</button></div>'}).join(''):'<div class="frem"><div class="fremi">👥</div><b>Nenhum amigo por enquanto</b><small>Adicione amigos pelo código ou na Praça.</small><button class="srst" data-ft="a">Adicionar um amigo</button></div>');
    if(fnp>1)h+='<div class="frpg"><button class="pgb" data-pg="-1"'+(FR.pg<=0?' disabled':'')+'>Anterior</button><span>'+(FR.pg+1)+' / '+fnp+'</span><button class="pgb" data-pg="1"'+(FR.pg>=fnp-1?' disabled':'')+'>Próxima</button></div>';
    if(os.length)h+='<div class="frph" style="margin-top:8px"><b>Pedidos enviados</b></div>'+os.map(function(f){return '<div class="frr"><div class="fa">⏳</div><div class="fi"><b>'+esc(f.name)+'</b><small>Aguardando resposta</small></div><button class="no" data-rm="'+f.id+'" title="Cancelar pedido">✕</button></div>'}).join('');
    h+='</div>';
  }
  var sc=document.getElementById('mb').scrollTop,again=frShown();
  showModal('👥 Amigos',h,[]);var fmo=document.getElementById('modal');fmo.classList.add('pn');fmo.classList.add('fr');fmo.setAttribute('data-gw','460x'+frH);
  var mb=document.getElementById('mb');if(again)mb.scrollTop=sc;
  mb.onclick=function(e){
    if(!frShown())return;
    var pf=e.target.closest?e.target.closest('.frp[data-prof]'):null;if(pf){pfView({uid:pf.dataset.prof,back:1});return}
    var b=e.target.closest?e.target.closest('button'):null;if(!b)return;
    var d=b.dataset;
    if(d.pg){FR.pg+=(+d.pg);FR.conf=0;frRender();return}
    if(d.ft){FR.tab=d.ft;FR.pg=0;FR.conf=0;frRender();return}
    if(d.visit){frVisit(d.visit);return}
    if(d.prof){pfView({uid:d.prof,back:1});return}
    if(d.ok||d.no){b.disabled=true;KHT.rpc('kht_respond',{p_id:+(d.ok||d.no),p_accept:!!d.ok}).then(function(){frLoad()});return}
    if(d.rm){
      if(FR.conf!==d.rm){FR.conf=d.rm;b.textContent='Remover?';b.className='dn';setTimeout(function(){if(FR.conf===d.rm&&frShown()){FR.conf=0;frRender()}},3500);return}
      FR.conf=0;b.disabled=true;KHT.rpc('kht_remove',{p_id:+d.rm}).then(function(){frLoad()});return;
    }
    if(b.id==='frcopy'){
      var done=function(){frMsg('Código copiado!')};
      try{navigator.clipboard.writeText(FR.code).then(done,function(){frMsg('Código: '+FR.code)})}catch(x){frMsg('Código: '+FR.code)}
      return;
    }
    if(b.id==='frsend'){
      var raw=String(document.getElementById('frin').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
      if(/^KHT[A-Z2-9]{5}$/.test(raw))raw='KHT-'+raw.slice(3);else if(/^[A-Z2-9]{5}$/.test(raw))raw='KHT-'+raw;
      if(!/^KHT-[A-Z2-9]{5}$/.test(raw)){frMsg('Digite o código completo, como KHT-4F7QH.',1);return}
      b.disabled=true;frMsg('Enviando…');
      frAdd(raw).then(function(t){b.disabled=false;if(frShown()){frMsg(t.t,t.bad);if(!t.bad)document.getElementById('frin').value=''}});
    }
  };
}
function frAdd(code){
  return KHT.rpc('kht_add_friend',{p_code:code}).then(function(r){
    if(!r.ok)return{t:r.err==='auth'?'Sua sessão expirou. Recarregue o jogo e entre de novo.':'Sem conexão com o servidor.',bad:1};
    var j=r.j||{};frLoad();
    if(!j.ok)return{t:({nocode:'Código não encontrado. Confira e tente de novo.',self:'Este é o seu próprio código 😄',limit:'Você tem pedidos demais esperando resposta.',full:'Sua lista de amigos está cheia.'})[j.err]||'Não foi possível enviar o pedido.',bad:1};
    return{t:({sent:'Pedido enviado para '+j.name+'!',accepted:'Pronto! Você e '+j.name+' agora são amigos.',already:'Você e '+j.name+' já são amigos.',pending:'Você já enviou um pedido para '+j.name+'.'})[j.st]||'Feito!'};
  });
}
function frVisit(uid){
  if(!frOn())return;
  document.getElementById('modal').hidden=true;pzCardClose();
  try{save()}catch(e){}
  say('Você está indo visitar a fazenda do amigo…');
  KHT.visit(uid);
}
function pzCardClose(){var c=document.getElementById('pzcard');if(c)c.style.display='none'}
function pzCard(a){
  var c=document.getElementById('pzcard'),f=null;
  if(a.fr&&frOn())FR.list.forEach(function(x){if(x.code===a.fr)f=x});
  var h='<b>'+esc(a.n||'Visitante')+'</b><small>'+(a.lv?'Nível '+a.lv:'Jogador')+'</small>';
  if(frOn()&&a.fr){
    if(!f)h+='<button data-pa="add">➕ Adicionar amigo</button>';
    else if(f.st==='friend')h+='<button data-pa="visit">🏡 Visitar fazenda</button>';
    else if(f.st==='out')h+='<button disabled>⏳ Pedido enviado</button>';
    else h+='<button data-pa="ok">✔ Aceitar pedido</button>';
  }else if(frOn())h+='<small>Este jogador está jogando sem conta.</small>';
  if(frOn()&&a.fr)h+='<button data-pa="perf">👤 Ver perfil</button>';
  h+='<button class="no" data-pa="x">Fechar</button>';
  c.innerHTML=h;c.style.display='block';
  var s=w2s(a.x,(a.h||1.9)+.3,a.y),w=c.offsetWidth,hh=c.offsetHeight;
  c.style.left=Math.max(8,Math.min(innerWidth-w-8,s.x-w/2))+'px';c.style.top=Math.max(60,Math.min(innerHeight-hh-8,s.y-hh-10))+'px';
  c.onclick=function(e){
    var b=e.target.closest?e.target.closest('button'):null;if(!b||!b.dataset.pa)return;var k=b.dataset.pa;
    if(k==='x'){pzCardClose();return}
    if(k==='perf'){pzCardClose();pfView({code:a.fr});return}
    if(k==='visit'){frVisit(f.uid);return}
    if(k==='ok'){b.disabled=true;KHT.rpc('kht_respond',{p_id:f.id,p_accept:true}).then(function(){pzLog('sys',null,'Você e '+f.name+' agora são amigos.');frLoad();pzCardClose()});return}
    if(k==='add'){b.disabled=true;frAdd(a.fr).then(function(t){pzLog('sys',null,t.t);pzCardClose()})}
  };
}
document.addEventListener('pointerdown',function(e){var c=document.getElementById('pzcard');if(c&&c.style.display==='block'&&!c.contains(e.target)&&e.target!==renderer.domElement)pzCardClose()},true);
if(VISIT){
  document.body.classList.add('visiting');
  var vsb=document.getElementById('vsbar');vsb.textContent='🏡 '+(S.fz||'Fazenda');
  var vsm=document.createElement('small');vsm.textContent='de '+(VISIT.name||S.fn||'um amigo')+' · Nível '+(VISIT.lvl||1)+' · passear e conversar';vsb.appendChild(vsm);var vss=document.createElement('small');vss.id='vsst';vss.textContent='Conectando…';vsb.appendChild(vss);
  document.getElementById('vsout').onclick=function(){KHT.endVisit()};
  (function(){return;var pb=document.createElement('button');pb.id='vspf';pb.textContent='👤 Perfil';pb.style.cssText='margin-left:8px;border:0;border-radius:10px;background:#5cb82e;color:#fff;font:800 13px "Baloo 2",sans-serif;padding:4px 9px;cursor:pointer;box-shadow:0 3px 0 #3d8a1c';pb.onclick=function(e){e.stopPropagation();pfView({uid:VISIT.uid})};vsb.appendChild(pb)})();
  setTimeout(function(){try{fmSync()}catch(e){reportErr(e)}},600);
}else if(frOn()){
  var frb=document.getElementById('frbtn');frb.hidden=false;frb.onclick=function(){frOpen('l')};
  frMe().then(function(){return frLoad()});
  setInterval(function(){if(!document.hidden&&!PZ.on)frLoad()},45000);
  setInterval(function(){if(!document.hidden)frMe()},600000);
}
