/* ===== janelas padronizadas + setas de rolagem ===== */
function gwFit(){
  var m=document.getElementById('modal'),bx=m&&m.querySelector('.mbox');
  if(!bx||m.hidden||!m.classList.contains('gw')||m.classList.contains('fzw')||m.classList.contains('mkw')||m.classList.contains('m2'))return;
  var dw=900,dh=760,gz=(m.getAttribute('data-gw')||'').split('x');if(gz.length===2){dw=+gz[0]||dw;dh=+gz[1]||dh}var W=Math.max(300,Math.min(dw,innerWidth-16)),sc=Math.min(1,(innerHeight-16)/dh,(innerWidth-16)/W);
  bx.style.setProperty('--gww',W+'px');bx.style.setProperty('--gwh',dh+'px');bx.style.setProperty('--gws',Math.max(.4,sc).toFixed(3));
}
/* grades de cartões (conquistas, insígnias...): páginas fixas (5 colunas × 4 linhas) com setas ao lado */
var GWP={k:'',p:0};
function gwPage(){
  gwFit();var m=document.getElementById('modal');
  if(!m||m.hidden||m.classList.contains('fzw')||m.classList.contains('mkw')||m.classList.contains('m2'))return;
  var g=document.querySelector('#mb .bgg');if(!g||g.getAttribute('data-gp'))return;
  var kids=[].slice.call(g.children),W=Math.min(900,innerWidth-16),cols=W>=700?5:W>=520?4:3,sz=cols*4,n=1;
  var key=[typeof PTAB!=='undefined'?PTAB:'',typeof AF!=='undefined'?AF:'',typeof AC!=='undefined'?AC:'',typeof IF!=='undefined'?IF:'',kids.length].join('|');
  if(GWP.k!==key){GWP.k=key;GWP.p=0}
  g.setAttribute('data-gp','1');g.style.setProperty('grid-template-columns','repeat('+cols+',1fr)','important');
  function mk(t,l){var b=document.createElement('button');b.type='button';b.className='fzar';b.textContent=t;b.setAttribute('aria-label',l);return b}
  var w=document.createElement('div'),pv=mk('‹','Página anterior'),nx=mk('›','Próxima página'),pi=document.createElement('div');w.className='fzpw gpw';pi.className='fzpi';
  var slot=document.querySelector('#modal.pn #mb .aphp');
  if(slot){pv.className='lkpgb';nx.className='lkpgb';pi.className='lkpgi';slot.appendChild(pv);slot.appendChild(pi);slot.appendChild(nx)}
  else{g.parentNode.insertBefore(w,g);w.appendChild(pv);w.appendChild(g);w.appendChild(nx);w.parentNode.insertBefore(pi,w.nextSibling)}
  /* quantas linhas cabem: até 4, conforme a altura livre da janela (remede após carregar as imagens) */
  var mb=document.getElementById('mb'),bx=mb.closest('.mbox');
  function offIn(el,anc){var y=0;while(el&&el!==anc){y+=el.offsetTop;el=el.offsetParent}return y}
  function lay(){
    kids.forEach(function(c){c.style.display=''});
    var pitch=kids.length>cols?kids[cols].offsetTop-kids[0].offsetTop:(kids[0]?kids[0].offsetHeight+8:100),av=mb.clientHeight-(offIn(g,bx)-offIn(mb,bx))-30;
    var rows=Math.max(1,Math.min(6,Math.floor((av+8)/Math.max(40,pitch))));sz=cols*rows;n=Math.max(1,Math.ceil(kids.length/sz));draw();
  }
  function draw(){
    GWP.p=Math.min(Math.max(0,GWP.p),n-1);
    kids.forEach(function(c,i){c.style.display=(i>=GWP.p*sz&&i<GWP.p*sz+sz)?'':'none'});
    pv.disabled=GWP.p<=0;nx.disabled=GWP.p>=n-1;pi.textContent=n>1?(GWP.p+1)+' / '+n:'';pv.classList.toggle('off',n<2);nx.classList.toggle('off',n<2);
  }
  pv.onclick=function(){GWP.p--;draw()};nx.onclick=function(){GWP.p++;draw()};lay();requestAnimationFrame(function(){if(g.isConnected)lay()});setTimeout(function(){if(g.isConnected)lay()},350);
}
var GWO=null;
function gwInit(){
  var mb=document.getElementById('mb');if(!mb||GWO)return;
  GWO=new MutationObserver(function(){gwPage()});GWO.observe(mb,{childList:true});
}
var SAS='#modal #mb,#menu #seeds,#pzlog,.fzlist,.fbl,#mkroot .mkbody,.mkl2>#mkdet,.mkfil,.mknf',SAM=new Map();
function saStep(el,c){var v=c==='sp'||c==='sn',k=v?el.clientHeight:el.clientWidth,d=(c==='sp'||c==='sl'?-1:1)*Math.max(40,k*.9);try{el.scrollBy({top:v?d:0,left:v?0:d,behavior:'smooth'})}catch(e){if(v)el.scrollTop+=d;else el.scrollLeft+=d}}
function saMake(el){
  var o={el:el,b:{}},host=document.querySelector('main')||document.body,mo=!!el.closest('#modal');
  [['sp','‹','Página anterior'],['sn','›','Próxima página'],['sl','◀','Para a esquerda'],['sr','▶','Para a direita']].forEach(function(a){
    var x=document.createElement('button');x.type='button';x.className='sar '+a[0]+(mo?' mo':'');x.textContent=a[1];x.setAttribute('aria-label',a[2]);
    x.onmousedown=function(e){e.preventDefault()};x.onclick=function(e){e.stopPropagation();saStep(el,a[0])};host.appendChild(x);o.b[a[0]]=x});
  var i=document.createElement('div');i.className='sai'+(mo?' mo':'');host.appendChild(i);o.i=i;
  return o;
}
function saCalc(el){
  var vo=false,ho=false;
  if(el.getClientRects().length>0&&!el.closest('[hidden]')){var cs=getComputedStyle(el);vo=/auto|scroll/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+2;ho=/auto|scroll/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+2}
  if(el.id==='mb'&&el.closest('#modal.pn')){vo=false;ho=false}
  if(el.id==='mb'&&el.querySelector('.hb')){vo=false;ho=false}
  if(el.id==='mb'&&el.closest('#modal.nq,#modal.qcp')){vo=false;ho=false}
  if(el.id==='mb'&&(el.querySelector('.gpw')||el.querySelector('.enc2')||el.querySelector('.fpf')||el.querySelector('.pfv')||el.querySelector('.gsd'))){vo=false;ho=false}
  return [vo,ho];
}
function saPlace(o,vo,ho){
  var el=o.el,r=el.getBoundingClientRect(),b=o.b,rs=function(x,on){x.style.display=on?'block':'none'};
  if(vo===undefined){var q=saCalc(el);vo=q[0];ho=q[1]}
  rs(b.sp,vo);rs(b.sn,vo);rs(o.i,vo);rs(b.sl,ho);rs(b.sr,ho);
  if(vo){var cy=(r.top+r.height/2-32)+'px',np=Math.max(1,Math.ceil(el.scrollHeight/el.clientHeight)),pg=Math.min(np-1,Math.floor((el.scrollTop+el.clientHeight/2)/el.clientHeight));
    b.sp.style.left=(r.left+3)+'px';b.sn.style.left=(r.right-33)+'px';b.sp.style.top=b.sn.style.top=cy;
    b.sp.disabled=el.scrollTop<=1;b.sn.disabled=el.scrollTop+el.clientHeight>=el.scrollHeight-1;
    o.i.textContent=(b.sn.disabled?np:pg+1)+' / '+np;o.i.style.left=(r.left+r.width/2)+'px';o.i.style.top=(r.bottom-22)+'px'}
  if(ho){b.sl.style.left=(r.left+2)+'px';b.sr.style.left=(r.right-30)+'px';b.sl.style.top=b.sr.style.top=(r.top+r.height/2-17)+'px';b.sl.disabled=el.scrollLeft<=1;b.sr.disabled=el.scrollLeft+el.clientWidth>=el.scrollWidth-1}
}
function saTick(){
  var els=document.querySelectorAll(SAS),seen=new Set(),i;
  for(i=0;i<els.length;i++){
    var el=els[i],o=SAM.get(el),q=saCalc(el),vo=q[0],ho=q[1];seen.add(el);
    el.classList.toggle('sa-pad',vo);
    if(!o){if(!vo&&!ho)continue;o=saMake(el);SAM.set(el,o)}
    saPlace(o,vo,ho);
  }
  SAM.forEach(function(o,el){if(!seen.has(el)||!el.isConnected){for(var k in o.b)o.b[k].remove();SAM.delete(el)}});
}
setInterval(saTick,200);
document.addEventListener('scroll',function(e){var o=SAM.get(e.target);if(o)saPlace(o)},true);
addEventListener('resize',function(){gwFit();saTick()});
function fmtTime(s){s=Math.floor(s);var h=Math.floor(s/3600),m=Math.floor(s%3600/60),c=s%60;return h?h+'h '+m+'min':(m?m+'min '+c+'s':c+'s')}
var TIERS=[{n:'Bronze',b1:'#f0b27a',b2:'#a8642a',bc:'#7a431a'},{n:'Prata',b1:'#f7f9fb',b2:'#a9b3bd',bc:'#6f7983'},{n:'Ouro',b1:'#ffe27a',b2:'#e0a516',bc:'#9a6a08'},{n:'Diamante',b1:'#e0f8ff',b2:'#4cc3f0',bc:'#1b7fb0'},{n:'Rubi',b1:'#ffb3c1',b2:'#d62839',bc:'#8a1220'}];
var ACHL=null,PTAB='p',AF='all',ACHB=null;
function emo(e){return function(px){return '<span style="font-size:'+Math.round(px*.9)+'px;line-height:1">'+e+'</span>'}}
function achList(){
  if(ACHL)return ACHL;ACHL=[];
  var CATN={fol:['Folhosas','🥬'],rai:['Raízes','🥔'],leg:['Legumes','🫑'],gra:['Grãos','🌾'],erv:['Ervas','🌿'],fru:['Frutas','🍓'],arv:['Árvores','🌳'],flo:['Flores','🌸'],esp:['Especiais','🍄'],mag:['Mágicas','✨']};
  Object.keys(CATN).forEach(function(cc){
    var Lc=CROPS.filter(function(c){return c.cat===cc}),avg=Lc.reduce(function(s,c){return s+c.cost},0)/Lc.length,rare=(cc==='mag'||cc==='esp'||cc==='arv');
    ACHL.push({cat:'pl',k:'cat:'+cc,ic:emo(CATN[cc][1]),names:['Aprendiz','Cultivador','Especialista','Mestre','Lenda'].map(function(x){return x+' de '+CATN[cc][0]}),desc:function(t){return 'Plante '+t+'× em '+CATN[cc][0].toLowerCase()},tg:[100,400,1200,3000,8000],gold:[15,50,120,300,700].map(function(m){return Math.max(100,Math.round(m*avg/50)*50)}),xp:[15,50,120,300,700].map(function(m){return Math.round(m*avg*.3)}),get:function(){return Lc.reduce(function(s,c){return s+((S.pr&&S.pr[c.id])||0)},0)}});
  });
  ACHL.push({cat:'pl',k:'collect',ic:emo('📚'),names:['Curioso','Colecionador','Botânico','Grande Botânico','Enciclopédia Viva'],desc:function(t){return 'Plante '+t+' variedades diferentes'},tg:[10,30,75,150,CROPS.length],gold:[1500,6000,20000,60000,250000],xp:[300,1200,4000,12000,50000],get:function(){return CROPS.filter(function(c){return S.pr&&S.pr[c.id]>0}).length}});
  CROPS.forEach(function(c){var sc=1;ACHL.push({cat:'pl',cc:c.cat,k:'c:'+c.id,ic:function(px){return cicon(c.id,px)},names:['Iniciante de '+c.n,'Cultivador de '+c.n,'Mestre de '+c.n,'Lenda de '+c.n],desc:function(t){return 'Plante '+t+'× '+c.n},tg:[100,300,750,1500].map(function(x){return Math.round(x*sc)}),gold:[20,60,150,350].map(function(m){return Math.max(1,Math.round(m*c.cost*sc))}),xp:[10,30,75,175].map(function(m){return Math.max(1,Math.round(m*c.xp*sc))}),get:function(){return (S.pr&&S.pr[c.id])||0}})});
  ACHL.push({cat:'pl',k:'plant',ic:emo('🌱'),names:['Semeador','Lavrador','Agricultor','Grande Fazendeiro','Lenda do Campo'],desc:function(t){return 'Plante '+t+'× no total'},tg:[500,1000,2500,5000,10000],gold:[500,1500,5000,12000,30000],xp:[100,300,800,2000,5000],get:function(){var n=0;for(var k in (S.pr||{}))n+=S.pr[k];return n}});
  ACHL.push({cat:'pl',k:'harv',ic:emo('🧺'),names:['Colhedor','Ceifeiro','Safreiro','Rei da Colheita','Lenda da Colheita'],desc:function(t){return 'Colha '+t+' plantações'},tg:[250,1000,5000,15000,50000],gold:[400,2000,10000,30000,100000],xp:[100,500,2500,8000,25000],get:function(){return S.st.harv||0}});
  ACHL.push({cat:'pr',k:'craft',ic:emo('🥖'),names:['Aprendiz de Cozinha','Padeiro','Mestre Padeiro','Chef','Lenda da Cozinha'],desc:function(t){return 'Produza '+t+' itens no moinho, na padaria, na queijaria e na composteira'},tg:[5,25,100,300,1000],gold:[800,3000,10000,30000,80000],xp:[150,600,2000,6000,15000],get:function(){return S.st.cr||0}});
  ACHL.push({cat:'co',k:'build',ic:emo('🏗️'),names:['Pedreiro','Construtor','Mestre de Obras','Arquiteto','Magnata'],desc:function(t){return 'Construa '+t+(t>1?' construções/decorações':' construção/decoração')},tg:[1,5,15,30,60],gold:[200,800,2500,6000,15000],xp:[50,200,600,1500,4000],get:function(){return S.st.bt||0}});
  var APL={galinha:'Galinhas',vaca:'Vacas',ovelha:'Ovelhas',porco:'Porcos'};
  Object.keys(ANIMALS).forEach(function(id){var A=ANIMALS[id];if(A.br)return;ACHL.push({cat:'an',k:'a:'+id,ic:emo(A.e),names:['Criador','Tratador','Mestre','Senhor','Lenda'].map(function(x){return x+' de '+(APL[id]||A.n)}),desc:function(t){return 'Compre '+t+' '+(APL[id]||A.n)},tg:[5,20,40,60,100],gold:[4,12,30,50,100].map(function(m){return m*A.cost}),xp:[8,25,60,100,200].map(function(m){return m*A.xp}),get:function(){return (S.st.abk&&S.st.abk[id])||0}})});
  [['galinha','🐔','galinhas'],['vaca','🐄','vacas'],['ovelha','🐑','ovelhas'],['porco','🐖','porcos']].forEach(function(s){
    var ids=Object.keys(ANIMALS).filter(function(k){return ANIMALS[k].sp===s[0]}),N=ids.length;
    ACHL.push({cat:'an',k:'bc:'+s[0],ic:emo(s[1]),names:['Curioso','Aprendiz','Colecionador','Especialista','Mestre'].map(function(x){return x+' de '+s[2]}),desc:function(t){return 'Tenha '+t+' raças de '+s[2]+' diferentes'},tg:[2,3,4,N-1,N],gold:[1500,4000,10000,25000,60000],xp:[100,300,800,2000,5000],get:function(){return ids.filter(function(k){return S.st.abk&&S.st.abk[k]>0}).length}})
  });
  ACHL.push({cat:'an',k:'hive',ic:emo('🐝'),names:['Apicultor Iniciante','Apicultor','Mestre Apicultor','Barão do Mel','Rei das Abelhas'],desc:function(t){return 'Compre '+t+(t>1?' colmeias':' colmeia')},tg:[1,3,6,8,10],gold:[1500,5000,15000,40000,100000],xp:[100,300,900,2500,6000],get:function(){return S.st.hb||0}});
  ACHL.push({cat:'an',k:'honey',ic:emo('🍯'),names:['Colhedor de Mel','Mel na Boca','Doce Colheita','Fábrica de Mel','Lenda do Mel'],desc:function(t){return 'Colete mel '+t+'×'},tg:[10,50,200,600,2000],gold:[1000,4000,15000,50000,150000],xp:[150,600,2000,6000,15000],get:function(){return S.st.hv||0}});
  ACHL.push({cat:'pl',k:'fert',ic:emo('🪱'),names:['Adubador','Mão Verde','Jardineiro Mestre','Doutor das Plantas','Lenda do Adubo'],desc:function(t){return 'Adube plantas '+t+'×'},tg:[25,100,400,1200,3000],gold:[800,3000,12000,40000,100000],xp:[120,500,1800,5500,14000],get:function(){return S.st.fz||0}});
  ACHL.push({cat:'an',k:'animal',ic:emo('🐾'),names:['Criador','Pastor','Pecuarista','Barão do Rebanho','Rei do Rebanho'],desc:function(t){return 'Compre '+t+(t>1?' animais':' animal')},tg:[5,20,60,150,400],gold:[500,2000,7000,20000,60000],xp:[100,400,1400,4000,12000],get:function(){return S.st.ab||0}});
  return ACHL;
}
function achState(a){var n=a.get(),r=0;a.tg.forEach(function(t){if(n>=t)r++});return{n:n,r:r,c:Math.min(r,(S.ach&&S.ach[a.k])||0)}}
function achInit(){
  S.ach=S.ach||{};
  if(S.st.bt===undefined)S.st.bt=S.deco.filter(function(d){return NOBT.indexOf(d.id)<0}).length;
  if(S.st.ab===undefined){var n=S.animals.length;S.deco.forEach(function(d){n+=(d.an||[]).length});S.st.ab=n}
  if(!S.st.abk){S.st.abk={};S.animals.forEach(function(a){S.st.abk[a.id]=(S.st.abk[a.id]||0)+1});S.deco.forEach(function(d){(d.an||[]).forEach(function(a){S.st.abk[a.id]=(S.st.abk[a.id]||0)+1})})}
  S.achN=S.achN||{};achList().forEach(function(a){if(S.achN[a.k]===undefined)S.achN[a.k]=achState(a).r});
}
function achCheck(){
  if(!S.ach||!S.achN)return;
  colSync();var pend=encPend(),nw=null;
  achList().forEach(function(a){var s=achState(a);if(s.r>s.c)pend++;if(s.r>(S.achN[a.k]||0)){S.achN[a.k]=s.r;nw=a.names[s.r-1]}});
  var b=document.getElementById('abadge');b.hidden=!pend;b.textContent=pend;
  if(nw)setTimeout(function(){say('🏆 Nova conquista: '+nw+'! Resgate no troféu.')},1100);
}
function pendCount(){var n=0;achList().forEach(function(a){var s=achState(a);if(s.r>s.c)n++});return n}
function badgeH(tier,ic,sz,locked){
  var T=TIERS[Math.min(TIERS.length-1,Math.max(0,tier))];
  return '<div class="bdg'+(locked?' lk':'')+'" style="--b1:'+T.b1+';--b2:'+T.b2+';--bc:'+T.bc+';width:'+sz+'px;height:'+sz+'px">'+ic(Math.round(sz*.52))+'</div>';
}
function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function achTip(el){
  var k=el.getAttribute('data-k'),a=achList().filter(function(x){return x.k===k})[0];if(!a)return;
  var s=achState(a),max=s.r>=a.tg.length,ni=Math.min(s.r,a.tg.length-1),tgt=a.tg[ni],pct=max?100:Math.min(100,Math.round(s.n/tgt*100));
  var t=document.getElementById('atip');
  t.innerHTML='<b>'+esc(a.names[s.r?s.r-1:0])+'</b>'+(s.r?' · '+TIERS[s.r-1].n:' · Bloqueada')+'<br>'+(max?'✅ Nível máximo · '+s.n:'Próxima: <b>'+esc(a.names[ni])+'</b> ('+TIERS[ni].n+')<br>'+a.desc(tgt)+'<br>'+s.n+' / '+tgt+' ('+pct+'%)<div class="xpb"><i style="width:'+pct+'%"></i></div>🪙 '+a.gold[ni]+' · ⭐ '+a.xp[ni]+' XP');
  t.hidden=false;t.style.left='0px';t.style.top='0px';
  var r=el.getBoundingClientRect(),w=t.offsetWidth,hh=t.offsetHeight,x=Math.min(innerWidth-w/2-6,Math.max(w/2+6,r.left+r.width/2)),y=r.top-8;
  t.classList.toggle('dn',y-hh<6);if(y-hh<6)y=r.bottom+8;
  t.style.left=x+'px';t.style.top=y+'px';
}
function fmtC(n){if(n>=10000)return Math.round(n/1000)+'k';if(n>=1000)return (n/1000).toFixed(1).replace('.0','').replace('.',',')+'k';return ''+n}
function achTipHide(){var t=document.getElementById('atip');if(t)t.hidden=true}
document.addEventListener('mouseover',function(e){var b=e.target.closest&&e.target.closest('.bgc');if(b)achTip(b)});
document.addEventListener('mouseout',function(e){var b=e.target.closest&&e.target.closest('.bgc');if(b&&!(e.relatedTarget&&b.contains(e.relatedTarget)))achTipHide()});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.bgc');if(b)achTip(b);else achTipHide()},true);
function claimAch(k){if(SV.on)return SV.claimAch(k);
  var a=achList().filter(function(x){return x.k===k})[0];if(!a)return 0;
  var s=achState(a);if(s.c>=s.r)return 0;
  var i=s.c,g=a.gold[i],x=a.xp[i],before=level().l;
  S.ach[k]=s.c+1;S.coins+=g;S.xp+=x;S.st.earned+=g;save();hud();sfx('claim');rewardFx({c:g},1);
  say('🏅 '+a.names[i]+' ('+TIERS[i].n+'): +'+g+' Koins, +'+x+' XP.'+(level().l>before?' Subiu para o nível '+level().l+'!':''));
  return 1;
}
var IF='all',AC='all';
function favList(){S.fav=(S.fav||[]).filter(function(k){return achList().some(function(a){return a.k===k})}).slice(0,5);return S.fav}
function favPick(i){
  var fav=favList(),L=achList().map(function(a){return{a:a,s:achState(a)}}).filter(function(o){return o.s.r>0}),h2='<div class="fph2"><div class="fpi">⭐</div><div><b>Escolha uma insígnia</b><small>Ela aparece em destaque no seu perfil.</small></div></div>';
  if(!L.length)h2+='<div class="fpe">Você ainda não conquistou nenhuma insígnia. Plante, colha e construa para ganhar!</div>';
  else{h2+='<div class="fpp"><div class="fpl"><b>'+L.length+' insígnias conquistadas</b><span><i class="av"></i>Disponível</span><span><i class="us"></i>Já em destaque</span></div><div class="fpg">';L.forEach(function(o){var a=o.a,t=o.s.r-1,used=fav.indexOf(a.k)>-1;h2+='<div class="bgc fvp'+(used?' used':'')+'" data-k="'+a.k+'" tabindex="0">'+(used?'<em class="fvu">Em uso</em>':'')+badgeH(t,a.ic,60,false)+esc(a.names[t])+'<br><span style="opacity:.75;font-weight:600">'+TIERS[t].n+'</span></div>'});h2+='</div></div>'}
  var btns=[];if(fav[i])btns.push({t:'Remover deste espaço',f:function(){fav.splice(i,1);S.fav=fav;save();openStats('p')}});btns.push({t:'Voltar',f:function(){openStats('p')}});
  achTipHide();showModal('',h2,btns);var fm=document.getElementById('modal');fm.classList.add('w');fm.classList.add('pn');fm.setAttribute('data-gw','880x'+(L.length>6?548:430));
  document.querySelectorAll('#mb .fvp').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();var k=b.getAttribute('data-k'),nf=fav.slice(),ix=nf.indexOf(k);if(ix>-1)nf[ix]=null;nf[i]=k;S.fav=nf.filter(Boolean).slice(0,5);save();openStats('p')},true)});
}
function SUBLAB(k,l){var t=k==='all'||k==='todos'?'📋 ':k==='gen'?'⭐ ':k==='arv'?'🌳 ':(SUBIC[k]?cicon(SUBIC[k],18)+' ':'');return t+l.replace(/\s*🌳$/,'').replace(/^📋\s*|^⭐\s*/,'')}
function openStats(tab){
  PTAB=tab==='c'?'c':(tab==='i'?'i':(tab==='e'?'e':(tab==='f'?'f':'p')));
  var lv=level(),st=S.st,pend=pendCount(),h='';
  var tbs=(PTAB==='p'||PTAB==='f')?[['p','👤','Perfil',0],['f','🎣','Pesca',0]].concat(typeof skOn==='function'&&skOn()?[['a','🌳','Árvore',skFreeAll()]]:[]):[['c','🏆','Conquistas',pend],['i','🏅','Insígnias',0],['e','📖','Coleção',encPend()]];
  h+='<div class="tabs mt4">'+tbs.map(function(t){return '<button class="tab'+(PTAB===t[0]?' on':'')+'" data-t="'+t[0]+'"><span>'+t[1]+'</span>'+t[2]+(t[3]?'<em>'+t[3]+'</em>':'')+'</button>'}).join('')+'</div>';
  if(PTAB==='p'){
    var img='';try{img=S.g?'<img src="'+snapX(S.g,S.eq,2,0,pHR())+'" alt="" style="'+snapSt()+'">':''}catch(e){}
    var xpp=Math.min(100,lv.cur/lv.max*100);
    h+='<div class="pf2"><div class="p2av"><div class="p2pl">'+img+'</div><em>Nível '+lv.l+'</em></div><div class="p2in"><div class="p2n">'+esc(S.fn||'Fazendeiro')+'</div><div class="p2c"><span>🏡 '+esc(S.fz||'—')+'</span></div><div class="p2x"><div class="p2b"><i style="width:'+xpp+'%"></i><span>'+NF(lv.cur)+' / '+NF(lv.max)+' XP</span></div><small>Faltam '+NF(lv.max-lv.cur)+' XP para o nível '+(lv.l+1)+'</small></div></div></div>';
    function c(i,l,v,pc){return '<div class="stc"><i>'+i+'</i><span>'+l+'</span><b>'+v+'</b>'+(pc!=null?'<div class="sbr"><s style="width:'+pc+'%"></s></div>':'')+'</div>'}
    h+='<div class="stg">'+c('⏱️','Tempo de jogo',fmtTime(st.time))+c('🌱','Plantações colhidas',NF(st.harv))+c('🥚','Produtos coletados',NF(st.prod||0))+c('🪙','Koins ganhos',NF(st.earned))+c('💸','Koins gastos',NF(st.spent))+c('🗺️','Expansões',S.exp+' de '+MAXEXP,Math.min(100,S.exp/MAXEXP*100))+'</div>';
    h+='<div class="fvpn"><div class="fvh"><b>Insígnias em destaque</b><a class="fvall" id="fvall">Ver todas</a></div><div class="fvg">';
    var fav=favList();
    for(var fi=0;fi<5;fi++){
      var a=fav[fi]&&achList().filter(function(x){return x.k===fav[fi]})[0];
      if(a){var s=achState(a),t=Math.max(0,s.r-1);h+='<button class="fvs" data-fi="'+fi+'">'+badgeH(t,a.ic,52,s.r===0)+'<small>'+esc(a.names[t])+'</small></button>'}
      else h+='<button class="fvs emp" data-fi="'+fi+'"><span>＋</span><small>Escolher</small></button>';
    }
    h+='</div></div>';
  }else if(PTAB==='f'){
    h+=fshProfileHtml();
  }else if(PTAB==='e'){
    h+=encHTML();
  }else if(PTAB==='i'){
    var cf=[['all','📋 Todas'],['gen','⭐ Gerais']].concat(SUBS.filter(function(s){return s[0]!=='todos'}).map(function(s){return [s[0],s[1]]})).concat([['arv','Árvores']]);
    if(!cf.some(function(f){return f[0]===IF}))IF='all';
    var cnt={};cf.forEach(function(f){cnt[f[0]]=[0,0]});
    achList().forEach(function(a){var st=achState(a);cf.forEach(function(f){var k=f[0];if(k==='all'||(k==='gen'?!a.cc:a.cc===k)){cnt[k][1]++;if(st.r)cnt[k][0]++}})});
    h+='<div class="ilay"><div class="ifl ifi">'+cf.map(function(f){return '<button class="tab'+(IF===f[0]?' on':'')+'" data-i="'+f[0]+'"><span>'+SUBLAB(f[0],f[1])+'</span><small>'+cnt[f[0]][0]+'/'+cnt[f[0]][1]+'</small></button>'}).join('')+'</div><div class="ipn">';
    var got=0,tot=0;
    var hdPos=h.length;h+='<div class="bgg">';
    achList().forEach(function(a){
      if(IF==='gen'?a.cc:(IF!=='all'&&a.cc!==IF))return;
      var s=achState(a),t=Math.max(0,s.r-1);tot++;if(s.r)got++;
      h+='<div class="bgc'+(s.r?'':' lk')+'" data-k="'+a.k+'" tabindex="0">'+badgeH(t,a.ic,60,s.r===0)+(s.r?esc(a.names[s.r-1]):'???')+'<br><span style="opacity:.75;font-weight:600">'+(s.r?TIERS[s.r-1].n:'Bloqueada')+'</span></div>';
    });
    h=h.slice(0,hdPos)+'<div class="aph"><b>Insígnias</b><small>'+got+' de '+tot+' desbloqueadas</small><div class="aphp"></div></div>'+h.slice(hdPos)+'</div></div></div>';
  }else{
    var pf={all:0,pl:0,co:0,an:0,pr:0},pc={};achList().forEach(function(a){var st=achState(a);if(st.r>st.c){pf.all++;pf[a.cat]=(pf[a.cat]||0)+1;if(a.cat==='pl'){pc.all=(pc.all||0)+1;var kk=a.cc||'gen';pc[kk]=(pc[kk]||0)+1}}});
    function sb(cls,att,key,on,lab,n){return '<button class="tab'+(on?' on':'')+cls+'" '+att+'="'+key+'"><span>'+lab+'</span>'+(n?'<em>'+n+'</em>':'')+'</button>'}
    var side='';
    [['all','📋 Todas'],['pl','🌱 Plantações'],['co','🏗️ Construções'],['an','🐾 Animais'],['pr','🥖 Produção']].forEach(function(f){
      side+=sb('','data-f',f[0],AF===f[0],f[1],pf[f[0]]);
      if(f[0]==='pl'&&AF==='pl')[['all','Todas'],['gen','Gerais']].concat(SUBS.filter(function(x){return x[0]!=='todos'}),[['arv','Árvores']]).forEach(function(c){side+=sb(' sub','data-ac',c[0],AC===c[0],SUBLAB(c[0],c[1]),pc[c[0]])});
    });
    var L=achList().filter(function(a){return AF==='all'||a.cat===AF}).map(function(a){return{a:a,s:achState(a)}}).filter(function(o){return AF!=='pl'||AC==='all'||(AC==='gen'?!o.a.cc:o.a.cc===AC)});
    L.sort(function(x,y){return (y.s.r>y.s.c)-(x.s.r>x.s.c)});
    h+='<div class="ilay"><div class="ifl cq">'+side+'</div><div class="ipn">';
    var aT=0,aC=0,aD=0,aN=0;achList().forEach(function(a){var st=achState(a);aT+=a.tg.length;aC+=Math.min(st.c,a.tg.length);if(st.c>=a.tg.length)aD++;else aN++});
    ACHB=[aC/aT,NF(aC)+' / '+NF(aT)+' níveis resgatados',pend>0];
    h+=ic2({ic:'<span>🏆</span>',name:'Conquistas',tags:[NF(aD)+' completas',pend?'🎁 '+pend+' para resgatar':'Tudo resgatado'],bar:1,extra:pend?'<button class="act ic2sell" id="claimall">🎁 Resgatar tudo ('+pend+')</button>':''});
    h+='<div class="aph aphc"><span></span><div class="aphp"></div></div><div class="bgg agg">';
    L.forEach(function(o){
      var a=o.a,s=o.s,max=s.c>=a.tg.length,rdy=s.r>s.c,ti=Math.min(s.c,a.tg.length-1),tgt=a.tg[ti],pct=max?100:Math.min(100,Math.round(s.n/tgt*100));
      h+='<div class="bgc acm'+(rdy?' ok':'')+(max?' done':'')+'" data-k="'+a.k+'" tabindex="0">'+badgeH(ti,a.ic,46,false)+'<div class="an">'+esc(a.names[ti])+'</div><div class="at">'+TIERS[ti].n+'</div>'+
        (max?'<div class="ap">✅ Completa</div>':'<div class="apb"><i style="width:'+pct+'%"></i><span>'+fmtC(Math.min(s.n,tgt))+'/'+fmtC(tgt)+'</span></div>')+
        (rdy?'<button class="act" data-a="'+a.k+'">Resgatar</button>':'')+'</div>';
    });
    h+='</div></div></div>';
  }
  achTipHide();showModal('',h,[]);if(ACHB){ic2Bar(ACHB[0],ACHB[1],ACHB[2]);ACHB=null}
  var m=document.getElementById('modal');m.classList.add('w');if(PTAB==='c'||PTAB==='i')m.classList.add('ww');m.classList.add('pn');m.setAttribute('data-gw','880x'+(PTAB==='p'?504:PTAB==='f'?540:PTAB==='e'?(EPG?encDetH():880):736))
  document.querySelectorAll('#mb .tab[data-t]').forEach(function(b){b.onclick=function(){var t=b.getAttribute('data-t');if(t==='a'){document.getElementById('modal').hidden=true;skOpen();return}openStats(t)}});
  document.querySelectorAll('#mb .tab[data-f]').forEach(function(b){b.onclick=function(){AF=b.getAttribute('data-f');openStats('c')}});
  document.querySelectorAll('#mb .tab[data-ac]').forEach(function(b){b.onclick=function(){AC=b.getAttribute('data-ac');openStats('c')}});
  document.querySelectorAll('#mb .tab[data-i]').forEach(function(b){b.onclick=function(){IF=b.getAttribute('data-i');openStats('i')}});
  var fva=document.getElementById('fvall');if(fva)fva.onclick=function(){openStats('i')};
  document.querySelectorAll('#mb .fvs').forEach(function(b){b.onclick=function(){favPick(+b.getAttribute('data-fi'))}});
  document.querySelectorAll('#mb button[data-a]').forEach(function(b){b.onclick=function(){if(SV.on){SV.claimAch(b.getAttribute('data-a'));return}claimAch(b.getAttribute('data-a'));openStats('c')}});
  var ca=document.getElementById('claimall');if(ca)ca.onclick=function(){if(SV.on){SV.claimAch(null,1);return}achList().forEach(function(a){while(claimAch(a.k));});openStats('c')};
  if(PTAB==='e')encBind();
  if(PTAB==='f'&&!FSH.d&&SV.on)fshLoad(function(j){if(j&&PTAB==='f'&&!document.getElementById('modal').hidden)openStats('f')});
}
function treeDialog(tx,ty){
  showInfo(ic2({ic:'<span>🌳</span>',name:'Árvore',tags:['Remover'],cols:1,tiles:[{e:'🪙',l:'Custo para remover',v:NF(TREE_COST),s:S.coins<TREE_COST?'<span style="color:#c0392b">faltam '+NF(TREE_COST-S.coins)+'</span>':''}]}),[
    {t:'Remover ('+TREE_COST+' 🪙)',f:function(){
      if(S.coins<TREE_COST){say('Faltam '+(TREE_COST-S.coins)+' Koins.');return}
      if(SV.on){SV.treeRemove(tx,ty);return}
      S.coins-=TREE_COST;S.st.spent+=TREE_COST;S.rem.push(TGO[tx+','+ty]||((tx-S.tox)+','+(ty-S.toy)));buildTrees();save();hud();say('Árvore removida.');
    }}
  ]);
}
var CAPW=44,CAPH=40,EXPSTEP=2,EXPS={side:null,tg:-1,iv:0},EXPM=null;
function expSides(){
  return {e:Math.min(EXPSTEP,CAPW-W),w:Math.min(EXPSTEP,CAPW-W),s:Math.min(EXPSTEP,CAPH-H),n:Math.min(EXPSTEP,CAPH-H)};
}
function expRect(side,add){
  if(side==='e')return{x:W,y:0,w:add,h:H};
  if(side==='w')return{x:-add,y:0,w:add,h:H};
  if(side==='s')return{x:0,y:H,w:W,h:add};
  return{x:0,y:-add,w:W,h:add};
}
function expScreen(side){
  var d={e:[1,0],w:[-1,0],s:[0,1],n:[0,-1]}[side],rx=Math.sin(camAng),rz=-Math.cos(camAng),fx=-Math.cos(camAng),fz=-Math.sin(camAng);
  var sr=d[0]*rx+d[1]*rz,su=d[0]*fx+d[1]*fz;
  return {col:sr>0?1:0,row:su>0?0:1};
}
function expandPreview(side){
  if(!EXPM){EXPM=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0x44dd55,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide}));EXPM.rotation.x=-Math.PI/2;EXPM.renderOrder=-3;scene.add(EXPM)}
  if(!side){EXPM.visible=false;return}
  var add=expSides()[side],r=expRect(side,add);
  EXPM.scale.set(r.w,r.h,1);EXPM.position.set(r.x+r.w/2,.06,r.y+r.h/2);EXPM.visible=true;
  camF.x=Math.min(W,Math.max(0,r.x+r.w/2));camF.z=Math.min(H,Math.max(0,r.y+r.h/2));panHold=true;
}
function closeExp(){var p=document.getElementById('expp');if(p)p.hidden=true;var ar=document.getElementById('expar');if(ar)ar.hidden=true;if(EXPS.iv){clearInterval(EXPS.iv);EXPS.iv=0}EXPS.side=null;if(EXPM)EXPM.visible=false}
var EXAR={};
function expTile(){var u='';try{u=tileIconURL('grama')}catch(e){}return u?'<img class="extl" src="'+u+'" alt="">':''}
function expArBuild(){
  var ar=document.getElementById('expar');ar.innerHTML='';EXAR={};var sd=expSides();
  ['e','w','s','n'].forEach(function(k){
    if(!(sd[k]>0))return;
    var b=document.createElement('button');b.className='exar';b.setAttribute('aria-label','Expandir para este lado');
    b.innerHTML='<span class="exc">'+'<svg viewBox="0 0 24 24"><path d="M3 9h10V4l8 8-8 8v-5H3z" fill="#3b2510"/></svg>'+'</span><span class="exn">+'+sd[k]+' '+expTile()+'</span>';
    b.onclick=function(e){e.stopPropagation();EXPS.side=k;expandPreview(k);expRender()};
    b.onpointerdown=function(e){e.stopPropagation()};
    ar.appendChild(b);EXAR[k]=b;
  });
  ar.hidden=false;
}
function expArStep(){
  var ar=document.getElementById('expar');if(!ar||!mode||mode.type!=='expand'){if(ar&&!ar.hidden)ar.hidden=true;return}
  var vw=innerWidth,vh=innerHeight,c=w2s(W/2,0,H/2);
  var P={e:[W+1.6,H/2],w:[-1.6,H/2],s:[W/2,H+1.6],n:[W/2,-1.6]};
  Object.keys(EXAR).forEach(function(k){
    var b=EXAR[k],p=w2s(P[k][0],.4,P[k][1]),ang=Math.atan2(p.y-c.y,p.x-c.x)*180/Math.PI;
    var x=Math.min(vw-44,Math.max(44,p.x)),y=Math.min(vh-210,Math.max(110,p.y));
    b.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
    b.firstChild.firstChild.style.transform='rotate('+ang.toFixed(1)+'deg)';
    b.classList.toggle('on',EXPS.side===k);b.classList.toggle('dim',!!EXPS.side&&EXPS.side!==k);
  });
}
function expRender(){
  var p=document.getElementById('expp');if(!p)return;
  if(!EXPS.side){p.hidden=true;return}
  var nx=COSTS[S.exp+1],sd=expSides(),L=level().l,k=EXPS.side,a=sd[k],nw=k==='e'||k==='w'?W+a:W,nh=k==='n'||k==='s'?H+a:H;
  var ok=!!nx&&L>=nx.lvl&&S.coins>=nx.gold,why=!nx?'Máximo':(L<nx.lvl?'Exige nível '+nx.lvl:(S.coins<nx.gold?'Faltam '+NF(nx.gold-S.coins)+' Koins':''));
  p.innerHTML='<div class="exq"><div class="exh"><svg viewBox="0 0 24 24"><path d="M3 9h10V4l8 8-8 8v-5H3z" fill="#3b2510"/></svg>Expandir a fazenda para este lado?</div>'
   +'<div class="exch"><span>+'+a+' '+expTile()+' quadrados</span><span>'+W+'×'+H+' → '+nw+'×'+nh+'</span><span>Expansão '+(S.exp+1)+'/'+MAXEXP+'</span>'+(nx?'<span class="pr">🪙 '+NF(nx.gold)+'</span>':'')+'</div>'
   +'<div class="exb"><button id="expno">Cancelar</button><button id="expok" class="'+(ok?'':'no')+'">'+(ok?'✅ Expandir':why)+'</button></div></div>';
  p.hidden=false;
  p.querySelector('#expok').onclick=function(){if(ok)expandSide(k);else say(why+' para expandir.')};
  p.querySelector('#expno').onclick=function(){EXPS.side=null;expandPreview(null);expRender()};
}
function openExpand(){
  var nx=COSTS[S.exp+1],sd=expSides();
  if(!nx||(sd.e<=0&&sd.s<=0)){say('A fazenda já está no tamanho máximo.');return}
  document.getElementById('shop').hidden=true;closeMenu();setSeed(null);
  setMode({type:'expand'});EXPS.side=null;
  var p=document.getElementById('expp');p.hidden=true;
  try{Zt=clampZ(Math.min(Zt,.8))}catch(e){}
  camF.x=W/2;camF.z=H/2;panHold=true;
  expArBuild();
  say('Toque numa seta para escolher o lado da expansão.');
}
function shiftWorld(dx,dy){
  S.plots.forEach(function(p){p.x+=dx;p.y+=dy});
  S.deco.forEach(function(d){d.x+=dx;d.y+=dy});
  S.animals.forEach(function(a){a.x+=dx;a.y+=dy});
  var nt={};Object.keys(S.tiles||{}).forEach(function(k){var q=k.split(',');nt[(+q[0]+dx)+','+(+q[1]+dy)]=S.tiles[k]});S.tiles=nt;
  try{if(typeof VIS!=='undefined')VIS.forEach(function(v){v.x+=dx;v.y+=dy;if(v.tx!==undefined){v.tx+=dx;v.ty+=dy}})}catch(e){}
  S.px+=dx;S.py+=dy;camF.x+=dx;camF.z+=dy;S.tox+=dx;S.toy+=dy;
  target=null;ppath=null;ppathFor=null;pending=null;lastT=null;
}
function expandSide(side){if(SV.on)return SV.expand(side);
  var nx=COSTS[S.exp+1],sd=expSides(),add=sd[side];
  if(!nx||!(add>0))return;
  if(level().l<nx.lvl){say('Você precisa do nível '+nx.lvl+' para expandir.');return}
  if(S.coins<nx.gold){say('Faltam '+(nx.gold-S.coins)+' Koins para expandir.');return}
  S.coins-=nx.gold;S.st.spent+=nx.gold;S.exp++;
  if(side==='e'){S.fw+=add}
  else if(side==='w'){S.fw+=add;shiftWorld(add,0)}
  else if(side==='s'){S.fh+=add}
  else{S.fh+=add;shiftWorld(0,add)}
  W=S.fw;H=S.fh;
  applyWorld();clearPlots();rebuildTiles();rebuildDeco();rebuildAnimals();buildTrees();COLR=null;
  setMode(null);save();hud();say('Fazenda expandida para '+W+'×'+H+'!');
}
function expandFarm(){openExpand()}

/* dica do XP no avatar: mouse por cima ou dedo segurando */
(function(){
  var av=document.getElementById('xpring'),tm=0,held=0;if(!av)return;
  function show(){var lv=level(),t=document.getElementById('atip');if(!t)return;
    t.innerHTML='<b>Nível '+lv.l+'</b><br>Faltam <b>'+NF(lv.max-lv.cur)+' XP</b> para o próximo nível<br>'+NF(lv.cur)+' / '+NF(lv.max)+' XP';
    t.hidden=false;t.style.left='0px';t.style.top='0px';
    var r=av.getBoundingClientRect(),w=t.offsetWidth,hh=t.offsetHeight,x=Math.min(innerWidth-w/2-6,Math.max(w/2+6,r.left+r.width/2)),y=r.top-8;
    t.classList.toggle('dn',y-hh<6);if(y-hh<6)y=r.bottom+8;t.style.left=x+'px';t.style.top=y+'px'}
  av.addEventListener('mouseenter',show);av.addEventListener('mouseleave',function(){achTipHide()});
  av.addEventListener('touchstart',function(){held=0;clearTimeout(tm);tm=setTimeout(function(){held=1;show();buzz&&buzz([8])},350)},{passive:true});
  function end(){clearTimeout(tm);if(held)setTimeout(achTipHide,1800)}
  av.addEventListener('touchend',end);av.addEventListener('touchcancel',end);
  av.addEventListener('click',function(e){if(held){held=0;e.stopPropagation();e.preventDefault()}});
})();
