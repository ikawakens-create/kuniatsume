# ページで つかう 字だけの フォントを つくる: python3 src/omoidasu/ji.py M_PLUS_Rounded_1c_ExtraBold.ttf（fonttools と brotli が いる）。文を 足したら もう一度
import glob, os, re, sys
from fontTools import subset
R = os.path.dirname(os.path.abspath(__file__)) + '/'
t = ''.join(open(f).read() for f in [R + 'page.js', R + 'omoidasu.html', R + 'hinto.txt', R + '../omoidasu.js'])
ch = ''.join(sorted(set(re.sub(r'[\x00-\x1f]', '', t)))) + ''.join(map(chr, range(0x3041, 0x30ff)))
o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']
f = subset.load_font(sys.argv[1], o); z = subset.Subsetter(o); z.populate(text=ch); z.subset(f)
subset.save_font(f, R + '../../hanashi/omoidasu/maru.woff2', o)
