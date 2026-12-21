from gen3 import *
G = {'S': '/_blob/566aaa1b5f70f483e2749bd21b342f62', 'M': '/_blob/ff1301ec27c7b4fa73be70880adcdd89', 'L': '/_blob/c467283a06e1cabd1827f8d72d23b6c1', 'W': '/_blob/2ff23fe12b19aae1368ff2b4508bda63'}
FIN = '/_blob/14713cb2b4af18073af32bf89c5ea28d'
def h2(t, sub=''):
    return '<div style="display:flex;align-items:baseline;gap:12px"><h2 style="margin:0;font-size:22px;font-weight:900">%s</h2><span style="font-size:14px;font-weight:800;color:%s">%s</span></div>' % (t, SUB, sub)
def box(inner, extra=''):
    return '<div style="border-radius:20px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8;padding:16px;%s">%s</div>' % (extra, inner)
def build_rules():
    steps = [('お手本シートを 1まい きめる', '6この けいひんを 1まいに。きにいるまで つくりなおす。これが ぜんぶの「ものさし」。'),
             ('2まいを いっしょに わたす', 'お手本シート ＋ 大きさの下絵（S・M・L・かべ）。ぶんしょうは prompts.md から コピー。'),
             ('1まいに 1こ', 'はいけいは しろ・いちまつ でも OK。かげと もじは なし。ファイル名は S_ M_ L_ W_ で はじめる。'),
             ('そのまま おくる', 'しあげスクリプトで はいけいけし・あしもと・大きさ・いろみ・ふちせん を ぜんぶ そろえる。')]
    st = ''.join(box('<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="width:30px;height:30px;border-radius:15px;background:%s;color:#ffffff;font-weight:900;display:flex;align-items:center;justify-content:center">%d</span><span style="font-size:16px;font-weight:900">%s</span></div><div style="font-size:13px;font-weight:700;line-height:1.6;color:%s">%s</div>' % (CORAL, k + 1, t, SUB, d), 'flex:1') for k, (t, d) in enumerate(steps))
    gl = [('S', 'こもの（てに のる）', 'まねきねこ・ボール・カップ'), ('M', '1マス', 'いす・うえきばち・もけい'), ('L', '2マス', 'ソファ・ベッド・ほんだな'), ('W', 'かべ', 'え・とけい・はた')]
    gi = ''.join(box('<img src="%s" alt="大きさの下絵 %s" style="width:100%%;aspect-ratio:1 / 1;border-radius:12px;display:block;border:1px solid #eee4d8">' % (G[k], n) +
                     '<div style="margin-top:8px;font-size:15px;font-weight:900">%s ・ %s</div><div style="font-size:12px;font-weight:700;color:%s">%s</div>' % (k, n, SUB, ex), 'flex:1;padding:12px') for k, n, ex in gl)
    rules = [('むき', 'ななめ上 30ど・しょうめんは ひだり てまえ'), ('ひかり', 'ひだり上から（下絵の たいよう）'), ('かげ', 'えに かかない。ゲームが やわらかい かげを つける'),
             ('あしもと', 'いちばん下の まんなか が ゆかに つく'), ('ふちせん', 'ほそい こげちゃ。しあげで そろえ直せる'), ('いろ', 'やさしいけど げんき。くすませない')]
    rl = ''.join('<div style="flex:1;padding:12px;border-radius:16px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8"><div style="font-size:15px;font-weight:900;color:%s">%s</div><div style="margin-top:4px;font-size:12.5px;font-weight:700;line-height:1.5">%s</div></div>' % (CORAL, a, b) for a, b in rules)
    rar = [('ふつうの そざい（き・つち・ぬの）', '' ), ('かざりが すこし ＋ さしいろ1つ', ''), ('つやつや ＋ こまかい もよう', ''), ('ピカピカ ＋ きんの ふち ＋ ちいさな キラキラ', ''),
           ('にじいろに ひかる まほう', ''), ('きんぴか ＋ ほうせき ＋ あたたかい ひかり', ''), ('すきとおった ダイヤの からだ ＋ みずいろの キラキラ', '')]
    rv = ''.join('<div style="flex:1;display:flex;flex-direction:column;gap:6px"><div style="padding:7px 4px;border-radius:12px;background:%s;color:%s;font-size:13px;font-weight:900;text-align:center">%s</div><div style="font-size:12px;font-weight:800;line-height:1.5;text-align:center">%s</div></div>' % (
        RAINBOW if RCOL[k] == 'rainbow' else RCOL[k], '#ffffff' if k not in (4, 5, 6) else '#3b2f4a', RNAME[k], d) for k, (d, _) in enumerate(rar))
    trial = [('エッフェルとう', 'にじいろ', 'M'), ('まねきねこ', 'ダイヤモンド', 'S'), ('サッカーボール（ブラジル）', 'ノーマル', 'S'), ('ピラミッド', 'げきレア', 'M'), ('かべがみ「パリの ストライプ」', 'もよう', 'T')]
    tl = ''.join('<div style="display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:14px;background:#fff7ec"><span style="width:26px;height:26px;border-radius:13px;background:%s;color:#ffffff;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center">%d</span><span style="flex:1;font-size:15px;font-weight:900">%s</span><span style="font-size:12px;font-weight:900;color:%s">%s ・ 下絵 %s</span></div>' % (INK, k + 1, n, SUB, r, g) for k, (n, r, g) in enumerate(trial))
    body = ('<div style="width:1290px;box-sizing:border-box;padding:30px;background:%s;font-family:%s;color:%s;display:flex;flex-direction:column;gap:22px">' % (CREAM, FONT, INK) +
            '<h1 style="margin:0;font-size:32px;font-weight:900">Nano Banana で つくる ときの きまり</h1>' +
            h2('すすめかた', '絵柄を 400まい そろえる ための 4つの ステップ') + '<div style="display:flex;gap:14px">%s</div>' % st +
            h2('大きさの下絵', 'この画像を そのまま 2まいめに つける（文字は わざと 入れていない）') + '<div style="display:flex;gap:14px">%s</div>' % gi +
            h2('絵の きまり') + '<div style="display:flex;gap:12px">%s</div>' % rl +
            h2('レアどで ごうかさを かえる', 'みただけで「すごいのが でた！」と わかるように') + '<div style="display:flex;gap:10px">%s</div>' % rv +
            '<div style="display:flex;gap:16px;align-items:stretch">' +
            box(h2('しあげスクリプトの ためし', 'しろ・いちまつ・うすい影つきの画像を いれた けっか') + '<img src="%s" alt="しあげた けっかの ならび" style="width:100%%;margin-top:10px;border-radius:12px;display:block">' % FIN, 'flex:1.35') +
            box(h2('ためしに つくる 5まい') + '<div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">%s</div>' % tl +
                '<div style="margin-top:12px;font-size:13px;font-weight:800;line-height:1.6;color:%s">できたら そのまま おくってね。しあげて 第2版の へやに いれて みせます。</div>' % SUB, 'flex:1') +
            '</div></div>')
    return page('Nano Banana の きまり', 1290, 1460, body)
if __name__ == '__main__':
    v = build_rules(); open(os.path.join(OUT, 'Rules.dc.html'), 'w').write(v); print(len(v))
