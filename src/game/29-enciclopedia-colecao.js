/* ===== enciclopédia (coleção) ===== */
var COLT=0,EPG='';
function colHas(k){return !!(S.col&&S.col[k])}
function colAdd(k){S.col=S.col||{};if(!S.col[k]){S.col[k]=1;return true}return false}
function colSync(){
  var t=Date.now();if(t-COLT<1500)return;COLT=t;S.col=S.col||{};var c=S.col;
  CROPS.forEach(function(x){if(S.pr&&S.pr[x.id]>0)c['c:'+x.id]=1});
  (S.animals||[]).forEach(function(a){c['n:'+a.id]=1});
  (S.deco||[]).forEach(function(d){c['d:'+d.id]=1;(d.an||[]).forEach(function(a){c['n:'+a.id]=1})});
  (S.stor||[]).forEach(function(d){c['d:'+d.id]=1});
  (S.own||[]).forEach(function(i){c['w:'+i]=1});
  var inv=S.inv||{};Object.keys(inv).forEach(function(k){if(inv[k]>0&&/^[cap]:/.test(k))c[k]=1});
}
function encPages(){
  var g=S.g||'f',P=[],em=function(e){return function(){return '<span style="font-size:28px">'+e+'</span>'}};
  var CN=[['fol','Folhosas','🥬'],['rai','Raízes','🥔'],['leg','Legumes','🥒'],['gra','Grãos','🌾'],['erv','Ervas','🌿'],['fru','Frutas','🍓'],['arv','Árvores','🌳'],['flo','Flores','🌸'],['esp','Especiais','🍄'],['mag','Mágicas','✨']];
  CN.forEach(function(c){
    var L=CROPS.filter(function(x){return x.cat===c[0]});if(!L.length)return;
    P.push({id:'c_'+c[0],t:c[1],e:c[2],note:'Plante ou colha para registrar.',list:L.map(function(x){return{k:'c:'+x.id,n:x.n,h:function(){return cicon(x.id,34)}}})});
  });
  var an=[];Object.keys(ANIMALS).forEach(function(id){var A=ANIMALS[id];an.push({k:'n:'+id,n:A.n,h:function(){return pvimg(id,'<span style="font-size:28px">'+A.e+'</span>',36)}})});
  Object.keys(ANIMALS).forEach(function(id){var A=ANIMALS[id];an.push({k:'a:'+id,n:A.pn,h:em(A.prod)})});
  P.push({id:'animais',t:'Animais e produtos',e:'🐔',note:'Tenha o animal e colete o que ele produz.',list:an});
  var BN=[['moinho','Moinho','⚙️'],['padaria','Padaria','🥖'],['queijaria','Queijaria','🧀'],['composteira','Composteira','♻️'],['peixaria','Peixaria','🐟'],['lago','Ovas do lago','🥚'],['pesca','Peixes guardados','🐠'],['apiario','Apiário','🐝']];
  BN.forEach(function(b){
    var L=Object.keys(PROD).filter(function(k){return PROD[k].b===b[0]});if(!L.length)return;
    P.push({id:'p_'+b[0],t:b[1],e:b[2],note:'Produza ou colete para registrar.',list:L.map(function(k){return{k:'p:'+k,n:PROD[k].n,h:em(PROD[k].e)}})});
  });
  var dl=function(ids){return ids.filter(function(k){return DECO[k]}).map(function(k){return{k:'d:'+k,n:DECO[k].n,h:function(){return pvimg(k,'<span style="font-size:28px">'+DECO[k].e+'</span>',36)}}})};
  P.push({id:'construcoes',t:'Construções',e:'🏭',note:'Construa para registrar.',list:dl(['galpao','lagop','moinho','padaria','queijaria','composteira','peixaria','colmeia','galinheiro','chiqueiro','celeiro'])});
  P.push({id:'casas',t:'Casas',e:'🏡',note:'Coloque na fazenda para registrar.',list:dl(['casa','casacampo','casagrande'])});
  P.push({id:'decor',t:'Decorações',e:'🌼',note:'Coloque na fazenda para registrar.',list:dl(CAT.mobilia)});
  P.push({id:'roupas',t:'Guarda-roupa',e:'👕',note:'Compre ou ganhe a peça para registrar.',list:ITEMS.filter(function(i){return i.g==='u'||i.g===g}).map(function(i){return{k:'w:'+i.id,n:i.n,h:function(){return vxItemIcon(i,g,'height:100%;width:auto;max-width:100%')}}})});
  (function(){var RP=P[P.length-1],all=RP.list;RP.list=all.filter(function(x){return !itemById(x.k.slice(2)).nw});
    [['r_top','Camisas e casacos','👚',['camisa','casaco']],['r_bot','Calças e saias','👖',['calca']],['r_vest','Macacões e vestidos','👗',['macacao']],['r_calc','Calçados','👟',['calcado']],['r_hat','Chapéus','🎩',['chapeu']],['r_ac','Óculos, pescoço e mãos','🕶️',['oculos','cachecol','luvas']],['r_back','Costas e cintos','🎒',['costas','cintura']]].forEach(function(d){
      var l=all.filter(function(x){var it=itemById(x.k.slice(2));return it.nw&&d[3].indexOf(it.slot)>-1});if(l.length)P.push({id:d[0],t:d[1],e:d[2],note:RP.note,list:l})})})();
  P.forEach(function(p){
    var N=p.list.length;p.have=p.list.filter(function(x){return colHas(x.k)}).length;
    p.rw={c:r5(N*120),xp:N*30,items:[].concat(N>=6?[['p:adubo_rico',1]]:[],N>=12?[['p:adubo_dourado',1]]:[])};
    p.done=p.have>=N;p.claimed=!!(S.enc&&S.enc.pg&&S.enc.pg[p.id]);
  });
  return P;
}
var ENCMS=[[25,{c:2000,xp:300,items:[]}],[50,{c:8000,xp:1200,items:[['p:adubo_dourado',2]]}],[75,{c:25000,xp:4000,items:[['p:adubo_magico',1]]}],[100,{c:80000,xp:12000,items:[['p:adubo_dourado',3],['p:adubo_magico',2]]}]];
function encTotals(P){var h=0,t=0;P.forEach(function(p){h+=p.have;t+=p.list.length});return{h:h,t:t,pct:t?Math.floor(h/t*100):0}}
function encPend(){
  if(typeof ITEMS==='undefined'||!S.g)return 0;
  var P=encPages(),T=encTotals(P),n=0;P.forEach(function(p){if(p.done&&!p.claimed)n++});
  ENCMS.forEach(function(m){if(T.pct>=m[0]&&!(S.enc&&S.enc.ms&&S.enc.ms[m[0]]))n++});return n;
}
function encDetH(){var pg=encPages().filter(function(p){return p.id===EPG})[0],n=pg?pg.list.length:21,r;if(pg&&pg.id==='animais'){var n1=pg.list.filter(function(x){return x.k.indexOf('n:')===0}).length;r=Math.ceil(n1/7)+Math.ceil((n-n1)/7);return Math.min(780,330+r*76)}r=Math.ceil(n/7);return Math.min(780,262+r*76)}
function encHTML(){
  colSync();var P=encPages(),T=encTotals(P),h='<div class="enc2">';S.enc=S.enc||{pg:{},ms:{}};
  var pg=EPG&&P.filter(function(p){return p.id===EPG})[0];
  if(pg){
    var rw=pg.rw,tl=[];
    if(rw.c)tl.push({e:'🪙',l:'Koins',v:NF(rw.c)});
    if(rw.xp)tl.push({e:'⭐',l:'XP',v:NF(rw.xp)});
    (rw.items||[]).forEach(function(it){var Q=PROD[it[0].slice(2)];tl.push({e:Q.e,l:Q.n,v:'×'+it[1]})});
    ACHB=[pg.have/pg.list.length,pg.have+' / '+pg.list.length+' registrados',pg.done&&!pg.claimed];
    var pc=Math.round(pg.have/pg.list.length*100),chips=tl.map(function(x){return '<span class="ech">'+x.e+' '+(x.l==='Koins'?x.v:x.l==='XP'?x.v+' XP':x.l+' '+x.v)+'</span>'}).join('');
    h+='<div class="edt"><div class="edr"><button class="act" id="ebk">‹ Coleção</button><span class="edi">'+pg.e+'</span><b>'+pg.t+'</b><div class="ebb"><i style="width:'+pc+'%"></i></div><span class="ebt">'+pg.have+' / '+pg.list.length+' registrados</span></div>'
     +'<div class="edr2"><span class="edl">Ao completar:</span>'+chips+(pg.claimed?'<span class="edk">✅ Resgatada</span>':'<button class="act" id="epc"'+(pg.done?'':' disabled')+'>'+(pg.done?'🎁 Resgatar':'🔒 Resgatar')+'</button>')+'</div></div>';
    function grid(L){var g='<div class="eg eg7">';L.forEach(function(x){var ok=colHas(x.k);g+='<div class="ec'+(ok?'':' lk')+'"><div class="ei">'+x.h()+'</div>'+(ok?'<span>'+esc(x.n)+'</span>':'<span>???</span>')+(ok?'<u class="ev">✓</u>':'')+'</div>'});return g+'</div>'}
    if(pg.id==='animais'){
      var A1=pg.list.filter(function(x){return x.k.indexOf('n:')===0}),A2=pg.list.filter(function(x){return x.k.indexOf('a:')===0});
      var c1=A1.filter(function(x){return colHas(x.k)}).length,c2=A2.filter(function(x){return colHas(x.k)}).length;
      h+='<div class="pfh gsh">🐾 Animais · '+c1+'/'+A1.length+'</div>'+grid(A1)+'<div class="pfh gsh">🥚 Produtos · '+c2+'/'+A2.length+'</div>'+grid(A2);
    }else h+=grid(pg.list);
  }else{
    var nxt=ENCMS.filter(function(m){return T.pct<m[0]})[0];
    ACHB=[T.h/T.t,T.h+' / '+T.t+' registrados',encPend()>0];
    h+='<div class="ehd">';
    h+=ic2({ic:'<span>📖</span>',name:'Enciclopédia da Fazenda',tags:[T.pct+'% completa',nxt?'Próximo marco: '+nxt[0]+'%':'🏆 Todos os marcos!'],bar:1});
    h+='<div class="ems">';
    ENCMS.forEach(function(m){var got=T.pct>=m[0],cl=S.enc.ms[m[0]],r=m[1];
      h+='<button class="ek'+(cl?' cl':got?' go':'')+'" data-ms="'+m[0]+'"'+(got&&!cl?'':' disabled')+'><b>'+m[0]+'%</b><span class="er">🪙 '+NF(r.c)+'</span><span class="er">⭐ '+NF(r.xp)+(r.items&&r.items.length?' · 🧪':'')+'</span><small>'+(cl?'✔ Resgatado':got?'🎁 Resgatar':'🔒 Bloqueado')+'</small></button>'});
    h+='</div></div>';
    var GR=[['🌱 Plantas',function(p){return p.id.indexOf('c_')===0}],['🐾 Animais e produtos',function(p){return p.id==='animais'}],['🥖 Produção',function(p){return p.id.indexOf('p_')===0}],['🏡 Construções e decoração',function(p){return ['construcoes','casas','decor'].indexOf(p.id)>=0}],['👕 Guarda-roupa',function(p){return p.id==='roupas'||p.id.indexOf('r_')===0}]];
    GR.forEach(function(g){var L=P.filter(g[1]);if(!L.length)return;var hv=0,tt=0;L.forEach(function(p){hv+=p.have;tt+=p.list.length});
      h+='<div class="pfh gsh">'+g[0].replace(/^\S+\s/,'')+'<small>'+hv+'/'+tt+'</small></div><div class="egp">';
      L.forEach(function(p){var pc=Math.round(p.have/p.list.length*100);
        h+='<button class="ep'+(p.done?(p.claimed?' cl':' go'):'')+'" data-pg="'+p.id+'">'+(p.done?'<u class="eb2">'+(p.claimed?'⭐':'🎁')+'</u>':'')+'<span class="ee">'+p.e+'</span><b>'+p.t+'</b><small class="ecn">'+p.have+'/'+p.list.length+'</small><i class="qbar" style="display:block"><i style="width:'+pc+'%"></i></i></button>'});
      h+='</div>';
    });
  }
  return h+'</div>';
}
function encBind(){
  document.querySelectorAll('#mb .ep').forEach(function(b){b.onclick=function(){EPG=b.getAttribute('data-pg');openStats('e')}});
  var bk=document.getElementById('ebk');if(bk)bk.onclick=function(){EPG='';openStats('e')};
  var pc=document.getElementById('epc');if(pc)pc.onclick=function(){
    var p=encPages().filter(function(x){return x.id===EPG})[0];if(!p||!p.done||p.claimed)return;
    if(SV.on)return SV.claimEncPage(p);S.enc.pg[p.id]=1;grantRew(p.rw);showRew('Página completa: '+p.t+'!',p.rw,function(){openStats('e')});
  };
  document.querySelectorAll('#mb .ek.go').forEach(function(b){b.onclick=function(){
    var pc2=+b.getAttribute('data-ms'),m=ENCMS.filter(function(x){return x[0]===pc2})[0];if(SV.on){SV.claimEncMs(pc2);return}S.enc.ms[pc2]=1;grantRew(m[1]);showRew('Marco de '+pc2+'% da enciclopédia!',m[1],function(){openStats('e')});
  }});
}
/* ===== ajuda / como jogar =====
   AO MUDAR OU CRIAR UM SISTEMA: atualizar o tópico correspondente em HELPT e
   acrescentar uma entrada nova no topo de HELP_NEW (o selo ! volta a aparecer no botão ?). */
var HELP_NEW=[
 {v:120,d:'11/12/2026',t:['Porteira nova: agora ela é dupla e ocupa 2 espaços, abre sozinha quando você chega perto e fecha quando você se afasta','Tocar na porteira abre o menu das decorações (girar, mover, vender). As porteiras que já estavam na fazenda foram guardadas no seu estoque de decorações','Notificações menores e com animação']},
 {v:119,d:'11/12/2026',t:['Nova curva de níveis: do 1 ao 100 em cerca de 2 meses. As plantas foram espalhadas do nível 1 ao 100, e o tempo de crescimento sobe aos poucos: 30 minutos no nível 5, 1 hora no 10, 4 horas no 20 e 24 horas no 100','Preços, XP, produtos e estoque foram ajustados na mesma proporção. Seu nível continua o mesmo, e o que já estava plantado termina como estava']},
 {v:118,d:'11/12/2026',t:['Balanceamento: ovas do lago valem o mesmo que o peixe e demoram o dobro; pratos da Peixaria valem mais; animais do nível 8 para cima vendem 3x mais; plantas mágicas e colmeias ficaram mais equilibradas','Check-in: o prêmio cresce a cada check-in seguido no mês, e a roupa vem a cada 7 check-ins','O evento da semana saiu do jogo por enquanto']},
 {v:117,d:'11/12/2026',t:['Cartões de semente e da loja com rótulos (Tempo, XP, Vende) e o custo dentro do botão Plantar','Ao subir de nível, uma janela mostra o que foi liberado','No tutorial, uma seta mostra onde estão os canteiros; fazendas novas começam com 4 canteiros','O check-in não abre mais por cima do tutorial']},
 {v:116,d:'11/12/2026',t:['Nova aba ☀️ Hoje na janela de Missões: missões do dia, Baú do dia e Meta da semana voltaram, com o evento da semana no topo','Missões do dia completas e não resgatadas agora são creditadas sozinhas na virada do dia','Os pedidos de clientes saíram do jogo']},
 {v:115,d:'06/12/2026',t:['Construções de animais: o texto da loja e do botão Evoluir agora diz exatamente quem cabe (ex.: chiqueiro "cabem 4 porcos", celeiro "vacas e ovelhas")']},
 {v:114,d:'06/12/2026',t:['Lago de pesca: o balde agora cabe inteiro na janela, com os botões Soltar e Guardar dentro de cada card. Mestre Zeca: o peixe na lista de venda ficou centralizado no quadro.']},
 {v:113,d:'06/12/2026',t:['Peixes novos: os 10 peixes agora são em voxel, no estilo do jogo (Lambari, Acará, Tilápia, Bagre, Carpa, Traíra, Pacu, Tucunaré, Dourado e Pirarucu). Eles aparecem no Livro de peixes, no balde, nas missões e no perfil de pesca, e nadam (animados) na luta, no resultado da pesca, no perfil e no troféu.']},
 {v:112,d:'06/12/2026',t:['Perfil > Pesca: removidas as setas laterais; a tela continua rolando normalmente.']},
 {v:111,d:'06/12/2026',t:['Loja padronizada: todas as abas (inclusive Roupas) agora abrem na mesma janela, com os cartões completos (o botão fica dentro do cartão) e a troca de página por setas no mesmo estilo dos outros menus. Os cartões de roupas ganharam o mesmo visual das outras abas. Na Coleção as setas laterais não aparecem mais ao rolar.']},
 {v:110,d:'06/12/2026',t:['Janelas padronizadas: todos os menus agora têm o mesmo tamanho das missões de pesca (ajustado à tela) e, no lugar da barra de rolagem, as listas passam de página com setas ao lado (conquistas e insígnias em grade, com mais linhas por página). O check-in cabe inteiro na tela e a aba Missões ficou mais bonita, com cartões por NPC, barra de progresso e recompensas.','Visual: removidos os pregos (bolinhas) dos cantos das janelas e menus.']},
 {v:108,d:'06/12/2026',t:['Peixaria renovada: agora ela tem 3 níveis visuais em blocos (banca, casinha e mercado com roda d\'água), com toldo listrado, lanternas que brilham à noite, fumaça nas chaminés, bandeira ao vento, peixe pendurado, brilho no gelo e até um peixe pulando do barril. As animações seguem a opção Construções animadas.']},
 {v:107,d:'05/12/2026',t:['Lago de pesca ganhou 3 níveis: o lago cresce a cada melhoria (5×4, 6×5, 7×6), guarda 10, 20 e 30 peixes e fica mais bonito, com cachoeiras, cais, telhado e lanterna. Melhorar custa 6.500 Koins (nível 16) e 14.300 Koins (nível 24).','Mini-game de pesca: as lutas ficaram mais longas e cada peixe luta do seu jeito: o lambari é nervoso, o bagre é pesado, a traíra dá arrancadas e todos se cansam de vez em quando.','Corrigido: o nível da conta não volta mais ao 1 ao pescar. A janela do Lago de pesca ajusta a altura ao conteúdo e os cards do balde nunca ficam cortados.','Pesca: o Mestre Zeca agora tem abas (Missões, Varas e Peixes), com setas para passar as páginas e janelas de tamanho fixo em qualquer tela','Balde sem barra de rolagem, com setas para passar as páginas','Lagoa: o contador de jogadores (ex.: 2/40) fica embaixo, à direita','Mini game da pesca: a barra não muda mais de tamanho','Lago de pesca virou uma construção (nível 10, 5×4) com visual próprio; o laguinho inicial voltou a ser só decoração','Missões do Mestre Zeca: 3 por página. Balde: 10 peixes por página, 5 por linha','Cartão do jogador: só Perfil e Pesca. Conquistas, Insígnias e Coleção ficam no botão 🏆']},
 {v:106,d:'05/12/2026',t:['Pesca: nova lagoa online (botão 🎣 no topo) com o Mestre Zeca, que entrega a primeira vara, ensina e passa missões. Mini game de pesca com barra e tensão da linha, 10 peixes com tamanho e peso reais, nível de pesca, 3 varas à venda, balde, troféu do maior peixe e aba Pesca no perfil','Lago da fazenda: toque nele para soltar até 10 peixes do balde; cada peixe solta ovas de tempos em tempos. Dá para guardar os peixes no galpão e vendê-los no Mercado','Peixaria (nível 14): nova oficina com 16 receitas de pratos de peixe, sushi e caviar']},
 {v:105,d:'03/12/2026',t:['Praça (em teste): novo botão 🏛️ no topo leva a uma praça com fonte, bancos e jardim onde aparecem os outros jogadores que estiverem lá, cada um com o próprio visual. Dá para andar, sentar nos bancos, mandar emotes e mensagens curtas']},
 {v:104,d:'02/12/2026',t:['Banco: toque nele e escolha Sentar. O personagem anda até o banco, senta e balança as pernas; tocar no chão faz ele levantar','Clientes dos pedidos agora procuram um banco livre da fazenda, sentam e esperam a entrega (um cliente por banco); ao entregar o pedido eles levantam e saem como antes']},
 {v:103,d:'02/12/2026',t:['Últimas telas antigas refeitas no novo padrão, sem Fechar nem Cancelar: evoluir construção, remover canteiro com planta, remover árvore, sacos de adubo, escolha do personagem, boas-vindas e a tela de recompensa']},
 {v:102,d:'02/12/2026',t:['A Ajuda foi refeita no novo padrão: cartão de destaque no topo, assuntos agrupados (Comece por aqui, Fazenda, Produção e pedidos, Progresso) com uma linha explicando cada um, selo NOVO nas novidades e sem o botão Fechar']},
 {v:101,d:'02/12/2026',t:['A tela Bem-vindo de volta foi refeita no novo padrão: cartão de destaque com o tempo fora, blocos com o que ficou pronto (plantações, animais, oficinas, colmeias e clientes) e sem o botão Fechar']},
 {v:100,d:'02/12/2026',t:['Galpão, Conquistas e Coleção foram refeitos no novo padrão: cartão de destaque no topo com ícone, etiquetas e barra de progresso','Coleção: marcos mostram o prêmio de cada etapa, as categorias foram agrupadas (Plantas, Animais, Produção, Construções, Guarda-roupa) e cada página tem recompensa em destaque e itens bloqueados em silhueta','Galpão: botão Vender tudo e valor total dentro do cartão do topo; Conquistas: Resgatar tudo em botão grande']},
 {v:99,d:'02/12/2026',t:['A tela de comprar animais (dentro da construção ou solto no mapa) também foi refeita no novo padrão, sem o botão Cancelar']},
 {v:98,d:'02/12/2026',t:['As telas de informação de animais, construções , plantas e colmeias foram refeitas no padrão da loja: ícone em destaque, etiquetas de nível, barra de progresso do que está pronto, informações em blocos e botões organizados em grade']},
 {v:97,d:'02/12/2026',t:['Novas raças de animais: 5 galinhas (Caipira, Garnisé, Pedrês, Orpington, Sedosa), 5 vacas (Jersey, Angus, Hereford, Nelore e Búfala), 5 ovelhas (Suffolk, Negra, Jacob, Karakul e Santa Inês) e 5 porcos (Duroc, Pietrain, Preto, Javali e Mini-porco). Cada raça tem nível próprio e produz um item novo, como ovo caipira, nata, hambúrguer, picanha e trufa','A loja de animais ganhou abas por espécie (Galinhas, Vacas, Ovelhas e Porcos)','A galinha ficou menor, em proporção com o personagem','Receitas novas usam os produtos das raças (manteiga Jersey, mozzarella de búfala, bolo caipira, omelete dourada, hambúrguer gourmet e cachorro-quente) e há conquistas de coleção por espécie']},
 {v:96,d:'01/12/2026',t:['Troféus dourados: ao chegar ao prestígio 4 de uma planta você libera uma estátua dourada dela para colocar na fazenda (Loja > Decoração > Troféus). A estátua gira devagar e fica num pedestal com placa']},
 {v:95,d:'01/12/2026',t:['Loja: Casas, Construções, Decoração e Terreno agora seguem o mesmo padrão de cartões das plantas e animais (nível, destaque de NOVO, informações em cápsulas e preço em destaque)']},
 {v:94,d:'01/12/2026',t:['Loja > Animais: cartões no mesmo padrão das plantas (nível, tempo de produção, XP, valor de venda, onde mora e destaque de NOVO)']},
 {v:93,d:'01/12/2026',t:['Expandir a fazenda agora mostra setas no próprio mapa: toque na seta do lado desejado e confirme a expansão']},
 {v:92,d:'01/12/2026',t:['Removidos textos de dica na Jornada (missão atual) e nos Pedidos']},
 {v:91,d:'01/12/2026',t:['Vitrine de conjuntos: botão Andar para ver o personagem caminhando com o visual e novo botão de compra com o preço dentro']},
 {v:90,d:'01/12/2026',t:['Loja > Roupas > Conjuntos: nova vitrine que mostra cada conjunto vestido no seu personagem; use as setas (ou deslize / teclas) para ver os outros visuais, toque na imagem para girar e compre ali mesmo']},
 {v:90,d:'07/12/2026',t:['Nova decoração: a Porteira (Decoração, ao lado da cerca). Ela se liga à cerca; toque nela para abrir ou fechar. Aberta, o personagem passa; fechada, bloqueia']},
 {v:89,d:'01/12/2026',t:['Loja e menu Plantar Tudo: prestígio agora aparece abaixo do nome e os preços ficam alinhados; o menu Plantar Tudo usa o mesmo visual novo dos cards','Check-in: o card do prêmio do dia ganhou ícone grande, status, recompensas em cápsulas e a próxima roupa','Perfil redesenhado: painel de madeira com personagem, XP e estatísticas em cartões']},
 {v:88,d:'01/12/2026',t:['Visual novo: missões, pedidos, conquistas e jornada com anéis de progresso e recompensas em cápsulas; loja com etiqueta NOVO, itens liberados em destaque e estados claros (faltam Koins / bloqueado); botões do canto inferior agrupados por função (Terreno, Colheita, Itens, Geral)']},
 {v:87,d:'01/12/2026',t:['Corrigido erro ao produzir/abrir a composteira (FBUY is not defined)']},
 {v:86,d:'01/12/2026',t:['Topo da tela: removida a barra de XP (o anel do avatar já mostra); passe o mouse ou segure o dedo no avatar para ver quanto XP falta. O avatar voltou a mostrar só o rosto']},
 {v:85,d:'01/12/2026',t:['Visual novo do topo da tela: perfil, XP e moedas agora ficam em um único painel de madeira, com anel de progresso de XP em volta do avatar, nível na insígnia e as moedas Koin e PKoin em cápsulas']},
 {v:84,d:'30/11/2026',t:['Oficinas: a fila de produção ganhou visual novo — painel de madeira com anéis de progresso, tempo restante e vaga livre tracejada; o botão Coletar saiu: é só tocar no item que está Pronto para guardar']},
 {v:83,d:'30/11/2026',t:['Oficinas (moinho, padaria, queijaria, composteira): as categorias da lateral agora ficam em uma linha só, todas do mesmo tamanho, com o número de receitas prontas no cantinho']},
 {v:82,d:'30/11/2026',t:['Removida a opção Refazer das construções de produção (botão no menu da oficina e atalho ao tocar nela)']},
 {v:81,d:'30/11/2026',t:['Insígnias: removido o texto "Conquistadas neste filtro" no fim da lista']},
 {v:80,d:'30/11/2026',t:['Insígnias: as caixinhas das categorias agora têm o mesmo tamanho e o texto e a quantidade ficam centralizados']},
 {v:79,d:'30/11/2026',t:['Conquistas e Insígnias: todas as categorias agora começam com o mini ícone, seguido do texto','Coleção: removidos os textos de instrução e o título com a porcentagem ficou centralizado']},
 {v:78,d:'30/11/2026',t:['Botão de adubo: agora tem uma setinha e, ao tocar, abre para cima mini botões com o ícone de cada adubo e a quantidade. Passe o mouse (ou segure o dedo) para ver o que cada um faz e toque para usar']},
 {v:77,d:'30/11/2026',t:['Botões do canto reorganizados: a Enxada fica acima da Pá, o Colher Tudo fica abaixo do Plantar Tudo e o Mover vem logo depois']},
 {v:76,d:'30/11/2026',t:['Os botões do canto agora dizem Colher Tudo e Plantar Tudo','Subabas da loja padronizadas: texto sempre em uma linha só, com o mini ícone na frente']},
 {v:75,d:'30/11/2026',t:['Loja: todas as abas e subabas agora têm um mini ícone antes do texto (cada categoria de planta mostra uma planta que a representa)','A categoria Básicas foi removida: Cenoura virou Raízes, Alface Folhosas, Milho Grãos, Tomate e Abóbora Legumes, Morango e Melancia Frutas, Girassol Flores']},
 {v:74,d:'30/11/2026',t:['Nas oficinas (padaria, queijaria, moinho e outras), cada ingrediente da receita agora mostra o ícone, o nome do material e a quantidade (tenho/precisa), e o nome também aparece ao passar o mouse']},
 {v:73,d:'30/11/2026',t:['Todos os ícones restantes foram refeitos em blocos (voxel): comidas, produtos, animais, clientes, céu, roupas e menus. O balão dos clientes dos pedidos e das oficinas também usa os ícones em blocos','As imagens antigas foram removidas do jogo, o que deixa o arquivo mais leve']},
 {v:72,d:'30/11/2026',t:['Ícones novos em blocos (voxel) no lugar dos emojis: colher tudo agora é uma cesta com foice, e também loja, configurações, missões, conquistas, ajuda, galpão, pá, enxada, adubo, estrelas de XP, cadeado, presente e outros. Koin e PKoin continuam como estavam']},
 {v:71,d:'30/11/2026',t:['Nova tela de carregamento: as imagens de plantas, roupas e lojas são preparadas antes de o jogo abrir, para os menus abrirem sem travar e sem imagem faltando','Corrigido: algumas imagens de roupas e de árvores podiam nunca aparecer porque duas filas de carregamento se misturavam']},
 {v:70,d:'30/11/2026',t:['Corrigido: o piso (pedra, estrada, trilha) não cobre mais a base de construções, decorações e canteiros colocados em cima dele']},
 {v:69,d:'30/11/2026',t:['Moinho, padaria, queijaria, composteira e galpão agora nascem no nível 1 e podem ser evoluídas (toque na construção e em Evoluir). O galinheiro, o chiqueiro e o celeiro também ganharam a animação de montagem ao evoluir']},
 {v:68,d:'30/11/2026',t:['Animações ao construir: casas e construções são montadas bloco a bloco, e decorações caem do alto soltando poeira','O piso encaixa ao pintar e some ao remover; o canteiro sobe do chão ao criar e afunda ao remover']},
 {v:67,d:'30/11/2026',t:['Os canteiros agora são em blocos (voxel), com terra em relevo e sulcos, no mesmo estilo das plantas e árvores']},
 {v:66,d:'30/11/2026',t:['Ao colher, a quantidade colhida sobe acima da planta junto com o XP','Os avisos em faixa (como "Começou a chover", "Plantio concluído" e "comprado") foram removidos. Ficam só os que explicam por que uma ação não deu certo, como faltar Koins ou nível']},
 {v:65,d:'30/11/2026',t:['Jogo mais leve e rápido de abrir: foram removidos os desenhos 2D antigos do personagem, das plantas e das árvores (o arquivo ficou cerca de 5 MB menor). Árvores e plantas só aparecem já no modelo 3D, sem a imagem antiga por um instante','As opções Personagem 3D e Plantações em voxel saíram das Configurações: o 3D agora é o único visual']},
 {v:64,d:'30/11/2026',t:['Mais de 190 peças novas na loja: camisas, calças, saias, vestidos, macacões, casacos, calçados, chapéus, óculos, máscaras, gravatas, colares, luvas, mochilas, capas, asas e cintos','Nova aba Conjuntos: compre um visual inteiro de uma vez, com desconto, e vista o conjunto com um toque','Cabelo: 28 penteados e 16 cores. Nova aba Rosto: tom de pele, olhos, sobrancelhas, boca, detalhes, bigode e barba','As imagens das peças na loja agora mostram a roupa no seu personagem, e o cabelo não aparece mais por fora do gorro','Mochilas e capas aparecem por cima do cabelo comprido']},
 {v:63,d:'30/11/2026',t:['Os visitantes dos pedidos agora também são bonecos 3D: andam com a passada certa, viram para o lado em que caminham e olham para você quando param perto. Os rostinhos na lista de pedidos vêm do mesmo modelo','O personagem (e os visitantes) agora pisam em cima do piso de pedra, estrada e trilha, em vez de afundar nos blocos','As imagens das peças na loja, na coleção e dos penteados/bigodes agora são geradas do boneco 3D vestindo a peça (com o seu cabelo), então mostram como vai ficar de verdade. Roupas ajustadas no 3D: capuz amarelo refeito (envolve a cabeça com a frente aberta), touca de lã com barra canelada e pompom redondo (o cabelo fica todo por dentro da touca, em qualquer penteado), capa de chuva mais longa (até abaixo do joelho), avental com saia que acompanha as pernas e etiqueta do boné colada na copa']},
 {v:62,d:'30/11/2026',t:['Personagem em 3D (beta): o fazendeiro agora é um boneco em voxel que vira de forma contínua em qualquer direção (nada de pular entre 4 posições), anda com os pés apoiados no chão e se agacha para colher e plantar. Roupas, cabelos, bigodes e acessórios também. A mulher ganhou corpo próprio (cintura, quadril e busto) e o homem ombros mais largos. As prévias do personagem (perfil, loja, escolha e cabelo) também são geradas do modelo 3D, o item colhido aparece em 3D na mão e a muda deixou de brotar ao plantar. Dá para desligar em Config > Visual']},
 {v:61,d:'29/11/2026',t:['Removido o sistema de combo: colher em sequência não dá mais bônus de XP, o contador 🔥 sumiu do canto da tela e o som da colheita não sobe mais de tom']},
 {v:60,d:'29/11/2026',t:['O personagem não fica mais trocando de posição quando anda na diagonal: nesses casos ele fica de lado e só vira de frente ou de costas quando o caminho é bem mais vertical. Também olha um pouco adiante no caminho, então as curvas em degraus ficam mais suaves']},
 {v:59,d:'29/11/2026',t:['Aba Coleção (Enciclopédia) em 3 por linha: tanto a lista de páginas quanto os itens de cada página seguem o padrão do jogo']},
 {v:58,d:'29/11/2026',t:['Menu do galpão no padrão do jogo: abas laterais (Tudo, Plantas, Animais, Processados e Itens), itens em grade com 4 por linha e o resumo de valor no topo','Novo ícone do galpão no canto da tela, ao lado da pá: abre o galpão sem tocar na construção. Fica apagado até você comprar o galpão']},
 {v:57,d:'29/11/2026',t:['Corrigido: os cartões da loja (Plantas, Árvores, Animais, Roupas, Construções, Decoração e Terreno) voltaram ao normal, com preço e botão de comprar visíveis dentro de cada cartão']},
 {v:56,d:'29/11/2026',t:['Menu de configurações reorganizado em 3 abas (Visual, Jogo e Som) com as opções em cartões, 3 por linha. Toque numa opção para ligar ou desligar e leia a explicação dela no rodapé. Novo botão para restaurar as opções padrão']},
 {v:55,d:'29/11/2026',t:['Os clientes que fazem pedidos agora só aparecem a partir do nível 10 (a aba Pedidos mostra um cadeado antes disso). O passo "Bom fornecedor" da Jornada e a meta semanal de pedidos também só entram no nível 10','Corrigido: os animais dormem durante a noite do jogo (20:30 às 5:30, pelo relógio do minimapa) e acordam de manhã, em vez de seguir a hora real do aparelho']},
 {v:54,d:'29/11/2026',t:['O enfeite no telhado do galinheiro e do celeiro agora é um cata-vento colorido que gira com o vento']},
 {v:53,d:'29/11/2026',t:['Novo relógio do jogo abaixo do minimapa: mostra a hora e se é manhã, tarde, entardecer ou noite, acompanhando o escurecimento do mapa (aparece com o Dia e noite ligado)']},
 {v:52,d:'29/11/2026',t:['Menu de produção (composteira, moinho, padaria e queijaria) redesenhado no padrão da loja: menu lateral com categorias (ex.: Pães, Bolos, Tortas na padaria), vagas em 4 por linha e receitas em 4 por linha','Na composteira, o menu lateral separa Adubos e Fertilizantes (comprar)','Corrigido: a janela larga das Conquistas não fica mais presa em outras janelas']},
 {v:51,d:'29/11/2026',t:['As construções ganharam mini animações: fumaça subindo das chaminés (casas, padaria e queijaria), cata-vento girando no galinheiro e no celeiro, penas no galinheiro, moscas no chiqueiro, palha ao vento no celeiro, bolhas e vapor na composteira e brilhos nas caixas do galpão e nos queijos','Padaria, queijaria e composteira soltam mais fumaça enquanto estão produzindo','Dá para desligar em Configurações > Construções animadas']},
 {v:50,d:'29/11/2026',t:['Os terrenos agora são em voxel 3D: trilha de terra irregular, piso de pedra em lajotas, grama alta com tufos e flores','Novos terrenos na loja (aba Terreno): Estrada de chão, com marcas de roda, e Estrada de madeira, em tábuas. As estradas se ajustam ao sentido e aos cruzamentos','Os ícones de terreno na loja agora são em voxel']},
 {v:49,d:'29/11/2026',t:['Nova aba 🧭 Jornada nas Missões: 30 missões de progressão até o nível 30. Você vê uma por vez: ao resgatar, a próxima aparece, e ao concluir todas a aba some. Prêmios de Koins, XP, adubos, roupas e PKoin']},
 {v:48,d:'29/11/2026',t:['O Baú do dia agora abre uma roleta! Ela gira e sorteia um prêmio: Koins (o mais comum), adubos, plantas para vender, decorações, roupas e, bem raramente, PKoin']},
 {v:47,d:'29/11/2026',t:['Missões e Pedidos agora aparecem em grade, 3 por linha, com o essencial em cada cartão. Nos pedidos, o dado 🎲 no canto do cartão troca o pedido','Novo: Pedido da semana, uma encomenda grande que aparece uma vez por semana (segunda a domingo). Tem mais itens e dá um prêmio bem maior, com Koins e XP que crescem com o seu nível e adubos extras','O bônus diário virou Check-in: um calendário com todos os dias do mês (28 a 31), um prêmio por dia e roupa nos dias 7, 14, 21 e 28. Toque num dia para ver o prêmio']},
 {v:46,d:'29/11/2026',t:['Visual novo em todo o jogo: janelas, botões, painel do perfil e moedas seguem o mesmo estilo de madeira e pergaminho da loja. Na ajuda, a letra ficou maior e mais fácil de ler','Conquistas agora aparecem em grade, 3 por linha: cada cartão mostra a insígnia, o nome, o nível e a barra de progresso. Toque num cartão para ver a descrição e a recompensa; quando estiver pronta aparece o botão Resgatar','Nas janelas de confirmação, só a ação principal é verde: as secundárias ficam bege e as de vender ou apagar ficam vermelhas']},
 {v:45,d:'29/11/2026',t:['Celeiro e demais construções: a área de colisão agora acompanha o desenho real de cada nível (cercas, varandas, abas do telhado e silo), então o personagem para mais longe da parede e não entra mais no desenho. O corpo dele também deixou de ser “cortado” pela parede quando fica encostado','Os ícones das plantações na loja, no inventário, nas missões, nos pedidos e nas conquistas agora mostram o modelo em voxel (a planta pronta), igual ao que aparece no mapa. Se desligar Plantações em voxel em Ajustes, voltam as figuras em pixel','Colisões revisadas: o personagem não entra mais nas construções, no lago, nos cercados, no moinho, no poço, no banco, nas abóboras e nos demais itens sólidos. Em construções grandes (galpão, moinho, padaria, queijaria, galinheiro, casas) há uma pequena folga em volta, para o telhado e as partes salientes não cobrirem o personagem','Se você colocar ou mover algo em cima do personagem, ele é empurrado suavemente para o espaço livre mais próximo em vez de ficar preso ou atravessar','Os animais soltos continuam sem bloquear o caminho. Flores e canteiros também continuam por onde se pode andar']},
 {v:44,d:'29/11/2026',t:['As plantações agora são em voxel, blocos 3D no mesmo estilo das árvores, em vez de imagens em pixel. As 5 etapas continuam: semente, broto, planta pequena, crescendo e pronta, com o mesmo tempo de sempre. Vale para todas as plantações, menos as árvores frutíferas, que já eram em blocos','Como são 3D, ao girar o mapa as plantas giram junto. O balanço no vento, o efeito ao plantar e o aviso de pronta continuam','As figuras da loja e da ajuda ainda mostram as imagens em pixel. Se não gostar do visual novo, desligue em Ajustes, em Plantações em voxel, e tudo volta como era']},
 {v:43,d:'29/11/2026',t:['Flores, girassol, árvores, pinheiro, cerejeira e espantalhos decorativos agora balançam ao vento: a ponta mexe mais que a base e cada um tem o seu ritmo. Quando chove o vento fica mais forte','O lampião ganhou chama que pisca. À noite ele acende um halo na lanterna e uma poça de luz no chão. A miniatura da loja foi atualizada','Em Ajustes há dois interruptores novos: Vento nas plantas e Chama do lampião. Desligue se o jogo ficar pesado no seu aparelho']},
 {v:42,d:'29/11/2026',t:['O chão ganhou vida: tufos de capim que balançam no vento e se afastam quando o personagem passa, florzinhas de várias cores, pedrinhas e uns cogumelinhos. Só aparecem onde está livre (nada nasce em cima de lavoura, construção, decoração ou piso pintado)','De dia, folhas atravessam a tela levadas pelo vento; à noite, vaga-lumes piscam pelo mapa. O brilho na água do lago também ficou mais visível','Em Ajustes há interruptores novos para cada efeito: Capim e flores, Folhas ao vento, Vaga-lumes e Água animada (poço, fonte, bebedouro e brilho do lago). Desligue o que quiser se o jogo ficar pesado no seu aparelho']},
 {v:41,d:'29/11/2026',t:['O poço, a fonte de pedra e o bebedouro agora têm animação: no poço o balde sobe e desce com a manivela girando, pinga e faz ondas na água; a fonte solta jatos que caem na bacia de cima e transbordam para a de baixo; no bebedouro uma gota incha na torneirinha, cai e espalha ondas','O bebedouro ganhou um canozinho de ferro no cantinho, de onde a gota cai. As miniaturas da loja foram atualizadas']},
 {v:40,d:'29/11/2026',t:['As 36 árvores frutíferas foram refeitas em blocos 3D, com muito mais detalhe: copas de tufos, tronco, frutos de verdade na copa ou no tronco (jaca, cacau), palmeiras e arbustos','Elas ficaram bem maiores (cerca de 2,5 vezes a altura do personagem) e crescem em 5 estágios: muda, mudinha, jovem, florida e com frutos. O balão de colher sobe junto com a árvore','Cada árvore é montada na hora, aos poucos, e por um instante aparece o desenho antigo até ficar pronta']},
 {v:39,d:'29/11/2026',t:['Mesa de piquenique e fonte de pedra ficaram bem maiores e agora ocupam 2×2 quadrados no mapa (bloqueiam a passagem em toda a área). Quem já tinha uma colocada: ela é reposicionada sozinha para o espaço livre mais próximo','O poço e o lampião também ficaram maiores, e a área de colisão deles foi ajustada ao novo tamanho']},
 {v:38,d:'29/11/2026',t:['26 decorações em blocos, no estilo das construções: o poço ficou bem mais bonito (pedra, telhado, balde e roldana) e a árvore, o banco e as flores foram refeitos','Novos espantalhos (abóbora e fazendeiro com corvo), flores (girassóis, margaridas, tulipas, lavanda e roseira), árvores (pinheiro e cerejeira) e adereços de fazenda (feno, carrinho de mão, barris, caixotes, lenha, abóboras, caixa de correio, placa, bebedouro, mesa de piquenique, fonte e lampião)','A aba Decoração ganhou subabas: Flores, Árvores, Espantalhos e Fazenda. A cerca continua como estava','A Enciclopédia agora tem uma página só de Decorações; decorações baratas (flores, árvores e alguns adereços) não contam para a conquista de construir']},
 {v:37,d:'29/11/2026',t:['Os animais agora se mexem por partes: andam mexendo as patas e o rabo, baixam a cabeça para comer (a galinha bica), pulam e balançam o rabo quando estão prontos para coletar (a galinha bate as asas) e abaixam a cabeça ao dormir','Eles andam um pouco mais rápido, para o passo combinar com as patas']},
 {v:36,d:'29/11/2026',t:['A aba Mobília agora se chama Decoração','Árvore, flores, cerca, banco, poço e espantalho ganharam miniaturas do modelo real nos cartões da loja, em vez de emojis. As miniaturas também aparecem no galpão, nas janelas de construções e decorações, na enciclopédia e na ajuda']},
 {v:35,d:'29/11/2026',t:['Novo PKoin: uma segunda moeda, com ícone de cédula verde com um K, que aparece logo abaixo dos Koins. Por enquanto ainda não tem função, mas já fica guardada no seu save','Os valores em Koins agora têm ponto de milhar (1.791.324 em vez de 1791324) no topo da tela, na loja, nos pedidos, nas missões e nas mensagens']},
 {v:34,d:'29/11/2026',t:['Galinha, vaca, porco e ovelha foram refeitos em blocos, no mesmo estilo das construções: a vaca ganhou manchas, chifres e úbere, o porco focinho e rabinho enrolado, a ovelha lã em cachos e a galinha crista e penas','As prévias dos animais na loja mostram os novos modelos']},
 {v:33,d:'29/11/2026',t:['O botão de ajuda (❓) foi para o canto inferior esquerdo e ficou só o ícone, sem moldura']},
 {v:32,d:'29/11/2026',t:['Ícones refeitos em 3D de blocos, no estilo das construções e do personagem. A moeda Koin continua com o mesmo ícone','Na loja, os cartões de Animais, Construções e Casas agora mostram uma prévia do modelo real, como a aba de Árvores']},
 {v:31,d:'29/11/2026',t:['Ajuda: corrigido o ícone da enxada nos Primeiros passos, que aparecia como uma moeda gigante']},
 {v:30,d:'29/11/2026',t:['Mais ícones pixel art: produtos (pães, queijos, doces, geleias, mel, adubos), animais (galinha, vaca, ovelha, porco) e os itens que eles produzem']},
 {v:29,d:'29/11/2026',t:['Novos ícones em pixel art, desenhados no estilo do jogo, no lugar dos emojis da interface: botões, abas, missões, conquistas, loja, ajuda e estatísticas']},
 {v:28,d:'29/11/2026',t:['O dinheiro do jogo agora se chama Koin, com ícone próprio: uma moeda dourada com um K e uma folhinha','O novo ícone aparece no topo da tela, na loja, nas missões, nos pedidos e em todo lugar onde antes havia a moeda']},
 {v:27,d:'29/11/2026',t:['Pedidos: no círculo de cada cliente agora aparece o rosto do próprio visitante, com o mesmo cabelo, bigode e chapéu que ele usa na fazenda']},
 {v:26,d:'29/11/2026',t:['Novidades agora são agrupadas por dia: toque no dia para ver tudo o que foi atualizado nele']},
 {v:25,d:'29/11/2026',t:['Loja: a aba Casas agora fica ao lado de Roupas, e as abas ficam centralizadas']},
 {v:24,d:'29/11/2026',t:['Animação de plantar: o personagem se agacha, enterra a semente e dá tapinhas na terra, e um brotinho aparece','Novo bloco Cabelo e rosto, no guarda-roupa: 12 penteados, 9 cores de cabelo e 3 estilos de bigode, tudo de graça e para os dois personagens','19 roupas novas: camisas, calças, tênis, moletom, jaqueta, colete, bandana, chapéus e os primeiros óculos (com espaço próprio)','Capa de chuva e casaco de inverno refeitos: a barra agora acompanha as pernas e não atravessa mais ao andar','Os visitantes também aparecem com penteados, cores e bigodes variados']},
 {v:23,d:'29/11/2026',t:['Personagem redesenhado em 3D, no mesmo estilo das construções: a mulher e o homem, o cabelo e todas as roupas e chapéus foram refeitos','Animação de andar nova, com 8 quadros: braços e pernas balançam, joelhos dobram, em todas as 4 direções','Ao colher, o personagem se abaixa, pega a planta e se levanta com ela na mão; cada planta aparece com o seu próprio desenho (tomate, abóbora, milho, melancia...)','Em árvores, ele estica o braço e pega o fruto','O guarda-roupa mostra a prévia nova, que gira e anda; os ícones das roupas também foram refeitos']},
 {v:22,d:'29/11/2026',t:['Visual novo para casas, galinheiro, chiqueiro, celeiro, moinho, padaria, queijaria, composteira e galpão','Galinheiro, chiqueiro e celeiro mudam de aparência a cada nível; as oficinas e o galpão evoluem visualmente conforme o seu nível de jogador','As construções continuam girando e acompanhando a câmera; os animais ficam no pátio de cada uma']},
 {v:21,d:'29/11/2026',t:['Loja: busca em todas as abas, e o que dá para comprar agora vem primeiro (bloqueados por último, do menor nível ao maior)','Mini tutorial guiado nas primeiras jogadas (andar, plantar, colher, loja, ajuda); dá para pular ou rever em Ajuda']},
 {v:20,d:'29/11/2026',t:['O personagem agora levanta o produto ao colher','O lago ganhou pedras na borda, vitórias-régias, juncos, ondas e brilhos; o chão ganhou grama variada, flores e pedrinhas','Os pisos de terra, pedra e grama têm variações para não parecerem repetidos']},
 {v:19,d:'29/11/2026',t:['Ao tocar numa planta, aparece um balão rápido com o tempo para ficar pronta e se há adubo ou bônus de colmeia','O botão ⋯ Mais opções, no balão, traz os detalhes (valor, lucro por hora, XP, prestígio) e as ações de mover e remover']},
 {v:18,d:'29/11/2026',t:['Animais ganharam vida: olham para você e pulam quando você chega perto, param para comer e dormem de noite (das 21h às 6h) com um Zz, até ficarem prontos para coletar','Ao tocar numa colmeia ou ao posicioná-la, um círculo dourado mostra o raio de polinização']},
 {v:17,d:'29/11/2026',t:['Plantas mostram o lucro por hora na loja, na escolha de sementes e ao tocar num canteiro','A enxada mostra quantos canteiros você criou e quanto gastou ao arrastar','Árvores com silhuetas diferentes (cone, guarda-chuva, nuvem, oval...) e frutos maiores e mais visíveis']},
 {v:16,d:'29/11/2026',t:['Expandir a fazenda agora é por lado: escolha o lado, veja a prévia verde no mapa e confirme (+2 quadrados por expansão, até 44×40)','Novo botão Mover (acima da pá): marque vários itens tocando ou arrastando e mova todos juntos','O minimapa agora é tocável: toque ou arraste nele para levar a câmera até lá; o retângulo branco mostra o que a câmera vê','Botão 🎯 Voltar aparece quando a câmera está longe do personagem','Os ícones das árvores na loja ganharam o visual 3D novo']},
 {v:15,d:'29/11/2026',t:['Corrigido: ao afastar o zoom, algumas construções apareciam vazadas por dentro (cortadas pela câmera)']},
 {v:14,d:'29/11/2026',t:['A pá mostra um quadrado indicando onde você vai apagar: vermelho = canteiro vazio, laranja = tem planta, cinza = nada a remover']},
 {v:13,d:'29/11/2026',t:['A composteira ficou menor (3×2 quadrados, cerca de 40% menos), com a área de colisão ajustada ao novo tamanho']},
 {v:12,d:'29/11/2026',t:['Nova ferramenta: a pá, ao lado da enxada, remove canteiros com um toque ou arrastando o dedo','Canteiros vazios saem na hora e devolvem metade do valor']},
 {v:11,d:'29/11/2026',t:['Cada construção agora ocupa quadrados inteiros que cabem no desenho novo (ex.: padaria 5×4, casa 4×4); construções já colocadas foram reposicionadas sem sobrepor','A câmera acompanha o personagem em fazendas grandes','Construções, árvores e animais ficaram bem maiores, em proporção ao personagem e às plantações','A fazenda agora pode crescer em 30 expansões, até 44×40','O zoom ganhou mais alcance para enxergar fazendas grandes','A colisão do personagem acompanha o novo tamanho das construções e árvores']},
 {v:10,d:'29/11/2026',t:['Todas as árvores foram redesenhadas em 3D, no estilo da colmeia, com mais detalhes: raízes, casca, grama, pedrinhas, folhas e flores','Depois de colhida, a árvore continua grande e florida esperando o tempo, sem voltar a ser semente']},
 {v:9,d:'29/11/2026',t:['Música de fundo suave, com chave para ligar/desligar e volume próprio em Configurações → Som','Koins e XP agora sobem animados, com estrelas e Koins voando até o topo','Confete e fanfarra ao resgatar prêmios']},
 {v:8,d:'29/11/2026',t:['Nova aba Enciclopédia no troféu 🏆: registra plantas, animais, produtos, construções, móveis e roupas','Complete páginas para ganhar recompensas e resgate marcos de 25%, 50%, 75% e 100%']},
 {v:7,d:'29/11/2026',t:['Bônus de login diário com sequência de 7 dias (Koins, adubos e uma roupa no dia 7), com opção de recuperar a sequência','Resumo ao voltar mais completo: plantações, animais, oficinas, colmeias e clientes','Baú do dia ao completar todas as missões e nova meta da semana']},
 {v:6,d:'29/11/2026',t:['Novos personagens adultos em estilo 3D: mulher e homem, com 4 direções e animação de caminhada','Aba Roupas refeita: prévia que gira e anda, ícones novos e botão Visual básico','Todas as roupas e chapéus foram redesenhados para o novo corpo']},
 {v:5,d:'29/11/2026',t:['Oficinas paradas que já podem produzir mostram um balão Zzz acima delas']},
 {v:4,d:'29/11/2026',t:['Colher tudo agora também coleta colmeias, oficinas e animais (dentro e fora das construções)','Plantar tudo abre o menu de sementes: escolha a planta e ela vai em todos os canteiros vazios','Pedidos difíceis podem ser trocados: 1 troca por pedido, no máximo 3 por dia']},
 {v:3,d:'28/11/2026',t:['Saco de adubo no painel de botões: escolha o adubo e toque ou arraste nas plantas','Plantas adubadas ganham um brilho no chão','A Composteira vende adubos com limite diário']},
 {v:2,d:'28/11/2026',t:['Apiário: colmeias produzem mel e polinizam as plantas ao redor','Composteira: nova oficina que faz fertilizantes','Novas receitas com mel e novas conquistas']},
 {v:1,d:'28/11/2026',t:['Mais de 230 novas plantas e árvores','Queijaria, receitas novas e botão Refazer','Minimapa, Plantar tudo, enxada de arrastar e aba Insígnias']}
];
var HELP_VER=HELP_NEW[0].v,HELPCUR='home';
function helpBadge(){var b=document.getElementById('hbadge');if(b)b.hidden=!((S.helpV||0)<HELP_VER)}
function hBtn(id,hl,lbl){var b=document.getElementById(id),h=b?b.innerHTML.replace(/ id="[^"]*"/g,'').replace(/<em[^>]*><\/em>/g,''):'?';return '<span class="hbtn'+(id==='helpbtn'?' nf':'')+(hl?' hl':'')+'" title="'+lbl+'">'+h+'</span>'}
function hDock(hl){
  var L=[['shopbtn','Loja'],['hoebtn','Enxada'],['spadebtn','Pá'],['galbtn','Galpão'],['msbtn','Mover vários'],['plantbtn','Plantar tudo'],['harvbtn','Colher tudo'],['setbtn','Configurações'],['fertbtn','Sacos de adubo']];
  return '<div class="himg" style="align-items:center"><div class="hdock">'+L.map(function(x){return '<figure style="width:78px">'+hBtn(x[0],hl===x[0],x[1])+'<br>'+(hl===x[0]?'<b style="color:#d62839">'+x[1]+'</b>':x[1])+'</figure>'}).join('')+'</div></div>';
}
function hTop(hl){
  var L=[['helpbtn','Ajuda'],['questbtn','Missões'],['achbtn','Conquistas']];
  return '<div class="himg" style="align-items:center">'+L.map(function(x){return '<figure>'+hBtn(x[0],hl===x[0],x[1])+'<br>'+x[1]+'</figure>'}).join('')+'</div>';
}
var HSPC={};
function hSpr(id,fr,lb){var k=id+fr,u=HSPC[k];if(u===undefined){try{u=vxIconRender(id,[PVOX.mesh(id,fr)])}catch(e){u=null}HSPC[k]=u}return u?'<figure><img src="'+u+'" alt="">'+(lb?'<br>'+lb:'')+'</figure>':''}
function hGrow(id){
  var lb=['Brotando','Crescendo','Crescendo','Quase pronta','Pronta!'],h='<div class="himg hs"><figure><img src="'+(plotHelpImg()||PSPR.empty)+'" alt=""><br>Vazio</figure>';
  for(var i=0;i<5;i++)h+=hSpr(id,i,lb[i]);
  return h+'</div>';
}
function hFlow(a){return '<div class="hflow">'+a.map(function(x,i){return (i?'<span class="a">&rarr;</span>':'')+'<span>'+x+'</span>'}).join('')+'</div>'}
function hSt(n,t){return '<div class="hst"><b>'+n+'</b><div>'+t+'</div></div>'}
function hUl(a){return '<ul>'+a.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>'}
function hNote(t){return '<div class="hnote">'+t+'</div>'}
function hLv(id){return DECO[id].lvl}
var HELPT=[
 {id:'start',ic:'🚀',t:'Primeiros passos',f:function(){
  var c0=CROPS[0];
  return '<p>Bem-vindo(a) à fazenda! Siga estes passos para começar.</p>'
  +hSt(1,'<b>Conheça os botões.</b> No canto inferior direito ficam as ferramentas. No canto superior direito ficam o relógio do jogo, as missões, as conquistas e os atalhos (praça, lagoa, mercado). A ajuda (❓) fica sozinha no canto inferior esquerdo.')+hDock('')+hTop('')
  +hSt(2,'<b>Crie canteiros.</b> Toque na <b>enxada</b> e depois no chão (ou segure e arraste para fazer vários). Cada canteiro custa <b>'+PLOT_COST+' Koins</b>. Toque na enxada de novo para sair desse modo.')+hDock('hoebtn')
  +hSt('2b','<b>Remova canteiros com a pá.</b> A <b>pá</b> fica ao lado esquerdo da enxada. Toque num canteiro, ou segure e arraste para remover vários de uma vez. O quadrado sob o dedo fica vermelho (vazio), laranja (com planta) ou cinza (nada a remover). Canteiros vazios saem na hora e devolvem metade do valor; um canteiro com planta pede confirmação (só ao tocar) e árvores não são removidas pela pá.')+hDock('spadebtn')
  +hSt('2c','<b>Mova vários itens.</b> O botão <b>Mover</b> fica acima da pá. Toque nos itens (canteiros, construções, decorações, animais) ou arraste o dedo para marcá-los; depois toque em <b>Mover</b> e escolha o novo lugar. O quadrado fica verde quando cabe e vermelho quando não cabe. No celular, toque duas vezes no mesmo lugar para confirmar.')+hDock('msbtn')
  +hSt(3,'<b>Plante.</b> Toque num canteiro vazio e escolha uma semente. Comece com <b>'+c0.n+'</b>: custa '+c0.cost+' Koins e cresce em '+fmtDur(c0.time)+'. A planta passa por várias fases até ficar pronta.')+hGrow(c0.id)
  +hSt(4,'<b>Colha.</b> Quando aparecer o balão sobre a planta, toque nela: seu personagem anda até lá e colhe. Segurar e arrastar colhe várias de uma vez. O botão <b>Colher tudo</b> faz isso sozinho e também coleta colmeias, oficinas e animais prontos; o número mostra quantos itens estão prontos.')+hDock('harvbtn')
  +hSt(5,'<b>Plante de novo sem esforço.</b> O botão <b>Plantar tudo</b> abre o menu de sementes: escolha uma e ela é plantada em todos os canteiros vazios.')+hDock('plantbtn')
  +hSt(6,'<b>Ganhe Koins e XP.</b> Koin é o dinheiro do jogo (🪙). Koins compram sementes e itens. O XP faz você subir de nível e liberar plantas, animais e construções novas. A barra de XP fica no topo da tela.')
  +hSt(7,'<b>Vá à loja.</b> Compre animais, construções, decorações, roupas e expanda a fazenda. Itens bloqueados mostram o nível que os libera.')+hDock('shopbtn')
  +hSt(8,'<b>Próximos objetivos.</b> No nível '+hLv('galpao')+' libera o <b>Galpão</b>, que guarda suas colheitas. Depois vêm o '+DECO.moinho.n+', a '+DECO.padaria.n+' e muito mais. Veja os outros tópicos desta ajuda.')
  +hNote('Dica: faça as <b>missões diárias</b> (Missões → aba Hoje) e as missões dos NPCs na praça para ganhar Koins e XP extras.');
 }},
 {id:'plant',ic:'🌱',t:'Plantar e colher',f:function(){
  return '<p>Toda planta tem um nível mínimo, um custo de semente, um tempo de crescimento e um preço de venda. Tudo aparece no menu de plantar.</p>'
  +hUl(['<b>Plantar:</b> toque num canteiro vazio e escolha a semente (há busca e o nível de cada planta). Com uma semente escolhida, toque ou arraste sobre os canteiros vazios para plantar vários. O personagem se agacha e planta de verdade.','<b>Colher:</b> toque numa planta pronta, ou segure e arraste por cima de várias. O personagem se abaixa, pega a planta e a levanta na mão (em árvores, ele alcança o fruto).','<b>Plantar tudo:</b> abre o menu de sementes; a que você escolher é plantada em todos os canteiros vazios.','<b>Colher tudo:</b> o personagem anda e coleta sozinho plantas prontas, colmeias, oficinas e animais (soltos ou dentro das construções).','<b>Crescimento:</b> as plantas continuam crescendo com o jogo fechado.'])
  +hGrow('cenoura')
  +'<p><b>Bônus:</b></p>'+hUl(['<b>Colheita dourada:</b> 4% de chance de render 2 unidades e XP em dobro.','<b>Prestígio:</b> ao plantar ou colher a mesma planta '+PTH.join(', ')+' vezes você sobe de prestígio (até 4). Cada nível reduz o tempo de crescimento e aumenta o lucro.'])
  +hNote('Categorias de plantas: folhosas, raízes, legumes, grãos, ervas, frutas, flores, especiais e mágicas. As mágicas são as últimas a liberar, custam muito e rendem muito.');
 }},
 {id:'trees',ic:'🌳',t:'Árvores',f:function(){
  return '<p>As árvores frutíferas ficam na aba <b>Árvores</b> da loja.</p>'
  +hUl(['Não precisam de canteiro: plante em qualquer quadrado livre.','São árvores em blocos, bem maiores que o personagem, com 5 estágios: muda, mudinha, jovem, florida e com frutos (cada espécie tem seu formato, folhas e frutos). Palmeiras como coco, tâmara e açaí são mais altas.','Ficam <b>para sempre</b>: depois de colher, a árvore <b>não volta a ser semente</b>. Ela fica florida, na penúltima fase, esperando o tempo para dar frutos de novo.','Cada colheita conta para o prestígio e as conquistas.','Para tirar uma árvore, toque nela e escolha remover (devolve metade do valor).'])
  +hNote('Árvores rendem mais por colheita que plantas comuns, mas demoram mais. Colmeias por perto polinizam e podem render frutos extras.');
 }},
 {id:'animals',ic:'🐾',t:'Animais e construções',f:function(){
  var h='<p>Compre animais na aba <b>Animais</b> da loja. Cada um produz sozinho de tempos em tempos. Quando houver um balão, toque no animal para coletar.</p><table class="htbl"><tr><th>Animal</th><th>Produz</th><th>A cada</th><th>Nível</th></tr>';
  Object.keys(ANIMALS).forEach(function(k){var a=ANIMALS[k];h+='<tr><td>'+pvimg(k,a.e,26)+' '+a.n+'</td><td>'+a.prod+' '+a.pn+'</td><td>'+fmtDur(a.time)+'</td><td>'+a.lvl+'</td></tr>'});
  h+='</table><p><b>Moradias:</b> os animais podem viver soltos, mas rendem mais dentro da construção certa.</p><table class="htbl"><tr><th>Construção</th><th>Abriga</th><th>Cabem</th><th>Rende</th></tr>';
  Object.keys(BLD).forEach(function(k){var b=BLD[k];h+='<tr><td>'+pvimg(k,DECO[k].e,26)+' '+DECO[k].n+'</td><td>'+b.houses+'</td><td>'+b.cap.join('/')+'</td><td>+'+b.mult.map(function(m){return Math.round((m-1)*100)}).join('/')+'%</td></tr>'});
  return h+'</table>'+hNote('Toque numa construção para ver quem mora nela e melhorar o nível (cabem mais animais e rende mais). A aparência muda a cada nível: o galinheiro, o chiqueiro e o celeiro ganham telhado, cercas, silo e outros detalhes. Na loja, os cartões de animais e construções mostram uma prévia de como o modelo fica no mapa.');
 }},
 {id:'barn',ic:'📦',t:'Galpão e estoque',f:function(){
  return '<p>O <b>Galpão</b> (nível '+hLv('galpao')+') guarda tudo o que você colhe e coleta.</p>'
  +hUl(['<b>Sem galpão</b>, cada colheita vira Koins na hora. <b>Com galpão</b>, vai para o estoque e você decide quando vender.','Depois de comprar o galpão, o ícone dele no canto da tela (ao lado da pá) abre o menu sem precisar tocar na construção. Antes de comprar, o ícone fica apagado.','No menu, use as abas laterais (<b>Tudo, Plantas, Animais, Processados</b>): escolha um item e venda 1, 10 ou todos. Só aparecem os itens que você tem.','A aba <b>Itens</b> guarda casas, decorações e construções vazias para tirar do mapa e colocar de novo depois.','As receitas das oficinas e os pedidos dos visitantes usam o que está no estoque.'])
  +hFlow(['🌽','&rarr;','📦','&rarr;','🪙']);
 }},
 {id:'workshops',ic:'⚙️',t:'Oficinas e receitas',f:function(){
  var h='<p>As oficinas transformam o estoque em produtos que valem muito mais. Você precisa de um galpão.</p><table class="htbl"><tr><th>Oficina</th><th>Nível</th><th>Receitas</th></tr>';
  ['moinho','padaria','queijaria','composteira','peixaria'].forEach(function(k){h+='<tr><td>'+pvimg(k,DECO[k].e,26)+' '+DECO[k].n+'</td><td>'+hLv(k)+'</td><td>'+REC.filter(function(r){return r.b===k}).length+'</td></tr>'});
  return h+'</table>'+hFlow(['🌽','⚙️','🌾','🥖','🍞'])
  +hUl(['Toque na oficina e em <b>Produzir</b>. Escolha a receita: os ingredientes saem do estoque.','Cada oficina faz '+wsMax({})+' coisas ao mesmo tempo no nível 1. Evoluir para o nível 2 e para o nível 3 dá +2 vagas cada (até '+wsMax({lv:3})+').','Quando um item fica pronto aparece um balão: toque na oficina para coletar para o galpão e ganhar XP.','Uma oficina parada que já tem ingredientes para alguma receita mostra um balão <b>Zzz</b>: é o aviso de que dá para produzir.','As receitas que você consegue fazer agora aparecem primeiro.','Produtos podem virar ingredientes de outras receitas (a farinha vira pão, por exemplo).','Você pode ter mais de uma oficina do mesmo tipo, conforme o nível.']);
 }},
 {id:'bees',ic:'🐝',t:'Apiário e mel',f:function(){
  return '<p>A <b>Colmeia</b> (nível '+hLv('colmeia')+') fica na aba Construções da loja. Ocupa 1 quadrado e produz <b>mel a cada '+fmtDur(HIVET)+'</b>.</p>'
  +hUl(['Quando houver um balão 🍯, toque na colmeia para coletar. Antes disso, o toque mostra as informações.','Você pode ter '+hiveAllowed()+' colmeias agora; o limite sobe nos níveis '+HLIM.join(', ')+'. Cada colmeia nova custa um pouco mais.','Cada coleta tem chance de render também <b>cera</b> (35%) e <b>geleia real</b> (5%).'])
  +'<p><b>O tipo de mel depende das plantas num raio de 3 quadrados:</b></p><table class="htbl"><tr><th>Plantas por perto</th><th>Mel</th><th>Valor</th></tr><tr><td>Nada especial</td><td>🍯 Silvestre</td><td>'+PROD.mel_silvestre.sell+'</td></tr><tr><td>3 ou mais flores</td><td>🌼 De flores</td><td>'+PROD.mel_flores.sell+'</td></tr><tr><td>3 ou mais frutas ou árvores</td><td>🍊 De pomar</td><td>'+PROD.mel_pomar.sell+'</td></tr><tr><td>2 ou mais plantas mágicas</td><td>✨ Mágico</td><td>'+PROD.mel_magico.sell+'</td></tr></table>'
  +'<p><b>Polinização:</b> plantas dentro do raio crescem <b>10% mais rápido</b> por colmeia (até 25%). Flores, frutas, árvores e plantas mágicas ainda têm chance de render <b>1 unidade extra</b> na colheita.</p>'
  +hNote('Mel, cera e geleia real vão para o galpão e entram em receitas da padaria, da queijaria e do moinho. A geleia real também é ingrediente do elixir mágico.');
 }},
 {id:'fert',ic:'♻️',t:'Composteira e adubos',f:function(){
  var h='<p>A <b>Composteira</b> (nível '+hLv('composteira')+') produz fertilizantes. Cada planta aceita <b>um adubo por ciclo</b>.</p><table class="htbl"><tr><th>Adubo</th><th>Efeito</th><th>Loja</th></tr>';
  FERT.forEach(function(f){var F=FBUY[f];h+='<tr><td>'+PROD[f].e+' '+PROD[f].n+'</td><td>'+FERTD[f]+'</td><td>🪙 '+F.p+' · '+F.lim+'/dia · nível '+F.lvl+'</td></tr>'});
  h+='</table>';
  return h+hDock('fertbtn')
  +hUl(['<b>Como usar:</b> toque no <b>saco de adubo</b>, escolha o adubo e toque ou arraste sobre as plantas que estão crescendo.','Plantas adubadas ganham um <b>brilho no chão</b>: verde-limão (simples), laranja (rico), dourado e roxo (elixir).','Você pode <b>produzir</b> adubos na Composteira com colheitas, produtos de animais, mel e geleia real, ou <b>comprar</b> lá mesmo, com limite por dia.','Os adubos caros valem mais a pena em plantas caras do fim do jogo.']);
 }},
 {id:'quests',ic:'📜',t:'Missões e conquistas',f:function(){
  return hTop('questbtn')+'<p>A janela de Missões tem três abas: <b>📜 Missões</b> (as missões dos NPCs da praça), <b>☀️ Hoje</b> (missões do dia, Baú do dia e Meta da semana) e <b>📅 Check-in</b>.</p><p><b>Missões dos NPCs:</b> converse com os moradores na praça para pegar missões. Quando terminar, volte até eles para entregar e receber o prêmio.</p><p><b>Missões diárias (aba ☀️ Hoje):</b> todo dia você recebe 3 missões (4 a partir do nível 5), como colher, plantar uma planta específica, ganhar Koins ou coletar de animais. Complete e toque em <b>Resgatar</b> para ganhar Koins e XP. Se esquecer de resgatar uma missão completa, ela é creditada sozinha na virada do dia. Ao resgatar todas, abra o <b>🎁 Baú do dia</b>: uma roleta gira e sorteia um prêmio (Koins são o mais comum; também podem sair adubos, plantas, decorações, roupas e, raramente, PKoin).</p>'
  +'<p><b>Meta da semana:</b> uma meta maior (colher, plantar, ganhar Koins, coletar de animais ou produzir nas oficinas) que reinicia toda segunda-feira e dá um baú com Koins, XP e adubos.</p>'
  +'<p><b>Check-in (aba 📅 Check-in):</b> um calendário do mês com um prêmio por dia (Koins, adubos e, a cada 7 check-ins no mês, uma roupa; o prêmio cresce conforme você faz check-in em sequência). Toque em um dia para ver o prêmio e faça o check-in todo dia: dias perdidos não podem ser resgatados. Em cada mês o calendário recomeça.</p>'
  +hTop('achbtn')+'<p><b>Conquistas (🏆):</b> têm três abas. O seu perfil fica no cartão com a sua foto e o nível, no canto da tela: lá estão a aba <b>Perfil</b> (seus números e até <b>5 insígnias favoritas</b> para exibir) e a aba <b>Pesca</b>.</p>'
  +hUl(['<b>Conquistas:</b> metas gerais (plantar, colher, produzir, construir, criar animais, colmeias, adubar...) com vários níveis e recompensas.','<b>Insígnias:</b> uma série de medalhas para <b>cada planta</b> e cada categoria, com Koins e XP ao completar.','<b>Coleção:</b> o registro de tudo o que você já descobriu no jogo.']);
 }},
 {id:'encyc',ic:'📖',t:'Enciclopédia',f:function(){
  var P=encPages(),T=encTotals(P);
  return '<p>No troféu 🏆, a aba <b>Enciclopédia</b> registra tudo o que você já descobriu: plantas, animais e seus produtos, itens de cada oficina e do apiário, construções, decorações e roupas.</p>'
  +hUl(['Itens que você ainda não tem aparecem como silhueta <b>???</b>.','Cada página completa dá <b>Koins, XP</b> e, nas maiores, adubos.','Os <b>marcos gerais</b> de 25%, 50%, 75% e 100% dão prêmios maiores.','Hoje são <b>'+P.length+' páginas</b> e <b>'+T.t+' itens</b>; novas plantas, receitas e roupas entram sozinhas.'])
  +hNote('Você está em '+T.pct+'% ('+T.h+'/'+T.t+').');
 }},
 {id:'shop',ic:'🛒',t:'Loja, níveis e terreno',f:function(){
  var nx=COSTS[S.exp+1];
  return hDock('shopbtn')+'<p>A loja tem estas abas: '+TABS.map(function(t){return t[1]}).join(' · ')+'.</p>'
  +hUl(['Itens bloqueados mostram o nível que os libera. Plantas e árvores têm busca.','Na aba <b>Roupas</b>: <b>Conjuntos</b> vende um visual completo com desconto; <b>Cabelo</b> e <b>Rosto</b> são gratuitos; as outras subabas separam as peças por tipo.','Abaixo dos Koins fica o <b>PKoin</b> (ícone de cédula verde com um K). Por enquanto ele ainda não tem função.','Animais, construções, casas e decorações mostram uma prévia do modelo real no cartão, como as árvores.','Na aba <b>Decoração</b> há subabas: <b>Flores</b> (flores do campo, girassóis, margaridas, tulipas, lavanda e roseira), <b>Árvores</b> (árvore, pinheiro e cerejeira), <b>Espantalhos</b> (clássico, abóbora e fazendeiro) e <b>Fazenda</b> (cerca, banco, poço, feno, carrinho de mão, barris, caixotes, lenha, abóboras, caixa de correio, placa, bebedouro, mesa de piquenique, fonte e lampião). Flores, banco e abóboras dá para atravessar; o resto bloqueia a passagem. Cerejeira, mesa de piquenique e fonte exigem nível. A mesa de piquenique e a fonte ocupam 2×2 quadrados.','O <b>poço</b>, a <b>fonte de pedra</b> e o <b>bebedouro</b> têm animação própria (balde e manivela, jatos, gotas e ondas na água). É só olhar; dá para desligar em Ajustes, em Água animada.','Flores, árvores e espantalhos decorativos balançam ao vento, mais forte quando chove, e o <b>lampião</b> tem chama que pisca e ilumina o chão à noite. Dá para desligar em Ajustes, em Vento nas plantas e Chama do lampião.','Na aba <b>Terreno</b> você pinta pisos arrastando o dedo e expande a fazenda escolhendo o lado, com prévia no mapa'+(nx?' (próxima expansão: nível '+nx.lvl+', por '+nx.gold+' Koins)':' (tamanho máximo atingido)')+'.','Toque em qualquer construção ou decoração no mapa para <b>girar, mover, guardar ou vender</b> (vender devolve metade do valor).','Roupas mudam o visual do personagem; a prévia "Seu visual" gira e anda para você ver a combinação. Óculos têm espaço próprio.','Na aba Roupas, o bloco <b>Cabelo e rosto</b> deixa você escolher de graça o penteado (12 opções), a cor do cabelo (9 cores) e o bigode (3 estilos).'])
  +hNote('Cada nível pede mais XP que o anterior. Fique de olho nos itens novos que aparecem quando você sobe.');
 }},
 {id:'controls',ic:'🎮',t:'Controles e configurações',f:function(){
  return '<table class="htbl"><tr><th>Ação</th><th>Celular</th><th>Computador</th></tr><tr><td>Mover o personagem</td><td>Tocar no chão</td><td>Clicar, setas ou WASD</td></tr><tr><td>Mover o mapa</td><td>Arrastar</td><td>Arrastar</td></tr><tr><td>Zoom</td><td>Pinça</td><td>Roda do mouse</td></tr><tr><td>Girar a visão</td><td>—</td><td>Teclas Q e E</td></tr><tr><td>Girar item ao posicionar</td><td>Botão ↻</td><td>Tecla R</td></tr><tr><td>Cancelar um modo</td><td>Tocar no botão ativo</td><td>Esc</td></tr></table>'
  +'<p><b>⚙️ Configurações:</b></p>'+hUl(['Dia e noite, chuva, capim e flores, folhas ao vento, vaga-lumes, água animada, vento nas plantas, chama do lampião, plantações em voxel, vibração e efeitos podem ser ligados e desligados. Cada efeito novo tem o seu interruptor, caso o jogo fique pesado no seu aparelho.','Aba <b>Som</b>: volume geral, colheita, animais e música, música de fundo ligada/desligada e modo mudo.','<b>Efeitos de recompensa:</b> números de Koins e XP subindo, estrelas e Koins voando, confete ao resgatar prêmios. Pode desligar se o jogo ficar pesado.','<b>Minimapa:</b> amarelo = colheita pronta, rosa = animal com produto, laranja = colmeia com mel, azul = cliente.'])+hDock('setbtn');
 }},
 {id:'news',ic:'🆕',t:'Novidades',f:function(){
  var days=[],by={};
  HELP_NEW.forEach(function(n){if(!by[n.d]){by[n.d]=[];days.push(n.d)}by[n.d].push(n)});
  return '<p>Toque no dia para ver tudo o que foi atualizado nele.</p>'+days.map(function(d,i){
   var L=by[d],tot=L.reduce(function(a,n){return a+n.t.length},0);
   return '<details class="hday"'+(i===0?' open':'')+'><summary><b>📅 '+d+'</b><span>'+L.length+(L.length===1?' atualização':' atualizações')+' · '+tot+' novidades</span></summary>'
    +L.map(function(n){return '<div class="hnote">'+hUl(n.t)+'</div>'}).join('')+'</details>'}).join('');
 }}
];
var TUTS=[
 ['Mexa o personagem','Toque no chão (ou use as setas / WASD) para andar até perto dos canteiros marrons. A seta mostra onde eles estão.'],
 ['Plante algo','Toque num canteiro vazio e escolha uma semente. A cenoura é barata e cresce rápido.'],
 ['Colha','Toque no canteiro para ver quanto falta. Quando estiver pronto, toque nele de novo para colher e ganhar Koins e XP.'],
 ['Abra a loja','Toque no botão <b>Loja</b>. O que você já pode comprar aparece primeiro, com borda verde.'],
 ['Ajuda sempre à mão','Toque no ❓ (canto inferior esquerdo) quando tiver dúvida. Ali tem todos os assuntos e as novidades do jogo.']];
var TX0=0,TY0=0;
function tutShow(){
  var el=document.getElementById('tut');if(!el)return;
  var t=S.tut;if(typeof t!=='number'||t>=TUTS.length||!S.fn||!S.g){el.hidden=true;return}
  if(t===0){TX0=S.px;TY0=S.py}
  var d='';for(var i=0;i<TUTS.length;i++)d+='<i class="'+(i<t?'dn':(i===t?'on':''))+'"></i>';
  el.innerHTML='<b class="tt">Tutorial '+(t+1)+'/'+TUTS.length+' · '+TUTS[t][0]+'</b>'+TUTS[t][1]+'<div class="tr"><span class="dots">'+d+'</span><button id="tutskip">Pular tutorial</button></div>';
  el.hidden=false;document.getElementById('tutskip').onclick=function(){S.tut='done';save();el.hidden=true;say('Tutorial pulado. Você pode rever em Ajuda > Primeiros passos.')};
}
function tutAdv(n){
  if(typeof S.tut!=='number'||(S.tut!==n&&!(n<=2&&S.tut<n)))return;
  S.tut=n+1;save();
  var el=document.getElementById('tut');
  if(S.tut>=TUTS.length){S.tut='done';save();if(el)el.hidden=true;say('🎉 Tutorial completo! Boa sorte na fazenda.');return}
  tutShow();if(el){el.classList.remove('ok');void el.offsetWidth;el.classList.add('ok')}
}
setInterval(function(){
  try{
    var mk=document.getElementById('tutmk');
    var t=S.tut,show=typeof t==='number'&&t<=2&&S.fn&&S.g&&!VISIT&&document.getElementById('modal').hidden&&document.getElementById('menu').hidden;
    var pl=null;
    if(show){S.plots.forEach(function(p){if(pl)return;if(t<2&&!p.c)pl=p;if(t===2&&p.c)pl=p});if(!pl&&S.plots.length)pl=S.plots[0]}
    if(!show||!pl){if(mk)mk.hidden=true;return}
    if(!mk){mk=document.createElement('div');mk.id='tutmk';mk.innerHTML='<span>⬇</span><i></i>';document.body.appendChild(mk)}
    var q=w2s(pl.x+.5,0,pl.y+.5);mk.style.left=q.x+'px';mk.style.top=q.y+'px';mk.hidden=false;
  }catch(e){}
},120);
function tutRestart(){S.tut=0;save();document.getElementById('modal').hidden=true;tutShow()}
function openHelp(id){
  if(id==='home'||id==='start')tutAdv(4);
  var unread=(S.helpV||0)<HELP_VER;HELPCUR=id||'home';S.helpV=HELP_VER;save();helpBadge();
  var h='<div class="hb">';
  if(HELPCUR==='home'){
    var HD={start:'Botões, canteiros e a primeira colheita',controls:'Toques, teclas e opções do jogo',plant:'Sementes, fases e colheita',trees:'Árvores e seus frutos',animals:'Raças, construções e produtos',barn:'Estoque e venda de itens',bees:'Colmeias, mel e polinização',workshops:'Filas de produção e receitas',fert:'Composteira e tipos de adubo',orders:'Clientes e entregas',quests:'Missões, jornada e conquistas',encyc:'Registro e marcos da coleção',shop:'Compras, níveis e expansão'};
    var HI={};HELPT.forEach(function(x){HI[x.id]=x});
    function ht(id){var x=HI[id];return x?'<button class="htop" data-h="'+id+'"><i>'+x.ic+'</i><span>'+x.t+'<small>'+(HD[id]||'')+'</small></span></button>':''}
    var nw=HELP_NEW[0];
    h+=ic2({ic:'<span>❓</span>',name:'Como jogar',tags:[HELPT.length+' assuntos','v'+HELP_VER],extra:'<div class="ic2s">Esta ajuda se atualiza quando o jogo ganha novidades</div>'});
    h+='<button class="htop big hnews" data-h="news"><i>🆕</i><span>Novidades<small>Atualizado em '+nw.d+' · versão '+HELP_VER+'</small></span>'+(unread?'<u class="hnw">NOVO</u>':'')+'</button>';
    [['🚀 Comece por aqui',['start','controls']],['🌾 Fazenda',['plant','trees','animals','barn','bees']],['🏭 Produção',['workshops','fert']],['📈 Progresso',['quests','encyc','shop']]].forEach(function(g){
      h+='<div class="pfh gsh">'+g[0]+'</div><div class="hgrid">'+g[1].map(ht).join('')+'</div>'});
    h+='<div style="margin-top:10px"><button class="act" id="tutredo" style="width:100%">🎓 Rever o mini tutorial</button></div>';
  }else{
    var i=HELPT.map(function(x){return x.id}).indexOf(HELPCUR),T=HELPT[i];
    h+='<div style="display:flex;gap:6px;margin-bottom:6px"><button class="act" data-h="home" style="width:auto;padding:4px 12px">&larr; Tópicos</button></div>'+ic2({ic:'<span>'+T.ic+'</span>',name:T.t,tags:[(i+1)+' de '+HELPT.length]})+'<div style="height:8px"></div>'+T.f()
     ;
  }
  h+='</div>';
  showModal('',h,[]);document.getElementById('modal').classList.add('w');
  var tr=document.getElementById('tutredo');if(tr)tr.onclick=tutRestart;
  document.querySelectorAll('#mb [data-h]').forEach(function(b){b.onclick=function(){openHelp(b.getAttribute('data-h'));var bx=document.querySelector('#modal .mbox');if(bx)bx.scrollTop=0;var mb=document.getElementById('mb');if(mb)mb.scrollTop=0}});
}
document.getElementById('helpbtn').onclick=function(){document.getElementById('shop').hidden=true;openHelp('home')};

document.getElementById('questbtn').onclick=openQuests;
document.getElementById('mx').onclick=function(){document.getElementById('modal').hidden=true};
var seedSel=null;
function setSeed(id){
  seedSel=id;if(id)S.lastSeed=id;var sc=document.getElementById('seedcur');
  if(id)sc.innerHTML=cicon(id,40);else sc.style.display='none';
  hud();
}
