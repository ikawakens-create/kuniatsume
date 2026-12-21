# 部屋ごとの置き方
from items import *

def window(sky='#bfe3ff', curtain='#ff9fb0', view=''):
    # 160x100 の平らな窓
    return ('<rect x="-8" y="-6" width="176" height="5" rx="2.5" fill="#b8865b"/>'
            '<rect x="6" y="4" width="148" height="90" rx="8" fill="#ffffff"/><rect x="12" y="10" width="136" height="78" rx="4" fill="%s"/>' % sky + view +
            '<path d="M80 10V88M12 49H148" stroke="#ffffff" stroke-width="5"/>'
            '<path d="M-2 -2Q18 2 16 46Q20 90 2 98L-2 98Z" fill="%s"/><path d="M162 -2Q142 2 144 46Q140 90 158 98L162 98Z" fill="%s"/>' % (curtain, curtain) +
            '<path d="M6 6Q10 40 6 92M154 6Q150 40 154 92" stroke="%s" stroke-width="2" fill="none"/>' % shade(curtain, 0.85) +
            '<rect x="2" y="92" width="156" height="7" rx="3" fill="#f4ece2"/>')

def clouds():
    return ('<g fill="#ffffff"><ellipse cx="44" cy="34" rx="16" ry="7"/><ellipse cx="54" cy="29" rx="10" ry="7"/><ellipse cx="112" cy="60" rx="14" ry="6"/><ellipse cx="120" cy="56" rx="8" ry="6"/></g>'
            '<circle cx="126" cy="26" r="9" fill="#ffe27a"/>')

def painting():
    return ('<rect width="100" height="72" rx="3" fill="#e7b84b"/><rect x="6" y="6" width="88" height="60" fill="#bfe8ff"/>'
            '<path d="M6 66L36 26L56 50L68 38L94 66Z" fill="#7cc0a0"/><path d="M30 34L36 26L42 34L38 32L34 35Z" fill="#ffffff"/>'
            '<circle cx="76" cy="20" r="7" fill="#ff9f6b"/><path d="M6 58Q30 50 52 58T94 56V66H6Z" fill="#5aa77c"/>')

def garland(cols=('#ff7a59', '#ffd34d', '#3dbfa6', '#5aa9ff', '#ff8fa3', '#a98bf0')):
    s = '<path d="M0 6Q60 22 120 8Q180 22 240 6" stroke="#8a6a52" stroke-width="1.6" fill="none"/>'
    for k in range(12):
        x = 10 + k * 19.5
        y = 6 + 12 * math_sin(k)
        s += '<polygon points="%s,%s %s,%s %s,%s" fill="%s"/>' % (F(x - 6), F(y), F(x + 6), F(y + 0.5), F(x), F(y + 16), cols[k % len(cols)])
    return s

def math_sin(k):
    import math
    t = ((10 + k * 19.5) % 120) / 120
    return math.sin(t * math.pi) * 0.85

def clock():
    return ('<circle cx="20" cy="20" r="19" fill="#ffffff" stroke="#3dbfa6" stroke-width="4"/>'
            '<path d="M20 20V9M20 20L28 24" stroke="#3b2f4a" stroke-width="2.4" stroke-linecap="round"/><circle cx="20" cy="20" r="2" fill="#ff7a59"/>'
            + ''.join('<circle cx="%s" cy="%s" r="1.3" fill="#3b2f4a"/>' % (F(20 + 14 * c), F(20 + 14 * s)) for c, s in [(1, 0), (0, 1), (-1, 0), (0, -1)]))

def shelf_front(W=160, H=112):
    s = '<rect width="%d" height="%d" rx="3" fill="#e2a86a"/>' % (W, H)
    books = [('#ff7a59', 30, 9), ('#5aa9ff', 26, 7), ('#ffd34d', 28, 8), ('#3dbfa6', 22, 7), ('#a98bf0', 29, 9), ('#ff8fa3', 24, 6),
             ('#5aa9ff', 27, 8), ('#ff7a59', 21, 7), ('#3dbfa6', 29, 9), ('#ffd34d', 25, 7), ('#a98bf0', 23, 8)]
    for row, y0 in enumerate([8, 44, 80]):
        s += '<rect x="7" y="%d" width="%d" height="30" fill="#8a5a3a"/>' % (y0, W - 14)
        x = 10; k = row * 3
        while x < W - 16:
            c, h, w = books[k % len(books)]
            if row == 1 and 70 < x < 100:
                s += '<circle cx="%d" cy="%d" r="9" fill="#5aa9ff"/><path d="M%d %dq4 -3 7 0q-2 4 -6 3z" fill="#6cd38b"/>' % (x + 9, y0 + 20, x + 4, y0 + 18)
                x += 22; k += 1; continue
            s += '<rect x="%d" y="%d" width="%d" height="%d" rx="1" fill="%s"/><rect x="%d" y="%d" width="%d" height="2" fill="#ffffff" opacity="0.6"/>' % (x, y0 + 30 - h, w, h, c, x, y0 + 30 - h + 5, w)
            x += w + 1; k += 1
    return s

def rug_round(c1='#ffb7a1', c2='#fff4ec', c3='#ff8f73'):
    return ('<ellipse cx="80" cy="80" rx="80" ry="80" fill="%s"/><ellipse cx="80" cy="80" rx="66" ry="66" fill="%s"/>'
            '<ellipse cx="80" cy="80" rx="54" ry="54" fill="%s"/><ellipse cx="80" cy="80" rx="40" ry="40" fill="%s"/>'
            '<ellipse cx="80" cy="80" rx="26" ry="26" fill="%s"/>' % (c1, c2, c1, c2, c3) +
            ''.join('<circle cx="%s" cy="%s" r="3" fill="%s"/>' % (F(80 + 73 * __import__('math').cos(t / 12 * 6.283)), F(80 + 73 * __import__('math').sin(t / 12 * 6.283)), c3) for t in range(12)))

def sofa(r, i, j, col='#4fb3a9'):
    s = r.box(i, j, 0.4, 2.4, 0, 54, shade(col, 1.08))
    s += r.box(i + 0.4, j, 0.9, 0.34, 0, 36, shade(col, 1.1))
    s += r.box(i + 0.4, j + 0.34, 0.86, 1.72, 0, 24, col)
    s += r.box(i + 0.46, j + 0.42, 0.7, 0.76, 24, 7, shade(col, 1.18))
    s += r.box(i + 0.46, j + 1.22, 0.7, 0.76, 24, 7, shade(col, 1.18))
    x, y = r.P(i + 0.5, j + 0.7, 46)
    s += '<g transform="translate(%s,%s) rotate(-14)"><rect x="-11" y="-11" width="22" height="22" rx="6" fill="#ffd34d"/><circle cx="0" cy="0" r="4" fill="#ffffff"/></g>' % (F(x), F(y))
    x, y = r.P(i + 0.5, j + 1.75, 46)
    s += '<g transform="translate(%s,%s) rotate(10)"><rect x="-11" y="-11" width="22" height="22" rx="6" fill="#ff8fa3"/><path d="M-6 0h12M0 -6v12" stroke="#ffffff" stroke-width="2.4"/></g>' % (F(x), F(y))
    s += r.box(i + 0.4, j + 2.06, 0.9, 0.34, 0, 36, shade(col, 1.1))
    return s

def table(r, i, j, wi, dj, h, top='#ffffff', leg='#e2a86a'):
    s = ''
    for a, b in [(0, 0), (wi - 0.12, 0), (0, dj - 0.12), (wi - 0.12, dj - 0.12)]:
        s += r.box(i + a + 0.04, j + b + 0.04, 0.08, 0.08, 0, h - 5, leg)
    s += r.box(i, j, wi, dj, h - 6, 6, top, shade(top, 0.9), shade(top, 0.8))
    return s

def sunbeam(r):
    return r.poly([r.P(0.9, 0.1), r.P(2.4, 0.1), r.P(3.6, 2.8), r.P(2.1, 2.8)], '#fffbe8', 'opacity="0.38"')

# ---------------- メインの部屋 ----------------
def main_room(r, p, hilite=None):
    s = [r.shell(p + 'w', p + 'f', base='#ffffff', trim='#ffffff')]
    s.append(r.plane('R', 0, 0.55, 2.35, 60, 150, 160, 100, window(view=clouds())))
    s.append(r.plane('R', 0, 2.7, 3.25, 118, 150, 40, 40, clock()))
    s.append(r.plane('L', 0, 0.2, 5.8, 150, 172, 240, 22, garland()))
    s.append(r.plane('L', 0, 2.3, 3.7, 78, 130, 100, 72, painting()))
    s.append(sunbeam(r))
    s.append(r.floor(1.4, 2.0, 3.3, 3.3, 160, 160, rug_round()))
    s.append(r.at(0.5, 0.5, 0, plant()))
    s.append(r.box(3.4, 0, 1.6, 0.45, 0, 112, '#f0bf86', '#e2a86a', '#c98d52'))
    s.append(r.plane('R', 0.45, 3.4, 5.0, 0, 112, 160, 112, shelf_front()))
    s.append(r.at(4.55, 0.22, 112, maneki()))
    s.append(r.at(3.85, 0.22, 112, matryoshka()))
    s.append(sofa(r, 0, 1.7))
    if hilite == 'pyramid':
        s.append(r.poly([r.P(4.75, 1.25), r.P(5.75, 1.25), r.P(5.75, 2.25), r.P(4.75, 2.25)], '#3dbfa6', 'fill-opacity="0.45" stroke="#1f8a76" stroke-width="2.4" stroke-dasharray="6 4"'))
    s.append(r.at(5.25, 1.75, 0, pyramid()))
    s.append(table(r, 2.5, 3.0, 1.1, 0.95, 26))
    s.append(r.at(3.05, 3.45, 26, eiffel(), 0.85))
    s.append(r.at(0.55, 4.75, 0, lamp()))
    s.append(r.at(4.7, 4.55, 0, catbed()))
    s.append(r.at(2.0, 5.45, 0, cactus()))
    return ''.join(s)

def main_defs(p):
    return pat_dots(p + 'w', '#ffdccb', '#fff6f0', '#ffc2a8') + pat_wood(p + 'f', '#f3c992', '#ecbd84', '#d9a26a')

# ---------------- パリの部屋 ----------------
def paris_room(r, p):
    view = ('<rect x="12" y="62" width="136" height="26" fill="#a9d6a0"/>'
            '<path d="M96 88L100 60L102 40L103.5 26L105 40L107 60L111 88L108 88Q104 76 100 88Z" fill="#8a8fa8"/><rect x="99" y="58" width="9" height="2.5" fill="#6f7490"/>'
            '<g fill="#ffffff"><ellipse cx="40" cy="30" rx="14" ry="6"/><ellipse cx="48" cy="26" rx="9" ry="6"/></g>')
    s = [r.shell(p + 'w', p + 'f', base='#ffffff', trim='#ffffff')]
    s.append(r.plane('R', 0, 0.7, 2.7, 40, 160, 160, 100, window(sky='#cfe6ff', curtain='#a8c4ee', view=view)))
    s.append(r.plane('L', 0, 3.3, 4.7, 70, 140, 80, 100,
                     '<ellipse cx="40" cy="50" rx="38" ry="48" fill="#e7b84b"/><ellipse cx="40" cy="50" rx="31" ry="41" fill="#dfeaf6"/><path d="M24 30q10 -8 20 2" stroke="#ffffff" stroke-width="4" fill="none" opacity="0.8"/>'))
    s.append(r.plane('L', 0, 1.0, 2.5, 82, 140, 100, 72,
                     '<rect width="100" height="72" rx="3" fill="#2f2b3a"/><rect x="6" y="6" width="88" height="60" fill="#fff4ec"/>'
                     '<rect x="40" y="38" width="20" height="22" rx="3" fill="#a8c4ee"/>'
                     '<g fill="#ff8fa3"><circle cx="44" cy="30" r="8"/><circle cx="56" cy="28" r="7"/><circle cx="50" cy="20" r="7"/></g><g fill="#ffd34d"><circle cx="38" cy="22" r="5"/><circle cx="62" cy="34" r="5"/></g>'
                     '<path d="M50 38V30M46 38L42 30M54 38L58 31" stroke="#5aa77c" stroke-width="2"/>'))
    s.append(r.floor(1.3, 1.6, 3.4, 3.0, 170, 150, '<rect width="170" height="150" rx="16" fill="#ffd0dc"/><rect x="10" y="10" width="150" height="130" rx="10" fill="none" stroke="#ffffff" stroke-width="4"/><circle cx="85" cy="75" r="30" fill="#ffffff" opacity="0.6"/>'))
    s.append(r.at(0.55, 0.6, 0, coatrack()))
    s.append(table(r, 4.4, 0.2, 1.1, 0.7, 40, '#fbf7ef', '#3b3548'))
    s.append(r.at(4.95, 0.55, 40, eiffel(), 0.95))
    s.append(r.at(2.1, 2.5, 0, chair('#a8c4ee')))
    s.append(r.at(3.0, 3.2, 0, croissant_table()))
    s.append(r.at(3.9, 3.9, 0, chair('#ff8fa3')))
    s.append(r.at(0.7, 4.6, 0, baguettes()))
    s.append(r.at(5.0, 3.9, 0, plant(), 0.85))
    return ''.join(s)

def paris_defs(p):
    return pat_stripe(p + 'w', '#e6eef8', '#d3e0f2', '#e7c56b') + pat_checker(p + 'f', '#f7f3ea', '#3a3646')

# ---------------- 和の部屋 ----------------
def shoji():
    s = '<rect width="160" height="100" rx="2" fill="#8a5a3a"/><rect x="6" y="6" width="148" height="88" fill="#fffaf0"/>'
    for x in range(6, 154, 21):
        s += '<rect x="%d" y="6" width="2.5" height="88" fill="#a6764f"/>' % x
    for y in range(6, 94, 22):
        s += '<rect x="6" y="%d" width="148" height="2.5" fill="#a6764f"/>' % y
    return s + '<circle cx="118" cy="40" r="16" fill="#ffd9a0" opacity="0.5"/>'

def kakejiku():
    return ('<rect x="0" y="0" width="60" height="6" rx="3" fill="#6b4a2f"/><rect x="4" y="6" width="52" height="128" fill="#c9b48a"/><rect x="10" y="14" width="40" height="108" fill="#fbf4e2"/>'
            '<path d="M14 92L26 64L34 78L40 70L48 92Z" fill="#8fa3a8"/><circle cx="36" cy="38" r="8" fill="#e8424f"/>'
            '<rect x="0" y="134" width="60" height="6" rx="3" fill="#6b4a2f"/>')

def chochin():
    return ('<path d="M20 0V8" stroke="#3b2f4a" stroke-width="2"/><rect x="12" y="8" width="16" height="4" fill="#3b2f4a"/>'
            '<ellipse cx="20" cy="30" rx="16" ry="19" fill="#ff6b5b"/><path d="M5 24H35M4 30H36M5 36H35" stroke="#e04b3d" stroke-width="1.4"/>'
            '<rect x="12" y="48" width="16" height="4" fill="#3b2f4a"/><ellipse cx="20" cy="30" rx="6" ry="9" fill="#ffd5a8" opacity="0.7"/>')

def kotatsu(r, i, j):
    s = r.box(i - 0.1, j - 0.1, 1.6, 1.4, 0, 20, '#ff9a5c', '#f2884a', '#d97338')
    s += r.box(i, j, 1.4, 1.2, 20, 5, '#a6764f')
    x, y = r.P(i + 0.7, j + 0.6, 25)
    s += '<g transform="translate(%s,%s)"><ellipse cx="0" cy="0" rx="14" ry="6" fill="#f4ece2"/>' % (F(x), F(y))
    s += ''.join('<circle cx="%s" cy="%s" r="4.4" fill="#ffa030"/>' % (a, b) for a, b in [(-6, -3), (2, -5), (6, 0), (-2, 1)]) + '</g>'
    return s

def zabuton(r, i, j, c='#7a4fb8'):
    return r.box(i, j, 0.7, 0.7, 0, 7, c)

def wa_room(r, p):
    s = [r.shell(p + 'w', p + 'f', base='#8a5a3a', trim='#a6764f', wshade=0.06)]
    for side in ('L', 'R'):
        for u in (0, 3, 5.88):
            s.append(r.plane(side, 0, u, u + 0.12, 0, r.H, 10, 10, '<rect width="10" height="10" fill="#a6764f"/>'))
        s.append(r.plane(side, 0, 0, r.n, 156, 166, 10, 10, '<rect width="10" height="10" fill="#a6764f"/>'))
    s.append(r.plane('R', 0, 0.6, 2.6, 46, 146, 160, 100, shoji()))
    s.append(r.plane('L', 0, 3.6, 4.4, 30, 150, 60, 140, kakejiku()))
    s.append(r.plane('R', 0, 4.0, 4.45, 96, 146, 40, 52, chochin()))
    s.append(r.box(0, 3.3, 0.9, 1.4, 0, 12, '#a6764f'))
    s.append(r.at(0.45, 4.0, 12, bonsai()))
    s.append(r.at(0.45, 0.6, 0, daruma()))
    s.append(r.at(4.6, 0.5, 0, maneki(), 1.0))
    s.append(zabuton(r, 2.1, 1.3, '#7a4fb8'))
    s.append(kotatsu(r, 2.3, 2.4))
    s.append(zabuton(r, 2.7, 4.2, '#e23b3b'))
    s.append(zabuton(r, 4.25, 2.7, '#3dbfa6'))
    return ''.join(s)

def wa_defs(p):
    return pat_plaster(p + 'w') + pat_tatami(p + 'f')

# ---------------- クリスマスの部屋 ----------------
def wreath():
    s = '<circle cx="30" cy="30" r="22" fill="none" stroke="#2f8f5b" stroke-width="11"/>'
    s += ''.join('<circle cx="%s" cy="%s" r="2.6" fill="#ff5a5f"/>' % (F(30 + 22 * c), F(30 + 22 * s_)) for c, s_ in [(0.7, 0.7), (-0.7, 0.7), (0.95, -0.3), (-0.95, -0.3), (0, -1)])
    return s + '<path d="M30 48l-8 10l8 -4l8 4z" fill="#e8424f"/><circle cx="30" cy="50" r="4" fill="#e8424f"/>'

def stockings():
    s = '<path d="M0 4H240" stroke="#c99a62" stroke-width="5"/>'
    for k, c in enumerate(['#e8424f', '#ffffff', '#e8424f']):
        x = 40 + k * 70
        s += '<rect x="%d" y="6" width="20" height="9" rx="3" fill="#ffffff"/><path d="M%d 15V40Q%d 50 %d 50L%d 50Q%d 50 %d 40V15Z" fill="%s" stroke="#d6cfc4" stroke-width="%s"/>' % (
            x, x + 2, x + 2, x + 10, x + 26, x + 30, x + 18, c, 1 if c == '#ffffff' else 0)
    return s

def lights():
    s = '<path d="M0 4Q30 16 60 6Q90 16 120 6Q150 16 180 6Q210 16 240 4" stroke="#3b2f4a" stroke-width="1" fill="none"/>'
    cols = ['#ffd34d', '#ff5a5f', '#5aa9ff', '#6cd38b']
    for k in range(16):
        x = 8 + k * 15
        y = 9 + 5 * __import__('math').sin((x % 60) / 60 * 3.1416)
        s += '<circle cx="%s" cy="%s" r="6" fill="%s" opacity="0.3"/><circle cx="%s" cy="%s" r="2.8" fill="%s"/>' % (F(x), F(y + 3), cols[k % 4], F(x), F(y + 3), cols[k % 4])
    return s

def fireplace(r, i, j):
    s = r.box(i, j, 0.5, 1.8, 0, 72, '#f1e6da', '#e6d7c6', '#cfbca8')
    s += r.box(i, j - 0.1, 0.65, 2.0, 72, 8, '#fff8ef')
    front = ('<rect width="180" height="72" fill="#f1e6da"/><rect x="40" y="20" width="100" height="52" rx="40" fill="#3b2f4a"/>'
             '<path d="M70 72Q62 52 78 40Q76 54 88 48Q86 34 98 26Q100 44 110 46Q120 56 110 72Z" fill="#ff8c3a"/><path d="M80 72Q78 60 90 54Q92 62 100 60Q104 66 100 72Z" fill="#ffd34d"/>'
             '<path d="M60 70h60" stroke="#8a5a3a" stroke-width="5"/>')
    s += r.plane('L', i + 0.5, j, j + 1.8, 0, 72, 180, 72, front)
    return s

def xmas_room(r, p):
    s = [r.shell(p + 'w', p + 'f', base='#fff6dd', trim='#fff6dd', wshade=0.1)]
    s.append(r.plane('L', 0, 0.2, 5.8, 156, 176, 240, 20, lights()))
    s.append(r.plane('R', 0, 0.2, 5.8, 156, 176, 240, 20, lights()))
    s.append(r.plane('R', 0, 0.7, 2.5, 50, 140, 160, 100, window(sky='#24406b', curtain='#e8424f',
                     view='<g fill="#ffffff">' + ''.join('<circle cx="%d" cy="%d" r="2"/>' % (x, y) for x, y in [(30, 24), (60, 46), (100, 20), (130, 50), (44, 70), (118, 78), (84, 64)]) + '</g><circle cx="120" cy="28" r="8" fill="#fff0b8"/><path d="M12 80Q60 66 148 80V88H12Z" fill="#ffffff"/>')))
    s.append(r.plane('R', 0, 2.75, 3.45, 70, 140, 60, 60, wreath()))
    s.append(fireplace(r, 0, 2.0))
    s.append(r.plane('L', 0, 3.95, 5.75, 62, 112, 240, 50, stockings()))
    s.append(r.floor(1.5, 1.6, 3.2, 3.2, 160, 160, '<rect width="160" height="160" rx="18" fill="#fff6dd"/><rect x="10" y="10" width="140" height="140" rx="12" fill="none" stroke="#e8424f" stroke-width="5" stroke-dasharray="14 8"/>'))
    s.append(r.at(4.6, 0.95, 0, xtree()))
    s.append(r.at(3.7, 1.5, 0, present('#5aa9ff', '#ffffff')))
    s.append(r.at(4.3, 2.05, 0, present('#e8424f', '#ffd34d', 1.2)))
    s.append(r.at(5.2, 2.2, 0, present('#ffd34d', '#e8424f', 0.8)))
    s.append(r.at(2.6, 4.4, 0, snowman()))
    s.append(r.at(1.2, 4.9, 0, present('#a98bf0', '#ffffff', 0.9)))
    return ''.join(s)

def xmas_defs(p):
    return pat_xmas(p + 'w') + pat_wood(p + 'f', '#b9754a', '#ad6a40', '#8e5432')
