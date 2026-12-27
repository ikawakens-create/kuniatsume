"""「アラビアンナイトの さばく」の絵を作る（items/ と items/arabian/、src/room/arabian_basho.js）

つかいかた: python3 data/arabian_art.py 切りぬいた絵のフォルダ
  切りぬいた絵 /mnt/project-files/gacha/niwa/ehon27/e/
  items/<景品>                景品の絵（512）。庭でも そのまま使う
  items/arabian/<景品>_y      星の夜の色（ペトラ・土の塔・きのこ岩だけ。ほかは夜でもきれいなので同じ絵）
  items/arabian/sora*・hon*   空（ゆうがた・7こ・10こ・ひる）と、本の土台（0・4・7こから）。画面 360x740 に ぴったり重なる
  items/arabian/hoshi・kin・kawa  川の星・金のふち・空へのぼる星の川
絵をかえたら src/room/arabian.js の V を ふやす
"""
import os, sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
M = sys.argv[1] + '/'; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = ROOT + '/items/'; K = OUT + 'arabian/'; os.makedirs(K, exist_ok=True)
L3 = Image.LANCZOS; hi = {}
moto = lambda n: Image.open(M + n).convert('RGBA')
def save(i, p, q=84): i.save(p + '.webp', quality=q, method=4)
def iro(i, sat=1, br=1, hue=0):  # CSS の saturate → brightness → hue-rotate と 同じ 計算
    a = np.array(i).astype(np.float32); W = np.array([.213, .715, .072]); S = W * (1 - sat) + np.eye(3) * sat
    c, s = np.cos(np.radians(hue)), np.sin(np.radians(hue))
    H = np.array([[.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928], [.213 - c * .213 + s * .143, .715 + c * .285 + s * .14, .072 - c * .072 - s * .283], [.213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072]])
    a[..., :3] = ((a[..., :3] @ S.T * br).clip(0, 255) @ H.T).clip(0, 255); return Image.fromarray(a.astype(np.uint8))
def shikaku(i):  # 512 の まん中に、まわりの すきまごと 入れる
    k = 504 / max(i.size); i = i.resize((round(i.width * k), round(i.height * k)), L3); o = Image.new('RGBA', (512, 512)); o.paste(i, ((512 - i.width) // 2, (512 - i.height) // 2)); return o
def kage(i, r, dy):  # 空に うく 物の うすい かげ
    a = i.getchannel('A'); b = Image.new('L', i.size); b.paste(a, (0, dy)); b = b.filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(v * .4)); o = Image.new('RGBA', i.size, (42, 20, 56, 0)); o.putalpha(b); o.alpha_composite(i); return o

# ---- 景品 ----
KEI = dict(iq=('house_23', 'iq_niwa'), ir=('item_ir_2', 'ir_kunyan'), ae=('item_ae_4', 'k_ae'), jo=('item_jo_2', 'k_jo'), tr=('item_tr_4', 'k_tr'), sa=('item_sa_4', 'k_sa'), om=('item_om_2', 'k_omk'), kw=('item_kw_2', 'k_kw'), lb=('item_lb_2', 'k_lb'), ye=('item_ye_2', 'k_ye'), qa=('item_qa_2', 'k_qa'), bh=('item_bh_2', 'k_bh'), il=('item_il_2', 'il_naoshi'))
YORU = dict(jo=(.72, .86, -14), ye=(.72, .88, -10), tr=(.8, .9, -8))
for k, (id_, f) in KEI.items():
    i = moto(f + '.png'); hi[k] = round(i.height / i.width, 4); s = shikaku(i); save(s, OUT + id_, 86)
    if k in YORU: save(iro(s, *YORU[k]), K + id_ + '_y')
i = moto('majin_lamp_moto.png'); save(shikaku(i.crop(i.getchannel('A').point(lambda v: 255 * (v > 10)).getbbox())), OUT + 'item_sy_2', 86)
# ---- 庭だけの 絵 ----
def niwa(n, f, w, e=lambda i: i): i = e(moto(f + '.png')); hi[n] = round(i.height / i.width, 4); save(i.resize((w, round(w * i.height / i.width)), L3), K + n)
niwa('te', 'te_niwa', 420); niwa('oshiro', 'iq2_niwa', 520, lambda i: iro(iro(i, 1, 1.24), 1.12)); niwa('sa2', 'k_sa2', 300); niwa('yashi', 'p_yashi2', 198); niwa('akari', 'p_akari', 90); niwa('lamp', 'p_lamp', 176)
niwa('g', 'g_body', 860, lambda i: kage(i, 5, 5)); niwa('g2', 'g_body2', 860, lambda i: kage(i, 5, 5))
# ---- けしき ----
W, H = 900, 1850; c1 = lambda h: np.array([int(h[j:j + 2], 16) for j in (1, 3, 5)], np.float32)
sora = np.array(Image.open(M + 'n_sora.jpg').convert('RGB').resize((W, H), L3)).astype(np.float32)
def yoru(t, o): return (sora * c1(t) / 255) * (1 - o) + c1('#2a2a7a') * o
g = Image.new('L', (W, H)); ImageDraw.Draw(g).polygon([(x * 2.5, y * 2.5) for x, y in ((26, 274), (334, 274), (358, 652), (2, 652))], fill=204); g = np.array(g.filter(ImageFilter.GaussianBlur(15))).astype(np.float32)[..., None] / 255
y = np.arange(H)[:, None, None] / 2.5; t = np.clip(y / 300, 0, 1); hiru = c1('#6db7ea') * (1 - t) + c1('#e6f4ee') * t; m = np.clip((y - 268) / 40, 0, 1); hiru = hiru * (1 - m) + sora * m; y10 = yoru('#6a62c4', .3)
IRO = {}
def yoko(a):  # 広い 画面の 左右。本の あとが 見えない ように、砂だけに する（反対に して つなぐ）
    U = 2.5; s = Image.fromarray(a[int(300 * U):int(640 * U), int(40 * U):int(320 * U)].astype(np.uint8)); T = int(284 * U); s = s.resize((W, H - T), L3); t = np.array(s).astype(np.float32)
    row = a[:, :8].mean(1); k = np.exp(-(np.arange(-90, 91) / 35.) ** 2 / 2); k /= k.sum(); row = np.stack([np.convolve(np.pad(row[:, j], 90, 'edge'), k, 'valid') for j in range(3)], -1)
    b = a.copy(); b[T:] = t - np.array(s.filter(ImageFilter.GaussianBlur(60))).astype(np.float32) + row[T:, None]; m = np.clip((np.arange(H) / U - 262) / 22, 0, 1)[:, None, None]; b[:T] = a[:T] * (1 - m[:T]) + row[:T, None] * m[:T]
    x = np.arange(W) / U; e = np.clip(np.minimum(x, 360 - x) / 8, 0, 1)[None, :, None]; return Image.fromarray(np.clip(a * (1 - e) + b * e, 0, 255).astype(np.uint8))
for n, a in (('sora', sora), ('sora7', yoru('#8a7fd0', .18)), ('sora10', y10), ('sorah', np.broadcast_to(hiru, sora.shape))):
    i = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); IRO[n] = ['#%02x%02x%02x' % tuple(int(v) for v in np.array(i)[s].reshape(-1, 3).mean(0)) for s in (slice(0, 6), slice(-6, None))]
    save(i, K + n, 80); save(yoko(np.array(i).astype(np.float32)), K + n + '_yoko', 76)
save(Image.fromarray(np.concatenate([np.broadcast_to(c1('#ffcf5c'), (H, W, 3)), g * 255], -1).astype(np.uint8)).resize((360, 740), L3), K + 'waku', 80)
for n, f, q in (('hon0', 'n_hon27', 82), ('hon4', 'n_hana', 82), ('hon7', 'n_yo', 82), ('hoshi', 'n_hoshi', 80), ('kin', 'n_kin', 80)): save(moto(f + '.png').resize((W, H), L3), K + n, q)
a = np.array(moto('hoshikawa.png').resize((W, H), L3)).astype(np.float32); x = np.arange(W) / 2.5; a[..., 3] *= np.clip(x / 26, 0, 1) * np.clip((360 - x) / 6, 0, 1); save(Image.fromarray(a.astype(np.uint8)), K + 'kawa', 80)  # はしは うすく きえる
open(ROOT + '/src/room/arabian_basho.js', 'w').write('// 絵の たて÷よこ と、空の 上・下の はしの 色。data/arabian_art.py が 作る\nexport const HI = ' + json.dumps(hi) + ';\nexport const SORA = ' + json.dumps(IRO) + ';\n')
