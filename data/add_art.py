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
from PIL import Image, ImageEnhance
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
            if pid == 'wall_48':
                im = kodomo_wall(im)
            im = im.convert('RGB'); h = round(im.width * 495 / 1440)
            im = im.crop((0, im.height - h, im.width, im.height)).resize((1440, 495), Image.LANCZOS)
        elif size == 'O':  # ゆか ぜんたいの 1まい絵
            if pid == 'floor_27':  # まわりに うつった となりの マットを 切り、3まいx3まいだけに する
                im = ImageEnhance.Color(im.convert('RGB').crop((47, 47, 978, 978))).enhance(1.45)
            im = im.convert('RGB').resize((768, 768), Image.LANCZOS)
        elif size == 'T':
            im = im.convert('RGB').resize((512, 512), Image.LANCZOS)
        else:
            c, foot = F.trim(F.remove_bg(im))
            if center == '全体' or size == 'L':
                foot = (c.width / 2, foot[1])
            im = F.place(F.normalize_color(c, TARGET), foot, size)
        im.save(os.path.join(OUT, pid + '.webp'), quality=88, method=6)
        print('ok', files[stem], '->', pid)
    for s in sorted(set(files) - known):
        print('art_list.csv に ありません:', files[s])

if __name__ == '__main__':
    main(sys.argv[1])
