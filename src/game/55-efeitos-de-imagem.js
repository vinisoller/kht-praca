/* ===== Efeitos de imagem (pmndrs/postprocessing): brilho de verdade só nas luzes (lampiões, chamas, forno), cores um pouco mais vivas, contraste leve e vinheta.
   Liga/desliga em Configurações › Gráficos. Se a biblioteca não carregar, o jogo desenha como antes. ===== */
(function(){
  try{SETV.push(['Gráficos',[['pp','✨ Efeitos de imagem','Noite mais bonita, brilho nas luzes, cores mais vivas e bordas suaves. Desligue se o celular ficar lento.']]])}catch(e){}
  var E={c:null,bloom:null,busy:false,w:0,h:0,selT:0,fail:false},_r=renderer.render.bind(renderer),GM=new Set();
  window.EFX=E;
  function on(){return !!window.PPX&&!E.fail&&cfg('pp')}
  function init(){
    var PP=window.PPX;
    E.c=new PP.EffectComposer(renderer,{multisampling:Math.min(cfg('hq')?4:2,(renderer.capabilities&&renderer.capabilities.maxSamples)||0)});
    E.c.addPass(new PP.RenderPass(scene,cam));
    E.bloom=new PP.SelectiveBloomEffect(scene,cam,{intensity:1.6,luminanceThreshold:0,luminanceSmoothing:.1,mipmapBlur:true,radius:.62});
    E.bloom.ignoreBackground=true;
    var bc=new PP.BrightnessContrastEffect({contrast:.035}),hs=new PP.HueSaturationEffect({saturation:.12}),vg=new PP.VignetteEffect({offset:.4,darkness:.28});
    E.c.addPass(new PP.EffectPass(cam,E.bloom,bc,hs,vg));
  }
  /* o que brilha: chamas dos lampiões (fazenda e praça), forno/fogo (sprites aditivos) e a pedra da vara do Mestre */
  function glowMats(){
    GM.clear();
    try{LAMPL.forEach(function(l){if(l.mat)GM.add(l.mat)})}catch(e){}
    try{(PZ.lamps||[]).forEach(function(l){if(l.mat)GM.add(l.mat)})}catch(e){}
  }
  function pickSel(){
    glowMats();var S2=E.bloom.selection;S2.clear();
    scene.traverse(function(o){if(!o.visible)return;var m=o.material;if(!m)return;
      if(GM.has(m)||(o.isSprite&&m.blending===THREE.AdditiveBlending)||(m.emissive&&m.emissive.getHex()!==0&&m.emissiveIntensity>.3))S2.add(o)});
  }
  renderer.render=function(s,c){
    if(E.busy||s!==scene||c!==cam||!on()){document.body.classList.remove('pp');return _r(s,c)}
    try{
      if(!E.c)init();
      var sz=renderer.getSize(new THREE.Vector2());if(sz.x!==E.w||sz.y!==E.h){E.w=sz.x;E.h=sz.y;E.c.setSize(sz.x,sz.y)}
      var now=performance.now();if(now>E.selT){E.selT=now+1500;pickSel()}
      var nt=PZ.on?0:Math.max(0,Math.min(1,(.8-(typeof LUM==='number'?LUM:1))/.25));
      E.bloom.intensity=.7+2.4*nt;
      E.busy=true;E.c.render();
    }catch(e){E.fail=true;E.err=String(e&&e.stack||e).slice(0,400);document.body.classList.remove('pp');try{reportErr(e)}catch(x){}_r(s,c)}
    finally{E.busy=false}
  };
})();
