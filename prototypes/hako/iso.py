# 箱庭の部屋をSVGで描くための部品（アイソメトリック）
import math

class Room:
    def __init__(self, cx=195, top=300, n=6, tw=56, wallh=180):
        self.cx, self.top, self.n, self.hw, self.hh, self.wallh = cx, top, n, tw / 2, tw / 4, wallh
    def P(self, i, j, z=0):
        return (self.cx + (i - j) * self.hw, self.top + (i + j) * self.hh - z)
    def poly(self, pts, fill, extra=''):
        return '<polygon points="%s" fill="%s" %s/>' % (' '.join('%.1f,%.1f' % p for p in pts), fill, extra)

    # ---- 部屋の箱 ----
    def shell(self, wallL, wallR, floor, slab='#e9c9a0', slab2='#d9b386', trimL='#ffffff', trimR='#f4f4f4', base='#ffffff'):
        n, H = self.n, self.wallh
        P = self.P
        s = []
        # 床の下の土台（箱庭の厚み）
        d = 18
        s.append(self.poly([P(0, n), P(n, n), (P(n, n)[0], P(n, n)[1] + d), (P(0, n)[0], P(0, n)[1] + d)], slab2))
        s.append(self.poly([P(n, 0), P(n, n), (P(n, n)[0], P(n, n)[1] + d), (P(n, 0)[0], P(n, 0)[1] + d)], slab))
        # 床
        s.append(self.poly([P(0, 0), P(n, 0), P(n, n), P(0, n)], floor))
        # 左の壁（i=0）と右の壁（j=0）
        s.append(self.poly([P(0, n), P(0, 0), P(0, 0, H), P(0, n, H)], wallL))
        s.append(self.poly([P(0, 0), P(n, 0), P(n, 0, H), P(0, 0, H)], wallR))
        # 壁のかげ（右の壁を少し明るく、左を少し暗く）
        s.append(self.poly([P(0, n), P(0, 0), P(0, 0, H), P(0, n, H)], '#000', 'opacity="0.06"'))
        # はばき
        s.append(self.poly([P(0, n), P(0, 0), P(0, 0, 7), P(0, n, 7)], base, 'opacity="0.9"'))
        s.append(self.poly([P(0, 0), P(n, 0), P(n, 0, 7), P(0, 0, 7)], base, 'opacity="0.9"'))
        # 壁の上のふち（厚み）
        t = 9
        a, b, c = P(0, n, H), P(0, 0, H), P(n, 0, H)
        s.append(self.poly([a, b, (b[0], b[1] - 0), (b[0] - t, b[1] - t / 2), (a[0] - t, a[1] - t / 2)], trimL))
        s.append(self.poly([b, c, (c[0] + t, c[1] - t / 2), (b[0], b[1] - t)], trimR))
        s.append(self.poly([(a[0] - t, a[1] - t / 2), a, (a[0], a[1] + H), (a[0] - t, a[1] + H - t / 2)], '#e6e6e6'))
        s.append(self.poly([c, (c[0] + t, c[1] - t / 2), (c[0] + t, c[1] + H - t / 2), (c[0], c[1] + H)], '#d6d6d6'))
        s.append(self.poly([(b[0] - t, b[1] - t / 2), b, (b[0], b[1] - t)], '#f7f7f7'))
        return ''.join(s)

    def grid(self, color='#ffffff', op=0.55):
        n, P = self.n, self.P
        s = []
        for k in range(n + 1):
            a, b = P(k, 0), P(k, n); s.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>' % (*a, *b))
            a, b = P(0, k), P(n, k); s.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>' % (*a, *b))
        return '<g stroke="%s" stroke-width="1.2" stroke-dasharray="3 3" opacity="%s">%s</g>' % (color, op, ''.join(s))

    # ---- 箱（家具の基本形） ----
    def box(self, i, j, wi, dj, z0, hz, top, left, right, extra=''):
        P = self.P
        A, B, Cc, D = P(i, j, z0 + hz), P(i + wi, j, z0 + hz), P(i + wi, j + dj, z0 + hz), P(i, j + dj, z0 + hz)
        Bb, Cb, Db = P(i + wi, j, z0), P(i + wi, j + dj, z0), P(i, j + dj, z0)
        return (self.poly([D, Cc, Cb, Db], left, extra) + self.poly([B, Cc, Cb, Bb], right, extra) + self.poly([A, B, Cc, D], top, extra))

    def shadow(self, i, j, rx=24, ry=10, op=0.16):
        x, y = self.P(i, j)
        return '<ellipse cx="%.1f" cy="%.1f" rx="%s" ry="%s" fill="#3a2a40" opacity="%s"/>' % (x, y, rx, ry, op)

    # 壁の上の四角（L=左の壁 j方向, R=右の壁 i方向）
    def wallquad(self, side, u0, u1, z0, z1, fill, extra=''):
        P = self.P
        f = (lambda u, z: P(0, u, z)) if side == 'L' else (lambda u, z: P(u, 0, z))
        return self.poly([f(u0, z0), f(u1, z0), f(u1, z1), f(u0, z1)], fill, extra)

    def wallpt(self, side, u, z):
        return self.P(0, u, z) if side == 'L' else self.P(u, 0, z)

    def wallmatrix(self, side):
        # 壁の面に沿って平らな絵を貼るための変換（原点＝その点）
        return '1,%s,0,1' % ('-0.5' if side == 'L' else '0.5')
