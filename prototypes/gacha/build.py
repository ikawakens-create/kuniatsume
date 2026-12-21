# ガチャの試作をつくる：tpl.html に部品を差しこんで index.html にする
import os
D = os.path.dirname(os.path.abspath(__file__))
r = lambda f: open(os.path.join(D, f), encoding='utf-8').read()
cat = r('cat.js').replace("if (typeof module !== 'undefined') module.exports = { catSVG };", "")
out = (r('tpl.html').replace('/*CAT*/', cat).replace('/*ASSETS*/null', r('assets.json')).replace('/*ENGINE*/', r('engine.js'))
       .replace('/*QUIZ*/', r('quiz.js')).replace('/*QUIZ6*/null', r('quiz6.json')).replace('/*QMAP*/null', r('quizmapsB.json')))
open(os.path.join(D, 'index.html'), 'w', encoding='utf-8').write(out)
print('index.html', len(out) // 1024, 'KB')
