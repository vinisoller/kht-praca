/* v273: mais, patinha, megafone, lupa e balao em voxel */
(function(){try{var M={"\ud83d\udc1b":__D[0],"\ud83e\udeb2":__D[1],"\ud83e\udeb0":__D[2],"\ud83e\udd97":__D[3],"\u2795": "@@IMG:img-69.webp@@", "\ud83d\udc3e": "@@IMG:img-70.webp@@", "\ud83d\udce3": __D[9], "\ud83d\udce2": __D[9], "\ud83d\udd0d": __D[10], "\ud83d\udd0e": __D[10], "\ud83d\udcac": "@@IMG:img-71.webp@@"};
var XR=/(🐛|🪲|🪰|🦗|➕|🐾|📣|📢|🔍|🔎|💬)\ufe0f?/;
function dg(k,u){try{Object.defineProperty(ICO,k,{enumerable:true,configurable:true,get:function(){return u}})}catch(e){}}
var n=0,iv=setInterval(function(){n++;if(typeof ICO==='object'){Object.keys(M).forEach(function(k){if(k in ICO)dg(k,M[k])});if(n>40||(document.getElementById('kplay')&&document.getElementById('kplay').hidden))clearInterval(iv)}else if(n>40)clearInterval(iv)},500);
function fx(n){if(n.nodeType===3){var t=n.nodeValue;if(!t)return;var m=t.match(XR);if(!m)return;var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE)$/.test(p.nodeName))return;var i=m.index,f=document.createDocumentFragment();if(i>0)f.appendChild(document.createTextNode(t.slice(0,i)));var g=document.createElement('img');g.className='kc ki';g.alt='';g.src=M[m[1]];f.appendChild(g);var r=t.slice(i+m[0].length);if(r)f.appendChild(document.createTextNode(r));p.replaceChild(f,n);return}
  if(n.nodeType!==1||/^(SCRIPT|STYLE)$/.test(n.nodeName))return;var w=document.createTreeWalker(n,4,null),L=[],x;while((x=w.nextNode()))L.push(x);L.forEach(fx)}
try{new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')fx(m.target);else[].forEach.call(m.addedNodes,fx)})}).observe(document.body,{childList:true,subtree:true,characterData:true});fx(document.body)}catch(e){}
}catch(e){console.error('icones v273',e&&e.stack||e)}})();
