"""「なんべいの だいちずえ」（南米の庭）の絵の 仕上げ。元の絵から items/ の webp を作る

つかいかた: python3 data/nanbei_art.py 元の絵のフォルダ
  いるもの: machu taki shio dome jeep toucan turtle capy parasol penguin hasu fune（.png）、jimen haikei_1（.jpg）
add_art.py と 分けて いるのは、台の 横の 面を 切る・水に うかべる など、1まいずつ 手直しが ちがうため。色は 元の 絵の まま。
"""
import os, sys
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '..', 'prototypes', 'nano'))
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
import finish_items as F

OUT = os.path.join(D, '..', 'items')
S = 3  # 切りぬきの 形は 3倍で 描いて ちぢめる
Y, X = np.mgrid[0:1024, 0:1024]
rnd = np.random.default_rng(5)

def read(name):
    """背景を 消し、うすい のこりも 消す"""
    a = np.array(F.remove_bg(Image.open(os.path.join(SRC, name))).convert('RGBA')); a[..., 3] = np.where(a[..., 3] < 24, 0, a[..., 3])
    return Image.fromarray(a)
def shape(*polys):
    m = Image.new('L', (1024 * S, 1024 * S)); d = ImageDraw.Draw(m)
    for p in polys: d.polygon([(x * S, y * S) for x, y in p], fill=255)
    return m.resize((1024, 1024), Image.LANCZOS)
def cut(im, mask):
    a = np.array(im); a[..., 3] = np.minimum(a[..., 3], np.array(mask)); return Image.fromarray(a)
def save(im, id_, size='L', also=()):
    """ものの 絵は 512x512。also = 同じ 場所に かさねる 絵 [(絵, 名前)]"""
    box = im.getbbox(); c = im.crop(box); foot = (c.width / 2, c.height)
    for i, n in [(im, id_), *also]: F.place(i.crop(box), foot, size).save(os.path.join(OUT, n + '.webp'), quality=90, method=6)
    k = min(F.WIDTH[size] / c.width, F.MAXH[size] / c.height); print('ok', id_, c.size, f'もとの絵 {box} 倍率 {k:.4f}')

# ---- 庭の マスに ぴったり 置く もの（土の 横の 面を 切り、草の ふちに する） ----
zoom = lambda l: [(60 + x / 2, 560 + y / 2) for x, y in l]  # 2倍に 拡大して 見た 場所 → 絵の 場所
MACHU = zoom([(78, 228), (130, 258), (180, 284), (250, 324), (330, 364), (355, 376), (395, 397), (470, 434), (490, 446), (560, 480), (640, 518), (720, 556), (780, 583), (840, 604), (905, 614), (965, 600), (1010, 586), (1080, 552), (1180, 510), (1300, 456), (1400, 410), (1500, 362), (1600, 308), (1680, 266), (1732, 228)])
TAKI = zoom([(72, 222), (110, 238), (175, 264), (240, 302), (290, 342), (385, 388), (440, 408), (500, 438), (560, 466), (610, 490), (665, 518), (700, 530), (735, 556), (800, 590), (850, 606), (905, 614), (960, 602), (1010, 584), (1100, 546), (1250, 484), (1350, 434), (1450, 390), (1550, 340), (1650, 286), (1738, 222)])
def grass_edge(name, front, skip):
    im = read(name); teeth = []; x = front[0][0]; fx, fy = zip(*front)
    while x < front[-1][0]:  # ふちから 草の 先が たれる（skip = 階だんや 池の 所）
        x += 5 + rnd.random() * 7
        if skip[0] < x < skip[1]: continue
        y = np.interp(x, fx, fy); w = 5 + rnd.random() * 4; h = 5 + rnd.random() * 11; s = (rnd.random() - .5) * 10
        teeth.append([(x - w, y - 3), (x + w, y - 3), (x + s, y + h)])
    mask = shape([(0, 0), (0, front[0][1]), *front, (1024, front[-1][1]), (1024, 0)], *teeth)
    a = np.array(im); f = np.interp(np.arange(1024), fx, fy)
    for x in range(1024):  # ふちより 下は 上の 草の 色で ぬる（土の 色を のこさない）
        if skip[0] < x < skip[1]: continue
        y0 = int(f[x]) - 2; n = min(26, 1023 - y0)
        a[y0:y0 + n, x, :3] = (a[y0 - np.arange(n) % 13 - 1, x, :3] * np.linspace(.96, .74, n)[:, None]).astype(np.uint8)
        if a[y0 - 3, x, 3] > 200: a[y0:y0 + n, x, 3] = 255
    return cut(Image.fromarray(a), mask)
ROCKS = [[(987, 385), (1000, 365), (1040, 345), (1080, 350), (1092, 375), (1085, 392), (1050, 412), (1020, 410), (990, 398)], [(411, 250), (425, 225), (470, 218), (505, 232), (514, 258), (495, 275), (455, 280), (420, 268)], [(458, 357), (480, 342), (508, 357), (508, 368), (480, 371), (460, 366)]]
def rock(src, k, flip, z):
    q = src.copy(); q.putalpha(shape(zoom(ROCKS[k]))); q = q.crop(q.getbbox())
    if flip: q = q.transpose(Image.FLIP_LEFT_RIGHT)
    return q.resize((round(q.width * z), round(q.height * z)), Image.LANCZOS)
def falls():
    t = grass_edge('taki.png', TAKI, (197, 428)); src = read('taki.png')
    for x, y, k, f, z in ((352, 366, 1, 1, .9), (405, 392, 0, 0, 1), (462, 420, 2, 0, 1.1), (505, 438, 1, 0, .85), (560, 462, 0, 1, .95), (612, 488, 2, 1, 1.15), (655, 508, 1, 1, .9), (702, 532, 0, 0, .9)):  # 池の 手前を 石で とじる
        q = rock(src, k, f, z); [(px, py)] = zoom([(x, y)]); t.alpha_composite(q, (round(px - q.width / 2), round(py - q.height * .55)))
    return t

# ---- しおの みずうみ。よるは 水に 星空が うつる ----
SHIO = [(60 + x, 480 + y) for x, y in [(3, 62), (50, 84), (100, 108), (160, 138), (210, 163), (250, 192), (300, 212), (350, 237), (400, 265), (450, 288), (500, 265), (560, 237), (620, 203), (680, 173), (740, 147), (800, 113), (860, 84), (899, 60)]]
MIZU = [(x * 1.06, y * 1.06) for x, y in [(228, 440), (270, 415), (330, 400), (352, 377), (400, 382), (450, 375), (500, 387), (560, 375), (610, 387), (650, 402), (680, 427), (733, 447), (748, 462), (746, 478), (712, 500), (709, 520), (743, 540), (749, 560), (735, 573), (690, 588), (640, 622), (590, 647), (540, 662), (480, 679), (420, 669), (390, 652), (365, 622), (310, 607), (270, 582), (217, 557), (208, 545), (243, 520), (247, 500), (222, 480), (217, 465)]]
def lake():
    s = cut(read('shio.png'), shape([(0, 0), (0, SHIO[0][1]), *SHIO, (1024, SHIO[-1][1]), (1024, 0)]))
    r = np.random.default_rng(3); t = ((Y - 400) / 320).clip(0, 1)[..., None]; n = np.array([24, 28, 84.]) * (1 - t) + np.array([92, 82, 168.]) * t
    n = n + np.exp(-(((X - 512) * .42 + (Y - 560)) / 46.) ** 2)[..., None] * np.array([70, 60, 78.])  # 天の川
    im = Image.fromarray(n.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    for k in range(70):
        x, y = 220 + r.random() * 580, 390 + r.random() * 330; w = 2 + r.random() ** 3 * 7; d.ellipse((x - w, y - w * .6, x + w, y + w * .6), fill=(255, 252, 225) if k % 3 else (190, 215, 255))
    im = im.convert('RGBA'); im.putalpha(shape(MIZU).filter(ImageFilter.GaussianBlur(3)))
    return s, im

# ---- ジープの 前の マークを 消す。パラソルは レースの すきまに うすい 生成りの 色を しく ----
def jeep():
    a = np.array(read('jeep.png')).astype(float); cx, cy, rx, ry = 797, 675, 14, 17; d = np.hypot((X - cx) / rx, (Y - cy) / ry)
    s = (slice(cy - ry - 6, cy + ry + 7), slice(cx - rx - 6, cx + rx + 7)); q = a[s][..., :3]; n = d[s] < 1; q[n] = q[~n & (d[s] < 1.3)].mean(0)
    for _ in range(1500):  # まわりの 色で なめらかに うめる
        q[n] = ((np.roll(q, 1, 0) + np.roll(q, -1, 0) + np.roll(q, 1, 1) + np.roll(q, -1, 1)) / 4)[n]
    o = a.copy(); e = np.clip((1.05 - np.hypot((X[728:767, 797:819] - 807.5) / 11, (Y[728:767, 797:819] - 747) / 19)) / .15, 0, 1)[..., None]
    a[728:767, 797:819] = o[728:767, 797:819] * (1 - e) + o[735:774, 776:798] * e
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))
def parasol():
    i = read('parasol.png'); a = np.array(i)
    m = np.array(Image.fromarray(((a[..., 3] > 60) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(23)).filter(ImageFilter.MinFilter(25))); m[768:] = 0
    u = np.zeros_like(a); u[..., :3] = (255, 246, 228); u[..., 3] = (np.array(Image.fromarray(m).filter(ImageFilter.GaussianBlur(1.5))) * .62).astype(np.uint8)
    u = Image.fromarray(u); u.alpha_composite(i); return u

# ---- 川に うかぶ もの：水ぎわの 白い 波と、水に うつる 影。ふねは 水の 下に なる 所を 切る ----
KISSUI = [((x - 1000) * 1.024, y * 1.024) for x, y in [(1040, 382), (1086, 384), (1100, 424), (1150, 472), (1250, 540), (1350, 598), (1450, 646), (1550, 684), (1650, 711), (1750, 730), (1810, 734), (1850, 722), (1960, 690)]]
def afloat(name, line=None):
    a = np.array(read(name))
    if line: k = np.interp(np.arange(1024), *zip(*line)); a[..., 3] = (a[..., 3] * np.clip((k[None] - Y) / 3 + .5, 0, 1)).astype(np.uint8)
    al = Image.fromarray(a[..., 3]); far = lambda r, dy, blur: np.array(al.filter(ImageFilter.MaxFilter(r)).transform(al.size, Image.AFFINE, (1, 0, 0, 0, 1, -dy)).filter(ImageFilter.GaussianBlur(blur))).astype(float)
    t = Image.new('RGBA', (1024, 1024))
    for c, q in (((20, 78, 98), far(3, 22, 9) * .42), ((240, 252, 255), far(9, 7, 1.5) * .8)):
        if line: q *= np.clip((Y - k[None] + 10) / 8, 0, 1)
        t.alpha_composite(Image.fromarray(np.dstack([np.full((1024, 1024), v, np.uint8) for v in c] + [q.astype(np.uint8)])))
    t.alpha_composite(Image.fromarray(a)); return t.transpose(Image.FLIP_LEFT_RIGHT) if line else t  # ふねは 庭の ほうを 向かせる

# ---- 庭の 外の けしき（ひると よる） ----
def soto():
    im = Image.open(os.path.join(SRC, 'haikei_1.jpg')).convert('RGB'); W, H = im.size; A = np.array(im).astype(float); y, x = np.mgrid[0:H, 0:W].astype(float)
    def take(img, sx, sy):  # 絵の (sx, sy) の 色を とる
        sx = sx.clip(0, W - 1.01); sy = sy.clip(0, H - 1.01); i, j = sx.astype(int), sy.astype(int); u, v = (sx - i)[..., None], (sy - j)[..., None]
        return (img[j, i] * (1 - u) + img[j, i + 1] * u) * (1 - v) + (img[j + 1, i] * (1 - u) + img[j + 1, i + 1] * u) * v
    # 右下にも 川を 流す：左下を 左右反対に して 少し のばす
    t = np.clip((x - 432) / 200, 0, 1); t = t * t * (3 - 2 * t); B = take(A, 432 - (x - 432) / 1.14, y - 9 * t)
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon([(432, 700), (560, 724), (700, 720), (W, 722), (W, H), (432, H)], fill=255)
    k = np.array(m.filter(ImageFilter.GaussianBlur(7)))[..., None] / 255.; C = A * (1 - k) + B * k
    # まん中の 岸の とがった 所を 下げる
    C = take(C, x, y - 16 * np.exp(-((x - 432) / 52) ** 2) * np.clip((y - 835) / 30, 0, 1) * np.clip((1010 - y) / 90, 0, 1))
    # 手前の 岸を 下げて、川を ひろく する（オオオニバスと ふねの まわりに 水が 見える ように）
    z = np.clip((y - 838) / 90, 0, 1); C = take(C, x, y - 34 * z * z * (3 - 2 * z))
    Image.fromarray(C.clip(0, 255).astype(np.uint8)).save(os.path.join(OUT, 'floor_30_soto.webp'), quality=86, method=6)
    # よる：山の 線より 上を 星空に する
    L = C @ np.array([.3, .59, .11]); r = []
    for c in L[345:560].T:
        h = np.flatnonzero(c < np.maximum.accumulate(c) - 28); r.append(345 + (h[0] if len(h) else 214))
    r = np.array([np.median(r[max(0, i - 3):i + 4]) for i in range(W)]); sky = np.clip(r[None] - y + .5, 0, 1)[..., None]
    n = C / 255; n = n * .75 + (n @ np.array([.3, .59, .11]))[..., None] * .25; n = (n ** 1.12 * np.array([.36, .46, .74]) * .92 + np.array([.02, .03, .09])) * np.array([1, 1.06, .93])
    z = np.clip(y / 430, 0, 1)[..., None]; s = np.array([.055, .075, .24]) * (1 - z) + np.array([.33, .31, .58]) * z ** 1.3 + np.array([.02, .03, .05]) * z
    q = np.random.default_rng(4); milky = lambda x: 370 - (x * .52 - x * x * .00022)  # 天の川の まん中の 線
    mura = sum(np.array(Image.fromarray((q.random((H // d + 1, W // d + 1)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(float) / 255 * w for d, w in ((90, .6), (34, .4)))
    s = s + (np.exp(-((y - milky(x)) / 62) ** 2) * (.35 + .9 * mura) * .3)[..., None] * np.array([.75, .68, 1.])
    for _ in range(420):
        a = q.random() * W; b = milky(a) + q.normal() * 52; w = .5 + q.random() * .6
        if 0 < b < 420: c = (slice(int(max(0, b - 3)), int(b + 4)), slice(int(max(0, a - 3)), int(a + 4))); s[c] += np.exp(-((x[c] - a) ** 2 + (y[c] - b) ** 2) / w ** 2)[..., None] * .45
    Image.fromarray(((n * (1 - sky) + s * sky) * 255).clip(0, 255).astype(np.uint8)).save(os.path.join(OUT, 'floor_30_soto_yoru.webp'), quality=86, method=6)

def main():
    save(grass_edge('machu.png', MACHU, (235, 306)), 'house_21')
    save(falls(), 'item_ve_1')
    s, night = lake(); save(s, 'furn_bo_1', also=[(night, 'furn_bo_1_yoru')])
    save(jeep(), 'furn_co_2'); save(read('dome.png'), 'furn_cl_2')
    save(parasol(), 'furn_py_1', 'M')
    for n, i in (('toucan', 'item_br_4'), ('turtle', 'item_ec_1'), ('capy', 'item_uy_2'), ('penguin', 'item_ar_4')): save(read(n + '.png'), i, 'M')
    save(afloat('hasu.png'), 'item_gy_2'); save(afloat('fune.png', KISSUI), 'item_sr_2')
    Image.open(os.path.join(SRC, 'jimen.jpg')).convert('RGB').resize((768, 768), Image.LANCZOS).save(os.path.join(OUT, 'floor_30.webp'), quality=88, method=6)
    # おくの 石べい：マチュピチュの 石の かべを まっすぐに 直し、左右反対と かわりばんこに ならべる
    w = F.remove_bg(Image.open(os.path.join(SRC, 'machu.png'))).convert('RGB').transform((210, 64), Image.QUAD, (636, 721, 636, 770, 800, 690, 800, 641), Image.BICUBIC); o = Image.new('RGB', (840, 64))
    for k in range(4): o.paste(w.transpose(Image.FLIP_LEFT_RIGHT) if k % 2 else w, (210 * k, 0))
    o.save(os.path.join(OUT, 'floor_30_hei.webp'), quality=88, method=6)
    soto()

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    SRC = sys.argv[1]; main()
