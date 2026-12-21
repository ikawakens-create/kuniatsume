# Nano Banana に一緒に渡す「大きさの下絵」を作る（文字は入れない：絵にまねされないように）
from PIL import Image, ImageDraw
import math, os

OUT = os.path.dirname(os.path.abspath(__file__)) + '/guides'
os.makedirs(OUT, exist_ok=True)
SS = 2  # なめらかにするための倍率
N = 1024 * SS

def base():
    im = Image.new('RGB', (N, N), (255, 255, 255))
    d = ImageDraw.Draw(im)
    # うすい ななめのマス目（30度）
    step = 64 * SS
    for k in range(-40, 40):
        x0 = k * step * 2
        d.line([(x0, N), (x0 + N * 2, N - N)], fill=(236, 236, 240), width=SS)
        d.line([(x0, 0), (x0 + N * 2, N)], fill=(236, 236, 240), width=SS)
    return im, d

def diamond(cx, cy, w):
    h = w / 2
    return [(cx, cy - h / 2), (cx + w / 2, cy), (cx, cy + h / 2), (cx - w / 2, cy)]

def light_arrow(d):
    # 左上から光：左上に小さな太陽と矢印
    cx, cy, r = 110 * SS, 110 * SS, 34 * SS
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 214, 90))
    for a in range(0, 360, 45):
        t = math.radians(a)
        d.line([(cx + math.cos(t) * r * 1.35, cy + math.sin(t) * r * 1.35), (cx + math.cos(t) * r * 1.75, cy + math.sin(t) * r * 1.75)], fill=(255, 190, 60), width=6 * SS)
    d.line([(170 * SS, 170 * SS), (300 * SS, 300 * SS)], fill=(255, 190, 60), width=8 * SS)
    d.polygon([(300 * SS, 300 * SS), (262 * SS, 296 * SS), (296 * SS, 262 * SS)], fill=(255, 190, 60))

def floor_guide(name, tiles_w, tiles_d, top_y, foot_px):
    im, d = base()
    cx, cy = 512 * SS, 760 * SS
    unit = foot_px * SS / (tiles_w + tiles_d) * 2   # 足もとの ひしがたの はばが foot_px になる
    hw, hh = unit / 2, unit / 4
    P = lambda i, j: (cx + ((i - tiles_w / 2) - (j - tiles_d / 2)) * hw, cy + ((i - tiles_w / 2) + (j - tiles_d / 2)) * hh)
    pts = [P(0, 0), P(tiles_w, 0), P(tiles_w, tiles_d), P(0, tiles_d)]
    d.polygon(pts, fill=(222, 244, 238))
    for k in range(4):
        d.line([pts[k], pts[(k + 1) % 4]], fill=(31, 138, 118), width=5 * SS)
    # 高さの上限（点線）
    for x in range(int(cx - 400 * SS), int(cx + 400 * SS), 28 * SS):
        d.line([(x, top_y * SS), (x + 14 * SS, top_y * SS)], fill=(200, 120, 140), width=3 * SS)
    # 正面＝左手前：中心から左下へ矢印
    ex, ey = cx - 0.9 * unit / 2 * 1.6, cy + 0.9 * unit / 4 * 1.6 + 40 * SS
    sx, sy = cx - 40 * SS, cy + 60 * SS
    d.line([(sx, sy), (ex, ey)], fill=(110, 90, 140), width=7 * SS)
    ang = math.atan2(ey - sy, ex - sx)
    L = 30 * SS
    d.polygon([(ex, ey), (ex - L * math.cos(ang - 0.45), ey - L * math.sin(ang - 0.45)), (ex - L * math.cos(ang + 0.45), ey - L * math.sin(ang + 0.45))], fill=(110, 90, 140))
    d.ellipse([cx - 12 * SS, cy - 12 * SS, cx + 12 * SS, cy + 12 * SS], fill=(230, 60, 80))
    light_arrow(d)
    im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, name))

def wall_guide(name):
    im, d = base()
    # 右の かべに はる 四角（横に30度）
    x0, y0, w, h = 300 * SS, 330 * SS, 440 * SS, 420 * SS
    pts = [(x0, y0), (x0 + w, y0 + w / 2), (x0 + w, y0 + w / 2 + h), (x0, y0 + h)]
    d.polygon(pts, fill=(222, 244, 238))
    for k in range(4):
        d.line([pts[k], pts[(k + 1) % 4]], fill=(31, 138, 118), width=5 * SS)
    light_arrow(d)
    im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, name))

def tile_guide(name):
    im = Image.new('RGB', (N, N), (255, 255, 255))
    d = ImageDraw.Draw(im)
    for k in range(1, 4):
        d.line([(k * N / 4, 0), (k * N / 4, N)], fill=(220, 220, 228), width=2 * SS)
        d.line([(0, k * N / 4), (N, k * N / 4)], fill=(220, 220, 228), width=2 * SS)
    d.rectangle([0, 0, N - 1, N - 1], outline=(31, 138, 118), width=6 * SS)
    im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, name))

floor_guide('guide_S_komono.png', 1, 1, 300, 360)
floor_guide('guide_M_1masu.png', 1, 1, 160, 460)
floor_guide('guide_L_2masu.png', 2, 1, 200, 700)
wall_guide('guide_W_kabe.png')
tile_guide('guide_T_tile.png')
print(sorted(os.listdir(OUT)))
