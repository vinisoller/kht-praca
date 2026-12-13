import json
skt=open('/tmp/art/dados.js').read().split('var SKT=',1)[1].rsplit(';',1)[0]
cats=json.load(open('/tmp/kht/cats.json'))['c']
cropn=json.dumps({c[0]:[c[1],c[2],c[5] or c[4]] for c in cats},ensure_ascii=False,separators=(',',':'))
t=open('/tmp/art/page.html').read().replace('/*SKT*/[]',skt).replace('/*CROPN*/{}',cropn)
open('/tmp/art/index.html','w').write(t)
print(len(t))
