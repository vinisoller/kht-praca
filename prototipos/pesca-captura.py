import asyncio,sys,json,os
from playwright.async_api import async_playwright
INIT=open('/tmp/kht/run4.py').read().split('INIT="""')[1].split('"""')[0]
PROTO=open('/home/claude/proto/pesca.js').read()
MODE=sys.argv[1] if len(sys.argv)>1 else 'test'
SETUP="""(g)=>{S.g=g||'m';document.getElementById('modal').hidden=true;pzEnter('lagoa');}"""
SPOT="""()=>{
 /* margem (tile 4) com água 2-4 casas à frente; prefere direção de lado para a câmera */
 var best=null,D=[[0,-1],[1,0],[-1,0],[0,1],[1,-1],[-1,-1],[1,1],[-1,1]];
 var cd=[Math.cos(camAng),Math.sin(camAng)];
 for(var y=2;y<LH-2;y++)for(var x=2;x<LW-2;x++){var tt=lgTile(x,y);if((tt!==4&&tt!==5)||PZ.solid[y*PW+x])continue;
  D.forEach(function(d){var ok=true;for(var k=1;k<=4;k++){var t=lgTile(Math.round(x+d[0]*k),Math.round(y+d[1]*k));if(k>=2&&t!==3)ok=false;if(tt===5&&k===1&&t!==3)ok=false}
   if(!ok)return;var dn=Math.hypot(d[0],d[1]);var side=Math.abs((d[0]*cd[0]+d[1]*cd[1])/dn);var sc=side+(tt===5?-.5:0)-Math.min(y,20)*.01;
   if(!best||sc<best.sc)best={x:x+.5,y:y+.5,dx:d[0]/dn,dy:d[1]/dn,sc:sc}})}
 return best}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':760,'height':560},device_scale_factor=2)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        await pg.route('**/three.min.js',lambda r:r.fulfill(path='/tmp/npm3/node_modules/three/build/three.min.js',content_type='application/javascript'))
        await pg.route(lambda u:'three.min' not in u and not u.startswith('file:') and not u.startswith('data:') and not u.startswith('blob:'),lambda r:r.abort())
        await pg.add_init_script(INIT)
        await pg.goto('file:///home/claude/kht-praca/site/index.html');await pg.wait_for_timeout(6000)
        await pg.evaluate(SETUP,json.loads(os.environ.get('CFG','{}')).get('g','m'));await pg.wait_for_timeout(2500)
        await pg.add_script_tag(content=PROTO)
        sp=await pg.evaluate(SPOT);cfg0=json.loads(os.environ.get('CFG','{}'))
        if cfg0.get('face'):sp['dx'],sp['dy']=cfg0['face']
        if cfg0.get('pos'):sp['x'],sp['y']=cfg0['pos']
        print('spot',sp,await pg.evaluate('(s)=>[lgTile(Math.floor(s.x+s.dx*1.2),Math.floor(s.y+s.dy*1.2)),lgTile(Math.floor(s.x+s.dx*3),Math.floor(s.y+s.dy*3))]',sp))
        cfg=json.loads(os.environ.get('CFG','{}'))
        await pg.evaluate("""(a)=>{var s=a[0],c=a[1];S.px=s.x;S.py=s.y;VX.lx=null;var yw=Math.atan2(s.dx,s.dy);VX.yaw=VX.yt=yw;VX.face=yw;
          PV.on=true;PV.rod=c.rod||'bambu';PV.fish=c.fish||'tilapia';PV.phase='hold';PV.t=0;Zt=Z=c.z||.42;RECENTER=true;
          document.querySelectorAll('#pzc,#pzl,#lgpl,.pzn,#pzme').forEach(function(e){e.style.display='none'});
          document.body.classList.add('pvhide');var st=document.createElement('style');st.textContent='body.pvhide #ui,body.pvhide .pzn,body.pvhide #pzchat,body.pvhide #lgpl,body.pvhide #pzexit,body.pvhide button,body.pvhide .pzlab,body.pvhide #pzlayer{display:none!important}';document.head.appendChild(st)}""",[sp,cfg])
        await pg.wait_for_timeout(2500)
        async def shot(path,phase,t):
            await pg.evaluate("(a)=>{PV.phase=a[0];PV.t=a[1];camF.x=S.px+.25;camF.z=S.py-.25;Zt=Z=a[2]}",[phase,t,cfg.get('z',.3)])
            await pg.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))")
            await pg.screenshot(path=path)
        if MODE=='show':
            await pg.evaluate("()=>{PV.on=false;VX.R.root.visible=false;rodShow(S.px,S.py);camF.x=S.px+.6;camF.z=S.py+.6;Zt=Z=.42;panHold=true;RECENTER=false;try{FSH.g.children.forEach(function(o){if(o.isLine||(o.isGroup&&o.children.length===2))o.visible=false})}catch(e){};var _vf=vxFrame;window.vxFrame=vxFrame=function(){if(VX.R)VX.R.root.visible=false}}")
            await pg.wait_for_timeout(1500);await pg.evaluate('()=>{Zt=Z=.16;camF.x=S.px+.6;camF.z=S.py+.6}');await pg.wait_for_timeout(300);await pg.screenshot(path='/home/claude/proto/fr/show.png')
        elif MODE=='loop':
            rod=cfg.get('rod','bambu');os.makedirs('/home/claude/proto/fr/L_'+rod,exist_ok=True);n=0
            for i in range(30):
                await shot('/home/claude/proto/fr/L_%s/f%03d.png'%(rod,n),'reel',.4+i/12);n+=1
            await shot('/home/claude/proto/fr/L_%s/hold.png'%rod,'hold',0)
        elif MODE=='catch':
            rod=cfg.get('rod','bambu');n=60
            for i in range(36):
                await shot('/home/claude/proto/fr/%s/f%03d.png'%(rod,n),'reel',i/12);n+=1
            for i in range(19):
                await shot('/home/claude/proto/fr/%s/f%03d.png'%(rod,n),'catch',i/12);n+=1
        elif MODE=='fish':
            for sp in cfg.get('fishes',['tilapia']):
                os.makedirs('/home/claude/proto/fr/P_'+sp,exist_ok=True);await pg.evaluate("(s)=>{PV.fish=s}",sp)
                for i in range(19):
                    await shot('/home/claude/proto/fr/P_%s/f%03d.png'%(sp,i),'catch',i/12)
        elif MODE=='castonly':
            os.makedirs('/home/claude/proto/fr/C',exist_ok=True)
            for i in range(14):
                await shot('/home/claude/proto/fr/C/f%03d.png'%i,'cast',i/13)
        elif MODE=='test':
            for ph,t in [('hold',0),('cast',.3),('cast',.6),('bite',.7),('reel',1),('catch',1)]:
                await shot('/home/claude/proto/fr/t_%s_%s.png'%(ph,t),ph,t)
        else:
            rod=cfg.get('rod','bambu');fps=12;seq=[('hold',1.2),('cast',1.0),('hold',.8),('nibble',1.0),('bite',1.0),('reel',3.0),('catch',1.6)]
            n=0;os.makedirs('/home/claude/proto/fr/'+rod,exist_ok=True)
            for ph,dur in seq:
                k=int(round(dur*fps))
                for i in range(k):
                    t=i/fps if ph!='cast' and ph!='bite' else i/(k)
                    if ph=='bite':t=i/k
                    await shot('/home/claude/proto/fr/%s/f%03d.png'%(rod,n),ph,t);n+=1
            print('frames',n)
        print('errs',errs[:5])
        await b.close()
asyncio.run(main())
