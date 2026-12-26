"""できあがった景品の絵を、ゲームに入れる（items/景品のid.webp を作る）

つかいかた:
  1. data/art_list.csv に「絵のファイル名, 景品のid, 大きさ, 中心」を1行たす
     中心は ふつう 空らん（足もとの中央で合わせる）。人形がならぶ絵など、ずれるときは「全体」と書く。
     かべがみ・ゆかは T（くりかえす もよう）、K（けしきの かべがみ。横長1まい）、O（ゆか ぜんたいの 1まい絵）。
     大きさL（横長の家具など）は、いつも絵の全体の中央で合わせる（足もとだと はしが切れるため）
  2. python3 data/add_art.py 絵のフォルダ
  3. npm run build

フォルダにある絵だけを作り直す。仕上げ（背景を消す・足もとをそろえる など）は prototypes/nano/finish_items.py と同じ。
色は、いつ足しても同じようにそろうよう、最初の4枚の平均（TARGET）に合わせる。
"""
import csv, os, sys
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '..', 'prototypes', 'nano'))
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
import numpy as np
import finish_items as F

TARGET = (73, 210)  # あざやかさ, 明るさ
OUT = os.path.join(D, '..', 'items')

def kodomo_wall(im):
    """おおきな こどもべや（wall_48）。そのまま はると らくがきが 家具に かくれ、左右の はしが 暗く にごるので、
    らくがきだけを 取り出して、むらの ない かべの 上の ほうへ 少し 小さく うつす。はば木は 高くする（おもちゃの 大きさから 見た かべ）"""
    a = np.array(im.convert('RGB').resize((1493, 640), Image.LANCZOS)).astype(float); H, W = 593, 1493  # H = はば木の 上の はし
    y, x = np.mgrid[0:H, 0:W]; u, v = np.minimum(x, 760) / 380 - 1, y / H * 2 - 1  # らくがきは 左の かべ だけ
    T = np.stack([u ** i * v ** j for i in range(6) for j in range(4)], -1).reshape(H * W, -1)
    wall = a[:H].reshape(H * W, 3); ok = np.ones((H, W), bool); ok[:, 760:] = False
    for x0, y0, x1, y1 in ((132, 395, 330, 588), (30, 450, 330, 588), (258, 235, 395, 588), (355, 375, 495, 588), (465, 345, 700, 588), (400, 150, 645, 345), (80, 230, 228, 318)):
        ok[y0:y1, x0:x1] = False
    ok = ok.ravel()
    for _ in range(6):  # らくがきの ない 所だけから、かべの 色の むらを きめる
        i = np.flatnonzero(ok)[::17]; base = T @ np.linalg.lstsq(T[i], wall[i], rcond=None)[0]; ok &= np.abs(wall - base).max(-1) < 9
    r = (wall / base).reshape(H, W, 3)
    soft = np.clip((np.abs(r - 1).max(-1, keepdims=True) - .02) / .03, 0, 1); r = 1 + (r - 1) * soft  # かべの ざらつきは のこさない
    r[:440, :78] = 1; r[588:, :110] = 1; r[540:, :62] = 1  # かべの はしの 暗い すじ
    r = r[145:H, 24:704]  # らくがきの ある 所（きょうりゅう・雲・おひさま・花・家）
    r = r ** 1.55  # かべの 影で うすく 見えるので、クレヨンの 色を こくする
    k, X, Y = .69, 16, 16  # 大きさと、1440x495 の 中の 場所
    size = (round(r.shape[1] * k), round(r.shape[0] * k))
    r = np.stack([np.array(Image.fromarray(r[..., c].astype(np.float32)).resize(size, Image.LANCZOS)) for c in range(3)], -1)
    edge = np.clip(np.minimum(np.arange(size[0]), np.arange(size[0])[::-1]) / 14, 0, 1)[None, :, None]; r = 1 + (r - 1) * edge
    out = np.zeros((495, 1440, 3)); t = np.linspace(0, 1, 495)[:, None, None]
    out[:] = np.array([190, 221, 238.]) * (1 - t) + np.array([215, 235, 243.]) * t
    out[Y:Y + size[1], X:X + size[0]] *= r
    board = Image.fromarray(a[595:, 300:1100].mean(1, keepdims=True).clip(0, 255).astype(np.uint8)).resize((1440, 76), Image.LANCZOS)
    out[-76:] = np.array(board) * np.array([1.06, 1.075, 1.09])
    out[-82:-76] *= np.linspace(1, .93, 6)[:, None, None]
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))

WEAK = {'furn_%d' % n: .12 for n in range(121, 129)}  # もりの パンやさん：もとの 絵の 色を のこす（ふつうは .5）

def kinoko_ten(im):
    """きのこの パンやさん（furn_122）。かさの 白っぽい 点は 毒きのこに 見えるので、まわりの 色で うめる"""
    a = np.array(im.convert('RGBA')).astype(float); rng = np.random.default_rng(1)
    for x, y, rx, ry, t in ((514, 194, 84, 54, -35), (622, 129, 20, 16, 0), (403, 226, 19, 16, 0), (413, 269, 19, 17, 0), (612, 258, 30, 25, -30), (966, 208, 68, 50, 32), (891, 302, 39, 37, 0), (1057, 235, 19, 19, 0), (1119, 343, 20, 18, 0), (246, 387, 53, 38, -20), (597, 533, 37, 25, 20), (1084, 507, 43, 43, 0), (1137, 481, 18, 23, 0)):
        cx, cy, rx, ry, t = 150 + x / 2, 130 + y / 2, rx / 2, ry / 2, np.radians(t); R = int(max(rx, ry)) + 8
        x0, y0 = int(cx) - R, int(cy) - R; q = a[y0:y0 + 2 * R, x0:x0 + 2 * R, :3]
        Y, X = np.mgrid[0:2 * R, 0:2 * R]; X = X + x0 - cx; Y = Y + y0 - cy
        d = np.hypot((X * np.cos(t) + Y * np.sin(t)) / rx, (Y * np.cos(t) - X * np.sin(t)) / ry); m = d < 1.05; f = q.copy(); f[m] = q[(d > 1.05) & (d < 1.3)].mean(0)
        for _ in range(900):  # ふちの 色を なめらかに 中へ のばす
            g = (np.roll(f, 1, 0) + np.roll(f, -1, 0) + np.roll(f, 1, 1) + np.roll(f, -1, 1)) / 4; f[m] = g[m]
        f[m] += rng.normal(0, 2.2, m.sum())[:, None]  # 紙の ざらつき
        w = np.clip((1.12 - d) / .1, 0, 1)[..., None]; q[:] = q * (1 - w) + f * w
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

KAMADO_KUCHI = [(0.362, 0.784), (0.362, 0.729), (0.374, 0.704), (0.397, 0.686), (0.426, 0.680), (0.455, 0.688), (0.477, 0.710), (0.494, 0.742), (0.498, 0.833), (0.461, 0.831), (0.452, 0.812), (0.426, 0.807), (0.407, 0.812), (0.390, 0.797)]  # 絵の 左上から、よこはばを 1と した 場所
MAME = [(.324, .465), (.047, .483), (.958, .487), (.408, .507), (.114, .51), (.502, .523), (.902, .535), (.732, .565), (.823, .566)]
HACHI_KUCHI = [(0.143, 0.951), (0.143, 0.838), (0.180, 0.762), (0.253, 0.720), (0.335, 0.720), (0.412, 0.768), (0.460, 0.869), (0.473, 0.991), (0.460, 1.122), (0.366, 1.204), (0.107, 1.143), (0.076, 1.037)]
def hikari(im, pid):
    """よるも 暗く しない 所（水晶・かまどの 火・豆電球）だけの 絵。id_hikari.webp に する"""
    a = np.array(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]; H, W = r.shape; m = Image.new('L', (W, H)); d = ImageDraw.Draw(m)
    ys, xs = np.where(a[..., 3] > 10); x0, y0, k = xs.min(), ys.min(), xs.max() + 1 - xs.min()
    if pid == 'furn_121':
        blue = (b > 125) & (b - r > 28) & (b - g > -6); blue[y0 + int(k * .68):] = False
        d.polygon([(x0 + u * k, y0 + v * k) for u, v in KAMADO_KUCHI], fill=255); m = np.array(m) | np.array(Image.fromarray((blue * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7)))
    elif pid == 'furn_124':
        d.polygon([(x0 + u * k, y0 + v * k) for u, v in HACHI_KUCHI], fill=255); m = np.array(m)
    else:
        m = np.array(m)
        for u, v in MAME:
            Y, X = np.ogrid[0:H, 0:W]; m |= ((np.hypot(X - x0 - u * k, Y - y0 - v * k) < k * .021) * 255).astype(np.uint8)
    out = a.astype(np.uint8).copy(); out[..., 3] = np.minimum(out[..., 3], np.array(Image.fromarray(m).filter(ImageFilter.GaussianBlur(.8))))
    return Image.fromarray(out)

def ha(im):
    """かべの 上の ふちに ならべる 葉の ふさ（wall_49_ha.webp）。パンがまの 木（furn_121）の 葉を、葉の 形の ふちで 2か所 切りぬく"""
    W, H, S = 124, 90, 4; out = Image.new('RGBA', (W * 2, H))
    for n, (cx, cy) in enumerate(((303, 185), (201, 132))):
        m = Image.new('L', (W * S, H * S)); e = Image.new('L', m.size); X, Y = W * S / 2, H * S / 2
        for img, g in ((e, 0), (m, 5)):  # e = 線の 外がわ、m = 葉の 内がわ
            r = np.random.default_rng(n + 4); d = ImageDraw.Draw(img); d.ellipse((X - 200, Y - 128, X + 200, Y + 128), fill=255)
            for i in range(24):
                a = (i + r.random() * .7) / 26 * 2 * np.pi; b = a + (r.random() - .5) * 1.1; l, w = 44 + r.random() * 16 - g, 19 - g * .8; x, y = X + np.cos(a) * 186, Y + np.sin(a) * 114
                q = [(-20 + (l + 20) * k, s * w * np.sin(np.pi * k ** .8) ** .7) for s, ks in ((-1, np.linspace(0, 1, 12)), (1, np.linspace(1, 0, 12))) for k in ks]  # 先の まるい 葉
                d.polygon([(x + u * np.cos(b) - v * np.sin(b), y + u * np.sin(b) + v * np.cos(b)) for u, v in q], fill=255)
        c = im.crop((cx - W // 2, cy - H // 2, cx - W // 2 + W, cy - H // 2 + H)); m, e = (k.resize((W, H), Image.LANCZOS) for k in (m, e))
        q = np.array(c.convert('RGB')).astype(int); q[q[..., 0] > q[..., 1] - 4] = (52, 96, 56); c = Image.fromarray(q.astype(np.uint8))  # えだの 茶色は 葉の 色に
        t = Image.new('RGBA', (W, H), (38, 58, 34, 255)); t.paste(c, (0, 0), m); t.putalpha(e); out.paste(t, (W * n, 0))
    return out

def mori_kabe(im):
    """ふかい もりの かべがみ（wall_49）。地面が 広いと、角で 折れて 坂に 見えるので、下を 切って 木を 少し のばす。主役の 木が 目立つ ように、幹の こい 茶色を うすい もやで やわらげる。夜の 絵（月）も ここで 作る"""
    a = np.array(im.convert('RGB').crop((0, 0, 1493, 455)).resize((1440, 495), Image.LANCZOS)).astype(float)
    lum = a @ np.array([.3, .59, .11]); dark = np.clip((150 - lum) / 110, 0, 1)[..., None]
    day = a * (1 - .25 - .24 * dark) + np.array([222, 240, 200.]) * (.25 + .24 * dark)
    t = lum[..., None] / 255; n = np.array([14, 26, 58.]) * (1 - t) + np.array([92, 140, 178.]) * t ** 1.15 + a * np.array([.04, .1, .08])
    y, x = np.mgrid[0:495, 0:1440]; d = np.hypot((x - 290) * .7, y - 205 - (x - 290) * .35)  # ななめの かべに はったとき まるく 見える ように
    sora = np.clip((np.array(Image.fromarray(lum.astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(float) - 88) / 14, 0, 1)  # 木の すきま
    n += (np.exp(-(d / 95) ** 2) * (.25 + .5 * sora))[..., None] * np.array([80, 84, 62.])
    m = (np.clip(37 - d, 0, 1.5) / 1.5 * sora)[..., None]; ana = sum(np.clip((r - np.hypot((x - 290) * .7 - u, y - 205 - (x - 290) * .35 - v)) / 2, 0, 1) for u, v, r in ((-10, -9, 8), (12, 6, 10), (-6, 16, 6)))[..., None]
    n = n * (1 - m) + (np.array([255, 246, 204.]) - ana * np.array([22, 22, 26.])) * m
    return [Image.fromarray(v.clip(0, 255).astype(np.uint8)) for v in (day, n)]

def main(src):
    os.makedirs(OUT, exist_ok=True)
    rows = list(csv.reader(open(os.path.join(D, 'art_list.csv'), encoding='utf-8')))[1:]
    files = {os.path.splitext(f)[0]: f for f in os.listdir(src)}
    known = {r[0] for r in rows if r}
    for r in rows:
        if not r or r[0] not in files:
            continue
        stem, pid, size, center = (x.strip() for x in (r + [''])[:4])
        im = Image.open(os.path.join(src, files[stem]))
        if size == 'K':  # けしきの かべがみ。よこ いっぱいで、上の あまりを 切る
            if pid == 'wall_49':
                im, yoru = mori_kabe(im); yoru.save(os.path.join(OUT, pid + '_yoru.webp'), quality=88, method=6)
            if pid == 'wall_48':
                im = kodomo_wall(im)
            im = im.convert('RGB'); h = round(im.width * 495 / 1440)
            im = im.crop((0, im.height - h, im.width, im.height)).resize((1440, 495), Image.LANCZOS)
        elif size == 'O':  # ゆか ぜんたいの 1まい絵
            if pid == 'floor_27':  # まわりに うつった となりの マットを 切り、3まいx3まいだけに する
                im = ImageEnhance.Color(im.convert('RGB').crop((47, 47, 978, 978))).enhance(1.45)
            if pid == 'floor_28':
                im = im.crop((8, 8, 1016, 1016))
            im = im.convert('RGB').resize((768, 768), Image.LANCZOS)
        elif size == 'T':
            im = im.convert('RGB').resize((512, 512), Image.LANCZOS)
        else:
            if pid == 'furn_122':
                im = kinoko_ten(im)
            c, foot = F.trim(F.remove_bg(im))
            if center == '全体' or size == 'L':
                foot = (c.width / 2, foot[1])
            im = F.place(F.normalize_color(c, TARGET, WEAK.get(pid, .5)), foot, size)
        im.save(os.path.join(OUT, pid + '.webp'), quality=88, method=6)
        if pid == 'furn_121':
            ha(im).save(os.path.join(OUT, 'wall_49_ha.webp'), quality=90, method=6)
        if pid in ('furn_121', 'furn_122', 'furn_124'):
            hikari(im, pid).save(os.path.join(OUT, pid + '_hikari.webp'), quality=88, method=6)
        print('ok', files[stem], '->', pid)
    for s in sorted(set(files) - known):
        print('art_list.csv に ありません:', files[s])

if __name__ == '__main__':
    main(sys.argv[1])
