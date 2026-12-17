/* ===== Pesca: ajustes (janela fixa, abas do Mestre Zeca, páginas, lago de pesca, contador) ===== */
var FZ={tab:'m',pg:{}};
/* janela de tamanho fixo (mesmo desenho em qualquer tela, escalado para caber) */
function fzShow(h,dw,dh,auto){
  showModal('',h,[]);var m=document.getElementById('modal');m.classList.add('q');m.classList.add('fzw');
  var bx=m.querySelector('.mbox');bx.setAttribute('data-dw',dw);bx.setAttribute('data-dh',dh);
  if(auto)bx.setAttribute('data-auto','1');else bx.removeAttribute('data-auto');
  fzFit();
  if(auto){requestAnimationFrame(fzFit);setTimeout(fzFit,250);try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fzFit)}catch(e){}}
  if(!window.__fzfit){window.__fzfit=1;addEventListener('resize',fzFit)}
}
/* altura da janela = o maior entre a pedida e a que o conteúdo realmente precisa (mede com a fonte real);
   só encolhe a janela (escala) até 62%: abaixo disso a lista de cards ganha rolagem própria */
function fzFit(){
  var m=document.getElementById('modal'),bx=m&&m.querySelector('.mbox');if(!bx||!m.classList.contains('fzw'))return;
  var dw=+bx.getAttribute('data-dw')||680,dh=+bx.getAttribute('data-dh')||500,auto=bx.getAttribute('data-auto')==='1',W=Math.max(300,Math.min(dw,innerWidth-16));
  bx.style.setProperty('--fzw',W+'px');
  if(auto){bx.style.setProperty('--fzh','auto');var nh=bx.offsetHeight;if(nh>0)dh=Math.max(dh,nh+2)}
  var sc=Math.min(1.5,(innerHeight-16)/dh,(innerWidth-16)/W);
  if(auto&&sc<.62){sc=.62;dh=(innerHeight-16)/sc}
  bx.style.setProperty('--fzh',dh.toFixed(1)+'px');bx.style.setProperty('--fzs',Math.max(.4,sc).toFixed(3));
}
/* páginas com setas ao lado */
function fzPg(key,total,size){var n=Math.max(1,Math.ceil(total/size)),p=Math.min(Math.max(0,FZ.pg[key]||0),n-1);FZ.pg[key]=p;return{p:p,n:n,a:p*size,b:Math.min(total,p*size+size)}}
function fzFlank(key,pg,inner){
  var off=pg.n<2?' off':'';
  return '<div class="fzpw"><button type="button" class="fzar'+off+'" data-fzk="'+key+'" data-fzp="-1"'+(pg.p<=0?' disabled':'')+' aria-label="Página anterior">‹</button><div class="fzlist">'+inner+'</div><button type="button" class="fzar'+off+'" data-fzk="'+key+'" data-fzp="1"'+(pg.p>=pg.n-1?' disabled':'')+' aria-label="Próxima página">›</button></div><div class="fzpi">'+(pg.n>1?(pg.p+1)+' / '+pg.n:'')+'</div>';
}
function fzBindPg(redraw){
  document.querySelectorAll('#mb button[data-fzp]').forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-fzk');FZ.pg[k]=(FZ.pg[k]||0)+(+b.getAttribute('data-fzp'));redraw()}});
}
function fzFishCard(f,xb,lk){
  var s=FSH.sp[f.s]||{n:'Peixe'};
  return '<div class="fzc'+(lk?' lkc':'')+'"><div class="fzci">'+fishSvg(f.s,lk?38:44)+'</div><b>'+esc(s.n)+'</b>'+(lk?'<small>'+fmtCm(f.l)+' · '+fmtKg(f.w)+'</small>':'<small>'+fmtCm(f.l)+'</small><small>'+fmtKg(f.w)+'</small>')+'<span class="fzcp">🪙 '+NF(f.v)+'</span><div class="fzcb">'+(xb||'')+'</div></div>';
}
function fzFish(){return ((FSH.d||{}).bucket||[]).slice().sort(function(x,y){return y.v-x.v})}

/* ---------- Mestre Zeca: abas Missões / Varas / Peixes ---------- */
function fshShow(h,dh){fzShow(h,880,dh||330,dh?0:1);document.getElementById('modal').classList.add('pn');fzFit()}
function fshTalk(npc){
  var N=LGNPC[npc];if(!N)return;PZ.talk=npc;FZ.tab='m';FZ.pg={};
  if(!SV.on){say('A pesca precisa da sua conta online.');return}
  fshLoad(function(j){if(!j){say('Não foi possível falar com '+N.nm+' agora.');return}fshDialog()});
}
function zkPager(key,pg){return pg.n>1?'<div class="lkpg"><button type="button" data-fzk="'+key+'" data-fzp="-1"'+(pg.p<=0?' disabled':'')+' aria-label="Página anterior">‹</button><span>'+(pg.p+1)+'/'+pg.n+'</span><button type="button" data-fzk="'+key+'" data-fzp="1"'+(pg.p>=pg.n-1?' disabled':'')+' aria-label="Próxima página">›</button></div>':''}
function fzMission(e){
  var F=FSH,m=e.m,btn='',r=m.r||{},pr=0;
  var chips='<span class="mqp">🪙 '+NF(r.c||0)+'</span>'+(r.xp?'<span class="mqp">⭐ '+NF(r.xp)+'</span>':'')+(r.fx?'<span class="mqp">🎣 '+NF(r.fx)+'</span>':'');
  if(e.st==='offer')btn='<button class="act" data-fqa="'+m.id+'">Aceitar</button><button class="act" style="background:#9a6a3c!important;border-color:#5a3a1a!important;box-shadow:0 3px 0 #5a3a1a!important" data-fqd="'+m.id+'">Recusar</button>';
  else if(e.st==='act'){pr=Math.min(m.tg,(F.prog||{})[m.id]||0);btn='<div class="fzpr"><div class="fzpb"><i style="width:'+Math.round(pr/m.tg*100)+'%"></i></div><span class="ohint2">Em andamento · '+(m.m==='w'?fmtKg(pr):pr)+'/'+m.tg+(m.m==='w'?' kg':'')+'</span></div>'}
  else if(e.st==='ready')btn='<button class="act obt" data-fqe="'+m.id+'">Receber recompensa</button>';
  else if(e.st==='wait'){var mn=Math.max(1,Math.ceil((((F.d.q||{}).dec||{})[m.id]-fshNow())/60000));btn='<div class="ohint2">Pensando… volte em '+mn+' min</div>'}
  else if(e.st==='lock')btn='<div class="ohint2">🔒 Nível de pesca '+m.l+'</div>';
  else if(e.st==='done')btn='<div class="ap">✓ Concluída hoje</div>';
  var story=(e.st==='offer'||e.st==='wait'||e.st==='lock')?'<div class="fzs">'+esc(fqStory(e))+'</div>':'';
  return '<div class="mqc fzm'+(e.st==='done'?' dn':'')+(e.st==='act'?' ac':'')+'"><div class="fzm1"><h4>'+esc(fqTitle(e))+'</h4><div class="fzrw">'+chips+'</div></div>'+story+'<div class="fzm2"><span class="fzo">🎯 '+esc(fqObj(m))+'</span><div class="fzb">'+btn+'</div></div></div>';
}
function fshDialog(tab){
  if(typeof tab==='string')FZ.tab=tab;
  var N=LGNPC.zeca,F=FSH,d=F.d||{};
  if(!d.tut){fshTutorial(0);return}
  var es=fshEntries(),b=fzFish(),nb=b.length,rdy=es.filter(function(e){return e.st==='ready'||e.st==='offer'}).length,body='',pg;
  if(FZ.tab==='v'){
    var rods=F.rd||[],lib=rods.filter(function(r){return F.lvl>=r.lv||(d.rods||[]).indexOf(r.id)>-1}).length;pg=fzPg('v',rods.length,4);
    body='<div class="zph"><b>Varas</b><div class="zpr"><span>'+lib+' de '+rods.length+' liberadas</span>'+zkPager('v',pg)+'</div></div><div class="zpl">'+rods.slice(pg.a,pg.b).map(function(r){return fshRodHtml(r,(d.rods||[]).indexOf(r.id)>-1,d.rod===r.id,F.lvl)}).join('')+'</div>';
  }else if(FZ.tab==='p'){
    var tot=b.reduce(function(s,f){return s+f.v},0);pg=fzPg('p',nb,10);
    body='<div class="zph"><b>Balde</b><div class="lkbar"><i style="width:'+Math.min(100,nb/F.cap*100)+'%"></i></div><span class="zpn">'+nb+'/'+F.cap+' peixes</span><div class="zpr">'+zkPager('p',pg)+'</div></div>'
     +(nb?'<div class="zfg">'+b.slice(pg.a,pg.b).map(function(f){return fshFishRow(f,true)}).join('')+'</div><div class="zft"><small>Vende todos os '+nb+' peixes do balde</small><button class="act obt" data-fn="sellall">Vender tudo <span class="zc">🪙 '+NF(tot)+'</span></button></div>':'<div class="frempty">Seu balde está vazio. Lance a linha na água!</div>');
  }else{
    pg=fzPg('m',es.length,3);var dn=es.filter(function(e){return e.st==='done'}).length;
    body='<div class="zph"><b>Missões</b><div class="zpr"><span>'+dn+' de '+es.length+' concluídas hoje</span>'+zkPager('m',pg)+'</div></div>'+(es.length?'<div class="zpl">'+es.slice(pg.a,pg.b).map(fzMission).join('')+'</div>':'<div class="mqc"><p>'+esc(N.hi)+' Mas, por enquanto, não tenho nada para você.</p></div>');
  }
  var T=[['m','Missões',rdy],['v','Varas',0],['p','Peixes',nb]],side='';
  T.forEach(function(t){side+='<button type="button" class="tab'+(FZ.tab===t[0]?' on':'')+'" data-fz="'+t[0]+'"><span><b class="tl">'+t[1]+'</b></span>'+(t[2]?'<em>'+t[2]+'</em>':'')+'</button>'});
  side+='<button type="button" class="tab fzhelp" data-fn="tut"><span><b class="tl">Como pescar</b></span></button>';
  fshShow(fshHead(N)+'<div class="ilay fzl"><div class="ifl cq">'+side+'</div><div class="ipn fzp">'+body+'</div></div>',560);
  fshBind();
}
function fshShop(){fshDialog('v')}
function fshSell(){fshDialog('p')}
function fshBind(){
  var q=function(s,f){document.querySelectorAll('#mb '+s).forEach(f)};
  q('button[data-ft]',function(b){b.onclick=function(){fshTutorial(+b.getAttribute('data-ft'))}});
  q('button[data-fqa]',function(b){b.onclick=function(){fshQDo('fm_fq_accept',b.getAttribute('data-fqa'))}});
  q('button[data-fqd]',function(b){b.onclick=function(){fshQDo('fm_fq_decline',b.getAttribute('data-fqd'))}});
  q('button[data-fqe]',function(b){b.onclick=function(){fshClaim(b.getAttribute('data-fqe'))}});
  q('button[data-fz]',function(b){b.onclick=function(){FZ.tab=b.getAttribute('data-fz');fshDialog()}});
  q('button[data-fn]',function(b){b.onclick=function(){
    var k=b.getAttribute('data-fn');
    if(k==='tut')fshTutorial(0);else if(k==='menu')fshDialog();
    else if(k==='start'){if(FSH.busy)return;FSH.busy=1;SV.call('fm_fish_start',{}).then(function(j){FSH.busy=0;if(!j||!j.ok){SV.err(j);return}fshApply({d:j.d});try{sfx('plant')}catch(e){}pzMsg('🎣 Você ganhou a Vara de Bambu!');FZ.tab='m';fshDialog()})}
    else if(k==='sellall')fshDoSell(null);
  }});
  q('button[data-sell]',function(b){b.onclick=function(){fshDoSell([+b.getAttribute('data-sell')])}});
  q('button[data-buy]',function(b){b.onclick=function(){fshBuy(b.getAttribute('data-buy'))}});
  q('button[data-use]',function(b){b.onclick=function(){fshUse(b.getAttribute('data-use'))}});
  fzBindPg(function(){fshDialog()});
}

/* ---------- balde (botão da lagoa) ---------- */
function fshBucket(){
  var go=function(){fzBucketDraw()};
  if(FSH.d)go();else fshLoad(go);
}
function fzBucketDraw(){
  var b=fzFish(),pg=fzPg('b',b.length,10),h='<div class="pfh fzt">🪣 Balde de peixes · '+b.length+'/'+fshCap()+'</div>';
  if(b.length){
    h+='<div class="fzp">'+fzFlank('b',pg,'<div class="fzg">'+b.slice(pg.a,pg.b).map(function(f){return fzFishCard(f,SV.on?'<button data-sto="'+f.u+'">Guardar</button>':'')}).join('')+'</div>')+'</div>'
      +'<div class="fzn">Venda ao Mestre Zeca (o preço depende do tamanho) ou guarde no galpão para usar nas receitas da Peixaria.</div><div class="fnav"><button class="act" data-stoall="1">📦 Guardar todos no galpão</button></div>';
  }else h+='<div class="frempty">O balde está vazio. Toque na água para pescar!</div>';
  fzShow(h,640,innerWidth<560?640:500,1);fshStoreBind(fzBucketDraw);fzBindPg(fzBucketDraw);
}

/* ---------- lago de pesca (construção) ---------- */
function pondOf(){return S.deco.filter(function(d){return d.id==='lagop'})[0]}
function pondCap(d){return 10*Math.max(1,Math.min(3,(d&&d.lv)||1))}
function pondRoom(d){
  var lv=d.lv||1;if(lv>=3)return false;
  var o=fp({id:d.id,lv:lv+1,r:d.r||0});
  for(var i=0;i<o.w;i++)for(var j=0;j<o.h;j++)if(!isFree(d.x+i,d.y+j,d))return false;
  return true;
}
function pondShow(d){
  var fi=d.fi||[],now=Date.now(),b=fzFish(),cap=pondCap(d),full=fi.length>=cap,rd=pondReadyN(d),lv=d.lv||1;
  function lkPager(key,pg){return pg.n>1?'<div class="lkpg"><button type="button" data-fzk="'+key+'" data-fzp="-1"'+(pg.p<=0?' disabled':'')+' aria-label="Página anterior">‹</button><span>'+(pg.p+1)+'/'+pg.n+'</span><button type="button" data-fzk="'+key+'" data-fzp="1"'+(pg.p>=pg.n-1?' disabled':'')+' aria-label="Próxima página">›</button></div>':''}
  var sp0=fzPg('ps',cap,10),slots='';
  for(var i=sp0.a;i<sp0.b;i++){
    var f=fi[i];
    if(!f){slots+='<div class="pds free"><b>+</b><small>Livre</small></div>';continue}
    var sp=FSH.sp[f.s]||{n:'Peixe'},T=pondT(f.s),left=(f.t+T*1000-now)/1000,pc=Math.max(0,Math.min(100,100-left/T*100));
    slots+='<div class="pds'+(left<=0?' ok':'')+'">'+fishSvg(f.s,52)+'<b>'+esc(sp.n)+'</b><div class="pdr"><div class="pdb"><i style="width:'+(left<=0?100:pc)+'%"></i></div><small class="pdt" data-e="'+(f.t+T*1000)+'">'+(left<=0?'🥚 Pronta!':fmtDur(left))+'</small></div><button data-take="'+i+'">Retirar</button></div>';
  }
  var h='<div class="pdl lk2"><div class="lkh"><div class="lki">'+pvimg('lagop',DECO.lagop.e,40)+'</div><div class="lkt"><div class="lkn"><b>Lago de pesca</b><em>Nível '+lv+'</em></div><small>Cada peixe solta uma ova de tempos em tempos. As ovas vão para o galpão e viram caviar e outros pratos na Peixaria.</small></div></div>'
   +'<div class="lkp"><div class="lkph"><b>Peixes no lago</b><div class="lkbar"><i style="width:'+Math.min(100,fi.length/cap*100)+'%"></i></div><span>'+fi.length+'/'+cap+'</span><div class="lkr"><button class="act obt" data-pc="1"'+(rd?'':' disabled')+'>🥚 Coletar ovas'+(rd?' ('+rd+')':'')+'</button>'+lkPager('ps',sp0)+'</div></div><div class="pdg">'+slots+'</div></div>';
  var pg=fzPg('pb',b.length,10);
  h+='<div class="lkp"><div class="lkph"><b>Seu balde</b><div class="lkbar"><i style="width:'+Math.min(100,b.length/FSH.cap*100)+'%"></i></div><span>'+b.length+'/'+fshCap()+'</span><div class="lkr">'+lkPager('pb',pg)+'</div></div>';
  if(b.length)h+='<div class="lkg">'+b.slice(pg.a,pg.b).map(function(f){var s2=FSH.sp[f.s]||{n:'Peixe'};return '<div class="lkrow"><div class="lkfi">'+fishSvg(f.s,40)+'</div><div class="lkin"><b>'+esc(s2.n)+'</b><small>'+fmtCm(f.l)+' · '+fmtKg(f.w)+'</small></div><span class="fzcp">🪙 '+NF(f.v)+'</span><div class="fzcb"><button data-put="'+f.u+'"'+(full?' disabled':'')+'>Soltar</button><button data-sto="'+f.u+'">Guardar</button></div></div>'}).join('')+'</div>';
  else h+='<div class="frempty">O balde está vazio. Pesque na lagoa 🎣 e traga os peixes para cá!</div>';
  h+='</div>';
  if(b.length)h+='<div class="lkf"><small>Peixes guardados vão para o galpão.</small><button class="act" data-stoall="1">🏠 Guardar todos no galpão</button></div>';
  h+='</div>';
  fzShow(h,880,700,1);document.getElementById('modal').classList.add('pn');fzFit();
  var again=function(){pondShow(d)};
  document.querySelectorAll('#mb button[data-put]').forEach(function(x){x.onclick=function(){
    if(FSH.busy)return;FSH.busy=1;
    SV.call('fm_pond_put',{p_x:d.x,p_y:d.y,p_u:+x.getAttribute('data-put')}).then(function(j){FSH.busy=0;if(!j||!j.ok){SV.err(j);return}pondApply(d,j.fi);fshApply({d:j.d});try{sfx('plant')}catch(e){}again()});
  }});
  document.querySelectorAll('#mb button[data-take]').forEach(function(x){x.onclick=function(){
    if(FSH.busy)return;FSH.busy=1;
    SV.call('fm_pond_take',{p_x:d.x,p_y:d.y,p_i:+x.getAttribute('data-take')}).then(function(j){FSH.busy=0;if(!j||!j.ok){SV.err(j);return}pondApply(d,j.fi);fshApply({d:j.d});again()});
  }});
  var pc=document.querySelector('#mb button[data-pc]');if(pc)pc.onclick=function(){pondCollect(d,again)};
  fshStoreBind(again);fzBindPg(again);
  var my=MID;clearInterval(infoT);
  infoT=setInterval(function(){
    var m2=document.getElementById('modal');if(m2.hidden||my!==MID){clearInterval(infoT);return}
    if(pondReadyN(d)!==rd){pondShow(d);return}
    document.querySelectorAll('#mb .pdt').forEach(function(el){var left=(+el.getAttribute('data-e')-Date.now())/1000;if(left>0)el.textContent=fmtDur(left)});
  },1000);
}
