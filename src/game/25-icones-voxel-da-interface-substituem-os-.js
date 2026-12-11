/* ===== ícones voxel da interface (substituem os emojis; Koin e PKoin ficam como estavam) ===== */
var VICU_C={};
if(window.__ICC){try{var _c=window.__ICC;Object.assign(VXIC,_c.x||{});Object.assign(VICU_C,_c.u||{});Object.assign(TVI,_c.t||{})}catch(e){}}
function icCount(){var n=0,k;for(k in VXIC)if(VXIC[k])n++;for(k in VICU_C)if(VICU_C[k])n++;for(k in TVI)if(TVI[k])n++;return n}
var ICSV=icCount(),ICDONE=!!(window.__ICC&&window.__ICC.d);
function icSave(f){try{var n=icCount();if(!f&&n<=ICSV||!window.__icPut||!window.__ICK)return;ICSV=n;var x={},u={},t={},k;for(k in VXIC)if(VXIC[k])x[k]=VXIC[k];for(k in VICU_C)if(VICU_C[k])u[k]=VICU_C[k];for(k in TVI)if(TVI[k])t[k]=TVI[k];window.__icPut(window.__ICK,{x:x,u:u,t:t,d:ICDONE?1:0})}catch(e){}}
setInterval(icSave,8000);
function VICU(n){
  if(n in VICU_C)return VICU_C[n];
  var u=null;try{var f=VIC.D[n];if(f){var fl=f.flat;u=vxIconRender(null,VIC.parts(f()),fl?28:45,fl?28:32.96)}}catch(e){u=null}
  VICU_C[n]=u;return u;
}
(function(){
var C=VIC.C,D=VIC.D;
function S(n,rows,pal,th){D[n]=function(){var m=VIC.mk();var W=0;rows.forEach(function(r){if(r.length>W)W=r.length});var R=rows.map(function(r){while(r.length<W)r+='.';return r});return m.sp(R,pal,th||2).a};D[n].flat=1}
function F(n,w,h,f,th){D[n]=function(){return VIC.mk().flat(w,h,f,th||2).a};D[n].flat=1}
var K=0x2b2b2b,W=0xf4f4f4;
/* céu / relógio */
S('sol',['......y......','.y....y....y.','..y.......y..','....yyyyy....','...yyyyyyy...','...yyyyyyy...','yy.yyyyyyy.yy','...yyyyyyy...','...yyyyyyy...','....yyyyy....','..y.......y..','.y....y....y.','......y......'],{y:C.gold});
S('amanhecer',['..............','..............','..............','.....oooo.....','...ooyyyyoo...','..ooyyyyyyoo..','..oyyyyyyyyo..','rrrrrrrrrrrrrr','..............','.rrrrrrrrrrrr.'],{o:C.orange,y:C.gold,r:C.red2});
S('tarde',['..............','.....yyyy.....','...yyyyyyyy...','..yyyyyyyyyy..','..yyyywwwyyy..','...yyywwwwww..','....wwwwwwwwww','...wwwwwwwwwww','....wwwwwwwww.'],{y:C.gold,w:C.white});
S('entardecer',['..............','..............','......oo......','....oooooo....','...oooooooo...','..oooooooooo..','pppppppppppppp','.pppppppppppp.','..pppppppppp..'],{o:C.orange,p:C.purple});
/* flocos / vento */
F('neve',14,14,function(u,v){var x=u+.5-7,y=v+.5-7;var a=Math.abs(x),b=Math.abs(y),d=Math.abs(Math.abs(x)-Math.abs(y));if(a<.75||b<.75||d<.8)return Math.hypot(x,y)<6.3?C.sky:null;if(Math.hypot(x,y)<1.4)return C.white;return null});
S('vento',['..............','..bbbbbbb.....','........bb....','..bbbbbbbbb...','.........bb...','bbbbbbbbbb....','.......bb.....','...bbbbb......'],{b:C.blue2});
/* roupas */
S('calca',['..bbbbbbbb..','..bBBBBBBb..','..bbbbbbbb..','..bbbbbbbb..','..bbb..bbb..','..bbb..bbb..','..bbb..bbb..','..bbb..bbb..','..bbb..bbb..','..BBB..BBB..'],{b:C.blue,B:C.blue2});
S('vestido',['...rr..rr...','...rrrrrr...','....rrrr....','....RRRR....','...rrrrrr...','..rrrrrrrr..','..rrrrrrrr..','.rrrrrrrrrr.','.rrrrrrrrrr.','.RRRRRRRRRR.'],{r:C.red,R:C.red2});
S('sapato',['............','............','..bbb.......','..bbb.......','..bbbbb.....','..bbbbbbb...','.wwwwwwwwww.','.sssssssssss'],{b:C.blue,w:C.white,s:C.steel3});
S('oculos',['............','.kkkkkkkkkk.','.kkkk..kkkk.','.kkkk..kkkk.','..kk....kk..'],{k:K});
S('cartola',['...kkkkkk...','...kkkkkk...','...kkkkkk...','...rrrrrr...','.kkkkkkkkkk.'],{k:K,r:C.red});
S('mochila',['...bbbbbb...','..bbbbbbbb..','..bbbbbbbb..','..bYYYYYYb..','..bYbbbbYb..','..bYbbbbYb..','..bbbbbbbb..','..bbbbbbbb..'],{b:C.blue2,Y:C.gold});
S('vara',['........bb..','.......b.b..','......b..b..','.....b...b..','....b....b..','...b.....r..','..b.....rrr.','.b.......r..','b...........'],{b:C.wood,r:C.red});
S('ancora',['.....kk.....','....kkkk....','.....kk.....','..kkkkkkkk..','.....kk.....','.....kk.....','k....kk....k','kk...kk...kk','.kk..kk..kk.','..kkkkkkkk..','....kkkk....'],{k:C.steel3});
S('mascara',['............','.rrrrrrrrrr.','rrrrrrrrrrrr','rrwwrrrrwwrr','.rrwwrrwwrr.','..rrrrrrrr..'],{r:C.red,w:W});
S('pirata',['kkkkkkkkkk....','kwwwwkkkkk....','kwkkwkkkkk....','kwwwwkkkkk....','kkwwkkkkk.....','kkkkkkkkk.....','k.............','k.............','k.............'],{k:K,w:W});
S('asas',['bb........bb','bbb......bbb','bbbb....bbbb','.bbbb..bbbb.','..bbb..bbb..','...bb..bb...','....b..b....'],{b:C.sky});
S('arvorenatal',['.....yy.....','.....yy.....','....gggg....','...gggggg...','....gggg....','...gggggg...','..gggrgggg..','.gggggggggg.','.....bb.....','.....bb.....'],{g:C.green2,y:C.gold,r:C.red,b:C.wood});
S('gato',['b..........b','bb........bb','bbb......bbb','bbbbbbbbbbbb','bbwkbbbbwkbb','bbbbbppbbbbb','.bbbbpbbbbb.','..bbbbbbbb..'],{b:C.steel2,k:K,w:W,p:C.pink});
S('anjo',['....gggg....','...g....g...','....gggg....','...ssssss...','..ssssssss..','..sksssksss.','..ssssssss..','...srrrrs...','....ssss....'],{g:C.gold,s:0xf0c8a0,k:K,r:C.red});
S('feliz',['...yyyyyy...','..yyyyyyyy..','.yyyyyyyyyy.','.yykyyyykyy.','.yyyyyyyyyy.','.ykyyyyyykY.','.yykkkkkkyy.','..yyyyyyyy..','...yyyyyy...'],{y:C.gold,k:0x7a4a10,Y:C.gold});
/* cabeças dos clientes */
function head(o){return function(){return VIC.mk().flat(14,14,function(u,v){
  var skin=o.skin||0xf0c8a0,hair=o.hair,ins=u>=3&&u<=10&&v>=4&&v<=11&&!((u===3||u===10)&&(v===4||v===11));
  var hat=o.hat;
  if(hat==='straw'){if(v===3&&u<=13)return C.tan;if(v>=1&&v<=2&&u>=4&&u<=9)return v===2?C.red:C.tan}
  if(hat==='cowboy'){if(v===3&&u>=1&&u<=12)return C.wood;if(v>=1&&v<=2&&u>=4&&u<=9)return C.wood2}
  if(hat==='chef'){if(v===3&&u>=3&&u<=10)return W;if(v>=0&&v<=2&&u>=3&&u<=10&&!((u===3||u===10)&&v===0))return 0xe9e9e9}
  if(hat==='wizard'){var w2=[[6,7],[5,8],[4,9]];if(v<3&&u>=w2[v][0]&&u<=w2[v][1])return C.purple;if(v===3&&u>=2&&u<=11)return C.purple2}
  if(hat==='crown'){if(v===2&&(u===4||u===6||u===7||u===9))return C.gold;if(v===3&&u>=4&&u<=9)return v===3&&(u===6||u===7)?C.red:C.gold}
  if(hat==='helmet'){if(v>=1&&v<=3&&u>=3&&u<=10&&!(v===1&&(u<5||u>8)))return C.red;if(v===4&&u>=2&&u<=11)return C.red2}
  if(hat==='cap'){if(v>=2&&v<=3&&u>=4&&u<=9)return (v===2&&(u===6||u===7))?C.red:W}
  if(hat==='tophat'){if(v>=0&&v<=2&&u>=4&&u<=9)return v===2?C.red:K;if(v===3&&u>=2&&u<=11)return K}
  if(ins){
    if(v===7&&(u===5||u===8))return K;
    if(v===9&&(u===6||u===7))return C.red2;
    if(o.gl&&v>=6&&v<=7&&((u>=4&&u<=6)||(u>=7&&u<=9)))return (v===6||u===6||u===7||u===4||u===9)&&!(v===7&&(u===5||u===8))?C.steel3:skin;
    if(o.beard&&v>=9&&!(v===9&&(u===6||u===7)))return o.beard;
    if(hair&&(v<=5||((u===3||u===10)&&v<=(o.long?11:7))))return hair;
    return skin}
  if(hair&&o.long&&(u===3||u===10||u===2||u===11)&&v>=5&&v<=11&&(u===3||u===10||(u===2||u===11)&&v<=10))return hair;
  if(hair&&v===3&&u>=4&&u<=9&&!hat)return hair;
  if(v>=12&&u>=2&&u<=11)return o.shirt||C.blue;
  return null},o.th||2).a}}
var HD={
 vovo:{hair:W,long:1,shirt:C.purple},vovo2:{hair:0xdddddd,beard:0xdddddd,shirt:C.green2},
 fazendeira:{hat:'straw',hair:C.wood,long:1,shirt:C.green2},
 prof:{hair:C.wood3,gl:1,shirt:0x888888},
 bombeiro:{hat:'helmet',hair:C.wood3,shirt:C.gold},
 medica:{hat:'cap',hair:C.wood,long:1,shirt:C.sky},
 menina:{hair:C.wood,long:1,shirt:C.pink},
 principe:{hat:'crown',hair:C.wood,shirt:C.purple},
 princesa:{hat:'crown',hair:C.yellow,long:1,shirt:C.pink},
 cozinheiro:{hat:'chef',hair:C.wood3,shirt:W},
 mago:{hat:'wizard',hair:W,beard:W,shirt:C.purple2},
 vaqueiro:{hat:'cowboy',hair:C.wood3,shirt:C.red},
 prefeito:{hat:'tophat',hair:C.wood3,shirt:K},
 pessoa:{shirt:C.steel2},cabelo:{hair:C.pink,long:1,shirt:C.blue}
};
Object.keys(HD).forEach(function(k){D[k]=head(HD[k]);D[k].flat=1});

S('livros',['.rrrrrrrrr..','.rwwwwwwwr..','.rrrrrrrrr..','gggggggggg..','gWWWWWWWWg..','gggggggggg..','bbbbbbbbbbb.','bWWWWWWWWWb.','bbbbbbbbbbb.'],{r:C.red,g:C.green2,b:C.blue,w:C.white,W:C.white});
S('gema',['...wwwwww...','..wsssssss..','.wsSSSSSSs..','..sSSSSSSs..','...sSSSSs...','....sSSs....','.....ss.....'],{w:C.white,s:C.sky,S:C.blue});
S('arcoiris',['...rrrrrrr...','.rrooooooorr.','rroyyyyyyyorr','royygggggyyor','royg.....gyor','royg.....gyor'],{r:C.red,o:C.orange,y:C.yellow,g:C.green});
S('alfinete',['...rrrr...','..rrrrrr..','..rrwwrr..','..rrwwrr..','...rrrr...','....rr....','....rr....','.....r....'],{r:C.red,w:C.white});
S('frigideira',['............','.kkkkkkkk...','kkkkkkkkkk..','kkwwkkkkkk..','kwyywkkkkkbb','kkwwkkkkkbbb','.kkkkkkkk...'],{k:K,w:W,y:C.gold,b:C.wood});
S('microscopio',['....sss.....','....sss.....','...sss......','...sss...b..','..ssss..bbb.','..sss...bb..','.sss...bb...','kkkkkkkkkkk.','.kkkkkkkkk..'],{s:C.steel2,b:C.steel3,k:K});
})();