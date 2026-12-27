"""「ヨーロッパの ききゅうまつり」の絵を作る（items/ と items/kikyu/、src/room/kikyu_basho.js）

つかいかた: python3 data/kikyu_art.py 元の絵のフォルダ 地図の下地のフォルダ
  元の絵 /mnt/project-files/gacha/niwa/kikyu6/moto/ ・ 地図の下地 /mnt/project-files/gacha/niwa/kikyu12/src/
  （sprites/i_m0.png = 緑の地図、map.part.js = 国の形）。できたら npm run build

できるもの:
  items/<景品>.webp        気球13こ・アルプス（512。どれも同じ大きさ・同じかごの場所で切りだす）、お城と気球（家）
  items/kikyu/<景品>_y     その夜の絵     oshiro・fukuro（お城と気球は別の絵。気球は集めるほど大きくなる）
  items/kikyu/m0・m_国     花の地図。土台と、国ごとの花（どの国から当てても重ねられる）。場所は kikyu_basho.js
  items/kikyu/tooku・yo・ku 遠くの気球（国旗の色）・ヨット・雲
"""
import json, os, random, re, sys
import numpy as np, scipy.ndimage as ndi
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
M, B0 = (p.rstrip('/') + '/' for p in sys.argv[1:3])
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = ROOT + '/items/'; K = OUT + 'kikyu/'; os.makedirs(K, exist_ok=True)
Z = 3; L3 = Image.LANCZOS  # Z = 地図の絵の 1めもりが 何px か
save = lambda i, p, q=82: i.save(p + '.webp', quality=q, alpha_quality=90, method=6)
moto = lambda n: Image.open(M + n + '.png').convert('RGBA')
h = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))

# ---- 色 ----
def yoru(i, mul=(.50, .50, .82), glow=None, warm=.55):
    x = np.array(i.convert('RGBA')).astype(np.float32); y = x[..., :3] * np.array(mul)
    if glow is not None:
        g = glow[..., None] * warm; y = y * (1 - g) + np.minimum(255, x[..., :3] * np.array([1.16, .98, .74]) + np.array([22, 8, 0])) * g
    x[..., :3] = y; return Image.fromarray(x.clip(0, 255).astype(np.uint8))
def saya(i, s, v):
    a = i.getchannel('A'); j = ImageEnhance.Brightness(ImageEnhance.Color(i.convert('RGB')).enhance(s)).enhance(v); j.putalpha(a); return j
def rad(sz, cx, cy, rx, ry):
    Y, X = np.mgrid[:sz[1], :sz[0]]; return np.clip(1.25 - np.hypot((X - cx) / rx, (Y - cy) / ry), 0, 1)
def hikari(i, cx, cy, rx, ry, c, k):
    x = np.array(i).astype(np.float32); g = rad(i.size, cx, cy, rx, ry)[..., None] * k; x[..., :3] = 255 - (255 - x[..., :3]) * (1 - g * np.array(c) / 255); return Image.fromarray(x.clip(0, 255).astype(np.uint8))
bb = lambda i, t=40: i.crop(i.getchannel('A').point(lambda v: 255 * (v > t)).getbbox())

# ---- 花の 地図 ----
S = moto('hana')
BOX = [(40 + c * 402, 70 + r * 402, 40 + c * 402 + 365, 70 + r * 402 + 305) for r in (0, 1) for c in (0, 1, 2)]  # チューリップ・ひなぎく・ばら・つりがね・コスモス・小花
def tint(k, col):
    """白い花びらだけに 国の色。葉は 国の色を 半分まぜる（そのままだと 小さくしたとき 暗くにごる）"""
    x = np.array(S.crop(BOX[k])).astype(np.float32); r, g, b = x[..., 0], x[..., 1], x[..., 2]; mx = x[..., :3].max(-1); mn = x[..., :3].min(-1)
    p = np.clip((.24 - (mx - mn) / np.maximum(mx, 1)) / .1, 0, 1); p = (np.where(b >= g - 2, 1, p) * np.clip((mx - 95) / 60, 0, 1))[..., None]
    l = mx[..., None] / 250; c = np.array(col, np.float32); t = c * np.clip(l, 0, 1) ** .9; t = t + (255 - t) * np.clip((l - .93) / .07, 0, 1) * .28
    g = x[..., :3]; g = g + (np.array([128, 214, 96]) * .5 + c * .5 - g) * .62; x[..., :3] = g * (1 - p) + t * p; return bb(Image.fromarray(x.clip(0, 255).astype(np.uint8)), 30)
HANA = dict(fr=(4, '#b78cf5'), es=(1, '#ffb81c'), pt=(4, '#ff5a5f'), it=(1, '#ff9a80'), ch=(1, '#fff2b0'), at=(2, '#f373c8'), de=(4, '#6f86ff'), lu=(1, '#6fd0fa'), be=(2, '#ee3b62'), nl=(0, '#ff9430'), gb=(2, '#ff8fbb'), ie=(1, '#ffffff'), mc=(2, '#ff4f62'), ad=(1, '#4a7df0'), sm=(1, '#5fc8f5'))  # 重ねる 順
MAP = json.loads(re.search(r'const MAP = (.*?);\n', open(B0 + 'map.part.js').read()).group(1))
P = lambda q: [((180 + 31.11 * e + 30) * Z, (172 + 15.55 * s + 8) * Z - 22) for e, s in q]
def hana(k, base, W=50):
    m = Image.new('L', base.size); d = ImageDraw.Draw(m)
    for q in MAP[k]: d.polygon(P(q), fill=255)
    m = Image.fromarray(np.minimum(np.array(m), np.array(base)[..., 3])); c = h(HANA[k][1])
    out = Image.new('RGBA', base.size, tuple(int(v * .75 + w * .25) for v, w in zip(c, (120, 205, 95))) + (0,)); out.putalpha(m.filter(ImageFilter.GaussianBlur(1)))
    r = random.Random(k); w = W * Z * (.42 if k in ('mc', 'ad', 'sm', 'lu') else .66 if k in ('be', 'nl') else .8 if k in ('ie', 'pt', 'at', 'ch') else 1)
    V = [tint(HANA[k][0], tuple(int(v * f + 255 * g) for v in c)) for f, g in ((1, 0), (.86, .14), (.95, 0))]
    V = [i.resize((int(w), int(i.height * w / i.width * .86)), L3) for i in V]; hh = V[0].height; A = np.array(m) > 0; pt = []; row = 0
    ys, xs = np.where(A)
    for y in np.arange(ys.min() + hh * .1, ys.max() + hh * .3, hh * .5):
        row += 1
        for x in np.arange(xs.min() - w * .3 + (row % 2) * w * .4, xs.max() + w * .3, w * .8):
            X = x + r.uniform(-.1, .1) * w; Y = y + r.uniform(-.08, .08) * hh
            T = [(X + dx * w * .4, Y + dy * hh) for dx, dy in ((-1, 0), (1, 0), (0, -.32), (0, .3), (0, 0))]  # 国から はみ出さないか
            if sum(0 <= int(v) < A.shape[0] and 0 <= int(u) < A.shape[1] and A[int(v), int(u)] for u, v in T) >= 2: pt.append((Y, X))
    L = Image.new('RGBA', base.size, (0, 0, 0, 0)); put = lambda i, X, Y: L.alpha_composite(i, (max(0, int(X - w / 2)), max(0, int(Y - hh * .55))))
    for Y, X in sorted(pt):
        i = V[r.choice((0, 0, 1, 2))]; put(i if r.random() < .5 else i.transpose(0), X, Y)
    for _ in range(25):  # あいた 所を うめる
        D = ndi.distance_transform_edt(np.pad(A & (np.array(L)[..., 3] < 60), 1))[1:-1, 1:-1]
        if D.max() < 8 * Z / 3 * 1.6: break
        Y, X = np.unravel_index(D.argmax(), D.shape); put(V[0], X, Y)
    q = np.array(L); q[..., 3] = np.minimum(q[..., 3], np.array(m.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1)))); out.alpha_composite(saya(Image.fromarray(q), 1.38, 1.12)); return out
def awa(i, c):
    """きしの 白い なみ"""
    a = i.getchannel('A'); b = Image.new('L', i.size); b.paste(a, (0, round(1.6 * Z))); b = Image.fromarray(np.maximum(np.array(a), np.array(b))); o = Image.new('RGBA', i.size, c + (0,))
    s = b.filter(ImageFilter.GaussianBlur(2.6 * Z)); o.putalpha(Image.fromarray(np.maximum(np.array(s), np.array(b)))); o.alpha_composite(i); return o
def chizu():
    base = Image.open(B0 + 'sprites/i_m0.png').convert('RGBA'); at = {}; night = lambda i: saya(yoru(i, (.70, .62, .92)), 1.2, 1.05)
    def out(n, i, full=None):
        x0, y0, x1, y1 = full or i.getchannel('A').point(lambda v: 255 * (v > 4)).getbbox(); at[n] = [round(v, 2) for v in (x0 / Z - 30, y0 / Z - 8, (x1 - x0) / Z, (y1 - y0) / Z)]
        return (x0, y0, x1, y1)
    # 夜の なみは 色が ちがうので、なみを つける 前に 夜の 色に する
    a, b = awa(base, (255, 255, 255)), awa(night(base), (143, 150, 224)); bx = out('m0', a); save(a.crop(bx), K + 'm0', 78); save(b.crop(bx), K + 'm0_y', 74)
    for k in HANA: i = hana(k, base); bx = out(k, i); i = i.crop(bx); save(i, K + 'm_' + k, 78); save(night(i), K + f'm_{k}_y', 74)
    open(ROOT + '/src/room/kikyu_basho.js', 'w').write('// 花の 地図の 絵の 場所 [x, y, はば, たかさ]。data/kikyu_art.py が 作る\nexport default ' + json.dumps(at) + ';\n')

# ---- 気球 ---- 180x260 の わくの (90,130) が まん中。その 208めもり四方（左 -104、上 -106）を 512px に する
KIKYU = dict(ushi='item_es_4', pot='item_gb_4', hitsuji='item_ie_4', fusha='item_nl_4', choco='item_be_4', lion='item_lu_2', sausage='item_de_4', tou='item_sm_2', yuki='item_ad_2', racer='item_mc_2', gondola='item_it_4', tram='item_pt_4', violin='item_at_4')
def kiru(f, id_, n):
    q = lambda i, s: i.crop((-56, 96, 776, 928)).resize((s, s), L3); save(q(f, 512), OUT + id_, 84); save(q(n, 400), K + id_ + '_y', 80)
def kikyu():
    k = 197 * 4 / 1098
    for src, id_ in KIKYU.items():
        u = moto(src); u = u.resize((int(u.width * k), int(u.height * k)), L3); f = Image.new('RGBA', (720, 1040)); f.paste(u, (int(360 - 418 * k), int(228 * 4 - 1177 * k)), u); f = saya(f, 1.12, 1.04)
        kiru(f, id_, saya(yoru(f, (.6, .55, .85), rad(f.size, 360, 470, 350, 440), .9), 1.25, 1))
    f = Image.new('RGBA', (720, 1040)); i = bb(moto('alps')); i = saya(i.resize((690, int(690 * i.height / i.width)), L3), 1.12, 1.06); f.paste(i, (15, 630 - i.height), i); kiru(f, 'item_ch_4', yoru(f, (.68, .64, .94)))
def oshiro():
    c = moto('oshiro'); x = np.array(c).astype(np.float32); q = x[715:826, 370:432]; m = np.clip(((q[..., 0] - q[..., 2]) / np.maximum(q[..., 0], 1) - .33) / .12, 0, 1)[..., None]
    q[..., :3] = q[..., :3] * (1 - m) + np.minimum(255, q[..., :1] * np.array([1.62, .42, .40])) * m; x[715:826, 370:432] = q; c = saya(Image.fromarray(x.astype(np.uint8)), 1.18, 1.05)  # とびらは 赤
    z = np.array(c).astype(np.float32); w = np.clip((z[..., 0] - 215) / 20, 0, 1) * np.clip((z[..., 0] - z[..., 2] - 75) / 30, 0, 1); w[:440] = 0; w[830:] = 0; W = Image.fromarray((w * 255).astype(np.uint8)); hal = np.array(W.filter(ImageFilter.GaussianBlur(16))).astype(np.float32) / 255 * 1.6
    n = hikari(yoru(c, (.62, .6, .88), np.clip(rad(c.size, 512, 500, 520, 520) * .95 + hal * 1.3 + np.array(W) / 255, 0, 1), .97), 512, 620, 430, 420, (255, 150, 50), .22)
    f = saya(moto('fukuro'), 1.32, 1.08); fn = hikari(yoru(f, (.8, .68, .8), rad(f.size, 592, 600, 560, 640) ** .7, 1.0), 592, 720, 380, 470, (255, 170, 60), .42)
    for i, p in ((c, 'oshiro'), (n, 'oshiro_y'), (f, 'fukuro'), (fn, 'fukuro_y')): save(i.resize((512, 512), L3), K + p, 84)
    t = Image.new('RGBA', (1024, 1900), (0, 0, 0, 0)); g = f.resize((1126, 1126), L3); d = ImageDraw.Draw(t); gx = 512 - int(592 * 1.1)  # 景品の 絵: お城と 気球を 1まいに
    H = [(gx + 575 * 1.1, 1010), (gx + 493 * 1.1, 1010), (gx + 694 * 1.1, 1010), (gx + 610 * 1.1, 1015)]; R = [(487, 1031), (282, 1148), (742, 1148), (537, 1259)]
    for p, q in zip(H, R): d.line(p + q, fill='#5a3620', width=15)
    for p, q in zip(H, R): d.line(p + q, fill='#d8a868', width=8)
    t.alpha_composite(c, (0, 876)); [d.line(p + q, fill='#d8a868', width=8) for p, q in list(zip(H, R))[1:]]; t.paste(g, (gx, -30), g)
    t = bb(t, 10); t = t.resize((round(t.width * 504 / t.height), 504), L3); o = Image.new('RGBA', (512, 512)); o.paste(t, ((512 - t.width) // 2, 4)); save(o, OUT + 'house_22', 86)

# ---- けしき ----
HATA = 'no#d8303c,#fff,#2a4a9a se#2f6fc0,#ffcf33 fi#fff,#2f5fb0 dk#d8303c,#fff is#2f5fc0,#fff,#d8303c ee#3f8fe0,#3a3438,#fff lv#b02f45,#fff lt#ffcf33,#1f8f4a,#d8303c pl#fff,#e0405c cz#fff,#e0303c,#2f5fb0 sk#fff,#2f5fb0,#e0303c hu#d8303c,#fff,#1f8f4a si#fff,#2f5fc0,#d8303c hr#d8303c,#fff,#2f4fa0 rs#d8303c,#2f5fa0,#fff me#d8303c,#ffcf33 al#d8303c,#3a3438 mk#d8303c,#ffd84f bg#fff,#1f9d6a,#d8303c ro#2f4fa0,#ffcf33,#d8303c gr#3f7fd0,#fff md#2f5fc0,#ffcf33,#d8303c mt#fff,#d8303c cy#fff,#ff9a3c li#2f4fa0,#d8303c ba#2f4fa0,#ffcf33 xk#2f5fc0,#ffcf33 va#ffe04a,#fff ru#fff,#2f5fb0,#d8303c ua#3f8fe0,#ffd83a by#d8303c,#2f9d4a,#fff ge#fff,#d8303c am#d8303c,#2f5fb0,#ffa033 az#3fa0d8,#d8303c,#2f9d5a'
def keshiki():
    T = bb(moto('tooku')); a = np.array(T).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx = a[..., :3].max(-1); sat = (mx - a[..., :3].min(-1)) / np.maximum(mx, 1)
    top = np.arange(a.shape[0])[:, None] < a.shape[0] * .72; m = (sat > .17) & (mx > 50) & top; mid = np.arange(a.shape[1])[None, :] > a.shape[1] * .5
    fl = [x for x in HATA.split(' ') if not x.startswith('cy')]; w = 72; hh = round(w * a.shape[0] / a.shape[1]); sheet = [Image.new('RGBA', (w * 6, hh * 6)) for _ in (0, 1)]
    for n, x in enumerate(fl):
        C = [h(c if len(c) == 7 else '#' + ''.join(q * 2 for q in c[1:])) for c in x[2:].split(',')]; y = a.copy()
        for M_, ref, j in ((m & (r == mx) & (g < .62 * r) & (b < .6 * r), 228, 0), (m & (g == mx), 158, 1), (m & (b == mx), 186, 2)):
            for half in (0, 1):
                k = M_ & (mid if half else ~mid); c = C[j] if len(C) > 2 else C[(j + half) % 2]; l = (mx / ref)[..., None]; t = np.array(c) * np.clip(l, 0, 1) ** .9; t = t + (255 - t) * np.clip((l - 1) * 1.1, 0, .6); y[k, :3] = t[k]
        i = Image.fromarray(y.clip(0, 255).astype(np.uint8)).resize((w, hh), L3)
        for s, j in zip(sheet, (i, yoru(i, (.8, .7, .8), rad(i.size, w * .5, w * .58, w * .58, w * .77), .9))): s.paste(j, (n % 6 * w, n // 6 * hh))
    save(sheet[0], K + 'tooku', 86); save(sheet[1], K + 'tooku_y', 86); print('遠くの気球の 順（kikyu.js の HOKA）:', ' '.join(x[:2] for x in fl), 'たて/よこ', hh / w)
    y = moto('yotto'); w = y.width // 3
    for n in range(3): i = saya(bb(y.crop((n * w, 0, (n + 1) * w, y.height))), 1.4, 1.06); i = i.resize((150, int(150 * i.height / i.width)), L3); save(i, K + f'yo{n}'); save(yoru(i, (.6, .56, .86), rad(i.size, 75, 63, 86, 75), .35), K + f'yo{n}_y'); print('ヨット', n, i.height / i.width)
    c = moto('kumo')
    for n in range(4): i = bb(c.crop((n % 2 * 512, n // 2 * 512, n % 2 * 512 + 512, n // 2 * 512 + 512))); i = i.resize((300, int(300 * i.height / i.width)), L3); save(i, K + f'ku{n}', 76); save(yoru(i, (.56, .52, .84)), K + f'ku{n}_y', 76); print('雲', n, i.height / i.width)
chizu(); kikyu(); oshiro(); keshiki()
