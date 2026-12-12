/* Centro de Cruzamento: construção 5x5 em blocos, 3 níveis (1, 2 e 3 casais) */
/* tabelas do cruzamento (precisam existir antes do primeiro desenho da fazenda) */
var BRDDEF={t:[3600,14400,43200,86400],p:[.5,.2,.05,.001],grow:[900,3600,14400,43200,86400],mult:[1,2,3,5,10],sellf:[1,1.5,2.5,4,8],fee:[.5,.75,1.25,2],
  mklo:[0,.75,1.25,2,4],mkhi:[0,2,4,10,30],cap:[1,2,3],upLvl:[20,35],upCost:[12000,40000]};
var TIERC=['','#9aa3ad','#5fae3f','#3d86d8','#9b5bd6','#f2b61f'];
var ANBM={};
var ANSPK=null;
var BRDSPR=[];
var PP={m:null,f:null};
var MKA={list:[],mine:[],ok:0,busy:0};
DECO.centro={e:'💞',n:'Centro de Cruzamento',cost:3000,w:5,h:5,lvl:8};
SCLD.centro=2.15;
BMD.centro=[{b:centroBoxes(1)},{b:centroBoxes(2)},{b:centroBoxes(3)}];
