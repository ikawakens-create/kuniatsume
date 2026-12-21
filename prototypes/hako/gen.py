import re, json, os, datetime
from items import *
from scenes import *

OUT = '/mnt/user-data/outputs/artifacts/814d7f3e-1169-494f-b801-37f9c84413d1/project'
FONT = "'M PLUS Rounded 1c', 'Hiragino Maru Gothic ProN', sans-serif"
INK, SUB, CREAM, CORAL, MINT = '#3b2f4a', '#6b5d7b', '#fff7ec', '#d4452a', '#1f8a76'

RAR = [('ノーマル', '#8e99a6'), ('レア', '#3b86e0'), ('スーパーレア', '#9b51f0'), ('げきレア', '#f0434f'),
       ('にじいろ', 'rainbow'), ('ちょうちょうちょうレア', '#e9a400'), ('ダイヤモンド', '#25c3cf')]
RAINBOW = 'linear-gradient(90deg,#ff5a5f,#ffb13d,#ffe14d,#45d07a,#4aa8ff,#9b6bff)'

def close_tags(s):
    return re.sub(r'<(\w+)((?:\s[^<>]*?)?)\s*/>', lambda m: '<%s%s></%s>' % (m.group(1), m.group(2), m.group(1)), s)

def page(title, w, h, body):
    body = close_tags(body)
    return ('<!doctype html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n<helmet>\n'
            '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
            '<link href="https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@500;700;800;900&amp;display=swap" rel="stylesheet">\n'
            '<style>\nbody{margin:0}\na{color:#ff7a59}a:hover{color:#e0603f}\nbutton{font-family:inherit}\n</style>\n</helmet>\n%s\n</x-dc>\n'
            '<script type="text/x-dc" data-dc-script data-props=\'{"$preview":{"width":%d,"height":%d}}\'>\nclass Component extends DCLogic {\n  renderVals() { return {}; }\n}\n</script>\n</body>\n</html>\n') % (title, body, w, h)

# ---------- 小さな部品 ----------
def coin(sz=20):
    return ('<svg width="%d" height="%d" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#ffcf3f" stroke="#e5a400" stroke-width="1.6"/>'
            '<circle cx="10" cy="10" r="5.6" fill="none" stroke="#e5a400" stroke-width="1.2"/><path d="M10 6.6l1 2.2 2.3.2-1.8 1.5.6 2.3-2.1-1.3-2.1 1.3.6-2.3-1.8-1.5 2.3-.2z" fill="#fff3c4"/></svg>') % (sz, sz)

def gem(sz=20):
    return ('<svg width="%d" height="%d" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h10l4 5-9 10-9-10z" fill="#5fe0e8" stroke="#1fa7b3" stroke-width="1.4" stroke-linejoin="round"/>'
            '<path d="M1 8h18M7 3l3 15 3-15" stroke="#1fa7b3" stroke-width="1" fill="none"/></svg>') % (sz, sz)

def star(sz=18, c='#ffb800'):
    return '<svg width="%d" height="%d" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.6 6.1.7-4.5 4.1 1.2 6-5.4-3-5.4 3 1.2-6L1.3 7.8l6.1-.7z" fill="%s" stroke="#e08a00" stroke-width="1" stroke-linejoin="round"/></svg>' % (sz, sz, c)

def pill(icon, text, label):
    return ('<div aria-label="%s" style="display:flex;align-items:center;gap:6px;height:34px;padding:0 12px 0 7px;border-radius:17px;background:#ffffff;box-shadow:0 2px 0 #f0dcc8;font-weight:900;font-size:16px;color:%s">%s%s</div>') % (label, INK, icon, text)

def seg(active):
    def b(t, on):
        st = 'background:%s;color:%s;box-shadow:%s' % ((CORAL, '#ffffff', '0 3px 0 #a8331c') if on else ('transparent', SUB, 'none'))
        return '<button type="button" style="height:34px;padding:0 16px;border:0;border-radius:17px;font-weight:900;font-size:14px;%s">%s</button>' % (st, t)
    return '<div style="display:flex;gap:2px;padding:3px;border-radius:20px;background:#f6e6d6">%s%s</div>' % (b('へや', active == 'room'), b('おうち', active == 'house'))

def top_bar(active='room', coins='1,280', gems='36'):
    return ('<div style="position:absolute;left:0;right:0;top:14px;padding:0 14px;display:flex;align-items:center;justify-content:space-between">%s'
            '<div style="display:flex;gap:8px">%s%s</div></div>') % (seg(active), pill(coin(), coins, 'コイン'), pill(gem(), gems, 'かけら'))

NAV_ICONS = {
    'へや': '<path d="M4 11l8-7 8 7v9H4z" stroke-linejoin="round"/><path d="M10 20v-5h4v5"/>',
    'もちもの': '<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M9 7V5h6v2M4 12h16"/>',
    'もようがえ': '<path d="M5 19l4-1 10-10-3-3L6 15z" stroke-linejoin="round"/><path d="M14 7l3 3"/>',
    'ちきゅうぎ': '<circle cx="12" cy="11" r="7"/><path d="M5 11h14M12 4c3 3 3 11 0 14M12 4c-3 3-3 11 0 14M8 21h8M12 18v3"/>',
}

def nav(active='へや'):
    def item(name):
        on = name == active
        c = CORAL if on else '#8b7f98'
        return ('<button type="button" style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:transparent;color:%s;font-weight:800;font-size:11px;padding:0">'
                '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">%s</svg>%s</button>') % (c, c, NAV_ICONS[name], name)
    gacha = ('<button type="button" aria-label="ガチャ" style="position:relative;flex:0 0 76px;display:flex;flex-direction:column;align-items:center;gap:2px;border:0;background:transparent;padding:0;margin-top:-30px;color:%s;font-weight:900;font-size:12px">'
             '<span style="width:66px;height:66px;border-radius:33px;background:%s;box-shadow:0 4px 0 #a8331c, 0 0 0 5px #ffffff;display:flex;align-items:center;justify-content:center">'
             '<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 20a14 14 0 0 1 28 0z" fill="#ffd34d"/><path d="M6 20a14 14 0 0 0 28 0z" fill="#ffffff"/><path d="M6 20h28" stroke="#3b2f4a" stroke-width="2.4"/><circle cx="20" cy="20" r="4.5" fill="#ffffff" stroke="#3b2f4a" stroke-width="2.4"/></svg></span>ガチャ'
             '<span style="position:absolute;top:-4px;right:6px;min-width:22px;height:22px;padding:0 5px;box-sizing:border-box;border-radius:11px;background:#f0434f;color:#ffffff;font-size:12px;line-height:22px;box-shadow:0 0 0 2px #ffffff">2</span></button>') % (CORAL, CORAL)
    return ('<nav aria-label="メニュー" style="position:absolute;left:0;right:0;bottom:0;height:86px;background:#ffffff;border-radius:24px 24px 0 0;box-shadow:0 -3px 0 #f3e2d0;display:flex;align-items:flex-start;padding:12px 6px 0;box-sizing:border-box">%s%s%s%s%s</nav>') % (
        item('へや'), item('もちもの'), gacha, item('もようがえ'), item('ちきゅうぎ'))

def room_svg(defs, scene, h=410, extra=''):
    return '<svg width="390" height="%d" viewBox="0 0 390 %d" role="img" aria-label="はこにわの へや" style="display:block"><defs>%s</defs>%s%s</svg>' % (h, h, defs, scene, extra)

# ---------- 1. メイン ----------
def build_main():
    r = Room()
    scene = main_room(r, 'm')
    sp = sparkle(278, 176, 6, '#ffffff') + sparkle(98, 252, 5, '#fff3c4') + sparkle(239, 216, 4, '#ffffff')
    stamps = ''
    for d in range(1, 8):
        done = d <= 4; today = d == 5
        if d == 7:
            inner = '<svg width="26" height="26" viewBox="-14 -22 28 28" aria-hidden="true">%s</svg>' % present('#ff7a59', '#ffd34d', 0.9)
            bg = '#fff1d6'; bd = '2px dashed #e9a400'
        elif done:
            inner = '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="9" fill="none" stroke="#f0434f" stroke-width="2.6"/><path d="M6.5 11.5l3 3 6-7" stroke="#f0434f" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>'
            bg = '#fff0ee'; bd = '2px solid #ffd2cc'
        else:
            inner = coin(18)
            bg = '#ffffff' if not today else '#fffbe6'; bd = '2.5px solid %s' % ('#ffb800' if today else '#efe2d4')
        stamps += ('<div style="display:flex;flex-direction:column;align-items:center;gap:3px"><div style="width:38px;height:38px;border-radius:12px;background:%s;border:%s;box-sizing:border-box;display:flex;align-items:center;justify-content:center">%s</div>'
                   '<span style="font-size:11px;font-weight:800;color:%s">%s</span></div>') % (bg, bd, inner, '#c27800' if today else SUB, 'きょう' if today else '%dにちめ' % d)
    body = ('<div style="width:390px;height:844px;position:relative;overflow:hidden;background:%s;font-family:%s;color:%s">' % (CREAM, FONT, INK) +
            top_bar('room') +
            # へやの名前とおしゃれど
            '<div style="position:absolute;left:16px;right:16px;top:62px;display:flex;align-items:center;gap:10px">'
            '<div style="display:flex;flex-direction:column;gap:1px"><span style="font-size:12px;font-weight:800;color:%s">1かい ・ Lv.3</span><span style="font-size:20px;font-weight:900;letter-spacing:0.02em">ゆうの おへや</span></div>' % SUB +
            '<div style="flex:1;display:flex;flex-direction:column;gap:4px;margin-left:6px"><div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:900"><span style="display:flex;align-items:center;gap:3px">%s おしゃれど 186</span><span style="color:%s">Lv.4 まで 64</span></div>' % (star(16), SUB) +
            '<div style="height:10px;border-radius:5px;background:#f1dfcd;overflow:hidden"><div style="width:74%;height:10px;border-radius:5px;background:#ffb800"></div></div></div></div>' +
            '<div style="position:absolute;left:0;top:104px">%s</div>' % room_svg(main_defs('m'), scene, extra=sp) +
            # へやの上のボタン
            '<div style="position:absolute;left:14px;top:118px;display:flex;align-items:center;gap:6px;padding:6px 11px 6px 7px;border-radius:16px;background:#2f6f55;color:#ffffff;font-size:12px;font-weight:900;box-shadow:0 3px 0 #1f5540">'
            '<svg width="20" height="22" viewBox="-14 -34 28 36" aria-hidden="true"><path d="M-11 -2L11 -2L0 -30Z" fill="#6cd38b"/><path d="M0 -34l1.5 3h3l-2.4 2 1 3-3.1-1.8-3.1 1.8 1-3-2.4-2h3z" fill="#ffd34d"/><rect x="-2" y="-2" width="4" height="4" fill="#c9452f"/></svg>クリスマスまで あと5にち</div>'
            '<button type="button" aria-label="まいにちプレゼント" style="position:absolute;right:14px;top:114px;width:58px;height:58px;border:0;border-radius:18px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:0;font-size:10px;font-weight:900;color:#c25a3a">'
            '<svg width="32" height="30" viewBox="-16 -26 32 30" aria-hidden="true">%s</svg>うけとる'
            '<span style="position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:10px;background:#f0434f;box-shadow:0 0 0 2px #ffffff"></span></button>' % present('#ff7a59', '#ffd34d', 1.0) +
            # くにセット
            '<div style="position:absolute;left:14px;right:14px;top:524px;display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:18px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8">'
            '<div style="width:44px;height:44px;border-radius:14px;background:#eef3ff;display:flex;align-items:center;justify-content:center"><svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true">%s</svg></div>' % flag('fr', 30, 20) +
            '<div style="flex:1;display:flex;flex-direction:column;gap:5px"><div style="font-size:14px;font-weight:900">フランス セット <span style="color:%s">2 / 3</span></div>' % CORAL +
            '<div style="display:flex;gap:5px">' + ''.join('<div style="flex:1;height:8px;border-radius:4px;background:%s"></div>' % c for c in ('#3b86e0', '#3b86e0', '#e9ddd0')) + '</div>'
            '<div style="font-size:11px;font-weight:800;color:%s">あと1こ そろうと 300コイン＋かべがみ！</div></div></div>' % SUB +
            # ログインボーナス
            '<div style="position:absolute;left:14px;right:14px;top:614px;padding:10px 12px 12px;border-radius:18px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8;display:flex;flex-direction:column;gap:8px">'
            '<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:14px;font-weight:900">れんぞく ログイン 🎁</span></div>'.replace(' 🎁', '') +
            '<div style="display:flex;justify-content:space-between">%s</div></div>' % stamps +
            nav('へや') + '</div>')
    return page('ゆうの おへや', 390, 844, body)

# ---------- 2. もようがえ ----------
TRAY = [('エッフェルとう', 'fr', 3, eiffel, 0.62, True, 1), ('まねきねこ', 'jp', 1, maneki, 0.95, True, 1), ('マトリョーシカ', 'ru', 0, matryoshka, 1.05, True, 2),
        ('ピラミッド', 'eg', 2, pyramid, 0.8, True, 1), ('サボテン', 'mx', 0, cactus, 0.82, True, 1), ('だるま', 'jp', 1, daruma, 1.2, False, 1),
        ('ぼんさい', 'jp', 2, bonsai, 0.95, False, 1), ('バゲット', 'fr', 0, baguettes, 1.1, False, 3), ('ちきゅうぎ', None, 0, globe, 1.05, False, 1),
        None, None, None]

def item_card(t, sel=False):
    if t is None:
        return ('<div style="height:96px;border-radius:14px;background:#f3ebe2;border:2px dashed #dccbb9;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#7d6f8a">'
                '<svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><rect x="3" y="10" width="16" height="12" rx="3" fill="#b9a99a"/><path d="M7 10V7a4 4 0 0 1 8 0v3" stroke="#b9a99a" stroke-width="2.6" fill="none"/></svg>'
                '<span style="font-size:10px;font-weight:800;text-align:center;line-height:1.3">くにを かうと<br>でるよ</span></div>')
    name, fl, rk, fn, sc, placed, cnt = t
    rn, rc = RAR[rk]
    border = rc if rc != 'rainbow' else '#9b6bff'
    out = '3px solid %s' % (MINT if sel else border)
    flg = ''
    fbadge = '<svg width="16" height="11" viewBox="0 0 16 11" aria-hidden="true" style="position:absolute;right:6px;top:6px">%s</svg>' % flag(fl, 16, 11) if fl else ''
    badge = ''
    if placed:
        badge = '<span style="position:absolute;top:4px;left:4px;padding:1px 5px;border-radius:7px;background:%s;color:#ffffff;font-size:9px;font-weight:900">かざってる</span>' % (MINT if sel else '#8b7f98')
    badge += fbadge
    if cnt > 1:
        badge += '<span style="position:absolute;top:22px;right:6px;font-size:11px;font-weight:900;color:%s">×%d</span>' % (INK, cnt)
    return ('<div style="position:relative;height:96px;border-radius:14px;background:#ffffff;border:%s;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;overflow:hidden;%s">%s'
            '<svg width="76" height="56" viewBox="-38 -54 76 56" aria-hidden="true" style="margin-top:4px">%s</svg>'
            '<div style="font-size:10px;font-weight:900;white-space:nowrap;letter-spacing:-0.02em">%s%s</div>'
            '<div style="position:absolute;left:0;right:0;bottom:0;height:5px;background:%s"></div></div>') % (
        out, 'box-shadow:0 0 0 3px #bdeee3' if sel else '', badge, '<g transform="scale(%s)">%s</g>' % (sc, fn()), flg, name, border if rc != 'rainbow' else '#9b6bff')

def build_edit():
    r = Room()
    scene = main_room(r, 'e', hilite='pyramid')
    x, y = r.P(5.25, 1.75)
    tb_y = 64 + y - 146
    tools = [('まわす', '<path d="M5 12a7 7 0 1 0 2-5"/><path d="M5 4v4h4"/>', '#ffffff', INK),
             ('しまう', '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M8 9V6h8v3M9 14h6"/>', '#ffffff', INK),
             ('OK', '<path d="M5 12l5 5 9-10"/>', MINT, '#ffffff')]
    tb = ''.join(('<button type="button" aria-label="%s" style="width:44px;height:44px;border:0;border-radius:22px;background:%s;box-shadow:0 3px 0 %s;display:flex;align-items:center;justify-content:center;padding:0">'
                  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg></button>') % (n, bg, '#14695a' if bg == MINT else '#e2d2c2', fg, ic) for n, ic, bg, fg in tools)
    tabs = ['かぐ', 'おきもの', 'かべに かざる', 'かべがみ', 'ゆか']
    tabh = ''.join('<button type="button" style="flex:0 0 auto;height:34px;padding:0 10px;border:0;border-radius:17px;font-weight:900;font-size:12.5px;%s">%s</button>' % (
        'background:%s;color:#ffffff' % INK if t == 'おきもの' else 'background:#f6ede3;color:%s' % SUB, t) for t in tabs)
    cards = ''.join(item_card(t, k == 3) for k, t in enumerate(TRAY))
    body = ('<div style="width:390px;height:844px;position:relative;overflow:hidden;background:%s;font-family:%s;color:%s">' % ('#eaf6f2', FONT, INK) +
            '<div style="position:absolute;left:14px;right:14px;top:14px;display:flex;align-items:center;justify-content:space-between">'
            '<button type="button" aria-label="もどる" style="width:44px;height:44px;border:0;border-radius:22px;background:#ffffff;box-shadow:0 3px 0 #cfe6de;display:flex;align-items:center;justify-content:center;padding:0"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3b2f4a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>'
            '<div style="display:flex;flex-direction:column;align-items:center"><span style="font-size:19px;font-weight:900">もようがえ</span><span style="display:flex;align-items:center;gap:3px;font-size:12px;font-weight:900;color:#c27800">%s おしゃれど 186 <span style="color:%s">+12</span></span></div>' % (star(14), MINT) +
            '<button type="button" style="height:44px;padding:0 18px;border:0;border-radius:22px;background:%s;color:#ffffff;font-weight:900;font-size:15px;box-shadow:0 3px 0 #14695a">かんせい</button></div>' % MINT +
            '<div style="position:absolute;left:0;top:64px">%s</div>' % room_svg(main_defs('e'), scene, extra=r.grid('#ffffff', 0.75)) +
            '<div style="position:absolute;left:%dpx;top:%dpx;display:flex;flex-direction:column;align-items:center;gap:6px">' % (int(x - 100), int(tb_y)) +
            '<div style="display:flex;align-items:center;gap:5px;padding:4px 10px;border-radius:12px;background:%s;color:#ffffff;font-size:12px;font-weight:900;white-space:nowrap">' % INK +
            '<svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">%s</svg>ピラミッド ・ エジプト</div>' % flag('eg', 18, 12) +
            '<div style="display:flex;gap:10px">%s</div></div>' % tb +
            '<div style="position:absolute;left:0;right:0;top:478px;bottom:0;background:#ffffff;border-radius:26px 26px 0 0;box-shadow:0 -3px 0 #d5ebe4;padding:8px 14px 0;box-sizing:border-box;display:flex;flex-direction:column;gap:10px">'
            '<div style="width:44px;height:5px;border-radius:3px;background:#e2d6ca;align-self:center"></div>'
            '<div style="display:flex;gap:6px;overflow:hidden">%s</div>' % tabh +
            '<div style="display:grid;grid-template-columns:repeat(4, minmax(0, 1fr));gap:8px">%s</div></div>' % cards +
            '</div>')
    return page('もようがえ', 390, 844, body)

# ---------- 3. ガチャ ----------
def machine():
    caps = [(108, 80, '#ff5a5f'), (150, 64, '#3b86e0'), (192, 82, '#ffd34d'), (88, 118, '#9b51f0'), (128, 110, '#45d07a'), (172, 112, '#ff8fa3'),
            (212, 120, '#3b86e0'), (104, 150, '#ffd34d'), (146, 146, '#ff5a5f'), (190, 150, '#25c3cf'), (124, 40, '#ff8fa3'), (176, 38, '#45d07a'), (226, 92, '#9b51f0'), (74, 88, '#45d07a')]
    cs = ''
    for k, (x, y, c) in enumerate(caps):
        a = (k * 37) % 180 - 90
        cs += ('<g transform="translate(%d,%d) rotate(%d)"><circle r="19" fill="#ffffff" stroke="#e7e1ef" stroke-width="1.5"/><path d="M-19 0a19 19 0 0 1 38 0z" fill="%s"/>'
               '<path d="M-19 0h38" stroke="%s" stroke-width="1.5"/><ellipse cx="-7" cy="-9" rx="5" ry="3" fill="#ffffff" opacity="0.6"/></g>') % (x, y, a, c, shade(c, 0.8))
    return ('<svg width="300" height="276" viewBox="0 0 300 276" role="img" aria-label="ガチャの きかい">'
            '<defs><clipPath id="gdome"><circle cx="150" cy="100" r="84"/></clipPath></defs>'
            '<circle cx="150" cy="128" r="128" fill="#ffe9b8" opacity="0.6"/>'
            + sparkle(34, 60, 9, '#ffb800') + sparkle(266, 48, 7, '#ff8fa3') + sparkle(270, 170, 8, '#3b86e0') + sparkle(28, 186, 6, '#45d07a') +
            '<circle cx="150" cy="100" r="90" fill="#ffffff"/><circle cx="150" cy="100" r="84" fill="#e6f5ff"/>'
            '<g clip-path="url(#gdome)">%s</g>' % cs +
            '<path d="M96 46a70 70 0 0 1 40 -22" stroke="#ffffff" stroke-width="9" stroke-linecap="round" fill="none" opacity="0.9"/><circle cx="90" cy="64" r="5" fill="#ffffff" opacity="0.9"/>'
            '<rect x="60" y="164" width="180" height="96" rx="24" fill="#ff7a59"/><rect x="60" y="164" width="180" height="22" rx="11" fill="#ff9a7d"/>'
            '<rect x="70" y="250" width="160" height="16" rx="6" fill="#d9573a"/>'
            '<circle cx="150" cy="214" r="28" fill="#ffffff"/><circle cx="150" cy="214" r="21" fill="#fff4e8" stroke="#f2d6cc" stroke-width="2"/>'
            '<rect x="118" y="208" width="64" height="12" rx="6" fill="#ffd34d" stroke="#e5a400" stroke-width="2"/><circle cx="150" cy="214" r="9" fill="#ffd34d" stroke="#e5a400" stroke-width="2"/>'
            '<rect x="200" y="196" width="22" height="7" rx="3.5" fill="#7a2f1f"/>'
            '<rect x="76" y="210" width="44" height="34" rx="10" fill="#7a2f1f"/><path d="M84 244a14 14 0 0 1 28 0z" fill="#ffd34d"/>'
            '<text x="150" y="182" text-anchor="middle" font-size="13" font-weight="900" fill="#7a2f1f">せかいの おみやげ</text></svg>')

def build_gacha():
    flags = ['jp', 'fr', 'it', 'mx', 'ru', 'de', 'eg', 'br', 'in', 'cn', 'th', 'ca']
    fl = ''.join('<svg width="22" height="15" viewBox="0 0 22 15" aria-hidden="true">%s</svg>' % flag(c, 22, 15) for c in flags)
    chips = ''
    for k, (n, c) in enumerate(RAR):
        bg = RAINBOW if c == 'rainbow' else c
        txt = n if k != 5 else 'ちょう×3レア'
        chips += ('<div style="display:flex;align-items:center;gap:4px;height:26px;padding:0 9px 0 4px;border-radius:13px;background:#ffffff;box-shadow:0 2px 0 #eadbcb;font-size:11px;font-weight:900;white-space:nowrap">'
                  '<span style="width:18px;height:18px;border-radius:9px;background:%s;display:inline-block"></span>%s</div>') % (bg, txt)
    body = ('<div style="width:390px;height:844px;position:relative;overflow:hidden;background:#fff3e2;font-family:%s;color:%s">' % (FONT, INK) +
            '<div style="position:absolute;left:14px;right:14px;top:14px;display:flex;align-items:center;justify-content:space-between">'
            '<span style="font-size:20px;font-weight:900">ガチャ</span><div style="display:flex;gap:8px">%s%s</div></div>' % (pill(coin(), '1,280', 'コイン'), pill(gem(), '36', 'かけら')) +
            # 案内
            '<div style="position:absolute;left:14px;right:14px;top:66px;padding:11px 12px;border-radius:18px;background:#e2f6f0;border:2.5px solid #9fdcca;display:flex;flex-direction:column;gap:7px">'
            '<div style="display:flex;align-items:center;gap:8px"><svg width="34" height="34" viewBox="-17 -34 34 36" aria-hidden="true">%s</svg>' % globe() +
            '<div style="font-size:15px;font-weight:900;line-height:1.35">ちきゅうぎで かった くにの<br>けいひんが でるよ！</div></div>'
            '<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap">%s</div>' % fl +
            '<div style="font-size:11px;font-weight:800;color:#1f6f5e">くにを かうほど でる けいひんが ふえるよ</div></div>' +
            '<div style="position:absolute;left:45px;top:206px">%s</div>' % machine() +
            '<div style="position:absolute;left:14px;right:14px;top:490px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center">%s</div>' % chips +
            # まわす
            '<div style="position:absolute;left:14px;right:14px;top:568px;display:flex;gap:10px">'
            '<button type="button" style="flex:1;height:76px;border:0;border-radius:22px;background:#ffffff;box-shadow:0 4px 0 #e8d4bf;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0;color:%s">' % INK +
            '<span style="font-size:19px;font-weight:900">1かい まわす</span><span style="display:flex;align-items:center;gap:4px;font-size:15px;font-weight:900">%s 100</span></button>' % coin(18) +
            '<button type="button" style="position:relative;flex:1;height:76px;border:0;border-radius:22px;background:%s;box-shadow:0 4px 0 #a8331c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0;color:#ffffff">' % CORAL +
            '<span style="position:absolute;top:-12px;left:50%%;transform:translateX(-50%%);white-space:nowrap;padding:3px 9px;border-radius:10px;background:#9b51f0;font-size:11px;font-weight:900;box-shadow:0 0 0 2px #ffffff">スーパーレア いじょう 1こ かくてい</span>'
            '<span style="font-size:19px;font-weight:900">10かい まわす</span><span style="display:flex;align-items:center;gap:4px;font-size:15px;font-weight:900">%s 900</span></button></div>' % coin(18) +
            '<div style="position:absolute;left:14px;right:14px;top:660px;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:16px;background:#ffffff;box-shadow:0 3px 0 #eadbcb">'
            '%s<div style="flex:1;font-size:13px;font-weight:900">かけら 36こ<div style="font-size:11px;font-weight:800;color:%s">おなじ けいひんが でると かけらに なるよ</div></div>' % (gem(26), SUB) +
            '<a href="#" style="height:36px;padding:0 14px;border-radius:18px;background:#e7fbfc;color:#127c86;font-weight:900;font-size:13px;display:flex;align-items:center;text-decoration:none">こうかん</a></div>' +
            nav('') + '</div>')
    return page('ガチャ', 390, 844, body)

# ---------- 4. けっか ----------
def build_result():
    import math
    rays = ''
    cols = ['#ff5a5f', '#ffb13d', '#ffe14d', '#45d07a', '#4aa8ff', '#9b6bff']
    for k in range(24):
        a0 = k / 24 * 6.283; a1 = (k + 0.5) / 24 * 6.283
        rays += '<polygon points="195,330 %s,%s %s,%s" fill="%s" opacity="0.28"/>' % (F(195 + 700 * math.cos(a0)), F(330 + 700 * math.sin(a0)), F(195 + 700 * math.cos(a1)), F(330 + 700 * math.sin(a1)), cols[k % 6])
    conf = ''
    import random
    random.seed(4)
    for k in range(34):
        x, y = random.randint(10, 380), random.randint(70, 800)
        c = cols[k % 6]
        conf += '<rect x="%d" y="%d" width="7" height="12" rx="2" fill="%s" transform="rotate(%d %d %d)"/>' % (x, y, c, random.randint(0, 180), x, y)
    bg = '<svg width="390" height="844" viewBox="0 0 390 844" aria-hidden="true" style="position:absolute;left:0;top:0">%s%s%s</svg>' % (rays, conf, sparkle(60, 150, 10, '#ffffff') + sparkle(330, 210, 8, '#fff3c4') + sparkle(320, 520, 9, '#ffffff') + sparkle(50, 560, 7, '#fff3c4'))
    pedestal = ('<svg width="240" height="220" viewBox="-120 -200 240 220" role="img" aria-label="エッフェルとう">'
                '<circle cx="0" cy="-90" r="96" fill="#fff6d6"/>' + sparkle(-78, -150, 9, '#ffb800') + sparkle(80, -120, 7, '#9b6bff') + sparkle(70, -170, 5, '#ff5a5f') +
                '<ellipse cx="0" cy="6" rx="78" ry="20" fill="#e5d6f5"/><ellipse cx="0" cy="-2" rx="78" ry="20" fill="#f6efff"/>'
                '<g transform="translate(0,-2) scale(2.15)">%s</g></svg>') % eiffel()
    body = ('<div style="width:390px;height:844px;position:relative;overflow:hidden;background:#3a2a78;font-family:%s;color:%s">' % (FONT, INK) + bg +
            '<div style="position:absolute;left:0;right:0;top:44px;display:flex;flex-direction:column;align-items:center;gap:2px">'
            '<span style="font-size:15px;font-weight:900;color:#ffe9a8;letter-spacing:0.1em">げきアツ！！</span>'
            '<span style="font-size:46px;font-weight:900;line-height:1.1;background:%s;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:1.5px #ffffff">にじいろ！</span></div>' % RAINBOW +
            '<div style="position:absolute;left:30px;right:30px;top:140px;padding:16px 16px 18px;border-radius:28px;background:#ffffff;box-shadow:0 6px 0 #22184f;display:flex;flex-direction:column;align-items:center;gap:6px">'
            '<div style="display:flex;align-items:center;justify-content:space-between;align-self:stretch">'
            '<span style="display:flex;align-items:center;gap:5px;height:26px;padding:0 10px 0 4px;border-radius:13px;background:#f1eaff;color:#5b2fc0;font-size:13px;font-weight:900"><span style="width:18px;height:18px;border-radius:9px;background:%s"></span>にじいろ ★5</span>' % RAINBOW +
            '<span style="height:26px;padding:0 10px;border-radius:13px;background:#f0434f;color:#ffffff;font-size:13px;font-weight:900;line-height:26px">はじめて！</span></div>' +
            pedestal +
            '<div style="font-size:28px;font-weight:900">エッフェルとう</div>'
            '<div style="display:flex;align-items:center;gap:6px;font-size:14px;font-weight:900;color:%s"><svg width="24" height="16" viewBox="0 0 24 16" aria-hidden="true">%s</svg>フランス ・ パリ</div>' % (SUB, flag('fr', 24, 16)) +
            '<div style="font-size:12px;font-weight:800;color:%s;text-align:center;line-height:1.5;margin-top:2px">1889ねんに できた てつの とう。<br>たかさは やく 330メートル！</div>' % SUB +
            '<div style="display:flex;align-items:center;gap:4px;margin-top:4px;padding:5px 12px;border-radius:12px;background:#fff6d6;font-size:14px;font-weight:900;color:#a86800">%s おしゃれど +40</div></div>' % star(16) +
            '<div style="position:absolute;left:30px;right:30px;top:640px;padding:10px 14px;border-radius:16px;background:#ffd34d;box-shadow:0 4px 0 #c99a1d;display:flex;align-items:center;gap:10px">'
            '<svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true">%s</svg><div style="flex:1;font-size:14px;font-weight:900">フランス セット そろった！<div style="font-size:12px;font-weight:800">ボーナス 300コイン ＆ かべがみ「パリの まど」</div></div></div>' % flag('fr', 30, 20) +
            '<div style="position:absolute;left:30px;right:30px;top:720px;display:flex;gap:10px">'
            '<button type="button" style="flex:1;height:60px;border:0;border-radius:20px;background:#ffffff;color:%s;font-weight:900;font-size:16px;box-shadow:0 4px 0 #22184f">もう1かい</button>' % INK +
            '<button type="button" style="flex:1.4;height:60px;border:0;border-radius:20px;background:%s;color:#ffffff;font-weight:900;font-size:17px;box-shadow:0 4px 0 #a8331c">へやに かざる</button></div>' % CORAL +
            '</div>')
    return page('ガチャの けっか', 390, 844, body)

# ---------- 5. テーマちがい ----------
def build_themes():
    rooms = [('パリの カフェべや', paris_defs, paris_room, 'p', ['かべがみ ストライプ', 'ゆか チェック', 'フランスの けいひん 6こ']),
             ('わの おへや', wa_defs, wa_room, 'w', ['かべ しっくい', 'ゆか たたみ', 'にほんの けいひん 6こ']),
             ('クリスマスの へや', xmas_defs, xmas_room, 'x', ['きせつ げんてい', 'かべがみ ほし', '12がつだけ でる'])]
    cards = ''
    for name, dfn, sfn, p, tags in rooms:
        r = Room()
        cards += ('<div style="flex:0 0 390px;display:flex;flex-direction:column;gap:10px;background:#ffffff;border-radius:28px;box-shadow:0 4px 0 #f0dcc8;padding:0 0 18px;overflow:hidden">'
                  '<div style="background:%s">%s</div>' % ('#fdf2e6', room_svg(dfn(p), sfn(r, p))) +
                  '<div style="padding:0 20px;font-size:22px;font-weight:900">%s</div>' % name +
                  '<div style="padding:0 20px;display:flex;gap:6px;flex-wrap:wrap">%s</div></div>' % ''.join(
                      '<span style="height:26px;padding:0 10px;border-radius:13px;background:#f6ede3;font-size:12px;font-weight:800;line-height:26px;color:%s">%s</span>' % (SUB, t) for t in tags))
    body = ('<div style="width:1290px;height:640px;box-sizing:border-box;padding:28px 30px;background:%s;font-family:%s;color:%s;display:flex;flex-direction:column;gap:18px">' % (CREAM, FONT, INK) +
            '<div style="display:flex;align-items:baseline;gap:16px"><h1 style="margin:0;font-size:30px;font-weight:900">かべがみ・ゆか・かぐで ここまで かわる</h1>'
            '<span style="font-size:15px;font-weight:800;color:%s">おなじ へやの かたちで テーマを かえた れい</span></div>' % SUB +
            '<div style="display:flex;gap:30px">%s</div></div>' % cards)
    return page('へやの テーマ', 1290, 640, body)

# ---------- 6. おうち ----------
def build_house():
    r = Room(cx=195, top=226, n=8, tw=44, wallh=0)
    P = r.P
    defs = ('<pattern id="hg" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#8fd16f"/><rect width="20" height="40" fill="#86c966"/></pattern>'
            '<pattern id="hb" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="#f6dcc2"/><path d="M0 0H24M0 6H24M6 0V6M18 6V12" stroke="#e5bf9b" stroke-width="1"/></pattern>')
    s = ['<rect width="390" height="470" fill="#cfeaff"/><circle cx="330" cy="60" r="26" fill="#ffe27a"/>'
         '<g fill="#ffffff"><ellipse cx="70" cy="70" rx="30" ry="12"/><ellipse cx="88" cy="62" rx="18" ry="12"/><ellipse cx="250" cy="110" rx="22" ry="9"/></g>'
         '<path d="M0 230Q80 196 170 214Q270 190 390 222V470H0Z" fill="#bfe3b0"/>']
    n = 8
    a, b, c = P(0, n), P(n, n), P(n, 0)
    s.append(r.poly([a, b, (b[0], b[1] + 20), (a[0], a[1] + 20)], '#b9875c'))
    s.append(r.poly([c, b, (b[0], b[1] + 20), (c[0], c[1] + 20)], '#9e6e47'))
    s.append(r.poly([a, b, (b[0], b[1] + 4), (a[0], a[1] + 4)], '#6fb556'))
    s.append(r.poly([c, b, (b[0], b[1] + 4), (c[0], c[1] + 4)], '#5ea548'))
    s.append(r.floor(0, 0, n, n, 320, 320, '<rect width="320" height="320" fill="url(#hg)"/>'))
    # いけ
    s.append(r.floor(0.6, 5.0, 2.4, 2.2, 120, 110, '<ellipse cx="60" cy="55" rx="58" ry="52" fill="#d7c7a4"/><ellipse cx="60" cy="55" rx="50" ry="44" fill="#5ab4ec"/><ellipse cx="44" cy="44" rx="14" ry="6" fill="#ffffff" opacity="0.45"/><ellipse cx="78" cy="70" rx="9" ry="7" fill="#6cc37a"/>'))
    # みち
    for k, jj in enumerate([4.25, 4.95, 5.65, 6.35, 7.05, 7.7]):
        s.append(r.floor(3.45 + (0.12 if k % 2 else 0), jj, 0.7, 0.45, 40, 26, '<rect width="40" height="26" rx="10" fill="#efe6d8" stroke="#d6c7b0" stroke-width="2"/>'))
    # はなだん
    def bed(i0, j0, wi, dj, cols):
        o = r.box(i0, j0, wi, dj, 0, 6, '#c98d52')
        o += r.floor(i0 + 0.05, j0 + 0.05, wi - 0.1, dj - 0.1, 100, 30, '<rect width="100" height="30" fill="#7a5236"/>', z=6)
        import random
        random.seed(int(i0 * 10 + j0))
        for k in range(int(wi * 6)):
            fi, fj = i0 + 0.15 + random.random() * (wi - 0.3), j0 + 0.1 + random.random() * (dj - 0.2)
            x, y = P(fi, fj, 6)
            col = cols[k % len(cols)]
            o += '<path d="M%s %sv-7" stroke="#4f9a45" stroke-width="1.4"/><circle cx="%s" cy="%s" r="3.2" fill="%s"/><circle cx="%s" cy="%s" r="1.2" fill="#ffe27a"/>' % (F(x), F(y), F(x), F(y - 8), col, F(x), F(y - 8))
        return o
    tree = lambda sc=1.0: ('<ellipse cx="0" cy="0" rx="18" ry="7" fill="#3a2440" opacity="0.15"/><rect x="-4" y="-30" width="8" height="30" rx="3" fill="#9a6a44"/>'
                           '<circle cx="0" cy="-50" r="26" fill="#58b55c"/><circle cx="-14" cy="-40" r="16" fill="#4fa553"/><circle cx="14" cy="-60" r="14" fill="#6cc76a"/>'
                           '<circle cx="-6" cy="-62" r="3" fill="#ff6b6b"/><circle cx="12" cy="-44" r="3" fill="#ff6b6b"/><circle cx="-16" cy="-46" r="3" fill="#ff6b6b"/>')
    s.append(r.at(0.9, 0.9, 0, tree()))
    s.append(r.at(7.0, 0.8, 0, tree()))
    s.append(r.at(0.8, 3.0, 0, tree(), ))
    s.append(bed(5.9, 1.3, 1.6, 0.6, ['#ff7aa8', '#ffd34d', '#ff5a5f']))
    # いえ
    i0, i1, j0, j1, H = 1.6, 5.6, 0.9, 3.7, 84
    s.append(r.box(2.4, 1.45, 0.45, 0.45, 70, 80, '#c96a4f'))
    s.append(r.box(i0, j0, i1 - i0, j1 - j0, 0, H, '#f6dcc2', '#f6dcc2', '#e6c5a6'))
    win = lambda x, y, sky='#bfe3ff': '<g><rect x="%d" y="%d" width="40" height="30" rx="5" fill="#ffffff"/><rect x="%d" y="%d" width="32" height="22" rx="3" fill="%s"/><path d="M%d %dv22M%d %dh32" stroke="#ffffff" stroke-width="3"/><rect x="%d" y="%d" width="46" height="6" rx="3" fill="#ff9fb0"/></g>' % (x, y, x + 4, y + 4, sky, x + 20, y + 4, x + 4, y + 15, x - 3, y + 29)
    front = ('<rect width="360" height="100" fill="url(#hb)"/><rect x="0" y="48" width="360" height="5" fill="#ffffff"/>'
             '<rect x="158" y="50" width="44" height="50" rx="20" fill="#3dbfa6"/><rect x="164" y="56" width="32" height="44" rx="16" fill="#58d0b8"/><circle cx="190" cy="80" r="2.4" fill="#ffd34d"/>'
             '<path d="M148 54h64l-6 -10h-52z" fill="#ff7a59"/>' + win(40, 58) + win(270, 58) + win(40, 10) + win(160, 8) + win(270, 10))
    s.append(r.plane('R', j1, i0, i1, 0, H, 360, 100, front))
    side = ('<rect width="280" height="100" fill="url(#hb)"/><rect width="280" height="100" fill="#7a4a2a" opacity="0.07"/><rect x="0" y="48" width="280" height="5" fill="#ffffff"/>'
            + win(50, 10, '#a9d6f5') + win(190, 10, '#a9d6f5') + win(50, 58, '#a9d6f5') + win(190, 58, '#a9d6f5'))
    s.append(r.plane('L', i1, j0, j1, 0, H, 280, 100, side))
    jm = (j0 + j1) / 2
    s.append(r.poly([P(i1, j0, H), P(i1, j1, H), P(i1, jm, H + 48)], '#eccfb2'))
    gx, gy = P(i1, jm, H + 20)
    s.append('<circle cx="%s" cy="%s" r="9" fill="#ffffff"/><circle cx="%s" cy="%s" r="6.5" fill="#bfe3ff"/>' % (F(gx), F(gy), F(gx), F(gy)))
    e = 0.18
    s.append(r.poly([P(i1 + e, jm, H + 48), P(i1 + e, j0 - e, H - 4), P(i1 + e, j0 - e, H - 12), P(i1 + e, jm, H + 40)], '#c84a44'))
    roof = [P(i0 - e, j1 + e, H - 4), P(i1 + e, j1 + e, H - 4), P(i1 + e, jm, H + 48), P(i0 - e, jm, H + 48)]
    s.append(r.poly(roof, '#e8605a'))
    for k in range(1, 6):
        t = k / 6
        a_ = P(i0 - e, j1 + e - (j1 + e - jm) * t, H - 4 + 52 * t); b_ = P(i1 + e, j1 + e - (j1 + e - jm) * t, H - 4 + 52 * t)
        s.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#cf4a45" stroke-width="2"/>' % (F(a_[0]), F(a_[1]), F(b_[0]), F(b_[1])))
    s.append(r.poly([P(i0 - e, j1 + e, H - 4), P(i1 + e, j1 + e, H - 4), P(i1 + e, j1 + e, H - 12), P(i0 - e, j1 + e, H - 12)], '#b83f3a'))
    s.append(r.poly([P(i1 + e, j1 + e, H - 4), P(i1 + e, jm, H + 48), P(i1 + e, jm, H + 40), P(i1 + e, j1 + e, H - 12)], '#c84a44'))
    # ポストと はた
    s.append(r.at(5.9, 5.0, 0, '<ellipse cx="0" cy="0" rx="9" ry="3.5" fill="#3a2440" opacity="0.15"/><rect x="-2" y="-30" width="4" height="30" fill="#7a5236"/><rect x="-11" y="-46" width="22" height="18" rx="7" fill="#ff5a5f"/><rect x="-6" y="-40" width="12" height="2.5" rx="1" fill="#7a2f1f"/>'))
    s.append(r.at(7.1, 4.6, 0, '<ellipse cx="0" cy="0" rx="8" ry="3" fill="#3a2440" opacity="0.15"/><rect x="-1.5" y="-96" width="3" height="96" fill="#b9b2c4"/><circle cx="0" cy="-98" r="3" fill="#ffd34d"/>' + flag('jp', 34, 23, 1.5, -94)))
    s.append(bed(4.3, 6.2, 1.8, 0.6, ['#a98bf0', '#ff7aa8', '#ffffff']))
    s.append(r.at(1.6, 7.0, 0, tree(), 0.75))
    # さく
    fence = ''
    for k in range(17):
        t = k / 2
        if 3.3 < t < 4.4:
            continue
        x, y = P(t, n)
        fence += '<rect x="%s" y="%s" width="5" height="20" rx="2" fill="#ffffff" stroke="#e5d6c4" stroke-width="1"/>' % (F(x - 2.5), F(y - 20))
    for k in range(17):
        t = k / 2
        x, y = P(n, t)
        fence += '<rect x="%s" y="%s" width="5" height="20" rx="2" fill="#ffffff" stroke="#e5d6c4" stroke-width="1"/>' % (F(x - 2.5), F(y - 20))
    for z in (6, 14):
        for seg_ in [(0, 3.3), (4.4, 8)]:
            a_, b_ = P(seg_[0], n, z), P(seg_[1], n, z)
            fence += '<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#ffffff" stroke-width="2.6"/>' % (F(a_[0]), F(a_[1]), F(b_[0]), F(b_[1]))
        a_, b_ = P(n, 0, z), P(n, n, z)
        fence += '<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#ffffff" stroke-width="2.6"/>' % (F(a_[0]), F(a_[1]), F(b_[0]), F(b_[1]))
    s.append(fence)
    svg = '<svg width="390" height="470" viewBox="0 0 390 470" role="img" aria-label="おうちと にわ" style="display:block"><defs>%s</defs>%s</svg>' % (defs, ''.join(s))

    def house_icon(wall, roofc, kind):
        extra = {'brick': '', 'wa': '<path d="M6 20h28" stroke="#3b2f4a" stroke-width="1.4"/>', 'castle': '<rect x="2" y="10" width="8" height="24" fill="%s"/><rect x="30" y="10" width="8" height="24" fill="%s"/><path d="M1 10l5-8 5 8zM29 10l5-8 5 8z" fill="%s"/>' % (wall, wall, roofc), 'log': '<path d="M8 22h24M8 26h24M8 30h24" stroke="#7a4a2a" stroke-width="1.2"/>'}[kind]
        roofp = '<path d="M3 18L20 5L37 18Z" fill="%s"/>' % roofc if kind != 'wa' else '<path d="M1 19Q20 0 39 19Z" fill="%s"/>' % roofc
        return '<svg width="40" height="36" viewBox="0 0 40 36" aria-hidden="true"><rect x="7" y="16" width="26" height="18" fill="%s"/>%s%s<rect x="17" y="24" width="7" height="10" rx="2" fill="#7a4a2a"/></svg>' % (wall, extra, roofp)
    styles = [('れんがの おうち', house_icon('#f6dcc2', '#e8605a', 'brick'), True), ('わふうの おうち', house_icon('#fbf4e2', '#4a5568', 'wa'), False),
              ('おしろ', house_icon('#e9e2f7', '#7c5ad6', 'castle'), False), ('ログハウス', house_icon('#d79b62', '#6b8f4a', 'log'), False)]
    sty = ''.join(('<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 2px;border-radius:16px;background:#ffffff;border:%s;box-sizing:border-box;position:relative">%s'
                   '<span style="font-size:10.5px;font-weight:900;white-space:nowrap">%s</span>%s</div>') % (
        '3px solid %s' % MINT if on else '3px solid #ffffff', ic, n_, '' if on or k == 1 else '<span style="position:absolute;top:5px;right:6px"><svg width="12" height="13" viewBox="0 0 22 24" aria-hidden="true"><rect x="3" y="10" width="16" height="12" rx="3" fill="#b9a99a"/><path d="M7 10V7a4 4 0 0 1 8 0v3" stroke="#b9a99a" stroke-width="3" fill="none"/></svg></span>')
        for k, (n_, ic, on) in enumerate(styles))
    body = ('<div style="width:390px;height:844px;position:relative;overflow:hidden;background:%s;font-family:%s;color:%s">' % (CREAM, FONT, INK) +
            '<div style="position:absolute;left:0;top:0">%s</div>' % svg +
            top_bar('house') +
            '<div style="position:absolute;left:16px;top:64px;display:flex;flex-direction:column;gap:1px"><span style="font-size:12px;font-weight:800;color:%s">おうち ・ Lv.3</span><span style="font-size:20px;font-weight:900">ゆうの おうち</span></div>' % SUB +
            '<div style="position:absolute;left:14px;right:14px;top:478px;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:18px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8">'
            '<div style="flex:1;display:flex;flex-direction:column;gap:5px"><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:900"><span>1かい</span><span style="color:%s">いま ここ</span></div>' % CORAL +
            '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:900;color:%s"><span>2かい</span><span>Lv.5で ひらく</span></div>' % SUB +
            '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:900;color:%s"><span>にわを ひろげる</span><span>Lv.7で ひらく</span></div></div></div>' % SUB +
            '<div style="position:absolute;left:14px;right:14px;top:582px;display:flex;flex-direction:column;gap:8px">'
            '<div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:15px;font-weight:900">がいそう</span><span style="font-size:12px;font-weight:800;color:%s">4 / 20 しゅるい</span></div>' % SUB +
            '<div style="display:flex;gap:7px">%s</div></div>' % sty +
            nav('へや') + '</div>')
    return page('ゆうの おうち', 390, 844, body)

if __name__ == '__main__':
    files = {'Main.dc.html': build_main(), 'Edit.dc.html': build_edit(), 'Gacha.dc.html': build_gacha(), 'Result.dc.html': build_result(),
             'House.dc.html': build_house(), 'Themes.dc.html': build_themes()}
    os.makedirs(OUT, exist_ok=True)
    for k, v in files.items():
        open(os.path.join(OUT, k), 'w').write(v)
        print(k, len(v))
    gap = 80
    boards = {}
    order = ['Main.dc.html', 'Edit.dc.html', 'Gacha.dc.html', 'Result.dc.html', 'House.dc.html']
    titles = ['1. へや（メイン）', '2. もようがえ', '3. ガチャ', '4. ガチャの けっか', '5. おうちと にわ']
    for k, (f, t) in enumerate(zip(order, titles)):
        boards[f] = {'x': k * (390 + gap), 'y': 0, 'w': 390, 'h': 844, 'title': t}
    boards['Themes.dc.html'] = {'x': 0, 'y': 844 + 120, 'w': 1290, 'h': 640, 'title': '6. へやの テーマちがい'}
    order.append('Themes.dc.html')
    canvas = {'v': 3, 'createdOnFiles': {'v': 1, 'at': datetime.datetime.now(datetime.UTC).strftime('%Y-%m-%dT%H:%M:%SZ')}, 'title': 'くにあつめ 箱庭のイメージ',
              'launch': {'view': 'canvas'}, 'pages': [], 'boards': boards, 'order': order,
              'notes': {'t1': {'x': 0, 'y': -300, 'text': 'くにあつめ　箱庭のイメージ', 'kind': 'title1', 'maxW': 2270},
                        'n1': {'x': 1370, 'y': 964, 'w': 440, 'size': 'm', 'fill': 'yellow' if False else 'orange',
                               'text': 'ここに あるのは 雰囲気を見るための仮の絵（すべてSVGの手描き）です。\n本番では Nano Banana で作った透過PNGに、ファイル名どおり差し替えます。\n\n・置物は斜め上30度・正面は左手前（景品リストの指定と同じ向き）\n・壁紙と床は柄の画像をタイルで敷きつめ\n・ガチャは買った国の景品だけが出る'}},
              'designSystems': []}
    open(os.path.join(OUT, 'canvas.json'), 'w').write(json.dumps(canvas, ensure_ascii=False, indent=1))
