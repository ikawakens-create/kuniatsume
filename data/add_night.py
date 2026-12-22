"""窓のある景品の「夜の空」を作る（items/景品のid_yoru.webp）

つかいかた: python3 data/add_night.py furn_17 → npm run build
昼の絵から水色のガラスのところだけを見つけ、月と星の夜空にする。ほかは透明。
ゲームでは「よる」と「おやすみ」の間だけ、昼の絵の上に重ねて出す。昼の絵を作り直したら、これも作り直す。
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ITEMS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'items')
K = 4  # 月と星は 大きく描いて ちぢめる（ふちを なめらかに）

def glass(im):
    """ガラスのところ（255=ガラス）。水色と、ガラスの中の白い雲・ひかり"""
    a = np.asarray(im).astype(int)
    r, b, al = a[..., 0], a[..., 2], a[..., 3]
    m = (al > 200) & (b >= r - 4) & (b > 150)
    out, seen = np.zeros(m.shape, np.uint8), np.zeros(m.shape, bool)
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]:
            continue
        seen[y, x] = True
        todo, part = [(y, x)], []
        while todo:
            p = todo.pop(); part.append(p)
            for q in ((p[0] + 1, p[1]), (p[0] - 1, p[1]), (p[0], p[1] + 1), (p[0], p[1] - 1)):
                if 0 <= q[0] < m.shape[0] and 0 <= q[1] < m.shape[1] and m[q] and not seen[q]:
                    seen[q] = True; todo.append(q)
        if len(part) > 400:  # 小さな点は ガラスでは ない
            for p in part:
                out[p] = 255
    return Image.fromarray(out)

def sky(size, box):
    """上が こく、下が 少し明るい 夜空。月は 左上、星は ちらばる"""
    x0, y0, x1, y1 = box
    t = np.clip((np.arange(size[1]) - y0) / (y1 - y0), 0, 1)[:, None, None]
    c = np.array([44, 58, 134]) * (1 - t) + np.array([82, 98, 178]) * t
    im = Image.fromarray(np.broadcast_to(c, (size[1], size[0], 3)).astype(np.uint8)).resize((size[0] * K, size[1] * K))
    d = ImageDraw.Draw(im)
    at = lambda u, v: ((x0 + (x1 - x0) * u) * K, (y0 + (y1 - y0) * v) * K)
    mx, my = at(.23, .25); R = 21 * K
    moon = Image.new('L', im.size, 0); md = ImageDraw.Draw(moon)
    md.ellipse((mx - R, my - R, mx + R, my + R), fill=255)
    md.ellipse((mx - R * .35, my - R * 1.25, mx + R * 1.5, my + R * .6), fill=0)
    im.paste((255, 236, 160), mask=moon)
    for u, v, s in ((.62, .33, 8), (.8, .5, 6), (.13, .58, 7), (.38, .72, 9), (.66, .72, 7), (.78, .87, 6), (.3, .5, 5)):
        x, y = at(u, v); s *= K; e = s * .24
        d.polygon([(x, y - s), (x + e, y - e), (x + s, y), (x + e, y + e), (x, y + s), (x - e, y + e), (x - s, y), (x - e, y - e)], fill=(255, 246, 205))
    return im.resize(size, Image.LANCZOS)

for pid in sys.argv[1:]:
    m = glass(Image.open(os.path.join(ITEMS, pid + '.webp')).convert('RGBA'))
    if not m.getbbox():
        sys.exit('ガラスが 見つかりません: ' + pid)
    out = sky(m.size, m.getbbox()).convert('RGBA')
    out.putalpha(m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.7)))
    out.save(os.path.join(ITEMS, pid + '_yoru.webp'), quality=88, method=6)
    print('ok', pid + '_yoru', m.getbbox())
