
var ERRT=0;
function reportErr(e){
  try{console.error(e)}catch(_){}
  var now=Date.now();if(now-ERRT<4000)return;ERRT=now;
  try{
    var b=document.getElementById('errbar');
    if(!b){b=document.createElement('div');b.id='errbar';b.style.cssText='position:fixed;z-index:99;left:8px;right:8px;top:8px;background:#7a1f1f;color:#fff;font:600 12px sans-serif;padding:6px 10px;border-radius:10px;opacity:.95;word-break:break-word';b.onclick=function(){b.hidden=true};document.body.appendChild(b)}
    var st=((e&&e.stack)||'').split('\n').slice(0,2).join(' ');
    b.textContent='⚠️ Erro: '+((e&&e.message)||e)+' '+st.slice(0,160)+' (toque para fechar)';b.hidden=false;
  }catch(_){}
}
window.addEventListener('error',function(ev){reportErr(ev.error||ev.message)});
var PSPR={"empty": "@@IMG:empty.webp@@"};
/* jornada: missões de progressão até o nível 30 */
function pgVar(){return CROPS.filter(function(c){return S.pr&&S.pr[c.id]>0}).length}
function pgHas(l){return function(){return l.reduce(function(n,k){return n+bldCount(k)},0)}}
var PGM=[
 {id:'p1',l:1,e:'🥕',t:'Primeira colheita',d:'Plante e colha 10 plantas',tg:10,g:function(){return S.st.harv||0},r:{c:80,xp:20,items:[['p:adubo_simples',2]]}},
 {id:'p2',l:1,e:'🌱',t:'Horta maior',d:'Tenha 4 canteiros para plantar mais',tg:4,g:function(){return S.plots.length},r:{c:120,xp:25}},
 {id:'p3',l:2,e:'🏠',t:'Sua casa',d:'Construa uma casa na loja, em Decoração › Casas',tg:1,g:pgHas(['casa','casacampo','casagrande']),r:{c:200,xp:40}},
 {id:'p4',l:2,e:'🛖',t:'Galinheiro',d:'Construa um galinheiro para criar animais',tg:1,g:pgHas(['galinheiro']),r:{c:350,xp:50}},
 {id:'p5',l:2,e:'🐔',t:'Galinhas',d:'Compre 3 galinhas e colete os ovos',tg:3,g:function(){return (S.st.abk&&S.st.abk.galinha)||0},r:{c:300,xp:60,items:[['p:adubo_simples',2]]}},
 {id:'p6',l:3,e:'💰',t:'Primeiros lucros',d:'Ganhe 1.000 Koins no total',tg:1000,g:function(){return S.st.earned||0},r:{c:250,xp:60}},
 {id:'p7',l:4,e:'🐷',t:'Porcos',d:'Construa um chiqueiro e compre 2 porcos',tg:2,g:function(){return (S.st.abk&&S.st.abk.porco)||0},r:{c:500,xp:80}},
 {id:'p9',l:5,e:'🏡',t:'Casa de campo',d:'Construa uma casa de campo',tg:1,g:pgHas(['casacampo']),r:{c:600,xp:100,cloth:'next'}},
 {id:'p10',l:5,e:'🐄',t:'Vacas',d:'Construa um celeiro e compre 2 vacas',tg:2,g:function(){return (S.st.abk&&S.st.abk.vaca)||0},r:{c:800,xp:120}},
 {id:'p11',l:5,e:'🗺️',t:'Mais terra',d:'Expanda a fazenda 1 vez (Loja, Terreno)',tg:1,g:function(){return S.exp||0},r:{c:700,xp:100,items:[['p:adubo_rico',1]]}},
 {id:'p12',l:6,e:'📅',t:'Constância',d:'Faça check-in 5 vezes',tg:5,g:function(){return Math.max(S.st.ci||0,(S.lg&&S.lg.best)||0)},r:{c:600,xp:100,items:[['p:adubo_rico',1]]}},
 {id:'p13',l:7,e:'🧺',t:'Safra grande',d:'Colha 500 plantas',tg:500,g:function(){return S.st.harv||0},r:{c:1000,xp:200,items:[['p:adubo_rico',2]]}},
 {id:'p14',l:8,e:'🐑',t:'Ovelhas',d:'Compre 2 ovelhas para produzir lã',tg:2,g:function(){return (S.st.abk&&S.st.abk.ovelha)||0},r:{c:1500,xp:220}},
 {id:'p15',l:8,e:'🏘️',t:'Casa grande',d:'Construa uma casa grande',tg:1,g:pgHas(['casagrande']),r:{c:1800,xp:250,cloth:'next'}},
 {id:'p16',l:9,e:'🐝',t:'Apicultor',d:'Compre uma colmeia e colete mel',tg:1,g:function(){return S.st.hb||0},r:{c:1500,xp:200}},
 {id:'p17',l:10,e:'📦',t:'Galpão',d:'Construa o galpão para guardar a colheita',tg:1,g:pgHas(['galpao']),r:{c:2500,xp:400,items:[['p:adubo_rico',2]]}},
 {id:'p18',l:10,e:'🗺️',t:'Fazenda crescendo',d:'Expanda a fazenda 2 vezes',tg:2,g:function(){return S.exp||0},r:{c:2000,xp:300}},
 {id:'p8',l:10,e:'🧑‍🌾',t:'Bom fornecedor',d:'Entregue 3 pedidos de clientes',tg:3,g:function(){return S.st.ordn||0},r:{c:400,xp:80,items:[['p:adubo_simples',3]]}},
 {id:'p19',l:11,e:'⚙️',t:'Moinho',d:'Construa um moinho para processar grãos',tg:1,g:pgHas(['moinho']),r:{c:3000,xp:400}},
 {id:'p20',l:12,e:'🏭',t:'Produção',d:'Produza 10 itens nas oficinas',tg:10,g:function(){return S.st.cr||0},r:{c:2500,xp:400,items:[['p:adubo_rico',2]]}},
 {id:'p21',l:13,e:'🥖',t:'Padaria',d:'Construa uma padaria',tg:1,g:pgHas(['padaria']),r:{c:4000,xp:500}},
 {id:'p22',l:14,e:'📚',t:'Colecionador',d:'Plante 30 variedades diferentes',tg:30,g:pgVar,r:{c:3500,xp:500,cloth:'next'}},
 {id:'p23',l:15,e:'🧀',t:'Queijaria',d:'Construa uma queijaria',tg:1,g:pgHas(['queijaria']),r:{c:5000,xp:600}},
 {id:'p24',l:16,e:'🪱',t:'Mão verde',d:'Adube plantas 100 vezes',tg:100,g:function(){return S.st.fz||0},r:{c:4000,xp:600,items:[['p:adubo_dourado',1]]}},
 {id:'p25',l:17,e:'♻️',t:'Composteira',d:'Construa uma composteira',tg:1,g:pgHas(['composteira']),r:{c:6000,xp:700}},
 {id:'p26',l:18,e:'💰',t:'Fortuna',d:'Ganhe 50.000 Koins no total',tg:50000,g:function(){return S.st.earned||0},r:{c:6000,xp:800,items:[['p:adubo_dourado',1]]}},
 {id:'p27',l:20,e:'🗺️',t:'Terras amplas',d:'Expanda a fazenda 4 vezes',tg:4,g:function(){return S.exp||0},r:{c:8000,xp:1000}},
 {id:'p28',l:22,e:'🧺',t:'Grande safra',d:'Colha 5.000 plantas',tg:5000,g:function(){return S.st.harv||0},r:{c:10000,xp:1200,items:[['p:adubo_dourado',2]],cloth:'next'}},
 {id:'p29',l:25,e:'🔬',t:'Botânico',d:'Plante 75 variedades diferentes',tg:75,g:pgVar,r:{c:15000,xp:1800,items:[['p:adubo_dourado',2]]}},
 {id:'p30',l:28,e:'👑',t:'Mestre da Fazenda',d:'Alcance o nível 30',tg:30,g:function(){return level().l},r:{c:30000,xp:0,pk:5,items:[['p:adubo_dourado',3]],cloth:'next'}}
];
function pgClaimed(m){return !!(S.pg&&S.pg.c&&S.pg.c[m.id])}
function pgSt(m){var L=level().l,n=Math.min(m.tg,m.g()),lk=L<m.l;return{n:n,pct:Math.round(n/m.tg*100),lk:lk,ok:!lk&&n>=m.tg,cl:pgClaimed(m)}}
function pgCur(){return PGM.filter(function(m){return !pgClaimed(m)})[0]||null}
function pgDone(){return !pgCur()}
function pgReady(){return 0}
function pgReadyOld(){var m=pgCur();return m&&level().l>=m.l&&m.g()>=m.tg?1:0}
function pgRw(r){var a=['🪙 '+NF(r.c)];if(r.xp)a.push('⭐ '+r.xp);(r.items||[]).forEach(function(it){a.push(PROD[it[0].slice(2)].e+'×'+it[1])});if(r.cloth)a.push('👕');if(r.pk)a.push('💵 '+r.pk);return a.join(' · ')}
function pgCard(m,wide){
  var st=pgSt(m),cls='quest qc pg'+(st.cl?' claimed':st.ok?' ok':st.lk?' lk':'')+(wide?' qw':'');
  var bar='<div class="apb"><i style="width:'+st.pct+'%"></i><span>'+NF(st.n)+'/'+NF(m.tg)+'</span></div>';
  var tail=st.cl?'<div class="ap">✅ Resgatada</div>':st.ok?'<button class="act" data-pg="'+m.id+'">Resgatar</button>':st.lk?'<div class="pgl">🔒 Nível '+m.l+'</div>':'';
  var inner=wide?'<div class="qi">'+m.e+'</div><div class="qm"><div class="qn">'+esc(m.t)+'</div><div class="qd">'+esc(m.d)+'</div><div class="qr">'+pgRw(m.r)+'</div></div>'+bar+tail
    :'<div class="qi">'+m.e+'</div><div class="qn">'+esc(m.t)+'</div><div class="qd">'+esc(m.d)+'</div>'+bar+'<div class="qr">'+pgRw(m.r)+'</div>'+tail;
  return '<div class="'+cls+'"'+(wide?' style="grid-column:span 3"':'')+'>'+inner+'</div>';
}
function pgClaim(id){
  var m=pgCur();if(!m||m.id!==id)return;var st=pgSt(m);if(!st.ok||st.cl)return;
  if(SV.on)return SV.pgClaim(m);
  S.pg=S.pg||{c:{}};S.pg.c[id]=1;
  var r={c:m.r.c,xp:m.r.xp,pk:m.r.pk,items:m.r.items,cloth:m.r.cloth==='next'?nextCloth():null};
  grantRew(r);var fin=pgDone();showRew(fin?'Jornada completa! Você é um Mestre da Fazenda!':'Missão concluída: '+m.t+'!',r,function(){if(fin)openQuests();else openProg()});
}
var W=14,H=10,KEY='mini-fazendinha-iso-v1',OLD='mini-fazendinha-mapa-v1',PLOT_COST=15;
var CROPS=[
 {id:'cenoura',e:'🥕',n:'Cenoura',cost:4,time:10,sell:8,xp:3,lvl:1},
 {id:'alface',e:'🥬',n:'Alface',cost:15,time:27,sell:30,xp:9,lvl:2},
 {id:'milho',e:'🌽',n:'Milho',cost:20,time:37,sell:41,xp:12,lvl:2},
 {id:'morango',e:'🍓',n:'Morango',cost:90,time:120,sell:180,xp:46,lvl:3},
 {id:'tomate',e:'🍅',n:'Tomate',cost:280,time:360,sell:570,xp:130,lvl:4},
 {id:'abobora',e:'🎃',n:'Abóbora',cost:1300,time:1560,sell:2700,xp:570,lvl:5},
 {id:'melancia',e:'🍉',n:'Melancia',cost:2600,time:2340,sell:5300,xp:920,lvl:9},
 {id:'girassol',e:'🌻',n:'Girassol',cost:5500,time:4200,sell:11000,xp:1700,lvl:13}
];