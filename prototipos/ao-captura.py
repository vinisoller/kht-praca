import asyncio,json,sys
from playwright.async_api import async_playwright
BASE="window.__KHTSB='@';(function(){var R=Date.now.bind(Date);var t=R()/1000,p=(t%600)/600;var off=((0.30-p+1)%1)*600000;Date.now=function(){return R()+off}})();"
VIEWS=json.loads(sys.argv[1])
async def run(p,tag,pre):
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':760,'height':560},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/npm3/node_modules/three/build/three.min.js',content_type='application/javascript'))
    await pg.route(lambda u:'three.min' not in u and not u.startswith('file:') and not u.startswith('data:') and not u.startswith('blob:'),lambda r:r.abort())
    await pg.add_init_script(pre+BASE)
    await pg.goto('file:///home/claude/kht-praca/site/index.html');await pg.wait_for_timeout(7000)
    for vi,v in enumerate(VIEWS):
        if v.get('farm'):
            await pg.evaluate("(L)=>{document.querySelectorAll('#modal').forEach(e=>e.hidden=true);S.deco=S.deco.filter(function(d){return d.id!=='arvore'&&d.id!=='pinheiro'});L.forEach(function(d){S.deco.push(d)});rebuildDeco();var e=renderer.domElement;while(e.parentNode&&e.parentNode!==document.body)e=e.parentNode;[].forEach.call(document.body.children,function(c){if(c!==e&&c.tagName!=='SCRIPT')c.style.visibility='hidden'});[].forEach.call(e.children,function(c){if(c!==renderer.domElement&&!c.contains(renderer.domElement))c.style.visibility='hidden'})}",v['farm']);await pg.wait_for_timeout(2000)
        if v.get('area'):
            await pg.evaluate("(a)=>{S.g='m';document.querySelectorAll('#modal').forEach(e=>e.hidden=true);if(!PZ.on||PZ.area!==a)pzEnter(a)}",v['area']);await pg.wait_for_timeout(2500)
            await pg.evaluate("()=>{document.querySelectorAll('#pzc,#lgpl').forEach(e=>e.style.display='none')}")
        await pg.evaluate("(v)=>{Zt=Z=v.z;camF.x=v.x;camF.z=v.y;panHold=true;RECENTER=false;if(v.px){S.px=v.px;S.py=v.py}}",v);await pg.wait_for_timeout(3500)
        await pg.screenshot(path='/home/claude/proto/ao/%s_%d.png'%(tag,vi))
    print(tag,errs[:3]);await b.close()
async def main():
    async with async_playwright() as p:
        await asyncio.gather(run(p,'antes','window.VXAO=false;'),run(p,'depois',''))
asyncio.run(main())
