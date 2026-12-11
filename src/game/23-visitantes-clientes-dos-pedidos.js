/* ===== visitantes (clientes dos pedidos) ===== */
var KOIN_URI='@@IMG:koin-uri.svg@@';
/* Ícones próprios: troca os emojis da interface por ícones pixel art do jogo (inclui o Koin) */
var ICO={};
ICO['\ud83e\ude99']=KOIN_URI;
var PKOIN_URI='@@IMG:pkoin-uri.svg@@';ICO['\ud83d\udcb5']=PKOIN_URI;
/* DSL de ícones em voxel: 1 célula = 0.1 do mundo. Caixas [x0,y0,z0,x1,y1,z1,cor] */
var VIC={};
function VB(arr){return function(){}}
(function(){
  var C={wood:0x8a5a2b,wood2:0xb98a55,wood3:0x5c3a1c,tan:0xd9a85a,tan2:0xb9833f,red:0xd9443a,red2:0xa8322a,green:0x5cb85c,green2:0x3f8f3a,green3:0x8fd16a,gold:0xf2c230,gold2:0xc99a12,gold3:0xffe07a,steel:0xd3dae0,steel2:0x8f9ba7,steel3:0x5f6b78,stone:0xa4aab0,stone2:0x7a8087,blue:0x3b82c4,blue2:0x2a5f94,blue3:0x7fb6ea,par:0xf3e2b5,par2:0xd9c28a,white:0xffffff,black:0x2b2b2b,brown:0x6b4a2f,orange:0xf08a24,pink:0xf2a0b8,sky:0x8fd0f0,soil:0x5a3a22,soil2:0x432916,purple:0x8e5bbf,yellow:0xf7d94c};
  VIC.C=C;
  function mk(){var a=[];var o={a:a,
    b:function(x0,y0,z0,x1,y1,z1,c){a.push([x0,y0,z0,x1,y1,z1,c]);return o},
    p:function(x0,y0,z0,x1,y1,z1,c,c2,per){a.push([x0,y0,z0,x1,y1,z1,c,3,c2,per||1]);return o},
    // linha no plano xy (espessura em z)
    ln:function(x0,y0,x1,y1,z0,z1,c){var dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),n=Math.max(dx,dy),i;for(i=0;i<=n;i++){var x=Math.round(x0+(x1-x0)*i/(n||1)),y=Math.round(y0+(y1-y0)*i/(n||1));a.push([x,y,z0,x+1,y+1,z1,c])}return o},
    // disco no plano xy
    dc:function(cx,cy,r,z0,z1,c){for(var y=Math.floor(cy-r);y<=Math.ceil(cy+r);y++){var x0=null,x1=null;for(var x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++){var d=Math.hypot(x+.5-cx,y+.5-cy);if(d<=r){if(x0===null)x0=x;x1=x+1}}if(x0!==null)a.push([x0,y,z0,x1,y+1,z1,c])}return o},
    // anel no plano xy
// arte em pixels voltada para a câmera: f(u,v)->cor|null, grade W x H (v=0 em cima), espessura em camadas
    art:function(W,H,f,th){th=th||2;var A=.7071,SY=1/.8387;for(var v=0;v<H;v++)for(var u=0;u<W;u++){var c=f(u,v);if(c===null||c===undefined||c===false)continue;
        for(var k=0;k<th;k++){var x=(u-W/2)*A+k*A*.9+6,z=-(u-W/2)*A+k*A*.9+6,y=(H-1-v)*SY;a.push([x,y,z,x+A,y+SY,z+A,c])}}return o},
    artc:function(N,f,th){return o.art(N,N,function(u,v){return f((u+.5)*16/N-.5,(v+.5)*16/N-.5)},th)},
    artw:function(W,H,sw,sh,f,th){return o.art(W,H,function(u,v){return f((u+.5)*sw/W-.5,(v+.5)*sh/H-.5)},th)},
    flat:function(W,H,f,th){th=th||2;for(var v=0;v<H;v++)for(var u=0;u<W;u++){var c=f(u,v);if(c===null||c===undefined||c===false)continue;a.push([u,H-1-v,0,u+1,H-v,th,c])}return o},
    flatc:function(N,f,th,hh){return o.flat(N,hh||N,function(u,v){return f((u+.5)*16/N-.5,(v+.5)*16/N-.5)},th)},
    sp:function(rows,pal,th){var H=rows.length,W=rows[0].length;return o.flat(W,H,function(u,v){var ch=rows[v].charAt(u);return pal[ch]!==undefined?pal[ch]:null},th)},
    rg:function(cx,cy,r1,r2,z0,z1,c){for(var y=Math.floor(cy-r2);y<=Math.ceil(cy+r2);y++)for(var x=Math.floor(cx-r2);x<=Math.ceil(cx+r2);x++){var d=Math.hypot(x+.5-cx,y+.5-cy);if(d<=r2&&d>=r1)a.push([x,y,z0,x+1,y+1,z1,c])}return o}
  };return o}
  VIC.mk=mk;
  VIC.parts=function(boxes){
    var arr=[];boxes.forEach(function(b){arr.push(Math.round(b[0]*100),Math.round(b[3]*100),Math.round(b[1]*100),Math.round(b[4]*100),Math.round(b[2]*100),Math.round(b[5]*100),b[6],b[7]||0,b[8]||b[6],(b[9]||0)*200)});
    var r=voxArr(arr);
    return [{P:new Float32Array(r.P),N:new Int8Array(r.N.map(function(x){return Math.round(x*127)})),C:new Uint8Array(r.C.map(function(x){return Math.round(x*255)})),I:(r.P.length/3>65535?new Uint32Array(r.I):new Uint16Array(r.I))}];
  };
})();

(function(){
var C=VIC.C,D={};
VIC.D=D;
/* ===== cesta com foice (colher tudo) ===== */
D.colher=function(){var m=VIC.mk();
  m.b(2,0,2,12,1,12,C.tan2);
  m.p(1,1,1,13,6,13,C.tan,C.tan2,1);
  m.b(0,6,0,14,7,14,C.wood2);
  // frutas dentro
  m.b(2,7,2,6,10,6,C.red).b(2,10,3,5,11,5,C.green2);
  m.b(7,7,3,11,9,7,C.orange).b(8,9,4,10,10,6,C.orange);
  m.b(3,7,8,8,10,12,C.green3).b(4,10,9,7,11,11,C.green);
  m.b(9,7,9,12,9,12,C.yellow);
  // alça
  m.b(0,7,6,1,13,8,C.wood).b(13,7,6,14,13,8,C.wood).b(0,13,6,14,14,8,C.wood);
  // foice na frente (plano z=15..16): cabo + lâmina curva
  m.ln(15,0,19,8,15,17,C.wood3).ln(15,1,19,9,15,17,C.wood);
  m.ln(19,9,20,11,15,17,C.wood3);
  m.b(19,9,15,21,10,17,C.steel2);
  m.b(19,10,15,22,12,17,C.steel).b(18,12,15,22,13,17,C.steel).b(16,13,15,21,14,17,C.steel).b(13,14,15,19,15,17,C.steel).b(11,15,15,16,16,17,C.steel).b(10,14,15,12,15,17,C.steel2);
  return m.a};
/* ===== plantar tudo: broto na terra ===== */
D.plantar=function(){var m=VIC.mk();
  m.p(0,0,0,12,3,12,C.soil,C.soil2,2);
  m.b(5,3,5,7,8,7,C.green2);
  m.b(1,7,4,6,9,8,C.green).b(0,8,5,2,10,7,C.green3);
  m.b(6,8,4,11,10,8,C.green).b(10,9,5,12,11,7,C.green3);
  m.b(5,8,5,7,10,7,C.green3);
  return m.a};
/* ===== loja: carrinho ===== */
D.loja=function(){var m=VIC.mk();
  m.p(2,3,1,14,4,9,C.steel2,C.steel,1);
  m.b(2,4,1,3,9,9,C.red2).b(13,4,1,14,9,9,C.red2).b(3,4,1,13,9,2,C.red).b(3,4,8,13,9,9,C.red);
  m.b(3,4,2,13,5,8,C.wood2);
  m.b(3,5,2,6,8,5,C.green2).b(7,5,4,10,7,7,C.orange).b(10,5,2,13,8,5,C.yellow);
  m.b(-3,9,1,2,10,9,C.steel3).b(-3,6,1,-2,9,9,C.steel3);
  m.b(1,0,0,5,3,3,C.black).b(1,0,7,5,3,10,C.black);m.b(10,0,0,14,3,3,C.black).b(10,0,7,14,3,10,C.black);
  m.b(2,1,1,4,2,2,C.steel);m.b(11,1,1,13,2,2,C.steel);
  return m.a};
/* ===== engrenagem (config) ===== */
D.config=function(){var m=VIC.mk();
  m.rg(8,8,3,6.4,3,6,C.steel);m.rg(8,8,3,6.4,2,3,C.steel2);
  for(var k=0;k<8;k++){var a=k*Math.PI/4,x=8+Math.cos(a)*7.6,y=8+Math.sin(a)*7.6;m.b(Math.round(x-1.5),Math.round(y-1.5),2,Math.round(x+1.5),Math.round(y+1.5),6,C.steel)}
  m.rg(8,8,0,2.5,2,6,C.steel3);
  return m.a};
/* ===== mover (4 setas) ===== */
D.mover=function(){var m=VIC.mk();
  m.b(7,5,2,9,11,4,C.blue).b(5,7,2,11,9,4,C.blue);
  m.b(7,11,2,9,12,4,C.blue).b(6,12,2,10,13,4,C.blue3).b(7,13,2,9,14,4,C.blue3);
  m.b(7,4,2,9,5,4,C.blue).b(6,3,2,10,4,4,C.blue3).b(7,2,2,9,3,4,C.blue3);
  m.b(4,7,2,5,9,4,C.blue).b(3,6,2,4,10,4,C.blue3).b(2,7,2,3,9,4,C.blue3);
  m.b(11,7,2,12,9,4,C.blue).b(12,6,2,13,10,4,C.blue3).b(13,7,2,14,9,4,C.blue3);
  m.b(7,7,4,9,9,5,C.white);
  return m.a};
/* ===== pá ===== */
D.pa=function(){var m=VIC.mk();
  m.ln(3,1,10,12,3,5,C.wood).ln(3,2,10,13,3,5,C.wood);
  m.b(9,12,2,13,13,6,C.wood3).b(8,13,3,12,14,5,C.wood3);
  m.b(9,6,2,14,12,4,C.steel).b(8,6,2,10,12,4,C.steel);
  m.b(11,3,2,14,6,4,C.steel).b(12,0,2,14,3,4,C.steel2);
  return m.a};
/* ===== enxada ===== */
D.enxada=function(){var m=VIC.mk();
  m.ln(2,0,11,13,3,5,C.wood).ln(2,1,11,14,3,5,C.wood);
  m.b(10,13,2,16,14,6,C.steel2).b(14,10,2,17,14,6,C.steel).b(15,8,2,17,11,6,C.steel2).b(9,12,3,12,14,5,C.wood3);
  return m.a};
/* ===== galpão ===== */
D.galpao=function(){var m=VIC.mk();
  m.p(0,0,0,14,7,10,C.red,C.red2,1);
  m.b(-1,7,-1,15,8,11,C.wood3);m.b(0,8,0,14,9,10,C.wood2).b(1,9,1,13,10,9,C.wood2).b(3,10,2,11,11,8,C.wood2);
  m.b(4,0,10,10,6,11,C.wood3).b(5,1,10,9,5,11,C.wood).b(7,0,10,8,6,11,C.wood3);
  return m.a};
/* ===== piso (laje de pedra) ===== */
D.piso=function(){var m=VIC.mk();
  m.p(0,0,0,14,2,14,C.stone,C.stone2,3);m.b(0,2,0,14,3,14,C.stone2);
  m.b(1,3,1,6,4,6,C.stone).b(8,3,1,13,4,6,C.stone).b(1,3,8,6,4,13,C.stone).b(8,3,8,13,4,13,C.stone);
  return m.a};
/* ===== missões (pergaminho) ===== */
D.missoes=function(){var m=VIC.mk();
  m.b(1,0,2,13,1,8,C.par2);m.b(0,1,2,14,2,8,C.par);m.b(0,2,2,14,12,8,C.par);
  m.b(-1,0,1,1,14,9,C.wood2).b(13,0,1,15,14,9,C.wood2);
  m.b(2,9,8,12,10,9,C.brown).b(2,7,8,10,8,9,C.brown).b(2,5,8,12,6,9,C.brown).b(2,3,8,8,4,9,C.brown);
  return m.a};
/* ===== troféu ===== */
D.trofeu=function(){var m=VIC.mk();
  m.b(3,0,3,11,2,11,C.wood3).b(4,2,4,10,3,10,C.wood);
  m.b(6,3,6,8,6,8,C.gold2);
  m.b(3,6,3,11,7,11,C.gold2).b(2,7,2,12,12,12,C.gold).b(3,12,3,11,13,11,C.gold3);
  m.b(0,8,5,2,11,9,C.gold2).b(12,8,5,14,11,9,C.gold2);
  m.b(4,8,12,6,11,13,C.gold3);
  return m.a};
/* ===== ajuda (bloco ?) ===== */
D.ajuda=function(){var m=VIC.mk();
  m.p(0,0,0,12,12,12,C.gold,C.gold2,3);
  m.b(4,8,12,8,9,13,C.white).b(7,6,12,8,9,13,C.white).b(5,5,12,8,6,13,C.white).b(5,3,12,7,5,13,C.white).b(5,2,12,7,3,13,C.white).b(5,8,12,6,10,13,C.white);
  m.b(4,9,12,9,10,13,C.white).b(8,7,12,9,10,13,C.white).b(5,1,12,7,2,13,C.white);
  return m.a};
/* ===== saco de adubo ===== */
D.adubo=function(){var m=VIC.mk();
  m.b(2,0,2,12,9,10,C.tan);m.b(1,1,1,13,8,11,C.tan);m.b(3,9,3,11,10,9,C.tan2).b(4,10,4,10,11,8,C.tan2);
  m.b(2,11,3,12,12,9,C.wood3);
  m.b(4,3,11,10,6,12,C.green2).b(6,6,11,8,7,12,C.green2).b(5,4,12,9,5,13,C.green3);
  return m.a};
/* ===== moeda Koin ===== */
D.koin=function(){var m=VIC.mk();
  m.dc(7,7,7,2,5,C.gold2);m.dc(7,7,6,5,6,C.gold);m.rg(7,7,4.6,6,6,7,C.gold3);
  m.b(5,4,6,6,10,7,C.gold2).b(6,6,6,9,7,7,C.gold2).b(8,7,6,9,10,7,C.gold2).b(8,4,6,9,6,7,C.gold2);
  return m.a};
/* ===== nota PKoin ===== */
D.pkoin=function(){var m=VIC.mk();
  m.b(0,0,2,16,1,9,C.green2).b(0,1,2,16,2,9,C.green3).b(1,2,3,15,3,8,C.green).b(6,2,4,10,3,7,C.green3);
  return m.a};
/* ===== estrela XP ===== */
D.xp=function(){var m=VIC.mk();
  m.b(5,1,2,9,5,4,C.gold).b(3,5,2,11,9,4,C.gold).b(6,9,2,8,13,4,C.gold).b(0,7,2,3,9,4,C.gold).b(11,7,2,14,9,4,C.gold).b(2,4,2,5,5,4,C.gold).b(9,4,2,12,5,4,C.gold);
  m.b(5,5,4,9,9,5,C.gold3);m.b(1,1,2,3,3,4,C.gold2).b(11,1,2,13,3,4,C.gold2);
  return m.a};