from gen2 import *
from gen import machine, build_house as build_house1, TRAY
import scenes, items

RCOL = {0: '#6f7b88', 1: '#3b86e0', 2: '#9b51f0', 3: '#f0434f', 4: 'rainbow', 5: '#e9a400', 6: '#25c3cf'}
RNAME = ['ノーマル', 'レア', 'スーパーレア', 'げきレア', 'にじいろ', 'ちょう×3レア', 'ダイヤモンド']

def rframe(rk):
    c = RCOL[rk]
    if c == 'rainbow':
        return 'border:3px solid transparent;background:linear-gradient(#ffffff,#ffffff) padding-box,%s border-box' % RAINBOW
    if rk == 6:
        return 'border:3px solid #25c3cf;background:linear-gradient(160deg,#e9feff,#ffffff 60%%) padding-box'
    if rk == 5:
        return 'border:3px solid #e9a400;background:linear-gradient(160deg,#fff4cf,#ffffff 60%%) padding-box'
    return 'border:3px solid %s;background:#ffffff' % c

def icard(name, fl, rk, fn, sc, placed=False, cnt=1, sel=False, new=False):
    flg = '<svg width="16" height="11" viewBox="0 0 16 11" aria-hidden="true" style="position:absolute;right:6px;top:6px">%s</svg>' % flag(fl, 16, 11) if fl else ''
    b = ''
    if placed:
        b += '<span style="position:absolute;top:5px;left:5px;padding:1px 5px;border-radius:7px;background:%s;color:#ffffff;font-size:9px;font-weight:900">かざってる</span>' % ('#14695a' if sel else '#7d7189')
    if new:
        b += '<span style="position:absolute;top:5px;left:5px;padding:1px 5px;border-radius:7px;background:#f0434f;color:#ffffff;font-size:9px;font-weight:900">NEW</span>'
    if cnt > 1:
        b += '<span style="position:absolute;top:22px;right:6px;font-size:11px;font-weight:900">×%d</span>' % cnt
    sp = sparkle(-26, -40, 5, '#25c3cf') + sparkle(24, -46, 4, '#7fe9ef') if rk == 6 else (sparkle(-26, -40, 5, '#e9a400') if rk == 5 else '')
    return ('<div style="position:relative;height:98px;border-radius:14px;box-sizing:border-box;%s;display:flex;flex-direction:column;align-items:center;overflow:hidden;%s">%s%s'
            '<svg width="76" height="58" viewBox="-38 -56 76 58" aria-hidden="true" style="margin-top:6px">%s<g transform="scale(%s)">%s</g></svg>'
            '<div style="font-size:10px;font-weight:900;white-space:nowrap;letter-spacing:-0.02em">%s</div>'
            '<div style="font-size:8.5px;font-weight:900;color:%s">%s</div></div>') % (
        rframe(rk), 'box-shadow:0 0 0 3px #9fe0d2' if sel else '', b, flg, sp, sc, fn(), name, '#6a3fd1' if rk == 4 else {5: '#8a5a00', 6: '#0f7d87', 1: '#2a6fc4', 3: '#c42a36'}.get(rk, RCOL[rk] if rk else '#6b5d7b'), RNAME[rk])

# ---------- もようがえ ----------
def spot(x, y, label, on=False):
    c = '#14695a' if on else '#ffffff'
    ring = '<ellipse cx="%s" cy="%s" rx="15" ry="7.5" fill="%s" fill-opacity="%s" stroke="%s" stroke-width="2.2" stroke-dasharray="%s"/>' % (F(x), F(y), '#3dbfa6' if on else '#ffffff', 0.55 if on else 0.4, '#14695a' if on else '#1f8a76', '0' if on else '4 3')
    w = 12 * len(label) + 12
    lab = '<g transform="translate(%s,%s)"><rect x="%s" y="-11" width="%d" height="18" rx="9" fill="%s"/><text x="0" y="2.5" text-anchor="middle" font-size="10.5" font-weight="900" fill="%s">%s</text></g>' % (
        F(x), F(y + 20), F(-w / 2), w, '#14695a' if on else '#ffffff', '#ffffff' if on else '#14695a', label)
    return '<g class="%s">%s%s</g>' % ('bob' if not on else '', ring, lab)

def build_edit():
    r = Room(cx=195, top=222, n=6, tw=60, wallh=196)
    P = r.P
    ex = r.grid('#ffffff', 0.7)
    # 床の おける マス
    for (i, j) in [(1, 0), (2, 1), (5, 3), (4, 3), (0, 5), (5, 5)]:
        ex += r.poly([P(i + .08, j + .08), P(i + .92, j + .08), P(i + .92, j + .92), P(i + .08, j + .92)], '#3dbfa6', 'fill-opacity="0.28" stroke="#ffffff" stroke-width="1.5"')
    ex += spot(*P(1.9, 0.12, 70), 'まどべ')
    ex += spot(*P(4.2, 0.22, 120), 'たな')
    ex += spot(*P(2.75, 3.8, 28), 'テーブル')
    ex += spot(*P(1.6, 4.4, 196), 'てんじょう')
    # かべ
    ex += r.plane('R', 0, 5.15, 5.85, 70, 130, 70, 60, '<rect width="70" height="60" rx="6" fill="#ffffff" fill-opacity="0.45" stroke="#1f8a76" stroke-width="2.4" stroke-dasharray="6 4"/>')
    x, y = P(5.5, 0, 100)
    ex += '<g transform="translate(%s,%s)"><rect x="-17" y="-9" width="34" height="18" rx="9" fill="#ffffff"/><text x="0" y="4" text-anchor="middle" font-size="10.5" font-weight="900" fill="#14695a">かべ</text></g>' % (F(x), F(y))
    # かべの たな（ここに おく）
    x, y = P(0.21, 4.9, 130)
    ex += spot(x, y, 'ここに おける！', True)
    ex += '<g class="lift" transform="translate(%s,%s)"><g transform="scale(1.15)">%s</g></g>' % (F(x), F(y - 38), globe())
    ex += '<path d="M%s %sv22" stroke="#14695a" stroke-width="2" stroke-dasharray="3 3"/>' % (F(x), F(y - 30))
    # ポンッ と おしゃれど
    x, y = P(5.25, 1.75, 30)
    ex += '<g transform="translate(%s,%s)"><circle class="ring" r="26" fill="none" stroke="#ffd34d" stroke-width="4"/>' % (F(x), F(y)) + \
          ''.join('<path class="ring" d="M%s %sL%s %s" stroke="#ffb800" stroke-width="3" stroke-linecap="round"/>' % (F(32 * math.cos(a)), F(32 * math.sin(a)), F(42 * math.cos(a)), F(42 * math.sin(a))) for a in [k * 0.785 for k in range(8)]) + \
          '<g class="fly"><rect x="-30" y="-68" width="60" height="24" rx="12" fill="#ffb800"/><text x="0" y="-51" text-anchor="middle" font-size="13" font-weight="900" fill="#3b2f4a">+12</text></g></g>'
    _, base = room2('e', extra=ex)
    tabs = ['かぐ', 'おきもの', 'かべ', 'かべがみ', 'ゆか']
    tabh = ''.join('<button type="button" style="flex:1;height:34px;border:0;border-radius:17px;font-weight:900;font-size:13px;%s">%s</button>' % (
        'background:%s;color:#ffffff' % INK if t == 'おきもの' else 'background:#f6ede3;color:%s' % SUB, t) for t in tabs)
    cards = [icard('ちきゅうぎ', None, 1, globe, 1.05, sel=True), icard('エッフェルとう', 'fr', 4, eiffel, 0.62, True), icard('まねきねこ', 'jp', 6, maneki, 0.95, True),
             icard('ピラミッド', 'eg', 3, pyramid, 0.8, True), icard('だるま', 'jp', 1, daruma, 1.2, True), icard('サッカーボール', 'br', 0, ball, 1.3, new=True),
             icard('オオハシ', 'br', 5, toucan, 1.25, new=True), icard('バゲット', 'fr', 0, baguettes, 1.1, cnt=3)]
    body = ('<div style="width:390px;height:844px;position:relative;overflow:hidden;background:#e7f5f0;font-family:%s;color:%s">' % (FONT, INK) +
            '<div style="position:absolute;left:14px;right:14px;top:12px;display:flex;align-items:center;justify-content:space-between">'
            '<button type="button" aria-label="もどる" style="width:44px;height:44px;border:0;border-radius:22px;background:#ffffff;box-shadow:0 3px 0 #cfe6de;display:flex;align-items:center;justify-content:center;padding:0"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3b2f4a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>'
            '<div style="display:flex;flex-direction:column;align-items:center"><span style="font-size:19px;font-weight:900">もようがえ</span><span style="display:flex;align-items:center;gap:3px;font-size:12px;font-weight:900;color:%s">%s おしゃれど 198 <span style="color:#14695a">+12</span></span></div>' % (GOLD, star(14)) +
            '<button type="button" style="height:44px;padding:0 18px;border:0;border-radius:22px;background:#14695a;color:#ffffff;font-weight:900;font-size:15px;box-shadow:0 3px 0 #0d4a3f">かんせい</button></div>' +
            '<div style="position:absolute;left:0;top:56px">%s</div>' % base +
            '<div style="position:absolute;left:0;right:0;top:500px;bottom:0;background:#ffffff;border-radius:26px 26px 0 0;box-shadow:0 -3px 0 #d0e8e0;padding:8px 14px 0;box-sizing:border-box;display:flex;flex-direction:column;gap:10px">'
            '<div style="width:44px;height:5px;border-radius:3px;background:#e2d6ca;align-self:center"></div>'
            '<div style="display:flex;gap:6px">%s</div>' % tabh +
            '<div style="display:flex;justify-content:space-between;font-size:12px;font-weight:900;color:%s"><span>ゆびで へやに ひっぱって おく</span><span>もちもの 42こ</span></div>' % SUB +
            '<div style="display:grid;grid-template-columns:repeat(4, minmax(0, 1fr));gap:8px">%s</div></div>' % ''.join(cards) +
            '</div>')
    css = MAIN_ANIM_CSS + ('.bob{animation:bob 1.6s ease-in-out infinite}.lift{animation:none}'
                           '.ring{transform-box:fill-box;transform-origin:50% 50%;animation:ring 1.8s ease-out infinite}'
                           '.fly{animation:fly 1.8s ease-out infinite}'
                           '@keyframes bob{0%,100%{opacity:1}50%{opacity:.55}}'
                           '@keyframes ring{0%{opacity:1;transform:scale(.6)}70%{opacity:0;transform:scale(1.25)}100%{opacity:0}}'
                           '@keyframes fly{0%{opacity:0;transform:translateY(8px)}20%{opacity:1}80%{opacity:1;transform:translateY(-10px)}100%{opacity:0;transform:translateY(-14px)}}')
    return page('もようがえ', 390, 844, body, css)

# ---------- ガチャ ----------
def build_gacha():
    flags = ['jp', 'fr', 'it', 'mx', 'ru', 'de', 'eg', 'br', 'in', 'cn', 'th', 'ca', 'gr']
    fl = ''.join('<svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">%s</svg>' % flag(c, 20, 14) for c in flags)
    mach = machine().replace('width="300" height="276"', 'width="270" height="248"')
    body = ('<div style="width:390px;height:844px;position:relative;overflow:hidden;background:#fff3e2;font-family:%s;color:%s">' % (FONT, INK) +
            '<div style="position:absolute;left:14px;right:14px;top:12px;display:flex;align-items:center;justify-content:space-between">'
            '<span style="font-size:20px;font-weight:900">ガチャ</span><div style="display:flex;gap:8px">%s%s</div></div>' % (pill(coin(), '1,280', 'コイン'), pill(gem(), '36', 'かけら')) +
            # ピックアップ
            '<div style="position:absolute;left:14px;right:14px;top:60px;padding:10px 12px;border-radius:20px;background:#127a45;color:#ffffff;display:flex;align-items:center;gap:10px;box-shadow:0 4px 0 #0b5530">'
            '<div style="flex:1;display:flex;flex-direction:column;gap:3px"><span style="align-self:flex-start;padding:2px 8px;border-radius:8px;background:#ffd400;color:#3b2f4a;font-size:11px;font-weight:900">きょうの ピックアップ</span>'
            '<span style="display:flex;align-items:center;gap:6px;font-size:18px;font-weight:900"><svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true">%s</svg>ブラジルの日</span>' % flag('br', 26, 18) +
            '<span style="font-size:11px;font-weight:800">ブラジルの けいひんが 2ばい でやすい</span></div>'
            '<div style="display:flex;gap:2px;padding:4px;border-radius:14px;background:rgba(255,255,255,0.16)">%s%s%s</div></div>' % (thumb(ball, 1.0, 38, 46), thumb(toucan, 1.0, 38, 46), thumb(coffee, 1.0, 38, 46)) +
            '<div style="position:absolute;left:14px;right:14px;top:150px;display:flex;flex-direction:column;gap:4px;align-items:center">'
            '<div style="font-size:13px;font-weight:900">ちきゅうぎで かった <span style="color:%s">13こく</span>の けいひんが でるよ</div>' % CORAL +
            '<div style="display:flex;gap:3px">%s</div></div>' % fl +
            '<div style="position:absolute;left:60px;top:200px">%s</div>' % mach +
            # てんじょう
            '<div style="position:absolute;left:14px;right:14px;top:456px">' + card(
                '<div style="padding:10px 12px;display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;align-items:baseline;font-size:13px;font-weight:900">'
                '<span>あと <span style="font-size:20px;color:%s">12</span>かいで <span style="color:#d6303c">げきレア いじょう かくてい</span></span><span style="color:%s;font-size:12px">18 / 30</span></div>' % (CORAL, SUB) +
                '<div style="position:relative;height:12px;border-radius:6px;background:#f1dfcd"><div style="width:60%;height:12px;border-radius:6px;background:#f0434f"></div>'
                '<div style="position:absolute;right:-6px;top:-7px;width:24px;height:24px;border-radius:12px;background:#ffffff;box-shadow:0 0 0 2.5px #f0434f;display:flex;align-items:center;justify-content:center">' + star(14, '#f0434f') + '</div></div></div>') + '</div>' +
            # まわす
            '<div style="position:absolute;left:14px;right:14px;top:548px;display:flex;gap:10px">'
            '<button type="button" style="flex:1;height:76px;border:0;border-radius:22px;background:#ffffff;box-shadow:0 4px 0 #e8d4bf;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0;color:%s">' % INK +
            '<span style="font-size:19px;font-weight:900">1かい まわす</span><span style="display:flex;align-items:center;gap:4px;font-size:15px;font-weight:900">%s 110</span></button>' % coin(18) +
            '<button type="button" style="position:relative;flex:1;height:76px;border:0;border-radius:22px;background:%s;box-shadow:0 4px 0 #a8331c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0;color:#ffffff">' % CORAL +
            '<span style="position:absolute;top:-17px;left:50%;transform:translateX(-50%);white-space:nowrap;padding:3px 9px;border-radius:10px;background:#ffd34d;color:#3b2f4a;font-size:12px;font-weight:900;box-shadow:0 0 0 2px #ffffff">1かいぶん おとく！</span>'
            '<span style="font-size:19px;font-weight:900">10れん まわす</span><span style="display:flex;align-items:center;gap:4px;font-size:15px;font-weight:900">' + coin(18) +  ' 1000</span><span style="font-size:10px;font-weight:900">スーパーレア↑ 1こ かくてい</span></button></div>' +
            '<div style="position:absolute;left:14px;right:14px;top:640px;display:flex;gap:8px">'
            '<a href="#" style="flex:1;height:44px;border-radius:16px;background:#ffffff;box-shadow:0 3px 0 #eadbcb;display:flex;align-items:center;justify-content:center;gap:6px;color:%s;font-size:13px;font-weight:900;text-decoration:none">%s かけら こうかん</a>' % (INK, gem(20)) +
            '<a href="#" style="flex:1;height:44px;border-radius:16px;background:#ffffff;box-shadow:0 3px 0 #eadbcb;display:flex;align-items:center;justify-content:center;gap:6px;color:%s;font-size:13px;font-weight:900;text-decoration:none">でる かくりつ</a></div>' % INK +
            nav2('') + '</div>')
    return page('ガチャ', 390, 844, body)

# ---------- ガチャの えんしゅつ ----------
def capsule(c, r=34, open_=0):
    top = '<g transform="translate(0,%s) rotate(%s)"><path d="M%s 0a%s %s 0 0 1 %s 0z" fill="%s"/><path d="M%s 0h%s" stroke="%s" stroke-width="3"/><ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="#ffffff" opacity="0.55"/></g>' % (
        -open_ * 1.2, -open_ * 0.8, -r, r, r, 2 * r, c, -r, 2 * r, shade(c, 0.75), F(-r * .4), F(-r * .5), F(r * .25), F(r * .14))
    bot = '<g transform="translate(0,%s) rotate(%s)"><path d="M%s 0a%s %s 0 0 0 %s 0z" fill="#ffffff" stroke="#e2dbe9" stroke-width="2"/></g>' % (open_ * 0.6, open_ * 0.5, -r, r, r, 2 * r)
    return bot + top

def build_flow():
    def panel(n, title, inner, bg='#2d2366'):
        return ('<div style="flex:0 0 220px;display:flex;flex-direction:column;gap:8px"><div style="position:relative;width:220px;height:340px;border-radius:26px;overflow:hidden;background:%s">%s</div>'
                '<div style="display:flex;align-items:center;gap:8px"><span style="width:26px;height:26px;border-radius:13px;background:%s;color:#ffffff;font-size:14px;font-weight:900;display:flex;align-items:center;justify-content:center">%d</span><span style="font-size:16px;font-weight:900">%s</span></div></div>') % (bg, inner, INK, n, title)
    def svgp(s):
        return '<svg width="220" height="340" viewBox="-110 -170 220 340" aria-hidden="true">%s</svg>' % s
    rays = lambda cols, op=0.35: ''.join('<polygon points="0,0 %s,%s %s,%s" fill="%s" opacity="%s"/>' % (F(300 * math.cos(k / 16 * 6.283)), F(300 * math.sin(k / 16 * 6.283)), F(300 * math.cos((k + .5) / 16 * 6.283)), F(300 * math.sin((k + .5) / 16 * 6.283)), cols[k % len(cols)], op) for k in range(16))
    p1 = svgp('<g transform="translate(0,-34) scale(0.72) translate(-150,-138)">' + machine().split('<svg width="300" height="276" viewBox="0 0 300 276" role="img" aria-label="ガチャの きかい">')[1].replace('</svg>', '') + '</g>'
              '<g transform="translate(-40,118)">' + capsule('#f0434f', 22) + '</g><path d="M-80 110h-20M-82 122h-26M-78 134h-18" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.6"/>')
    p2 = svgp('<circle r="90" fill="#f0434f" opacity="0.25"/><circle r="60" fill="#f0434f" opacity="0.3"/><g transform="rotate(-12)">' + capsule('#f0434f', 40) + '</g>'
              '<path d="M-70 -20q-8 20 0 40M-84 -30q-12 30 0 60M70 -20q8 20 0 40M84 -30q12 30 0 60" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/>'
              '<text x="0" y="110" text-anchor="middle" font-size="22" font-weight="900" fill="#ffffff">ガタ ガタ…</text>')
    p3 = svgp(rays(['#ff5a5f', '#ffd34d'], 0.4) + '<g transform="rotate(-10)"><rect x="-160" y="-46" width="320" height="92" fill="#ffffff"/><rect x="-160" y="-40" width="320" height="80" fill="#f0434f"/>'
              '<text x="0" y="16" text-anchor="middle" font-size="34" font-weight="900" fill="#ffffff" stroke="#8a1520" stroke-width="2" paint-order="stroke">げきアツ！！</text></g>'
              + sparkle(-80, -90, 14, '#ffd34d') + sparkle(86, 90, 12, '#ffffff'))
    p4 = svgp(rays(['#ff5a5f', '#ffb13d', '#ffe14d', '#45d07a', '#4aa8ff', '#9b6bff'], 0.5) + '<circle r="70" fill="#ffffff" opacity="0.85"/>' + capsule('#9b6bff', 40, 30) + sparkle(-60, -60, 12, '#ffffff') + sparkle(60, -40, 9, '#ffffff') + sparkle(40, 70, 10, '#ffffff'))
    p5 = svgp(rays(['#ff5a5f', '#ffb13d', '#ffe14d', '#45d07a', '#4aa8ff', '#9b6bff'], 0.3) + '<rect x="-80" y="-110" width="160" height="210" rx="20" fill="#ffffff" stroke="#9b6bff" stroke-width="4"/>'
              '<rect x="-50" y="-100" width="100" height="22" rx="11" fill="#f1eaff"/><text x="0" y="-84" text-anchor="middle" font-size="12" font-weight="900" fill="#5b2fc0">にじいろ</text>'
              '<g transform="translate(0,30) scale(1.4)">' + eiffel() + '</g><text x="0" y="82" text-anchor="middle" font-size="17" font-weight="900" fill="#3b2f4a">エッフェルとう</text>')
    panels = panel(1, 'ころころ でてくる', p1) + panel(2, 'ゆれる・ひかる', p2) + panel(3, 'カットイン', p3) + panel(4, 'パカッ！', p4) + panel(5, 'けっか', p5)
    rows = [('カプセル', ['しろ', 'あお', 'むらさき', 'あか', 'にじ', 'きん', 'ダイヤ']),
            ('ゆれ', ['1かい', '1かい', '2かい', '3かい', '3かい', '3かい＋とまる', 'とまって しーん…']),
            ('カットイン', ['なし', 'なし', '「お！」', '「げきアツ！！」', '「もしかして？？」→「げきアツ！！」', '「かくてい！！」', 'がめんが われる']),
            ('とくべつ', ['', '', '', 'ひかりの わ', 'にじの ひかり', 'きんの かみふぶき', 'ダイヤが ふる'])]
    head = ''.join('<div style="padding:8px 6px;border-radius:12px;background:%s;color:%s;font-size:13px;font-weight:900;text-align:center">%s</div>' % (
        RAINBOW if RCOL[k] == 'rainbow' else RCOL[k], '#ffffff' if k not in (4, 5, 6) else '#3b2f4a', RNAME[k]) for k in range(7))
    tb = '<div style="display:grid;grid-template-columns:100px repeat(7, minmax(0, 1fr));gap:6px;align-items:center"><div></div>' + head
    for lab, vals in rows:
        tb += '<div style="font-size:13px;font-weight:900;color:%s">%s</div>' % (SUB, lab) + ''.join('<div style="padding:6px 4px;border-radius:10px;background:#ffffff;font-size:11.5px;font-weight:800;text-align:center;min-height:20px;line-height:1.35">%s</div>' % v for v in vals)
    tb += '</div>'
    body = ('<div style="width:1290px;height:760px;box-sizing:border-box;padding:28px 30px;background:%s;font-family:%s;color:%s;display:flex;flex-direction:column;gap:18px">' % (CREAM, FONT, INK) +
            '<div style="display:flex;align-items:baseline;gap:16px"><h1 style="margin:0;font-size:30px;font-weight:900">ガチャの えんしゅつ</h1><span style="font-size:15px;font-weight:800;color:%s">ぜんぶで 3〜6びょう。2かいめからは タップで とばせる</span></div>' % SUB +
            '<div style="display:flex;gap:22px">%s</div>' % panels + tb + '</div>')
    return page('ガチャの えんしゅつ', 1290, 760, body)

# ---------- けっか ----------
def build_result():
    rays = ''
    cols = ['#ff5a5f', '#ffb13d', '#ffe14d', '#45d07a', '#4aa8ff', '#9b6bff']
    for k in range(24):
        a0 = k / 24 * 6.283; a1 = (k + 0.5) / 24 * 6.283
        rays += '<polygon points="195,300 %s,%s %s,%s" fill="%s" opacity="0.28"/>' % (F(195 + 700 * math.cos(a0)), F(300 + 700 * math.sin(a0)), F(195 + 700 * math.cos(a1)), F(300 + 700 * math.sin(a1)), cols[k % 6])
    random.seed(4)
    conf = ''.join('<rect x="%d" y="%d" width="7" height="12" rx="2" fill="%s" transform="rotate(%d %d %d)"/>' % ((x := random.randint(10, 380)), (y := random.randint(70, 800)), cols[k % 6], random.randint(0, 180), x, y) for k in range(34))
    bg = '<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;left:0;top:0">%s%s</svg>' % (rays, conf)
    ped = ('<svg width="240" height="214" viewBox="-120 -196 240 214" role="img" aria-label="エッフェルとう">'
           '<circle cx="0" cy="-90" r="94" fill="#fff6d6"/>' + sparkle(-78, -150, 9, '#ffb800') + sparkle(80, -120, 7, '#9b6bff') +
           '<ellipse cx="0" cy="6" rx="78" ry="20" fill="#e5d6f5"/><ellipse cx="0" cy="-2" rx="78" ry="20" fill="#f6efff"/><ellipse cx="14" cy="0" rx="34" ry="8" fill="#2a1438" opacity="0.25" filter="url(#sf)"/>'
           '<defs><filter id="sf"><feGaussianBlur stdDeviation="3"/></filter></defs><g transform="translate(0,-2) scale(2.1)">%s</g></svg>') % soften(eiffel()).replace('url(#soft)', 'url(#sf)')
    body = ('<div style="width:390px;height:844px;position:relative;overflow:hidden;background:#3a2a78;font-family:%s;color:%s">' % (FONT, INK) + bg +
            '<div style="position:absolute;left:0;right:0;top:34px;display:flex;flex-direction:column;align-items:center">'
            '<span style="font-size:44px;font-weight:900;line-height:1.1;background:%s;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:1.5px #ffffff">にじいろ！</span></div>' % RAINBOW +
            '<div style="position:absolute;left:26px;right:26px;top:104px;padding:14px 16px 16px;border-radius:28px;box-sizing:border-box;border:5px solid transparent;background:linear-gradient(#ffffff,#ffffff) padding-box,%s border-box;box-shadow:0 6px 0 #22184f;display:flex;flex-direction:column;align-items:center;gap:4px">' % RAINBOW +
            '<div style="display:flex;justify-content:space-between;align-self:stretch">'
            '<span style="display:flex;align-items:center;gap:5px;height:26px;padding:0 10px 0 4px;border-radius:13px;background:#f1eaff;color:#5b2fc0;font-size:13px;font-weight:900"><span style="width:18px;height:18px;border-radius:9px;background:%s"></span>にじいろ ★5</span>' % RAINBOW +
            '<span style="height:26px;padding:0 10px;border-radius:13px;background:#d6303c;color:#ffffff;font-size:13px;font-weight:900;line-height:26px">はじめて！</span></div>' + ped +
            '<div style="font-size:27px;font-weight:900">エッフェルとう</div>'
            '<div style="display:flex;align-items:center;gap:6px;font-size:14px;font-weight:900;color:%s"><svg width="24" height="16" viewBox="0 0 24 16" aria-hidden="true">%s</svg>フランス ・ パリ</div>' % (SUB, flag('fr', 24, 16)) +
            '<div style="font-size:12px;font-weight:800;color:%s;text-align:center;line-height:1.5">1889ねんに できた てつの とう。<br>たかさは やく 330メートル！</div>' % SUB +
            '<div style="display:flex;gap:8px;margin-top:6px"><span style="display:flex;align-items:center;gap:4px;padding:5px 10px;border-radius:12px;background:#fff6d6;font-size:13px;font-weight:900;color:#8a5a00">%s おしゃれど +40</span>' % star(15) +
            '<a href="#" style="display:flex;align-items:center;gap:4px;padding:5px 10px;border-radius:12px;background:#e7f5f0;font-size:13px;font-weight:900;color:#14695a;text-decoration:none"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#14695a" stroke-width="2.4" aria-hidden="true">' + NAV2['ちきゅうぎ'] + '</svg>ちきゅうぎで みる</a></div>'
            # スタンプ
            '<div style="position:absolute;left:-6px;top:44px;transform:rotate(-12deg);width:72px;height:72px;border-radius:36px;border:4px solid #d6303c;color:#d6303c;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:13px;font-weight:900;line-height:1.2;background:rgba(255,255,255,0.85)">ずかんに<span style="font-size:16px">とうろく</span></div></div>' +
            '<div style="position:absolute;left:26px;right:26px;top:626px;padding:10px 14px;border-radius:16px;background:#ffd34d;box-shadow:0 4px 0 #c99a1d;display:flex;align-items:center;gap:10px">'
            '<svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true">%s</svg><div style="flex:1;font-size:14px;font-weight:900">パリの カフェ セット 6 / 8<div style="font-size:12px;font-weight:800">あと 2こで かべがみ・ゆか が もらえる</div></div></div>' % flag('fr', 30, 20) +
            '<div style="position:absolute;left:26px;right:26px;top:716px;display:flex;gap:10px">'
            '<button type="button" style="flex:1;height:60px;border:0;border-radius:20px;background:#ffffff;color:%s;font-weight:900;font-size:16px;box-shadow:0 4px 0 #22184f">もう1かい</button>' % INK +
            '<button type="button" style="flex:1.4;height:60px;border:0;border-radius:20px;background:%s;color:#ffffff;font-weight:900;font-size:17px;box-shadow:0 4px 0 #a8331c">へやに かざる</button></div></div>' % CORAL)
    return page('ガチャの けっか', 390, 844, body)

# ---------- ずかん（テーマ） ----------
def zukan_header(active):
    tabs = ''.join('<button type="button" style="flex:1;height:38px;border:0;border-radius:19px;font-weight:900;font-size:14px;%s">%s</button>' % (
        'background:%s;color:#ffffff;box-shadow:0 3px 0 #a8331c' % CORAL if t == active else 'background:transparent;color:%s' % SUB, t) for t in ('テーマ', 'くに', 'ちいき'))
    return ('<div style="position:absolute;left:16px;right:16px;top:14px;display:flex;align-items:center;justify-content:space-between">'
            '<div style="display:flex;flex-direction:column"><span style="font-size:22px;font-weight:900">ずかん</span><span style="font-size:12px;font-weight:800;color:%s">あつめた けいひん 86 / 400</span></div>' % SUB +
            '<div style="width:150px;display:flex;flex-direction:column;gap:4px;align-items:flex-end"><span style="font-size:12px;font-weight:900;color:%s">21%%</span><div style="width:150px;height:10px;border-radius:5px;background:#f1dfcd"><div style="width:21%%;height:10px;border-radius:5px;background:#3b86e0"></div></div></div></div>' % GOLD +
            '<div style="position:absolute;left:14px;right:14px;top:72px;display:flex;gap:4px;padding:4px;border-radius:23px;background:#f6e6d6">%s</div>' % tabs)

def build_zukan():
    r = Room(cx=195, top=222, n=6, tw=60, wallh=196)
    p = 'z'
    sc = scenes.paris_room(r, p)
    # 持っていないものは影絵に（コートかけ・バゲット・いす1つ）
    defs = defs_common(p) + scenes.paris_defs(p)
    from scenes import coatrack, baguettes as bg_, chair
    sc = soften(sc)
    for fn_src in [soften(coatrack()), soften(bg_())]:
        sc = sc.replace(fn_src, '<g filter="url(#sil)" opacity="0.32">%s</g>' % fn_src)
    room = '<svg width="358" height="404" viewBox="0 0 390 440" role="img" aria-label="パリの カフェの みほん" style="display:block"><defs>%s</defs>%s</svg>' % (defs, sc)
    slots = [('エッフェルとう', eiffel, 0.55, True, 4), ('カフェテーブル', scenes.croissant_table, 0.7, True, 2), ('いす あお', lambda: scenes.chair('#a8c4ee'), 0.8, True, 0), ('いす ピンク', lambda: scenes.chair('#ff8fa3'), 0.8, True, 0),
             ('ベレーぼう', scenes.coatrack, 0.38, False, 1), ('バゲット', scenes.baguettes, 1.0, False, 0), ('ストライプ かべ', None, 0, True, 1), ('チェックの ゆか', None, 0, True, 1)]
    sl = ''
    for name, fn, s_, have, rk in slots:
        if fn is None:
            ic = '<div style="width:38px;height:38px;border-radius:8px;background:%s"></div>' % ('repeating-linear-gradient(90deg,#d3e0f2 0 8px,#e6eef8 8px 16px)' if 'かべ' in name else 'repeating-conic-gradient(#3a3646 0 25%,#f7f3ea 0 50%) 0 0/20px 20px')
        else:
            ic = thumb(fn, s_, 44, 40, not have)
        sl += ('<div style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px 5px;border-radius:14px;%s">%s<span style="font-size:9.5px;font-weight:900;white-space:nowrap;color:%s">%s</span></div>') % (
            'background:#ffffff;box-shadow:0 0 0 2.5px %s inset' % (RCOL[rk] if RCOL[rk] != 'rainbow' else '#9b6bff') if have else 'background:#f3ebe2;box-shadow:0 0 0 2px #dccbb9 inset', ic, INK if have else '#7d6f8a', name if have else '？？？')
    others = [('わの おへや', 3, 8, '#4f6b3c', 'jp'), ('クリスマス', 1, 6, '#2f6f55', None), ('サンバの まつり', 0, 6, '#127a45', 'br')]
    ol = ''.join(('<div style="flex:1;padding:8px 10px;border-radius:16px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8;display:flex;flex-direction:column;gap:5px">'
                  '<div style="display:flex;align-items:center;gap:5px;font-size:12px;font-weight:900;white-space:nowrap">%s%s</div>'
                  '<div style="display:flex;gap:2px">%s</div><span style="font-size:11px;font-weight:900;color:%s">%d / %d%s</span></div>') % (
        '<svg width="16" height="11" viewBox="0 0 16 11" aria-hidden="true">%s</svg>' % flag(f, 16, 11) if f else '', n, ''.join('<div style="flex:1;height:6px;border-radius:3px;background:%s"></div>' % (c if k < a else '#eadfd3') for k in range(b)), SUB, a, b, '' if n != 'クリスマス' else ' ・12がつ') for n, a, b, c, f in others)
    body = ('<div style="width:390px;height:844px;position:relative;overflow:hidden;background:%s;font-family:%s;color:%s">' % (CREAM, FONT, INK) + zukan_header('テーマ') +
            '<div style="position:absolute;left:14px;right:14px;top:124px;border-radius:24px;background:#fdf2e6;box-shadow:0 3px 0 #f0dcc8;overflow:hidden">'
            '<div style="position:absolute;left:14px;top:12px;display:flex;flex-direction:column;gap:2px;z-index:1"><span style="font-size:20px;font-weight:900">パリの カフェ</span><span style="font-size:12px;font-weight:900;color:%s">6 / 8 ・ あと 2こ</span></div>' % CORAL +
            '<div style="margin-top:6px">%s</div></div>' % room +
            '<div style="position:absolute;left:14px;right:14px;top:534px;display:grid;grid-template-columns:repeat(4, minmax(0, 1fr));gap:6px">%s</div>' % sl +
            '<div style="position:absolute;left:14px;right:14px;top:686px;display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:14px;background:#fff1d6;font-size:11px;font-weight:900;color:#8a5a00">'
            '%s そろうと かべがみ ＋ 500コイン ＋ ワンタップで へんしん</div>' % star(16) +
            nav2('ずかん') + '</div>')
    return page('ずかん テーマ', 390, 844, body)

# ---------- ずかん（くに＋しょうさい） ----------
def build_zukan_country():
    rows = [('フランス', 'fr', [(eiffel, .5, 4), (scenes.baguettes, 1, 0), (scenes.croissant_table, .62, 2)], 3),
            ('にほん', 'jp', [(maneki, .9, 6), (daruma, 1.1, 1), (bonsai, .9, 2)], 3),
            ('エジプト', 'eg', [(pyramid, .75, 3), (None, 0, 0), (None, 0, 0)], 1),
            ('ブラジル', 'br', [(ball, 1.2, 0), (toucan, 1.1, 5), (coffee, 1.1, 0)], 1),
            ('イタリア', 'it', [(None, 0, 0)] * 3, 0)]
    have_br = [True, False, False]
    rl = ''
    for k, (n, f, its, cnt) in enumerate(rows):
        cells = ''
        for m, (fn, s_, rk) in enumerate(its):
            got = fn is not None and (k != 3 or have_br[m])
            if fn is None:
                ic = '<svg width="40" height="40" viewBox="0 0 22 24" aria-hidden="true"><rect x="5" y="11" width="12" height="9" rx="2" fill="#c9b9a8"/><path d="M8 11V8.5a3 3 0 0 1 6 0V11" stroke="#c9b9a8" stroke-width="2.2" fill="none"/></svg>'
            else:
                ic = thumb(fn, s_, 46, 46, not got)
            sel = (k == 0 and m == 0)
            cells += '<div style="flex:1;height:58px;border-radius:12px;display:flex;align-items:center;justify-content:center;%s">%s</div>' % (
                ('background:#ffffff;box-shadow:0 0 0 %s %s inset' % ('3px' if sel else '2.5px', '#14695a' if sel else (RCOL[rk] if RCOL[rk] != 'rainbow' else '#9b6bff'))) if got else 'background:#f3ebe2;box-shadow:0 0 0 2px #dccbb9 inset', ic)
        done = cnt == 3
        rl += ('<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:16px;background:#ffffff;box-shadow:0 2px 0 #f0dcc8">'
               '<div style="width:84px;display:flex;flex-direction:column;gap:3px"><svg width="26" height="17" viewBox="0 0 26 17" aria-hidden="true">%s</svg><span style="font-size:12px;font-weight:900;white-space:nowrap">%s</span>'
               '<span style="font-size:10.5px;font-weight:900;white-space:nowrap;color:%s">%s</span></div>%s</div>') % (flag(f, 26, 17), n, '#14695a' if done else SUB, 'コンプリート！' if done else ('%d / 3' % cnt if f != 'it' else 'まだ かってない'), cells)
    sheet = ('<div style="position:absolute;left:0;right:0;bottom:0;height:350px;background:#ffffff;border-radius:28px 28px 0 0;box-shadow:0 -6px 24px rgba(60,30,80,0.18);padding:10px 18px 18px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px">'
             '<div style="width:44px;height:5px;border-radius:3px;background:#e2d6ca;align-self:center"></div>'
             '<div style="display:flex;gap:14px;align-items:center"><div style="width:118px;height:132px;border-radius:20px;box-sizing:border-box;border:4px solid transparent;background:linear-gradient(#fff9e8,#fff9e8) padding-box,%s border-box;display:flex;align-items:flex-end;justify-content:center">%s</div>' % (RAINBOW, thumb(eiffel, 1.15, 104, 116)) +
             '<div style="flex:1;display:flex;flex-direction:column;gap:5px"><span style="align-self:flex-start;padding:2px 8px;border-radius:8px;background:#f1eaff;color:#5b2fc0;font-size:11px;font-weight:900">にじいろ ★5</span>'
             '<span style="font-size:22px;font-weight:900">エッフェルとう</span><span style="display:flex;align-items:center;gap:5px;font-size:13px;font-weight:900;color:%s"><svg width="20" height="13" viewBox="0 0 20 13" aria-hidden="true">%s</svg>フランス ・ パリ</span>' % (SUB, flag('fr', 20, 13)) +
             '<span style="font-size:12px;font-weight:900;color:%s">ゲットした ひ 12がつ20にち</span></div></div>' % SUB +
             '<div style="padding:10px 12px;border-radius:14px;background:#fff7ec;font-size:13px;font-weight:800;line-height:1.6"><b style="color:%s">まめちしき</b>　1889ねんの ばんぱくの ために つくられた。はじめは「みにくい」と いわれたけど、いまは パリの シンボル！</div>' % CORAL +
             '<div style="display:flex;gap:10px"><button type="button" style="flex:1;height:52px;border:0;border-radius:18px;background:#14695a;color:#ffffff;font-weight:900;font-size:15px;box-shadow:0 4px 0 #0d4a3f;display:flex;align-items:center;justify-content:center;gap:6px">'
             '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.4" aria-hidden="true">' + NAV2['ちきゅうぎ'] + '</svg>ちきゅうぎで みる</button>'
             '<button type="button" style="flex:1;height:52px;border:0;border-radius:18px;background:#ffffff;color:%s;font-weight:900;font-size:15px;box-shadow:0 0 0 2.5px #eadbcb inset, 0 4px 0 #eadbcb">へやに かざる</button></div></div>' % INK)
    body = ('<div style="width:390px;height:844px;position:relative;overflow:hidden;background:%s;font-family:%s;color:%s">' % (CREAM, FONT, INK) + zukan_header('くに') +
            '<div style="position:absolute;left:14px;right:14px;top:124px;display:flex;flex-direction:column;gap:8px">%s</div>' % rl +
            '<div style="position:absolute;inset:0;background:rgba(40,24,60,0.38)"></div>' + sheet + '</div>')
    return page('ずかん くに', 390, 844, body)

# ---------- おうち・テーマ ----------
def build_house():
    s = build_house1()
    import re
    s = s.replace('<rect width="390" height="470" fill="#cfeaff"/>', '<defs><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6"/></filter></defs><rect width="390" height="470" fill="#cfeaff"/>')
    s = soften(s)
    i = s.index('<nav aria-label="メニュー"'); j = s.index('</nav>', i) + 6
    return s[:i] + nav2('へや') + s[j:]

def build_themes():
    def shell_patch(self, pw, pf, base='#ffffff', trim='#ffffff', wshade=0.08, **kw):
        return shell2(self, pw[:-1], pw, pf, base, trim)
    old = items.Room.shell
    items.Room.shell = shell_patch
    rooms = [('パリの カフェべや', scenes.paris_defs, scenes.paris_room, 'p', ['かべがみ ストライプ', 'ゆか チェック', 'フランス 8こ']),
             ('わの おへや', scenes.wa_defs, scenes.wa_room, 'w', ['かべ しっくい', 'ゆか たたみ', 'にほん 8こ']),
             ('クリスマスの へや', scenes.xmas_defs, scenes.xmas_room, 'x', ['12がつ げんてい', 'かべがみ ほし', 'きせつ 6こ'])]
    cards = ''
    for name, dfn, sfn, p, tags in rooms:
        r = Room(cx=195, top=222, n=6, tw=60, wallh=196)
        svg = '<svg width="390" height="440" viewBox="0 0 390 440" role="img" aria-label="%s" style="display:block"><defs>%s%s</defs>%s</svg>' % (name, defs_common(p), dfn(p), soften(sfn(r, p)))
        cards += ('<div style="flex:0 0 390px;display:flex;flex-direction:column;gap:10px;background:#ffffff;border-radius:28px;box-shadow:0 4px 0 #f0dcc8;padding:0 0 18px;overflow:hidden">'
                  '<div style="background:#fdf2e6">%s</div><div style="padding:0 20px;display:flex;align-items:center;justify-content:space-between"><span style="font-size:22px;font-weight:900">%s</span>'
                  '<span style="height:32px;padding:0 12px;border-radius:16px;background:#e7f5f0;color:#14695a;font-size:12px;font-weight:900;line-height:32px">このセットで かざる</span></div>'
                  '<div style="padding:0 20px;display:flex;gap:6px;flex-wrap:wrap">%s</div></div>') % (svg, name, ''.join(
                      '<span style="height:26px;padding:0 10px;border-radius:13px;background:#f6ede3;font-size:12px;font-weight:800;line-height:26px;color:%s">%s</span>' % (SUB, t) for t in tags))
    items.Room.shell = old
    body = ('<div style="width:1290px;height:680px;box-sizing:border-box;padding:28px 30px;background:%s;font-family:%s;color:%s;display:flex;flex-direction:column;gap:18px">' % (CREAM, FONT, INK) +
            '<div style="display:flex;align-items:baseline;gap:16px"><h1 style="margin:0;font-size:30px;font-weight:900">テーマの セットを そろえると ここまで かわる</h1>'
            '<span style="font-size:15px;font-weight:800;color:%s">そろったら ワンタップで このへやに なる</span></div>' % SUB +
            '<div style="display:flex;gap:30px">%s</div></div>' % cards)
    return page('へやの テーマ', 1290, 680, body)

if __name__ == '__main__':
    import sys
    want = sys.argv[1:]
    B = {'Main': build_main, 'Times': build_times, 'Edit': build_edit, 'Gacha': build_gacha, 'Flow': build_flow, 'Result': build_result,
         'Zukan': build_zukan, 'ZukanCountry': build_zukan_country, 'House': build_house, 'Themes': build_themes}
    for k, fn in B.items():
        if want and k not in want:
            continue
        v = fn()
        open(os.path.join(OUT, k + '.dc.html'), 'w').write(v)
        print(k, len(v))
