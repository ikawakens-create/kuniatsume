import json, re, csv
exec(open('assets_catalog.py').read())
import subprocess
# country names from countries.js
src=open('countries.js').read()
names={}
for m in re.finditer(r"\[(-?\d+),'(\w\w)','([^']+)'",src): names[m.group(2)]=m.group(3)
RAR={'N':'ノーマル','R':'レア','SR':'スーパーレア','UR':'げきレア','RB':'にじいろ','LG':'超超超レア','DM':'ダイヤモンド'}
PLACE={'floor':'床','wall':'かべ','hang':'天井','garden':'庭'}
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
for i,(n,pl,sz,r,when,sub) in enumerate(SEASONAL,1): add('季節・特別',f'event_{i:02d}','（共通）',n,pl,sz,r,sub,note=when)
for i,(n,r,sub) in enumerate(WALLS,1):
    rows.append(dict(id=f'wall_{i:02d}',file=f'wall_{i:02d}.png',kind='壁紙',country='',name=n,place='かべ全体',size='',rarity=RAR[r],note='',prompt=f"{sub}. {WALLSTYLE}."))
for i,(n,r,sub) in enumerate(FLOORS,1):
    rows.append(dict(id=f'floor_{i:02d}',file=f'floor_{i:02d}.png',kind='床',country='',name=n,place='床全体',size='',rarity=RAR[r],note='',prompt=f"{sub}. {FLOORSTYLE}."))
for i,(n,r,sub) in enumerate(EXTERIORS,1):
    rows.append(dict(id=f'house_{i:02d}',file=f'house_{i:02d}.png',kind='外装',country='',name=n,place='家',size='',rarity=RAR[r],note='',prompt=f"{sub}. {EXTSTYLE}."))
# checks
allc=set(names); covered=set(MAJOR)|{k for k,v in OTHER.items() if v}
missing=[n for a,n in names.items() if a not in covered and a not in ('kp','ps','eh','gl','gf','pr','nc','fk')]
print('rows',len(rows),'missing countries',missing)
print('major',len(MAJOR))
from collections import Counter
print(Counter(r['rarity'] for r in rows))
print(Counter(r['kind'] for r in rows))
json.dump(rows,open('catalog.json','w'),ensure_ascii=False,indent=0)
