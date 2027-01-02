"""「せかいの ファッションショー」の 絵を、もとの 絵から つくる

つかいかた: node data/show_kabe.cjs 共有フォルダの ishou/show/moto/wall.jpg（playwright が いる） → python3 data/show_art.py 共有フォルダの ishou/show/moto
  → python3 data/mkcatalog.py → npm run build
色は もとの 絵の まま（本人が 見本で 了承した 色）。ライトは、上の くさりを 切る（ゲームの ひもで つるす ため）
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', 'prototypes', 'nano'))
import finish_items as F
M = sys.argv[1]; OUT = os.path.join(D, '..', 'items')
save = lambda im, n, q=88: (im.save(os.path.join(OUT, n + '.webp'), quality=q, method=6), print('ok', n))

def hontai(n, ue=0):
    """うすい 点を 消して、物だけを 切り出す。ue = 上から 切る 長さ（くさり）"""
    a = np.array(Image.open(os.path.join(M, n + '.png')).convert('RGBA')); a[:ue] = 0
    lab, c = nd.label(a[..., 3] > 0, np.ones((3, 3))); sz = np.bincount(lab.ravel()); mx = np.array(nd.maximum(a[..., 3], lab, range(c + 1)))
    ok = (sz > 400) & (mx >= 60); ok[0] = False; a[~ok[lab]] = 0; im = Image.fromarray(a); return im.crop(im.getbbox())

for n, o, size, ue in (('f', 'furn_129', 'L', 0), ('e', 'furn_130', 'L', 0), ('d', 'furn_131', 'L', 0), ('c', 'furn_132', 'M', KUSARI := 226)):
    c = hontai(n, ue); save(F.place(c, (c.width / 2, c.height), size), o)
for n, o in (('hiru', 'wall_52'), ('yoru', 'wall_52_yoru')): save(Image.open(f'/tmp/w/{n}.png').convert('RGB'), o)
save(Image.open(os.path.join(M, 'floor.jpg')).convert('RGB').resize((768, 768), Image.LANCZOS), 'floor_30')
