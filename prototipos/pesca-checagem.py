import asyncio,json,os
from playwright.async_api import async_playwright
INIT=open('/tmp/kht/run4.py').read().split('INIT="""')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':400,'height':300})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/npm3/node_modules/three/build/three.min.js',content_type='application/javascript'))
        await pg.route(lambda u:'three.min' not in u and not u.startswith('file:') and not u.startswith('data:') and not u.startswith('blob:'),lambda r:r.abort())
        await pg.add_init_script(INIT)
        await pg.goto('file:///home/claude/kht-praca/site/index.html');await pg.wait_for_timeout(6000)
        for g in ['m','f']:
            await pg.evaluate("(g)=>{S.g=g;VX.key='';document.getElementById('modal').hidden=true;if(!PZ.on)pzEnter('lagoa')}",g);await pg.wait_for_timeout(2000)
            if g=='m':await pg.add_script_tag(content=open('/home/claude/proto/pesca.js').read())
            await pg.evaluate("()=>{S.px=23.4;S.py=20.5;VX.yaw=VX.yt=VX.face=Math.PI/2;PV.on=true}")
            await pg.wait_for_timeout(500)
            res=await pg.evaluate("""()=>{var o=[];[['hold',0],['nibble',.3],['bite',.5],['bite',.7],['bite',.9],['reel',.5],['reel',1.5],['reel',2.5],['catch',.2],['catch',.6],['catch',1.2]].concat([0,.1,.2,.3,.4,.45,.5,.55,.6,.65,.7,.75,.8,.9].map(function(t){return ['cast',t]})).forEach(function(a){PV.phase=a[0];PV.t=a[1];fshAnim(VX.R);o.push(a[0]+'@'+a[1]+':'+rodClear(VX.R)+' alcance R'+IKERR.R.toFixed(1)+' L'+IKERR.L.toFixed(1))});return o.join(' | ')}""")
            print(g,res)
        print(errs[:3]);await b.close()
asyncio.run(main())
