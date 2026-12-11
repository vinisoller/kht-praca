/* ===== guardar (caixa) ===== */
D.guardar=function(){var m=VIC.mk();
  m.p(0,0,0,12,8,12,C.wood2,C.wood,2);m.b(-1,8,-1,13,9,13,C.wood3);m.b(5,0,12,7,8,13,C.wood3).b(5,8,-1,7,9,13,C.wood3);
  return m.a};
/* ===== vender (saco de moedas) ===== */
D.vender=function(){var m=VIC.mk();
  m.b(2,0,2,12,6,10,C.tan);m.b(1,1,1,13,5,11,C.tan);m.b(3,6,3,11,9,9,C.tan);m.b(4,9,4,10,10,8,C.tan2);m.b(3,10,3,11,11,9,C.red);
  m.b(5,2,11,9,6,12,C.gold).b(6,3,12,8,5,13,C.gold2);
  return m.a};
/* ===== evoluir (seta para cima) ===== */
D.evoluir=function(){var m=VIC.mk();
  m.b(5,0,3,9,7,7,C.green2).b(3,7,3,11,9,7,C.green).b(5,9,3,9,11,7,C.green).b(6,11,3,8,13,7,C.green3);
  m.b(5,0,7,9,7,8,C.green3);
  return m.a};
/* ===== girar (seta circular) ===== */
D.girar=function(){var m=VIC.mk();
  m.rg(7,7,3.4,6.2,3,5,C.blue);
  m.b(11,7,3,15,9,5,C.blue3).b(12,9,3,14,10,5,C.blue3).b(10,5,3,13,7,5,C.blue);
  m.b(0,7,3,5,9,5,C.white).b(0,7,3,3,9,5,C.white);
  return m.a};
/* ===== cadeado ===== */
D.lock=function(){var m=VIC.mk();
  m.b(1,0,2,11,8,8,C.gold).b(1,0,2,11,1,8,C.gold2);m.b(5,3,8,7,6,9,C.gold2);
  m.b(2,8,3,4,12,7,C.steel2).b(8,8,3,10,12,7,C.steel2).b(3,12,3,9,14,7,C.steel2).b(2,12,3,3,13,7,C.steel2).b(9,12,3,10,13,7,C.steel2);
  return m.a};
/* ===== presente ===== */
D.gift=function(){var m=VIC.mk();
  m.b(0,0,0,12,7,12,C.red).b(-1,7,-1,13,10,13,C.red2);
  m.b(5,0,-0.0,7,7,12,C.yellow).b(5,7,-1,7,10,13,C.yellow).b(0,0,5,12,7,7,C.yellow).b(-1,7,5,13,10,7,C.yellow);
  m.b(3,10,3,5,12,5,C.yellow).b(7,10,7,9,12,9,C.yellow).b(5,10,5,7,13,7,C.yellow);
  return m.a};
/* ===== ampulheta ===== */
D.tempo=function(){var m=VIC.mk();
  m.b(1,0,1,11,1,11,C.wood).b(1,12,1,11,13,11,C.wood);
  m.b(2,1,2,10,3,10,C.sky).b(3,3,3,9,5,9,C.sky).b(5,5,5,7,7,7,C.sky).b(3,8,3,9,10,9,C.sky).b(2,10,2,10,12,10,C.sky);
  m.b(4,1,4,8,2,8,C.yellow).b(5,2,5,7,3,7,C.yellow).b(5,10,5,7,11,7,C.yellow);
  return m.a};
/* ===== check ===== */
D.ok=function(){var m=VIC.mk();
  m.b(1,5,2,3,7,4,C.green2).b(2,4,2,4,6,4,C.green2).b(3,3,2,5,5,4,C.green2).b(4,2,2,6,4,4,C.green).b(5,3,2,7,6,4,C.green).b(6,5,2,8,8,4,C.green).b(7,7,2,9,10,4,C.green3).b(8,9,2,10,12,4,C.green3);
  return m.a};
/* ===== calendário ===== */
D.calendario=function(){var m=VIC.mk();
  m.b(0,0,2,14,12,6,C.white);m.b(0,9,2,14,12,6,C.red);m.b(3,12,3,4,14,5,C.steel2).b(10,12,3,11,14,5,C.steel2);
  m.b(6,6,6,8,8,7,C.red2).b(2,6,6,4,8,7,C.steel).b(10,6,6,12,8,7,C.steel).b(2,2,6,4,4,7,C.steel).b(6,2,6,8,4,7,C.steel).b(10,2,6,12,4,7,C.steel);
  return m.a};
/* ===== abelha ===== */
D.abelha=function(){var m=VIC.mk();
  m.b(3,2,3,11,8,7,C.yellow).b(5,2,3,6,8,7,C.black).b(8,2,3,9,8,7,C.black).b(11,3,4,13,7,6,C.black);
  m.b(4,8,2,7,11,4,C.steel3).b(7,8,6,10,11,8,C.sky);
  m.b(12,4,6,13,5,7,C.white).b(12,6,6,13,7,7,C.white);
  return m.a};
/* ===== casa ===== */
D.casa=function(){var m=VIC.mk();
  m.b(1,0,1,13,8,11,C.par);m.b(0,8,0,14,9,12,C.red2).b(1,9,1,13,10,11,C.red).b(3,10,2,11,11,10,C.red).b(5,11,3,9,12,9,C.red);
  m.b(5,0,11,9,6,12,C.wood).b(11,3,11,13,6,12,C.sky);
  return m.a};
/* ===== pata (animais) ===== */
D.pata=function(){var m=VIC.mk();
  m.b(4,1,2,10,6,5,C.brown).b(3,2,2,11,5,5,C.brown);
  m.b(1,6,2,3,9,5,C.brown).b(5,7,2,7,10,5,C.brown).b(8,7,2,10,10,5,C.brown).b(11,6,2,13,9,5,C.brown);
  return m.a};
})();

(function(){
var C=VIC.C,D=VIC.D;
function ring(u,v,cx,cy,r1,r2){var d=Math.hypot(u+.5-cx,v+.5-cy);return d>=r1&&d<=r2}
function ang(u,v,cx,cy){return Math.atan2(v+.5-cy,u+.5-cx)*180/Math.PI}

function pip(x,y,P){var c=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var xi=P[i][0],yi=P[i][1],xj=P[j][0],yj=P[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c}
function inA(a,a0,a1){return a>=a0&&a<=a1}
function lineD(u,v,x0,y0,x1,y1,w){var dx=x1-x0,dy=y1-y0,t=((u+.5-x0)*dx+(v+.5-y0)*dy)/(dx*dx+dy*dy);if(t<0||t>1)return false;var px=x0+t*dx,py=y0+t*dy;return Math.hypot(u+.5-px,v+.5-py)<=w}
/* colher tudo: cesta com foice */
D.colher=function(){var m=VIC.mk();
  return m.flat(24,22,function(u,v){var x=u+.5,y=v+.5;
    // cesta
    if(v>=12&&v<=13&&u>=1&&u<=15)return C.wood2;
    if(v>=14&&v<=21){var ins=v>=20?1:0;if(u>=1+ins&&u<=15-ins)return ((u+v)%2)?C.tan:C.tan2}
    if(Math.hypot(x-8.5,y-12.5)>=6.3&&Math.hypot(x-8.5,y-12.5)<=8.1&&v<=12)return C.wood;
    // produtos
    if(v>=9&&v<=11&&u>=2&&u<=5)return C.red;if(v===8&&u>=3&&u<=4)return C.green2;
    if(v>=8&&v<=11&&u>=7&&u<=11)return ((u+v)%4===0)?C.green:C.green3;
    if(v>=9&&v<=11&&u>=12&&u<=14)return C.orange;
    // foice
    if(lineD(u,v,16,13,23.2,20.8,1.05))return (v%3===0)?C.wood3:C.wood;
    var d=Math.hypot(x-17,y-6.5),a=ang(u,v,17,6.5);
    if(d>=3.6&&d<=6.8&&(a<=-8||a>=165))return d>5.8?C.steel2:C.steel;
    if(d>=3.6&&d<=6.8&&a>-8&&a<40&&d>5)return C.steel2;
    return null},2).a};

/* engrenagem */
D.config=function(){var m=VIC.mk();
  return m.flatc(16,function(u,v){var d=Math.hypot(u+.5-8,v+.5-8),a=Math.atan2(v+.5-8,u+.5-8);
    var tooth=Math.cos(a*8)>.15?7.9:6.1;
    if(d<=2.6)return null;if(d<=3.6)return C.steel3;
    if(d<=tooth)return d>5?C.steel:C.steel2;return null},2).a};
/* mover: setas nas 4 direções */
D.mover=function(){var m=VIC.mk();
  return m.flatc(16,function(u,v){var x=u+.5,y=v+.5;
    if(Math.abs(x-8)<=1&&Math.abs(y-8)<=5)return C.blue;if(Math.abs(y-8)<=1&&Math.abs(x-8)<=5)return C.blue;
    if(Math.abs(x-8)<=1.6&&Math.abs(y-8)<=1.6)return C.blue2;
    if(pip(x,y,[[8,.1],[11,3.2],[5,3.2]]))return C.blue3;
    if(pip(x,y,[[8,15.9],[11,12.8],[5,12.8]]))return C.blue3;
    if(pip(x,y,[[.1,8],[3.2,5],[3.2,11]]))return C.blue3;
    if(pip(x,y,[[15.9,8],[12.8,5],[12.8,11]]))return C.blue3;
    return null},2).a};

/* estrela XP */
D.xp=function(){var m=VIC.mk();var P=[];for(var i=0;i<10;i++){var r=i%2?3.2:7.8,a=-Math.PI/2+i*Math.PI/5;P.push([8+Math.cos(a)*r,8.6+Math.sin(a)*r])}
  return m.flatc(16,function(u,v){if(pip(u+.5,v+.5,P))return (u+v<14)?C.gold3:C.gold;return null},2).a};

/* moeda koin com K */
var KB=["#...#","#..#.","#.#..","##...","#.#..","#..#.","#...#"];
var KB=["#...#","#..#.","#.#..","##...","#.#..","#..#.","#...#"];
D.koin=function(){var m=VIC.mk();
  return m.flatc(16,function(u,v){var d=Math.hypot(u+.5-8,v+.5-8);if(d>7.7)return null;if(d>6.3)return C.gold2;
    var ku=u-5,kv=v-4.5;if(ku>=0&&ku<5&&kv>=0&&kv<7&&KB[Math.floor(kv)].charAt(ku)==='#')return 0x9a6f08;
    return (u+v<10)?C.gold3:C.gold},2).a};

/* girar */
D.girar=function(){var m=VIC.mk();
  return m.flatc(16,function(u,v){var x=u+.5,y=v+.5,d=Math.hypot(x-8,y-9),a=Math.atan2(y-9,x-8)*180/Math.PI;
    if(d>=4.1&&d<=6.4&&!(a>-100&&a<-8))return (a>0)?C.blue:C.blue2;
    if(pip(x,y,[[8.2,.2],[8.2,7.6],[15.4,3.9]]))return C.blue3;
    return null},2).a};

/* check */
D.ok=function(){var m=VIC.mk();
  return m.flatc(16,function(u,v){var x=u+.5,y=v+.5;if(lineD(u,v,2.2,8.6,6,12.4,1.25)||lineD(u,v,6,12.4,14,3.4,1.35))return (x<6.5)?C.green2:C.green;return null},2).a};

/* evoluir: seta para cima */
D.evoluir=function(){var m=VIC.mk();
  return m.flatc(16,function(u,v){var x=u+.5-8;if(v>=8&&Math.abs(x)<=2.2&&v<=15)return C.green2;if(v<=8&&Math.abs(x)<=(v+.5)*1.1&&v>=0)return C.green;return null},2).a};
/* pá */
D.pa=function(){var m=VIC.mk();
  return m.flatc(16,function(u,v){var x=u+.5,y=v+.5;
    if(lineD(u,v,11.5,4,7,9.5,.95))return (u+v)%3===0?C.wood3:C.wood;
    if(pip(x,y,[[10,1],[15,3.5],[14,5],[9.5,2.8]]))return C.wood3;
    if(pip(x,y,[[6.2,8],[10.4,10],[7,15.5],[1.5,13.5]]))return (x-y>-5)?C.steel:C.steel2;
    return null},2).a};

/* enxada */
D.enxada=function(){var m=VIC.mk();
  return m.flatc(16,function(u,v){var x=u+.5,y=v+.5;
    if(lineD(u,v,2,14.5,11,5,.95))return (u+v)%3===0?C.wood3:C.wood;
    if(pip(x,y,[[9,2],[14.5,4],[15.5,9],[12,12],[11,6]]))return (x+y>19)?C.steel:C.steel2;
    return null},2).a};

/* pata */
D.pata=function(){var m=VIC.mk();
  return m.flatc(16,function(u,v){var x=u+.5,y=v+.5;
    if(Math.hypot(x-2.8,y-7)<=1.7||Math.hypot(x-6,y-3.6)<=1.8||Math.hypot(x-10,y-3.6)<=1.8||Math.hypot(x-13.2,y-7)<=1.7)return C.brown;
    if(Math.hypot((x-8)/4.4,(y-11.6)/3.5)<=1)return C.wood;return null},2).a};

/* abelha */
D.abelha=function(){var m=VIC.mk();
  var rows=["....sss..sss....","...sSSSssSSSs...","...ssSSssSSs....","..bbbyyybbyyb...","..byyybbyyybb...","bbbyyybbyyyyb...","bbbbyybbyyybb...","..bbbyybbbyb....","...bbbbbbbb.....","....bbbbbb......"];
  var pal={'s':C.sky,'S':C.white,'b':C.black,'y':C.yellow};
  return m.sp(rows,pal,2).a};
['ok','mover','girar','pata'].forEach(function(k){D[k].flat=1});
['colher','config','mover','xp','koin','girar','ok','evoluir','pa','enxada','pata','abelha'].forEach(function(k){D[k].flat=1});
D.pkoin=function(){var m=VIC.mk();
  return m.flat(16,10,function(u,v){var x=u+.5,y=v+.5;if(u===0||u===15||v===0||v===9)return C.green2;if(Math.hypot(x-8,y-5)<=3)return (Math.hypot(x-8,y-5)>2.1)?C.gold2:C.gold;if((u===2||u===13)&&(v===2||v===7))return C.green3;return C.green},2).a};
D.pkoin.flat=1;
})();

(function(){
var C=VIC.C,D=VIC.D;
D.arvore=function(){var m=VIC.mk();
  m.b(5,0,5,8,5,8,C.wood).b(2,4,2,11,7,11,C.green2).b(3,7,3,10,10,10,C.green).b(4,10,4,9,13,9,C.green3).b(5,13,5,8,14,8,C.green3);
  m.b(3,5,3,5,6,5,C.red).b(8,6,8,10,7,10,C.red);
  return m.a};
D.flor=function(){var m=VIC.mk();
  m.b(5,0,5,7,7,7,C.green2).b(7,2,5,10,3,7,C.green).b(2,3,5,5,4,7,C.green);
  m.b(5,8,2,7,12,4,C.pink).b(5,8,8,7,12,10,C.pink).b(2,8,5,4,12,7,C.pink).b(8,8,5,10,12,7,C.pink);
  m.b(4,7,4,8,13,8,C.pink).b(5,9,5,7,13,7,C.yellow);
  return m.a};
D.roupas=function(){var m=VIC.mk();
  return m.flat(16,14,function(u,v){var x=u+.5,y=v+.5;
    if(v<=4&&u>=0&&u<=15&&(u<=3||u>=12||v<=2)&&!(v<=1&&u>=5&&u<=10)&&!(v===0))return C.blue;
    if(v>=2&&u>=3&&u<=12)return C.blue;
    if(v<=1&&u>=5&&u<=10&&v===1)return C.blue2;
    if(v>=3&&v<=13&&u>=3&&u<=12)return (v>=10)?C.blue2:C.blue;
    return null},2).a};
D.roupas.flat=1;
D.mapa=function(){var m=VIC.mk();
  m.p(0,0,0,14,2,12,C.par,C.par2,3);m.b(1,2,2,5,3,6,C.green3).b(7,2,5,12,3,9,C.green3).b(5,2,8,7,3,10,C.sky);
  m.b(9,3,3,10,6,4,C.red).b(10,5,3,12,6,4,C.red);
  return m.a};
D.animais=D.pata;
D.plantas=D.plantar;
D.terreno=D.piso;
D.constr=D.galpao;
})();

