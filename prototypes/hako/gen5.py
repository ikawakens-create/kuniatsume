from gen3 import *
import v2room
from v2room import set_shadow, time_layers, main_room2

def cat_back():
    return ('<ellipse cx="0" cy="0" rx="14" ry="4.5" fill="#2a1438" opacity="0.25" filter="url(#soft)"/>'
            '<path d="M-12 0q-3 -18 12 -20q15 2 12 20z" fill="#ffad5c"/><circle cx="0" cy="-26" r="10" fill="#ffad5c"/>'
            '<path d="M-9 -31l1 -9l7 6zM9 -31l-1 -9l-7 6z" fill="#ffad5c"/><path d="M-6 -14q6 -3 12 0M-7 -8q7 -3 14 0" stroke="#f08a3c" stroke-width="1.6" fill="none"/>'
            '<path d="M10 -2q14 2 10 -14" stroke="#ffad5c" stroke-width="4" fill="none" stroke-linecap="round" class="tailsw"/>')

def label(x, y, t, bg='#ffffff', fg='#3b2f4a'):
    w = 12 * len(t) + 14
    return '<g transform="translate(%s,%s)"><rect x="%s" y="-12" width="%d" height="22" rx="11" fill="%s"/><text x="0" y="4" text-anchor="middle" font-size="11.5" font-weight="900" fill="%s">%s</text></g>' % (F(x), F(y), F(-w / 2), w, bg, fg, t)

def room_t(p, t, W=390, events=True):
    set_shadow('night' if t.startswith('night') else t)
    r = Room(cx=195, top=222, n=6, tw=60, wallh=196)
    defs = defs_common(p) + pat_dots(p + 'w', '#ffdccb', '#fff6f0', '#ffc2a8') + pat_wood(p + 'f', '#f3c992', '#ecbd84', '#d9a26a')
    scene = main_room2(r, p)
    if not t.startswith('night'):
        scene = scene.replace('<circle cx="0" cy="-86" r="30" fill="#ffe9a8" opacity="0.35"/>', '')
    elif t == 'nightoff':
        scene = scene.replace('<circle cx="0" cy="-86" r="30" fill="#ffe9a8" opacity="0.35"/>', '').replace('fill="#ffd56b"/><path d="M-14 -84L14 -84L13 -88L-13 -88Z" fill="#f3b93f"', 'fill="#d9c7a0"/><path d="M-14 -84L14 -84L13 -88L-13 -88Z" fill="#c2ad80"')
    extra = ''
    if events and t == 'evening':
        extra += r.at(1.6, 0.75, 0, cat_back(), 1.05)
    svg = '<svg width="%d" height="%d" viewBox="0 0 390 440" role="img" aria-label="へや" style="display:block"><defs>%s</defs>%s%s</svg>' % (W, W * 440 // 390, defs, scene, extra)
    lay = time_layers(r, p, t, W=W, events=events)
    lab = ''
    if events:
        if t == 'morning': x, y = r.P(1.05, 0.12, 112); lab = label(x, y, 'ことりが きた')
        if t == 'evening': x, y = r.P(1.6, 0.75, 62); lab = label(x, y, 'ねこが そとを みてる')
        if t == 'night': x, y = r.P(1.45, 0.0, 178); lab = label(x, y, 'ながれぼし！タップで コイン', '#3b2f4a', '#ffe9a8')
        if t == 'night': x, y = r.P(0.55, 4.75, 140); lab += label(x + 40, y - 14, 'タップで つける・けす', '#ffffff', '#8a5a00')
        if t == 'nightoff': x, y = r.P(2.2, 1.6, 0); lab = label(x, y + 6, 'つきの ひかり', '#ffffff', '#3b3f80')
    lab = '<svg width="%d" height="%d" viewBox="0 0 390 440" aria-hidden="true" style="position:absolute;left:0;top:0;pointer-events:none">%s</svg>' % (W, W * 440 // 390, lab) if lab else ''
    set_shadow('day')
    return svg + lay + lab

TIMES = [('morning', 'あさ', '6〜10じ', 'ピンクがかった やさしい ひかり。ひかりの すじは ながく、かげも ながい。まどべに ことりが くる。'),
         ('day', 'ひる', '10〜16じ', 'いちばん あかるい。ひかりの すじは みじかく、かげも みじかい。'),
         ('evening', 'ゆうがた', '16〜18じ', 'きんいろ〜オレンジ。ひかりが へやの おくまで ながく のびる。ねこが まどの そとを みる。'),
         ('night', 'よる（あかり つき）', '18じ〜', 'まどの そとは よる。へやは でんきゅういろで あたたかい。ひかる けいひんは タップで つけたり けしたり。ときどき ながれぼし。'),
         ('nightoff', 'よる（あかり なし）', 'ねる まえ', 'でんきを けすと、まどから つきの ひかり。ひかる けいひんが あると ここで めだつ。')]
ICON5 = dict(TIME_ICONS)
ICON5['nightoff'] = ('でんき けす', '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/><path d="M4 4l16 16"/>')
ICON5['night'] = ('よる', TIME_ICONS['night'][1])

def build_times():
    cards = ''
    for t, name, hrs, desc in TIMES:
        bg = {'morning': '#fff1ec', 'day': '#fff7ec', 'evening': '#ffe9d6', 'night': '#2f2f5e', 'nightoff': '#23244a'}[t]
        cards += ('<div style="display:flex;flex-direction:column;gap:8px">'
                  '<div style="position:relative;width:398px;height:449px;border-radius:26px;overflow:hidden;background:%s">%s</div>' % (bg, room_t('t' + t[:2] + t[-2:], t, 398)) +
                  '<div style="display:flex;align-items:center;gap:8px"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">%s</svg>' % (INK, ICON5[t][1]) +
                  '<span style="font-size:20px;font-weight:900">%s</span><span style="font-size:13px;font-weight:900;color:%s">%s</span></div>' % (name, SUB, hrs) +
                  '<div style="font-size:13px;font-weight:700;line-height:1.6;color:%s">%s</div></div>' % (SUB, desc))
    strip = ('<div style="display:flex;flex-direction:column;gap:10px;padding:18px;border-radius:24px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8">'
             '<div style="font-size:20px;font-weight:900">1にちの ながれ（ほんものの とけいで すこしずつ かわる）</div>'
             '<div style="height:26px;border-radius:13px;background:linear-gradient(90deg,#33407f 0%,#33407f 22%,#ffd1d9 27%,#ffe9c9 36%,#bfe3ff 45%,#bfe3ff 64%,#ffd08a 70%,#ff9a5c 74%,#5b4a8f 79%,#33407f 84%,#33407f 100%)"></div>'
             + '<div style="display:flex;justify-content:space-between;font-size:12px;font-weight:900;color:%s"><span>0じ</span><span>6じ</span><span>12じ</span><span>18じ</span><span>24じ</span></div>' % SUB +
             '<div style="display:flex;flex-direction:column;gap:10px;margin-top:4px">' +
             ''.join('<div style="padding:10px 12px;border-radius:14px;background:#fff7ec;font-size:13px;font-weight:800;line-height:1.55"><b style="color:%s">%s</b><br>%s</div>' % (CORAL, a, b) for a, b in [
                 ('できごと', 'あさ ことり ／ ゆうがた ねこ ／ よる ながれぼし（タップで コイン）。じかんを かえて くる りゆうに なる'),
                 ('まどの そと', '12がつは ゆき。きせつで かわる。くにの セットが そろうと その くにの けしき'),
                 ('あそぶ じかんに あわせる', 'よるしか あそべない こも いるので、「いつも ひる」に できる せっていも つける')]) + '</div></div>')
    body = ('<div style="width:1290px;box-sizing:border-box;padding:28px 30px;background:%s;font-family:%s;color:%s;display:flex;flex-direction:column;gap:20px">' % (CREAM, FONT, INK) +
            '<div style="display:flex;align-items:baseline;gap:16px"><h1 style="margin:0;font-size:30px;font-weight:900">じかんで かわる ひかり（つくりなおし）</h1>'
            '<span style="font-size:15px;font-weight:800;color:%s">よるは くらく するのでは なく、あかりで あたたかく</span></div>' % SUB +
            '<div style="display:grid;grid-template-columns:repeat(3, 398px);gap:18px 18px">%s%s</div></div>' % (cards, strip))
    return page('じかんで かわる ひかり', 1290, 1210, body, MAIN_ANIM_CSS)

def build_main5():
    from gen2 import build_main as bm
    s = bm()
    # 部屋と時間の層を 5つの時間ぶん入れかえる
    i = s.index('<div style="position:absolute;left:0;top:100px;width:390px;height:440px">')
    j = s.index('<!--ROOMEND-->') if '<!--ROOMEND-->' in s else None
    return s

if __name__ == '__main__':
    v = build_times(); open(os.path.join(OUT, 'Times.dc.html'), 'w').write(v); print('Times', len(v))

def build_main_v3():
    import inspect, gen2
    src = inspect.getsource(gen2.build_main)
    src = src.replace("def build_main():", "def _bm():")
    src = src.replace("""    r, base = room2('m')
    layers = ''
    for t in ('morning', 'evening', 'night'):
        layers += '<sc-if value="{{is_%s}}" hint-placeholder-val="{{ false }}">%s</sc-if>' % (t, time_layers(r, 'm', t))""",
    """    base = ''
    layers = ''
    for t in ('morning', 'day', 'evening', 'night', 'nightoff'):
        layers += '<sc-if value="{{is_%s}}" hint-placeholder-val="{{ %s }}"><div style="position:absolute;inset:0">%s</div></sc-if>' % (t, 'true' if t == 'day' else 'false', room_t('m' + t[:2] + t[-2:], t, 390))""")
    src = src.replace("for t, (label, ic) in TIME_ICONS.items():", "for t, (label, ic) in ICON5.items():")
    src = src.replace("'<div role=\"group\" aria-label=\"じかん（ためしに かえられます）\" style=\"position:absolute;left:12px;top:148px;display:flex;gap:2px;padding:3px;", "'<div role=\"group\" aria-label=\"じかん（ためしに かえられます）\" style=\"position:absolute;left:12px;top:148px;display:flex;gap:0;padding:3px;")
    src = src.replace("is_night: t === \\'night\\',\\n'", "is_night: t === \\'night\\', is_nightoff: t === \\'nightoff\\', not_nightoff: t !== \\'nightoff\\', pick_nightoff: set(\\'nightoff\\'),\\n'")
    src = src.replace("width:38px;height:38px", "width:34px;height:34px")
    ns = dict(globals()); ns.update({k: getattr(gen2, k) for k in dir(gen2) if not k.startswith('__')}); ns['room_t'] = room_t; ns['ICON5'] = ICON5
    exec(src, ns)
    return ns['_bm']()

if __name__ == '__main__':
    v = build_main_v3(); open(os.path.join(OUT, 'Main.dc.html'), 'w').write(v); print('Main', len(v))
