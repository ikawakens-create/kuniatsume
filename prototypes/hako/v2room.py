# 第2版の部屋：光・影・置き場所・動き
import re
from items import *
from scenes import window, clouds, painting, garland, clock, shelf_front, rug_round, table

S = 1.07  # 置物の大きさ（マス60px用）

SH = {'kx': 0.18, 'ky': 0.2, 'sx': 1.1, 'sy': 1.15, 'op': 0.32, 'fi': 0.16, 'fj': 0.16}
SHADOWS = {'day': SH.copy(),
           'morning': {'kx': -0.6, 'ky': 0.35, 'sx': 1.7, 'sy': 1.2, 'op': 0.26, 'fi': 0.02, 'fj': 0.45},
           'evening': {'kx': -0.75, 'ky': 0.42, 'sx': 1.9, 'sy': 1.25, 'op': 0.3, 'fi': 0.0, 'fj': 0.55},
           'night': {'kx': 0.0, 'ky': 0.1, 'sx': 1.0, 'sy': 1.0, 'op': 0.22, 'fi': 0.08, 'fj': 0.08}}
def set_shadow(t):
    SH.update(SHADOWS.get(t, SHADOWS['day']))

def soften(svg):
    # 置物に入っている足もとの影を、ぼかした柔らかい影にする（向きと長さは時間で変わる）
    def rep(m):
        cx, cy, rx, ry, op = m.group(1), m.group(2), float(m.group(3)), float(m.group(4)), m.group(5)
        return '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="#2a1438" opacity="%s" filter="url(#soft)"/>' % (F(float(cx) + rx * SH['kx']), F(float(cy) + ry * SH['ky']), F(rx * SH['sx']), F(ry * SH['sy']), SH['op'])
    return re.sub(r'<ellipse cx="([-\d.]+)" cy="([-\d.]+)" rx="([\d.]+)" ry="([\d.]+)" fill="#3a2440" opacity="([\d.]+)"/>', rep, svg)

def foot_shadow(r, i, j, wi, dj, op=0.28):
    a, b = SH['fi'], SH['fj']
    return r.poly([r.P(i + a, j + b), r.P(i + wi + a, j + b), r.P(i + wi + a, j + dj + b), r.P(i + a, j + dj + b)], '#2a1438', 'opacity="%s" filter="url(#soft2)"' % F(op * SH['op'] / 0.32))

def defs_common(p):
    return ('<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6"/></filter>'
            '<filter id="soft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>'
            '<filter id="sil"><feColorMatrix type="matrix" values="0 0 0 0 0.24 0 0 0 0 0.19 0 0 0 0 0.3 0 0 0 1 0"/></filter>'
            '<linearGradient id="' + p + 'lw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1438" stop-opacity="0.16"/><stop offset="1" stop-color="#2a1438" stop-opacity="0.02"/></linearGradient>'
            '<radialGradient id="' + p + 'rw" cx="0.25" cy="0.45" r="0.6"><stop offset="0" stop-color="#fff8e6" stop-opacity="0.55"/><stop offset="1" stop-color="#fff8e6" stop-opacity="0"/></radialGradient>'
            '<linearGradient id="' + p + 'ao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1438" stop-opacity="0.22"/><stop offset="1" stop-color="#2a1438" stop-opacity="0"/></linearGradient>'
            '<linearGradient id="' + p + 'aol" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1438" stop-opacity="0.22"/><stop offset="1" stop-color="#2a1438" stop-opacity="0"/></linearGradient>'
            '<linearGradient id="' + p + 'beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe8" stop-opacity="0.6"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></linearGradient>')

def shell2(r, p, pat_wall, pat_floor, base='#ffffff', trim='#ffffff', slab='#e8c497', slab2='#d2a46d', edge='#f6dcb8'):
    n, H, P = r.n, r.H, r.P
    s = []
    d = 24
    a, b, c = P(0, n), P(n, n), P(n, 0)
    # ジオラマの台（側面に木口と線）
    s.append(r.poly([a, b, (b[0], b[1] + d), (a[0], a[1] + d)], slab))
    s.append(r.poly([c, b, (b[0], b[1] + d), (c[0], c[1] + d)], slab2))
    s.append(r.poly([a, b, (b[0], b[1] + 5), (a[0], a[1] + 5)], edge))
    s.append(r.poly([c, b, (b[0], b[1] + 5), (c[0], c[1] + 5)], shade(edge, 0.9)))
    s.append('<path d="M%s %sL%s %sL%s %s" stroke="#ffffff" stroke-opacity="0.5" stroke-width="1.5" fill="none"/>' % (F(a[0]), F(a[1] + 14), F(b[0]), F(b[1] + 14), F(c[0]), F(c[1] + 14)))
    s.append(r.floor(0, 0, n, n, n * 40, n * 40, '<rect width="%d" height="%d" fill="url(#%s)"/>' % (n * 40, n * 40, pat_floor)))
    # 床の壁ぎわの暗がり（AO）
    s.append(r.floor(0, 0, n, 0.9, 100, 30, '<rect width="100" height="30" fill="url(#%sao)"/>' % p))
    s.append(r.floor(0, 0, 0.9, n, 30, 100, '<rect width="30" height="100" fill="url(#%saol)"/>' % p))
    # 壁
    W = n * 40
    s.append(r.plane('L', 0, 0, n, 0, H, W, H, '<rect width="%d" height="%d" fill="url(#%s)"/><rect width="%d" height="%d" fill="url(#%slw)"/>' % (W, H, pat_wall, W, H, p)))
    s.append(r.plane('R', 0, 0, n, 0, H, W, H, '<rect width="%d" height="%d" fill="url(#%s)"/><rect width="%d" height="%d" fill="url(#%srw)"/>' % (W, H, pat_wall, W, H, p)))
    # 角の暗がり
    s.append(r.plane('L', 0, 0, 0.5, 0, H, 20, 10, '<rect width="20" height="10" fill="url(#%saol)" transform="matrix(-1,0,0,1,20,0)"/>' % p))
    s.append(r.plane('R', 0, 0, 0.5, 0, H, 20, 10, '<rect width="20" height="10" fill="url(#%saol)"/>' % p))
    # はばき・まわりぶち
    for side, col in (('L', shade(base, 0.92)), ('R', base)):
        s.append(r.plane(side, 0, 0, n, 0, 10, 10, 10, '<rect width="10" height="10" fill="%s"/><rect width="10" height="1.2" fill="#ffffff" opacity="0.8"/>' % col))
        s.append(r.plane(side, 0, 0, n, H - 7, H, 10, 10, '<rect width="10" height="10" fill="%s"/>' % col))
    t = 10
    A, B, C = P(0, n, H), P(0, 0, H), P(n, 0, H)
    s.append(r.poly([A, B, (B[0], B[1] - t), (A[0] - t, A[1] - t / 2)], trim))
    s.append(r.poly([B, C, (C[0] + t, C[1] - t / 2), (B[0], B[1] - t)], shade(trim, 0.96)))
    s.append(r.poly([(A[0] - t, A[1] - t / 2), A, (A[0], A[1] + H + d * 0), (A[0] - t, A[1] + H - t / 2)], shade(trim, 0.86)))
    s.append(r.poly([C, (C[0] + t, C[1] - t / 2), (C[0] + t, C[1] + H - t / 2), (C[0], C[1] + H)], shade(trim, 0.76)))
    return ''.join(s)

def silhouette(r):
    # 部屋全体の形（光のかぶせ用）
    n, H, P = r.n, r.H, r.P
    t = 10
    A, B, C = P(0, n, H), P(0, 0, H), P(n, 0, H)
    pts_ = [(A[0] - t, A[1] - t / 2), (B[0], B[1] - t), (C[0] + t, C[1] - t / 2), (C[0] + t, P(n, 0)[1] - t / 2 + 24), P(n, n, -24), (P(0, n)[0] - t, P(0, n)[1] + 24 - t / 2)]
    return 'M' + ' L'.join('%s %s' % (F(x), F(y)) for x, y in pts_) + 'Z'

# ---------- 新しい置物 ----------
def pendant(h):
    return ('<path d="M0 %sV-26" stroke="#4a3a52" stroke-width="1.4"/>' % F(-h) +
            '<path d="M-17 -4Q-17 -26 0 -26Q17 -26 17 -4Z" fill="#ffd56b"/><path d="M-17 -4Q0 0 17 -4L17 -2Q0 3 -17 -2Z" fill="#f3b93f"/>'
            '<circle cx="0" cy="-1" r="4" fill="#fff6cf"/>')

def cup_steam():
    return ('<path d="M-5 -10h10v6q0 4 -5 4t-5 -4z" fill="#ffffff" stroke="#d9cdbd" stroke-width="1"/><path d="M5 -8q3 0 3 2t-3 2" stroke="#d9cdbd" stroke-width="1" fill="none"/>'
            '<g class="steam"><path d="M-2 -13q-2 -4 0 -8q2 -4 0 -8" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.85"/>'
            '<path d="M2.5 -14q-2 -3 0 -6q2 -3 0 -6" stroke="#ffffff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.7"/></g>')

def walking_cat():
    # 横向き（右向き）の歩く猫。原点＝足もと
    return ('<ellipse cx="0" cy="0" rx="15" ry="4" fill="#2a1438" opacity="0.28" filter="url(#soft)"/>'
            '<g class="legA"><rect x="-10" y="-9" width="4" height="9" rx="2" fill="#f08a3c"/><rect x="6" y="-9" width="4" height="9" rx="2" fill="#f08a3c"/></g>'
            '<g class="legB"><rect x="-6" y="-9" width="4" height="9" rx="2" fill="#ffad5c"/><rect x="10" y="-9" width="4" height="9" rx="2" fill="#ffad5c"/></g>'
            '<path d="M-12 -12Q-22 -16 -20 -28" stroke="#ffad5c" stroke-width="4" fill="none" stroke-linecap="round" class="tail"/>'
            '<ellipse cx="0" cy="-13" rx="14" ry="7" fill="#ffad5c"/>'
            '<path d="M-6 -19q2 5 0 10M0 -20q2 5 0 10" stroke="#f08a3c" stroke-width="1.6" fill="none"/>'
            '<circle cx="14" cy="-20" r="7.5" fill="#ffad5c"/><path d="M9 -24l1 -7l5 5ZM19 -24l-1 -7l-4 5Z" fill="#ffad5c"/><path d="M10.5 -25.5l0.6 -3l2 2Z" fill="#ff9fb0"/>'
            '<circle cx="16.5" cy="-21" r="1.3" fill="#3b2f4a"/><circle cx="17" cy="-21.5" r="0.4" fill="#ffffff"/><ellipse cx="19" cy="-18" rx="1.6" ry="1" fill="#ff9fb0"/>'
            '<path d="M20 -18l5 -1M20 -17l5 1" stroke="#3b2f4a" stroke-width="0.5"/>')

def sleeping_cat_tail():
    return '<path class="tailsw" d="M-24 -6q-8 -4 -6 -12" stroke="#ffad5c" stroke-width="4" fill="none" stroke-linecap="round"/>'

def dust(r):
    pts_ = [(1.4, 1.0, 40), (2.0, 1.6, 64), (2.6, 1.2, 30), (1.9, 2.2, 22), (2.9, 2.0, 50), (2.3, 0.9, 80)]
    s = ''
    for k, (i, j, z) in enumerate(pts_):
        x, y = r.P(i, j, z)
        s += '<circle class="mote m%d" cx="%s" cy="%s" r="%s" fill="#fffbe8"/>' % (k % 3, F(x), F(y), 1.6 if k % 2 else 1.1)
    return s

def wall_shelf(r, j0, z):
    s = r.box(0, j0, 0.42, 1.3, z, 6, '#f0bf86', '#e2a86a', '#c98d52')
    for dj in (0.25, 1.05):
        a, b = r.P(0.05, j0 + dj, z), r.P(0.05, j0 + dj, z - 14)
        s += '<path d="M%s %sL%s %sL%s %s" stroke="#c98d52" stroke-width="2" fill="none"/>' % (F(a[0]), F(a[1]), F(b[0]), F(b[1]), F(r.P(0.38, j0 + dj, z)[0]), F(r.P(0.38, j0 + dj, z)[1]))
    return s

def sunbeam2(r, p, op=1.0):
    return r.poly([r.P(0.7, 0.05), r.P(2.5, 0.05), r.P(3.9, 3.0), r.P(2.1, 3.0)], 'url(#%sbeam)' % p, 'opacity="%s"' % op) + \
           r.poly([r.P(0.7, 0.05, 0), r.P(2.5, 0.05, 0), r.P(2.5, 0.05, 150), r.P(0.7, 0.05, 150)], '#fffbe8', 'opacity="0"')

def main_room2(r, p, mode='normal', silhouettes=(), beam=False):
    sil = lambda key, svg: ('<g filter="url(#sil)" opacity="0.35">%s</g>' % svg) if key in silhouettes else svg
    s = [shell2(r, p, p + 'w', p + 'f')]
    s.append(r.plane('R', 0, 0.55, 2.35, 66, 162, 160, 100, window(view=clouds()).replace('<path d="M-2 -2Q18', '<path class="curtL" d="M-2 -2Q18').replace('<path d="M162 -2Q142', '<path class="curtR" d="M162 -2Q142')))
    s.append(r.at(1.45, 0.1, 70, soften(cactus()), 0.55))
    s.append(r.plane('R', 0, 2.72, 3.26, 128, 162, 40, 40, clock()))
    s.append(r.plane('L', 0, 0.2, 5.8, 164, 186, 240, 22, garland()))
    s.append(r.plane('L', 0, 2.3, 3.7, 86, 140, 100, 72, painting()))
    s.append(wall_shelf(r, 4.25, 124))
    s.append(r.at(0.21, 4.6, 130, soften(daruma()), 0.85))
    s.append(r.at(0.21, 5.2, 130, soften(bonsai()), 0.55))
    if beam:
        s.append(sunbeam2(r, p))
    s.append(r.floor(1.4, 2.0, 3.3, 3.3, 160, 160, rug_round()))
    s.append(r.at(0.5, 0.5, 0, soften(plant()), S))
    s.append(foot_shadow(r, 3.4, 0, 1.6, 0.45))
    s.append(r.box(3.4, 0, 1.6, 0.45, 0, 120, '#f0bf86', '#e2a86a', '#c98d52'))
    s.append(r.plane('R', 0.45, 3.4, 5.0, 0, 120, 160, 120, shelf_front(160, 120)))
    s.append(r.at(4.55, 0.22, 120, soften(maneki()), S))
    s.append(r.at(3.85, 0.22, 120, sil('matry', soften(matryoshka())), S))
    s.append(foot_shadow(r, 0, 1.7, 1.3, 2.4, 0.3))
    from scenes import sofa
    s.append(sofa(r, 0, 1.7))
    s.append(r.at(5.25, 1.75, 0, soften(pyramid(S)), 1))
    s.append(foot_shadow(r, 2.5, 3.0, 1.1, 0.95, 0.25))
    s.append(table(r, 2.5, 3.0, 1.1, 0.95, 28))
    s.append(r.at(2.85, 3.35, 28, soften(eiffel()), 0.9))
    s.append(r.at(3.35, 3.65, 28, cup_steam(), 1))
    s.append(r.at(0.55, 4.75, 0, soften(lamp()), S))
    x, y = r.P(4.7, 4.55)
    s.append('<g transform="translate(%s,%s) scale(%s)">%s%s</g>' % (F(x), F(y), S, soften(catbed()).replace('<circle cx="11" cy="-15"', sleeping_cat_tail() + '<circle cx="11" cy="-15"'), ''))
    # 歩く猫
    x, y = r.P(0.9, 5.45)
    s.append('<g transform="translate(%s,%s)"><g class="walk"><g class="flip">%s</g></g></g>' % (F(x), F(y), walking_cat()))
    # 天井からのライト
    x, y = r.P(3.3, 3.3, 186)
    s.append('<g transform="translate(%s,%s)">%s</g>' % (F(x), F(y), pendant(y)))
    s.append(dust(r))
    s.append(sparkle(*r.P(2.85, 3.35, 115), 5, '#ffffff').replace('<path', '<path class="tw t1"'))
    s.append(sparkle(*r.P(4.55, 0.22, 168), 4, '#fff3c4').replace('<path', '<path class="tw t2"'))
    return ''.join(s)

def light_spots(r):
    # 夜に光る場所（画面座標）
    return {'lamp': (r.P(0.55, 4.75, 108 * S), 70), 'pendant': (r.P(3.3, 3.3, 186), 80), 'window': (r.P(1.45, 0, 112), 60)}

MAIN_ANIM_CSS = (
    '.walk{animation:walk 14s linear infinite}'
    '.flip{animation:flip 14s step-end infinite}'
    '.legA{animation:leg .5s ease-in-out infinite alternate}.legB{animation:leg .5s ease-in-out infinite alternate-reverse}'
    '.tailsw{transform-box:fill-box;transform-origin:100% 100%;animation:sw 2.4s ease-in-out infinite alternate}'
    '.curtL,.curtR{transform-box:fill-box;transform-origin:50% 0;animation:cur 5s ease-in-out infinite alternate}'
    '.steam{animation:st 2.6s ease-in-out infinite}'
    '.mote{animation:mo 6s ease-in-out infinite}.m1{animation-delay:-2s}.m2{animation-delay:-4s}'
    '.tw{transform-box:fill-box;transform-origin:50% 50%;animation:tw 2.2s ease-in-out infinite}.t2{animation-delay:-1.1s}'
    '@keyframes walk{0%{transform:translate(0,0)}46%{transform:translate(96px,48px)}50%{transform:translate(96px,48px)}96%{transform:translate(0,0)}100%{transform:translate(0,0)}}'
    '@keyframes flip{0%{transform:scaleX(1)}48%{transform:scaleX(-1)}98%{transform:scaleX(1)}}'
    '@keyframes leg{from{transform:translateX(-1.5px)}to{transform:translateX(1.5px)}}'
    '@keyframes sw{from{transform:rotate(-8deg)}to{transform:rotate(10deg)}}'
    '@keyframes cur{from{transform:skewX(-2deg)}to{transform:skewX(2deg)}}'
    '@keyframes st{0%{opacity:0;transform:translateY(3px)}40%{opacity:.9}100%{opacity:0;transform:translateY(-6px)}}'
    '@keyframes mo{0%,100%{opacity:.2;transform:translateY(0)}50%{opacity:.9;transform:translateY(-6px)}}'
    '@keyframes tw{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1.1)}}'
    '@media (prefers-reduced-motion: reduce){.walk,.flip,.legA,.legB,.tailsw,.curtL,.curtR,.steam,.mote,.tw,.pop,.fly,.ring,.bob{animation:none}}')

# ---------- 時間の光（かぶせる層） ----------
def snow_view(seed=1):
    import random
    rr = random.Random(seed)
    return ''.join('<circle cx="%d" cy="%d" r="%s" fill="#ffffff" opacity="0.9"/>' % (rr.randint(20, 140), rr.randint(12, 84), rr.choice([1.2, 1.6, 2])) for _ in range(16)) + \
        '<path d="M18 80Q50 72 80 80T142 78V88H18Z" fill="#ffffff"/>'

WIN_SKY = {'morning': ('#ffd1d9', '#ffe9c9'), 'day': ('#a9d8ff', '#d8efff'), 'evening': ('#ff9a5c', '#ffd08a'), 'night': ('#1d2659', '#33407f'), 'nightoff': ('#1d2659', '#33407f')}

def window_layer(r, t, events=False):
    a, b = WIN_SKY[t]
    v = '<rect x="18" y="10" width="124" height="78" fill="%s"/><rect x="18" y="46" width="124" height="42" fill="%s"/>' % (a, b)
    if t in ('night', 'nightoff'):
        v += ''.join('<circle cx="%d" cy="%d" r="1.2" fill="#ffffff"/>' % (x, y) for x, y in [(30, 20), (60, 34), (100, 18), (128, 44), (70, 16), (46, 40)])
        v += '<circle cx="120" cy="26" r="9" fill="#fff4c2"/><circle cx="124" cy="23" r="8" fill="%s"/>' % a
        if events and t == 'night':
            v += '<path d="M60 14L98 34" stroke="#fff4c2" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/><circle cx="98" cy="34" r="3.2" fill="#ffffff"/>'
    elif t == 'evening':
        v += '<circle cx="104" cy="62" r="13" fill="#ffe08a"/>'
    elif t == 'morning':
        v += '<circle cx="36" cy="64" r="10" fill="#fff2b8"/>'
    else:
        v += '<circle cx="118" cy="24" r="9" fill="#ffe27a"/><g fill="#ffffff"><ellipse cx="48" cy="28" rx="15" ry="6"/><ellipse cx="56" cy="24" rx="9" ry="6"/></g>'
    v += snow_view() + '<path d="M80 10V88M18 49H142" stroke="#ffffff" stroke-width="5"/>'
    out = r.plane('R', 0, 0.55, 2.35, 66, 162, 160, 100, v) + r.at(1.45, 0.1, 70, soften(cactus()), 0.55)
    if events and t == 'morning':
        x, y = r.P(1.05, 0.12, 72)
        out += ('<g transform="translate(%s,%s)"><ellipse cx="0" cy="-7" rx="8" ry="6.5" fill="#7fb8f0"/><circle cx="6" cy="-12" r="4.5" fill="#7fb8f0"/><ellipse cx="-1" cy="-5" rx="4" ry="3" fill="#ffffff"/>'
                '<path d="M10 -12l4 1l-4 1.5z" fill="#ffb13d"/><circle cx="7" cy="-13" r="0.9" fill="#2c2433"/><path d="M-8 -8l-5 -3l1 5z" fill="#5c9ad6"/>'
                '<path d="M4 0v2M-2 0v2" stroke="#ffb13d" stroke-width="1.2"/></g>') % (F(x), F(y))
    return out

def beam_poly(r, t):
    if t == 'morning':
        return r.poly([r.P(0.7, 0.05), r.P(2.5, 0.05), r.P(2.6, 4.6), r.P(0.8, 4.6)], '#ffe4ec', 'opacity="0.55"')
    if t == 'evening':
        return r.poly([r.P(0.7, 0.05), r.P(2.5, 0.05), r.P(1.9, 5.4), r.P(0.1, 5.4)], '#ffb45e', 'opacity="0.55"')
    if t == 'day':
        return r.poly([r.P(0.7, 0.05), r.P(2.5, 0.05), r.P(3.5, 2.2), r.P(1.7, 2.2)], '#fffbe8', 'opacity="0.6"')
    if t == 'nightoff':
        return r.poly([r.P(0.7, 0.05), r.P(2.5, 0.05), r.P(3.0, 2.8), r.P(1.2, 2.8)], '#9fb8ff', 'opacity="0.45"')
    return ''

def time_layers(r, p, t, W=390, Hh=440, events=False):
    """t: morning / day / evening / night / nightoff -> 窓・光の筋・色・あかりの層（HTML）"""
    path = silhouette(r)
    hpx = W * Hh // 390
    def svg(inner, blend=None, defs=''):
        return '<svg width="%d" height="%d" viewBox="0 0 390 %d" aria-hidden="true" style="position:absolute;left:0;top:0;pointer-events:none%s"><defs>%s</defs>%s</svg>' % (W, hpx, Hh, ';mix-blend-mode:' + blend if blend else '', defs, inner)
    out = svg(window_layer(r, t, events))
    lights = []
    if t == 'night':
        lights = [(r.P(0.55, 4.75, 100), 170), (r.P(3.3, 3.3, 186), 210), (r.P(3.05, 3.45, 28), 170), (r.P(0, 3.0, 168), 130), (r.P(4.5, 0.3, 120), 120)]
    if t in ('night', 'nightoff'):
        mask = '<mask id="%sm%s"><path d="%s" fill="#ffffff"/>%s</mask>' % (p, t, path, ''.join('<circle cx="%s" cy="%s" r="%s" fill="url(#%sh%s)"/>' % (F(x), F(y), rad, p, t) for (x, y), rad in lights))
        grad = '<radialGradient id="%sh%s"><stop offset="0" stop-color="#000000"/><stop offset="0.55" stop-color="#000000" stop-opacity="0.75"/><stop offset="1" stop-color="#000000" stop-opacity="0"/></radialGradient>' % (p, t)
        dark = ('#5a5ea6', 0.26) if t == 'night' else ('#3d4288', 0.5)
        out += svg('<path d="%s" fill="%s" opacity="%s" mask="url(#%sm%s)"/>' % (path, dark[0], dark[1], p, t), 'multiply', grad + mask)
        if t == 'night':
            out += svg('<path d="%s" fill="#ffe3bd" opacity="0.16"/>' % path, 'multiply')
            g = ''.join('<circle cx="%s" cy="%s" r="%s" fill="url(#%sg)"/>' % (F(x), F(y), F(rad * 0.75), p) for (x, y), rad in lights)
            for k in range(10):
                x, y = r.P(0, 0.6 + k * 0.52, 168)
                g += '<circle cx="%s" cy="%s" r="6" fill="#ffe9a8" opacity="0.85"/>' % (F(x), F(y))
            out += svg(g, 'screen', '<radialGradient id="%sg"><stop offset="0" stop-color="#ffd98a" stop-opacity="0.9"/><stop offset="0.45" stop-color="#ffb84a" stop-opacity="0.35"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient>' % p)
        else:
            out += svg('<g filter="url(#%sbb)">%s</g>' % (p, beam_poly(r, t)), 'screen', '<filter id="%sbb" x="-20%%" y="-20%%" width="140%%" height="140%%"><feGaussianBlur stdDeviation="7"/></filter>' % p)
    else:
        tint = {'morning': ('#ffe0e8', 0.22), 'evening': ('#ffc48f', 0.3)}.get(t)
        if tint:
            out += svg('<path d="%s" fill="%s" opacity="%s"/>' % (path, tint[0], tint[1]), 'multiply')
        out += svg('<g filter="url(#%sbb)">%s</g>' % (p, beam_poly(r, t)), 'screen', '<filter id="%sbb" x="-20%%" y="-20%%" width="140%%" height="140%%"><feGaussianBlur stdDeviation="7"/></filter>' % p)
    return out
