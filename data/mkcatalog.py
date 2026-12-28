"""景品リストを作り直す: assets_catalog.py → catalog.json と kunihako_assets.csv

つかいかた: python3 data/mkcatalog.py（ひらがなの名前は prize_names.tsv に自分で足す）
"""
import json, os, re, csv
os.chdir(os.path.dirname(os.path.abspath(__file__)))
exec(open('assets_catalog.py', encoding='utf-8').read())
# country names from countries.js
src=open('../src/countries.js', encoding='utf-8').read()
names={}
for m in re.finditer(r"\[(-?\d+),'(\w\w)','([^']+)'",src): names[m.group(2)]=m.group(3)
RAR={'N':'ノーマル','R':'レア','SR':'スーパーレア','UR':'げきレア','RB':'にじいろ','LG':'超超超レア','DM':'ダイヤモンド'}
PLACE={'floor':'床','wall':'かべ','hang':'天井','garden':'庭','soto':'庭の外'}
STYLE=("cute miniature 3D figurine, isometric 3/4 view from above at about 30 degrees, facing front-left, "
       "soft studio light from the upper left, vivid but soft pastel colors, smooth vinyl toy and clay texture, rounded friendly shapes, "
       "the whole object visible and centered, fully transparent background (PNG with alpha), no ground shadow, no text, no border, square 1024x1024")
WALLSTYLE="front view of a seamless repeating wall pattern tile, flat, evenly lit, cute illustration style, no objects, no text, square 1024x1024, no transparency"
FLOORSTYLE="top-down view of a seamless repeating floor texture tile, flat, evenly lit, cute illustration style, no text, square 1024x1024, no transparency"
EXTSTYLE=("cute miniature 3D diorama of a whole house exterior, isometric 3/4 view from above, facing front-left, soft light from the upper left, "
          "vivid pastel colors, rounded toy-like shapes, small grass base under the house, fully transparent background (PNG with alpha), no text, square 1024x1024")
WALLITEM=("cute 3D object hanging on a wall, seen slightly from the front-left, soft light from the upper left, vivid pastel colors, smooth toy texture, "
          "whole object visible, fully transparent background (PNG with alpha), no wall drawn, no text, square 1024x1024")
rows=[]
def add(kind,id_,country,name,place,size,rar,subject,note=''):
    style = WALLITEM if place=='wall' else STYLE
    rows.append(dict(id=id_,file=id_+'.png',kind=kind,country=country,name=name,place=PLACE.get(place,place),size=size,rarity=RAR[rar],note=note,
        prompt=f"{subject}. {style}." ))
for a2,items in MAJOR.items():
    for i,(n,pl,sz,r,sub) in enumerate(items,1): add('置物',f'item_{a2}_{i}',names[a2],n,pl,sz,r,sub)
for a2,it in OTHER.items():
    if it is None: continue
    n,pl,sz,r,sub=it; add('置物',f'item_{a2}_1',names[a2],n,pl,sz,r,sub)
for i,(n,pl,sz,r,sub) in enumerate(FURNITURE,1): add('家具',f'furn_{i:02d}','（共通）',n,pl,sz,r,sub)
for a2,(n,pl,sz,r,can,sub) in COUNTRY_FURN.items(): add('家具',f'furn_{a2}_1',names[a2],n,pl,sz,r,sub)
for i,(n,pl,sz,r,when,sub) in enumerate(SEASONAL,1): add('季節・特別',f'event_{i:02d}','（共通）',n,pl,sz,r,sub,note=when)
for i,(n,r,sub) in enumerate(WALLS,1):
    rows.append(dict(id=f'wall_{i:02d}',file=f'wall_{i:02d}.png',kind='壁紙',country='',name=n,place='かべ全体',size='',rarity=RAR[r],note='',prompt=f"{sub}. {WALLSTYLE}."))
for i,(n,r,sub) in enumerate(FLOORS,1):
    rows.append(dict(id=f'floor_{i:02d}',file=f'floor_{i:02d}.png',kind='床',country='',name=n,place='床全体',size='',rarity=RAR[r],note='',prompt=f"{sub}. {FLOORSTYLE}."))
for i,(n,r,sub) in enumerate(EXTERIORS,1):
    rows.append(dict(id=f'house_{i:02d}',file=f'house_{i:02d}.png',kind='外装',country='',name=n,place='家',size='',rarity=RAR[r],note='',prompt=f"{sub}. {EXTSTYLE}."))
for id_,(kind,a2,n,pl,sz,r,sub) in COUNTRY_MORE.items(): add(kind,id_,names[a2],n,pl,sz,r,sub)
# 国（a2。共通は空）・家具として あつかう置物・のせられる印
can={f'furn_{a}_1' for a,v in COUNTRY_FURN.items() if v[4]}|set(CAN_PUT)
SHAPE_OF={i:k for k,v in SHAPES.items() for i in v.split()}
for r in rows:
    m=re.match(r'(?:item|furn)_([a-z]{2})_\d+$',r['id'])
    r['a2']=m.group(1) if m else COUNTRY_OF.get(r['id'],'')
    if r['a2'] and not r['country']: r['country']=names[r['a2']]
    if r['id'] in FURN_ITEMS: r['kind']='家具'
    r['can']=r['id'] in can
    # 箱庭の印
    r['small']=r['id'] in SMALL_FURN or r['kind']=='置物' and r['place']=='床' and r['size']=='1x1' and r['id'] not in FLOOR_ONLY
    r['rug']=r['id'] in RUGS
    r['noflip']=r['id'] in NO_FLIP
    r['hitotsu']=r['id'] in ONE_SPOT
    r['lamp']=r['id'] in LAMPS
    r['artsize']=ART_SIZE.get(r['id'],1)
    if r['id'] in KAWARI: r['kawari']=KAWARI[r['id']]; r['note']='入れかえずみ → '+KAWARI[r['id']]
    r['shape']=SHAPE_OF.get(r['id'],'box') if r['kind']=='家具' and (not r['small'] or r['id'] in SHAPE_OF) else SHAPE_OF.get(r['id'],'')
# checks
assert len({r['id'] for r in rows})==len(rows)
by={r['id']:r for r in rows}
assert all(by[a][k]==by[b][k] for a,b in KAWARI.items() for k in ('a2','place','size'))  # 置いて ある 物が そのまま かわる
assert all(SHAPE_OF.get(i) in ('table','chest','shelf','counter','turtle','icedesk','dougu','kirikabu','yatai') for i in can)  # 物をのせられる家具は、上が平らな形
assert (set(COUNTRY_OF)|can|set(FURN_ITEMS)|set(FLOOR_ONLY)|set(SMALL_FURN)|set(RUGS)|set(NO_FLIP)|set(SHAPE_OF)|set(ART_SIZE)|set(LAMPS))<={r['id'] for r in rows}
allc=set(names); covered=set(MAJOR)|{k for k,v in OTHER.items() if v}
missing=[n for a,n in names.items() if a not in covered and a not in ('kp','ps','eh','gl','gf','pr','nc','fk')]
print('rows',len(rows),'missing countries',missing)
print('major',len(MAJOR))
from collections import Counter
print(Counter(r['rarity'] for r in rows))
print(Counter(r['kind'] for r in rows))
json.dump(rows,open('catalog.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
with open('kunihako_assets.csv','w',encoding='utf-8',newline='') as f:
    w=csv.writer(f)
    w.writerow(['生成済み','ファイル名','名前','国','種類','レア度','置き場所','大きさ','期間・条件','のせられる','小さい置物','Nano Banana へのプロンプト'])
    for r in rows:
        done='TRUE' if os.path.exists(f"../items/{r['id']}.webp") else 'FALSE'
        w.writerow([done]+[r[k] for k in ('file','name','country','kind','rarity','place','size','note')]+['○' if r['can'] else '','○' if r['small'] else '',r['prompt']])
