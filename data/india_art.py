"""「タージ・マハルの えいがさつえい」（インドの へや）の 絵を、もとの 絵から つくる

つかいかた: python3 data/india_art.py もとの絵のフォルダ（共有フォルダの gacha/india2/moto） → python3 data/mkcatalog.py → npm run build
色は もとの 絵の まま（本人が 見本で 了承した 色。ほかの へやの ような 平均あわせは しない）。scipy が いる
できる 絵: 景品 9こ ＋ 夜の けしき、タージの 夜の まど（_hikari）、くじゃくの 羽（_hanbun・_tojita）、
  屋台の 反対向き（_hantai。CURRY が 鏡文字に ならない）、ゆかの 水（floor_18_mizu・_mizuf）と 花（floor_18_hana0・1）
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', 'prototypes', 'nano'))
import finish_items as F
M = sys.argv[1]; OUT = os.path.join(D, '..', 'items')
save = lambda im, n, q=88: (im.save(os.path.join(OUT, n + '.webp'), quality=q, method=6), print('ok', n))
load = lambda n: Image.open(os.path.join(M, n))

def hontai(n):
    """本体だけを のこす（まわりの うすい 点や 星を 消す）。大きさは 1024x1024 の まま"""
    a = np.array(load(n + '.png').convert('RGBA')); al = a[..., 3].astype(int)
    lab, _ = nd.label(al > 24, np.ones((3, 3))); sz = np.bincount(lab.ravel()); sz[0] = 0
    a[..., 3] = np.where(nd.binary_dilation(lab == sz.argmax(), iterations=2) & (al > 8), al, 0)
    return Image.fromarray(a)
def oku(c, size): return F.place(c, (c.width / 2, c.height), size)  # 512x512 の まん中・足もとに そろえる
kiru = lambda im: im.crop(im.getbbox())

# ---- けしき（昼と 夜は 同じ 切りかた）と ゆか ----
for n, o in (('india_kabe', 'wall_51'), ('india_kabe_yoru', 'wall_51_yoru')):
    save(load(n + '.jpg').convert('RGB').resize((1440, 617), Image.LANCZOS).crop((0, 122, 1440, 617)), o)
yuka = load('india_yuka.jpg').convert('RGB'); save(yuka.resize((768, 768), Image.LANCZOS), 'floor_18')

# ---- 景品 ----
taj = kiru(hontai('india_taj_2')); save(oku(taj, 'L'), 'item_in_1')
for n, o, s in (('zou', 'item_in_2', 'M'), ('osara', 'item_in_3', 'S'), ('tora', 'item_in_4', 'M'), ('camera', 'item_in_6', 'M')): save(oku(kiru(hontai('india_' + n)), s), o)
kuja = [hontai('india_kujaku' + k) for k in ('', '_hanbun', '_tojita')]; hako = kuja[0].getbbox()  # 3まいとも 同じ 所で 切る（体が ずれない）
for im, o in zip(kuja, ('', '_hanbun', '_tojita')): save(oku(im.crop(hako), 'M'), 'item_in_5' + o)

# ---- タージの 夜の まど（あたたかい 色。もとの 絵の 中の 場所 → 512x512 に 縮める）----
S = 4; k = min(470 / taj.width, 440 / taj.height); X, Y = 256 - round(taj.width * k) / 2, 476 - round(taj.height * k)
def bez(p, c, q): return [tuple((1 - t) ** 2 * p[i] + 2 * t * (1 - t) * c[i] + t * t * q[i] for i in (0, 1)) for t in np.linspace(0, 1, 12)]
def arch(x, y, w, h, s=0): return [(x, y)] + bez((x, y - h * .6), (x, y - h * .85 + s * w / 2), (x + w / 2, y - h + s * w / 2)) + bez((x + w / 2, y - h + s * w / 2), (x + w, y - h * .85 + s * w), (x + w, y - h * .6 + s * w)) + [(x + w, y + s * w)]
mado = Image.new('L', (512 * S, 512 * S)); mon = mado.copy()
nuru = lambda im, ps: ImageDraw.Draw(im).polygon([((X + a * k) * S, (Y + b * k) * S) for a, b in ps], fill=255)
for y in (604, 708):
    for q in (arch(236, y, 54, 68), arch(567, y, 54, 68), arch(162, y - 37, 32, 66, .42), arch(663, y - 24, 32, 66, -.42)): nuru(mado, q)
nuru(mon, [(371, 712)] + bez((371, 580), (374, 545), (429, 520)) + bez((429, 520), (485, 545), (488, 580)) + [(488, 712), (484, 690), (375, 690)])
a, b = (np.array(i.resize((512, 512), Image.LANCZOS)).astype(float) / 255 for i in (mado, mon)); al = np.maximum(a * .72, b * .7)
hk = np.zeros((512, 512, 4), np.uint8); hk[..., :3] = np.where((b > a)[..., None], (255, 198, 80), (255, 185, 62)); hk[..., 3] = (al * 255).round(); save(Image.fromarray(hk), 'item_in_1_hikari')

# ---- カレーの やたい。反対向き用は、左右を 反対に して 文字の 板だけを 読める 向きで はり直す ----
full = hontai('india_yatai'); src = np.array(load('india_yatai.png').convert('RGBA')).astype(np.float32); c = kiru(full); save(oku(c, 'L'), 'furn_in_2')
b = np.array(full)[:, ::-1].astype(np.float32); SL, x0, off = .487, 205, 1023 - 2 * 402  # かたむき・はじまり・文字の 板の まん中
yy, xx = np.mgrid[0:1024, 0:1024].astype(np.float32); v = yy - SL * (1023 - xx - x0); u = xx - off
P = np.stack([nd.map_coordinates(src[..., i], [v + SL * (u - x0), u], order=3, mode='nearest') for i in range(3)], -1).clip(0, 255)
r = lambda d: np.clip(d / 4, 0, 1); m = (r(u - 237) * r(567 - u) * r(v - 553) * r(663 - v))[..., None]
b[..., :3] = b[..., :3] * (1 - m) + P * m; h = kiru(Image.fromarray(b.round().astype(np.uint8)))
assert h.size == c.size
save(oku(h.transpose(Image.FLIP_LEFT_RIGHT), 'L'), 'furn_in_2_hantai')  # 画面では もう一度 左右を 反対に して 出す

# ---- 水：ゆかの 絵の 水を まっすぐに 切り出し、上と 下が つながる ように する ----
a = np.array(yuka).astype(float); W, L, OV, q = 104, 460, 92, 2 ** -.5; s, p = np.mgrid[0:L, 0:W].astype(float); p -= W / 2 - .5
t = np.stack([nd.map_coordinates(a[..., i], [470 + s * q - p * q, 470 + s * q + p * q], order=3) for i in range(3)], -1); T = L - OV; o = t[:T].copy()
w = np.linspace(0, 1, OV)[:, None, None]; w = w * w * (3 - 2 * w); o[:OV] = t[:OV] * w + t[T:] * (1 - w); o = o.clip(0, 255).astype(np.uint8); save(Image.fromarray(o), 'floor_18_mizu')
e = np.clip((W / 2 - np.abs(np.arange(W) - W / 2 + .5)) / 12, 0, 1) * 255; save(Image.fromarray(np.dstack([o, np.broadcast_to(e, (T, W)).astype(np.uint8)])), 'floor_18_mizuf')

# ---- 水に うかぶ マリーゴールド（オレンジと、色を かえた きいろ）----
o = kiru(hontai('india_marigold')); h = np.array(o.convert('RGB').convert('HSV')).astype(float); H = h[..., 0]; w = np.clip((50 - H) / 8, 0, 1) * (H < 60)
h[..., 0] = H + w * np.clip(34 - H * .55, 0, 30) * .72; h[..., 2] += (255 - h[..., 2]) * .28 * w
y = Image.fromarray(h.clip(0, 255).astype(np.uint8), 'HSV').convert('RGB').convert('RGBA'); y.putalpha(o.getchannel('A'))
for n, i in enumerate((o, y)): save(i.resize((128, round(128 * i.height / i.width)), Image.LANCZOS), 'floor_18_hana%d' % n)
