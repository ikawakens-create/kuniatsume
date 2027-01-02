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

WEAK = {**{'furn_%d' % n: .12 for n in range(121, 129)}, **{i: .12 for i in 'furn_bw_1 furn_tz_1 furn_ke_2 item_ke_1 item_za_2 item_ug_2 item_zm_2 item_zw_2 item_na_2 item_bd_1 item_az_1 item_mt_1 item_pk_1 item_mw_1 item_ls_1 item_bi_1 item_kn_1 item_vc_1 item_sl_1 item_ba_1 item_by_1 item_am_1 item_sz_1 item_xk_1 item_dj_1 item_er_1 item_sr_1 item_gw_1 item_ss_1 item_bt_2 item_va_2 item_lr_2 item_cy_1 item_cn_2 item_kr_2 item_tw_1 item_th_1 item_sg_2 item_id_3 item_np_1 item_ma_2 item_et_3 item_gr_2 item_ca_3 item_au_2 item_mn_2 item_dm_2 item_dm_3 item_jp_4 item_it_5 item_tr_5 item_mx_4 item_eg_4 item_jp_5 item_br_4 item_gb_5 item_fr_4 item_cn_4 item_cn_5 item_th_4 item_id_4 item_za_4 item_nz_4 item_tr_6 item_no_4 item_lt_2 item_ch_5 item_ph_4 item_de_5 item_se_4 item_kr_4 item_es_3 item_vn_3 item_gb_6 item_ru_4 item_et_4 item_be_2 item_at_2 item_sn_2 item_ca_4 item_pt_5 item_pl_2 item_sa_3 item_us_4 item_jm_2 item_ar_4 item_au_4 item_fj_2 item_ae_5 item_ir_3 item_ma_4 item_fr_5 item_br_5 item_de_3 item_ch_3 item_gr_4 item_nl_5 item_vn_4 item_ph_5 item_om_3 item_sa_5 item_is_2 item_gt_2 item_pa_2 item_na_3 item_br_6 item_jp_6 item_cn_6 item_mn_4 item_de_6 item_fr_6 item_mx_5 item_es_5 item_gb_7 item_bo_3 item_gh_2 item_no_5 item_no_6 item_se_5 item_fi_3 item_fi_4'.split()}}  # もりの パンやさん・サファリ・名所と名産：もとの 絵の 色を のこす（ふつうは .5）

# みずべの 地面の 手前の ふち（1024x1024 の 絵の 中の 場所。左の はしから 右の はしへ）
MIZUBE_FUCHI = [(60, 606), (98, 625), (130, 633), (150, 645), (163, 662), (172, 680), (190, 704), (212, 718), (238, 730), (262, 752), (308, 773), (340, 789), (372, 793), (408, 791), (440, 811), (470, 829), (512, 845), (560, 834), (602, 816), (647, 791), (688, 763), (762, 736), (803, 706), (858, 681), (870, 661), (912, 641), (965, 606)]
def mizube(im):
    """すいしょうの みずべ（furn_bw_1）。土の 台の よこの 面を 切る（ゆかの 上に 板が のって 見えない ように、地面に そのまま つなげる）"""
    S = 4; m = Image.new('L', (1024 * S, 1024 * S)); ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in [(0, 0), (0, 606), *MIZUBE_FUCHI, (1024, 606), (1024, 0)]], fill=255)
    im = im.convert('RGBA'); a = np.minimum(np.array(im)[..., 3], np.array(m.resize((1024, 1024), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1)))); im.putalpha(Image.fromarray(a)); return im

MEERKAT_KARADA = [(0, 0), (1024, 0), (1024, 610), (731, 610), (730, 650), (739, 680), (761, 704), (791, 734), (810, 765), (807, 800), (752, 836), (700, 830), (420, 830), (294, 742), (296, 733), (330, 710), (343, 690), (330, 668), (312, 650), (302, 625), (302, 610), (0, 610)]  # 3びきの からだ（1024x1024 の 絵の 中）
def meerkat(im):
    """ミーアキャットの かぞく（item_na_2）。砂の 山が 広くて 体が 小さく なるので、足もとの まわりだけ のこして、ゆかへ なめらかに ぼかす"""
    Y, X = np.mgrid[0:1024, 0:1024]; u, v = (X - 556) / 312, (Y - 772) / 100; t = np.arctan2(v, u)
    suna = np.clip((1 - np.hypot(u, v) / (1 + .03 * np.sin(5 * t) + .02 * np.sin(8 * t + 1))) / .3, 0, 1)
    m = Image.new('L', (1024, 1024)); ImageDraw.Draw(m).polygon(MEERKAT_KARADA, fill=255); karada = np.array(m.filter(ImageFilter.GaussianBlur(1))) / 255
    a = np.array(im.convert('RGBA')); a[..., 3] = (a[..., 3] * np.maximum(suna, karada)).astype(np.uint8); return Image.fromarray(a)

def safari_eda(im):
    """サファリの 天井の アカシアの えだ（wall_50_eda.webp）。どこに つるしても ひもが えだに 付く ように、えだの 下の 線を まっすぐに そろえる"""
    a = np.array(im.convert('RGBA')).astype(float); a[..., :3] *= a[..., 3:] / 255; h, w = a.shape[:2]; xs = np.arange(w)
    s = np.interp(xs, [250, 400, 600, 700, 850, 950, 1030, 1200], [382, 382, 388, 387, 378, 371, 377, 379]); s = np.convolve(np.pad(s, 40, 'edge'), np.ones(81) / 81, 'valid')
    Y = (np.arange(h)[:, None] + (s - 380)[None]).clip(0, h - 1.001); y = Y.astype(int); f = (Y - y)[..., None]; a = a[y, xs[None]] * (1 - f) + a[y + 1, xs[None]] * f
    a[..., :3] /= np.maximum(a[..., 3:], 1) / 255; a[a[..., 3] < 8] = 0
    return Image.fromarray(a.clip(0, 255).astype(np.uint8)).crop((40, 196, 1456, 408)).resize((944, 141), Image.LANCZOS)

def safari_kabe(im):
    """キリマンジャロの かべがみ（wall_50。昼も 夜も 同じ 切りかた）。地面が 広いと 角で 折れて 坂に 見えるので、下を 切る。
    右の かべは ななめに はるので、太陽と 月を ぎゃくに ゆがめて、部屋で まんまるに 見せる（ふちは なめらかに 元の 絵へ）"""
    w, h = im.size; im = im.convert('RGB').crop((0, round(h * .062), w, round(h * .062) + round(w * 495 / 1440))).resize((1440, 495), Image.LANCZOS)
    X, Y = np.meshgrid(np.arange(1440.), np.arange(495.)); dx, dy = X - 1090, Y - 223; t = np.clip((130 - np.hypot(dx, dy)) / 60, 0, 1); t = t * t * (3 - 2 * t)
    sx, sy = X + (dx * .82 - dx) * t, Y + (dy * 1.18 + dx * .41 - dy) * t; o = np.array(im).astype(float); x0, y0 = sx.astype(int).clip(0, 1438), sy.astype(int).clip(0, 493); fx, fy = (sx - x0)[..., None], (sy - y0)[..., None]
    a = (o[y0, x0] * (1 - fx) + o[y0, x0 + 1] * fx) * (1 - fy) + (o[y0 + 1, x0] * (1 - fx) + o[y0 + 1, x0 + 1] * fx) * fy
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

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
SUISHOU = [[(531, 762), (529, 737), (541, 733), (560, 750), (566, 712), (596, 695), (614, 722), (611, 746), (633, 736), (636, 758), (612, 780), (586, 797), (558, 782)], [(150, 578), (165, 568), (174, 572), (173, 540), (190, 517), (216, 545), (217, 568), (237, 556), (243, 575), (228, 598), (208, 602), (182, 610), (160, 604)]]  # みずべの 水晶（1024x1024 の 絵の 中）
def hikari(im, pid):
    """よるも 暗く しない 所（水晶・かまどの 火・豆電球）だけの 絵。id_hikari.webp に する"""
    a = np.array(im).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]; H, W = r.shape; m = Image.new('L', (W, H)); d = ImageDraw.Draw(m)
    ys, xs = np.where(a[..., 3] > 10); x0, y0, k = xs.min(), ys.min(), xs.max() + 1 - xs.min()
    if pid == 'furn_bw_1':  # 水晶と 水
        blue = (b > 95) & (b - r > 22) & (b - g > -8); m = np.array(Image.fromarray((blue * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(3)))
    elif pid == 'furn_tz_1':  # ヘッドライト
        for u, v in ((.75, .709), (.924, .629)): d.ellipse((x0 + (u - .021) * k, y0 + (v - .026) * k, x0 + (u + .021) * k, y0 + (v + .026) * k), fill=255)
        m = np.array(m)
    elif pid == 'furn_ke_2':  # 電球の まわりの ビーズほど 明るく
        Y, X = np.mgrid[0:H, 0:W]; m = (np.clip(1.15 - np.hypot((X - x0) / k - .5, ((Y - y0) / k - 1.04) * .8) / .62, 0, 1) * 255).astype(np.uint8)
    elif pid == 'furn_121':
        blue = (b > 125) & (b - r > 28) & (b - g > -6); blue[y0 + int(k * .68):] = False
        d.polygon([(x0 + u * k, y0 + v * k) for u, v in KAMADO_KUCHI], fill=255); m = np.array(m) | np.array(Image.fromarray((blue * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7)))
    elif pid == 'furn_124':
        d.polygon([(x0 + u * k, y0 + v * k) for u, v in HACHI_KUCHI], fill=255); m = np.array(m)
    else:
        m = np.array(m)
        for u, v in MAME:
            Y, X = np.ogrid[0:H, 0:W]; m |= ((np.hypot(X - x0 - u * k, Y - y0 - v * k) < k * .021) * 255).astype(np.uint8)
    out = a.astype(np.uint8).copy(); out[..., 3] = np.minimum(out[..., 3], np.array(Image.fromarray(m).filter(ImageFilter.GaussianBlur(.8))))
    if pid == 'furn_bw_1':  # 水は 水晶より 少し 暗く して、月を うつす
        Y, X = np.mgrid[0:H, 0:W]; u, v = (X - x0) / k, (Y - y0) / k; s = Image.new('L', (W, H)); e = ImageDraw.Draw(s)
        for l in SUISHOU: e.polygon([(x0 + (x - 75) / 875 * k, y0 + (y - 203) / 875 * k) for x, y in l], fill=255)
        suishou = np.array(s.filter(ImageFilter.GaussianBlur(1)))[..., None] / 255.; q = out[..., :3].astype(float); q *= suishou + (1 - suishou) * np.array([.62, .74, .9])
        t = np.zeros((H, W))
        for cu, cv, rx, ry, o in ((.4, .535, .075, .027, 1), (.395, .578, .062, .0055, .75), (.405, .6, .04, .0045, .55)): t = np.maximum(t, o * np.clip((1.08 - np.hypot((u - cu) / rx, (v - cv) / ry)) / .16, 0, 1))
        out[..., :3] = (q * (1 - t[..., None]) + np.array([255, 246, 210]) * t[..., None]).clip(0, 255).astype(np.uint8)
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

def ki_no_ana(im, src):
    """左の 太い 木に、フクロウの 木の 穴を うつす。絵（panya_ana・panya_fukuro.jpg）の 穴は きのこに かくれる 高さなので、同じ 幹の 上へ 動かす。
    まわりの 色の ちがいを 中へ なめらかに 広げて、つぎ目を けす。返すのは 空の 穴の 絵、フクロウだけの 絵（色・こさ）、穴の 中の はんい"""
    k, (sx, sy), (tx, ty), (rx, ry) = .86, (197, 288), (211, 148), (34, 55)  # 大きさ、もとの 中心、うつす 中心、切りぬく はんい（うつした あと）
    yomu = lambda n: Image.open(os.path.join(src, n + '.jpg')).convert('RGB'); w, h = im.size
    utsusu = lambda p, z, cx, cy, x, y: np.array(p.transform((w, h), Image.AFFINE, (1 / z, 0, cx - x / z, 0, 1 / z, cy - y / z), Image.BICUBIC)).astype(float)
    a = np.array(im.convert('RGB')).astype(float); ana = utsusu(yomu('panya_ana'), k, sx, sy, tx, ty)
    y, x = np.mgrid[0:h, 0:w]; d = (np.abs((x - tx + (y - ty) * .08) / rx) ** 2.3 + np.abs((y - ty) / ry) ** 2.3) ** (1 / 2.3); m = d < 1
    s = (slice(ty - 80, ty + 80), slice(tx - 60, tx + 60))
    boke = lambda v: np.stack([np.array(Image.fromarray(v[..., c].clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(float) for c in range(3)], -1)
    q = (boke(a) - boke(ana))[s]; q = np.clip(q.mean(-1, keepdims=True) + (q - q.mean(-1, keepdims=True)) * .7, -20, 20)  # 色むらに ならないよう、直しは ひかえめ
    f = q.copy(); n = m[s]; f[n] = q[~n & (d[s] < 1.12)].mean(0)
    for _ in range(2500):
        g = (np.roll(f, 1, 0) + np.roll(f, -1, 0) + np.roll(f, 1, 1) + np.roll(f, -1, 1)) / 4; f[n] = g[n]
    kage = np.clip((ana[s].mean(-1, keepdims=True) - 45) / 50, .15, 1)  # 穴の 中の 暗い 所は、色を かえない
    t = np.clip((1.04 - d[s]) / .16, 0, 1)[..., None]; a[s] = a[s] * (1 - t) + (ana[s] + f * kage) * t
    fz = 1.02; fuku = utsusu(yomu('panya_fukuro'), fz, 195, 304, tx - 2, ty + 11)  # フクロウは 小さく 見えるので、穴の 中で 少し 大きく
    o = np.clip((1 - np.hypot((x - tx + 2) / 27, (y - ty - 12) / 41)) / .1, 0, 1); hada = np.clip((fuku.max(-1) - 62) / 26, 0, 1) * np.clip((ty + 47 - y) / 3, 0, 1)  # 足の 下の 木の 皮は うつさない
    kurai = np.zeros((h, w)); kurai[s] = np.clip((75 - boke(ana)[s].mean(-1)) / 25, 0, 1) * t[..., 0]  # 穴の 中（昼に 白っぽく ならないよう、あとで 暗くする）
    return tuple(Image.fromarray(v.clip(0, 255).astype(np.uint8)) for v in (a, np.dstack([fuku, o * hada * 255]), kurai * 255))

def mori_kabe(im, src):
    """ふかい もりの かべがみ（wall_49）。地面が 広いと、角で 折れて 坂に 見えるので、下を 切って 木を 少し のばす。主役の 木が 目立つ ように、幹の こい 茶色を うすい もやで やわらげる。夜の 絵（月）も ここで 作る"""
    im, fuku, kurai = ki_no_ana(im, src); fuku, kurai = (np.array(v.crop((0, 0, 1493, 455)).resize((1440, 495), Image.LANCZOS)).astype(float) for v in (fuku, kurai))
    a = np.array(im.convert('RGB').crop((0, 0, 1493, 455)).resize((1440, 495), Image.LANCZOS)).astype(float)
    lum = a @ np.array([.3, .59, .11]); dark = np.clip((150 - lum) / 110, 0, 1)[..., None]; y, x = np.mgrid[0:495, 0:1440]
    b = 255 * (a / 255) ** .72; g = b.mean(-1, keepdims=True); b = g + (b - g) * 1.22  # 明るい 朝の 森
    asa = (np.exp(-((x - 720) / 420) ** 2 - ((y - 190) / 300) ** 2) * .2)[..., None]  # まん中から さす 朝の 光
    day = b * (1 - .06 - .26 * dark) + np.array([214, 238, 178.]) * (.06 + .26 * dark); day = day * (1 - asa) + np.array([255, 250, 214.]) * asa
    t = lum[..., None] / 255; n = np.array([14, 26, 58.]) * (1 - t) + np.array([92, 140, 178.]) * t ** 1.15 + a * np.array([.04, .1, .08])
    # 月は 左の 大きな 木の えだの 下。ななめの かべに はったとき まるく 見える 形で、木の うしろに かくす
    u, v = (x - 300) * .7, y - 160 - (x - 300) * .35; d = np.hypot(u, v); k = Image.new('L', (1440, 495)); p = ImageDraw.Draw(k)
    p.polygon([(120, 495), (150, 240), (180, 0), (265, 0), (258, 133), (322, 100), (333, 0), (440, 0), (440, 72), (375, 101), (330, 107), (300, 128), (258, 175), (244, 210), (228, 330), (215, 495)], fill=255)  # 大きな 木
    sora = 1 - np.array(k.filter(ImageFilter.GaussianBlur(1))) / 255.
    n += (np.exp(-(d / 90) ** 2) * (.2 + .5 * sora))[..., None] * np.array([84, 86, 60.])
    m = (np.clip(31 - d, 0, 1.5) / 1.5 * sora)[..., None]; ana = sum(np.clip((r - np.hypot(u - p0, v - q0)) / 2, 0, 1) for p0, q0, r in ((-7, -7, 6), (11, 4, 8), (-4, 14, 5)))[..., None]
    n = n * (1 - m) + (np.array([255, 246, 204.]) - ana * np.array([22, 22, 26.])) * m
    day = day * (1 - .36 * kurai[..., None] / 255)
    k = fuku[..., 3:] / 255; n = n * (1 - k) + (fuku[..., :3] * np.array([.74, .78, .92]) + 6) * k  # 夜だけ 顔を 出す フクロウ
    return [Image.fromarray(v.clip(0, 255).astype(np.uint8)) for v in (day, n)]

def tsuchi(im, ue=(170, 122, 80), shita=(112, 76, 50), koko=(620, 90)):
    """ゆかの 手前の 土の ふち（floor_28_tsuchi.webp・floor_29_tsuchi.webp）。ue・shita = 土の 上と 下の 色、koko = 草を とる 所。草は こみちの 絵から とり、土は 絵の 色に あわせて ぬる"""
    W, H = 1200, 90; r = np.random.default_rng(8); S = 3
    noise = lambda w, h: np.array(Image.fromarray((r.random((h, w)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(float) / 255 - .5
    y = np.linspace(0, 1, H)[:, None, None]; a = np.array(ue, float) * (1 - y) + np.array(shita, float) * y
    a = a * (1 + (noise(40, 5) * .22 + noise(120, 9) * .16 + noise(400, 30) * .1)[..., None])
    e = Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((W * S, H * S), Image.LANCZOS); d = ImageDraw.Draw(e)
    for _ in range(26):  # 小石
        x, v, w = r.random() * W, 48 + r.random() * 34, 5 + r.random() * 8; h = w * (.6 + r.random() * .2); c = np.array([176, 158, 136]) * (.85 + r.random() * .25); q = lambda k, dx=0, dy=0: tuple(S * z for z in (x - w * k + dx, v - h * k + dy, x + w * k + dx, v + h * k + dy))
        d.ellipse(q(1), fill=tuple(int(z * .72) for z in c), outline=(78, 54, 38), width=3); d.ellipse(q(.72, -w * .12, -h * .16), fill=tuple(int(z) for z in c))
    for _ in range(12):  # ほそい 根
        x, v = r.random() * W, 30 + r.random() * 14; l = [(x * S, v * S)]
        for _ in range(6):
            x += 7 + r.random() * 6; v += r.random() * 7 - 1; l.append((x * S, v * S))
        d.line(l, fill=(126, 88, 58), width=5, joint='curve')
    e = e.filter(ImageFilter.GaussianBlur(1.6)).resize((W, H), Image.LANCZOS)
    g = im.convert('RGB').crop((koko[0], koko[1], koko[0] + 380, koko[1] + 90)); kusa = Image.new('RGB', (W, H))
    for n in range(4):
        kusa.paste(g if n % 2 == 0 else g.transpose(Image.FLIP_LEFT_RIGHT), (n * 380, 0))
    m, o = Image.new('L', (W * S, H * S)), Image.new('L', (W * S, H * S))
    for x in range(-6, W + 6, 5):  # 草の 先が たれる
        b = 21 + 5 * np.sin(x / 47) + 4 * np.sin(x / 19 + 1); l, s, w = 9 + r.random() * 15, (r.random() - .5) * 12, 3 + r.random() * 2.5
        for k, t in ((o, 1), (m, 0)):
            ImageDraw.Draw(k).polygon([(z * S, q * S) for z, q in ((x - w - t, 0), (x + w + t, 0), (x + w + t, b), (x + s + w * .4, b + l * .6), (x + s, b + l + t * 1.5), (x + s - w * .5 - t, b + l * .55), (x - w - t, b))], fill=255)
    m, o = (k.resize((W, H), Image.LANCZOS) for k in (m, o)); kage = Image.fromarray((np.roll(np.array(o.filter(ImageFilter.GaussianBlur(4))), 5, 0) * .45).astype(np.uint8))
    e.paste((70, 46, 32), (0, 0), kage); e.paste((74, 98, 50), (0, 0), o); e.paste(kusa, (0, 0), m)
    return e

def maru(im):
    """丸まった ハリネズミ（furn_125_maru.webp）。ころがしても 地面から うかない ように、まんまるに そろえて いっぱいに 入れる"""
    c, _ = F.trim(F.remove_bg(im)); return F.normalize_color(c.resize((250, 250), Image.LANCZOS), TARGET, WEAK['furn_125'])

def main(src):
    os.makedirs(OUT, exist_ok=True)
    rows = list(csv.reader(open(os.path.join(D, 'art_list.csv'), encoding='utf-8')))[1:]
    files = {os.path.splitext(f)[0]: f for f in os.listdir(src)}
    known = {r[0] for r in rows if r}
    for r in rows:
        if not r or r[0] not in files:
            continue
        stem, pid, size, center = (x.strip() for x in (r + [''])[:4])
        im = moto = Image.open(os.path.join(src, files[stem]))
        if size == 'K':  # けしきの かべがみ。よこ いっぱいで、上の あまりを 切る
            if pid == 'wall_49':
                im, yoru = mori_kabe(im, src); yoru.save(os.path.join(OUT, pid + '_yoru.webp'), quality=88, method=6)
            if pid == 'wall_50':
                im = safari_kabe(im); safari_kabe(Image.open(os.path.join(src, 'safari_kabe_yoru.jpg'))).save(os.path.join(OUT, pid + '_yoru.webp'), quality=88, method=6)
            if pid == 'wall_48':
                im = kodomo_wall(im)
            im = im.convert('RGB'); h = round(im.width * 495 / 1440)
            im = im.crop((0, im.height - h, im.width, im.height)).resize((1440, 495), Image.LANCZOS)
        elif size == 'O':  # ゆか ぜんたいの 1まい絵
            if pid == 'floor_27':  # まわりに うつった となりの マットを 切り、3まいx3まいだけに する
                im = ImageEnhance.Color(im.convert('RGB').crop((47, 47, 978, 978))).enhance(1.45)
            if pid == 'floor_28':
                tsuchi(im).save(os.path.join(OUT, 'floor_28_tsuchi.webp'), quality=88, method=6)
                im = im.crop((8, 8, 1016, 1016))
            if pid == 'floor_29':  # 赤い 土と 金色の 草
                tsuchi(im.convert('RGB').resize((1024, 1024), Image.LANCZOS), (196, 118, 78), (134, 74, 48), (420, 340)).save(os.path.join(OUT, 'floor_29_tsuchi.webp'), quality=88, method=6)
            im = im.convert('RGB').resize((768, 768), Image.LANCZOS)
        elif size == 'T':
            im = im.convert('RGB').resize((512, 512), Image.LANCZOS)
        else:
            if pid == 'furn_bw_1':
                im = mizube(im)
            if pid == 'item_na_2':
                im = meerkat(im)
            if pid == 'furn_122':
                im = kinoko_ten(im)
            c, foot = F.trim(F.remove_bg(im))
            if center == '全体' or size == 'L':
                foot = (c.width / 2, foot[1])
            im = F.place(F.normalize_color(c, TARGET, WEAK.get(pid, .5)), foot, size)
        if stem == 'safari_eda':  # 天井の はり
            safari_eda(moto).save(os.path.join(OUT, 'wall_50_eda.webp'), quality=90, method=6); print('ok', files[stem], '-> wall_50_eda'); continue
        if stem == 'panya_hari_maru':  # さわったときだけ 出る 絵
            maru(moto).save(os.path.join(OUT, 'furn_125_maru.webp'), quality=90, method=6); print('ok', files[stem], '-> furn_125_maru'); continue
        if stem == 'panya_hari_suwaru':  # 立つ 絵と 丸い 絵の 間に 出る、すわった 絵
            c, _ = F.trim(F.remove_bg(moto)); F.normalize_color(c.resize((round(c.width * 250 / c.height), 250), Image.LANCZOS), TARGET, WEAK[pid]).save(os.path.join(OUT, 'furn_125_suwaru.webp'), quality=90, method=6); print('ok', files[stem], '-> furn_125_suwaru'); continue
        im.save(os.path.join(OUT, pid + '.webp'), quality=88, method=6)
        if pid == 'furn_121':
            ha(im).save(os.path.join(OUT, 'wall_49_ha.webp'), quality=90, method=6)
        if pid in ('furn_121', 'furn_122', 'furn_124', 'furn_bw_1', 'furn_tz_1', 'furn_ke_2'):
            hikari(im, pid).save(os.path.join(OUT, pid + '_hikari.webp'), quality=88, method=6)
        print('ok', files[stem], '->', pid)
    for s in sorted(set(files) - known):
        if s not in ('panya_ana', 'panya_fukuro', 'safari_kabe_yoru'): print('art_list.csv に ありません:', files[s])  # これらは かべの 絵に 重ねる

if __name__ == '__main__':
    main(sys.argv[1])
