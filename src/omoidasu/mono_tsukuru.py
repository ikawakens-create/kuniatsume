# 国の もの（景品の 絵）を 1まいの 絵に まとめる: python3 src/omoidasu/mono_tsukuru.py（ImageMagick が いる）
# → hanashi/omoidasu/mono.webp と src/omoidasu/mono.json（国の 番号 → なんばんめ）。景品の 絵を 足したら もう一度 うごかす
import json, os, re, subprocess, tempfile
R = os.path.dirname(os.path.abspath(__file__)) + '/../../'
TSUKAWANAI = 'in_6 eg_3 ru_1 br_1 ir_2 sy_2 am_1 sl_1'.split()  # 国と むすびつきにくい もの・しんこうの もの（src/mondai.js と おなじ）
SAKI = {k.split('_')[0]: k for k in 'us_1 it_5 in_3 cn_2 mx_4 nl_4 ca_4 ch_4 np_1 de_3 jp_1 br_2 fr_1 eg_1 ke_1 au_2'.split()}  # 1つずつ えらんだ もの
C = {a: int(n) for n, a in re.findall(r"^\[(\d+),'(\w\w)'", open(R + 'src/countries.js').read(), re.M)}
M = {}
for p in json.load(open(R + 'src/gacha/prizes.json')):
    k = p[0][5:]
    if (p[4] != 'item' and p[0] != 'furn_ar_2') or not p[2] or len(p) < 6 or not p[5] or k in TSUKAWANAI or p[2] not in C: continue
    if p[2] not in M or SAKI.get(p[2]) == k or p[0] == 'furn_ar_2': M[p[2]] = p[0]
L = sorted(M.items())
with tempfile.TemporaryDirectory() as T:
    fs = []
    for a, i in L:
        fs.append(f'{T}/{i}.png')
        subprocess.run(['convert', R + f'items/{i}.webp', '-trim', '+repage', '-resize', '108x108', '-gravity', 'center', '-background', 'none', '-extent', '112x112', fs[-1]], check=True)
    subprocess.run(['montage', *fs, '-tile', '12x', '-geometry', '112x112+0+0', '-background', 'none', T + '/m.png'], check=True)
    subprocess.run(['convert', T + '/m.png', '-quality', '80', R + 'hanashi/omoidasu/mono.webp'], check=True)
json.dump({'n': len(L), 'k': {C[a]: j for j, (a, i) in enumerate(L)}}, open(R + 'src/omoidasu/mono.json', 'w'))
print(len(L), 'か国')
