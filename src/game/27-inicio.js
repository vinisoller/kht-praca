
var VIC_NAMES=['colher','plantar','loja','config','mover','pa','enxada','galpao','piso','missoes','trofeu','ajuda','adubo','guardar','vender','xp','girar','lock','gift','tempo','ok','calendario','abelha','casa','pata','arvore','flor','roupas','mapa','evoluir','sol','amanhecer','tarde','entardecer','neve','vento','calca','vestido','sapato','oculos','cartola','mochila','vara','ancora','mascara','pirata','asas','arvorenatal','gato','anjo','feliz','livros','gema','arcoiris','alfinete','frigideira','microscopio','vovo','vovo2','fazendeira','prof','bombeiro','medica','menina','principe','princesa','cozinheiro','mago','vaqueiro','prefeito','pessoa','cabelo','casaco','cachecol','adubo_simples','adubo_rico','adubo_dourado','adubo_magico'];
Object.assign(VGRID,{"🪺":"cf9963,cb9661,bb8a5a,c6925e,ab7e50,9b9257,956c43,b38456,8eb9c5,4fb1c7,6f8545,a6794d,a2764a,b7895a|..................../..................../..................../...ABCBDBBADCE.DB.../....DBAAACDDAAAADB../..BCBBDFFGGGGFBAADH./..BDHCIIJJGKIIJGDADE/C.DCGGJJJJKJIJJFLDDL/DHBMEFJJJJJIIJJNHBHG/.CENCABIIJJJJIFNDHMG/..DCCDBFJJFFDCNNDEM./..EBCNNNCNNCDCDDNMH./...MHNNNECDDBNLMLHL./..KKKHHEHLMLEHLMLM../.KKKKKFEMLMMMMMMG.../...KKKKMLMMMMMG...../...KKK...GMMG......./...K................/..................../....................","🫙":"98700a,9e740b,cca529,b6860e,dedfb8,e1d6b4,ded1ae,e4daba,dfd3b0,e6dbbc,dccfab,ece3c7,fcf7e3,e3d8b7|......AAABBAAA....../....BBBBBBBBBBBB..../....CCDBBBBBBDDC..../....CCECCCCCCCCC..../....FGHCCCCCCHGI..../....JHFIIKKKIIFJH.../...HJLJJJJJJJJJJH.../...JMMLJJJJJJJJJJ.../...JMMLJJJJJJJJJJ.../...JMMLJJJJJJJJJJ.../...JMMLJJJJJJJJJJ.../...JMMLJJJJJJJJJJ.../...JMMJJJJJJJJJJJ.../...JMMJJJJJJJJJJJ.../...JMMLJJJJJJJJJJ.../...JMMJJJJJJJJJJJ.../...JJJNFFFFFFNHJJ.../...JIKKKKKKKKKKIJ.../...HFKKKKKKKKKKFH.../.....HHNNNNNNHH.....","🪶":"7a4f38,9e6837,a76d35,8b5b3a,7e553d,ad7137,6e4739,916340,af763d,c29668,b5814e,caa882,cbb393,d3c2ad|ABBC................/BDDBECC............./CFFEGDFDH.........../CFBAEDAGEFC........./.FFFFFBGGFCA......../...CFHGGEAHGD......./..BCCHHCFBGGEI....../....CFFFEGGGEIH...../....CFFCDAADHHGE..../......FFFIIIIHEGJ.../.......IIIIBGGEEJ.../........IKKDGGEKLL../........IKKKJJJLLLM./.........KJJJLLMLNM./..........JJLLMNNMM./............LMMNNNM./.............MMMMNN./..................N./...................N/...................N","🍦":"f9e4c2,e3bb83,f5dcb5,ffebca,efcb97,e0b169,fef2dd,ebc287,fce9ca,f2d1a0,e58f27,ea9b2e,f4ad3c,eda53a|.........AB........./........CAAB......../.........ADEF......./........GGDHB......./.......IGDJHB......./.......CCEHECI....../......GGDIDDDC....../.....CGDDDDDCHB...../......GAACJHHHB...../.....IIJJEEJJAD...../.....GDDDDDDDAEF..../.....GDDDDDCJHH...../.....BJJEEHHHBF...../......KKLLLKKK....../......MMMNNMMM....../.......LMMMML......./.......LLKKKK......./.......LMLLNL......./.......LMLLNN......./........KKKK........","🍔":"d07c22,e17f18,e1af4f,e89732,f0c352,e48d23,e3881e,ee9c2e,f1a436,bbd024,f7ae3a,ce9a3c,957261,9f5b48|......AABAABBB....../....ABCDBEEFCBBB..../...BBBEDBBBDDBCFBA../..GBBFBBEDEGDDCGBG../.FFGBECBBBCBDCBBGFF./.HHFGGBBEEBBEFGGFHH./.DHHHFFGGGGGGFFHHHI./.IIIHHHHHHHHHHHHIII./.JIKIIIIIIIIIIIKKIJ./.JJFHIKKKKKKKKKHFLJ./.JJJJLAGGFFFFFFLJJJ./.LJJJJJJJJJJJJJJJJC./.MLKFBBFJJJLAAALCLM./.MMMCKBBBAABBBILMMN./..NMMMCEKHHHKEMMMMA./..DMNMMMCKHKCMMNMCH./..KDCCMMMCECMMMEEHK./...KHDCEEEEEEEIFHK../....KKKIHHHHHIKKK.../......KKKKKKKKK.....","🦴":"efdabf,f1dec2,e9d1b8,debca8,f8e4c7,fceacc,f6e3c6,d9b8a5,dec1ab,d3b39f,dcbaa7,f6e0c4,f1e0c3,f9e7c9|....ABAC............/....DEFF............/....DGFF............/..HICFFF............/JAFFFFFF............/KAFFFFFFE.........../HILELGFFFM........../.KDDDDAFFFB........./.....JDAFFFB......../......HDCFFFM......./.......HDAFFFG....../........HDBFFFG...../.........KDLFFFFFFB./..........KIGFFFFFFN/...........HIFFFFNLI/............DNFFBDDH/............DEFFC.../............DLFF..../............DCEL..../.............HHJ....","🥩":"f7a29d,fcd2bb,f5bfa8,de1a31,e63846,f6c9ad,dc0d28,f38a88,d00e27,f06063,f6b1a1,feddcd,fea8a6,dc0e29|...............ABC../.............DECBFF./............DEEFEGH./...........IEHFJGGDF/........FFKFBLLLHGGC/...FFFKHHJEDCLMMLDGC/..BHEEEJDGGGBLMMLDDC/.BJEJJEDGGGGHLLLLHAC/FKNJJEGGGGGGDBLAJHBK/FHNJEGGGGGGGJCDGGNFM/FAGGGGGGGGGJFEGGGGMA/CBJGGGGGGGJFEGGGGDM./CBBAJEDDEHFEGGGGNHA./AJHKBBBBCHDGGGGNHM../AHDGNDAHNGGGGGDHMA../.MHDGGJEGGGGNJAMM.../.AMAENEEGGDJHMMM..../..AMMAHHHHMMMMA...../....AMMMMMMMA......./....................","🍼":"fba628,ffb64d,289af1,d2b987,ffa828,30a7ec,8faea4,45b0df,adc8d1,dce4e0,c4d3d6,eff0e5,fbfaf6,f5f3e7|..................../.................ABA/............CDBBAAEA/..........FCCGEBEEA./.........GFFFHAEEE../.......IJJHCFCGEEEA./......KLMMIFFCCGAA../.....KLMMMLHCFFCFG../...IKLMMNNNJHFCFFC../..KJLNMNNNNNJHFCF.../.KLNNNNNNNNNNNI...../ILNNNNNNNNNNNLI...../INNNNNNNNNNNNK....../ILNNNNNNNNNNJK....../IJNNNNNNNNNKI......./.KLNNNNNNNJI......../..KLNNNNNJI........./...KLNNNLK........../....IKJJK.........../....................","🧵":"efc185,ab8a75,f7cf92,de9b64,e6a669,056ab6,109ced,1c85c8,007ece,0494eb,0090e9,0087db,1aa6f3,d1bb90|.....AAAABBAAAA...../....ACCCADDACCCA..../....DEEEEEEEEEED..../.....DDDDDDDDDD...../......FBBBBBBB....../......GGHIIIFF....../......JGGKKLIF....../......JMMJKLIF....../......GMMJKLFF....../......GGJKKKIF....../......JMMJKLIF....../.....LGMMJKLFF....../.....IGMGKKLIF....../.....LJGGKKLIF....../......GMMJKLFF....../....INCNNNNNNCC...../....BNCCCCCCCCCA..../....DHEAAAAAAEED..../.....BHBEEEEDDD...../........IIIIIII.....","🧦":"c7e1e4,c4dadc,b8d7df,c3dee1,daa4a0,e08b85,e85c52,bcc9cc,c9e3e6,8fc7e1,6db7dc,5fb2de,5babd6|......ABCDD........./......EEEEF........./......EFFEE........./......GGGGG..BBHHD../......IAAIH..HBBBH../......IIIIH..GGGGG../......IIIIB..FFFFF../......IIIAJ..EEEEE../.....DIICKL..IIIII../....DIIIJLLM.IIIII../...BIIIICLL..IIIII../..CIIIIIIK...AIIDJM./..IIIIIID...AIIDLLL./.KCIIIIH...AIIIIKLL./.LLJIA....DIIIIICL../.MLLD....HIIIIIIB.../..MM.....CAIIIIC..../........LLJAIA....../.........LLJI......./.........MLK........","🍢":"8e726e,836662,8a6d6a,856965,7e615d,eab057,f7c876,eec47e,a07c69,fdebc3,fce6b5,f8cf82,f9dda5,e5bf7f|.ABCADAA............/CBCBCBBBDC........../CBADACABBA........../AEDEDEBDA.........../ABBDEEAA............/AEEBDBAFGH........../ABABAIHGGGG........./CECCC.JGGGGG......../ADAA.HJGGGGG...KG.../CC...FJLGGGG..KLMKN./.....FGGGGGF.JLMKGM./......FFFFFMJLMKGMK./........FFNJLMKLMMG./..........KLMKLKMG../........KKGMKGKLF.../.......KJKKKGKLN..../.......JMKJMKLFNN.../........MIKJLF..NN../........JNMKF....NN./..........JM......NN","🌭":"e47e37,d96530,e56d32,fdd95c,f7b04c,e9923b,f5af3b,e89e3b,be5f31,f9c050,f8af3e,e9a639,f2aa3b,f5b03c|..................../...A................/.BCDC.............../.BCDEFGH............/.IBAEDJKL.........../HGMICMDGG.........../LNNHBFDFKG........../MNNNAADCFKG........./LNNNMIJJMKKGL......./LNNNNHIFEDDKKM....../.NNNNNFICCJEMKKL..../.LNNNNNFICFDCFGKG.../..NNNNNNHIBEDDDDHF../..LNNNNNNGFIBCCFDACB/...LNNNNNNNNMFBBHJCC/....LGNNNNNNNNNFIFCC/......MNNNNNNNNMIIII/........LNNNNNGH..../...........HMH....../....................","🍖":"f7dec0,f3cbab,ffeaca,ecbda2,c06720,c86d1e,ef9e78,cf701e,cd6f1e,d87634,ea885d,efab86,ff605e,fe6964|...AA.............../..BAC.............../.ACCC.............../.DACCA.EEEF........./...DAGHHIHHI......../....JHHHEFHHF......./...FIHHHHHHHHF....../..EHEIHHHHHHHHF...../..FHHHHHHHHJKGKJI.../..IHIIHHHHGBLBLLKF../..IHEFHHJDGMMDMMLJ../..FHIEIHDGMMMLMMNG../...IHHHGLMMMMGMMNG../....FHHBNMMMLADLBK../.....IJBBDLGDCCGDF../......JDNMMMDBCCG.../......IDNMMMBLACCCA./.......KDGNNBDDCCAA./........JKGGKFDCAD../..............DBB...","🍿":"f5b840,fcc64a,facb6d,fad8a0,fdd36c,da3720,ed4127,f6b49d,ed5d46,fadeb4,f49c83,fcf1ee,f7c6b4,f27d6b|.........A.AA......./........BBBCB......./.....ABBCDBAAA....../....AEEBBAACADA...../...ABEECCEEAEEBEB.../..FEEDEEDBCCBEEEBF../..GDBCCEEECADEECDG../..FHIDCEABEACJKILG../..FHGLGMCKJNGLNNMF../...KIJIHHGLKGLIKKF../...INHNKHGLNILIHN.../...GHKKNMGLNILGJI.../...FHIHIMGLNNLGLF.../....KGMIJGLNNJGJF.../....NIMGLGLNKMIHF.../....IKHGLGLNKHNK..../....FKKILGLNHKHN..../.....KNNMGLNMNMI..../......INMILNMN....../.........IM.........","🍗":"d6a78d,f8e2c2,e7cbb0,ffebca,d27856,cf7654,b15d38,cc7452,c8714f,d07755,a45430,bc6642,ab5732,c16c4a|..AB................/..CDB.............../..CBD.............../.BDDDB............../.CBDDD............../..ACBBA............./....AAEF............/.....GHEEI........../......GJEEEFI......./......KLEHEEEEJH..../.......MFLLEEEEEEI../.......MNHMEEEEEEEI./.......KLEHEEEEEEEJ./.......KMFFEEEEEEEEN/........MLLEEEEEEEEJ/........MLLEEEEEEEEJ/........KGFIGIEEEEE./.........MLFINEEEEH./..........MGIEEEEH../...........KMGLNN...","🟡":"fee35f,d7ad38,e3bd44,bf8c21,cfa230,b27b14,c69627,c49325,cc9e2d,b58017,ba861c,b8831a,bc891e,b17a13,b07812|........AABC......../.......ADBEEFA....../......AGBHEIHJ....../......IEEEBKLD....../.....AGHECLHHMF...../.....CBKKGNNHLO...../.....CGEELNNNNJ...../.....CGIINNNNNDH..../....ADICENNNDKDD..../....CEICENNNNDHMC.../....LEBBJNNNNDNMO.../...AGKGDNNNNNFHJO.../...CGHEKNNNNNNNNO.../...CGKGNNNNNNNNNO.../...CHJGLNNNNNNNN..../....KKGMNNNNNNNO..../....IGKHLNNNNNN...../.....DJDDNKNNNO...../.....EKLNMNNNO....../.......HLFOO........","🟤":"bd8353,8c5b35,9b673e,6e4323,82532f,5e3619,774a28,744827,7f502d,633a1c,693e20,663c1e,6c4121,5e3519,5c3418|........AABC......../.......ADBEEFA....../......AGBHEIHJ....../......IEEEBKLD....../.....AGHECLHHMF...../.....CBKKGNNHLO...../.....CGEELNNNNJ...../.....CGIINNNNNDH..../....ADICENNNDKDD..../....CEICENNNNDHMC.../....LEBBJNNNNDNMO.../...AGKGDNNNNNFHJO.../...CGHEKNNNNNNNNO.../...CGKGNNNNNNNNNO.../...CHJGLNNNNNNNN..../....KKGMNNNNNNNO..../....IGKHLNNNNNN...../.....DJDDNKNNNO...../.....EKLNMNNNO....../.......HLFOO........","🖤":"6d6b73,545259,47464c,4c4a51,49484e,4e4d53,504e55,3f3e44,444349,37363c,2f2e33,403f45,1c1c20,141418,27272c|..................../..........A........./......ABCDEFBA....../....ABEBGCCGGFD...../...ACCHGBGFGFIDC..../..ACGJKFBBGFGDIFB.../..IBELMCHHHHLFCLC.../.ADILINJKKKKOOKCHG../AIGDONNNMMOOOKKICH../AEEEGHNKHHHHHHLLHH../BICFEHNKHHHHHHHHHH../BIIJKKNMOMMMNMMMH.../BLLKKONMKKJHHJHHH.../AIEIEHOOHHHHHHHHH.../.DCIELOMHHHHHHHHB.../..HECIKMHHHHHHHIHB../..BLILKMIHHHHH..CHF./...BLLHLLHHHH....GHF/......LLHHH.......EH/....................","🪹":"f9e3a7,debc7f,e6c88b,cea567,d9b477,c5985a,d3ab6e,d1a96c,d7b174,c89b5e,cba062,c99e60,cca265,c59759,c49658|..................../..................../..................../..................../..................../..................../........AABC......../.......ADBEEFA....../......IEEEBKLD....../.....AGHECLHHMF...../.....CGEELNNNNJ...../.....CGIINNNNNDH..../....CEICENNNNDHM..../....LEBBJNNNNDNM..../...CGHEKNNNNNNNN..../...CGKGNNNNNNNNN..../....KKGMNNNNNNNO..../....IGKHLNNNNNN...../.....EKLNMNNNO....../....................","🔪":"995956,9c7366,97695c,890e1a,8e1e26,986e5f,880716,964b4a,800715,943436,986158,fed6ae,9d5c5b,880716|...............ABC../.............DECBFF./............DEEFEGH./...........IEHFJGGDF/........FFKFBLLLHGGC/...FFFKHHJEDCLMMLDGC/..BHEEEJDGGGBLMMLDDC/.BJEJJEDGGGGHLLLLHAC/FKNJJEGGGGGGDBLAJHBK/FHNJEGGGGGGGJCDGGNFM/FAGGGGGGGGGJFEGGGGMA/CBJGGGGGGGJFEGGGGDM./CBBAJEDDEHFEGGGGNHA./AJHKBBBBCHDGGGGNHM../AHDGNDAHNGGGGGDHMA../.MHDGGJEGGGGNJAMM.../.AMAENEEGGDJHMMM..../..AMMAHHHHMMMMA...../....AMMMMMMMA......./...................."});
function VGI(k){
  var key='g:'+k;if(key in VICU_C)return VICU_C[key];
  var u=null;
  try{var g=VGRID[k].split('|'),pal=g[0].split(','),rows=g[1].split('/'),N=rows.length,m=VIC.mk(),y,x,x1,ch;
    for(y=0;y<N;y++){var row=rows[y];x=0;while(x<N){ch=row.charAt(x);if(ch==='.'){x++;continue}x1=x;while(x1<N&&row.charAt(x1)===ch)x1++;m.b(x,N-1-y,0,x1,N-y,2,parseInt(pal['ABCDEFGHIJKLMNOP'.indexOf(ch)],16));x=x1}}
    u=vxIconRender(null,VIC.parts(m.a),28,28)}catch(e){u=null}
  VICU_C[key]=u;return u;
}

(function(){var C=VIC.C,D=VIC.D;
 function S2(n,rows,pal){D[n]=function(){var m=VIC.mk();var W=0;rows.forEach(function(r){if(r.length>W)W=r.length});return m.sp(rows.map(function(r){while(r.length<W)r+='.';return r}),pal,2).a};D[n].flat=1}
 S2('casaco',['...gg..gg...','..gggggggg..','.ggggWWgggg.','gggggWWggggg','ggg.gWWg.ggg','ggg.gWWg.ggg','ggg.gggg.ggg','ggg.gggg.ggg','.G..G..G..G.'],{g:C.green2,G:C.green3,W:C.white});
 S2('cachecol',['..rrrrrrrr..','.rwrwrwrwrr.','.rrrrrrrrrr.','..rrrr.rrr..','......rrr...','......wrw...','......rrr...','......rwr...','......rrr...'],{r:C.red,w:C.white});
})();

(function(){var C=VIC.C,D=VIC.D;
 function sack(c1,c2,c3){return function(){var m=VIC.mk();
  m.b(2,0,2,12,9,10,C.tan);m.b(1,1,1,13,8,11,C.tan);m.b(3,9,3,11,10,9,C.tan2).b(4,10,4,10,11,8,C.tan2);
  m.b(2,11,3,12,12,9,c1);
  m.b(3,2,11,11,7,12,c1).b(4,3,12,10,6,13,c3).b(5,4,13,9,5,14,c2);
  return m.a}}
 D.adubo_simples=sack(C.green2,C.green3,C.green);
 D.adubo_rico=sack(C.orange,C.gold3,C.gold2);
 D.adubo_dourado=sack(C.gold2,C.gold3,C.gold);
 D.adubo_magico=sack(C.purple,C.pink,C.purple2||C.purple);
})();
(function(){
  var M={'⭐':'xp','🌟':'xp','✅':'ok','✔':'ok','✓':'ok','📦':'guardar','🎁':'gift','🧺':'colher','🗺':'mapa','🧭':'mapa','⚙':'config','🏆':'trofeu','🏅':'trofeu','🏠':'casa','🏡':'casa','🏘':'casa','🛖':'casa','💰':'vender','👕':'roupas','👚':'roupas','🔒':'lock','🐾':'pata','✋':'mover','🛒':'loja','❓':'ajuda','📜':'missoes','📅':'calendario','⏳':'tempo','⌛':'tempo','⏱':'tempo','🏭':'galpao','🏗':'galpao','🏚':'galpao','🌱':'plantar','🌳':'arvore','🌼':'flor','🟫':'piso','↻':'girar','⬆':'evoluir','🐝':'abelha','🪏':'pa','♻':'adubo','🧹':'pa',
   '☀':'sol','🌅':'amanhecer','🌤':'tarde','🌇':'entardecer','❄':'neve','🌬':'vento','👖':'calca','👗':'vestido','👟':'sapato','🏃':'sapato','🕶':'oculos','🎩':'cartola','🎒':'mochila','🎣':'vara','⚓':'ancora','🦸':'mascara','🏴‍☠':'pirata','🧚':'asas','🎄':'arvorenatal','🐱':'gato','😇':'anjo','😊':'feliz','🙂':'feliz','💇':'cabelo','👤':'pessoa','📚':'livros','💎':'gema','🌈':'arcoiris','📍':'alfinete','🍳':'frigideira','🔬':'microscopio',
   '👵':'vovo','🧓':'vovo2','👩‍🌾':'fazendeira','🧑‍🏫':'prof','👨‍🚒':'bombeiro','👩‍⚕':'medica','👧':'menina','🤴':'principe','👸':'princesa','🧑‍🍳':'cozinheiro','👨‍🍳':'cozinheiro','🧙':'mago','🤠':'vaqueiro','🧥':'casaco','🧣':'cachecol'};
  /* Koin e PKoin ficam como estavam */
  var ok=false;try{ok=!!VICU('ok')}catch(e){}
  if(!ok)return;
  function def(k,fn){try{Object.defineProperty(ICO,k,{enumerable:true,configurable:true,get:fn})}catch(e){}}
  Object.keys(M).forEach(function(k){def(k,function(){return VICU(M[k])||''})});
  Object.keys(VGRID).forEach(function(k){if(!(k in M))def(k,function(){return VGI(k)||''})});
  var cn={};CROPS.forEach(function(c){var k=c.e.replace(/️/g,'');cn[k]=(cn[k]||0)+1});
  CROPS.forEach(function(c){var k=c.e.replace(/️/g,'');if(!(k in ICO))def(k,function(){return vxIconURL(c.id)||''})});
  var dn={};Object.keys(DECO).forEach(function(i){var k=DECO[i].e.replace(/️/g,'');dn[k]=(dn[k]||0)+1});
  Object.keys(DECO).forEach(function(i){var k=DECO[i].e.replace(/️/g,'');if(!(k in ICO)&&BPRV[i])def(k,function(){return BPRV[i][2]})});
})();
(function(){
  var keys=Object.keys(ICO).sort(function(x,y){return y.length-x.length}).map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')});
  var RX=new RegExp('('+keys.join('|')+')\\ufe0f?','g'),SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,OPTION:1};
  var NRX=/(\ud83e\ude99|\ud83d\udcb5)(\ufe0f?\s*[+\u2212-]?)(\d{4,})|(\d{4,})(\s*(?:P?Koins?\b|XP\b))|((?:Vender por:?|Vende por|[Vv]ende|[Cc]usta|Valor de venda:|Valor total:|Recompensa(?: ao completar)?:|Lucro \+?|XP:|[Ff]altam)\s*\+?)(\d{4,})(?![\d.,])/g;
  function nfx(t){return t.replace(NRX,function(m,e,sp,n1,n2,tail,pre,n3){return e?e+sp+NF(n1):(n2?NF(n2)+tail:pre+NF(n3))})}
  function fixText(n){
    var t=n.nodeValue;if(!t)return;
    if(/\d{4,}/.test(t)){var t2=nfx(t);if(t2!==t){n.nodeValue=t2;t=t2}}
    RX.lastIndex=0;if(!RX.test(t))return;
    var p=n.parentNode;if(!p||SKIP[p.nodeName])return;
    var f=document.createDocumentFragment(),last=0,m;RX.lastIndex=0;
    while((m=RX.exec(t))){
      if(m.index>last)f.appendChild(document.createTextNode(t.slice(last,m.index)));
      var im=document.createElement('img');im.className=(m[1]==='\ud83e\ude99'||m[1]==='\ud83d\udcb5')?'kc':'kc ki';im.alt='';im.src=ICO[m[1]];f.appendChild(im);last=m.index+m[0].length;
    }
    if(last<t.length)f.appendChild(document.createTextNode(t.slice(last)));
    p.replaceChild(f,n);
  }
  function fix(n){
    if(n.nodeType===3){fixText(n);return}
    if(n.nodeType!==1||SKIP[n.nodeName])return;
    var w=document.createTreeWalker(n,4,null),L=[],x;
    while((x=w.nextNode()))L.push(x);
    L.forEach(fixText);
  }
  window.koinFix=fix;
  try{
    new MutationObserver(function(ms){ms.forEach(function(m){
      if(m.type==='characterData')fixText(m.target);
      else[].forEach.call(m.addedNodes,fix)})}).observe(document.body,{childList:true,subtree:true,characterData:true});
    fix(document.body);
  }catch(e){}
})();
var VIS=[],visInit=false;
function visLook(nm){
  var hs=0;for(var i=0;i<nm.length;i++)hs=(hs*31+nm.charCodeAt(i))>>>0;
  var g=/^(Dona |Tia |Dra\. |Vovó |Mimi|Dama |Madame |Srta\. |Sra\. )/.test(nm)?'f':(/^(Seu |Vovô |Chef |Prof\. |Tio |Sr\. |Dr\. |Mestre |Barão )/.test(nm)?'m':((hs%2)?'m':'f'));
  function pick(slot,off){var L=ITEMS.filter(function(it){return !it.nw&&it.slot===slot&&(it.g==='u'||it.g===g)});return L.length?L[(hs>>>off)%L.length].id:null}
  var eq={},c=pick('calca',3),s=pick('camisa',5);
  if(c)eq.calca=c;if(s)eq.camisa=s;
  if(hs%3===0){var b=pick('calcado',7);if(b)eq.calcado=b}
  if(hs%4===0){var ht=pick('chapeu',9);if(ht)eq.chapeu=ht}
  var FST=['longo','rabo','coque','trancas','chiquinhas','chanel','ondulado','rabo_alto','coques','cachos'],MST=['curto','topete','raspado','cacheado','careca','curto','undercut','pompadour','espetado','afro'],CLS=['preto','castanho_escuro','castanho','ruivo','loiro','grisalho'];
  var hr={s:(g==='f'?FST:MST)[(hs>>>13)%10],c:CLS[(hs>>>15)%6],m:(g==='m'&&hs%3===0)?HMUS[(hs>>>11)%3]:null,fc:{sk:FSK[(hs>>>5)%8][0],e:'padrao',ec:['padrao','castanho','mel','verde','azul'][(hs>>>9)%5],br:'padrao',mo:'padrao',dt:(hs%5===0?'sardas':'padrao'),bd:(g==='m'&&hs%7===0)?['barbinha','cavanhaque','cheia'][(hs>>>3)%3]:'nenhuma'}};
  return{g:g,eq:eq,hr:hr};
}
function visEmoji(o){
  var it=o.items.filter(function(i){return ordHave(i)<i.n})[0]||o.items[0],k=it.k;
  return k.indexOf('c:')===0?k:(k.indexOf('p:')===0?PROD[k.slice(2)].e:ANIMALS[k.slice(2)].prod);
}
/* caminhos: busca em grade (8 direções, sem cortar quinas) evitando objetos e o personagem */
function visBlocked(x,y,sx,sy){
  if(x<0||y<0||x>=W||y>=H)return true;
  if(x===sx&&y===sy)return false;
  if(solidTile(x,y)||bigSolid(x+.5,y+.5,.2))return true;
  var px=Math.floor(S.px),py=Math.floor(S.py);
  return x===px&&y===py;
}
function visPath(sx,sy,tx,ty){
  if(visBlocked(tx,ty,-1,-1))return null;
  var key=function(x,y){return y*W+x},prev={},q=[[sx,sy]],seen={};seen[key(sx,sy)]=1;
  var D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  for(var qi=0;qi<q.length;qi++){
    var c=q[qi];if(c[0]===tx&&c[1]===ty)break;
    for(var d=0;d<8;d++){
      var nx=c[0]+D[d][0],ny=c[1]+D[d][1];
      if(seen[key(nx,ny)]||visBlocked(nx,ny,sx,sy))continue;
      if(D[d][0]&&D[d][1]&&(visBlocked(c[0]+D[d][0],c[1],sx,sy)||visBlocked(c[0],c[1]+D[d][1],sx,sy)))continue;
      seen[key(nx,ny)]=1;prev[key(nx,ny)]=c;q.push([nx,ny]);
    }
  }
  if(!seen[key(tx,ty)])return null;
  var path=[],cur=[tx,ty];
  while(!(cur[0]===sx&&cur[1]===sy)){path.unshift({x:cur[0]+.5,y:cur[1]+.5});cur=prev[key(cur[0],cur[1])]}
  return path;
}
function visEntry(){
  for(var y=H-1;y>=0;y--)if(!solidTile(0,y))return y;
  return H-1;
}
function visRandomFree(){
  for(var t=0;t<12;t++){var x=Math.floor(Math.random()*W),y=Math.floor(Math.random()*H);if(!visBlocked(x,y,-1,-1))return{x:x,y:y}}
  return null;
}
function visSpawn(i,o,instant){
  var lk=visLook(o.nm);
  var bub=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false}));bub.scale.set(.42,.47,1);bub.renderOrder=20;scene.add(bub);
  var v={o:o,i:i,g:lk.g,eq:lk.eq,hr:lk.hr,bub:bub,x:0,y:0,state:'idle',path:null,wait:1+Math.random()*3,key:'',dir:'down',stuck:0,ey:visEntry(),R:null,yaw:Math.PI/2,yt:Math.PI/2,ph:Math.random(),wk:0,t:Math.random()*5,gy:0};
  if(instant){var f=visRandomFree()||{x:0,y:0};v.x=f.x+.5;v.y=f.y+.5}
  else{v.x=-1.6;v.y=v.ey+.5;v.state='enter'}
  VIS.push(v);
}
function visDir(vx,vz){
  var dA=-(camAng-Math.PI/4),c=Math.cos(dA),s=Math.sin(dA),wx=vx*c-vz*s,wz=vx*s+vz*c,a=wx-wz,b=wx+wz;
  return Math.abs(a)>=Math.abs(b)?(a>0?'right':'left'):(b>0?'down':'up');
}
function visPlan(v,tx,ty){
  var p=visPath(Math.floor(v.x),Math.floor(v.y),tx,ty);
  if(p&&p.length){v.path=p;v.state=v.state==='out'?'out':'walk';return true}
  return false;
}
/* visitante em 3D: o mesmo boneco voxel do jogador (gira suave, passada pela distância andada, olha para o jogador quando está parado perto) */
function vxVisFree(v){if(v.R){scene.remove(v.R.root);v.R.root.traverse(function(o){if(o.isMesh)o.geometry.dispose()});v.R=null}}
function vxVisFrame(v,ts,dt,moving,mx,mz,dist){
  if(!vx3()){if(v.R)v.R.root.visible=false;return false}
  try{
    if(!v.R){v.R=vxRig(v.g,vxHR(v.hr),v.eq,VXMAT);scene.add(v.R.root)}
    if(moving)v.yt=Math.atan2(mx,mz);
    else if(v.state==='idle'){var pdx=S.px-v.x,pdz=S.py-v.y;if(Math.hypot(pdx,pdz)<3.2)v.yt=Math.atan2(pdx,pdz)}
    var dy=v.yt-v.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));v.yaw+=dy*(1-Math.exp(-dt*10));
    if(moving)v.ph=(v.ph+dist/VXU/(4*VXS0))%1;
    v.wk+=((moving?1:0)-v.wk)*(1-Math.exp(-dt*14));v.t+=dt;
    if(v.state==='sit'&&v.bench)v.yt=-(v.bench.r||0)*Math.PI/2;
    var pz=vxLerp(vxIdlePose(v.t),vxWalkPose(v.ph),v.wk);
    if(v.state==='sit')v.sw=Math.min(1,(v.sw||0)+dt/.38);else v.sw=0;
    if(v.sw>0)pz=vxLerp(pz,vxSitPose(v.t+v.i*1.7),vxSm(v.sw));
    var off=vxApply(v.R,pz);
    v.R.root.position.set(v.x,off*VXU+v.gy,v.y);v.R.root.rotation.y=v.yaw;v.R.root.visible=true;
    return true;
  }catch(e){vxVisFree(v);VX.fail=true;reportErr(e);return false}
}

/* quem ocupa o banco: o jogador, ou um visitante que reservou/sentou */
function benchSeat(d){var y=-(d.r||0)*Math.PI/2;return {x:d.x+.5+Math.sin(y)*.03,y:d.y+.5+Math.cos(y)*.03,yaw:y}}
function benchVisitor(d){for(var i=0;i<VIS.length;i++)if(VIS[i].bench===d)return VIS[i];return null}
function benchTaken(d){return !!((SIT&&SIT.d===d)||(pending&&pending.sit===d)||benchVisitor(d))}
/* banco livre mais perto do visitante, com um quadrado de acesso alcançável (de frente, ou pelos lados) */
function visFindBench(v){
  var best=null,bd=1e9,cx=Math.floor(v.x),cy=Math.floor(v.y);
  S.deco.forEach(function(d){
    if(d.id!=='banco'||benchTaken(d))return;
    var dd=Math.abs(d.x-cx)+Math.abs(d.y-cy);if(dd>=bd)return;
    var yw=-(d.r||0)*Math.PI/2,fx=Math.floor(d.x+.5+Math.sin(yw)*.95),fy=Math.floor(d.y+.5+Math.cos(yw)*.95);
    var C=[[fx,fy],[d.x+1,d.y],[d.x-1,d.y],[d.x,d.y+1],[d.x,d.y-1]];
    for(var k=0;k<C.length;k++){
      if(visBlocked(C[k][0],C[k][1],cx,cy))continue;
      if((C[k][0]===cx&&C[k][1]===cy)||visPath(cx,cy,C[k][0],C[k][1])){best={d:d,tx:C[k][0],ty:C[k][1]};bd=dd;break}
    }
  });
  return best;
}
function visStandUp(v,toFront){
  var d=v.bench,was=v.seated;v.bench=null;v.sw=0;v.seated=0;
  if(d&&toFront&&was){var yw=-(d.r||0)*Math.PI/2,fx=d.x+.5+Math.sin(yw)*.95,fy=d.y+.5+Math.cos(yw)*.95;if(!visBlocked(Math.floor(fx),Math.floor(fy),-1,-1)){v.x=fx;v.y=fy}}
}
function visStep(ts,dt){
  if(!S.g||!S.fn)return;
  var ords=[];
  for(var i=0;i<3;i++){
    var o=ords[i],has=!!(o&&o.items),v=null;
    VIS.forEach(function(x){if(x.i===i&&x.state!=='out'&&x.state!=='leave')v=x});
    if(v&&(!has||v.o!==o)){v.state='leave';v.path=null;v=null}
    if(has&&!v)visSpawn(i,o,!visInit);
  }
  visInit=true;
  for(var j=VIS.length-1;j>=0;j--){
    var v2=VIS[j],spd=1.35*dt,moving=false,mx=0,mz=0;
    if(v2.bench&&(v2.state==='leave'||v2.state==='out'))visStandUp(v2,true);
    if(v2.bench&&S.deco.indexOf(v2.bench)<0){var wasSit=v2.state==='sit';visStandUp(v2,false);v2.path=null;if(v2.state==='sit'||v2.state==='walk'){v2.state='idle';v2.wait=1}}
    if(v2.state==='leave'){
      var ey=v2.ey;
      if(Math.floor(v2.x)<0&&v2.x<0){v2.state='out'}
      else if(visPlan(v2,0,Math.min(H-1,Math.max(0,ey))))v2.state='out';
      else v2.state='out';
    }
    if(v2.state==='enter'){
      var tx0=.5,dx=tx0-v2.x;
      if(Math.abs(dx)<=spd){v2.x=tx0;v2.state='idle';v2.wait=.4+Math.random()*.8}
      else{mx=Math.sign(dx);v2.x+=mx*spd;moving=true}
    }else if(v2.state==='out'){
      if(!v2.path||!v2.path.length){
        // saída final pela borda oeste
        v2.x-=spd;mx=-1;moving=true;if(v2.x<-1.8){scene.remove(v2.bub);vxVisFree(v2);VIS.splice(j,1);continue}
      }
    }
    if((v2.state==='walk'||v2.state==='out')&&v2.path&&v2.path.length){
      var wp=v2.path[0],dx2=wp.x-v2.x,dz2=wp.y-v2.y,dd=Math.hypot(dx2,dz2);
      var pd=Math.hypot(S.px-v2.x,S.py-v2.y),toward=((S.px-v2.x)*dx2+(S.py-v2.y)*dz2)>0;
      var blockedBy=pd<.9&&toward;
      if(!blockedBy)VIS.forEach(function(o2){if(o2!==v2&&o2.state!=='out'&&Math.hypot(o2.x-v2.x,o2.y-v2.y)<.6&&((o2.x-v2.x)*dx2+(o2.y-v2.y)*dz2)>0)blockedBy=true});
      if(blockedBy){
        v2.stuck+=dt;
        if(v2.stuck>1.2){v2.stuck=0;var last=v2.path[v2.path.length-1];if(!visPlan(v2,Math.floor(last.x),Math.floor(last.y))){v2.path=null;if(v2.state==='walk'){v2.bench=null;v2.state='idle';v2.wait=1.5}}}
      }else{
        v2.stuck=0;
        if(dd<=spd){v2.x=wp.x;v2.y=wp.y;v2.path.shift();if(!v2.path.length&&v2.state==='walk'){if(v2.bench){v2.state='sit';v2.seated=1;v2.sit0=ts;v2.sfx=v2.x;v2.sfy=v2.y}else{v2.state='idle';v2.wait=2+Math.random()*5}}}
        else{mx=dx2/dd;mz=dz2/dd;v2.x+=mx*spd;v2.y+=mz*spd;moving=true}
      }
    }else if(v2.state==='idle'){
      v2.wait-=dt;
      if(v2.wait<=0){
        var bn=visFindBench(v2);
        if(bn){
          if(Math.floor(v2.x)===bn.tx&&Math.floor(v2.y)===bn.ty){v2.bench=bn.d;v2.state='sit';v2.sit0=ts;v2.sfx=v2.x;v2.sfy=v2.y}
          else if(visPlan(v2,bn.tx,bn.ty))v2.bench=bn.d;
          else v2.wait=1.5;
        }else{
          var f=visRandomFree();
          if(f&&visPlan(v2,f.x,f.y)){}else v2.wait=1.5;
        }
      }
    }else if(v2.state==='sit'&&v2.bench){
      var bs=benchSeat(v2.bench),su=vxSm((ts-v2.sit0)/380);
      v2.x=v2.sfx+(bs.x-v2.sfx)*su;v2.y=v2.sfy+(bs.y-v2.sfy)*su;
    }
    if(moving)v2.dir=visDir(mx,mz);else if(v2.state==='idle')v2.dir=v2.dir==='down'||v2.dir==='up'?v2.dir:v2.dir;
    var gT=0;try{gT=TVX.ground(S.tiles||{},v2.x,v2.y)}catch(e){}v2.gy+=(gT-v2.gy)*(1-Math.exp(-dt*14));
    vxVisFrame(v2,ts,dt,moving,mx,mz,spd);
    var em=(v2.state==='out')?'😊':(ordDone(v2.o)?'✅':visEmoji(v2.o)),bt=bubbleTex(em);
    if(v2.bub.material.map!==bt){v2.bub.material.map=bt;v2.bub.material.needsUpdate=true}
    v2.bub.position.set(v2.x,(v2.state==='sit'?2.0:2.25)+.05*Math.sin(ts/350+v2.i),v2.y);
  }
}
var GTAB='a',GSEL=null;
var GCD=[['a','📋 Tudo'],['p','🌱 Plantas'],['n','🐾 Animais'],['r','🍞 Processados'],['i','📦 Itens']];
function galpaoDialog(d,tab,keep){
  if(tab)GTAB=tab;if(!GCD.some(function(c){return c[0]===GTAB}))GTAB='a';
  var inv=S.inv||{},ckeys=CROPS.map(function(c){return 'c:'+c.id}),akeys=Object.keys(ANIMALS).map(function(k){return 'a:'+k}),pkeys=Object.keys(PROD).map(function(k){return 'p:'+k});
  var tot=invTotal(),val=stockValue(),mb=document.getElementById('mb'),sc=keep&&mb?mb.scrollTop:0;
  function have(ks){return ks.filter(function(k){return inv[k]>0})}
  var vis={a:have(ckeys.concat(akeys,pkeys)),p:have(ckeys),n:have(akeys),r:have(pkeys)};
  var side='';
  var PND=S.pend||[];GCD.forEach(function(c){var n=c[0]==='i'?S.stor.length+PND.length:vis[c[0]].length;side+='<button class="tab'+(GTAB===c[0]?' on':'')+'" data-gt="'+c[0]+'"><span>'+c[1]+'</span>'+(n?'<em>'+n+'</em>':'')+'</button>'});
  var h='<div class="wsd gsd"><div class="pfh">📦 '+DECO.galpao.n+' <small style="font-weight:400">· '+tot+' itens no estoque</small></div><div class="ilay"><div class="ifl cq">'+side+'</div><div class="ipn">';
  var cnt={},ord=[];
  if(GTAB!=='i'){
    var list=vis[GTAB];
    if(!GSEL||!(inv[GSEL]>0)||list.indexOf(GSEL)<0)GSEL=list[0]||null;
    var gq=function(ks){var t=0;ks.forEach(function(k){t+=inv[k]||0});return t},gtop=null,gtv=0;
    vis.a.forEach(function(k){var v=unitPrice(k)*(inv[k]||0);if(v>gtv){gtv=v;gtop=k}});
    h+='<div class="ic2"><div class="ic2h gh"><div class="ic2i">'+pvimg('galpao',DECO.galpao.e,40)+'</div><div class="ic2n"><h3>'+DECO.galpao.n+'</h3><div class="ic2tg"><span>'+NF(tot)+' itens</span><span class="lt">🗂 '+vis.a.length+' tipos</span><span class="lt">🪙 '+NF(val)+'</span></div></div><button class="act" id="sellall"'+(tot?'':' disabled')+'>💰 Vender tudo</button></div></div>';

    if(GSEL){
      var n=inv[GSEL],up=unitPrice(GSEL),ev=GSEL.indexOf('c:')===0&&eventCrop()===GSEL.slice(2);
      h+='<div class="sdet"><div class="sdh">'+stockIcon(GSEL,34)+'<div><b>'+esc(stockName(GSEL))+' ×'+n+'</b><br><small>🪙 '+NF(up)+' cada'+(ev?' · 🎉 evento +25%':'')+'</small></div></div><div class="sbt">'+(GSEL.indexOf('p:adubo_')===0?'<button class="act" data-fert="1">🌱 Usar nas plantas</button>':'')+'<button class="act" data-sell="1">Vender 1</button>'+(n>=10?'<button class="act" data-sell="10">Vender 10</button>':'')+'<button class="act" data-sell="all">Vender todos (🪙 '+NF(up*n)+')</button></div></div>';
    }
    function grid(ks){return '<div class="sgrid">'+ks.map(function(k){var n=inv[k]||0;return '<button class="slot'+(GSEL===k?' sel':'')+'" data-s="'+k+'">'+stockIcon(k,36)+'<i class="ct">'+n+'</i><span>'+esc(stockName(k))+'</span></button>'}).join('')+'</div>'}
    function sec(t,ks){return ks.length?'<div class="pfh gsh">'+t+'</div>'+grid(ks):''}
    if(!list.length)h+='<div class="gemp">'+(tot?'Nada desta categoria no estoque.':'O estoque está vazio. Colha plantas e colete produtos dos animais para guardar aqui.')+'</div>';
    else if(GTAB==='a')h+=sec('🌱 Plantas',vis.p)+sec('🐾 Produtos dos animais',vis.n)+sec('🍞 Produtos processados',vis.r);
    else h+=grid(list);
  }else{
    S.stor.forEach(function(it){var k=it.id+'|'+(it.lv||1);if(!cnt[k]){cnt[k]={it:it,n:0};ord.push(k)}cnt[k].n++});
    /* filhotes do Centro de Cruzamento e animais comprados esperando lugar na fazenda */
    if(PND.length){
      h+='<div class="gsum"><span>🐣 Animais esperando lugar: <b>'+PND.length+'</b></span></div><div class="wrg">';
      PND.forEach(function(p,i){var A=ANIMALS[p.id];if(!A)return;var bb=p.ad&&p.ad>Date.now();
        h+='<div class="sc wrc gpa"><div class="wri">'+pvimg(p.id,A.e,40)+'</div><b>'+esc(A.n)+'</b><small>'+(typeof anSexBadge==='function'?anSexBadge(p):'')+' '+(typeof anTierChip==='function'?anTierChip(p.tr):'')+'</small><small>'+(bb?'🍼 Filhote':'Adulto')+'</small><button class="act" data-pa="'+i+'">Colocar</button></div>'});
      h+='</div>';
    }
    if(!ord.length&&!PND.length)h+='<div class="gemp">Nenhum item guardado. Toque numa casa, decoração ou construção vazia no mapa e use "Guardar".</div>';
    else if(ord.length){
      h+='<div class="gsum"><span>Itens guardados: <b>'+S.stor.length+'</b></span></div><div class="wrg">';
      ord.forEach(function(k,i){
        var c=cnt[k],o=DECO[c.it.id];
        h+='<div class="sc wrc"><div class="wri">'+pvimg(c.it.id,o.e,40)+'</div><b>'+o.n+'</b><small>Qtd: '+c.n+(c.it.lv>1?' · nível '+c.it.lv:'')+'</small><small>'+(o.w>1||o.h>1?o.w+'×'+o.h:'1×1')+'</small><button class="act" data-k="'+i+'">Realocar</button></div>';
      });
      h+='</div>';
    }
  }
  h+='</div></div></div>';
  showModal('',h,[]);var m=document.getElementById('modal');m.classList.add('w');m.classList.add('ww');mb=document.getElementById('mb');if(sc)mb.scrollTop=sc;
  document.querySelectorAll('#mb .ifl .tab[data-gt]').forEach(function(b){b.onclick=function(){galpaoDialog(d,b.getAttribute('data-gt'))}});
  document.querySelectorAll('#mb [data-pa]').forEach(function(b){b.onclick=function(){if(typeof pendPlace==='function')pendPlace(PND[+b.getAttribute('data-pa')])}});
  document.querySelectorAll('#mb .slot').forEach(function(b){b.onclick=function(){GSEL=b.getAttribute('data-s');galpaoDialog(d,null,true)}});
  function sold(g,k){if(!g)return;sfx('gold');buzz([12,25,12]);var r=document.getElementById('mb').getBoundingClientRect();floatText('+'+g+' 🪙',r.left+r.width/2,r.top+60,'#ffd93b');coinsFly(r.left+r.width/2,r.top+70,Math.min(8,2+Math.floor(Math.log10(g+1)*1.8)))}
  document.querySelectorAll('#mb button[data-fert]').forEach(function(b){b.onclick=function(){startFert(GSEL.slice(2))}});
  document.querySelectorAll('#mb button[data-sell]').forEach(function(b){b.onclick=function(){
    var v=b.getAttribute('data-sell'),k=GSEL,n=v==='all'?inv[k]:+v;if(SV.on){SV.sell(k,n,function(g){galpaoDialog(d,null,true);sold(g,k)});return}var g=sellStock(k,n);galpaoDialog(d,null,true);sold(g,k)}});
  var sa=document.getElementById('sellall');if(sa)sa.onclick=function(){if(SV.on){SV.sellAll(function(g){galpaoDialog(d,null,true);sold(g)});return}var g=0;Object.keys(S.inv||{}).forEach(function(k){g+=sellStock(k,S.inv[k]||0)});galpaoDialog(d,null,true);sold(g)};
  document.querySelectorAll('#mb button[data-k]').forEach(function(b){
    b.onclick=function(){
      var c=cnt[ord[+b.getAttribute('data-k')]],o=DECO[c.it.id];
      document.getElementById('modal').hidden=true;
      setMode({type:'deco',id:c.it.id,stored:c.it});
      say('Escolha onde colocar: '+o.n+'.');
    };
  });
}
function decoDialog(d){
  if(d.id==='colmeia'){hiveRadius(d,6);if(hiveReady(d)){collectHive(d);return}quickMenu(d,{open:true,oi:'🐝',ol:'Info',openFn:hiveInfo,store:true,sell:true});return}
  if(d.id==='galpao'){quickMenu(d,{rotate:true,open:true,up:true,sell:!S.stor.length&&!invTotal()});return}
  if(WS[d.id]){if(collectJobs(d))return;quickMenu(d,{open:true,oi:'🍳',ol:'Produzir',openFn:wsDialog,up:true,rotate:true,store:true,sell:!(d.jobs||[]).length});return}
  if(BLD[d.id]){bldTap(d);return}
  if(d.id==='banco'){var sn=SIT&&SIT.d===d;quickMenu(d,{open:true,oi:sn?'🧍':'🪑',ol:sn?'Levantar':'Sentar',openFn:sn?standUp:sitOnBench,rotate:true,store:true,sell:true});return}
  if(d.id==='lagop'){if(SV.on&&pondReady(d)){pondCollect(d);return}var ef=!(d.fi||[]).length;quickMenu(d,{open:SV.on,oi:'🐟',ol:'Peixes',openFn:pondDialog,rotate:true,up:true,store:ef,sell:ef});return}
  if(d.id==='centro'){centroTap(d);return}
  if(d.id==='lago'){quickMenu(d,{});return}
  quickMenu(d,{rotate:true,store:true,sell:true});
}
var PTH=[250,500,1000,2000];
function prestige(id){var n=(S.pr&&S.pr[id])||0,l=0;PTH.forEach(function(t,i){if(n>=t)l=i+1});return l}
function pph(c,p){var pl=prestige(c.id),t=(p&&p.d)||effTime(c,pl),g=c.sell+(p?(p.b||0):goldBonus(c,pl))-(c.tree?0:c.cost),v=g/(t/3600);return (Math.abs(v)>=100?Math.round(v):Math.round(v*10)/10).toLocaleString('pt-BR')}
function effTime(c,l){return c.time*(1-.0125*l)*(typeof skTF==='function'?skTF('t:'+(CROPCAT[c.id]||c.cat)):1)}
function goldBonus(c,l){return l?Math.max(1,Math.round(c.cost*.05*l)):0}
function prShort(c){var l=prestige(c.id),n=(S.pr&&S.pr[c.id])||0,st='';for(var i=0;i<l;i++)st+='⭐';return (st||'☆')+' Prestígio '+l+(l>=4?' (máx.)':' · '+n+'/'+PTH[l])}
function psHTML(n){
  if(!n)return '';var m=String(n).match(/^(.*Prestígio \d+(?: \(máx\.\))?)(?: · (.*))?$/);
  return m?'<div class="pst"><b>'+m[1]+'</b>'+(m[2]?'<span>'+m[2]+'</span>':'')+'</div>':'<div class="pst">'+n+'</div>';
}
function fmtEff(s){return s<60?(Math.round(s*10)/10)+'s':fmtDur(s)}
function prLine(c){
  var l=prestige(c.id),n=(S.pr&&S.pr[c.id])||0,st='';
  for(var i=0;i<l;i++)st+='⭐';
  if(l>=4)return st+' Prestígio máximo<br>+'+goldBonus(c,4)+' Koins · −5% tempo';
  return (st||'☆')+' Prestígio '+l+' · '+n+'/'+PTH[l]+'<br>Próximo: +'+goldBonus(c,l+1)+' Koins · −'+((l+1)*1.25)+'% tempo';
}
function today(){var d=nowD();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function r5(n){return Math.max(5,Math.round(n/5)*5)}
function genQuests(){
  var L=level().l,types=['harvest','plant','crop','earn'];
  if(S.animals.length||S.deco.some(function(d){return d.an&&d.an.length}))types.push('animal');
  for(var i=types.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=types[i];types[i]=types[j];types[j]=t}
  return types.slice(0,L>=5?4:3).map(function(ty){
    var q={type:ty,prog:0,claimed:false},m=1;
    if(ty==='harvest')q.target=Math.min(60,4+2*L);
    if(ty==='plant'){q.target=Math.min(60,4+2*L);m=.8}
    if(ty==='crop'){var un=CROPS.filter(function(c){return c.lvl<=L&&S.pr&&S.pr[c.id]>0});if(!un.length)un=CROPS.filter(function(c){return BASM[c.id]&&c.lvl<=L});var c=un[Math.floor(Math.random()*un.length)];q.crop=c.id;q.target=Math.max(3,Math.min(30,3+L,Math.round(20000/c.time)));m=1.2}
    if(ty==='earn'){q.target=Math.round((40*L+5*L*L)/10)*10;m=1.1}
    if(ty==='animal'){q.target=1;m=1.5}
    q.gold=r5((25+22*L)*m);q.xp=Math.round((6+3.5*L)*m);
    return q;
  });
}
function ensureQuests(){if(SV.on)return;var t=today();if(!S.q||S.q.day!==t)S.q={day:t,list:genQuests(),chest:false}}
function qAdd(type,n,extra){
  if(SV.on)return;
  wAdd(type,n);
  if(!S.q)return;
  S.q.list.forEach(function(q){if(q.type===type&&(type!=='crop'||q.crop===extra)&&!q.claimed)q.prog=Math.min(q.target,q.prog+n)});
}
function qText(q){
  if(q.type==='harvest')return '🌾 Colher '+q.target+' plantações';
  if(q.type==='plant')return '🌱 Plantar '+q.target+' sementes';
  if(q.type==='crop'){var c=crop(q.crop);return c.e+' Colher '+q.target+' '+c.n}
  if(q.type==='earn')return '🪙 Ganhar '+q.target+' Koins com colheitas e produtos';
  return '🥚 Coletar '+q.target+' produto de animal';
}
var SETT='m';
var SETINFO='';
var SETV=[['Clima e ambiente',[['dn','🌙 Dia e noite','O mapa escurece e clareia ao longo do tempo. Um relógio no canto superior direito mostra a hora do jogo.'],['rain','🌧️ Chuva','Chuva ocasional (só visual).'],['leaf','🍂 Folhas ao vento','Folhas atravessando a tela durante o dia.'],['fly','✨ Vaga-lumes','Pontinhos de luz piscando à noite.','dn'],['lamp','🏮 Lampião','A chama pisca e o lampião ilumina o chão à noite.','dn'],['life','🌿 Capim e flores','Tufos de capim que balançam, florzinhas, pedrinhas e cogumelos no chão.']]],
 ['Animações',[['wat','💧 Água animada','Poço, fonte e bebedouro em movimento e brilhos no lago.'],['bfx','🏠 Construções animadas','Fumaça das chaminés, cata-ventos girando, penas, palha ao vento, moscas, bolhas e brilhos nas construções. Desligado, a fumaça fica parada.'],['wind','🌬️ Vento nas plantas','Flores, árvores e espantalhos decorativos balançam (mais forte na chuva).'],['fx','🎉 Efeitos de recompensa','Números subindo, estrelas, Koins voando e confete.']]]];
function openSettings(tab){
  SETT=(tab==='c')?'c':'m';
  var mb0=document.getElementById('mb'),sc0=(mb0&&tab&&mb0.dataset.keep==='1')?mb0.scrollTop:0;
  var h='';
  S.cfg=S.cfg||{};S.vol=S.vol||{};
  var INFO={};
  function card(k,lb,ds,dep,on,cls,id){
    var t=qSplit(lb),off=dep&&!cfg(dep);INFO[k]=ds+(off?' (precisa do Dia e noite ligado)':'');
    return '<button class="cfc'+(on?' on':'')+(cls?' '+cls:'')+(off?' dep':'')+'" '+(id?'id="'+id+'"':'data-k="'+k+'"')+' data-i="'+k+'" aria-pressed="'+!!on+'"><span class="si">'+t[0]+'</span><b>'+t[1]+'</b><i class="sw"></i></button>';
  }
  function sl(k,lb,ic){var raw=(k==='all'?(S.vol.all==null?1:S.vol.all):(S.vol[k]==null?1:S.vol[k]));return '<div class="ssl"><div class="sh"><span>'+ic+' <b>'+lb+'</b></span><em id="v_'+k+'">'+Math.round(raw*100)+'%</em></div><input type="range" min="0" max="100" value="'+Math.round(raw*100)+'" data-v="'+k+'" class="rg"></div>'}
  function grp(t,cs){return '<div class="sgh">'+t+'</div><div class="setg cp">'+cs+'</div>'}
  if(SETT==='c'){
    h+='<button class="srst" id="setback" style="margin-bottom:8px">← Voltar às configurações</button>'+KHT.accountHtml();
  }else{
    SETV.forEach(function(g){h+=grp(g[0],g[1].map(function(c){return card(c[0],c[1],c[2],c[3],cfg(c[0]))}).join(''))});
    h+=grp('Som',card('mus','🎵 Música','Trilha calma e suave enquanto você joga.',null,cfg('mus'))+card('vib','📳 Vibração','No celular, ao plantar e colher.',null,cfg('vib'))+card('mute','🔇 Silenciar tudo','Desliga todos os sons e a música de uma vez.',null,!!S.mute,'bad','mutetg'));
    h+='<div class="setg cp vols">'+sl('all','Geral','🔊')+sl('mus','Música','🎵')+sl('harv','Colheita','🌱')+sl('anim','Animais','🐔')+'</div>';
    h+='<div class="sinfo" id="sinfo"><span>ℹ️</span><div id="sinft">'+esc(SETINFO&&INFO[SETINFO]?INFO[SETINFO]:'Toque numa opção para ligar ou desligar. A explicação aparece aqui.')+'</div></div>';
    h+='<div class="sft"><button class="srst" id="setrst">↩️ Restaurar padrão</button>'+(window.KHT&&KHT.on?'<button class="srst" id="setacc">👤 Conta</button>':'')+'</div>';
  }
  showModal('⚙️ Configurações',h,[]);var md=document.getElementById('modal');md.classList.add('q');md.classList.add('sm');
  if(window.KHT&&KHT.on)KHT.bindSettings();
  var mb=document.getElementById('mb');if(mb&&sc0)mb.scrollTop=sc0;
  var ac=document.getElementById('setacc');if(ac)ac.onclick=function(){SETINFO='';openSettings('c')};
  var bk=document.getElementById('setback');if(bk)bk.onclick=function(){openSettings('m')};
  document.querySelectorAll('#mb .cfc').forEach(function(b){
    var k=b.getAttribute('data-i');
    b.onclick=function(){
      SETINFO=k;if(mb)mb.dataset.keep='1';
      if(k==='mute'){S.mute=!S.mute;save();audioInit();musApply()}
      else{S.cfg[k]=cfg(k)?0:1;save();if(k==='mus'){audioInit();musApply()}}
      openSettings('m');var m2=document.getElementById('mb');if(m2)m2.dataset.keep='';
    };
  });
  var rs=document.getElementById('setrst');if(rs)rs.onclick=function(){S.cfg={};save();audioInit();musApply();SETINFO='';openSettings('m')};
  document.querySelectorAll('#mb .rg').forEach(function(r){
    var k=r.getAttribute('data-v');
    r.oninput=function(){S.vol[k]=r.value/100;document.getElementById('v_'+k).textContent=r.value+'%';if(k==='all'||k==='mus')musApply()};
    r.onchange=function(){save();audioInit();sfx(k==='anim'?'a:vaca':(k==='harv'?'harvest':'coin'))};
  });
}
function qSplit(t){var m=String(t).match(/^(\S+)\s+([\s\S]*)$/);return m?[m[1],m[2]]:['',t]}
function qCard(ic,nm,pct,txt,rw,st,wide){
  return '<div class="quest qc'+(st.cls||'')+(wide?' qw':'')+'"'+(wide?' style="grid-column:span '+wide+'"':'')+'><div class="qi">'+ic+'</div><div class="qm"><div class="qn">'+esc(nm)+'</div><div class="qr">'+rw+'</div></div><div class="apb"><i style="width:'+pct+'%"></i><span>'+txt+'</span></div>'+(st.done?'<div class="ap">'+st.done+'</div>':st.btn||'')+'</div>';
}
/* aba Hoje: missões do dia, baú do dia e meta da semana */
function openToday(){
  if(SV.on&&SV.qNeed()){SV.call('fm_quests',{}).then(function(j){if(j&&j.ok)openToday();else SV.err(j)});return}
  if(SV.on&&(!S.q.list.length||!S.wq.list.length)){say('Não foi possível carregar as missões de hoje. Tente de novo em instantes.');return}
  ensureQuests();ensureWeekly();document.getElementById('shop').hidden=true;
  var now=nowD(),mid=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1),wl=new Date(now.getFullYear(),now.getMonth(),now.getDate()+(7-(now.getDay()+6)%7));
  function chip(t){return '<span class="qrp">'+t+'</span>'}
  function card(ic,ti,sub,pct,tx,rw,st,btn,cls){
    var lab=st==='done'?'✅ Resgatada':st==='ok'?'🎁 Pronta':'⏳ Em andamento';
    return '<div class="qv'+(st==='ok'?' ok':'')+(st==='done'?' qdn':'')+(cls||'')+'"><div class="qvh"><div class="qva">'+ic+'</div><div class="qvt"><b>'+ti+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div><span class="qvs">'+lab+'</span></div>'+
      '<div class="mqpb"><i style="width:'+Math.min(100,pct)+'%"></i><span>'+tx+'</span></div><div class="qvr">'+rw+(btn||'')+'</div></div>';
  }
  var n=S.q.list.length,nd=0,nr=0,h='',c='';
  S.q.list.forEach(function(q,i){
    var ok=q.prog>=q.target,t=qSplit(qText(q)),st=q.claimed?'done':ok?'ok':'go';if(q.claimed)nd++;else if(ok)nr++;
    c+=card(t[0],t[1],'Missão do dia',Math.round(q.prog/q.target*100),Math.min(q.prog,q.target)+'/'+q.target,chip('🪙 '+NF(q.gold))+chip('⭐ '+NF(q.xp)),st,st==='ok'?'<button class="act qtb" data-q="'+i+'">Resgatar</button>':'');
  });
  var allc=n&&nd===n,cst=S.q.chest?'done':allc?'ok':'go';if(cst==='ok')nr++;
  c+=card('🎁','Baú do dia','Resgate as '+n+' missões para abrir',n?Math.round(nd/n*100):0,nd+'/'+n,chip('🪙 Koins')+chip('⭐ XP')+chip('🌱 Adubo'),cst,cst==='ok'?'<button class="act qtb" id="chestbtn">Abrir baú</button>':'',' qbx');
  var wq=S.wq.list[0],wok=wq.prog>=wq.target,wr=wReward(),wt=qSplit(wText(wq)),wst=S.wq.claimed?'done':wok?'ok':'go';if(wst==='ok')nr++;
  var wc=card(wt[0],wt[1],'Meta da semana · reinicia em '+fmtDur((wl-now)/1000),Math.round(wq.prog/wq.target*100),Math.min(wq.prog,wq.target)+'/'+wq.target,chip('🪙 '+NF(wr.c))+chip('⭐ '+NF(wr.xp))+chip('🌱 Adubos'),wst,wst==='ok'?'<button class="act qtb" id="wkbtn">Abrir baú</button>':'',' qwk');
  h=qTabs('h')+'<div class="qvhd"><div class="qvhi">☀️</div><div><b>Hoje na fazenda</b><small>Novas missões em '+fmtDur((mid-now)/1000)+'</small></div><div class="qvcn"><span class="qvc ok">🎁 '+nr+' para resgatar</span><span class="qvc">✅ '+nd+'/'+n+' do dia</span></div></div>'+

    '<div class="qvg">'+c+'</div><div class="qsec">🏆 Meta da semana</div><div class="qvg">'+wc+'</div>';
  showModal('',h,[]);var mq=document.getElementById('modal');mq.classList.add('q');mq.classList.add('pn');mq.setAttribute('data-gw','480x640');mq.classList.add('qcp');bindQT();
  var cb=document.getElementById('chestbtn');if(cb)cb.onclick=claimChest;var wb=document.getElementById('wkbtn');if(wb)wb.onclick=claimWeekly;
  document.querySelectorAll('#mb button[data-q]').forEach(function(b){b.onclick=function(){claimQuest(+b.getAttribute('data-q'))}});
}
function claimQuest(i){
  var q=S.q.list[i];if(!q||q.claimed||q.prog<q.target)return;
  if(SV.on)return SV.claimQuest(i);
  var before=level().l;
  q.claimed=true;S.coins+=q.gold;S.xp+=q.xp;S.st.earned+=q.gold;
  save();hud();openToday();sfx('claim');rewardFx({c:q.gold},1);
  say('Recompensa: +'+q.gold+' Koins, +'+q.xp+' XP.'+(level().l>before?' Subiu para o nível '+level().l+'!':''));
}
