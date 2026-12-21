# クイズの あと、カードが ちゃんと でるか（つぎへ を おした あと 1かいも タップしない）
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':400,'height':900})
    pg.on('dialog',lambda d:d.accept()); pg.goto('file://'+__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'index.html')))
    # 10れん
    pg.evaluate('p=>{window.__plan10=p}',{"items":[0,1,4,0,3,2,0,1,0,5],"n3":3,"n4":2,"good":True,"pre":None,"slowspin":False,"cutin":None,"shake":[],"blackout":False,"morelight":0,"late":False,"twin":False,"hug":-1,"gase":False})
    pg.click('#b10'); res=[]
    for k in range(400):
        pg.wait_for_timeout(100)
        if not pg.evaluate('busy'): break
        if pg.evaluate("document.querySelector('#quiz').classList.contains('on') && !document.querySelector('#quiz button.next')"):
            pg.click('#quiz button')
        elif pg.evaluate("!!document.querySelector('#quiz.on button.next')"):
            pg.click('#quiz button.next'); pg.wait_for_timeout(400)
            res.append(pg.evaluate("document.querySelector('#card').classList.contains('on') ? document.querySelector('#card .nm').textContent + ' ' + document.querySelector('#card .note').textContent : 'カードなし'"))
            pg.click('#stage',position={'x':30,'y':30})
        elif pg.evaluate("getComputedStyle(document.querySelector('#tapme')).display!='none' || document.querySelector('#card').classList.contains('on') || !!document.querySelector('#ten .lab') || document.querySelector('#big').textContent.includes('はいってる')"):
            if k%8==0: pg.click('#stage',position={'x':30,'y':30})
    print('10れん クイズの あと:',res)
    # 1かい
    pg.evaluate('p=>{window.__plan=p; window.__opt={forceRarity:3}}',{"rarity":3,"showColor":3,"pre":None,"hibi":1,"cutin":None,"cats":0,"kakutei":None,"reverse":None,"gase":False})
    pg.click('#b1'); out='?'
    for k in range(200):
        pg.wait_for_timeout(100)
        if not pg.evaluate('busy'): break
        if pg.evaluate("document.querySelector('#quiz').classList.contains('on') && !document.querySelector('#quiz button.next')"): pg.click('#quiz button')
        elif pg.evaluate("!!document.querySelector('#quiz.on button.next')"):
            pg.click('#quiz button.next'); pg.wait_for_timeout(400)
            out=pg.evaluate("document.querySelector('#tapme').textContent + ' / ' + getComputedStyle(document.querySelector('#tapme')).display"); break
        elif pg.evaluate("getComputedStyle(document.querySelector('#tapme')).display!='none'"): pg.click('#stage',position={'x':30,'y':30}); pg.wait_for_timeout(300)
    print('1かい クイズの あと:',out)
    b.close()
