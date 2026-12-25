"""ひると よるで すがたが かわる 景品の絵（2まい1くみ）を、ゲームに入れる

つかいかた: python3 data/add_pair.py 絵のフォルダ → npm run build
  フォルダに 景品のid_hiru.png と 景品のid_yoru.png を入れる（同じ大きさ・同じ場所に かいた絵）。
  よるの絵が ない ものは _hiru だけで よい。大きさは data/art_list.csv の S/M/L/W（ファイル名のところは 景品のid_hiru）。

2まいを 同じ場所で切り、同じだけ色を直すので、よるに かわっても 物が うごかない。
items/景品のid.webp（ひる）と items/景品のid_yoru.webp（よる）を作る。

からくりとびら（furn_104）は、さわると回るので、部品も作る:
  _waku  わくだけ（ひるの絵。まん中は すきとおる）
  _naka  ひみつの へや（よるの絵から、とびらを消した もの）
  _omote とびらの おもて（まっすぐに のばした絵）
  _ura   とびらの うら（金色。コードで描く）
メリーゴーランド（furn_115）は、馬の ある絵（_hiru）と、馬の ない絵（_kara.png）を入れる。
"""
import csv, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '..', 'prototypes', 'nano'))
import finish_items as F

TARGET, K = (73, 210), .12  # あざやかさ, 明るさ と、どれだけ 近づけるか
OUT = os.path.join(D, '..', 'items')
VIVID = {'furn_119': (1.5, 1), 'furn_115': (1.55, .97), 'furn_116': (1.3, .98), 'furn_118': (1.3, 1)}  # あわい色の絵を、部屋の こい色に あわせて あざやかに する（あざやかさ, 明るさ の 倍率）

def tone(im):
    """ひるの絵から、あざやかさと 明るさを 何倍に するかを きめる"""
    m = np.array(im)[..., 3] > 128
    hsv = np.array(im.convert('RGB').convert('HSV')).astype(float)
    return [1 + K * (t / max(hsv[..., c][m].mean(), 1) - 1) for c, t in ((1, TARGET[0]), (2, TARGET[1]))]

def paint(im, f):
    hsv = np.array(im.convert('RGB').convert('HSV')).astype(float)
    for c in (0, 1):
        hsv[..., c + 1] = np.clip(hsv[..., c + 1] * f[c], 0, 255)
    out = Image.fromarray(hsv.astype(np.uint8), 'HSV').convert('RGB').convert('RGBA')
    out.putalpha(im.getchannel('A'))
    return out

def save(im, name):
    im.save(os.path.join(OUT, name + '.webp'), quality=88, method=6)

# ---- からくりとびら。数字は 1024x1024 の 絵の中の 場所 ----
# とびらの 場所の 計算は src/room/tobira.js と 同じ。(X0, Y0) が 物の まん中、SX・SY が 1マスの 大きさ
X0, Y0, SX, SY, UZ, AX = 490.6, 804, 143.5, 71.75, 5.125, -.4
PW, PH, SHUT = 1.09, 96, 8
HOLE = [(416, 232), (688, 366), (688, 900), (416, 900)]  # わくの 中

def poly(size, pts, k=4):
    m = Image.new('L', (size[0] * k, size[1] * k), 0)
    ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in pts], fill=255)
    return m.resize(size, Image.LANCZOS)

def without_door(im):
    """よるの絵から まん中の とびらを 消す。かくれて いた かべと ゆかは、となりの 絵を ななめ（右へ 2、下へ 1）に のばして うめる"""
    a = np.array(im).astype(float)
    out = a.copy()
    pp = lambda v, n: n - 1 - abs(v % (2 * n) - n + .5) - .5  # いったり きたり（つなぎめを 見せない）
    dim = a[395:470, 508:516, :3].mean((0, 1)) - a[395:470, 602:628, :3].mean((0, 1))  # 左の かべは 少し 暗い
    for x in range(517, 606):
        for y in range(230, 900):
            corner = 609 + (x - 600) * .5  # かべと ゆかの さかい
            if x > 596 and y < 768: continue  # 宝箱は そのまま
            plus = 0
            if y < corner - 14:  # 金色の かべ
                sx = 602 + int(pp(x - 517, 30)); sy = max(y, 345); plus = dim * max(0, 1 - (x - 517) / 72)
            elif y < corner + 14:  # かべの 下の 木
                sx = 598; sy = y + (sx - x) * .5
            else:  # ゆか
                sx = 503; sy = y + (sx - x) * .5
                if sy < 694: sy = 694 + abs(pp(694 - sy, 40))
            y0 = int(sy); t = sy - y0
            out[y, x] = a[y0, sx] * (1 - t) + a[min(y0 + 1, 1023), sx] * t
            out[y, x, :3] += plus
    im = Image.fromarray(out.clip(0, 255).astype(np.uint8))
    # とびらに かくれて いた 水晶と 赤い 台の つづき
    k = 4; L = Image.new('RGBA', (120 * k, 260 * k)); d = ImageDraw.Draw(L)
    P = lambda *l: [((x - 500) * k, (y - 460) * k) for x, y in l]
    line, dark = (58, 128, 172, 255), (74, 28, 24, 255)
    d.polygon(P((512, 634), (546, 617), (546, 637), (512, 655)), fill=(140, 34, 30, 255)); d.line(P((512, 655), (546, 637), (546, 617)), fill=dark, width=3 * k)
    d.polygon(P((512, 640), (546, 623), (546, 626), (512, 643)), fill=(214, 160, 70, 255))
    d.polygon(P((532, 645), (546, 638), (545, 655), (539, 660)), fill=(140, 34, 30, 255)); d.line(P((532, 645), (539, 660), (545, 655), (546, 638)), fill=dark, width=3 * k)
    d.polygon(P((512, 615), (530, 609), (546, 617), (512, 634)), fill=(196, 58, 46, 255)); d.line(P((530, 609), (546, 617), (512, 634)), fill=dark, width=3 * k)
    d.polygon(P((512, 517), (526, 502), (540, 520), (537, 600), (512, 617)), fill=(140, 214, 240, 255)); d.polygon(P((526, 502), (540, 520), (537, 600), (525, 608)), fill=(176, 190, 236, 255))
    d.line(P((512, 517), (526, 502), (540, 520), (537, 600), (512, 617)), fill=line, width=3 * k); d.line(P((526, 502), (525, 608)), fill=(232, 250, 255, 255), width=2 * k)
    L = L.resize((120, 260), Image.LANCZOS); m = np.array(L.getchannel('A')); m[:, :18] = 0; L.putalpha(Image.fromarray(m))
    im.alpha_composite(L, (500, 460))
    return im

def board(im, w=320, h=480):
    """ひるの絵の とびらを、まっすぐな 四角に のばす"""
    c, s = np.cos(np.radians(SHUT)), np.sin(np.radians(SHUT))
    q = lambda u, z: (X0 + (u * c - (AX + u * s)) * SX, Y0 + (u * c + AX + u * s) * SY - z * UZ)
    o, r, b = q(-PW, PH), q(PW, PH), q(-PW, 0)
    m = [(r[0] - o[0]) / w, (b[0] - o[0]) / h, o[0], (r[1] - o[1]) / w, (b[1] - o[1]) / h, o[1]]
    t = im.transform((w, h), Image.AFFINE, m, Image.BICUBIC).convert('RGB')
    a = np.array(t).astype(float)
    # 上の はりに かくれた 所は しっくいで うめ、かけじくの 上の ぼうは 下の ぼうを うつす
    TOP, X = 40, slice(88, 236)
    blue = a[TOP:TOP + 1, 107:215].copy()
    a[:TOP] = np.array([240, 229, 201.]) * .5 + a[[70]] * .5
    a[:TOP, 88:236] = (a[:TOP, [70]] + a[:TOP, [250]]) / 2
    a[20:TOP, 107:215] = blue
    a[8:32, X] = a[299:323, X]
    a[:, w - 5:] = a[:, w - 6:w - 5]; a[:, :3] = a[:, 3:4]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

def back(im, w=320, h=480):
    """とびらの うら。よるの絵の 金色の かべの 色と もようを つかう"""
    k = 3; gold = im.crop((601, 390, 635, 590)).convert('RGB').resize((w * k, h * k), Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))
    d = ImageDraw.Draw(gold); W, H = w * k, h * k
    d.rectangle((0, 0, W, H), outline=(112, 66, 40), width=15 * k); d.rectangle((15 * k, 15 * k, W - 15 * k, H - 15 * k), outline=(74, 42, 26), width=2 * k)
    for x in (0, W):
        for y in (0, H):  # かどの 金具
            X, Y = (1 if x == 0 else -1), (1 if y == 0 else -1); z = 44 * k
            d.polygon([(x, y), (x + X * z, y), (x + X * z, y + Y * 15 * k), (x + X * 15 * k, y + Y * z), (x, y + Y * z)], fill=(226, 180, 88), outline=(92, 54, 26), width=2 * k)
    cx, cy, R = W / 2, H * .44, 104 * k
    d.ellipse((cx - R, cy - R, cx + R, cy + R), fill=(198, 50, 38), outline=(122, 26, 22), width=3 * k)
    pts = []
    for n in range(4):  # しゅりけん。さきは まるく する
        A, B = [np.array([np.cos(v), np.sin(v)]) for v in (.26 + n * np.pi / 2, .26 + (n + 1) * np.pi / 2)]
        C = (A + B) * .2
        for t in np.linspace(.04, .96, 24): pts.append(tuple(np.array([cx, cy]) + R * .8 * (A * (1 - t) ** 2 + 2 * C * t * (1 - t) + B * t * t)))
    for c, e in (((132, 80, 24), 10), ((246, 206, 98), 4)):
        d.polygon(pts, fill=c); d.line(pts + pts[:2], fill=c, width=e * k, joint='curve')
        for p in pts: d.ellipse((p[0] - e * k / 2, p[1] - e * k / 2, p[0] + e * k / 2, p[1] + e * k / 2), fill=c)
    r = 17 * k; d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(198, 50, 38), outline=(132, 80, 24), width=3 * k)
    return gold.resize((w, h), Image.LANCZOS)

def door(day, night):
    hole = poly(day.size, HOLE)
    keep = np.array(hole).astype(float) / 255
    # ゆかの 金色が 左の 柱の 下に 少し 見える
    a, n = np.array(day).astype(float), np.array(night).astype(float)
    # わくは かべの 柱と 同じ 茶色なので、少し こい 赤茶に して 目立たせる
    wood = np.clip((205 - a[..., 0]) / 30, 0, 1)[..., None] * (1 - keep[..., None])
    a[..., :3] *= 1 - wood * (1 - np.array([.88, .74, .70]))
    frame = a.copy(); frame[..., 3] *= 1 - keep
    full = Image.fromarray((n * keep[..., None] + a * (1 - keep[..., None])).clip(0, 255).astype(np.uint8))
    naka = np.array(without_door(night)).astype(float); naka[..., 3] *= np.array(poly(day.size, [(410, 226), (692, 364), (692, 900), (410, 900)])) / 255.
    day = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    return day, full, {'waku': Image.fromarray(frame.astype(np.uint8)), 'naka': Image.fromarray(naka.astype(np.uint8))}, {'omote': board(day), 'ura': back(night)}

def no_hooks(im):
    """なわばしご: 左おくの 辺だけに ある つり金具を 消す（かたむいて 見えるため）。となりの 木の わくを ずらして うめる。つる ひもは draw.js で 左右に 足す"""
    a = np.array(im); out = a.copy()
    for x0, x1, dx in ((396, 424, 28), (473, 501, -28)):
        for x in range(x0, x1):
            y = int(238 - (x - 409) * .5)
            out[80:y, x] = a[80 - dx // 2:y - dx // 2, x + dx]
    return Image.fromarray(out)

def andon(im):
    """あんどん: 絵の 右の 紙は 明かりが ついて 見える。ひるは 明かりを 消し、よるは 両方の 紙を 明るくする"""
    a = np.array(im).astype(float); rgb = a[..., :3]
    out = []
    for left, right in (((238, 229, 206), (216, 203, 174)), ((255, 243, 190), (255, 224, 132))):
        o = a.copy()
        for pts, col in (([(376, 330), (504, 394), (504, 762), (376, 716)], left), ([(520, 394), (650, 330), (650, 716), (520, 762)], right)):
            m = np.array(poly(im.size, pts)) > 128
            paper = m & (rgb.min(-1) > 105) & (rgb[..., 0] > 165)
            w = np.array(Image.fromarray((paper * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(16))).astype(float) + 1
            for c in range(3):  # 紙の 明るさの むらだけを ならす（かげ絵と 木の わくは そのまま）
                b = np.array(Image.fromarray(np.where(paper, rgb[..., c], 0).astype(np.uint8)).filter(ImageFilter.GaussianBlur(16))).astype(float) * 255 / w
                o[..., c] = np.where(paper, rgb[..., c] * col[c] / np.maximum(b, 60), o[..., c])
        out.append(Image.fromarray(o.clip(0, 255).astype(np.uint8)))
    return out

# ---- おしろ。門の おくの みどりの かべが とちゅうで 切れて、へやの かべが 見えるので、ゆかまで のばす ----
def deep(im):
    m = poly(im.size, [(345, 640), (404, 630), (404, 762), (345, 791)])
    wall = Image.new('RGBA', im.size, (72, 128, 98, 0)); wall.putalpha(m)
    wall.alpha_composite(im)
    return wall

# ---- びっくりばこ。閉じた絵の ふたの すきまから 出ていた 白い ものが、小さくすると 耳に 見えないので、とびだした絵の ウサギの 耳に かえる ----
RIM = lambda x: 580 + (x - 339) * .464  # 箱の 口の、左てまえの ふち
def ears(shut, out):
    a, b = shut.convert('RGBA'), out.convert('RGBA')
    lid = [(338, 566), (363, 570), (493, 626), (500, 637), (524, 639), (536, 630), (640, 597)]  # ふたの 下の はし
    gap = poly(a.size, lid + [(584, 622), (512, 664), (507, 676), (339, 612), (345, 583)])
    hole = poly(a.size, lid + [(640, 600), (507, 660), (339, 581)])  # すきまの 中は 暗い
    base = Image.composite(b, a, gap)
    dark = Image.new('RGBA', a.size, (74, 44, 28, 255))
    base = Image.composite(dark, base, hole)
    for pts, foot, x in (([(440, 115), (532, 115), (524, 200), (506, 226), (480, 224), (446, 228)], (478, 214), 398), ([(528, 236), (560, 150), (650, 150), (650, 210), (570, 268), (548, 250)], (556, 256), 452)):
        m = poly(b.size, pts); e = Image.new('RGBA', b.size); e.paste(b, (0, 0), m)
        dx, dy = round(x - foot[0]), round(RIM(x) + 6 - foot[1])
        q = Image.new('RGBA', a.size); q.paste(e, (dx, dy))
        front = poly(a.size, [(0, 0), (1024, 0), (1024, RIM(1024)), (0, RIM(0))])  # ふちより 下は 箱の かげに かくれる
        base.alpha_composite(Image.composite(q, Image.new('RGBA', a.size), front))
    return base

# ---- メリーゴーランド。馬の ある絵と ない絵（_kara）の ちがいから、手前の馬だけを 切りぬく。止まって いる 絵も、同じ 馬を ならべて 作る ----
# 数字は 1024x1024 の 絵の 中。src/room/kisha.js の RIDE と 同じ 式（かたちを 変えるときは 両方）
RIDE = dict(x=512, y=643, rx=150, ry=66, n=5, size=.86, foot=(510, 714))
UMA = (384, 500, 612, 700)  # 手前の馬の はんい
def horse_cut(full, bare):
    a, b = [np.array(i.convert('RGBA')).astype(float) for i in (full, bare)]
    d = np.abs(a[..., :3] - b[..., :3]).max(-1); H, W = d.shape
    wall = Image.fromarray(((d > 34) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))
    keep = np.array(poly((W, H), [(391, 617), (403, 602), (404, 583), (410, 571), (423, 566), (438, 570), (445, 577), (456, 572), (467, 572), (466, 562), (478, 562), (493, 572), (520, 571), (522, 575), (523, 561), (535, 543), (539, 526), (555, 516), (567, 512), (573, 519), (582, 510), (586, 521), (590, 533), (593, 543), (590, 549), (599, 572), (598, 583), (586, 586), (575, 582), (569, 585), (567, 593), (568, 611), (582, 614), (589, 626), (588, 641), (579, 670), (575, 680), (549, 680), (553, 667), (562, 652), (558, 643), (520, 639), (505, 638), (484, 637), (462, 644), (482, 662), (486, 683), (466, 683), (449, 650), (433, 669), (423, 687), (409, 687), (409, 667), (424, 650), (433, 630), (431, 620), (422, 630), (408, 637), (392, 627)])) > 128
    block = (np.array(wall) > 0) & keep
    out = np.zeros((H, W), bool); st = [(0, 0)]; out[0, 0] = True  # 外から ぬりつぶして、とどかない 所が 馬
    while st:
        y, x = st.pop()
        for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= v < H and 0 <= u < W and not out[v, u] and not block[v, u]:
                out[v, u] = True; st.append((v, u))
    m = Image.fromarray(((~out) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7))
    c = full.convert('RGBA'); c.putalpha(m)
    return c.crop(UMA)

def dye(im, turn):
    """たてがみ・しっぽ・くらの 色だけを かえる（白い 体と 金色は そのまま）"""
    hsv = np.array(im.convert('RGB').convert('HSV')).astype(int); h, s = hsv[..., 0], hsv[..., 1]
    m = (s > 22) & ((h > 195) | (h < 4)); hsv[..., 0] = np.where(m, (h + turn) % 256, h)
    o = Image.fromarray(hsv.astype(np.uint8), 'HSV').convert('RGBA'); o.putalpha(im.getchannel('A')); return o

def ride(bare, uma, spin):
    """馬を のせた 絵を 1まい 作る"""
    R = RIDE; k = 2; a = np.array(bare.convert('RGBA'))[..., 3] > 60; W, H = bare.size
    low = []  # やねの 下の はし
    for x in range(W):
        ys = np.flatnonzero(a[:480, x]); low.append(ys[-1] if len(ys) else 0)
    roof = [(x, low[x] if not 446 <= x <= 578 else 454 - ((x - 512) / 58) ** 2 * 22) for x in range(262, 762, 3) if low[x]]
    top = poly((W, H), [(262, 0)] + roof + [(761, 0)]); post = poly((W, H), COLUMN)
    im = bare.convert('RGBA'); L = []
    for n in range(R['n']):
        t = spin + n * 2 * np.pi / R['n']; L.append((np.sin(t), np.cos(t), n))
    for sn, cs, n in sorted(L):
        q = Image.new('RGBA', (W * k, H * k)); g = ImageDraw.Draw(q); x, y = R['x'] + R['rx'] * cs, R['y'] + R['ry'] * sn; z = R['size'] * (.94 + .06 * sn)
        g.ellipse([(x - 40) * k, (y - 13) * k, (x + 40) * k, (y + 13) * k], fill=(96, 52, 60, 46))
        g.ellipse([(x - 10) * k, (y - 5) * k, (x + 10) * k, (y + 5) * k], fill=(196, 146, 74, 255), outline=(110, 68, 40, 255), width=3)
        g.rectangle([(x - 5) * k, 380 * k, (x + 5) * k, y * k], fill=(212, 164, 92, 255), outline=(120, 76, 44, 255), width=3)
        w = sn / np.sqrt(sn * sn + .05) * 1.024; u = uma[n % len(uma)]; bob = 7 * np.sin(spin * 2 + n * 2.5)
        if abs(w) > .02:
            j = u.resize((max(1, round(u.width * abs(w) * z * k)), round(u.height * z * k)), Image.LANCZOS)
            if w < 0: j = j.transpose(Image.FLIP_LEFT_RIGHT)
            fx = (R['foot'][0] - UMA[0]) * abs(w) * z * k; fx = j.width - fx if w < 0 else fx
            q.alpha_composite(j, (round(x * k - fx), round((y - bob - 10 - (R['foot'][1] - 10 - UMA[1]) * z) * k)))
        q = q.resize((W, H), Image.LANCZOS); al = np.array(q); hide = np.array(top) / 255.
        if sn < 0: hide = np.maximum(hide, np.array(post) / 255.)
        al[..., 3] = al[..., 3] * (1 - hide); im.alpha_composite(Image.fromarray(al))
    return im
COLUMN = [(438, 380), (586, 380), (577, 470), (572, 482), (571, 652), (541, 667), (484, 667), (453, 652), (452, 482), (446, 470)]

def main(src):
    size = {r[1]: r[2] for r in csv.reader(open(os.path.join(D, 'art_list.csv'), encoding='utf-8')) if len(r) > 2}
    for f in sorted(os.listdir(src)):
        if not f.endswith('_hiru.png'):
            continue
        pid = f[:-9]
        alone = not os.path.exists(os.path.join(src, pid + '_yoru.png'))  # よるの絵が ない ものは、ひるの絵だけ
        day, night = [F.remove_bg(Image.open(os.path.join(src, f'{pid}_{t}.png'))) for t in ('hiru', 'hiru' if alone else 'yoru')]
        g = [t * v for t, v in zip(tone(day), VIVID.get(pid, (1, 1)))]; day, night = paint(day, g), paint(night, g)
        more, flat = {}, {}
        if pid == 'furn_104':
            day, night, more, flat = door(day, night)
        if pid == 'furn_114':
            day = deep(day); night = day
        if pid == 'furn_117':
            day = ears(day, night)
        if pid == 'furn_109':
            day, night = andon(day); alone = False
        if pid == 'furn_107':
            day, night = no_hooks(day), no_hooks(night)
        if pid == 'furn_115':  # _kara = 馬の ない絵、_uma = 回す 馬（たてがみの 色ちがい 3とう）
            bare = paint(F.remove_bg(Image.open(os.path.join(src, pid + '_kara.png'))), g)
            u = horse_cut(day, bare); uma = [u, dye(u, -40), dye(u, -95)]
            more['kara'] = bare; day = night = ride(bare, uma, np.pi / 2)
            strip = Image.new('RGBA', (480, 140))
            for k, h in enumerate(uma): strip.paste(h.resize((160, 140), Image.LANCZOS), (k * 160, 0))
            flat['uma'] = strip
        boxes = [i.getchannel('A').point(lambda v: 255 * (v > 10)).getbbox() for i in (day, night)]
        box = [min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes)]
        for name, im in {pid: day, **({} if alone else {pid + '_yoru': night}), **{f'{pid}_{k}': v for k, v in more.items()}}.items():
            c = im.crop(box); save(F.place(c, (c.width / 2, c.height), size[pid]), name)
        for k, v in flat.items():
            save(v, f'{pid}_{k}')
        print('ok', pid, box)

if __name__ == '__main__':
    main(sys.argv[1])
