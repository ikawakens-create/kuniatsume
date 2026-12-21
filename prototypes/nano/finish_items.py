"""Nano Banana で作った景品の画像を、ゲームで使える形にそろえる仕上げスクリプト

つかいかた:
  python3 finish_items.py 入力フォルダ 出力フォルダ [--outline] [--sizes sizes.csv]

やること（1まいずつ）:
  1. 背景を消す（白・うすい灰色・ニセの市松もようの背景も）
  2. まわりの余白を切る
  3. 足もとの位置（いちばん下の中央）を、512x512 の (256, 476) にそろえる
  4. 大きさの区分（S=小物 / M=1マス / L=2マス / W=かべ）ごとに、はばをそろえる
  5. 明るさと あざやかさを、全体の平均に半分だけ近づける（ばらつきを ならす）
  6. --outline のとき、こげ茶の細いふちを付ける
  7. 出力フォルダに PNG と WebP、ならべて確認できる contact_sheet.png を作る

大きさの区分は、ファイル名の頭（S_ M_ L_ W_）か、sizes.csv（ファイル名,区分）で決める。どちらもなければ M。
"""
import sys, os, csv, argparse
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

CANVAS = 512
ANCHOR = (256, 476)
WIDTH = {'S': 190, 'M': 300, 'L': 470, 'W': 400}
MAXH = {'S': 300, 'M': 440, 'L': 440, 'W': 440}

def remove_bg(im, tol=26):
    a = np.array(im.convert('RGBA')).astype(np.int16)
    if (a[..., 3] < 250).mean() > 0.05:
        return Image.fromarray(a.astype(np.uint8), 'RGBA')  # もう透過している
    rgb = a[..., :3]
    h, w = rgb.shape[:2]
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    # 背景の色を2つまで推定（市松もよう対策）
    q = (border // 8).reshape(-1, 3)
    keys, cnt = np.unique(q, axis=0, return_counts=True)
    cols = [keys[i] * 8 + 4 for i in np.argsort(-cnt)[:2] if cnt[i] > len(q) * 0.08]
    near = np.zeros((h, w), bool)
    for c in cols:
        near |= (np.abs(rgb - c).max(axis=2) < tol)
    # 背景につながる うすい灰色（描いてしまった うすい影や、市松の上の影）も背景にする
    if all(c.mean() > 200 for c in cols):
        light_gray = ((rgb.max(axis=2) - rgb.min(axis=2)) < 16) & (rgb.mean(axis=2) > 186)
        near |= light_gray
    # ふちから つながっている部分だけを背景にする
    from collections import deque
    bg = np.zeros((h, w), bool)
    dq = deque()
    for x in range(w):
        for y in (0, h - 1):
            if near[y, x] and not bg[y, x]:
                bg[y, x] = True; dq.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if near[y, x] and not bg[y, x]:
                bg[y, x] = True; dq.append((y, x))
    while dq:
        y, x = dq.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and near[ny, nx] and not bg[ny, nx]:
                bg[ny, nx] = True; dq.append((ny, nx))
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    am = Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = Image.fromarray(a[..., :3].astype(np.uint8), 'RGB').convert('RGBA')
    out.putalpha(am)
    return out

def trim(im):
    a = np.array(im)[..., 3]
    ys, xs = np.where(a > 10)
    if len(xs) == 0:
        return im, (0, 0)
    box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    c = im.crop(box)
    al = np.array(c)[..., 3]
    hh = al.shape[0]
    band = al[int(hh * 0.92):]
    bx = np.where(band.max(axis=0) > 10)[0]
    foot_x = (bx.min() + bx.max()) / 2 if len(bx) else c.width / 2
    return c, (foot_x, c.height)

def normalize_color(im, target, k=0.5):
    a = np.array(im).astype(np.float32)
    m = a[..., 3] > 128
    if m.sum() < 50:
        return im
    hsv = np.array(im.convert('RGB').convert('HSV')).astype(np.float32)
    s_mean, v_mean = hsv[..., 1][m].mean(), hsv[..., 2][m].mean()
    ts, tv = target
    hsv[..., 1] = np.clip(hsv[..., 1] * (1 + k * (ts / max(s_mean, 1) - 1)), 0, 255)
    hsv[..., 2] = np.clip(hsv[..., 2] * (1 + k * (tv / max(v_mean, 1) - 1)), 0, 255)
    rgb = Image.fromarray(hsv.astype(np.uint8), 'HSV').convert('RGB')
    out = rgb.convert('RGBA'); out.putalpha(Image.fromarray(a[..., 3].astype(np.uint8)))
    return out

def outline(im, px=3, color=(90, 70, 54)):
    al = im.split()[3]
    grown = al.filter(ImageFilter.MaxFilter(px * 2 + 1))
    base = Image.new('RGBA', im.size, color + (0,))
    base.putalpha(grown.point(lambda v: int(v * 0.75)))
    base.alpha_composite(im)
    return base

def place(im, foot, size):
    c, (fx, fy) = im, foot
    s = min(WIDTH[size] / c.width, MAXH[size] / c.height)
    c = c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS)
    fx, fy = fx * s, fy * s
    out = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
    ax, ay = ANCHOR if size != 'W' else (256, 256 + c.height / 2)
    out.alpha_composite(c, (int(round(ax - fx)), int(round(ay - fy))))
    return out

def contact(items, path):
    cols = 5
    rows = (len(items) + cols - 1) // cols
    W = 220
    sheet = Image.new('RGBA', (cols * W, rows * (W + 30)), (255, 247, 236, 255))
    d = ImageDraw.Draw(sheet)
    for k, (name, im) in enumerate(items):
        x, y = (k % cols) * W, (k // cols) * (W + 30)
        d.polygon([(x + 110, y + 160), (x + 200, y + 205), (x + 110, y + 250), (x + 20, y + 205)], fill=(243, 201, 146))
        sh = Image.new('RGBA', (W, W + 30), (0, 0, 0, 0))
        ImageDraw.Draw(sh).ellipse([70, 196, 160, 222], fill=(42, 20, 56, 80))
        sheet.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)), (x, y))
        t = im.resize((200, 200), Image.LANCZOS)
        sheet.alpha_composite(t, (x + 10, y + 214 - 186))
        d.text((x + 8, y + W + 8), name[:26], fill=(59, 47, 74))
    sheet.save(path)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('dst')
    ap.add_argument('--outline', action='store_true')
    ap.add_argument('--sizes')
    ap.add_argument('--strength', type=float, default=0.5)
    o = ap.parse_args()
    os.makedirs(o.dst, exist_ok=True)
    sizes = {}
    if o.sizes:
        for row in csv.reader(open(o.sizes, encoding='utf-8')):
            if len(row) >= 2:
                sizes[row[0]] = row[1].strip().upper()
    files = sorted(f for f in os.listdir(o.src) if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')))
    cut = []
    for f in files:
        im = remove_bg(Image.open(os.path.join(o.src, f)))
        c, foot = trim(im)
        size = sizes.get(f) or (f[0].upper() if f[:2].upper() in ('S_', 'M_', 'L_', 'W_') else 'M')
        cut.append((f, c, foot, size))
    # 全体の平均（あざやかさ・明るさ）
    st = []
    for f, c, foot, size in cut:
        a = np.array(c); m = a[..., 3] > 128
        hsv = np.array(c.convert('RGB').convert('HSV')).astype(np.float32)
        if m.sum():
            st.append((hsv[..., 1][m].mean(), hsv[..., 2][m].mean()))
    target = tuple(np.median(np.array(st), axis=0)) if st else (110, 200)
    done = []
    for f, c, foot, size in cut:
        c2 = normalize_color(c, target, o.strength)
        if o.outline:
            pad = Image.new('RGBA', (c2.width + 8, c2.height + 8), (0, 0, 0, 0))
            pad.alpha_composite(c2, (4, 4))
            c2 = outline(pad)
            foot = (foot[0] + 4, foot[1] + 4)
        out = place(c2, foot, size)
        stem = os.path.splitext(f)[0]
        out.save(os.path.join(o.dst, stem + '.png'))
        out.save(os.path.join(o.dst, stem + '.webp'), quality=88, method=6)
        done.append((f, out))
        print('ok', f, size)
    contact(done, os.path.join(o.dst, 'contact_sheet.png'))
    print('contact_sheet.png を作りました')

if __name__ == '__main__':
    main()
