from gen3 import *
import json
SIM = json.load(open('gacha/sim.json'))
SH = ['32324fb7463a6e68926f5564729c4aa4', 'c6ccb1cb9747ee556661ae6150ebfbfc', 'c26fe6e56b899e57b8a155cbdc47dec3', 'd2c37fee6d08b9e5487dbb5480b2c60f', 'd9ebde3896cb6e76c400258fa9242c87', '00ba6a66a9e3cd6ad09e575fb8c3bcb8']
PROTO = 'https://claude.ai/artifact/GEWSpB3oqQQMEkeYt6b897'
def h2(t, sub=''):
    return '<div style="display:flex;align-items:baseline;gap:12px"><h2 style="margin:0;font-size:22px;font-weight:900">%s</h2><span style="font-size:14px;font-weight:800;color:%s">%s</span></div>' % (t, SUB, sub)
def box(inner, extra=''):
    return '<div style="border-radius:20px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8;padding:16px;%s">%s</div>' % (extra, inner)
def build_flow():
    steps = [('まえぶれ', 'ときどき', '#7b3fd6'), ('まわす', 'または かくてい えんしゅつ', '#d4452a'), ('タップで ひび', 'いろが あがる', '#3b86e0'), ('カットイン・ねこ', 'つづくほど あつい', '#f0434f'),
             ('くにの クイズ', 'こっき・しゅと・まめちしき', '#14695a'), ('パカッ！', 'さいごに もう1だん', '#e9a400'), ('ぎゃくてん', 'しずかな かいだけ', '#3b2f4a')]
    fl = ''
    for k, (a, b, c) in enumerate(steps):
        fl += '<div style="flex:1;padding:12px 8px;border-radius:16px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8;text-align:center;border-top:6px solid %s"><div style="font-size:15px;font-weight:900">%s</div><div style="font-size:11.5px;font-weight:800;color:%s;margin-top:3px">%s</div></div>' % (c, a, SUB, b)
        if k < len(steps) - 1:
            fl += '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="3" stroke-linecap="round" aria-hidden="true" style="align-self:center;flex:0 0 18px"><path d="M9 5l7 7-7 7"/></svg>' % SUB
    S1 = ['e3435d9492542ddcb418b34981205e16', '5f116c0eac079c1abb63a8e9859a6de3', '75f68452a2a1eb50128f704d9615b167', '27c13cd1ec898d63c1f4dbe745fc26a6']
    S10 = ['b07f6c04c200453dbce4707cebeb129e', '522c9c1e6e496c0577bc3a54e13764a6', '713acb927c559462dd0a2b914843184a', '0b800c802a2913773d11695f84da3c66', '07b773c520379ed978920b4abc0b5100', 'f333f65b3bcba9184ca522af64fc75c1', 'd7addc998b782a0a9c8ae810e22d3437']
    fig = lambda h, c: '<figure style="margin:0;flex:1;display:flex;flex-direction:column;gap:6px"><img src="/_blob/%s" alt="%s" style="width:100%%;border-radius:14px;display:block"><figcaption style="font-size:12px;font-weight:900;text-align:center">%s</figcaption></figure>' % (h, c, c)
    shots = ''.join(fig(h, c) for h, c in zip(S1, ['カットインの れんぞく', 'ねこが きた', 'かくてい：サングラスねこ', 'ぎゃくてん！']))
    shots10 = ''.join(fig(h, c) for h, c in zip(S10, ['まわらない→ぐるぐる', '…1こ たりない？', 'ねこが だっこ（かくてい）', 'ていでん：ひかった かず', 'いっきに あける', '1つずつ みる', 'ふるえる カプセル']))
    sim10 = {}
    for line in open('gacha/sim10.txt'):
        p = line.split()
        if p[0] == 'good': sim10['good'] = p[1]; sim10['quiet'] = p[3]; sim10['gase'] = p[5]
        else: sim10[p[0]] = (p[1], p[2])
    n10 = [('まえぶれ', 'pre', 'きたいど'), ('まわらない→こうそく', 'slowspin', 'きたいど・はで'), ('ふるえる カプセル', 'shake', 'ふるえた カプセルが あたり こうほ'), ('おくれて くる1こ', 'late', 'さいごの 1こが あたり こうほ'),
           ('ていでん', 'blackout', 'うそなし：ひかった かず＝げきレア いじょうの かず'), ('もう1こ ひかった！', 'morelight', 'うそなし：かず＝にじいろ いじょうの かず'), ('ふたごマシン', 'twin', 'かくてい：げきレア いじょう 2こ いじょう'), ('ねこが だっこ', 'hug', 'かくてい：だっこした カプセルが にじいろ いじょう'),
           ('チャンス！', 'chance', ''), ('だいチャンス！', 'dai', 'はで'), ('げきアツ！！', 'geki', 'はで')]
    tb10 = '<table style="width:100%;border-collapse:collapse;font-size:14px;font-weight:800"><tr style="background:#f6ede3"><th style="padding:8px;text-align:left;font-size:12px">10れんの えんしゅつ</th><th style="padding:8px;text-align:right;font-size:12px">でる わりあい</th><th style="padding:8px;text-align:right;font-size:12px">あたり</th><th style="padding:8px;text-align:left;font-size:12px">しゅるい</th></tr>'
    for nm, k, note in n10:
        r_, a_ = sim10[k]
        tb10 += '<tr style="border-bottom:1px solid #f1e5d8"><td style="padding:8px">%s</td><td style="padding:8px;text-align:right">%s</td><td style="padding:8px;text-align:right;color:#14695a">%s</td><td style="padding:8px;font-size:12px;color:%s">%s</td></tr>' % (nm, r_, a_, SUB, note)
    tb10 += '</table><div style="margin-top:8px;font-size:12.5px;font-weight:800;color:%s;line-height:1.6">10れんの「あたり」＝ 10この なかに にじいろ いじょうが ある こと（ふだんでも %s）。しずかな 10れんは %s、ガセは %s（1にち 1かい まで）。</div>' % (SUB, sim10['good'], sim10['quiet'], sim10['gase'])
    steps10 = [('10れんを ひく', '', '#d4452a'), ('まとめて えんしゅつ', '10れん せんようも', '#7b3fd6'), ('カプセルが 10こ ならぶ', 'まだ いろは ひみつ', '#3b86e0'), ('いっきに あける', 'レアどだけ ぜんぶ わかる', '#e9a400'), ('1こずつ みる', 'いいものは 1かいびきと おなじ', '#f0434f'), ('さいごに いちらん', '', '#14695a')]
    fl10 = ''
    for k, (a, b, c) in enumerate(steps10):
        fl10 += '<div style="flex:1;padding:12px 8px;border-radius:16px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8;text-align:center;border-top:6px solid %s"><div style="font-size:15px;font-weight:900">%s</div><div style="font-size:11.5px;font-weight:800;color:%s;margin-top:3px">%s</div></div>' % (c, a, SUB, b)
        if k < len(steps10) - 1:
            fl10 += '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="3" stroke-linecap="round" aria-hidden="true" style="align-self:center;flex:0 0 18px"><path d="M9 5l7 7-7 7"/></svg>' % SUB
    rows = [('しずかな かい', '—', None, 'quiet', '—'), ('まえぶれ', 'スーパーレア↑', CFG_(0.12, 0.70), 'pre', 'でんき チカチカ など 6しゅ'), ('ひび 2つ', 'スーパーレア↑', CFG_(0.20, 0.60), 'hibi2', ''), ('ひび 3つ', 'げきレア↑', CFG_(0.06, 0.85), 'hibi3', 'はで'),
            ('チャンス！', 'スーパーレア↑', CFG_(0.10, 0.60), 'chance', ''), ('だいチャンス！', 'げきレア↑', CFG_(0.04, 0.85), 'dai', 'はで'), ('げきアツ！！', 'げきレア↑', CFG_(0.02, 0.97), 'geki', 'はで'),
            ('ねこ 2ひき', 'げきレア↑', CFG_(0.03, 0.85), 'cat2', 'はで'), ('かくてい えんしゅつ', 'かならず', CFG_(0.03, 1.0), 'kakutei', '9しゅ'), ('ぎゃくてん', 'げきレア↑', CFG_(0.02, 1.0), 'reverse', 'しずかな かいから')]
    tb = '<table style="width:100%;border-collapse:collapse;font-size:14px;font-weight:800"><tr style="background:#f6ede3">' + ''.join('<th style="padding:8px;text-align:%s;font-size:12px">%s</th>' % (al, t) for t, al in [('えんしゅつ', 'left'), ('あたりの きじゅん', 'left'), ('でる わりあい', 'right'), ('あたる わりあい', 'right'), ('', 'left')]) + '</tr>'
    for nm, th, tg, key, note in rows:
        if key == 'quiet':
            v = '%.0f%%' % (100 * SIM['quiet']); rel = '—'
        else:
            rate, relv = SIM[key]
            v = '%.1f%% <span style="color:%s;font-size:11px">（めやす %d%%）</span>' % (100 * rate, SUB, round(100 * tg[0]))
            rel = '<b style="color:%s">%.0f%%</b> <span style="color:%s;font-size:11px">（めやす %d%%）</span>' % ('#14695a' if relv >= 0.8 else INK, 100 * relv, SUB, round(100 * tg[1]))
        tb += '<tr style="border-bottom:1px solid #f1e5d8"><td style="padding:8px">%s</td><td style="padding:8px;color:%s">%s</td><td style="padding:8px;text-align:right">%s</td><td style="padding:8px;text-align:right">%s</td><td style="padding:8px;font-size:12px;color:%s">%s</td></tr>' % (nm, SUB, th, v, rel, SUB, note)
    tb += '</table>'
    rules = [('けっかが さき', 'あたりの かくりつは レアどの ひょうの まま。えんしゅつは あとから えらぶ'), ('はでな ほど しんじて いい', 'よく でる えんしゅつは ひかえめ。はでなのは でたら だいたい あたり'),
             ('ガセは ごくまれ', 'ぜんたいの %.1f%%。2かい つづけない・1にち 1かい まで・つぎの はでなのは かならず ほんもの' % (100 * SIM['gase'])), ('かさなるほど ほんもの', 'げきレア みまんは えんしゅつ 2つまで。3つ かさなったら ほぼ かくてい'),
             ('しずかな かいが はんぶん', 'えんしゅつ なしが %.0f%%。だから でた ときに ドキッと する' % (100 * SIM['quiet'])), ('すうじは 1つの ひょうに', 'あとから ひょうだけ なおせば かわる。ためしの「1000かい」で たしかめられる')]
    rl = ''.join('<div style="padding:12px;border-radius:16px;background:#ffffff;box-shadow:0 3px 0 #f0dcc8"><div style="font-size:15px;font-weight:900;color:%s">%s</div><div style="font-size:12.5px;font-weight:700;line-height:1.55;margin-top:4px">%s</div></div>' % (CORAL, a, b) for a, b in rules)
    link = '<a href="%s" style="display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 20px;border-radius:24px;background:%s;color:#ffffff;font-size:16px;font-weight:900;text-decoration:none;box-shadow:0 4px 0 #a8331c">ガチャの ためしを あける</a>' % (PROTO, CORAL)
    body = ('<div style="width:1290px;box-sizing:border-box;padding:28px 30px;background:%s;font-family:%s;color:%s;display:flex;flex-direction:column;gap:20px">' % (CREAM, FONT, INK) +
            '<div style="display:flex;align-items:center;justify-content:space-between"><div style="display:flex;align-items:baseline;gap:16px"><h1 style="margin:0;font-size:30px;font-weight:900">ガチャの えんしゅつ（つくりなおし）</h1><span style="font-size:15px;font-weight:800;color:%s">みた だけでは わからない。でも でたら しんじて いい</span></div>%s</div>' % (SUB, link) +
            h2('1かい ひく', 'ぜんぶ でるわけでは ない。でない かいの ほうが おおい') + '<div style="display:flex;gap:6px">%s</div>' % fl +
            '<div style="display:flex;gap:18px;align-items:flex-start"><div style="flex:1;display:flex;gap:10px">%s</div>' % shots +
            box(h2('きたいどの ひょう', '20まんかい ためした けっか') + '<div style="margin-top:10px">%s</div>' % tb, 'flex:1.25') + '</div>' +
            h2('10れん', 'えんしゅつは 1かいびきより おおめ。でも はでなのは しんじて いい') + '<div style="display:flex;gap:6px">%s</div>' % fl10 +
            '<div style="display:flex;gap:10px">%s</div>' % shots10 +
            box(h2('10れんの えんしゅつ', '10まんかい ためした けっか') + '<div style="margin-top:10px">%s</div>' % tb10) +
            h2('でかたの きまり') + '<div style="display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));gap:12px">%s</div>' % rl + '</div>')
    return page('ガチャの えんしゅつ', 1290, 2070, body)
def CFG_(a, b): return (a, b)
if __name__ == '__main__':
    v = build_flow(); open(os.path.join(OUT, 'Flow.dc.html'), 'w').write(v); print(len(v))
