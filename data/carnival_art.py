# 本物の 絵（moto/）から、アプリで つかう 絵を つくる
from PIL import Image, ImageFilter, ImageDraw
import numpy as np, sys
M = sys.argv[1].rstrip('/') + '/'; R = 'items/'; S = M + 'soza/'  # python3 data/carnival_art.py 元の絵のフォルダ（共有フォルダの gacha/niwa/carnival4/moto。soza/ は 旗・花・道の もよう）
NM=np.array([[.50,.02,.02,.0],[.03,.55,.04,.02],[.06,.10,.64,.09]])
f=lambda i:np.array(i.convert('RGBA')).astype(np.float32)/255
def night(a): o=a.copy(); o[...,:3]=(a[...,:3]@NM[:,:3].T+NM[:,3]).clip(0,1); return o
def over(a,b):
    A=b[...,3:]+a[...,3:]*(1-b[...,3:]); o=np.zeros_like(a); o[...,:3]=(b[...,:3]*b[...,3:]+a[...,:3]*a[...,3:]*(1-b[...,3:]))/np.maximum(A,1e-4); o[...,3:]=A; return o
scr=lambda a,g:np.concatenate([1-(1-a[...,:3])*(1-g[...,:3]),a[...,3:]],2)
save=lambda a,n,q=86:Image.fromarray((a.clip(0,1)*255).astype('uint8'),'RGBA').save(R+n,quality=q)
# ---- 花と 羽 ---- 花は ハチドリの かざりと ハスの 絵から 切りぬく（コードで かいた 花は 本物の 絵の 中で ういて 見えたため）
from scipy import ndimage as nd
import random
HANA = dict(aka='930,760 945,722 975,712 1000,722 1018,745 1030,722 1055,702 1085,700 1112,720 1120,760 1108,800 1140,806 1170,830 1178,865 1160,895 1125,915 1098,920 1112,960 1095,990 1075,1004 1050,990 1030,960 1010,935 985,952 950,945 930,920 930,880 950,850 940,820 930,790',
    ki='160,870 180,830 205,820 230,832 252,870 258,905 270,875 295,865 322,872 328,905 332,948 355,955 340,975 310,992 330,1010 342,1050 330,1090 300,1106 270,1080 255,1050 240,1090 210,1112 170,1110 150,1070 155,1030 170,1010 130,1008 105,985 100,945 120,915 155,910 180,915 165,890',
    ao='405,965 440,980 470,1030 478,1040 520,1022 572,1018 560,1060 520,1092 555,1130 568,1194 520,1185 478,1160 470,1195 415,1238 398,1200 410,1135 360,1130 318,1104 350,1080 400,1070 392,1010')
hb = Image.open(M + 'hachi.png').convert('RGBA').crop((370, 250, 790, 720)).resize((1260, 1410), Image.LANCZOS); hana = {}
for k, v in HANA.items():
    m = Image.new('L', hb.size); ImageDraw.Draw(m).polygon([tuple(map(int, q.split(','))) for q in v.split()], fill=255)
    o = Image.new('RGBA', hb.size); o.paste((84, 34, 36, 255), (0, 0), m.filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(1.5))); o.paste(hb, (0, 0), m.filter(ImageFilter.GaussianBlur(1.5))); hana[k] = o.crop(o.getbbox())
A = np.array(Image.open(S + 'hasu.png').convert('RGBA')); B = A.astype(int); q = np.zeros(A.shape[:2], bool); q[505:760, 200:515] = True; q[505:610, 200:262] = False; q[505:575, 440:515] = False
q &= (B[..., 3] > 60) & (B[..., 0] >= B[..., 1] - 4) & (B[..., :3].sum(2) > 380); l, _ = nd.label(nd.binary_closing(q, iterations=2)); c = np.bincount(l.ravel()); c[0] = 0
q = nd.binary_opening(nd.binary_fill_holes(l == c.argmax()), iterations=9); q = nd.binary_dilation(q, iterations=2); A[..., 3] = np.minimum(A[..., 3], (nd.gaussian_filter(q.astype(float), .8) * 255).astype('uint8')); o = Image.fromarray(A); hana['hasu'] = o.crop(o.getbbox())
for k, o in hana.items(): o.save(S + f'h_{k}.png')
A = np.array(Image.open(M + 'inko1.png').convert('RGBA')); B = A.astype(int); q = np.zeros(A.shape[:2], bool); q[738:870, 325:665] = True  # 空を とぶ インコ：足を けす
q &= (B[..., :3].max(2) - B[..., :3].min(2) < 62); A[..., 3][nd.binary_opening(nd.binary_dilation(q, iterations=2), iterations=2)] = 0; l, _ = nd.label(A[..., 3] > 60); c = np.bincount(l.ravel()); c[0] = 0; A[..., 3][l != c.argmax()] = 0
o = Image.fromarray(A); o = o.crop(o.getbbox()); o.resize((320, round(320 * o.height / o.width)), Image.LANCZOS).save(S + 'tobu.png')
def kiru(n): i = Image.open(M + n).convert('RGBA'); a = np.array(i)[..., 3] > 24; y = np.where(a.any(1))[0]; x = np.where(a.any(0))[0]; return i.crop((x[0], y[0], x[-1] + 1, y[-1] + 1))
bou, kan = kiru('hane_boushi.png'), kiru('hane_kanmuri.png'); BX, BY = 62, 653  # 羽の ねもとの 玉の 場所
# ---- 島 ---- アプリの 場所: x=-20,y=140,はば400（1200x900 に そろえる）
sh=Image.open(M+'shima.png').convert('RGBA').resize((1200,900),Image.LANCZOS); a=f(sh)
r,g,b=a[...,0],a[...,1],a[...,2]; sand=((r>.86)&(r-g>.02)&(r-g<.2)&(g-b>.1)&(g>.7)).astype('uint8')*255
yy,xx=np.mgrid[0:900,0:1200]; sand[(yy>598)|((yy>430)&((xx<470)|(xx>730)))]=0
m=Image.fromarray(sand).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.6)); mk=np.array(m).astype(np.float32)/255
mi=f(Image.open(S+'michi0.png')); mg=f(Image.open(S+'michi1.png'))[...,:3]
def layer(n):  # 立体の 画（1260x1620、x=-30,y=-8）を 島の 絵の 場所に
    i=Image.open(S+n).convert('RGBA'); return f(i.crop((30,444,1230,1344)))
def glow(n):
    i=Image.open(S+n).convert('RGB').resize((1260,1620)).crop((30,444,1230,1344)); return np.array(i).astype(np.float32)/255
top=150  # 上に はみ出す 旗の 分
def tall(x): i=Image.open(S+x); i=i.resize((1260,1620)); return i.crop((30,444-top,1230,1344))
mae = Image.open(S + 'i_hata1.png').convert('RGBA').resize((1260, 1620)); saki = Image.new('RGBA', (1260, 1620)); T = kan.resize((78, round(78 * kan.height / kan.width)), Image.LANCZOS)
for x, y in ((147, 600), (349, 436), (909, 436), (1111, 600)): saki.alpha_composite(T, (x - 39, y - T.height + 6))  # 7こからは 旗の 柱の さきに 羽かんむり
shimahana = Image.new('RGBA', (1260, 1620)); yy2, xx2 = np.where(np.array(Image.open(S + 'i_hana.png').convert('RGBA').resize((1260, 1620)))[..., 3] > 200); R0 = random.Random(8); P = []
for i in R0.sample(range(len(xx2)), len(xx2)):
    if all((xx2[i] - x) ** 2 + ((yy2[i] - y) * 1.5) ** 2 > 30 ** 2 for x, y in P): P.append((int(xx2[i]), int(yy2[i])))
for n, (x, y) in enumerate(sorted(P, key=lambda p: p[1])):
    h = hana[('aka', 'ki', 'aka', 'ao', 'ki')[(n * 3 + R0.randrange(2)) % 5]].rotate(R0.uniform(-50, 50), expand=True, resample=Image.BICUBIC); w = R0.randint(35, 43); h = h.resize((w, round(w * h.height / h.width * .86)), Image.LANCZOS); shimahana.alpha_composite(h, (max(0, x - w // 2), y - h.height // 2))
kakudai = lambda i: f(i.crop((30, 444 - top, 1230, 1344)))
def pad(x): o=np.zeros((900+top,1200,x.shape[2]),np.float32); o[top:]=x; return o
for st in(0,1,2):
    d=a.copy()
    if st:
        w=mi[...,3]*mk*.86; tex=(a[...,:3]/np.array([.98,.89,.70])).clip(.7,1.12); d[...,:3]=d[...,:3]*(1-w[...,None])+(mi[...,:3]*tex).clip(0,1)*w[...,None]
    for y in('','y'):
        o=pad(night(d) if y else d)
        if st==2: h=kakudai(shimahana); o=over(o,night(h) if y else h)
        if st:
            if y: o=scr(o,pad((mg*mk[...,None])*.75))
            o=over(o,f(tall(f'i_hata1{y}.png')))
            if st==2: h=kakudai(saki); o=over(o,(night(h)+h)/2 if y else h)
            if y: o=scr(o,np.array(tall('g_hata1y.png').convert('RGB')).astype(np.float32)/255)
        save(o,f'carnival/shima{st}{y}.webp',84)
# ---- 家 ---- とまり木の 上の 皿を よこに 広げる
ie=Image.open(M+'ie.png').convert('RGBA'); cap=ie.crop((452,146,572,199)); A=np.array(ie); A[146:199,452:572]=0
A[199:228,440:584]=0; ie=Image.fromarray(A); wide=cap.resize((300,53),Image.LANCZOS); ie.alpha_composite(wide,(512-150,190)); 
I=ie.resize((512,512),Image.LANCZOS); I=Image.fromarray(np.where(np.array(I)[...,3:]>24,np.array(I),0).astype('uint8')); I.save(R+'house_21.webp',quality=90)
# まどの あかり
e=f(ie); gl=np.zeros((1024,1024),bool)
for x0,y0,x1,y1 in((286,584,340,704),(688,584,742,704)):
    q=e[y0:y1,x0:x1]; gl[y0:y1,x0:x1]=(q[...,2]>q[...,0]+.015)&(q.max(2)<=1)&(q[...,0]<.5)&(q[...,2]<.62)
gm=Image.fromarray(gl.astype('uint8')*255).filter(ImageFilter.MedianFilter(5))
G=np.array(gm).astype(np.float32)/255; hal=np.array(gm.filter(ImageFilter.GaussianBlur(22))).astype(np.float32)/255
dr=Image.new('L',(1024,1024)); ImageDraw.Draw(dr).ellipse((400,700,624,960),fill=150); dr=np.array(dr.filter(ImageFilter.GaussianBlur(40))).astype(np.float32)/255
al=np.maximum(G*.96,np.maximum(hal*.75,dr*.45)); H=np.zeros((1024,1024,4),np.float32); H[...,:3]=np.where(G[...,None]>.4,[1,.85,.42],[1,.72,.3]); H[...,3]=al
Image.fromarray((H*255).astype('uint8'),'RGBA').resize((512,512),Image.LANCZOS).save(R+'house_21_hikari.webp',quality=86)
for k in(0,1): Image.open(M+f'inko{k}.png').convert('RGBA').resize((512,512),Image.LANCZOS).save(R+f'house_21_inko{k}.webp',quality=90)
# インコの ずれ（頭と 足が 同じ 場所か）
p,q=f(Image.open(M+'inko0.png')),f(Image.open(M+'inko1.png')); d=np.abs(p-q).max(2)
for n,(x0,y0,x1,y1) in dict(kao=(330,120,600,430),ashi=(330,740,640,870),o=(650,850,830,1000)).items(): print(n,'ちがい',round(float(d[y0:y1,x0:x1].mean()),4))
bb=np.array(ie)[:,:,3]>24; ys=np.where(bb.any(1))[0]; xs=np.where(bb.any(0))[0]; print('ie/2',xs[0]/2,ys[0]/2,(xs[-1]+1-xs[0])/2,(ys[-1]+1-ys[0])/2)
ID = {'gondola': 'item_bo_2', 'hachi': 'item_co_4', 'sloth': 'item_ve_2', 'capy': 'furn_uy_1', 'llama': 'furn_pe_2', 'frog': 'furn_py_1', 'jaguar': 'furn_gy_1', 'penguin': 'furn_ar_2', 'flamingo': 'item_cl_4', 'booby': 'item_ec_2'}
KESU = lambda i: Image.fromarray(np.where(np.array(i)[..., 3:] > 24, np.array(i), 0).astype('uint8'))  # うすい よごれを けす
# ---- 動物 ---- 512x512 に そろえる。羽つき（_hane）は、羽の 絵を 頭に かさねる。[x, y, 大きさ, 0 右むきの 羽・1 左むきの 羽・2 羽かんむり]
def fukuro(im):  # カエルの うしろの レース：小さい 画面でも 見えるように、うすい 布を 下に しく
    A = np.array(im); q = nd.binary_fill_holes(nd.binary_closing(np.pad(A[..., 3] > 30, 40), iterations=9))[40:-40, 40:-40]
    q[640:] = False; q = nd.binary_erosion(q, iterations=2)
    o = np.zeros_like(A); o[..., :3] = (255, 246, 226); o[..., 3] = nd.gaussian_filter(q * 200., 1.5).astype('uint8')
    A[..., 3] = (255 * (A[..., 3] / 255.) ** .6).astype('uint8'); b = Image.fromarray(o); b.alpha_composite(Image.fromarray(A)); return b
def hoshi(im):  # ペンギンの 街灯：はなれた 星と ぼんやりした 光を けす
    A = np.array(im); l, _ = nd.label(A[..., 3] > 200); n = np.bincount(l.ravel()); n[0] = 0; big = np.isin(l, np.where(n > 20000)[0])
    z = np.zeros(big.shape, bool); z[90:470, 470:760] = True; keep = nd.gaussian_filter(nd.binary_dilation(big, iterations=1).astype(float), .7)
    A[..., 3] = np.where(z, A[..., 3] * np.where(big, 1, keep * (A[..., 3] > 60)), A[..., 3]).astype('uint8'); return Image.fromarray(A)
def rope(im):  # ナマケモノ：ロープが 通る 所で 手足が 切れて いるので、みじかい ロープを うしろに 入れる（色と 太さは 庭の ロープと 同じ）
    b = Image.new('RGBA', (2048, 2048)); d = ImageDraw.Draw(b)
    for c, w in (((90, 60, 46, 255), 68), ((138, 98, 72, 255), 34)):
        p = [(800, 382), (1770, 302)]; d.line(p, fill=c, width=w); [d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=c) for x, y in p]
    b = b.resize((1024, 1024), Image.LANCZOS); b.alpha_composite(im); return b
def shikaku(im): b = Image.new('RGBA', (1152, 1152)); b.alpha_composite(im, (0, 144)); return b
def mizu(cx, cy, rx, ry):  # 水に つかる 物：下の はしを 水の 色に なじませ、まわりに 波の わを 足す
    def f(im):
        A = np.array(im).astype(np.float32); yy, xx = np.mgrid[0:1024, 0:1024]; r = np.hypot((xx - cx) / rx, (yy - cy) / ry)
        t = np.clip((r - .86) / .14, 0, 1) * (yy > cy) * .55; A[..., :3] = A[..., :3] * (1 - t[..., None]) + np.array([38, 160, 172]) * t[..., None]
        b = Image.new('RGBA', (1024, 1024)); d = ImageDraw.Draw(b); d.ellipse((cx - rx * 1.05, cy - ry * 1.02, cx + rx * 1.05, cy + ry * 1.16), fill=(12, 98, 116, 105)); b = b.filter(ImageFilter.GaussianBlur(9)); l = Image.new('RGBA', (1024, 1024)); d = ImageDraw.Draw(l)
        for k, a0, a1, o in ((1.06, 15, 165, 215), (1.17, 28, 100, 150), (1.17, 112, 150, 150)): d.arc((cx - rx * k, cy - ry * k, cx + rx * k, cy + ry * k * 1.03), a0, a1, fill=(226, 255, 250, o), width=8)
        b.alpha_composite(l.filter(ImageFilter.GaussianBlur(1.2))); b.alpha_composite(Image.fromarray(A.astype('uint8'))); return b
    return f
for n, fix, tsuku in (('jaguar', None, [(512, 500, 270, 2)]), ('sloth', rope, [(212, 385, 210, 1)]), ('hachi', shikaku, [(306, 392, 130, 2), (868, 392, 130, 2)]), ('gondola', None, [(556, 432, 135, 0)]), ('flamingo', mizu(512, 735, 360, 160), [(438, 212, 190, 2), (600, 262, 190, 2)]), ('booby', mizu(512, 765, 226, 108), [(612, 238, 205, 0)]),
    ('capy', None, [(640, 228, 235, 0)]), ('llama', None, [(318, 222, 200, 0)]), ('frog', fukuro, [(602, 474, 210, 2)]), ('penguin', hoshi, [(362, 420, 190, 1), (598, 442, 175, 2)])):
    im = Image.open(M + n + '.png').convert('RGBA'); im = fix(im) if fix else im; h = im.copy()
    for x, y, t, hidari in tsuku:
        if hidari == 2: p = kan.resize((t, round(t * kan.height / kan.width)), Image.LANCZOS); h.alpha_composite(p, (round(x - t / 2), max(0, y - p.height))); continue
        k = t / bou.height; p = bou.resize((round(bou.width * k), t), Image.LANCZOS); hx = BX * k
        if hidari: p = p.transpose(Image.FLIP_LEFT_RIGHT); hx = p.width - hx
        h.alpha_composite(p, (max(0, round(x - hx)), max(0, round(y - BY * k))))
    for i, s in ((im, ''), (h, '_hane')): KESU(i.resize((512, 512), Image.LANCZOS)).save(R + f'{ID[n]}{s}.webp', quality=90)
    q = np.array(im.resize((512, 512), Image.LANCZOS))[..., 3] > 24; ys = np.where(q.sum(1) > 1)[0]; xs = np.where(q.sum(0) > 1)[0]; print(n, [int(v) for v in (xs[0], ys[0], xs[-1] + 1 - xs[0], ys[-1] + 1 - ys[0])])
