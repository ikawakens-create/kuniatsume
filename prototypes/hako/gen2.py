import os, json, datetime, math, random
from items import *
from scenes import paris_room, paris_defs, wa_room, wa_defs, xmas_room, xmas_defs, window, clouds
from v2room import *
from gen import page as page1, coin, gem, star, pill, seg, top_bar, RAR, RAINBOW, FONT, INK, SUB, CREAM, CORAL, MINT, close_tags, item_card

OUT = '/mnt/user-data/outputs/artifacts/814d7f3e-1169-494f-b801-37f9c84413d1/project'
GOLD = '#c27800'

def page(title, w, h, body, css='', logic=None, interactive=False):
    s = page1(title, w, h, body)
    if css:
        s = s.replace('button{font-family:inherit}\n', 'button{font-family:inherit}\n' + css + '\n')
    if logic:
        s = s.replace('class Component extends DCLogic {\n  renderVals() { return {}; }\n}', logic)
    return s

# ---------- ブラジルの景品（新しい国の例） ----------
def ball():
    return ('<ellipse cx="0" cy="0" rx="12" ry="4" fill="#3a2440" opacity="0.15"/><circle cx="0" cy="-12" r="12" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.2"/>'
            '<path d="M0 -17l4.5 3.3-1.7 5.3h-5.6l-1.7-5.3z" fill="#3b2f4a"/><path d="M0 -17v-7M4.5 -13.7l6.5 -2M2.8 -8.4l4 5.4M-2.8 -8.4l-4 5.4M-4.5 -13.7l-6.5 -2" stroke="#3b2f4a" stroke-width="1"/>')

def toucan():
    return ('<ellipse cx="0" cy="0" rx="12" ry="4" fill="#3a2440" opacity="0.15"/><path d="M-10 0h20" stroke="#7a5236" stroke-width="3" stroke-linecap="round"/>'
            '<ellipse cx="-2" cy="-14" rx="9" ry="13" fill="#2c2433"/><ellipse cx="0" cy="-18" rx="5" ry="6" fill="#fff4e4"/>'
            '<path d="M3 -24q16 -2 19 6q-10 2 -19 -1z" fill="#ff9f1c"/><path d="M3 -21q10 2 19 3" stroke="#e5484d" stroke-width="2"/><circle cx="1" cy="-25" r="1.6" fill="#2c2433"/><circle cx="1" cy="-25" r="3" fill="none" stroke="#6cd38b" stroke-width="1.4"/>')

def coffee():
    return ('<ellipse cx="0" cy="0" rx="13" ry="4.5" fill="#3a2440" opacity="0.15"/><path d="M-12 0Q-14 -14 -9 -24Q0 -28 9 -24Q14 -14 12 0Z" fill="#d6b58a"/>'
            '<path d="M-9 -24Q0 -20 9 -24" stroke="#a9845a" stroke-width="2" fill="none"/><rect x="-7" y="-16" width="14" height="9" rx="2" fill="#1d9a52"/><circle cx="0" cy="-11.5" r="2.4" fill="#ffd400"/>'
            + ''.join('<ellipse cx="%s" cy="%s" rx="2" ry="1.4" fill="#6b3f22"/>' % (x, y) for x, y in [(-4, -27), (1, -28), (5, -26)]))

def thumb(fn, sc=1.0, w=56, h=52, sil=False):
    inner = '<g transform="scale(%s)">%s</g>' % (sc, fn())
    if sil:
        inner = '<g filter="url(#silF)" opacity="0.55">%s</g>' % inner
    return ('<svg width="%d" height="%d" viewBox="%s %s %d %d" aria-hidden="true"><defs><filter id="silF"><feColorMatrix type="matrix" values="0 0 0 0 0.24 0 0 0 0 0.19 0 0 0 0 0.3 0 0 0 1 0"/></filter></defs>%s</svg>') % (w, h, -w // 2, -h + 4, w, h, inner)

def card(inner, style=''):
    return '<div style="border-radius:20px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8, 0 8px 18px rgba(120,70,30,0.06);%s">%s</div>' % (style, inner)

NAV2 = {
    'へや': '<path d="M4 11l8-7 8 7v9H4z" stroke-linejoin="round"/><path d="M10 20v-5h4v5"/>',
    'ずかん': '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" stroke-linejoin="round"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>',
    'もようがえ': '<path d="M5 19l4-1 10-10-3-3L6 15z" stroke-linejoin="round"/><path d="M14 7l3 3"/>',
    'ちきゅうぎ': '<circle cx="12" cy="11" r="7"/><path d="M5 11h14M12 4c3 3 3 11 0 14M12 4c-3 3-3 11 0 14M8 21h8M12 18v3"/>',
}

def nav2(active='へや', badge='2'):
    def item(name):
        on = name == active
        c = CORAL if on else '#7d7189'
        dot = '<span style="position:absolute;top:-2px;right:14px;width:10px;height:10px;border-radius:5px;background:#f0434f;box-shadow:0 0 0 2px #ffffff"></span>' if name == 'ずかん' else ''
        return ('<button type="button" style="position:relative;flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:transparent;color:%s;font-weight:800;font-size:11px;padding:0">'
                '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">%s</svg>%s%s</button>') % (c, c, NAV2[name], name, dot)
    gacha = ('<button type="button" aria-label="ガチャ" style="position:relative;flex:0 0 76px;display:flex;flex-direction:column;align-items:center;gap:2px;border:0;background:transparent;padding:0;margin-top:-30px;color:%s;font-weight:900;font-size:12px">'
             '<span style="width:66px;height:66px;border-radius:33px;background:%s;box-shadow:0 4px 0 #a8331c, 0 0 0 5px #ffffff;display:flex;align-items:center;justify-content:center">'
             '<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 20a14 14 0 0 1 28 0z" fill="#ffd34d"/><path d="M6 20a14 14 0 0 0 28 0z" fill="#ffffff"/><path d="M6 20h28" stroke="#3b2f4a" stroke-width="2.4"/><circle cx="20" cy="20" r="4.5" fill="#ffffff" stroke="#3b2f4a" stroke-width="2.4"/></svg></span>ガチャ'
             '<span style="position:absolute;top:-4px;right:6px;min-width:22px;height:22px;padding:0 5px;box-sizing:border-box;border-radius:11px;background:#f0434f;color:#ffffff;font-size:12px;line-height:22px;box-shadow:0 0 0 2px #ffffff">%s</span></button>') % (CORAL, CORAL, badge)
    return ('<nav aria-label="メニュー" style="position:absolute;left:0;right:0;bottom:0;height:86px;background:#ffffff;border-radius:24px 24px 0 0;box-shadow:0 -3px 0 #f3e2d0;display:flex;align-items:flex-start;padding:12px 6px 0;box-sizing:border-box">%s%s%s%s%s</nav>') % (
        item('へや'), item('ずかん'), gacha, item('もようがえ'), item('ちきゅうぎ'))

def room2(p='m', H=440, sil=(), extra='', w=390):
    r = Room(cx=195, top=222, n=6, tw=60, wallh=196)
    defs = defs_common(p) + pat_dots(p + 'w', '#ffdccb', '#fff6f0', '#ffc2a8') + pat_wood(p + 'f', '#f3c992', '#ecbd84', '#d9a26a')
    return r, '<svg width="%d" height="%d" viewBox="0 0 390 %d" role="img" aria-label="はこにわの へや" style="display:block"><defs>%s</defs>%s%s</svg>' % (w, w * H // 390, H, defs, main_room2(r, p, silhouettes=sil), extra)

TIME_ICONS = {
    'morning': ('あさ', '<path d="M4 17h16M7 17a5 5 0 0 1 10 0"/><path d="M12 6v3M5.5 9.5l2 2M18.5 9.5l-2 2"/>'),
    'day': ('ひる', '<circle cx="12" cy="12" r="4.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>'),
    'evening': ('ゆうがた', '<path d="M3 18h18M6 18a6 6 0 0 1 12 0"/><path d="M5 21h14"/>'),
    'night': ('よる', '<path d="M19 14.5A8 8 0 1 1 9.5 5a6.5 6.5 0 0 0 9.5 9.5z" stroke-linejoin="round"/>'),
}

def build_main():
    r, base = room2('m')
    layers = ''
    for t in ('morning', 'evening', 'night'):
        layers += '<sc-if value="{{is_%s}}" hint-placeholder-val="{{ false }}">%s</sc-if>' % (t, time_layers(r, 'm', t))
    tbtn = ''
    for t, (label, ic) in TIME_ICONS.items():
        on = '<button type="button" aria-label="%s" aria-pressed="true" style="width:38px;height:38px;border:0;border-radius:19px;background:%s;display:flex;align-items:center;justify-content:center;padding:0"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">%s</svg></button>' % (label, INK, ic)
        off = '<button type="button" aria-label="%s" aria-pressed="false" onClick="{{pick_%s}}" style="width:38px;height:38px;border:0;border-radius:19px;background:transparent;display:flex;align-items:center;justify-content:center;padding:0"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5f536d" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">%s</svg></button>' % (label, t, ic)
        tbtn += '<sc-if value="{{is_%s}}" hint-placeholder-val="{{ %s }}">%s</sc-if><sc-if value="{{not_%s}}" hint-placeholder-val="{{ %s }}">%s</sc-if>' % (t, 'true' if t == 'day' else 'false', on, t, 'false' if t == 'day' else 'true', off)
    segs = ''.join('<div style="flex:1;height:8px;border-radius:4px;background:%s"></div>' % ('#3b86e0' if k < 5 else '#eadfd3') for k in range(8))
    body = ('<div style="width:390px;height:844px;position:relative;overflow:hidden;background:%s;font-family:%s;color:%s">' % (CREAM, FONT, INK) +
            top_bar('room') +
            '<div style="position:absolute;left:16px;right:16px;top:60px;display:flex;align-items:center;gap:12px">'
            '<div style="display:flex;flex-direction:column"><span style="font-size:12px;font-weight:800;color:%s">1かい ・ Lv.3</span><span style="font-size:20px;font-weight:900">ゆうの おへや</span></div>' % SUB +
            '<div style="flex:1;display:flex;flex-direction:column;gap:4px"><div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:900"><span style="display:flex;align-items:center;gap:3px">%s おしゃれど 186</span><span style="color:%s">Lv.4 まで 64</span></div>' % (star(16), SUB) +
            '<div style="height:10px;border-radius:5px;background:#f1dfcd;overflow:hidden"><div style="width:74%;height:10px;border-radius:5px;background:#ffb800"></div></div></div></div>' +
            '<div style="position:absolute;left:0;top:100px;width:390px;height:440px">%s%s</div>' % (base, layers) +
            # ピックアップ
            '<div style="position:absolute;left:12px;top:108px;display:flex;align-items:center;gap:6px;padding:6px 12px 6px 8px;border-radius:16px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8;font-size:12px;font-weight:900">'
            '<svg width="22" height="15" viewBox="0 0 22 15" aria-hidden="true">%s</svg>きょうは ブラジルの日</div>' % flag('br', 22, 15) +
            '<div role="group" aria-label="じかん（ためしに かえられます）" style="position:absolute;left:12px;top:148px;display:flex;gap:2px;padding:3px;border-radius:22px;background:rgba(255,255,255,0.92);box-shadow:0 3px 0 #f0dcc8">%s</div>' % tbtn +
            '<button type="button" aria-label="まいにちプレゼント" style="position:absolute;right:12px;top:106px;width:58px;height:58px;border:0;border-radius:18px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;font-size:10px;font-weight:900;color:#b23a20">'
            '<svg width="32" height="30" viewBox="-16 -26 32 30" aria-hidden="true">%s</svg>うけとる<span style="position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:10px;background:#f0434f;box-shadow:0 0 0 2px #ffffff"></span></button>' % present('#ff7a59', '#ffd34d', 1.0) +
            # ずかんの進み
            '<div style="position:absolute;left:14px;right:14px;top:540px">' + card(
                '<div style="display:flex;align-items:center;gap:12px;padding:10px 12px">'
                '<div style="width:46px;height:46px;border-radius:14px;background:#eef3ff;display:flex;align-items:center;justify-content:center">%s</div>' % thumb(eiffel, 0.55, 40, 44) +
                '<div style="flex:1;display:flex;flex-direction:column;gap:5px"><div style="display:flex;justify-content:space-between;font-size:14px;font-weight:900"><span>パリの カフェ セット</span><span style="color:%s">5 / 8</span></div>' % CORAL +
                '<div style="display:flex;gap:3px">%s</div><div style="font-size:11px;font-weight:800;color:%s">そろうと かべがみ・ゆか ＋「このセットで かざる」</div></div></div>' % (segs, SUB)) + '</div>' +
            # 新しい国
            '<div style="position:absolute;left:14px;right:14px;top:624px">' + card(
                '<div style="display:flex;align-items:center;gap:10px;padding:8px 12px">'
                '<div style="flex:1;display:flex;flex-direction:column;gap:2px"><div style="display:flex;align-items:center;gap:6px;font-size:14px;font-weight:900"><svg width="22" height="15" viewBox="0 0 22 15" aria-hidden="true">%s</svg>ブラジルを かったよ！</div>' % flag('br', 22, 15) +
                '<div style="font-size:11px;font-weight:800;color:%s">けいひんが 3こ ガチャに はいった</div></div>' % SUB +
                '<div style="display:flex;gap:2px">%s%s%s</div></div>' % (thumb(ball, 1.0, 40, 44, True), thumb(toucan, 1.0, 40, 44, True), thumb(coffee, 1.0, 40, 44, True)), 'border:2.5px solid #bfe6c8') + '</div>' +
            nav2('へや') + '</div>')
    logic = ('class Component extends DCLogic {\n  renderVals() {\n    const t = (this.state && this.state.t) || \'day\';\n    const set = (v) => () => this.setState({ t: v });\n'
             '    return { is_morning: t === \'morning\', is_day: t === \'day\', is_evening: t === \'evening\', is_night: t === \'night\',\n'
             '      not_morning: t !== \'morning\', not_day: t !== \'day\', not_evening: t !== \'evening\', not_night: t !== \'night\',\n'
             '      pick_morning: set(\'morning\'), pick_day: set(\'day\'), pick_evening: set(\'evening\'), pick_night: set(\'night\') };\n  }\n}')
    return page('ゆうの おへや', 390, 844, body, MAIN_ANIM_CSS, logic)

def build_times():
    cards = ''
    for t, (label, ic) in TIME_ICONS.items():
        r, base = room2('t' + t[0], w=292)
        lay = time_layers(r, 't' + t[0], t, W=292) if t != 'day' else ''
        cards += ('<div style="flex:0 0 292px;display:flex;flex-direction:column;gap:10px">'
                  '<div style="position:relative;width:292px;height:329px;border-radius:24px;overflow:hidden;background:%s">%s%s</div>' % ({'morning': '#fff1ec', 'day': '#fff7ec', 'evening': '#ffe6d2', 'night': '#2a2c55'}[t], base, lay) +
                  '<div style="display:flex;align-items:center;gap:8px;font-size:20px;font-weight:900"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">%s</svg>%s</div>' % (INK, ic, label) +
                  '<div style="font-size:13px;font-weight:700;color:%s;line-height:1.5">' % SUB + {
                      'morning': '6〜10じ。ピンクがかった やさしい ひかり。', 'day': '10〜16じ。まどから ひかりの すじが さしこむ。',
                      'evening': '16〜18じ。オレンジいろ。ひかりが ながく のびる。', 'night': '18じ〜。ランプや でんきの けいひんが ほんとうに ひかる。'}[t] + '</div></div>')
    body = ('<div style="width:1290px;height:520px;box-sizing:border-box;padding:28px 30px;background:%s;font-family:%s;color:%s;display:flex;flex-direction:column;gap:18px">' % (CREAM, FONT, INK) +
            '<div style="display:flex;align-items:baseline;gap:16px"><h1 style="margin:0;font-size:30px;font-weight:900">ほんものの じかんで ひかりが かわる</h1>'
            '<span style="font-size:15px;font-weight:800;color:%s">よるに あそぶと ひかる けいひんが ほしくなる</span></div>' % SUB +
            '<div style="display:flex;gap:20px">%s</div></div>' % cards)
    return page('じかんで かわる ひかり', 1290, 520, body, MAIN_ANIM_CSS)

if __name__ == '__main__':
    import sys
    want = sys.argv[1:]
    builders = {'Main': build_main, 'Times': build_times}
    for k, fn in builders.items():
        if want and k not in want:
            continue
        v = close_tags(fn()) if False else fn()
        open(os.path.join(OUT, k + '.dc.html'), 'w').write(v)
        print(k, len(v))
