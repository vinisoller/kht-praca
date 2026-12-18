/* ---------- Mercado ligado ao servidor (quando o jogador está logado) ---------- */
var MKR={m:{o:[],box:{c:0,e:0,i:{}},tr:[],last:{},loaded:false},busy:null,inf:{},ack:null,err:''};
function mkRemote(){return !!(window.KHT&&KHT.on&&KHT.rpc&&!(typeof VISIT!=='undefined'&&VISIT))}
function mkUuid(){try{if(window.crypto&&crypto.randomUUID)return crypto.randomUUID()}catch(e){}return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)})}
var MKERR={preco:'O preço está fora da faixa permitida.',nivel:'O Mercado abre no nível '+MKMINLV+'.',limite:'Você atingiu o limite de ordens ativas.',cota:'Você atingiu a cota diária de negociação.',qtd:'Quantidade inválida.',item:'Esse item não é negociável.',lado:'Ordem inválida.',stock:'Você não tem essa quantidade no estoque.',rate:'Muitas ordens em pouco tempo. Espere um minuto.',coins:'Koins insuficientes.',login:'Entre na sua conta para negociar.','void':'Operação cancelada.'};
function mkErrMsg(r){return MKERR[r&&r.msg]||MKERR[r&&r.err]||(r&&r.err==='auth'?'Sua sessão expirou. Entre de novo.':'Sem conexão com o Mercado. Tente de novo.')}
function mkApplySnap(j){
  var o=(j.orders||[]).map(function(z){return{id:z.id,owner:z.me?'me':((z.n||'Fazendeiro')+'​'),side:z.s,key:z.k,qty:z.q,left:z.l,filled:z.f,got:z.g,price:z.p,t:z.t,exp:z.x,status:'open'}});
  var mine=(j.mine||[]).map(function(z){return{id:z.id,owner:'me',side:z.s,key:z.k,qty:z.q,left:z.l,filled:z.f,got:z.g,price:z.p,t:z.t,exp:z.x,status:z.st}});
  var b=j.box||{};
  MKR.m={o:o.concat(mine),box:{c:+b.c||0,e:+b.e||0,i:b.i||{}},tr:[],last:j.last||{},loaded:true};
}
function mkJDrop(req){S.mkj=(S.mkj||[]).filter(function(e){return e.req!==req})}
function mkRefundJ(e){S.inv=S.inv||{};if(e.side==='sell')S.inv[e.key]=(S.inv[e.key]||0)+e.qty;else S.coins+=e.qty*e.price}
/* operações que ficaram no meio (conexão caiu): confere no servidor e devolve o que foi reservado se nada aconteceu */
function mkResolveJ(){
  var p=Promise.resolve();
  (S.mkj||[]).filter(function(e){return !MKR.inf[e.req]}).forEach(function(e){
    p=p.then(function(){return KHT.rpc('mk_resolve',{p_req:e.req}).then(function(r){
      if(!r.ok)return;
      if(!r.j.found)mkRefundJ(e);
      mkJDrop(e.req);save();hud()})});
  });
  return p;
}
function mkApplyPend(p){
  S.mkdone=S.mkdone||[];var c=0,items={};
  if(S.mkdone.indexOf(p.req)<0){
    c=+p.c||0;items=p.i||{};
    S.coins+=c;S.st.earned+=(+p.e||0);S.inv=S.inv||{};
    Object.keys(items).forEach(function(k){S.inv[k]=(S.inv[k]||0)+items[k]});
    S.mkdone.push(p.req);if(S.mkdone.length>20)S.mkdone.shift();
    save();hud();
  }
  MKR.ack=p.req;
  return{c:c,i:items,fresh:c>0||Object.keys(items).length>0};
}
function mkDoClaim(){
  if(SV.on)return SV.call('mk_claim',{p_req:SV.uuid()}).then(function(j){
    if(!j||!j.ok||j.empty)return null;
    var c=+j.c||0,it=j.i||{};save();hud();
    return{c:c,i:it,fresh:c>0||Object.keys(it).length>0};
  });
  return KHT.rpc('mk_claim',{p_req:mkUuid()}).then(function(r){
    if(!r.ok||!r.j||r.j.empty)return null;
    return mkApplyPend(r.j);
  });
}
function mkSync(){
  if(!mkRemote())return Promise.resolve();
  if(MKR.busy)return MKR.busy;
  var p=(SV.on?Promise.resolve():mkResolveJ()).then(function(){return KHT.rpc('mk_snapshot',{p_ack:MKR.ack||null})}).then(function(r){
    if(!r.ok){MKR.err=r.err||'net';return}
    MKR.err='';MKR.ack=null;mkApplySnap(r.j);
    var pd=r.j.box&&r.j.box.pend;if(pd&&!SV.on)mkApplyPend(pd);
    mkBadge();
  }).then(function(){MKR.busy=null},function(){MKR.busy=null;MKR.err='net'});
  MKR.busy=p;return p;
}
function mkCheck(side,key,qty,price,ioc){
  if(level().l<MKMINLV)return 'O Mercado abre no nível '+MKMINLV+'.';
  if(!(qty>=1)||!(price>=1))return 'Informe quantidade e preço.';
  var b=mkBand(key);if(price<b.lo||price>b.hi)return 'O preço deve ficar entre 🪙 '+NF(b.lo)+' e 🪙 '+NF(b.hi)+'.';
  if(!ioc&&mkOpenMine().length>=mkMaxOrd())return 'Limite de '+mkMaxOrd()+' ordens ativas atingido.';
  if(side==='sell'){var have=(S.inv&&S.inv[key])||0;if(have<qty)return 'Você tem só '+have+' no estoque.'}
  else if(S.coins<qty*price)return 'Faltam 🪙 '+NF(qty*price-S.coins)+' Koins.';
  return '';
}
function mkFinish(res,key,side,price){
  return mkDoClaim().then(function(){return mkSync()}).then(function(){
    return{o:{id:res.id,side:side,key:key,price:price,left:res.left},filled:res.filled,left:res.left,got:res.got};
  });
}
function mkCreate(side,key,qty,price,ioc){
  if(!mkRemote())return mkCreateL(side,key,qty,price,ioc);
  qty=Math.floor(qty);price=Math.floor(price);
  var err=mkCheck(side,key,qty,price,ioc);if(err)return Promise.resolve({err:err});
  if(SV.on)return SV.call('mk_create',{p_req:SV.uuid(),p_side:side,p_item:key,p_qty:qty,p_price:price,p_ioc:!!ioc}).then(function(j){
    if(!j||!j.ok){var e=(j&&j.err)||'net';if(e==='net')SV.call('fm_get',{},true);save();hud();return{err:mkErrMsg({err:e})}}
    save();hud();return mkFinish(j,key,side,price);
  });
  var req=mkUuid(),ent={req:req,side:side,key:key,qty:qty,price:price,t:Date.now()};
  S.inv=S.inv||{};
  if(side==='sell')S.inv[key]-=qty;else S.coins-=qty*price;      /* reserva primeiro; o diário abaixo desfaz se o servidor não aceitar */
  (S.mkj=S.mkj||[]).push(ent);save();hud();MKR.inf[req]=1;
  return KHT.rpc('mk_create',{p_req:req,p_side:side,p_item:key,p_qty:qty,p_price:price,p_ioc:!!ioc}).then(function(r){
    if(r.ok){mkJDrop(req);delete MKR.inf[req];save();return mkFinish(r.j,key,side,price)}
    return KHT.rpc('mk_resolve',{p_req:req}).then(function(rr){
      delete MKR.inf[req];
      if(rr.ok&&rr.j.found){mkJDrop(req);save();return mkFinish(rr.j.result,key,side,price)}
      if(rr.ok){mkRefundJ(ent);mkJDrop(req);save();hud();return{err:mkErrMsg(r)}}
      return{err:'Sem conexão. Vamos conferir esta operação assim que a conexão voltar.'};
    });
  });
}
function mkCancel(id){
  if(!mkRemote())return mkCancelL(id);
  var o=mkS().o.filter(function(x){return x.id===id&&x.owner==='me'&&x.status==='open'})[0];if(!o)return Promise.resolve(null);
  return KHT.rpc('mk_cancel',{p_req:mkUuid(),p_id:id}).then(function(r){
    if(!r.ok)return{err:mkErrMsg(r)};
    return mkDoClaim().then(function(){return mkSync()}).then(function(){return r.j&&r.j.ok?{side:o.side,left:r.j.left,key:o.key,price:o.price}:null});
  });
}
function mkClaim(){
  if(!mkRemote())return mkClaimL();
  return mkDoClaim().then(function(r){return mkSync().then(function(){return r&&r.fresh?{c:r.c,i:r.i}:null})});
}
/* quem testou a versão simulada: devolve o que ficou reservado nela antes de passar ao Mercado real */
function mkMigrate(){
  var m=S.mkm;if(!m||!m.v)return;
  m.o.forEach(function(o){if(o.owner==='me'&&o.status==='open'&&o.left>0){S.inv=S.inv||{};if(o.side==='sell')S.inv[o.key]=(S.inv[o.key]||0)+o.left;else S.coins+=o.left*o.price}});
  var b=m.box||{};S.coins+=b.c||0;S.st.earned+=b.e||0;
  Object.keys(b.i||{}).forEach(function(k){S.inv=S.inv||{};S.inv[k]=(S.inv[k]||0)+b.i[k]});
  delete S.mkm;save();hud();
}
function mkNote(){
  if(mkRemote()){
    if(!MKR.m.loaded)return '<div class="mkmsg'+(MKR.err?' bad':'')+'">'+(MKR.err?'⚠ Sem conexão com o Mercado. Tentando de novo…':'⏳ Carregando o Mercado…')+'</div>';
    return MKR.err?'<div class="mkmsg bad">⚠ Sem conexão agora. Mostrando a última foto do Mercado.</div>':'';
  }
  return '<div class="mkmsg" style="background:#fff0c9;border-color:#e3cf9f;color:#6a4a1a">🧪 Mercado de demonstração: os outros jogadores são simulados. Entre na sua conta para negociar com jogadores de verdade.</div>';
}
function mkMsg(t,bad){MK.msg=t;MK.bad=!!bad}
function mkSlot(k,cls,ct,sub,px){return '<button type="button" class="slot mks'+cls+'" data-k="'+k+'" data-n="'+esc(stockName(k).toLowerCase())+'">'+stockIcon(k,px||36)+(ct?'<i class="ct">'+ct+'</i>':'')+'<span>'+esc(stockName(k))+'</span><small class="mkp">'+sub+'</small></button>'}
function mkChips(){
  var C=[['a','Tudo'],['p','🌱 Plantas'],['n','🐾 Animais'],['r','🍞 Processados']],h='<div class="mkbar">';
  C.forEach(function(c){h+='<button type="button" class="mkc'+(MK.cat===c[0]?' on':'')+'" data-mc="'+c[0]+'">'+c[1]+'</button>'});
  return h+'<input class="mkq" id="mkq" type="search" placeholder="🔎 Buscar…" aria-label="Buscar produto" value="'+esc(MK.q||'')+'"></div>';
}
function mkPgr(np){return np>1?'<div class="mkpg"><button type="button" data-pg="-1" aria-label="Página anterior"'+(MK.pg<=0?' disabled':'')+'>◀</button><span>Página '+(MK.pg+1)+' de '+np+'</span><button type="button" data-pg="1" aria-label="Próxima página"'+(MK.pg>=np-1?' disabled':'')+'>▶</button></div>':''}
function mkBrowse(){
  var qq=(MK.q||'').trim().toLowerCase(),keys=mkAllKeys().filter(function(k){return (MK.cat==='a'||mkCatOf(k)===MK.cat)&&(!qq||stockName(k).toLowerCase().indexOf(qq)>=0)}),rows=[],pmin=+MK.pmin||0,pmax=+MK.pmax||0;
  keys.forEach(function(k){
    var as=mkBook(k,'sell').filter(function(o){return o.owner!=='me'}),bs=mkBook(k,'buy').filter(function(o){return o.owner!=='me'});
    if(!as.length&&!bs.length&&!MK.all)return;
    var u=0;as.forEach(function(o){u+=o.left});var low=as.length?as[0].price:0;
    if(pmin&&(!low||low<pmin))return;
    if(pmax&&low&&low>pmax)return;
    if(MK.afford&&(!low||low>S.coins))return;
    rows.push({k:k,u:u,low:low,bid:bs.length?bs[0].price:0,na:as.length,nb:bs.length});
  });
  var so=MK.sort||'n';
  rows.sort(function(x,y){
    if(so==='p')return (x.low||1e15)-(y.low||1e15);
    if(so==='h')return (y.low||-1)-(x.low||-1);
    if(so==='u')return y.u-x.u;
    return stockName(x.k).localeCompare(stockName(y.k),'pt');
  });
  var PS=12,np=Math.max(1,Math.ceil(rows.length/PS));MK.pg=Math.min(Math.max(0,MK.pg||0),np-1);
  var gh='',tot=rows.length;rows=rows.slice(MK.pg*PS,MK.pg*PS+PS);
  rows.forEach(function(r){
    gh+='<button type="button" class="mkit mks'+(MK.sel===r.k?' sel':'')+((!r.na&&!r.nb)?' z':'')+'" data-k="'+r.k+'" data-n="'+esc(stockName(r.k).toLowerCase())+'"><span class="mki2">'+stockIcon(r.k,36)+'</span><span class="mkn2"><b>'+esc(stockName(r.k))+'</b><small>'+(r.na?r.na+' anúncio'+(r.na>1?'s':'')+' · '+NF(r.u)+' un.':(r.nb?'só pedidos de compra':'sem ofertas'))+'</small><span class="mkpx">'+(r.low?'🪙 '+NF(r.low):(r.bid?'<i>PROCURAM</i>🪙 '+NF(r.bid):'—'))+'</span></span></button>';
  });
  var C=[['a','Tudo'],['p','🌱 Plantas'],['n','🐾 Animais'],['r','🍞 Processados']],ch='';
  C.forEach(function(c){ch+='<button type="button" class="mkcat'+(MK.cat===c[0]?' on':'')+'" data-mc="'+c[0]+'">'+c[1]+'</button>'});
  var SO=[['n','Nome (A–Z)'],['p','Menor preço'],['h','Maior preço'],['u','Mais unidades']],so2='';
  SO.forEach(function(o){so2+='<option value="'+o[0]+'"'+(so===o[0]?' selected':'')+'>'+o[1]+'</option>'});
  var h='<div class="mkl2"><div class="mkfil">'
    +'<div><input class="mkq" id="mkq" type="search" placeholder="🔎 Buscar…" aria-label="Buscar produto" value="'+esc(MK.q||'')+'"></div>'
    +'<div><h4>CATEGORIA</h4><div class="mkcats">'+ch+'</div></div>'
    +(MK.cat==='n'?mkAnTierFil():'')
    +'<div><h4>PREÇO (UN.)</h4><div class="mkpr"><input id="mkpmin" type="number" min="0" placeholder="mín" aria-label="Preço mínimo" value="'+(MK.pmin||'')+'"><span>–</span><input id="mkpmax" type="number" min="0" placeholder="máx" aria-label="Preço máximo" value="'+(MK.pmax||'')+'"></div></div>'
    +'<div><h4>ORDENAR POR</h4><select id="mksort" aria-label="Ordenar por">'+so2+'</select></div>'
    +'<div><h4>MOSTRAR</h4><label class="mkck"><input type="checkbox" id="mkaff"'+(MK.afford?' checked':'')+'>Só o que posso pagar</label><label class="mkck" style="margin-top:7px"><input type="checkbox" data-mall="1"'+(MK.all?' checked':'')+'>Itens sem ofertas</label></div>'
    +'<button type="button" class="mkclr" data-mclr="1">LIMPAR FILTROS</button>'
    +'</div>'
    +'<div id="mkgrid">'+(MK.cat==='n'?mkAnGrid():'')+'<div class="mks2" style="margin:0 0 6px;display:flex;justify-content:space-between"><span>'+tot+' ite'+(tot===1?'m':'ns')+'</span><span style="font-weight:700;opacity:.85">preço = menor oferta</span></div>'+(tot?'<div class="mkitl">'+gh+'</div>'+(np>1?'<div class="mkpg"><button type="button" data-pg="-1" aria-label="Página anterior"'+(MK.pg<=0?' disabled':'')+'>◀</button><span>Página '+(MK.pg+1)+' de '+np+'</span><button type="button" data-pg="1" aria-label="Próxima página"'+(MK.pg>=np-1?' disabled':'')+'>▶</button></div>':''):'<div class="mkemp">Nenhuma oferta com esses filtros agora. Que tal criar uma ordem?</div>')+'</div>'
    +'<div id="mkdet">'+(MK.cat==='n'&&MK.asel?mkAnDetail():MK.sel?mkDetail(MK.sel):'<div class="mkd" style="text-align:center;padding:18px 10px"><div style="font-size:30px">🏪</div><b>Escolha um produto</b><br><small>Veja quem está vendendo e quem quer comprar, e feche negócio com outros jogadores.</small></div>')+'</div></div>';
  return h;
}
function mkRow(o,k,kind){
  var mine=o.owner==='me',have=(S.inv&&S.inv[k])||0,q=Math.min(MK.dq,o.left),tot=q*o.price,dis=false,lab;
  if(kind==='sell'){lab='Comprar ×'+q;dis=S.coins<tot||mine||level().l<MKMINLV}
  else{q=Math.min(q,have);tot=q*o.price;lab='Vender ×'+Math.max(q,0);dis=have<1||mine||level().l<MKMINLV}
  return '<div class="mkr'+(mine?' me':'')+'"><span class="mkn">'+(mine?'⭐ Você':esc(o.owner))+' <small style="opacity:.7">×'+o.left+'</small></span><b>🪙 '+NF(o.price)+'</b>'+(mine?'<span style="font-size:11px;opacity:.7">sua ordem</span>':'<button type="button" class="act" data-take="'+o.id+'"'+(dis?' disabled':'')+'>'+lab+'<small>🪙 '+NF(tot)+(kind==='buy'?' (−taxa)':'')+'</small></button>')+'</div>';
}
function mkDetail(k){
  var b=mkBand(k),as=mkBook(k,'sell'),bs=mkBook(k,'buy'),last=mkLast(k),have=(S.inv&&S.inv[k])||0;
  var h='<div class="mkd"><div class="mkh">'+stockIcon(k,40)+'<div><b>'+esc(stockName(k))+'</b><div class="mkt"><span>Loja 🪙 '+NF(b.ref)+'</span>'+(last?'<span>Último 🪙 '+NF(last)+'</span>':'')+'<span>Você tem ×'+have+'</span></div></div></div>';
  h+='<div class="mkqty"><span>Quantidade</span><button type="button" data-dq="-1">−</button><input id="mkdq" type="number" min="1" max="999" value="'+MK.dq+'"><button type="button" data-dq="1">+</button><button type="button" data-dq="10">+10</button></div>';
  h+='<div class="mks2">🛒 À venda <small style="font-weight:700;opacity:.7">(menores preços)</small></div>';
  h+=as.length?as.slice(0,4).map(function(o){return mkRow(o,k,'sell')}).join(''):'<div style="font-size:12px;opacity:.75;padding:2px 4px">Ninguém vendendo agora.</div>';
  h+='<div class="mks2">📣 Procuram comprar <small style="font-weight:700;opacity:.7">(maiores preços)</small></div>';
  h+=bs.length?bs.slice(0,3).map(function(o){return mkRow(o,k,'buy')}).join(''):'<div style="font-size:12px;opacity:.75;padding:2px 4px">Ninguém procurando agora.</div>';
  h+='<div class="sbt" style="margin-top:8px"><button type="button" class="act" data-go="sell"'+(have?'':' disabled')+'>💰 Vender o meu</button><button type="button" class="act" data-go="buy">📣 Ordem de compra</button></div></div>';
  return h;
}
function mkNovo(){
  var k=MK.fk,sell=MK.side==='sell',side='<div class="mkside"><button type="button" data-side="sell" class="'+(sell?'on':'')+'">💰 Vender</button><button type="button" data-side="buy" class="bsel'+(!sell?' on':'')+'">📣 Comprar</button></div>';
  var left=side+'<div class="mks2" style="margin-top:0">1) '+(sell?'Escolha o que vender (do seu estoque)':'Escolha o que comprar')+'</div>'+mkChips();
  var qq=(MK.q||'').trim().toLowerCase();
  var keys=mkAllKeys().filter(function(x){return (MK.cat==='a'||mkCatOf(x)===MK.cat)&&(!sell||((S.inv&&S.inv[x])||0)>0)&&(!qq||stockName(x).toLowerCase().indexOf(qq)>=0)});
  keys.sort(function(a,b){return stockName(a).localeCompare(stockName(b),'pt')});
  var PS=innerWidth<760?8:30,np=Math.max(1,Math.ceil(keys.length/PS));MK.pg=Math.min(Math.max(0,MK.pg||0),np-1);
  var pk=keys.slice(MK.pg*PS,MK.pg*PS+PS);
  left+=keys.length?'<div class="sgrid">'+pk.map(function(x){var inv=(S.inv&&S.inv[x])||0;return mkSlot(x,MK.fk===x?' sel':'',sell?inv:0,'Loja '+NF(mkRef(x)),innerWidth<760?36:26)}).join('')+'</div>'+mkPgr(np):'<div class="mkemp">'+(sell?'Seu estoque está vazio nesta categoria. Colha plantas ou colete produtos dos animais para vender aqui.':'Nada encontrado.')+'</div>';
  var h='<div class="mknl"><div class="mknp">'+left+'</div><div class="mknf">';
  if(k&&(!sell||((S.inv&&S.inv[k])||0)>0||true)){
    var b=mkBand(k),as=mkBook(k,'sell').filter(function(o){return o.owner!=='me'}),bs=mkBook(k,'buy').filter(function(o){return o.owner!=='me'}),last=mkLast(k);
    h+='<div class="mkf" id="mkform"><div class="mkh">'+stockIcon(k,40)+'<div><b>'+(sell?'Vender ':'Comprar ')+esc(stockName(k))+'</b><div class="mkt"><span>Loja 🪙 '+NF(b.ref)+'</span><span>Menor venda '+(as.length?'🪙 '+NF(as[0].price):'—')+'</span><span>Maior compra '+(bs.length?'🪙 '+NF(bs[0].price):'—')+'</span>'+(last?'<span>Último 🪙 '+NF(last)+'</span>':'')+'</div></div></div>';
    h+='<div class="mkstp"><span>Quantidade</span><button type="button" data-fs="q-1">−</button><input id="mkfq" type="number" min="1" value="'+MK.fq+'"><button type="button" data-fs="q1">+</button>'+(sell?'<button type="button" data-fs="qmax">Tudo</button>':'<button type="button" data-fs="q10">+10</button>')+'</div>';
    h+='<div class="mkstp"><span>Preço (un.)</span><button type="button" data-fs="p-1">−</button><input id="mkfp" type="number" min="1" value="'+MK.fp+'"><button type="button" data-fs="p1">+</button></div>';
    h+='<div class="mkpre"><button type="button" data-pp="ref">Preço da loja</button>'+(sell?(as.length?'<button type="button" data-pp="under">Mais barato que o menor</button>':'')+(bs.length?'<button type="button" data-pp="bid">Vender já (maior compra)</button>':''):(bs.length?'<button type="button" data-pp="over">Pagar mais que o maior</button>':'')+(as.length?'<button type="button" data-pp="ask">Comprar já (menor venda)</button>':''))+'<button type="button" data-pp="band">Faixa: '+NF(b.lo)+'–'+NF(b.hi)+'</button></div>';
    h+='<div class="mksum" id="mksum"></div><button type="button" class="act" id="mksub">'+(sell?'💰 Listar para venda':'📣 Criar ordem de compra')+'</button></div>';
  }else h+='<div class="mkd" style="text-align:center;padding:18px 10px"><div style="font-size:30px">📣</div><b>2) Escolha um produto</b><br><small>Depois defina a quantidade e o preço.</small></div>';
  return h+'<div class="mkfoot">Taxa de '+Math.round(MKFEE*100)+'% sobre cada venda · ativa por '+MKEXPH+'h · preço de '+Math.round(MKLO*100)+'% a '+(MKHI*100)+'% da loja · até '+mkMaxOrd()+' ordens ativas.</div></div></div>';
}
function mkFormUpd(){
  var k=MK.fk;if(!k||!document.getElementById('mkfq'))return;
  var q=Math.max(0,Math.floor(+document.getElementById('mkfq').value||0)),p=Math.max(0,Math.floor(+document.getElementById('mkfp').value||0));MK.fq=q;MK.fp=p;
  var b=mkBand(k),sell=MK.side==='sell',have=(S.inv&&S.inv[k])||0,tot=q*p,fee=Math.ceil(tot*MKFEE),inst=0;
  mkBook(k,sell?'buy':'sell').forEach(function(o){if(o.owner!=='me'&&(sell?o.price>=p:o.price<=p))inst+=o.left});inst=Math.min(inst,q);
  var err='';
  if(level().l<MKMINLV)err='O Mercado abre no nível '+MKMINLV+'.';
  else if(!q||!p)err='Informe quantidade e preço.';
  else if(p<b.lo||p>b.hi)err='O preço deve ficar entre 🪙 '+NF(b.lo)+' e 🪙 '+NF(b.hi)+'.';
  else if(sell&&q>have)err='Você tem só '+have+' no estoque.';
  else if(!sell&&tot>S.coins)err='Faltam 🪙 '+NF(tot-S.coins)+' Koins (você tem 🪙 '+NF(S.coins)+').';
  else if(inst<q&&mkOpenMine().length>=mkMaxOrd())err='Limite de '+mkMaxOrd()+' ordens ativas atingido.';
  var h='';
  if(sell)h+='Total 🪙 '+NF(tot)+' · taxa −🪙 '+NF(fee)+'<br><b>Você recebe 🪙 '+NF(tot-fee)+'</b>';
  else h+='Será reservado: <b>🪙 '+NF(tot)+'</b> <small>(volta para você se cancelar ou expirar)</small>';
  if(inst>0)h+='<br><span class="ok">⚡ '+inst+' un. '+(sell?'vendem':'são compradas')+' na hora'+(inst<q?'; o resto fica na fila':'')+'.</span>';
  else if(!err)h+='<br><small>Fica na fila até alguém aceitar (ou por '+MKEXPH+'h).</small>';
  if(err)h+='<br><span class="bad">⚠ '+err+'</span>';
  document.getElementById('mksum').innerHTML=h;document.getElementById('mksub').disabled=!!err;
}
function mkFormInit(k,side){
  MK.fk=k;MK.side=side;MK.fq=1;var b=mkBand(k),as=mkBook(k,'sell').filter(function(o){return o.owner!=='me'}),bs=mkBook(k,'buy').filter(function(o){return o.owner!=='me'});
  if(side==='sell')MK.fp=as.length?Math.min(b.hi,Math.max(b.lo,as[0].price)):Math.max(b.lo,Math.round(b.ref*1.2));
  else MK.fp=bs.length?Math.min(b.hi,bs[0].price):Math.max(b.lo,Math.round(b.ref*.9));
  if(side==='sell'){var hv=(S.inv&&S.inv[k])||0;MK.fq=Math.max(1,Math.min(hv,1))}
}
function mkOrders(){
  var m=mkS(),box=m.box,ks=Object.keys(box.i),now=Date.now(),h='';
  if(box.c>0||ks.length){var parts=[];if(box.c>0)parts.push('🪙 '+NF(box.c));ks.forEach(function(k){parts.push('×'+box.i[k]+' '+esc(stockName(k)))});
    h+='<div class="mkbox"><span style="font-size:22px">📦</span><span>Caixa de entrega: '+parts.join(' · ')+'</span><button type="button" class="act" id="mkclaim">Coletar tudo</button></div>'}
  var act=mkOpenMine().sort(function(a,b){return b.t-a.t}),hist=mkMineAll().filter(function(o){return o.status!=='open'}).sort(function(a,b){return b.t-a.t}).slice(0,30);
  h+='<div class="mkbar"><button type="button" class="mkc'+(MK.osub==='a'?' on':'')+'" data-os="a">Ativas ('+act.length+'/'+mkMaxOrd()+')'+(SV.on&&mkAnOpenN()?' · '+mkAnOpenN()+' animal'+(mkAnOpenN()>1?'is':''):'')+'</button><button type="button" class="mkc'+(MK.osub==='h'?' on':'')+'" data-os="h">Histórico</button></div>';
  var list=MK.osub==='a'?act:hist;
  if(!list.length&&!(MK.osub==='a'&&SV.on&&mkAnOpenN()))h+='<div class="mkemp">'+(MK.osub==='a'?'Você não tem ordens ativas. Vá em <b>➕ Nova ordem</b> para listar um produto à venda ou pedir um para comprar.':'Ainda não há histórico.')+'</div>';
  var OPS=innerWidth<760?3:5,onp=Math.max(1,Math.ceil(list.length/OPS));MK.pg=Math.min(Math.max(0,MK.pg||0),onp-1);
  var olist=list.slice(MK.pg*OPS,MK.pg*OPS+OPS);
  olist.forEach(function(o){
    var sell=o.side==='sell',pct=Math.round(o.filled/o.qty*100),st='';
    if(o.status==='open')st='Expira em '+fmtTime(Math.max(0,(o.exp-now)/1000));
    else st=o.status==='done'?'✅ Concluída':(o.status==='exp'?'⌛ Expirou':'✖ Cancelada');
    h+='<div class="mko"><div>'+stockIcon(o.key,34)+'</div><div><span class="mtg '+(o.status!=='open'&&o.status!=='done'?'x':(sell?'s':'b'))+'">'+(sell?'VENDA':'COMPRA')+'</span><b>'+esc(stockName(o.key))+'</b> ×'+o.qty+' · 🪙 '+NF(o.price)+'/un.'
      +'<div class="mkpb"><i style="width:'+pct+'%"></i></div><small>'+(sell?'Vendido '+o.filled+'/'+o.qty+(o.got?' · recebido 🪙 '+NF(o.got)+' (já sem taxa)':''):'Comprado '+o.filled+'/'+o.qty+(o.got?' · '+o.got+' un.':''))+' · '+st+'</small></div>'
      +(o.status==='open'?'<button type="button" class="act dng" data-cancel="'+o.id+'">Cancelar<small>'+(sell?'devolve ×'+o.left:'devolve 🪙 '+NF(o.left*o.price))+'</small></button>':'')+'</div>';
  });
  h+=mkPgr(onp);
  h+=mkAnMine();
  return h+'<div class="mkfoot">Ordens de venda guardam os itens e ordens de compra guardam as Koins até fechar negócio. Cancelar ou expirar devolve o que sobrou.</div>';
}
function mkRender(keep){
  var mb0=document.getElementById('mb'),sc=keep&&mb0?mb0.scrollTop:0,m=mkS();
  var T=[['m','🏪 Mercado',''],['n','➕ Nova<span class="mkx"> ordem</span>',''],['o','📋 Minhas<span class="mkx"> ordens</span>','']],side='';
  T.forEach(function(t){var n=t[0]==='o'?mkOpenMine().length:0;side+='<button type="button" class="tab'+(MK.tab===t[0]?' on':'')+'" data-mt="'+t[0]+'"><span>'+t[1]+'</span>'+(n?'<em>'+n+'</em>':'')+'</button>'});
  var body=MK.tab==='m'?mkBrowse():(MK.tab==='n'?mkNovo():mkOrders());
  var lock=mkNote()+(level().l<MKMINLV?'<div class="mkmsg bad">🔒 O Mercado abre no nível '+MKMINLV+' (você está no '+level().l+'). Dá para espiar, mas ainda não dá para negociar.</div>':'');
  var h='<div id="mkroot"><div class="mkhd"><div class="mkttl">🏪 MERCADO DA FEIRA</div><div class="mkpill k" title="Seus Koins">🪙 '+NF(S.coins)+'</div><div class="mkpill p" title="PKoin">💵 '+NF(S.pk||0)+' PKoin</div></div><div class="tabs mkt3">'+side+'</div><div class="mkbody">'+lock+(MK.msg?'<div class="mkmsg'+(MK.bad?' bad':'')+'" role="status">'+MK.msg+'</div>':'')+body+'</div></div>';
  showModal('',h,[]);var md=document.getElementById('modal');md.classList.add('w');md.classList.add('mkw');
  var mb=document.getElementById('mb');if(sc)mb.scrollTop=sc;
  mkBind();if(MK.tab==='n')mkFormUpd();mkAnBind();
  mkFit();if(!window.__mkfit){window.__mkfit=1;addEventListener('resize',mkFit)}
}
function mkFit(){
  var md=document.getElementById('modal'),bx=md&&md.querySelector('.mbox');
  if(!bx||!md.classList.contains('mkw'))return;
  if(innerWidth<760){bx.style.removeProperty('--mks');return}
  var h=bx.offsetHeight||605,sc=Math.min((innerWidth-24)/1100,(innerHeight-24)/h,1.6);
  bx.style.setProperty('--mks',Math.max(.4,sc).toFixed(3));
}
function mkBind(){
  var R=document.getElementById('mkroot');
  function all(sel,fn){[].forEach.call(R.querySelectorAll(sel),fn)}
  all('[data-mt]',function(b){b.onclick=function(){MK.tab=b.getAttribute('data-mt');MK.msg='';MK.cat='a';MK.pg=0;MK.q='';mkRender()}});
  all('[data-mc]',function(b){b.onclick=function(){MK.cat=b.getAttribute('data-mc');MK.pg=0;mkRender(true)}});
  all('[data-mall]',function(b){b.onclick=function(){MK.all=!MK.all;MK.pg=0;mkRender(true)}});
  all('[data-pg]',function(b){b.onclick=function(){MK.pg=Math.max(0,(MK.pg||0)+(+b.getAttribute('data-pg')));mkRender(true)}});
  all('[data-mclr]',function(b){b.onclick=function(){MK.pg=0;MK.q='';MK.pmin='';MK.pmax='';MK.afford=0;MK.all=false;MK.cat='a';MK.sort='n';MK.atr=[];mkRender(true)}});
  var fpm=document.getElementById('mkpmin'),fpx=document.getElementById('mkpmax'),faf=document.getElementById('mkaff'),fso=document.getElementById('mksort');
  if(fpm)fpm.onchange=function(){MK.pg=0;MK.pmin=Math.max(0,Math.floor(+fpm.value||0))||'';mkRender(true)};
  if(fpx)fpx.onchange=function(){MK.pg=0;MK.pmax=Math.max(0,Math.floor(+fpx.value||0))||'';mkRender(true)};
  if(faf)faf.onchange=function(){MK.pg=0;MK.afford=faf.checked?1:0;mkRender(true)};
  var fsq=document.getElementById('mkq');
  if(fsq&&(MK.tab==='m'||MK.tab==='n'))fsq.oninput=function(){MK.q=fsq.value;MK.pg=0;mkRender(true);var n=document.getElementById('mkq');if(n){n.focus();try{n.setSelectionRange(n.value.length,n.value.length)}catch(e){}}};
  if(fso)fso.onchange=function(){MK.pg=0;MK.sort=fso.value;mkRender(true)};
  all('[data-os]',function(b){b.onclick=function(){MK.osub=b.getAttribute('data-os');MK.pg=0;mkRender(true)}});
  var q=document.getElementById('mkq');if(q&&MK.tab!=='m'&&MK.tab!=='n')q.oninput=function(){var v=q.value.trim().toLowerCase();all('.mks',function(b){b.style.display=(!v||b.getAttribute('data-n').indexOf(v)>=0)?'':'none'})};
  all('.mks',function(b){b.onclick=function(){var k=b.getAttribute('data-k');MK.msg='';
    if(MK.tab==='m'){MK.sel=k;MK.dq=1;mkRender(true);if(innerWidth<=760){var d=document.getElementById('mkdet');if(d&&d.scrollIntoView)d.scrollIntoView({block:'nearest'})}}
    else{mkFormInit(k,MK.side);mkRender(true);var f=document.getElementById('mkform');if(f&&f.scrollIntoView)f.scrollIntoView({block:'nearest'})}}});
  var dq=document.getElementById('mkdq');
  if(dq)dq.onchange=function(){MK.dq=Math.max(1,Math.min(999,Math.floor(+dq.value||1)));mkRender(true)};
  all('[data-dq]',function(b){b.onclick=function(){MK.dq=Math.max(1,Math.min(999,MK.dq+(+b.getAttribute('data-dq'))));mkRender(true)}});
  all('[data-take]',function(b){b.onclick=function(){
    var id=+b.getAttribute('data-take'),o=mkS().o.filter(function(x){return x.id===id&&x.status==='open'})[0];
    if(!o){mkMsg('Essa oferta acabou de sair do mercado.',true);mkRender(true);return}
    var k=o.key,buy=o.side==='sell',nm=stockName(k),qq=Math.min(MK.dq,o.left),r;
    if(!buy)qq=Math.min(qq,(S.inv&&S.inv[k])||0);
    if(MK.busy)return;MK.busy=1;
    Promise.resolve(mkCreate(buy?'buy':'sell',k,qq,o.price,true)).then(function(r){
      MK.busy=0;
      if(r.err)mkMsg(r.err,true);
      else if(r.filled>0){sfx('gold');buzz(12);mkMsg(buy?'✅ Você comprou '+r.filled+'× '+esc(nm)+' por 🪙 '+NF(r.filled*o.price)+'.':'✅ Você vendeu '+r.filled+'× '+esc(nm)+' e recebeu 🪙 '+NF(Math.floor(r.filled*o.price*(1-MKFEE)))+' (já sem a taxa).',false)}
      else mkMsg('Não deu para fechar esse negócio: a oferta mudou. Veja a lista atualizada.',true);
      mkRender(true)},function(){MK.busy=0;mkMsg('Algo deu errado. Tente de novo.',true);mkRender(true)})}});
  all('[data-go]',function(b){b.onclick=function(){var sd=b.getAttribute('data-go');MK.tab='n';MK.cat='a';mkFormInit(MK.sel,sd);MK.msg='';mkRender()}});
  all('[data-side]',function(b){b.onclick=function(){var sd=b.getAttribute('data-side');MK.msg='';MK.pg=0;if(MK.fk&&sd==='sell'&&!((S.inv&&S.inv[MK.fk])||0))MK.fk=null;if(MK.fk)mkFormInit(MK.fk,sd);else MK.side=sd;mkRender(true)}});
  var fq=document.getElementById('mkfq'),fp=document.getElementById('mkfp');
  if(fq)fq.oninput=mkFormUpd;if(fp)fp.oninput=mkFormUpd;
  all('[data-fs]',function(b){b.onclick=function(){
    var a=b.getAttribute('data-fs'),k=MK.fk,st=Math.max(1,Math.round(mkRef(k)*.05)),hv=(S.inv&&S.inv[k])||0;
    if(a==='q-1')fq.value=Math.max(1,(+fq.value||1)-1);else if(a==='q1')fq.value=(+fq.value||0)+1;else if(a==='q10')fq.value=(+fq.value||0)+10;else if(a==='qmax')fq.value=Math.max(1,hv);
    else if(a==='p-1')fp.value=Math.max(1,(+fp.value||1)-st);else if(a==='p1')fp.value=(+fp.value||0)+st;
    mkFormUpd()}});
  all('[data-pp]',function(b){b.onclick=function(){
    var a=b.getAttribute('data-pp'),k=MK.fk,bd=mkBand(k),as=mkBook(k,'sell').filter(function(o){return o.owner!=='me'}),bs=mkBook(k,'buy').filter(function(o){return o.owner!=='me'}),p=bd.ref;
    if(a==='under'&&as.length)p=as[0].price-1;else if(a==='bid'&&bs.length)p=bs[0].price;else if(a==='over'&&bs.length)p=bs[0].price+1;else if(a==='ask'&&as.length)p=as[0].price;else if(a==='band')p=bd.ref;
    fp.value=Math.max(bd.lo,Math.min(bd.hi,p));mkFormUpd()}});
  var sub=document.getElementById('mksub');
  if(sub)sub.onclick=function(){
    if(MK.busy)return;mkFormUpd();var k=MK.fk,sell=MK.side==='sell',nm=stockName(k);MK.busy=1;
    Promise.resolve(mkCreate(MK.side,k,MK.fq,MK.fp,false)).then(function(r){
      MK.busy=0;
      if(r.err){mkMsg(r.err,true);mkRender(true);return}
      if(r.filled>0){sfx('gold');buzz([12,25,12])}
      if(r.left<=0){mkMsg(sell?'✅ Vendido na hora! '+r.filled+'× '+esc(nm)+' · recebeu 🪙 '+NF(r.got)+' (já sem a taxa).':'✅ Comprado na hora! '+r.filled+'× '+esc(nm)+'.',false);MK.fk=null;mkRender(true);return}
      mkMsg((r.filled>0?'⚡ '+r.filled+' un. fecharam na hora. ':'')+'📋 Ordem de '+(sell?'venda':'compra')+' criada: '+r.left+'× '+esc(nm)+' a 🪙 '+NF(MK.fp)+'. Acompanhe em <b>Minhas ordens</b>.',false);
      MK.tab='o';MK.osub='a';MK.fk=null;mkRender()},function(){MK.busy=0;mkMsg('Algo deu errado. Tente de novo.',true);mkRender(true)})};
  all('[data-cancel]',function(b){b.onclick=function(){
    if(MK.busy)return;MK.busy=1;
    Promise.resolve(mkCancel(+b.getAttribute('data-cancel'))).then(function(o){
      MK.busy=0;
      if(o&&o.err)mkMsg(o.err,true);
      else if(o)mkMsg('Ordem cancelada. '+(o.side==='sell'?'Seus '+o.left+'× '+esc(stockName(o.key))+' voltaram ao estoque.':'🪙 '+NF(o.left*o.price)+' voltaram para você.'),false);
      else mkMsg('Essa ordem já tinha sido concluída.',true);
      mkRender(true)},function(){MK.busy=0;mkMsg('Algo deu errado. Tente de novo.',true);mkRender(true)})}});
  var cl=document.getElementById('mkclaim');if(cl)cl.onclick=function(){
    if(MK.busy)return;MK.busy=1;
    Promise.resolve(mkClaim()).then(function(r){
      MK.busy=0;
      if(r){sfx('gold');buzz([12,25,12]);var parts=[];if(r.c)parts.push('🪙 '+NF(r.c));Object.keys(r.i).forEach(function(k){parts.push('×'+r.i[k]+' '+esc(stockName(k)))});mkMsg('📦 Coletado: '+parts.join(' · '),false)}
      mkRender(true)},function(){MK.busy=0;mkMsg('Algo deu errado. Tente de novo.',true);mkRender(true)})};
}
function mkOpen(tab){
  if(typeof VISIT!=='undefined'&&VISIT)return;
  if(tab)MK.tab=tab;MK.msg='';MK.busy=0;
  if(mkRemote()){
    if(SV.on){delete S.mkm;S.mkj=[]}else mkMigrate();
    S.mkuse=1;mkRender();
    var after=function(){var r=document.getElementById('mkroot'),md=document.getElementById('modal');if(r&&md&&!md.hidden&&!(document.activeElement&&document.activeElement.tagName==='INPUT'))mkRender(true)};
    (typeof frMe==='function'?Promise.resolve(frMe()).catch(function(){}):Promise.resolve()).then(function(){return mkSync()}).then(after,after);
  }else{mkCatch();mkRender()}
  mkBadge();
}
document.getElementById('mkbtn').onclick=function(){document.getElementById('shop').hidden=true;mkOpen()};
try{mkBadge()}catch(e){}

document.getElementById('shopbtn').onclick=function(){var s=document.getElementById('shop');s.hidden=!s.hidden;if(!s.hidden){setMode(null);window.RPTRY=null;shopUI();tutAdv(3)}};
document.getElementById('shopclose').onclick=function(){document.getElementById('shop').hidden=true};
document.addEventListener('click',function(e){var s=document.getElementById('shop');if(!s.hidden&&!s.contains(e.target)&&!document.getElementById('shopbtn').contains(e.target)&&!document.getElementById('questbtn').contains(e.target)&&!document.getElementById('modal').contains(e.target)){s.hidden=true;e.stopPropagation()}},true);
(function(){
  var dom=renderer.domElement,ptrs={},pinch=null,sw=null,sx0=0,sy0=0,moved=0,SE=11/Math.hypot(16.97,11);
  function cnt(){return Object.keys(ptrs).length}
  function clampZ(v){return Math.min(2.8,Math.max(.35,v))}
  dom.addEventListener('wheel',function(e){e.preventDefault();hideQM();Zt=clampZ(Zt*Math.exp(e.deltaY*.0015))},{passive:false});
  function clearPtrs(){for(var k in ptrs)delete ptrs[k];pinch=null;sw=null}
  dom.addEventListener('pointerdown',function(e){
    if(e.isPrimary)clearPtrs();
    ptrs[e.pointerId]={x:e.clientX,y:e.clientY,t:performance.now()};
    if(cnt()===1){dragMoved=false;moved=0;sx0=e.clientX;sy0=e.clientY;sw=null;
      if(mode&&(mode.type==='tile'||mode.type==='plot'||mode.type==='spade'||mode.type==='msel')){SPT={n:0,rf:0};var tq=tilePick(e.clientX,e.clientY);if(tq)sw={m:mode.type==='plot'?'plot':(mode.type==='spade'?'spade':(mode.type==='msel'?'msel':'tile')),p0:tq,k0:tq.x+','+tq.y,last:tq.x+','+tq.y,on:false}}
      if(mode&&mode.type==='fert'){var tf=tilePick(e.clientX,e.clientY);if(tf)sw={m:'fert',p0:plotAt(tf.x,tf.y),k0:tf.x+','+tf.y,last:tf.x+','+tf.y,on:false}}
      if(!mode&&!PZ.on){var t0=tilePick(e.clientX,e.clientY),p0=t0&&plotAt(t0.x,t0.y);
        if(p0){var sm=seedSel?(p0.c?null:'plant'):(isReady(p0)?'harvest':null);if(sm)sw={m:sm,p0:p0,k0:t0.x+','+t0.y,last:t0.x+','+t0.y,on:false}}}}
    if(cnt()===2){sw=null;var a=Object.keys(ptrs).map(function(k){return ptrs[k]});pinch={d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,z:Zt};dragMoved=true}
  });
  addEventListener('pointermove',function(e){
    var q=ptrs[e.pointerId];if(!q)return;q.t=performance.now();
    var dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;
    if(cnt()===2&&pinch){var a=Object.keys(ptrs).map(function(k){return ptrs[k]}),d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1;Zt=clampZ(pinch.z*pinch.d/d);dragMoved=true;return}
    if(cnt()!==1)return;
    if(sw){var tt=tilePick(e.clientX,e.clientY);
      if(tt){var kk=tt.x+','+tt.y;
        if(!sw.on&&kk!==sw.k0){sw.on=true;dragMoved=true;sweepAct(sw.m,sw.p0)}
        if(sw.on&&kk!==sw.last){sw.last=kk;sweepAct(sw.m,(sw.m==='tile'||sw.m==='plot'||sw.m==='spade'||sw.m==='msel')?tt:plotAt(tt.x,tt.y))}}
      return}
    moved=Math.hypot(e.clientX-sx0,e.clientY-sy0);
    if(!dragMoved&&moved>9)dragMoved=true;
    if(dragMoved){
      var r=dom.getBoundingClientRect(),upp=(cam.top-cam.bottom)/r.height;
      var rx=Math.sin(camAng),rz=-Math.cos(camAng),fx=-Math.cos(camAng),fz=-Math.sin(camAng);
      camF.x+=-rx*dx*upp+fx*dy*upp/SE;camF.z+=-rz*dx*upp+fz*dy*upp/SE;panHold=true;
    }
  });
  function up(e){sw=null;delete ptrs[e.pointerId];if(cnt()<2)pinch=null}
  addEventListener('pointerup',up);addEventListener('pointercancel',up);
  dom.addEventListener('lostpointercapture',up);dom.addEventListener('pointerleave',function(e){if(e.pointerType!=='mouse')up(e)});
  addEventListener('blur',clearPtrs);document.addEventListener('visibilitychange',clearPtrs);
  dom.addEventListener('contextmenu',function(e){e.preventDefault();clearPtrs()});
  document.getElementById('rotl').onclick=function(){hideQM();tgtAng+=Math.PI/2};
  document.getElementById('rotr').onclick=function(){hideQM();tgtAng-=Math.PI/2};
})();
addEventListener('keydown',function(e){if(e.key==='q'||e.key==='Q')tgtAng+=Math.PI/2;if(e.key==='e'||e.key==='E')tgtAng-=Math.PI/2;if(e.key==='r'||e.key==='R')rotateCur();if(e.key==='Escape'){hideQM();document.getElementById('shop').hidden=true;setSeed(null);if(mode)setMode(null)}});
document.getElementById('cancel').onclick=function(){setMode(null);setSeed(null);say('Cancelado.')};
function moveGhost(e){
  if(!mode||mode.type==='remove'){ghost.visible=false;return}
  var r=renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),cam);
  if(!ray.ray.intersectPlane(plane,pt)){ghost.visible=false;return}
  var tx=Math.floor(pt.x),ty=Math.floor(pt.z);
  if(tx<0||ty<0||tx>=W||ty>=H){ghost.visible=false;return}
  lastT={x:tx,y:ty};drawGhost();
}
renderer.domElement.addEventListener('pointermove',moveGhost);
renderer.domElement.addEventListener('pointerdown',moveGhost);
document.getElementById('close').onclick=closeMenu;
document.getElementById('seedq').addEventListener('input',function(){SEEDQ=norm(this.value);seedsUI()});
document.getElementById('shopq').addEventListener('input',function(){SHOPQ=norm(this.value);shopUI()});

var last=0;
(function(){
  var rb=document.getElementById('recbtn');
  rb.onclick=function(e){e.stopPropagation();panHold=false;RECENTER=true;rb.hidden=true};
})();

/* =====================================================================
   PRAÇA MULTIPLAYER
   - MPT: camada de transporte (room do Claude; BroadcastChannel só para testes locais). Trocar por um servidor depois = reescrever só esta parte.
   - tudo sai por "presença" (posição, aparência, emote, mensagem): funciona para qualquer pessoa admitida, mesmo só com permissão de ver
   ===================================================================== */
var MPT={mode:'none',busy:false,rm:null,bc:null,id:'',peers:[],subs:[],mine:{},others:{},hb:0,ws:null,wp:{},state:'',q:null,qt:0,closing:0};
function mpFire(){MPT.subs.slice().forEach(function(f){try{f(MPT.peers)}catch(e){reportErr(e)}})}
function mpMock(){
  var now=Date.now(),L=[{id:MPT.id,me:true,p:MPT.mine}];
  Object.keys(MPT.others).forEach(function(k){if(now-MPT.others[k].at>3000){delete MPT.others[k];return}L.push({id:k,me:false,p:MPT.others[k].p})});
  MPT.peers=L;mpFire();
}
function mpMockSend(){try{MPT.bc.postMessage({t:'p',id:MPT.id,p:MPT.mine})}catch(e){}}
var PZ_WS=window.__PZWS||'wss://kht-praca.onrender.com';if(PZ_WS.charAt(0)==='@')PZ_WS='';
function mpRebuild(){
  var L=[{id:MPT.id,me:true,p:MPT.mine}];
  Object.keys(MPT.wp||{}).forEach(function(id){L.push({id:id,me:false,p:MPT.wp[id]})});
  MPT.peers=L;mpFire();
}
/* servidor próprio (WebSocket): reconecta sozinho enquanto o jogador estiver na praça */
function mpWsOpen(done){
  var tries=0,finished=false,slowT=0;
  var gen=MPT.gen=(MPT.gen||0)+1;MPT.state='conn';MPT.wp={};MPT.closing=0;
  function finish(m){if(finished)return;finished=true;clearTimeout(slowT);done(m)}
  function connect(){
    if(MPT.closing||MPT.gen!==gen)return;
    var ws;try{ws=new WebSocket(PZ_WS)}catch(e){retry();return}
    MPT.ws=ws;
    ws.onopen=function(){try{ws.send(JSON.stringify({t:'hello',room:MPT.room||'praca',v:1,p:MPT.mine,tk:(window.KHT&&KHT.token&&KHT.token())||undefined}))}catch(e){}};
    ws.onmessage=function(e){
      var m;try{m=JSON.parse(e.data)}catch(x){return}
      if(!m||typeof m!=='object')return;
      if(m.t==='s'){MPT.id=m.id;MPT.mx=+m.mx||MPT.mx||0;MPT.wp={};if(m.peers&&typeof m.peers==='object')for(var k in m.peers)MPT.wp[k]=m.peers[k];MPT.state='ok';tries=0;MPT.mode='ws';MPT.host=!!m.h;MPT.npcS={};if(m.npc&&typeof m.npc==='object')for(var q in m.npc)MPT.npcS[q]=m.npc[q];try{pzNpcSrv(true)}catch(x){}mpRebuild();finish('ws')}
      else if(m.t==='n'&&m.n&&typeof m.n==='object'){MPT.npcS=MPT.npcS||{};for(var q2 in m.n)MPT.npcS[q2]=m.n[q2];try{pzNpcSrv(false)}catch(x){}}
      else if(m.t==='h'){MPT.host=true;try{pzNpcTake()}catch(x){}}
      else if(m.t==='u'&&m.u&&typeof m.u==='object'){for(var id in m.u){var c=MPT.wp[id]||(MPT.wp[id]={}),u=m.u[id];if(u&&typeof u==='object')for(var f in u)c[f]=u[f]}mpRebuild()}
      else if(m.t==='l'){delete MPT.wp[m.id];mpRebuild()}
      else if(m.t==='full'){MPT.state='full';mpFire()}
      else if(m.t==='denied'){MPT.state='full';MPT.closing=1;finish('none');try{pzMsg('Só amigos do dono podem entrar nesta fazenda.')}catch(x){}}
    };
    ws.onclose=function(){
      if(MPT.ws!==ws||MPT.closing)return;
      MPT.wp={};MPT.host=false;if(MPT.state!=='full')MPT.state='conn';mpRebuild();retry();
    };
    ws.onerror=function(){};
  }
  function retry(){
    if(MPT.closing||MPT.gen!==gen)return;
    tries++;
    if(!finished&&tries>26){finish('none');return}      /* ~80 s: servidor não respondeu */
    setTimeout(connect,finished?2500:3000);
  }
  connect();
}
function mpRoomOpen(done){
  try{
    if(typeof claude!=='undefined'&&claude&&claude.use){
      var to=setTimeout(function(){done('none')},6000);
      claude.use('room').then(function(r){
        clearTimeout(to);if(!r){done('none');return}
        MPT.rm=r;
        try{r.onPeers(function(ch){MPT.peers=ch.peers.map(function(p){return {id:p.peer,me:!!p.sameTab,p:p.presence||{}}});mpFire()})}catch(e){}
        done('room');
      },function(){clearTimeout(to);done('none')});
      return;
    }
  }catch(e){}
  done('none');
}
function mpOpen(cb){
  if(MPT.mode!=='none'){cb(MPT.mode);return}
  if(MPT.busy){setTimeout(function(){mpOpen(cb)},200);return}
  MPT.busy=true;var fin=false;
  function done(m){if(fin)return;fin=true;MPT.busy=false;MPT.mode=m;cb(m)}
  try{
    if(window.__MPMOCK&&typeof BroadcastChannel!=='undefined'){
      MPT.id='m'+Math.random().toString(36).slice(2,8);MPT.bc=new BroadcastChannel('kht-plaza-mock');
      MPT.bc.onmessage=function(e){var m=e.data||{};if(m.id===MPT.id)return;if(m.t==='p')MPT.others[m.id]={p:m.p,at:Date.now()};else if(m.t==='bye')delete MPT.others[m.id];mpMock()};
      MPT.hb=setInterval(function(){mpMockSend();mpMock()},700);
      addEventListener('pagehide',function(){try{MPT.bc.postMessage({t:'bye',id:MPT.id})}catch(e){}});
      done('mock');return}
    var inCl=typeof claude!=='undefined'&&claude&&claude.use;
    if(inCl){mpRoomOpen(function(m){if(m==='room'||!PZ_WS)done(m);else mpWsOpen(done)});return}
    if(PZ_WS){mpWsOpen(done);return}
  }catch(e){}
  done('none');
}
function mpPres(patch){
  if(MPT.mode==='room'){try{MPT.rm.presence(patch).catch(function(){})}catch(e){}}
  else if(MPT.mode==='mock'){for(var k in patch){if(patch[k]===null)delete MPT.mine[k];else MPT.mine[k]=patch[k]}mpMockSend();mpMock()}
  else{
    for(var k2 in patch){if(patch[k2]===null)delete MPT.mine[k2];else MPT.mine[k2]=patch[k2];MPT.q=MPT.q||{};MPT.q[k2]=patch[k2]}
    if(MPT.mode==='ws'&&!MPT.qt)MPT.qt=setTimeout(function(){
      MPT.qt=0;var q=MPT.q;MPT.q=null;
      if(q&&MPT.ws&&MPT.ws.readyState===1){try{MPT.ws.send(JSON.stringify({t:'p',p:q}))}catch(e){}}
    },100);
  }
}
function mpClose(){
  if(MPT.mode!=='ws')return;
  MPT.closing=1;try{MPT.ws.close()}catch(e){}
  MPT.ws=null;MPT.mode='none';MPT.state='';MPT.wp={};MPT.q=null;clearTimeout(MPT.qt);MPT.qt=0;MPT.mine={};MPT.peers=[];MPT.busy=false;
}

/* ---- cenário ---- */
var PZC={x:29,y:25},PW=34,PH=26,PZE=['👋','😀','❤️','👍','😂','🎉','😮','🌻'],PZB=[[15,8,0],[18,8,0],[15,17,2],[18,17,2],[12,11,3],[12,14,3],[21,11,1],[21,14,1],[1,12,3],[1,13,3],[3,10,0],[4,10,0],[3,15,2],[4,15,2],[6,12,1],[6,13,1]],pzMT;
Object.assign(PZ,{g:null,solid:null,benches:[],av:{},hid:[],path:null,wsit:null,sent:{},tSend:0,fr:0,dirty:false,mode:'none',moving:false,me:null,old:null,sub:null,lastTx:0});
function pzMsg(t){var m=document.getElementById('msg');m.innerHTML=toastHtml(t);m.className='show';clearTimeout(pzMT);pzMT=setTimeout(function(){m.className=''},4200)}
function pzTile(x,y){
  if(PZ.area==='lagoa')return lgTile(x,y);
  /* praça nova (58x44): praça redonda no meio, adro da igreja ao norte, feira a oeste, coreto a leste, avenidas largas */
  var cx=x+.5,cy=y+.5,C=PZC;
  if(Math.hypot(cx-C.x,cy-C.y)<=9.2)return 1;                                   /* praça central */
  if(x>=21&&x<=36&&y>=13&&y<=15)return 1;                                       /* adro da igreja */
  if(Math.hypot(cx-48.5,cy-C.y)<=5.6)return 1;                                  /* largo do coreto */
  if(x>=27&&x<=30&&y>=15)return 2;                                              /* avenida norte-sul */
  if(y>=C.y-2&&y<=C.y+1&&x>=3&&x<=54)return 2;                                  /* avenida leste-oeste */
  if(x>=9&&x<=11&&y>=6&&y<=40)return 2;                                         /* rua da feira */
  if(y>=34&&y<=35&&x>=9&&x<=48)return 2;                                        /* rua do sul */
  return 0;
}
function pzGroundCanvas(){
  var cv2=document.createElement('canvas');cv2.width=PW*16;cv2.height=PH*16;var c2=cv2.getContext('2d'),x,y,k;
  for(y=0;y<PH;y++)for(x=0;x<PW;x++){
    var h=thash(x*7+3,y*13+5),t=pzTile(x,y),a=(x+y)%2,X=x*16,Y=y*16;
    if(t===1){
      c2.fillStyle=a?(dark?'#6f6a5e':'#cdc6b6'):(dark?'#686357':'#c3bcab');c2.fillRect(X,Y,16,16);
      c2.fillStyle=dark?'rgba(0,0,0,.28)':'rgba(90,80,60,.3)';c2.fillRect(X,Y+15,16,1);c2.fillRect(X+15,Y,1,16);
      c2.fillRect(X+((h>>4)&7)+3,Y+(h&7)+3,2,1);c2.fillStyle=dark?'rgba(255,255,255,.07)':'rgba(255,255,255,.35)';c2.fillRect(X+1,Y+1,6,1);
    }else if(t===2){
      c2.fillStyle=a?(dark?'#7c6540':'#d6b680'):(dark?'#755f3a':'#cfae77');c2.fillRect(X,Y,16,16);
      for(k=0;k<5;k++){c2.fillStyle=k%2?(dark?'#8d7449':'#e2c694'):(dark?'#5f4d2e':'#b8955c');c2.fillRect(X+((h>>(k*4))&15),Y+((h>>(k*3+2))&15),1,1+(k%2))}
    }else if(t>=3){lgDraw(c2,x,y,t,X,Y,h,a)
    }else{
      c2.fillStyle=a?(dark?'#3d7a2b':'#7cc04a'):(dark?'#377326':'#74b843');c2.fillRect(X,Y,16,16);
      var v=((h>>3)&7)-3;if(v){c2.fillStyle=v>0?'rgba(255,255,230,'+(.04*v)+')':'rgba(20,60,10,'+(-.05*v)+')';c2.fillRect(X,Y,16,16)}
      for(k=0;k<6;k++){var px=(h>>(k*4))&15,py=(h>>(k*3+2))&15;c2.fillStyle=k%3===0?(dark?'#2f6523':'#6aae3c'):(k%3===1?(dark?'#456f33':'#8ecf5a'):(dark?'#2a5a20':'#659f38'));c2.fillRect(X+px,Y+py,1,k%2?2:1)}
      if((h&31)===7){var fx=X+3+((h>>6)&9),fy=Y+3+((h>>10)&9),fc=['#ffffff','#ffe35a','#ff9ec4','#c9a8ff'][(h>>14)&3];c2.fillStyle='#3d7a2b';c2.fillRect(fx,fy+1,1,2);c2.fillStyle=fc;c2.fillRect(fx-1,fy,3,1);c2.fillRect(fx,fy-1,1,3);c2.fillStyle='#ffd23a';c2.fillRect(fx,fy,1,1)}
    }
  }
  return cv2;
}
