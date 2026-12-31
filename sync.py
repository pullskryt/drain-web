"""Build the read-only public snapshot. Never copy raw API responses to the site."""
import base64, io, json, os, re, time, urllib.request
from pathlib import Path
from datetime import datetime, timezone
from PIL import Image, ImageOps

root = Path(__file__).resolve().parent
web = root / 'site'
art = web / 'art'
art.mkdir(exist_ok=True)
local = Path(os.environ.get('LOCALAPPDATA',''))/'Drain/store'
def api(action, **fields):
    req=urllib.request.Request('https://drain-community.zhtelsh.workers.dev/api',json.dumps(dict(action=action,**fields)).encode(),{'Content-Type':'application/json','User-Agent':'DrainWeb/1'})
    with urllib.request.urlopen(req,timeout=22) as r:
        return json.load(r)
def photo(g,k,width):
    h=g.get('art',{}).get(k)
    if not h:
        if g['id'] not in ['1145360','367520']: return ''
        name=g['id']+k.replace('.','-')
    elif re.fullmatch('[a-f0-9]{64}',h): name=h
    else: return ''
    path=art/(name+'.webp')
    if not path.exists():
        if h:
            f=local/(h+'.img')
            if f.exists(): data=f.read_bytes()
            else:
                time.sleep(.32)
                data=base64.b64decode(api('asset',uid=h)['content'])
        else:data=(root.parent/'outputs/Drain11UI/media'/(g['id']+k)).read_bytes()
        with Image.open(io.BytesIO(data)) as im:
            im=ImageOps.exif_transpose(im)
            im.thumbnail((width,width*2),Image.Resampling.LANCZOS)
            im.save(path,'WEBP',quality=84)
    return 'art/'+path.name
def series(title):
    t=title.replace('’',"'").strip()
    if re.match("five nights at freddy|fnaf|freddy fazbear|ultimate custom night",t,re.I):return 'FNaF'
    if re.match(r's\.?t\.?a\.?l\.?k\.?e\.?r',t,re.I):return 'S.T.A.L.K.E.R.'
    for k in ['Half-Life','Left 4 Dead','Metro','Little Nightmares','Hollow Knight','Slime Rancher','Black Souls','Subnautica','Hades','Hotline Miami']:
        if t.lower().startswith(k.lower()):return k
    return re.sub(r'\s+(?:[1-9]\d?|II|III|IV|V|VI|VII|VIII|IX|X)$','',t.split(':')[0].strip(),flags=re.I)
games=api('catalog')['games']
overview={x['id']:x for x in api('overview')['games']}
items=[]
for g in games:
    card={k:g.get(k,'') for k in ('id','name','year','genre','size','publisher','description','revision')}
    if not re.fullmatch('[a-zA-Z0-9-]{1,48}',card['id']):continue
    card.update({k:int(overview.get(g['id'],{}).get(k,0)) for k in ('adds','reviews')})
    card.update(series=series(g['name']),mods=bool(g.get('modsEnabled')),adult=any(t['name']=='18+' for t in g.get('tags',[])) or g['name'].lower().startswith('pukey goddess'),images={})
    if card['adult']:card['description']=''
    else:
        for key,file,w in [('cover','library_600x900.jpg',420),('hero','library_hero.jpg',1600),('logo','logo.png',720)]+[(str(i),str(i)+'.jpg',1024) for i in range(4)]:
            try:card['images'][key]=photo(g,file,w)
            except Exception:print('Image unavailable',g['id'],key)
    if re.search(r'magnet:\?|https?://|[A-Za-z]:\\',card['description'],re.I):card['description']=''
    items.append(card)
if not items:raise ValueError('Catalog empty')
(web/'games.json').write_text(json.dumps(dict(updated=datetime.now(timezone.utc).isoformat(),games=items),ensure_ascii=False),'utf8')
print(len(items),len(list(art.glob('*.webp'))))
