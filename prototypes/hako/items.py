# 箱庭の部品（すべて手描きSVG）
HW, HH = 28, 14

def F(v):
    return ('%.1f' % v).rstrip('0').rstrip('.')

def pts(ps):
    return ' '.join('%s,%s' % (F(x), F(y)) for x, y in ps)

def shade(h, k):
    h = h.lstrip('#'); r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    if k <= 1:
        r, g, b = r * k, g * k, b * k
    else:
        t = k - 1; r, g, b = r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t
    return '#%02x%02x%02x' % (int(r), int(g), int(b))


class Room:
    def __init__(self, cx=195, top=210, n=6, tw=56, wallh=180):
        self.cx, self.top, self.n, self.hw, self.hh, self.H = cx, top, n, tw / 2, tw / 4, wallh

    def P(self, i, j, z=0):
        return (self.cx + (i - j) * self.hw, self.top + (i + j) * self.hh - z)

    def poly(self, ps, fill, extra=''):
        return '<polygon points="%s" fill="%s" %s/>' % (pts(ps), fill, extra)

    def box(self, i, j, wi, dj, z0, hz, top, left=None, right=None, extra=''):
        left = left or shade(top, 0.9); right = right or shade(top, 0.76)
        P = self.P
        A, B, C, D = P(i, j, z0 + hz), P(i + wi, j, z0 + hz), P(i + wi, j + dj, z0 + hz), P(i, j + dj, z0 + hz)
        Bb, Cb, Db = P(i + wi, j, z0), P(i + wi, j + dj, z0), P(i, j + dj, z0)
        return self.poly([D, C, Cb, Db], left, extra) + self.poly([B, C, Cb, Bb], right, extra) + self.poly([A, B, C, D], top, extra)

    def plane(self, kind, off, u0, u1, z0, z1, W, H, inner):
        # kind R: 面 j=off（iに沿う）／ kind L: 面 i=off（jに沿う）。平らな W×H の絵を貼る
        L = u1 - u0
        if kind == 'R':
            o = self.P(u0, off, z1); xv = (L * self.hw / W, L * self.hh / W)
        else:
            o = self.P(off, u1, z1); xv = (L * self.hw / W, -L * self.hh / W)
        yv = (0, (z1 - z0) / H)
        return '<g transform="matrix(%s,%s,%s,%s,%s,%s)">%s</g>' % (F4(xv[0]), F4(xv[1]), F4(yv[0]), F4(yv[1]), F(o[0]), F(o[1]), inner)

    def floor(self, i0, j0, wi, dj, W, H, inner, z=0):
        o = self.P(i0, j0, z)
        xv = (wi * self.hw / W, wi * self.hh / W); yv = (-dj * self.hw / H, dj * self.hh / H)
        return '<g transform="matrix(%s,%s,%s,%s,%s,%s)">%s</g>' % (F4(xv[0]), F4(xv[1]), F4(yv[0]), F4(yv[1]), F(o[0]), F(o[1]), inner)

    def at(self, i, j, z, svg, s=1.0):
        x, y = self.P(i, j, z)
        return '<g transform="translate(%s,%s)%s">%s</g>' % (F(x), F(y), '' if s == 1 else ' scale(%s)' % s, svg)

    def shadow(self, i, j, rx=22, ry=9, op=0.16):
        x, y = self.P(i, j)
        return '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="#3a2440" opacity="%s"/>' % (F(x), F(y), rx, ry, op)

    def shell(self, pat_wall, pat_floor, slab='#e7c49a', slab2='#d3a874', base='#ffffff', trim='#ffffff', wshade=0.08):
        n, H, P = self.n, self.H, self.P
        s = []
        d = 16
        a, b, c = P(0, n), P(n, n), P(n, 0)
        s.append(self.poly([a, b, (b[0], b[1] + d), (a[0], a[1] + d)], slab))
        s.append(self.poly([c, b, (b[0], b[1] + d), (c[0], c[1] + d)], slab2))
        s.append(self.floor(0, 0, n, n, n * 40, n * 40, '<rect width="%d" height="%d" fill="url(#%s)"/>' % (n * 40, n * 40, pat_floor)))
        # 壁ぎわの影
        s.append(self.floor(0, 0, n, 0.5, 100, 20, '<rect width="100" height="20" fill="#3a2440" opacity="0.07"/>'))
        s.append(self.floor(0, 0, 0.5, n, 20, 100, '<rect width="20" height="100" fill="#3a2440" opacity="0.07"/>'))
        s.append(self.plane('L', 0, 0, n, 0, H, n * 40, H, '<rect width="%d" height="%d" fill="url(#%s)"/><rect width="%d" height="%d" fill="#2a1830" opacity="%s"/>' % (n * 40, H, pat_wall, n * 40, H, wshade)))
        s.append(self.plane('R', 0, 0, n, 0, H, n * 40, H, '<rect width="%d" height="%d" fill="url(#%s)"/>' % (n * 40, H, pat_wall)))
        s.append(self.plane('L', 0, 0, n, 0, 9, 10, 10, '<rect width="10" height="10" fill="%s"/>' % shade(base, 0.93)))
        s.append(self.plane('R', 0, 0, n, 0, 9, 10, 10, '<rect width="10" height="10" fill="%s"/>' % base))
        # かべの上のふち（厚み）
        t = 8
        A, B, C = P(0, n, H), P(0, 0, H), P(n, 0, H)
        s.append(self.poly([A, B, (B[0], B[1] - t), (A[0] - t, A[1] - t / 2)], trim))
        s.append(self.poly([B, C, (C[0] + t, C[1] - t / 2), (B[0], B[1] - t)], shade(trim, 0.96)))
        s.append(self.poly([(A[0] - t, A[1] - t / 2), A, (A[0], A[1] + H), (A[0] - t, A[1] + H - t / 2)], shade(trim, 0.86)))
        s.append(self.poly([C, (C[0] + t, C[1] - t / 2), (C[0] + t, C[1] + H - t / 2), (C[0], C[1] + H)], shade(trim, 0.78)))
        return ''.join(s)

    def grid(self, color='#ffffff', op=0.7):
        n, P = self.n, self.P
        L = []
        for k in range(n + 1):
            a, b = P(k, 0), P(k, n); L.append('<line x1="%s" y1="%s" x2="%s" y2="%s"/>' % (F(a[0]), F(a[1]), F(b[0]), F(b[1])))
            a, b = P(0, k), P(n, k); L.append('<line x1="%s" y1="%s" x2="%s" y2="%s"/>' % (F(a[0]), F(a[1]), F(b[0]), F(b[1])))
        return '<g stroke="%s" stroke-width="1.3" stroke-dasharray="4 4" opacity="%s">%s</g>' % (color, op, ''.join(L))


def F4(v):
    return ('%.4f' % v).rstrip('0').rstrip('.') or '0'

# ---------------- 柄（パターン） ----------------

def pat_dots(pid, bg, dot, dot2=None):
    return ('<pattern id="%s" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="%s"/>'
            '<circle cx="6" cy="6" r="2.6" fill="%s"/><circle cx="18" cy="18" r="2.6" fill="%s"/></pattern>') % (pid, bg, dot, dot2 or dot)

def pat_stripe(pid, bg, st, line):
    return ('<pattern id="%s" width="26" height="40" patternUnits="userSpaceOnUse"><rect width="26" height="40" fill="%s"/>'
            '<rect x="0" width="11" height="40" fill="%s"/><rect x="17" width="1.5" height="40" fill="%s"/></pattern>') % (pid, bg, st, line)

def pat_wood(pid, a, b, line):
    return ('<pattern id="%s" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="%s"/>'
            '<rect y="20" width="80" height="20" fill="%s"/>'
            '<path d="M0 20H80M0 40H80M30 0V20M70 20V40M10 20V40" stroke="%s" stroke-width="1.6"/>'
            '<path d="M38 8q8 -2 18 1M12 30q10 -2 20 1" stroke="%s" stroke-width="1" fill="none" opacity="0.6"/></pattern>') % (pid, a, b, line, line)

def pat_checker(pid, a, b):
    return ('<pattern id="%s" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="%s"/>'
            '<rect width="40" height="40" fill="%s"/><rect x="40" y="40" width="40" height="40" fill="%s"/></pattern>') % (pid, a, b, b)

def pat_tatami(pid):
    return ('<pattern id="%s" width="80" height="160" patternUnits="userSpaceOnUse"><rect width="80" height="160" fill="#d3dc9c"/>'
            '<g stroke="#bcc884" stroke-width="1">' + ''.join('<path d="M%d 0V160"/>' % x for x in range(4, 80, 5)) + '</g>'
            '<rect x="1" y="1" width="78" height="78" fill="none" stroke="#4f6b3c" stroke-width="3"/>'
            '<rect x="1" y="81" width="78" height="78" fill="none" stroke="#4f6b3c" stroke-width="3"/></pattern>') % pid

def pat_plaster(pid):
    return ('<pattern id="%s" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#f1e4c6"/>'
            '<circle cx="7" cy="9" r="0.9" fill="#d9c79e"/><circle cx="27" cy="21" r="0.8" fill="#d9c79e"/><circle cx="16" cy="33" r="0.7" fill="#d9c79e"/></pattern>') % pid

def pat_xmas(pid):
    star = 'M0 -4L1.1 -1.1L4 0L1.1 1.1L0 4L-1.1 1.1L-4 0L-1.1 -1.1Z'
    return ('<pattern id="%s" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#2f6f55"/>'
            '<path d="%s" fill="#fff6dd" transform="translate(9,9)"/><circle cx="27" cy="27" r="1.8" fill="#f2c14e"/>'
            '<circle cx="27" cy="9" r="1" fill="#fff6dd" opacity="0.7"/></pattern>') % (pid, star)

# ---------------- 置物（原点＝足もと中央） ----------------

def eiffel():
    return ('<ellipse cx="0" cy="0" rx="17" ry="6" fill="#6b5a4e"/><ellipse cx="0" cy="-2" rx="17" ry="6" fill="#8d7a6b"/>'
            '<path d="M-14 -2Q-8 -14 -5 -30L-3 -52L-1.6 -66L0 -78L1.6 -66L3 -52L5 -30Q8 -14 14 -2L9 -2Q4 -12 0 -13Q-4 -12 -9 -2Z" fill="#a0806a"/>'
            '<path d="M-1 -3Q-4 -12 -6 -26M1 -3Q4 -12 6 -26" stroke="#7c6252" stroke-width="1" fill="none"/>'
            '<rect x="-9" y="-32" width="18" height="3.5" rx="1" fill="#7c6252"/><rect x="-5.5" y="-54" width="11" height="3" rx="1" fill="#7c6252"/>'
            '<path d="M-4 -46L4 -38M4 -46L-4 -38M-3 -62L3 -56M3 -62L-3 -56" stroke="#c8a58a" stroke-width="0.8"/>'
            '<circle cx="0" cy="-79" r="1.6" fill="#ffd34d"/>')

def maneki():
    return ('<ellipse cx="0" cy="0" rx="13" ry="4.5" fill="#3a2440" opacity="0.15"/>'
            '<ellipse cx="0" cy="-12" rx="12" ry="12.5" fill="#fffdf8" stroke="#4a3a52" stroke-width="1.2"/>'
            '<path d="M-10 -36L-8 -46L-2 -38ZM10 -36L8 -46L2 -38Z" fill="#fffdf8" stroke="#4a3a52" stroke-width="1.2" stroke-linejoin="round"/>'
            '<path d="M-8 -38L-7.3 -43L-4 -39ZM8 -38L7.3 -43L4 -39Z" fill="#ff9fb0"/>'
            '<circle cx="0" cy="-29" r="11.5" fill="#fffdf8" stroke="#4a3a52" stroke-width="1.2"/>'
            '<path d="M-6 -30q2 2 4 0M2 -30q2 2 4 0" stroke="#3b2f4a" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
            '<path d="M-1.5 -26q1.5 1.5 3 0" stroke="#3b2f4a" stroke-width="1" fill="none"/>'
            '<ellipse cx="-7" cy="-26" rx="2" ry="1.2" fill="#ffb3c1"/><ellipse cx="7" cy="-26" rx="2" ry="1.2" fill="#ffb3c1"/>'
            '<path d="M-9 -19Q0 -15 9 -19" stroke="#e8424f" stroke-width="3" fill="none" stroke-linecap="round"/>'
            '<circle cx="0" cy="-15.5" r="2.6" fill="#ffcf3f" stroke="#c99a1d" stroke-width="0.8"/>'
            '<ellipse cx="12" cy="-38" rx="4.5" ry="6" fill="#fffdf8" stroke="#4a3a52" stroke-width="1.2"/>'
            '<ellipse cx="-3" cy="-8" rx="6" ry="4" fill="#ffd34d" stroke="#c99a1d" stroke-width="0.9"/>'
            '<circle cx="5" cy="-5" r="1.6" fill="#e86b9a"/><circle cx="-8" cy="-5" r="1.4" fill="#5cc3a5"/>')

def matryoshka(c='#e8424f'):
    return ('<ellipse cx="0" cy="0" rx="10" ry="3.5" fill="#3a2440" opacity="0.15"/>'
            '<path d="M-10 0Q-13 -14 -7 -20Q-11 -26 -8 -33Q0 -41 8 -33Q11 -26 7 -20Q13 -14 10 0Z" fill="%s"/>'
            '<circle cx="0" cy="-27" r="6" fill="#ffe6d0"/><path d="M-6 -29Q0 -36 6 -29" fill="#ffcf3f"/>'
            '<circle cx="-2" cy="-26" r="0.9" fill="#3b2f4a"/><circle cx="2" cy="-26" r="0.9" fill="#3b2f4a"/>'
            '<circle cx="-3.5" cy="-24" r="1.2" fill="#ff8fa3"/><circle cx="3.5" cy="-24" r="1.2" fill="#ff8fa3"/>'
            '<ellipse cx="0" cy="-9" rx="6" ry="7" fill="#fff6e8"/><circle cx="0" cy="-9" r="2.6" fill="#ffcf3f"/>'
            '<circle cx="-3" cy="-12" r="1.4" fill="%s"/><circle cx="3" cy="-12" r="1.4" fill="%s"/><circle cx="0" cy="-5" r="1.4" fill="#5cc3a5"/>') % (c, c, c)

def pyramid(s=1.0, h=46):
    a, b = 25.2 * s, 12.6 * s
    return ('<ellipse cx="0" cy="2" rx="%s" ry="%s" fill="#3a2440" opacity="0.14"/>' % (F(a + 4), F(b + 3)) +
            '<polygon points="0,%s %s,0 0,%s" fill="#f4cd83"/>' % (F(-h), F(-a), F(b)) +
            '<polygon points="0,%s 0,%s %s,0" fill="#d9a456"/>' % (F(-h), F(b), F(a)) +
            '<path d="M%s %sL%s %sM%s %sL%s %s" stroke="#e5b56a" stroke-width="1"/>' % (F(-a * .66), F(-h * .33 + b * .2), F(b * .0), F(-h * .33 + b * .55), F(-a * .33), F(-h * .66 + b * .1), F(0), F(-h * .66 + b * .3)) +
            '<path d="M0 %sL%s %s" stroke="#c18d42" stroke-width="1"/>' % (F(-h * .5 + b * .5), F(a * .5), F(-h * .5 + 0)))

def cactus():
    return ('<ellipse cx="0" cy="0" rx="13" ry="4.5" fill="#3a2440" opacity="0.15"/>'
            '<path d="M-11 -14L11 -14L8 0L-8 0Z" fill="#e2774a"/><rect x="-12" y="-17" width="24" height="5" rx="2" fill="#f08a5d"/>'
            '<path d="M-9 -8l3 -3l3 3l3 -3l3 3l3 -3l3 3" stroke="#ffe08a" stroke-width="1.4" fill="none"/>'
            '<rect x="-5" y="-48" width="10" height="33" rx="5" fill="#5bbf6a"/>'
            '<path d="M-5 -28h-5a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 6 0v5h2z" fill="#4fae5e"/>'
            '<path d="M5 -34h4a3 3 0 0 0 3 -3v-6a3 3 0 0 0 -6 0v3h-1z" fill="#4fae5e"/>'
            '<path d="M-1.5 -45v26M1.5 -45v26" stroke="#3f9a4e" stroke-width="0.8"/>'
            '<circle cx="0" cy="-50" r="3.6" fill="#ff7aa8"/><circle cx="0" cy="-50" r="1.4" fill="#ffd34d"/>')

def globe():
    return ('<ellipse cx="0" cy="0" rx="10" ry="3.5" fill="#8a5a3a"/><rect x="-1.5" y="-10" width="3" height="10" fill="#8a5a3a"/>'
            '<circle cx="0" cy="-24" r="13" fill="#5aa9ff"/>'
            '<path d="M-9 -31q4 -4 8 -1q2 4 -3 6q-4 0 -5 -5ZM2 -22q5 -3 8 1q0 6 -5 7q-4 -2 -3 -8ZM-7 -18q3 0 3 3q-2 2 -4 0z" fill="#6cd38b"/>'
            '<path d="M-14 -16A15 15 0 0 0 10 -38" stroke="#c99a1d" stroke-width="2" fill="none"/>')

def plant():
    return ('<ellipse cx="0" cy="0" rx="17" ry="6" fill="#3a2440" opacity="0.15"/>'
            '<path d="M-13 -22L13 -22L10 0L-10 0Z" fill="#fffaf2"/><path d="M-13 -22L13 -22L12.4 -17L-12.4 -17Z" fill="#ffd0b8"/>'
            '<path d="M0 -22Q-2 -40 -14 -52M0 -22Q2 -46 10 -66M0 -22Q6 -34 20 -40M0 -22Q-8 -30 -22 -32" stroke="#3f8f55" stroke-width="2" fill="none"/>'
            '<ellipse cx="-16" cy="-56" rx="12" ry="8" fill="#4fae64" transform="rotate(-30 -16 -56)"/>'
            '<ellipse cx="11" cy="-70" rx="10" ry="13" fill="#5bbf6a" transform="rotate(15 11 -70)"/>'
            '<ellipse cx="22" cy="-42" rx="12" ry="7" fill="#3f9a55" transform="rotate(20 22 -42)"/>'
            '<ellipse cx="-23" cy="-33" rx="11" ry="6.5" fill="#56b866" transform="rotate(-10 -23 -33)"/>'
            '<path d="M-21 -60l6 6M8 -78l4 10M18 -46l7 4" stroke="#bfe8c4" stroke-width="1.2" opacity="0.8"/>')

def lamp():
    return ('<ellipse cx="0" cy="0" rx="11" ry="4.5" fill="#3a2440" opacity="0.15"/><ellipse cx="0" cy="-1" rx="9" ry="3.5" fill="#4a3a52"/>'
            '<rect x="-1.5" y="-92" width="3" height="91" fill="#4a3a52"/>'
            '<circle cx="0" cy="-86" r="30" fill="#ffe9a8" opacity="0.35"/>'
            '<path d="M-14 -84L14 -84L9 -108L-9 -108Z" fill="#ffd56b"/><path d="M-14 -84L14 -84L13 -88L-13 -88Z" fill="#f3b93f"/>')

def catbed():
    return ('<ellipse cx="0" cy="0" rx="30" ry="13" fill="#3a2440" opacity="0.15"/>'
            '<ellipse cx="0" cy="-5" rx="29" ry="13" fill="#9b7bd1"/><ellipse cx="0" cy="-8" rx="23" ry="9" fill="#f7efff"/>'
            '<ellipse cx="-2" cy="-13" rx="15" ry="7.5" fill="#ffad5c"/>'
            '<path d="M-14 -11q-4 6 6 6q10 0 18 -4" stroke="#ffad5c" stroke-width="5" fill="none" stroke-linecap="round"/>'
            '<path d="M-8 -18q2 6 0 10M-2 -20q2 6 0 11M4 -19q2 5 0 10" stroke="#f08a3c" stroke-width="1.6" fill="none"/>'
            '<circle cx="11" cy="-15" r="7" fill="#ffad5c"/><path d="M6 -19l1 -6l4 4ZM16 -19l-1 -6l-4 4Z" fill="#ffad5c"/>'
            '<path d="M8 -15q1.5 1 3 0M12.5 -15q1.5 1 3 0" stroke="#3b2f4a" stroke-width="1" fill="none"/>'
            '<text x="20" y="-26" font-size="9" font-weight="800" fill="#7a5cb8">z</text><text x="26" y="-33" font-size="7" font-weight="800" fill="#7a5cb8">z</text>')

def daruma():
    return ('<ellipse cx="0" cy="0" rx="11" ry="4" fill="#3a2440" opacity="0.15"/>'
            '<path d="M-12 -2Q-15 -22 0 -28Q15 -22 12 -2Q0 3 -12 -2Z" fill="#e23b3b"/>'
            '<ellipse cx="0" cy="-16" rx="7" ry="6.5" fill="#fff4e4"/><circle cx="-2.6" cy="-17" r="1.8" fill="#2c2433"/><circle cx="2.6" cy="-17" r="1.8" fill="#fff4e4" stroke="#2c2433" stroke-width="0.8"/>'
            '<path d="M-4 -12q4 2 8 0" stroke="#2c2433" stroke-width="1" fill="none"/><path d="M-6 -6q6 3 12 0" stroke="#ffcf3f" stroke-width="1.5" fill="none"/>')

def bonsai():
    return ('<ellipse cx="0" cy="0" rx="18" ry="5" fill="#3a2440" opacity="0.15"/>'
            '<path d="M-16 -8L16 -8L13 0L-13 0Z" fill="#4a6b7c"/><rect x="-17" y="-10" width="34" height="3" rx="1.5" fill="#5d8597"/>'
            '<path d="M0 -10Q-3 -20 4 -26Q10 -30 6 -36" stroke="#7a5236" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
            '<ellipse cx="-8" cy="-30" rx="11" ry="6" fill="#4f8f4a"/><ellipse cx="8" cy="-38" rx="12" ry="6.5" fill="#5da357"/><ellipse cx="12" cy="-27" rx="8" ry="4.5" fill="#4f8f4a"/>')

def snowman():
    return ('<ellipse cx="0" cy="0" rx="13" ry="4.5" fill="#3a2440" opacity="0.15"/>'
            '<circle cx="0" cy="-11" r="11" fill="#ffffff" stroke="#d5dde8" stroke-width="1"/><circle cx="0" cy="-28" r="8" fill="#ffffff" stroke="#d5dde8" stroke-width="1"/>'
            '<rect x="-7" y="-41" width="14" height="4" rx="1" fill="#3b2f4a"/><rect x="-4.5" y="-48" width="9" height="8" rx="1" fill="#3b2f4a"/>'
            '<path d="M-8 -21q8 4 16 0l1 5q-3 1 -4 6l-3 -1q1 -3 0 -5q-5 1 -10 0z" fill="#e8424f"/>'
            '<circle cx="-2.5" cy="-29" r="1" fill="#3b2f4a"/><circle cx="2.5" cy="-29" r="1" fill="#3b2f4a"/><path d="M0 -27l5 1.5l-5 1z" fill="#ff8c3a"/>'
            '<circle cx="0" cy="-12" r="1.2" fill="#3b2f4a"/><circle cx="0" cy="-7" r="1.2" fill="#3b2f4a"/>')

def present(c='#e8424f', rib='#ffd34d', w=1.0):
    a, b = 13 * w, 6.5 * w
    h = 15 * w
    return ('<polygon points="%s,%s 0,%s 0,%s %s,%s" fill="%s"/>' % (F(-a), F(-h), F(b - h), F(b), F(-a), 0, shade(c, 0.95)) +
            '<polygon points="0,%s %s,%s %s,0 0,%s" fill="%s"/>' % (F(b - h), F(a), F(-h), F(a), F(b), shade(c, 0.78)) +
            '<polygon points="0,%s %s,%s 0,%s %s,%s" fill="%s"/>' % (F(-b - h), F(a), F(-h), F(b - h), F(-a), F(-h), shade(c, 1.15)) +
            '<path d="M%s %sL%s %sL%s %s" stroke="%s" stroke-width="2.6" fill="none"/>' % (F(-a / 2), F(-h - b / 2), F(-a / 2), F(-b / 2), F(-a / 2), F(-b / 2), rib) +
            '<path d="M%s %sL%s %sL%s %s" stroke="%s" stroke-width="2.6" fill="none"/>' % (F(a / 2), F(-h - b / 2), F(a / 2), F(-b / 2), F(a / 2), F(-b / 2), rib) +
            '<path d="M%s %sL%s %s" stroke="%s" stroke-width="2.6"/>' % (F(-a / 2), F(-h - b / 2), F(a / 2), F(-h + b / 2 - b), rib) +
            '<path d="M0 %sq-7 -7 -2 -8q2 2 2 8q0 -6 2 -8q5 1 -2 8z" fill="%s"/>' % (F(-h - 1), rib))

def xtree():
    tiers = ''
    for k, (w, y) in enumerate([(40, -22), (32, -50), (23, -76)]):
        tiers += '<path d="M%s %sQ0 %s %s %sL0 %sZ" fill="%s"/>' % (-w, y, y + 10, w, y, y - 42, ['#2f8f5b', '#38a066', '#43b072'][k])
    orn = ''.join('<circle cx="%s" cy="%s" r="3.2" fill="%s"/>' % (x, y, c) for x, y, c in
                  [(-20, -26, '#ff5a5f'), (12, -28, '#ffd34d'), (-6, -40, '#5aa9ff'), (24, -36, '#ff7aa8'), (-12, -58, '#ffd34d'), (10, -60, '#ff5a5f'), (0, -82, '#5aa9ff'), (-28, -34, '#ffffff')])
    return ('<ellipse cx="0" cy="0" rx="36" ry="12" fill="#3a2440" opacity="0.15"/>'
            '<path d="M-12 -14L12 -14L9 0L-9 0Z" fill="#c9452f"/><rect x="-14" y="-17" width="28" height="5" rx="2" fill="#e05a3f"/>' + tiers +
            '<path d="M-30 -30Q0 -18 30 -36M-22 -56Q0 -46 20 -62" stroke="#fff0b8" stroke-width="1.6" fill="none" stroke-dasharray="1 4" stroke-linecap="round"/>' + orn +
            '<path d="M0 -128L3.5 -120L12 -120L5 -115L8 -107L0 -112L-8 -107L-5 -115L-12 -120L-3.5 -120Z" fill="#ffd34d" stroke="#e5a91a" stroke-width="1"/>')

def croissant_table():
    # 丸いカフェテーブルとクロワッサン
    return ('<ellipse cx="0" cy="0" rx="16" ry="6" fill="#3a2440" opacity="0.16"/><ellipse cx="0" cy="-1" rx="9" ry="3.5" fill="#3b3548"/>'
            '<rect x="-2" y="-34" width="4" height="33" fill="#3b3548"/>'
            '<ellipse cx="0" cy="-35" rx="24" ry="11" fill="#d9d2c4"/><ellipse cx="0" cy="-37" rx="24" ry="11" fill="#fbf7ef"/>'
            '<ellipse cx="-6" cy="-38" rx="9" ry="4" fill="#ffffff" stroke="#e3dccd" stroke-width="1"/>'
            '<path d="M-13 -39Q-6 -45 1 -39Q-6 -36 -13 -39Z" fill="#e7a04a"/><path d="M-10 -40l1 -3M-6 -40l0 -3.5M-2 -40l-1 -3" stroke="#b8732b" stroke-width="1"/>'
            '<path d="M7 -44h7v5q0 3 -3.5 3t-3.5 -3z" fill="#ffffff" stroke="#c9bfae" stroke-width="1"/><path d="M14 -42q3 0 3 2t-3 2" stroke="#c9bfae" stroke-width="1" fill="none"/>'
            '<path d="M9 -47q1 -2 0 -4M12 -47q1 -2 0 -4" stroke="#c9bfae" stroke-width="0.8" fill="none"/>')

def chair(c='#ff8fa3'):
    return ('<ellipse cx="0" cy="0" rx="11" ry="4.5" fill="#3a2440" opacity="0.14"/>'
            '<path d="M-8 -2L-8 -20M8 -2L8 -20M-3 2L-3 -18M3 -6L3 -20" stroke="#3b3548" stroke-width="1.8"/>'
            '<ellipse cx="0" cy="-21" rx="11" ry="5" fill="%s"/>' % c +
            '<path d="M-10 -22Q-12 -44 0 -46Q12 -44 10 -22" stroke="#3b3548" stroke-width="2" fill="none"/>'
            '<path d="M-6 -24Q-7 -38 0 -40Q7 -38 6 -24" stroke="#3b3548" stroke-width="1.4" fill="none"/>')

def coatrack():
    return ('<ellipse cx="0" cy="0" rx="10" ry="4" fill="#3a2440" opacity="0.15"/><path d="M-9 0L0 -8L9 0" stroke="#7a5236" stroke-width="2.4" fill="none"/>'
            '<rect x="-1.4" y="-96" width="2.8" height="90" fill="#7a5236"/><path d="M0 -90l-8 -5M0 -90l8 -5" stroke="#7a5236" stroke-width="2"/>'
            '<ellipse cx="-9" cy="-96" rx="10" ry="4" fill="#e23b3b"/><circle cx="-9" cy="-100" r="1.6" fill="#e23b3b"/>'
            '<path d="M7 -94q4 18 -2 34q-6 4 -8 0q4 -16 2 -32z" fill="#5aa9ff"/><path d="M5 -94q5 12 2 24" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.7"/>')

def baguettes():
    return ('<ellipse cx="0" cy="0" rx="12" ry="4.5" fill="#3a2440" opacity="0.15"/>'
            '<rect x="-7" y="-30" width="4.5" height="26" rx="2.2" fill="#e7a04a" transform="rotate(-10 -5 -17)"/>'
            '<rect x="1" y="-34" width="4.5" height="30" rx="2.2" fill="#dd9340" transform="rotate(8 3 -19)"/>'
            '<path d="M-10 -16L10 -16L8 0L-8 0Z" fill="#c99a62"/><path d="M-10 -16L10 -16L9.5 -13L-9.5 -13Z" fill="#b07f48"/>'
            '<path d="M-9 -9H9M-8.5 -5H8.5" stroke="#b07f48" stroke-width="1"/>')

def sparkle(x, y, r=5, c='#ffffff'):
    return '<path d="M%s %sQ%s %s %s %sQ%s %s %s %sQ%s %s %s %sQ%s %s %s %sZ" fill="%s"/>' % (
        F(x), F(y - r), F(x), F(y), F(x + r), F(y), F(x), F(y), F(x), F(y + r), F(x), F(y), F(x - r), F(y), F(x), F(y), F(x), F(y - r), c)

# ---------------- 国旗（小） ----------------
def flag(code, w=22, h=15, x=0, y=0):
    g = '<g transform="translate(%s,%s)">' % (F(x), F(y))
    c = {
        'jp': '<rect width="%s" height="%s" fill="#ffffff"/><circle cx="%s" cy="%s" r="%s" fill="#e0263b"/>' % (w, h, w / 2, h / 2, h * .3),
        'fr': '<rect width="%s" height="%s" fill="#ffffff"/><rect width="%s" height="%s" fill="#1f4fbf"/><rect x="%s" width="%s" height="%s" fill="#e0263b"/>' % (w, h, w / 3, h, w * 2 / 3, w / 3, h),
        'it': '<rect width="%s" height="%s" fill="#ffffff"/><rect width="%s" height="%s" fill="#1d9a52"/><rect x="%s" width="%s" height="%s" fill="#e0263b"/>' % (w, h, w / 3, h, w * 2 / 3, w / 3, h),
        'mx': '<rect width="%s" height="%s" fill="#ffffff"/><rect width="%s" height="%s" fill="#0f7a47"/><rect x="%s" width="%s" height="%s" fill="#d1263b"/><circle cx="%s" cy="%s" r="%s" fill="#9a6a2c"/>' % (w, h, w / 3, h, w * 2 / 3, w / 3, h, w / 2, h / 2, h * .14),
        'ru': '<rect width="%s" height="%s" fill="#ffffff"/><rect y="%s" width="%s" height="%s" fill="#1f4fbf"/><rect y="%s" width="%s" height="%s" fill="#d1263b"/>' % (w, h, h / 3, w, h / 3, h * 2 / 3, w, h / 3),
        'de': '<rect width="%s" height="%s" fill="#1d1d1d"/><rect y="%s" width="%s" height="%s" fill="#d1263b"/><rect y="%s" width="%s" height="%s" fill="#ffcc00"/>' % (w, h, h / 3, w, h / 3, h * 2 / 3, w, h / 3),
        'eg': '<rect width="%s" height="%s" fill="#ffffff"/><rect width="%s" height="%s" fill="#d1263b"/><rect y="%s" width="%s" height="%s" fill="#1d1d1d"/><circle cx="%s" cy="%s" r="%s" fill="#c99a1d"/>' % (w, h, w, h / 3, h * 2 / 3, w, h / 3, w / 2, h / 2, h * .12),
        'br': '<rect width="%s" height="%s" fill="#1d9a52"/><polygon points="%s,%s %s,%s %s,%s %s,%s" fill="#ffd400"/><circle cx="%s" cy="%s" r="%s" fill="#1f3f9f"/>' % (w, h, w / 2, h * .12, w * .9, h / 2, w / 2, h * .88, w * .1, h / 2, w / 2, h / 2, h * .22),
        'in': '<rect width="%s" height="%s" fill="#ffffff"/><rect width="%s" height="%s" fill="#ff9933"/><rect y="%s" width="%s" height="%s" fill="#138808"/><circle cx="%s" cy="%s" r="%s" fill="none" stroke="#1f3f9f" stroke-width="0.8"/>' % (w, h, w, h / 3, h * 2 / 3, w, h / 3, w / 2, h / 2, h * .13),
        'cn': '<rect width="%s" height="%s" fill="#de2910"/><circle cx="%s" cy="%s" r="%s" fill="#ffde00"/>' % (w, h, w * .22, h * .3, h * .16),
        'th': '<rect width="%s" height="%s" fill="#d1263b"/><rect y="%s" width="%s" height="%s" fill="#ffffff"/><rect y="%s" width="%s" height="%s" fill="#24306b"/>' % (w, h, h / 6, w, h * 2 / 3, h / 3, w, h / 3),
        'ca': '<rect width="%s" height="%s" fill="#ffffff"/><rect width="%s" height="%s" fill="#d1263b"/><rect x="%s" width="%s" height="%s" fill="#d1263b"/><path d="M%s %sl2 3h-4z" fill="#d1263b"/>' % (w, h, w / 4, h, w * .75, w / 4, h, w / 2, h * .3),
        'gr': '<rect width="%s" height="%s" fill="#0d5eaf"/>' % (w, h) + ''.join('<rect y="%s" width="%s" height="%s" fill="#ffffff"/>' % (h * (2 * k + 1) / 9, w, h / 9) for k in range(4)) + '<rect width="%s" height="%s" fill="#0d5eaf"/><path d="M%s 0V%sM0 %sH%s" stroke="#ffffff" stroke-width="%s"/>' % (w * .4, h * 5 / 9, w * .2, h * 5 / 9, h * 5 / 18, w * .4, h / 9),
    }[code]
    return g + c + '<rect width="%s" height="%s" fill="none" stroke="#3b2f4a" stroke-opacity="0.18"/></g>' % (w, h)
