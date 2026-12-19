
/* ===== KHT Farm: conta, login e save na nuvem (roda ANTES do jogo) ===== */
(function(){
var API=window.__KHTSB||'https://bikdtxerqtgvsebrlgri.supabase.co',SBK=window.__KHTSBK||'sb_publishable_qmN0pNPW9OjZVNYLAk1c4Q_zteiMPSo';if(API.charAt(0)==='@')API='';
var KEY='mini-fazendinha-iso-v1',OLDK='mini-fazendinha-mapa-v1',AK='kht-auth',RK='kht-rev',OK='kht-owner',DK='kht-dirty',BK='kht-backup';
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var KHT=window.KHT={on:false,block:false,saved:function(){},settingsHtml:function(){return ''},bindSettings:function(){}};KHT.token=function(){try{return tok||null}catch(e){return null}};
var tok='',rtok='',exp=0,user=null;

/* ícones já desenhados ficam guardados no navegador (IndexedDB), por versão do jogo: as próximas aberturas, visitas e voltas não redesenham nada */
function icOpen(){return new Promise(function(ok,no){try{var r=indexedDB.open('kht-icons',1);r.onupgradeneeded=function(){r.result.createObjectStore('c')};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no()}}catch(e){no()}})}
function icGet(k){return icOpen().then(function(db){return new Promise(function(ok){try{var q=db.transaction('c').objectStore('c').get(k);q.onsuccess=function(){ok(q.result||null)};q.onerror=function(){ok(null)}}catch(e){ok(null)}})})}
window.__icPut=function(k,v){icOpen().then(function(db){try{var tx=db.transaction('c','readwrite'),st=tx.objectStore('c');st.clear();st.put(v,k)}catch(e){}},function(){})};
function icKey(t){var h=2166136261>>>0,n=t.length,i;for(i=0;i<n;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return 'v'+n+'-'+h.toString(36)}
function startGame(){
  var el=$('gamejs');if(!el)return;
  var bt=$('boot');if(bt)bt.style.display='';   /* mostra a barra de carregamento do jogo */
  var done=false,run=function(){
    if(done)return;
    if(!window.__THREE_OK){window.addEventListener('three-ready',run,{once:true});return}   /* three.js carrega como módulo: espera ele ficar pronto */
    done=true;
    var s=document.createElement('script');s.text=el.textContent;document.body.appendChild(s);
    var o=$('kauth');if(o)o.remove();
  };
  try{
    window.__ICK=icKey(el.textContent);
    icGet(window.__ICK).then(function(c){window.__ICC=c;run()},run);
    setTimeout(run,1500);
  }catch(e){run()}
}
if(!API){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startGame);else startGame();return}
{var bt0=$('boot');if(bt0)bt0.style.display='none'}   /* esconde o carregando até a pessoa entrar */   /* sem servidor de contas (ex.: dentro do Claude): joga direto, como antes */

/* ---------- estilo ---------- */
var css=document.createElement('style');css.textContent=
'#kauth{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;font-family:"Baloo 2","Trebuchet MS",Verdana,sans-serif;color:var(--ink,#3b2a14);'+
 'background:radial-gradient(ellipse 120% 60% at 50% 108%,#6fbf5a 0 52%,transparent 53%),radial-gradient(ellipse 90% 45% at 12% 104%,#5aa84a 0 55%,transparent 56%),linear-gradient(#9fdcf5,#d8f1fb 62%,#f3f9e0)}'+
'@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) #kauth{background:radial-gradient(ellipse 120% 60% at 50% 108%,#2f6a35 0 52%,transparent 53%),radial-gradient(ellipse 90% 45% at 12% 104%,#285c2e 0 55%,transparent 56%),linear-gradient(#16233a,#21365a 70%,#2d3b4a)}}'+
':root[data-theme="dark"] #kauth{background:radial-gradient(ellipse 120% 60% at 50% 108%,#2f6a35 0 52%,transparent 53%),radial-gradient(ellipse 90% 45% at 12% 104%,#285c2e 0 55%,transparent 56%),linear-gradient(#16233a,#21365a 70%,#2d3b4a)}'+
'#kauth .ka-kc{position:relative;width:100%;max-width:380px;background:var(--panel,#fff8e6);border:4px solid var(--line,#d9c79a);border-radius:20px;padding:18px 18px 16px;box-shadow:0 8px 0 rgba(0,0,0,.18),0 18px 40px rgba(0,0,0,.25)}'+
'#kauth .ka-kh{text-align:center;margin:-4px 0 8px}#kauth .ka-kh b{display:block;font-size:30px;font-weight:800;line-height:1.05}#kauth .ka-kh span{font-size:34px;display:block}#kauth .ka-kh small{opacity:.8;font-size:14px}'+
'#kauth h2{margin:6px 0 8px;font-size:19px;text-align:center}'+
'#kauth label{display:block;font-weight:800;font-size:14px;margin:8px 0 2px}'+
'#kauth input{display:block;width:100%;padding:10px 12px;border:3px solid var(--line,#d9c79a);border-radius:12px;background:#fffdf3;color:#3b2a14;font:700 16px "Baloo 2",sans-serif}'+
'#kauth input:focus{outline:none;border-color:#e8932b}'+
'#kauth .ka-kpw{position:relative}#kauth .ka-kpw input{padding-right:46px}#kauth .ka-kpw button{position:absolute;right:4px;top:3px;border:0;background:none;font-size:20px;cursor:pointer;padding:5px 8px}'+
'#kauth .ka-kcode input{text-align:center;letter-spacing:8px;font-size:26px}'+
'#kauth .ka-kb{display:block;width:100%;margin-top:12px;border:0;border-radius:14px;background:var(--btn,#e8932b);color:#fff;font:800 18px "Baloo 2",sans-serif;padding:10px 14px;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.25)}'+
'#kauth .ka-kb:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(0,0,0,.25)}#kauth .ka-kb[disabled]{opacity:.55;cursor:default}'+
'#kauth .ka-kb.ka-big{font-size:24px;padding:14px}'+
'#kauth .ka-kb.ka-alt{background:#f6e3b0;color:#5a3a1a;border:3px solid #c9a15c;font-size:16px;box-shadow:0 3px 0 rgba(0,0,0,.2)}'+
'#kauth .ka-kb.ka-gg{background:#fff;color:#444;border:3px solid #ddd;font-size:15px;box-shadow:none;opacity:.7;cursor:not-allowed}'+
'#kauth .ka-kl{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:10px}'+
'#kauth .ka-kl button,#kauth .ka-kx{background:none;border:0;text-decoration:underline;cursor:pointer;font:700 14px "Baloo 2",sans-serif;color:inherit;opacity:.85;padding:2px}'+
'#kauth .ka-kx{display:block;margin:8px auto 0}'+
'#kauth .ka-ke{min-height:22px;margin-top:8px;color:#c0392b;font-weight:800;font-size:14px;text-align:center}'+
'#kauth .ka-ki{margin-top:8px;font-size:14px;text-align:center;opacity:.9}'+
'#kauth .ka-ko{display:flex;align-items:center;gap:8px;margin:12px 0 0;font-size:13px;opacity:.7}#kauth .ka-ko:before,#kauth .ka-ko:after{content:"";flex:1;height:2px;background:var(--line,#d9c79a)}'+
'#kauth .ka-ks{background:#fff0c9;border:3px solid #e3cf9f;border-radius:14px;padding:8px 12px;margin:8px 0;text-align:center;color:#3b2a14}#kauth .ka-ks b{font-size:18px}'+
'#kauth .ka-sp{width:34px;height:34px;border:5px solid var(--line,#d9c79a);border-top-color:#e8932b;border-radius:50%;margin:10px auto;animation:ksp .9s linear infinite}@keyframes ksp{to{transform:rotate(360deg)}}'+
'#kauth.ka-dlg{background:rgba(20,14,6,.55)}'+
'#kcl{position:fixed;left:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);z-index:60;font-size:15px;opacity:.55;pointer-events:none;text-shadow:0 1px 2px rgba(0,0,0,.4)}#kcl.bad{opacity:1}'+
'.kacc{background:#fff0c9;border:3px solid #e3cf9f;border-radius:14px;padding:6px 10px;margin:6px 0;color:#3b2a14;font-size:13px;font-weight:700;word-break:break-all}.kacc small{display:block;font-weight:600;opacity:.8}';
document.head.appendChild(css);

/* ---------- API ---------- */
var ERR={bad_email:'E-mail inválido.',bad_password:'A senha precisa ter de 8 a 72 caracteres.',email_in_use:'Este e-mail já tem conta. Use “Entrar”.',bad_credentials:'E-mail ou senha incorretos.',too_many:'Muitas tentativas. Espere alguns minutos.',bad_code:'Código inválido ou expirado.',wait:'Aguarde um pouco para pedir outro código.',mail_unavailable:'Não foi possível enviar e-mail agora. Tente mais tarde.',mail_failed:'Não foi possível enviar o e-mail. Tente mais tarde.',server:'Erro no servidor. Tente de novo.',not_verified:'Confirme seu e-mail com o código enviado.',auth:'Sessão inválida. Entre de novo.',mail_limit:'Foram enviados e-mails demais por agora. Espere cerca de 1 hora e tente de novo.'};
var slowT=0;
/* Fala com o Supabase (login + tabela de saves) e devolve respostas no formato simples que a tela usa. */
function sbf(path,o){
  o=o||{};
  var ctl=window.AbortController?new AbortController():null,to=setTimeout(function(){if(ctl)ctl.abort()},o.timeout||30000);
  var h={'content-type':'application/json',apikey:SBK};if(o.bearer)h.authorization='Bearer '+o.bearer;if(o.prefer)h.prefer=o.prefer;
  return fetch(API+path,{method:o.method||(o.body?'POST':'GET'),headers:h,body:o.body?JSON.stringify(o.body):undefined,signal:ctl?ctl.signal:undefined,keepalive:!!o.keepalive}).then(function(r){
    return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}return{status:r.status,j:j}});
  }).finally(function(){clearTimeout(to)});
}
function persist(){ls(AK,JSON.stringify({t:tok,r:rtok,x:exp,u:user}))}
function sess(j){tok=j.access_token;rtok=j.refresh_token||rtok;exp=Date.now()+(j.expires_in||3600)*1000;if(j.user)user={id:j.user.id,email:String(j.user.email||'').toLowerCase()};persist()}
function sbErr(r){   /* traduz o erro do Supabase para os nossos */
  var j=r.j||{},c=String(j.error_code||j.code||''),m=String(j.msg||j.message||j.error_description||'');
  if(c==='over_email_send_rate_limit')return{status:429,error:'mail_limit'};
  if(r.status===429||/rate_limit/.test(c))return{status:429,error:'too_many'};
  if(c==='invalid_credentials')return{status:401,error:'bad_credentials'};
  if(c==='email_not_confirmed')return{status:403,error:'not_verified'};
  if(c==='user_already_exists'||c==='email_exists')return{status:409,error:'email_in_use'};
  if(c==='weak_password')return{status:400,error:'bad_password'};
  if(c==='email_address_invalid'||c==='validation_failed'&&/email/i.test(m))return{status:400,error:'bad_email'};
  if(c==='otp_expired'||c==='otp_disabled'||(r.status===403&&/token|otp|expired|invalid/i.test(m)))return{status:400,error:'bad_code'};
  if(/sending|smtp|email/i.test(m)&&r.status>=500)return{status:502,error:'mail_failed'};
  if(r.status===401||r.status===403)return{status:401,error:'auth'};
  if(r.status>=500)return{status:502,error:'server'};
  return{status:r.status||500,error:'server'};
}
var refreshing=null;
function ensure(ka){   /* renova o acesso quando está perto de vencer */
  if(!tok)return Promise.resolve(false);
  if(exp-Date.now()>60000)return Promise.resolve(true);
  if(ka)return Promise.resolve(exp>Date.now());
  if(!refreshing)refreshing=sbf('/auth/v1/token?grant_type=refresh_token',{body:{refresh_token:rtok},timeout:15000}).then(function(r){
    refreshing=null;
    if(r.status===200&&r.j&&r.j.access_token){sess(r.j);return true}
    return !(r.status===400||r.status===401||r.status===403||r.status===422);
  },function(){refreshing=null;return true});
  return refreshing;
}
function sessRes(r){if(r.status===200&&r.j&&r.j.access_token){sess(r.j);return{status:200,token:tok,user:user}}return sbErr(r)}
function api(method,path,body,opt){
  opt=opt||{};
  if(opt.slow){clearTimeout(slowT);slowT=setTimeout(function(){opt.slow()},4000)}
  var done=function(x){clearTimeout(slowT);return x},fail=function(e){clearTimeout(slowT);throw e};
  var RED='?redirect_to='+encodeURIComponent(location.origin+'/');
  var key=method+' '+path,em=body&&String(body.email||'').trim().toLowerCase();
  var P;
  if(key==='POST /auth/register'){
    P=sbf('/auth/v1/signup'+RED,{body:{email:em,password:body.password}}).then(function(r){
      if(r.status===200&&r.j){
        if(r.j.access_token)return sessRes(r);
        var u=r.j.user||r.j;
        if(u&&u.identities&&u.identities.length===0)return{status:409,error:'email_in_use'};   /* e-mail já cadastrado */
        return{status:200,needVerify:true};
      }
      return sbErr(r);
    });
  }else if(key==='POST /auth/verify'){
    P=sbf('/auth/v1/verify',{body:{type:'signup',email:em,token:body.code}}).then(function(r){
      if(r.status===200)return sessRes(r);
      return sbf('/auth/v1/verify',{body:{type:'email',email:em,token:body.code}}).then(function(r2){return r2.status===200?sessRes(r2):sbErr(r)});
    });
  }else if(key==='POST /auth/login'){
    P=sbf('/auth/v1/token?grant_type=password',{body:{email:em,password:body.password}}).then(function(r){
      if(r.status===200)return sessRes(r);
      return sbErr(r);
    });
  }else if(key==='POST /auth/forgot'){
    P=sbf('/auth/v1/recover'+RED,{body:{email:em}}).then(function(r){return r.status===200?{status:200}:(r.status===429?sbErr(r):{status:200})});   /* não revela se o e-mail existe */
  }else if(key==='POST /auth/reset'){
    P=sbf('/auth/v1/verify',{body:{type:'recovery',email:em,token:body.code}}).then(function(r){
      if(r.status!==200)return sbErr(r);
      var t=r.j.access_token;
      return sbf('/auth/v1/user',{method:'PUT',bearer:t,body:{password:body.password}}).then(function(r2){
        if(r2.status!==200)return sbErr(r2);
        return sessRes(r);
      });
    });
  }else if(key==='POST /auth/resend'){
    P=(body.kind==='reset'?sbf('/auth/v1/recover'+RED,{body:{email:em}}):sbf('/auth/v1/resend'+RED,{body:{type:'signup',email:em}})).then(function(r){return r.status===200?{status:200}:sbErr(r)});
  }else if(key==='POST /auth/setpw'){
    P=sbf('/auth/v1/user',{method:'PUT',bearer:tok,body:{password:body.password}}).then(function(r){
      if(r.status===200)return{status:200,token:tok,user:user};
      return sbErr(r);
    });
  }else if(key==='POST /auth/logout'){
    P=sbf('/auth/v1/logout',{method:'POST',bearer:tok,timeout:opt.timeout||5000}).then(function(){return{status:200}});
  }else if(key==='GET /me'){
    P=ensure().then(function(ok){
      if(!ok)return{status:401,error:'auth'};
      return sbf('/auth/v1/user',{bearer:tok,timeout:opt.timeout}).then(function(r){
        if(r.status===200&&r.j&&r.j.id){user={id:r.j.id,email:String(r.j.email||'').toLowerCase()};return{status:200,user:user}}
        var e=sbErr(r);return e;
      });
    });
  }else if(key==='GET /save'){
    P=ensure().then(function(ok){
      if(!ok)return{status:401,error:'auth'};
      return sbf('/rest/v1/saves?select=rev,data&user_id=eq.'+encodeURIComponent(user.id),{bearer:tok}).then(function(r){
        if(r.status===200&&Array.isArray(r.j))return r.j.length?{status:200,rev:r.j[0].rev,save:r.j[0].data}:{status:200,rev:0,save:null};
        return sbErr(r);
      });
    });
  }else if(key==='PUT /save'){
    P=ensure(opt.keepalive).then(function(ok){
      if(!ok)return{status:401,error:'auth'};
      var base=body.rev|0,now=new Date().toISOString();
      var lost=function(){   /* alguém salvou antes: devolve a versão da nuvem */
        return api('GET','/save').then(function(g){return g.status===200?{status:409,error:'conflict',rev:g.rev,save:g.save}:g});
      };
      if(base===0){
        return sbf('/rest/v1/saves',{method:'POST',bearer:tok,prefer:'return=representation',keepalive:opt.keepalive,timeout:opt.timeout,body:{user_id:user.id,rev:1,data:body.save}}).then(function(r){
          if(r.status===201||r.status===200)return{status:200,rev:1};
          if(r.status===409)return lost();
          return sbErr(r);
        });
      }
      return sbf('/rest/v1/saves?user_id=eq.'+encodeURIComponent(user.id)+'&rev=eq.'+base,{method:'PATCH',bearer:tok,prefer:'return=representation',keepalive:opt.keepalive,timeout:opt.timeout,body:{rev:base+1,data:body.save,updated_at:now}}).then(function(r){
        if(r.status===200&&Array.isArray(r.j))return r.j.length?{status:200,rev:base+1}:lost();
        return sbErr(r);
      });
    });
  }else P=Promise.resolve({status:404,error:'server'});
  return P.then(done,fail);
}
function netErr(){return'Sem conexão com o servidor. Verifique a internet e tente de novo.'}

/* ---------- tela ---------- */
var root=document.createElement('div');root.id='kauth';document.body.appendChild(root);
var view='',ctx={email:''};
function head(sub){return'<div class="ka-kh"><span>🌱</span><b>KHT Farm</b><small>'+(sub||'Sua fazendinha, onde você estiver')+'</small></div>'}
function setErr(m){var e=$('kerr');if(e)e.textContent=m||''}
function setInfo(m){var e=$('kinfo');if(e)e.textContent=m||''}
function busy(btn,on,txt){if(!btn)return;btn.disabled=!!on;if(on){btn._t=btn.textContent;if(txt)btn.textContent=txt}else if(btn._t)btn.textContent=btn._t}
function slowMsg(){setInfo('Acordando o servidor… na primeira vez pode levar até 1 minuto ☕')}
function pwField(id,lb,auto){return'<label for="'+id+'">'+lb+'</label><div class="ka-kpw"><input id="'+id+'" type="password" autocomplete="'+auto+'" maxlength="72"><button type="button" data-eye="'+id+'" aria-label="Mostrar senha">👁</button></div>'}
function bindEyes(){root.querySelectorAll('[data-eye]').forEach(function(b){b.onclick=function(){var i=$(b.getAttribute('data-eye'));i.type=i.type==='password'?'text':'password'}})}
function go(v,x){view=v;if(x)for(var k in x)ctx[k]=x[k];render()}

function render(){
  var h='';
  if(view==='login'){
    h=head()+'<form id="kf" novalidate><h2>Entrar</h2><label for="ke1">E-mail</label><input id="ke1" type="email" inputmode="email" autocomplete="username" autocapitalize="off" value="'+esc(ctx.email)+'">'+pwField('kp1','Senha','current-password')+
      '<button class="ka-kb" id="kgo" type="submit">Entrar</button></form><div class="ka-ke" id="kerr"></div><div class="ka-ki" id="kinfo"></div>'+
      '<div class="ka-kl"><button type="button" id="kreg">Criar conta</button><button type="button" id="kfg">Esqueci a senha</button></div>'+
      '';
  }else if(view==='register'){
    h=head('Crie sua conta para salvar o jogo')+'<form id="kf" novalidate><h2>Criar conta</h2><label for="ke1">E-mail</label><input id="ke1" type="email" inputmode="email" autocomplete="username" autocapitalize="off" value="'+esc(ctx.email)+'">'+pwField('kp1','Senha (mínimo 8 caracteres)','new-password')+pwField('kp2','Repita a senha','new-password')+
      '<button class="ka-kb" id="kgo" type="submit">Criar conta</button></form><div class="ka-ke" id="kerr"></div><div class="ka-ki" id="kinfo"></div><div class="ka-kl"><button type="button" id="klog">Já tenho conta</button></div>';
  }else if(view==='link'){
    h=head()+'<h2>Confirme seu e-mail</h2><div class="ka-ki">Enviamos um e-mail para<br><b>'+esc(ctx.email)+'</b><br>Abra e toque em <b>Confirmar</b>. Depois volte aqui.</div>'+
      '<button class="ka-kb" id="kdone" type="button">✅ Já confirmei — Entrar</button><div class="ka-ke" id="kerr"></div><div class="ka-ki" id="kinfo"></div><div class="ka-kl"><button type="button" id="kres">Reenviar e-mail</button><button type="button" id="klog">Voltar</button></div><div class="ka-ki" style="font-size:12px">Não chegou? Veja a caixa de spam.</div>';
  }else if(view==='forgot'){
    h=head()+'<form id="kf" novalidate><h2>Recuperar senha</h2><div class="ka-ki">Vamos enviar um e-mail com um link para você criar uma nova senha.</div><label for="ke1">E-mail</label><input id="ke1" type="email" inputmode="email" autocomplete="username" autocapitalize="off" value="'+esc(ctx.email)+'">'+
      '<button class="ka-kb" id="kgo" type="submit">Enviar e-mail</button></form><div class="ka-ke" id="kerr"></div><div class="ka-ki" id="kinfo"></div><div class="ka-kl"><button type="button" id="klog">Voltar</button></div>';
  }else if(view==='sent'){
    h=head()+'<h2>Veja seu e-mail</h2><div class="ka-ki">Se existir uma conta para<br><b>'+esc(ctx.email)+'</b><br>enviamos um link para criar a nova senha. Abra o e-mail e toque no link.</div><div class="ka-ki" style="font-size:12px">Não chegou? Veja a caixa de spam.</div><button class="ka-kb ka-alt" id="klog" type="button">Voltar para o login</button>';
  }else if(view==='newpw'){
    h=head()+'<form id="kf" novalidate><h2>Criar nova senha</h2>'+pwField('kp1','Nova senha (mínimo 8 caracteres)','new-password')+pwField('kp2','Repita a senha','new-password')+
      '<button class="ka-kb" id="kgo" type="submit">Salvar e entrar</button></form><div class="ka-ke" id="kerr"></div><div class="ka-ki" id="kinfo"></div>';
  }else if(view==='play'){
    h=head('Olá de novo!')+'<div class="ka-ks">Conectado como<br><b>'+esc(user.email)+'</b></div><div id="kmsg"></div>'+
      '<button class="ka-kb ka-big" id="kplay" type="button">▶ Jogar</button><div class="ka-ke" id="kerr"></div><div class="ka-ki" id="kinfo"></div><button class="ka-kx" id="kout" type="button">Trocar de conta</button>';
  }else if(view==='loading'){
    h=head()+'<div class="ka-sp"></div><div class="ka-ki" id="kinfo">'+esc(ctx.msg||'Carregando seu jogo…')+'</div>';
  }
  root.className='';root.innerHTML='<div class="ka-kc">'+h+'</div>';bindEyes();
  var f=$('kf'),g=function(id,fn){var e=$(id);if(e)e.onclick=fn};
  g('kreg',function(){ctx.email=($('ke1')||{}).value||ctx.email;go('register')});
  g('klog',function(){ctx.email=($('ke1')||{}).value||ctx.email;go('login')});
  g('kfg',function(){ctx.email=($('ke1')||{}).value||ctx.email;go('forgot')});
  g('kres',resend);g('kdone',confirmed);g('kplay',play);g('kout',function(){clearAuth();go('login')});
  if(f)f.onsubmit=function(ev){ev.preventDefault();submit()};
  var first=root.querySelector('input:not([type=hidden])');if(first&&!/Android|iPhone|iPad/i.test(navigator.userAgent))try{first.focus()}catch(e){}
}
function val(id){var e=$(id);return e?String(e.value).trim():''}

function submit(){
  var btn=$('kgo'),email=val('ke1')||ctx.email;ctx.email=email;setErr('');setInfo('');
  var opt={slow:slowMsg};
  if(view==='login'){
    if(!email||!$('kp1').value)return setErr('Digite e-mail e senha.');
    busy(btn,1,'Entrando…');
    api('POST','/auth/login',{email:email,password:$('kp1').value},opt).then(function(r){
      if(r.status===200)return loggedIn(r);
      if(r.status===403&&r.error==='not_verified')return go('link',{email:email,pw:$('kp1').value});
      busy(btn,0);setInfo('');setErr(ERR[r.error]||ERR.server);
    },function(){busy(btn,0);setInfo('');setErr(netErr())});
  }else if(view==='register'){
    var p=$('kp1').value;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return setErr(ERR.bad_email);
    if(p.length<8)return setErr('A senha precisa ter pelo menos 8 caracteres.');
    if(p!==$('kp2').value)return setErr('As senhas não são iguais.');
    busy(btn,1,'Criando…');
    api('POST','/auth/register',{email:email,password:p},opt).then(function(r){
      if(r.status===200)return r.token?loggedIn(r):go('link',{email:email,pw:p});
      busy(btn,0);setInfo('');setErr(ERR[r.error]||ERR.server);
    },function(){busy(btn,0);setInfo('');setErr(netErr())});
  }else if(view==='forgot'){
    if(!email)return setErr(ERR.bad_email);
    busy(btn,1,'Enviando…');
    api('POST','/auth/forgot',{email:email},opt).then(function(r){
      if(r.status===200)return go('sent',{email:email});
      busy(btn,0);setInfo('');setErr(ERR[r.error]||ERR.server);
    },function(){busy(btn,0);setInfo('');setErr(netErr())});
  }else if(view==='newpw'){
    var p2=$('kp1').value;
    if(p2.length<8)return setErr('A senha precisa ter pelo menos 8 caracteres.');
    if(p2!==$('kp2').value)return setErr('As senhas não são iguais.');
    busy(btn,1,'Salvando…');
    api('POST','/auth/setpw',{password:p2},opt).then(function(r){
      if(r.status===200)return loggedIn(r);
      if(r.error==='auth'){clearAuth();go('login');return setErr('O link expirou. Peça um novo em “Esqueci a senha”.')}
      busy(btn,0);setInfo('');setErr(ERR[r.error]||ERR.server);
    },function(){busy(btn,0);setInfo('');setErr(netErr())});
  }
}
function resend(){
  var b=$('kres');setErr('');if(b)b.disabled=true;
  api('POST','/auth/resend',{email:ctx.email,kind:'verify'},{slow:slowMsg}).then(function(r){
    setInfo(r.status===200?'E-mail reenviado! Veja a caixa de entrada e o spam.':'');if(r.status!==200)setErr(ERR[r.error]||ERR.server);
    setTimeout(function(){if(b)b.disabled=false},r.status===200?60000:5000);
  },function(){setErr(netErr());if(b)b.disabled=false});
}
function confirmed(){   /* "Já confirmei": entra com a senha digitada há pouco */
  var b=$('kdone');setErr('');setInfo('');
  if(!ctx.pw){go('login');return setInfo('Digite sua senha para entrar.')}
  busy(b,1,'Entrando…');
  api('POST','/auth/login',{email:ctx.email,password:ctx.pw},{slow:slowMsg}).then(function(r){
    if(r.status===200)return loggedIn(r);
    busy(b,0);setInfo('');setErr(r.error==='not_verified'?'Ainda não confirmado. Abra o e-mail e toque em Confirmar.':(ERR[r.error]||ERR.server));
  },function(){busy(b,0);setInfo('');setErr(netErr())});
}
function loggedIn(r){ctx.pw='';persist();go('play')}
function clearAuth(){tok='';rtok='';exp=0;user=null;ls(AK,null)}

/* ---------- carregar o jogo certo para esta conta ---------- */
function parse(raw){try{var o=JSON.parse(raw);return o&&typeof o==='object'?o:null}catch(e){return null}}
function lvOf(xp){var l=1,x=xp||0;while(x>=l*40){x-=l*40;l++}return l}
function sum(raw){
  var o=parse(raw);if(!o||!o.g)return null;
  var d=o.ls?new Date(o.ls):null;
  return{lv:lvOf(o.xp),coins:Math.floor(o.coins||0),fz:o.fz||'Fazendinha',fn:o.fn||'',when:d?d.toLocaleDateString('pt-BR')+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):''};
}
function sumHtml(s){return'<b>'+esc(s.fz)+'</b><br>Nível '+s.lv+' · 🪙 '+s.coins+(s.when?'<br><small>Último jogo: '+esc(s.when)+'</small>':'')}
function ask(title,body,btns){   /* diálogo simples; devolve a escolha (índice) */
  return new Promise(function(ok){
    var d=document.createElement('div');d.id='kauth';d.className='ka-dlg';d.style.zIndex=99995;
    d.innerHTML='<div class="ka-kc"><h2>'+title+'</h2>'+body+btns.map(function(b,i){return'<button class="ka-kb'+(b.alt?' ka-alt':'')+'" data-i="'+i+'" type="button">'+b.t+'</button>'}).join('')+'</div>';
    document.body.appendChild(d);
    d.querySelectorAll('button[data-i]').forEach(function(b){b.onclick=function(){d.remove();ok(+b.getAttribute('data-i'))}});
  });
}
function backup(raw){if(raw)ls(BK,JSON.stringify({u:ls(OK)||'',t:Date.now(),d:raw}))}

function prepare(){   /* resolve save local x nuvem; resolve com true quando pode iniciar */
  return api('GET','/save',null,{slow:slowMsg}).then(function(r){
    if(r.status===401)return'auth';
    if(r.status!==200)throw new Error('srv');
    return reconcile(r.save||null,r.rev||0);
  });
}
function reconcile(cloudRaw,cloudRev){
  var localRaw=ls(KEY),owner=ls(OK),lrev=+ls(RK)||0,dirty=ls(DK)==='1',mine=(owner===user.email),cs=cloudRaw?sum(cloudRaw):null,lsum=localRaw?sum(localRaw):null;
  function takeCloud(){if(localRaw&&localRaw!==cloudRaw)backup(localRaw);ls(OLDK,null);ls(KEY,cloudRaw);ls(RK,String(cloudRev));ls(DK,null);ls(OK,user.email);return true}
  function keepLocal(rev){ls(RK,String(rev));ls(OK,user.email);ls(DK,'1');return true}
  function fresh(){if(localRaw)backup(localRaw);ls(KEY,null);ls(OLDK,null);ls(RK,String(cloudRev));ls(DK,null);ls(OK,user.email);return true}
  if(cloudRaw){
    if(mine&&localRaw){
      if(lrev===cloudRev){ls(OK,user.email);return true}
      if(lrev>cloudRev)return keepLocal(cloudRev);
      if(!dirty)return takeCloud();
      if(!lsum)return takeCloud();
      return ask('Dois jogos diferentes','<div class="ka-ki">Este aparelho tem alterações que não foram para a nuvem, e a nuvem tem um jogo mais novo.</div><div class="ka-ks">📱 <b>Neste aparelho</b><br>'+sumHtml(lsum)+'</div><div class="ka-ks">☁️ <b>Na nuvem</b><br>'+(cs?sumHtml(cs):'—')+'</div>',[{t:'☁️ Usar o da nuvem'},{t:'📱 Usar o deste aparelho',alt:1}]).then(function(i){return i===0?takeCloud():keepLocal(cloudRev)});
    }
    if(!mine&&owner==null&&lsum){
      return ask('Encontramos um jogo neste aparelho','<div class="ka-ki">Sua conta já tem um jogo salvo na nuvem. Qual você quer usar? O outro fica guardado como cópia.</div><div class="ka-ks">☁️ <b>Sua conta</b><br>'+(cs?sumHtml(cs):'—')+'</div><div class="ka-ks">📱 <b>Deste aparelho</b><br>'+sumHtml(lsum)+'</div>',[{t:'☁️ Usar o da conta'},{t:'📱 Usar o deste aparelho',alt:1}]).then(function(i){
        if(i===0)return takeCloud();
        backup(cloudRaw);return keepLocal(cloudRev);
      });
    }
    return takeCloud();
  }
  /* nuvem vazia */
  if(mine&&localRaw)return keepLocal(0);
  if(!mine&&owner==null&&lsum){
    return ask('Levar seu jogo para a conta?','<div class="ka-ki">Encontramos este jogo salvo neste aparelho. Quer guardá-lo na sua conta?</div><div class="ka-ks">📱 '+sumHtml(lsum)+'</div>',[{t:'☁️ Levar para a conta'},{t:'🌱 Começar do zero',alt:1}]).then(function(i){return i===0?keepLocal(0):fresh()});
  }
  return fresh();
}

function play(){
  var b=$('kplay');setErr('');busy(b,1,'Carregando…');
  try{FMPRE=fmGet();FMPRE.catch(function(){})}catch(e){FMPRE=null}
  prepare().then(function(r){
    if(r==='auth'){clearAuth();go('login');setErr('Sua sessão expirou. Entre de novo.');return}
    if(r===true)return begin();
    busy(b,0);
  },function(){
    /* sem rede: o jogo fica só na nuvem, então precisa de internet */
    busy(b,0);setInfo('');setErr(netErr());
  });
}
/* ---------- amigos e visitas ---------- */
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){}return null}
var UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function rpc(name,args){   /* chama uma função do servidor (amigos) como a pessoa logada */
  return ensure().then(function(ok){
    if(!ok)return{ok:false,err:'auth'};
    return sbf('/rest/v1/rpc/'+name,{method:'POST',body:args||{},bearer:tok,timeout:20000}).then(function(r){
      if(r.status===200)return{ok:true,j:r.j};
      if(r.status===401||r.status===403)return{ok:false,err:'auth'};
      return{ok:false,err:'net',msg:(r.j&&r.j.message)||''};
    },function(){return{ok:false,err:'net'}});
  });
}
function setupApi(){
  KHT.rpc=rpc;
  try{Object.defineProperty(KHT,'uid',{get:function(){return user&&user.id?String(user.id).toLowerCase():''},configurable:true})}catch(e){}
  KHT.visit=function(uid){   /* guarda seu jogo, recarrega a página e abre a fazenda do amigo só para olhar */
    if(!UUID.test(String(uid)))return;
    var fin=false,go2=function(){if(fin)return;fin=true;ss('kht-visit',String(uid));location.reload()};
    setTimeout(go2,8000);
    try{Promise.resolve(KHT.flush&&KHT.flush()).then(go2,go2)}catch(e){go2()}
  };
  KHT.endVisit=function(){ss('kht-visit',null);ss('kht-auto','1');location.reload()};
}
function startVisit(uid){
  go('loading',{msg:'Visitando a fazenda…'});
  function fail(msg,auth){ss('kht-visit',null);if(auth){clearAuth();go('login');setErr('Sua sessão expirou. Entre de novo.');return}go('play');setErr(msg)}
  rpc('kht_visit',{p_uid:uid}).then(function(r){
    var j=r.j;
    if(!r.ok)return fail(r.err==='auth'?'':netErr(),r.err==='auth');
    if(!j||!j.ok)return fail(j&&j.err==='nofriend'?'Vocês não são mais amigos, então não dá para visitar.':'Esta fazenda ainda não tem jogo salvo para visitar.');
    var o=null;try{o=JSON.parse(j.data)}catch(e){}
    if(!o||typeof o!=='object')return fail('Não foi possível abrir esta fazenda.');
    api('GET','/save',null,{timeout:20000}).then(function(mr){return mr},function(){return{}}).then(function(mr){
      var me=null;try{var m=mr&&mr.save?JSON.parse(mr.save):null;if(m)me={cfg:m.cfg,mute:m.mute,g:m.g,hair:m.hair,bg:m.bg,face:m.face,eq:m.eq,own:m.own,fn:String(m.fn||''),xp:+m.xp||0}}catch(e){}
      window.__KHTVISIT={uid:uid,name:String(j.name||''),lvl:+j.lvl||1,data:j.data,me:me};
      KHT.on=true;KHT.block=true;KHT.visiting=true;setupApi();startGame();
    });
  });
}
/* ---------- fazenda no servidor: carrega (e, na primeira vez, importa) a fazenda antes de abrir o jogo ---------- */
function fmFail(r){
  if(r&&r.err==='auth'){clearAuth();go('login');setErr('Sua sessão expirou. Entre de novo.');return false}
  go('play');setErr('Não foi possível carregar a sua fazenda agora. Confira a internet e tente de novo.');return false;
}
/* cruzamento: identidade, sexo, tier e fase de cada animal vindos do servidor */
function anX(a,T,e){e=e||{};e.id=a.id;e.t=T(a.t);if(a.u)e.u=a.u;if(a.sx)e.sx=a.sx;e.tr=a.tr||1;if(a.ad)e.ad=T(a.ad);else delete e.ad;if(a.bs)e.bs=a.bs;else delete e.bs;return e}
function brdX(l,T){return (l||[]).map(function(b){return{id:b.id,cx:b.cx,cy:b.cy,a:b.a,tr:b.tr,um:b.um,uf:b.uf,t0:T(b.t0),t1:T(b.t1),fee:b.fee}})}
function pendX(l,T){return (l||[]).map(function(p){return{u:p.u,id:p.id,sx:p.sx,tr:p.tr,ad:p.ad?T(p.ad):0,t:T(p.t),src:p.src}})}
function fmGet(){return rpc('fm_get',{}).then(function(r){return r.ok&&r.j&&r.j.ok?{ok:true,j:r.j}:{ok:false,err:r.err}})}
function fmBuild(raw0,j){
  var o=null;try{o=raw0?JSON.parse(raw0):null}catch(e){o=null}
  if(!o||typeof o!=='object')o={coins:40,xp:0,px:5,py:5,rem:[],exp:0,mv:3};
  var skew=j.now-Date.now(),T=function(t){return t?t-skew:t};
  KHT.fm={on:true,skew:skew,rev:j.rev||0,T:T};
  o.coins=j.coins;o.xp=j.xp;o.inv=j.inv||{};o.pr=j.pr||{};
  ['q','wq','ck','lg','col','ach','enc','pg'].forEach(function(k){if(j[k]&&typeof j[k]==='object')o[k]=j[k]});o.pk=j.pk||0;   /* missões, check-in, conquistas, jornada, coleção e PKoin vêm do servidor */
  o.fpv=4;   /* as posições vêm do servidor: o jogo não reposiciona construções ao abrir */
  if(j.fw){o.exp=j.exp||0;o.fw=j.fw;o.fh=j.fh;o.tox=j.tox||0;o.toy=j.toy||0;o.rem=j.rem||[];o.tiles=j.tiles||{};o.own=(j.own&&j.own.length)?j.own:(o.own||['calca_jeans','camiseta_azul']);o.fb=j.fb||{};o.hx=j.hx||{}}
  o.st=(o.st&&typeof o.st==='object')?o.st:{};['earned','spent','harv','prod','cr','fz','ordn','bt','ab','abk','hb','ci','hv'].forEach(function(q){if(j.st&&j.st[q]!=null)o.st[q]=j.st[q]});   /* só o que o servidor controla */
  ['time','harv','earned','spent'].forEach(function(q){if(typeof o.st[q]!=='number')o.st[q]=0});
  function idx(a,kf){var m={};(a||[]).forEach(function(e){if(e)m[kf(e)]=e});return m}
  var op=idx(o.plots,function(e){return e.x+','+e.y});
  o.plots=(j.plots||[]).map(function(p){var e=op[p.x+','+p.y]||{x:p.x,y:p.y};
    e.c=p.c||null;e.t=p.c?T(p.t):0;e.d=p.d||0;e.b=p.b||0;e.pn=p.pn||0;e.fz=p.fz||0;if(p.tree)e.tree=1;else delete e.tree;e.re=p.re?1:0;return e});
  var oa=idx(o.animals,function(e){return e.x+','+e.y+','+e.id});
  o.animals=(j.animals||[]).map(function(a){var e=oa[a.x+','+a.y+','+a.id]||{id:a.id,x:a.x,y:a.y};anX(a,T,e);if(a.r!=null)e.r=a.r;else delete e.r;return e});
  o.brd=brdX(j.brd,T);o.pend=pendX(j.pend,T);if(j.breedcfg)o.bcfg=j.breedcfg;
  var od=idx(o.deco,function(e){return e.id+'|'+e.x+'|'+e.y});
  o.deco=(j.deco||[]).map(function(d){var e=od[d.id+'|'+d.x+'|'+d.y]||{id:d.id,x:d.x,y:d.y};
    e.r=d.r||0;if(d.lv>1||e.lv!=null)e.lv=d.lv;if(d.t)e.t=T(d.t);if(d.last)e.last=d.last;
    if((d.jobs&&d.jobs.length)||e.jobs)e.jobs=(d.jobs||[]).map(function(q){return{r:q.r,t:T(q.t)}});
    if(d.extra&&d.extra.an)e.an=d.extra.an.map(function(a){return anX(a,T)});
    if(d.id==='lagop')e.fi=((d.extra&&d.extra.fi)||[]).map(function(f){return{s:f.s,l:+f.l,w:+f.w,v:+f.v,t:T(f.t)}});
    return e});
  o.stor=[];(j.stor||[]).forEach(function(q){for(var i=0;i<q.qty;i++)o.stor.push(q.lv>1?{id:q.id,lv:q.lv}:{id:q.id})});
  o.ord=(j.ord||[null,null,null]).map(function(x){if(x&&x.wait)x.wait=T(x.wait);return x});
  if(j.wo)o.wo=j.wo;else delete o.wo;
  if(j.od)o.od=j.od;else delete o.od;
  return JSON.stringify(o);
}
var FMPRE=null;
function farmBoot(raw0,dirty0){
  go('loading',{msg:'Carregando sua fazenda…'});
  var pre=FMPRE;FMPRE=null;
  return (pre||Promise.resolve({ok:false})).then(function(r0){return r0&&r0.ok?r0:fmGet()}).then(function(r){
    if(!r.ok)return fmFail(r);
    if(!r.j.empty)return fmBuild(raw0,r.j);
    /* primeira vez no servidor: garante que o jogo guardado está na nuvem e importa uma única vez (com teto de sanidade) */
    var pre=Promise.resolve(true);
    if(raw0&&dirty0){KHT.mem=raw0;rev=+ls(RK)||0;pre=push({force:1})}
    return pre.then(function(ok){
      if(!ok)return fmFail({err:'net'});
      return rpc('fm_import',{}).then(function(ri){
        if(!ri.ok||!ri.j||!ri.j.ok)return fmFail(ri);
        return fmGet().then(function(r2){if(!r2.ok||r2.j.empty)return fmFail(r2);return fmBuild(raw0,r2.j)});
      });
    });
  });
}
function begin(){
  var raw0=ls(KEY)||null,dirty0=ls(DK)==='1';
  return farmBoot(raw0,dirty0).then(function(raw){
    if(raw===false)return false;
    KHT.on=true;
    KHT.mem=raw;   /* o jogo vive na memória e na nuvem: este aparelho não guarda mais o save */
    rev=+ls(RK)||0;dirtyF=ls(DK)==='1';
    [KEY,OLDK,RK,DK,OK,BK].forEach(function(k){ls(k,null)});
    setupApi();
    startGame();
    initSync();
    return true;
  });
}

/* ---------- sincronização enquanto joga ---------- */
var rev=0,dirtyF=false,lastSig='',lastUp=0,pushing=false,timer=0,failN=0,badge=null,dead=false;
function setBadge(t,bad,tip){if(!badge){badge=document.createElement('div');badge.id='kcl';document.body.appendChild(badge)}badge.textContent=t;badge.className=bad?'bad':'';badge.title=tip||''}
function sigOf(raw){return String(raw).replace(/"ls":\d+/,'').replace(/"time":[0-9.eE+-]+/,'')}   /* ignora relógio e tempo jogado: só envia quando algo mudou de verdade */
function initSync(){
  lastSig=dirtyF?'':sigOf(KHT.mem||'');
  setBadge('☁️',0,'Salvo na nuvem');
  KHT.saved=function(){if(dead||KHT.block)return;queue()};
  KHT.flush=function(o){return push(o)};
  addEventListener('pagehide',function(){push({ka:1})});
  addEventListener('beforeunload',function(e){if(!KHT.block&&!dead&&dirty()){e.preventDefault();e.returnValue=''}});   /* avisa se ainda há alterações a caminho da nuvem */
  document.addEventListener('visibilitychange',function(){if(document.hidden)push({ka:1})});
  addEventListener('online',function(){failN=0;queue(1)});
  setTimeout(function(){queue(1)},4000);   /* envia já o que veio do aparelho (ex.: jogo antigo levado para a conta) */
  KHT.accountHtml=function(){
    return'<div class="sgh">Sua conta</div><div class="kacc">👤 '+esc(user.email)+'<small id="kst">'+esc(statusTxt())+'</small></div>'+
      '<div class="kacc"><small>Seu jogo fica salvo só na nuvem (este aparelho não guarda cópia) e é enviado automaticamente a cada poucos segundos. Para jogar em outro aparelho, entre com este mesmo e-mail e senha.</small></div>'+
      '<button class="srst" id="ksync" style="margin-bottom:8px">☁️ Salvar agora</button><button class="srst" id="klogout">🚪 Sair da conta</button>';
  };
  KHT.bindSettings=function(){
    var b=$('klogout');if(b)b.onclick=logout;
    var y=$('ksync');if(y)y.onclick=function(){var st=$('kst');if(st)st.textContent='🔄 Salvando…';(dead?Promise.resolve(false):push({force:1})).then(function(){var s2=$('kst');if(s2)s2.textContent=statusTxt()})};
  };
}
function dirty(){return !!KHT.mem&&sigOf(KHT.mem)!==lastSig}
function statusTxt(){return dead?'⚠️ Sessão expirada — entre de novo':failN?'⚠️ Sem conexão — salvando de novo em instantes':dirty()?'⏳ Enviando alterações…':'☁️ Jogo salvo na nuvem'}
function queue(now){
  if(timer)return;
  var wait=now?100:Math.max(500,4000-(Date.now()-lastUp));
  timer=setTimeout(function(){timer=0;push()},failN?Math.min(120000,15000*Math.pow(2,failN-1)):wait);
}
function push(o){
  o=o||{};
  if(dead||pushing)return Promise.resolve(false);
  var raw=KHT.mem;if(!raw)return Promise.resolve(true);
  var sig=sigOf(raw);
  if(!o.force&&sig===lastSig&&(Date.now()-lastUp<300000||document.hidden))return Promise.resolve(true);
  if(o.ka&&raw.length>55000)o.ka=0;   /* limite do envio ao fechar a página */
  pushing=true;setBadge('🔄',0,'Salvando…');
  return api('PUT','/save',{rev:rev,save:raw},{keepalive:!!o.ka,timeout:30000}).then(function(r){
    pushing=false;
    if(r.status===200){
      rev=r.rev;lastSig=sig;lastUp=Date.now();failN=0;
      if(sigOf(KHT.mem||'')!==sig)queue();
      setBadge('☁️',0,'Salvo na nuvem');return true;
    }
    if(r.status===409){conflict(r);return false}
    if(r.status===401){dead=true;setBadge('⚠️',1,'Sessão expirada');expired();return false}
    failN++;setBadge('⚠️',1,'Não foi possível salvar na nuvem agora. Tentando de novo…');queue();return false;
  },function(){pushing=false;failN++;setBadge('⚠️',1,'Sem conexão — o jogo continua salvo neste aparelho');queue();return false});
}
var inConflict=false;
function conflict(r){
  if(inConflict)return;inConflict=true;dead=true;
  var cs=r.save?sum(r.save):null,ls0=sum(KHT.mem||'');
  ask('Jogo alterado em outro lugar','<div class="ka-ki">Sua conta foi salva em outro aparelho ou aba. Qual versão você quer manter?</div><div class="ka-ks">☁️ <b>Na nuvem</b><br>'+(cs?sumHtml(cs):'—')+'</div><div class="ka-ks">📱 <b>Aqui</b><br>'+(ls0?sumHtml(ls0):'—')+'</div>',[{t:'☁️ Usar a da nuvem'},{t:'📱 Manter a daqui',alt:1}]).then(function(i){
    inConflict=false;
    if(i===0){
      KHT.block=true;   /* ao recarregar, o jogo da nuvem é carregado de novo */
      location.reload();
    }else{
      rev=r.rev||0;dead=false;lastSig='';push({force:1});
    }
  });
}
function expired(){
  ask('Sessão expirada','<div class="ka-ki">Por segurança, entre de novo para continuar salvando. As alterações dos últimos instantes podem não ter ido para a nuvem.</div>',[{t:'Entrar de novo'},{t:'Continuar sem salvar',alt:1}]).then(function(i){if(i===0){KHT.block=true;clearAuth();location.reload()}});
}
function logout(){
  var d=document.createElement('div');d.id='kauth';d.className='ka-dlg';d.style.zIndex=99995;d.innerHTML='<div class="ka-kc"><div class="ka-sp"></div><div class="ka-ki">Salvando seu jogo…</div></div>';document.body.appendChild(d);
  var done=function(ok){
    d.remove();
    if(ok)return finish();
    ask('Não deu para salvar','<div class="ka-ki">Não foi possível enviar seu jogo para a nuvem agora. Se sair agora, as últimas alterações podem ser perdidas.</div>',[{t:'Ficar no jogo'},{t:'Sair mesmo assim',alt:1}]).then(function(i){if(i===1)finish()});
  };
  var tm=setTimeout(function(){done(false)},15000),fin=false;
  (dead?Promise.resolve(false):push({force:1})).then(function(ok){if(fin)return;fin=true;clearTimeout(tm);done(ok)});
}
function finish(){
  KHT.block=true;dead=true;
  api('POST','/auth/logout',null,{timeout:5000}).catch(function(){}).then(function(){
    ls(KEY,null);ls(OLDK,null);ls(RK,null);ls(DK,null);ls(OK,null);ls(AK,null);location.reload();
  });
}

/* ---------- começo ---------- */
var HASH=location.hash.replace(/^#/,''),hq=null;
if(/(^|&)(access_token|error|error_code)=/.test(HASH)){try{hq=new URLSearchParams(HASH)}catch(e){}}
var saved=parse(ls(AK));
if(hq){
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  if(hq.get('access_token')){   /* voltou pelo link do e-mail (confirmar cadastro ou criar nova senha) */
    tok=hq.get('access_token');rtok=hq.get('refresh_token')||'';exp=Date.now()+(+hq.get('expires_in')||3600)*1000;
    var isRec=hq.get('type')==='recovery';
    go('loading',{msg:'Entrando…'});
    sbf('/auth/v1/user',{bearer:tok,timeout:30000}).then(function(r){
      if(r.status===200&&r.j&&r.j.id){
        user={id:r.j.id,email:String(r.j.email||'').toLowerCase()};
        if(isRec)go('newpw');else{persist();go('play')}
      }else{clearAuth();go('login');setErr('O link expirou ou já foi usado. Entre com seu e-mail e senha.')}
    },function(){clearAuth();go('login');setErr(netErr())});
  }else{
    clearAuth();go('login');
    setErr(/expired|invalid/i.test((hq.get('error_description')||'')+(hq.get('error_code')||''))?'O link expirou ou já foi usado. Entre com seu e-mail e senha; se ainda não confirmou, peça outro e-mail.':'Não foi possível usar o link. Tente entrar com e-mail e senha.');
  }
}else if(saved&&saved.t&&saved.u&&saved.u.email){
  tok=saved.t;rtok=saved.r||'';exp=saved.x||0;user=saved.u;
  var vq=ss('kht-visit');
  if(vq&&UUID.test(vq)){startVisit(vq);return}
  ss('kht-visit',null);go('play');
  if(ss('kht-auto')){ss('kht-auto',null);setTimeout(function(){var b=$('kplay');if(b&&view==='play')b.click()},60)}
  api('GET','/me',null,{timeout:20000}).then(function(r){
    if(r.status===401){clearAuth();go('login');setErr('Sua sessão expirou. Entre de novo.')}
    else if(r.status===200&&r.user&&view==='play'){user=r.user;persist()}
  },function(){});
}else go('login');
})();

