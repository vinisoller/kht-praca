/* ---------- NPC pescador: marcas, falas e diálogos ---------- */
function fshEntries(){
  var F=FSH,d=F.d||{},q=d.q||{},out=[],done=q.done||{},act=q.act||{},dec=q.dec||{},now=fshNow(),i,m,st;
  function stateOf(m,locked){
    if(act[m.id]){var pr=(F.prog||{})[m.id]||0;return pr>=m.tg?'ready':'act'}
    if((dec[m.id]||0)>now)return 'wait';
    return locked?'lock':'offer';
  }
  for(i=0;i<(F.cat||[]).length;i++){m=F.cat[i];if(done[m.id])continue;out.push({m:m,st:stateOf(m,F.lvl<m.l),daily:false});break}
  (q.dl||[]).forEach(function(m){out.push({m:m,st:(q.dd||{})[m.id]?'done':stateOf(m,false),daily:true})});
  return out;
}
function fshMark(npc){
  var F=FSH;if(!F.d)return null;
  if(!F.d.tut)return 'q';
  var es=fshEntries(),r=null;
  es.forEach(function(e){if(e.st==='ready')r='ok'});
  if(!r)es.forEach(function(e){if(e.st==='offer')r='q'});
  if(!r)es.forEach(function(e){if(e.st==='act')r='act'});
  return r;
}
function fshMarks(){
  if(PZ.area!=='lagoa')return;
  Object.keys(PZ.npc||{}).forEach(function(id){
    var a=PZ.npc[id],r=fshMark(id),mk=a.mk;
    if(!r){if(mk){mk.remove();a.mk=null}return}
    if(!mk){mk=a.mk=document.createElement('div');a.el.appendChild(mk)}
    mk.className='pzm'+(r==='ok'?' ok':r==='act'?' act':'');mk.textContent=r==='ok'?'OK':r==='act'?'!':'?';
  });
}
var FQS={
 f1:['Primeira linha','Ora, um novato na lagoa! Pegue a vara e traga três peixes, qualquer um serve. É assim que se aprende a esperar.'],
 f2:['Lambaris para a isca','Preciso de lambaris para usar de isca. Quatro deles resolvem: são pequenos, mas espertos!'],
 f3:['Tilápia para o jantar','Minha neta adora tilápia frita. Pesque três e eu garanto o tempero.'],
 f4:['Variedade é tudo','A lagoa tem mais do que parece. Pesque três espécies diferentes e me mostre que sabe observar.'],
 f5:['O bigodudo','Bagres ficam no fundo, de mau humor. Fisgue três e aprenda a ter paciência.'],
 f6:['Peixe de respeito','Chega de peixe miúdo! Quero ver um peixe de pelo menos 1 kg na sua vara.'],
 f7:['Carpas da lagoa','Carpas são teimosas e fortes. Pesque três e você já pode se chamar de pescador.'],
 f8:['Fera de dentes','A traíra é brava e luta até o fim. Traga três para mim, e cuidado com a linha!'],
 f9:['Gigante da lagoa','Dizem que tem peixe de 5 kg ou mais por aqui. Prove que o boato é verdadeiro.'],
 f10:['Pacus gordos','Pacu é prato de festa! Pesque quatro e eu preparo uma moqueca para a vila inteira.'],
 f11:['Rei da lagoa','Tucunaré pula e briga como ninguém. Quatro deles, e o título de rei é seu.'],
 f12:['A lenda dourada','Meu avô contava de um dourado de 12 kg que ninguém fisgou. Só um mestre conseguiria… será você?']
};
function fqObj(m){
  if(m.m==='n')return 'Pescar '+m.tg+' peixes';
  if(m.m==='spn')return 'Pescar '+m.tg+' espécies diferentes';
  if(m.m==='w')return 'Pescar um peixe de pelo menos '+m.tg+' kg';
  if(m.m.indexOf('sp:')===0)return 'Pescar '+m.tg+'× '+fshName(m.m.slice(3));
  return 'Cumprir o objetivo';
}
function fqTitle(e){return e.daily?'Pesca do dia':(FQS[e.m.id]||['Missão'])[0]}
function fqStory(e){return e.daily?'Hoje a lagoa está generosa. Consegue me ajudar com esta pescaria?':(FQS[e.m.id]||['',''])[1]}
function fqRw(r){
  var a=['<span class="mqp">🪙 '+NF(r.c||0)+'</span>'];if(r.xp)a.push('<span class="mqp">⭐ '+NF(r.xp)+'</span>');if(r.fx)a.push('<span class="mqp">🎣 '+NF(r.fx)+'</span>');
  return '<div class="mqrw"><small>RECOMPENSA</small>'+a.join('')+'</div>';
}
function fshHead(N){
  var li=fshLvInfo();
  return '<div class="zh"><div class="zi">'+N.e+'</div><div class="zt"><b>'+esc(N.nm)+'</b><div class="zs"><small>'+esc(N.role)+'</small><em>Nível de pesca '+li.l+'</em></div></div></div>';
}
var FTUT=[
 ['Bem-vindo à lagoa!','Eu sou o Mestre Zeca e pesco aqui desde antes de você nascer. A lagoa é de todos, e todo mundo que chega sem vara sai com uma. Vem, deixa eu te ensinar.'],
 ['Lançar a linha','Toque na água para lançar. Depois é só esperar a boia: quando um ❗ aparecer sobre a sua cabeça, toque (ou aperte espaço) rápido para fisgar!'],
 ['Segure e acompanhe','Segure o toque (ou o espaço) para a barra verde subir, solte para ela descer. Mantenha o peixe dentro da barra até encher o medidor. Quando o peixe puxar (⚠), solte! A tensão da linha não pode estourar.'],
 ['Peixe de verdade','Cada peixe tem um tamanho e um peso próprios, e quanto maior, mais vale. Com o nível de pesca você encontra peixes melhores. E aqui está a sua primeira vara!']
];
function fshTutorial(i){
  var N=LGNPC.zeca,t=FTUT[i],last=i===FTUT.length-1,h=fshHead(N);
  h+='<div class="mqc"><h4>'+esc(t[0])+'</h4><p>'+esc(t[1])+'</p><div class="mqb">'+(last?(FSH.d&&FSH.d.tut?'<button class="act" data-fn="menu">Entendi</button>':'<button class="act obt" data-fn="start">🎣 Pegar minha vara</button>'):'<button class="act" data-ft="'+(i+1)+'">Próximo</button>')+'</div></div>';
  fshShow(h);fshBind();
}
function fshQDo(fn,id){
  if(FSH.busy)return;FSH.busy=1;
  SV.call(fn,{p_id:id}).then(function(j){FSH.busy=0;if(!j||!j.ok){pzMsg(FERR[j&&j.err]||'Não deu certo agora.');fshLoad(function(){fshDialog()});return}fshApply(j);try{sfx('plant')}catch(e){}fshDialog()});
}
function fshClaim(id){
  if(FSH.busy)return;FSH.busy=1;
  SV.act('fm_fq_claim',{p_id:id},function(j){
    FSH.busy=0;fshApply({d:j.d,prog:j.prog,lvl:j.lvl});
    try{SV.rewFx(j.rw,j.lvUp)}catch(e){}
    var rw={c:j.rw.c,xp:j.rw.xp};
    showRew('Missão concluída!'+(j.flUp?' · Nível de pesca '+j.lvl+'!':''),rw,function(){fshDialog()});
  },function(){FSH.busy=0});
}
function fshRodHtml(r,own,eq,lv){
  var tier={bambu:0,fibra:1,carbono:2,mestre:3}[r.id]||0,lk=!own&&!eq&&lv<r.lv;
  var chips=['Barra +'+Math.round(r.bar*100)+'%','Resistência +'+Math.round(r.ten*100)+'%','Sorte +'+r.luck].concat(r.size?['Peixes maiores']:[]).map(function(x){return '<span>'+x+'</span>'}).join('');
  var h='<div class="mqc frod'+(eq?' eqp':'')+(lk?' lkd':'')+'"><div class="frh"><span class="fre t'+tier+'">🎣</span><div><h4>'+esc(r.n)+'</h4><div class="frch">'+chips+'</div></div></div><div class="mqb">';
  if(eq)h+='<div class="ap">✓ Em uso</div>';
  else if(own)h+='<button class="act" data-use="'+r.id+'">Usar</button>';
  else if(lv<r.lv)h+='<div class="ohint2">🔒 Nível de pesca '+r.lv+'</div>';
  else h+='<button class="act obt" data-buy="'+r.id+'">Comprar · 🪙 '+NF(r.cost)+'</button>';
  return h+'</div></div>';
}
function fshBuy(id){
  if(FSH.busy)return;FSH.busy=1;
  SV.act('fm_fish_buy',{p_rod:id},function(j){FSH.busy=0;fshApply({d:j.d});try{sfx('plant')}catch(e){}pzMsg('Vara comprada e equipada!');fshShop()},function(j){FSH.busy=0;if(j&&j.err)pzMsg(FERR[j.err]||'Não deu certo agora.')});
}
function fshUse(id){
  if(FSH.busy)return;FSH.busy=1;
  SV.call('fm_fish_equip',{p_rod:id}).then(function(j){FSH.busy=0;if(!j||!j.ok){SV.err(j);return}fshApply({d:j.d});fshShop()});
}
function fshFishRow(f,sell,xb){
  var s=FSH.sp[f.s]||{n:'Peixe'};
  return '<div class="frr ffr"><div class="fa ff">'+fishSvg(f.s,38)+'</div><div class="fi"><b>'+esc(s.n)+'</b><small>'+fmtCm(f.l)+' · '+fmtKg(f.w)+'</small></div><span class="mqp">🪙 '+NF(f.v)+'</span>'+(sell?'<button data-sell="'+f.u+'">Vender</button>':'')+(xb||'')+'</div>';
}
function fshDoSell(ids){
  if(FSH.busy)return;FSH.busy=1;
  SV.act('fm_fish_sell',{p_u:ids},function(j){FSH.busy=0;fshApply({d:j.d});try{sfx('sell')}catch(e){}pzMsg('Vendido! +'+NF(j.got)+' Koins');fshBtn();fshSell()},function(){FSH.busy=0});
}
/* balde (somente ver) */
/* balde: capacidade do servidor + vagas da aba Pesca da árvore */
function fshCap(){return (FSH.cap||50)+(typeof skV==='function'?skV('bk'):0)}
function fshBtn(){var b=document.getElementById('lgbar');if(!b)return;var n=((FSH.d||{}).bucket||[]).length;b.querySelector('em').textContent=n+'/'+fshCap()}