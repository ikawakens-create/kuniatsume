from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':400,'height':900})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:d.accept())
    pg.goto('file://'+__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'index.html')))
    def run(btn, plan10=None, plan=None):
        if plan10: pg.evaluate('p=>{window.__plan10=p}',plan10)
        if plan: pg.evaluate('p=>{window.__plan=p; window.__opt={forceRarity:p.rarity}}',plan)
        pg.click(btn); pg.wait_for_timeout(300)
        skipvis=pg.evaluate("getComputedStyle(document.querySelector('#skip')).display")
        quizzes=0; skipped=False; skipDuringQuiz=[]
        for k in range(300):
            pg.wait_for_timeout(120)
            if not pg.evaluate('busy'): break
            if not skipped and skipvis!='none' and k>3:
                pg.click('#skip'); skipped=True; continue
            if pg.evaluate("document.querySelector('#quiz').classList.contains('on') && !document.querySelector('#quiz button.next')"):
                skipDuringQuiz.append(pg.evaluate("getComputedStyle(document.querySelector('#skip')).display"))
                pg.click('#quiz button'); continue
            if pg.evaluate("!!document.querySelector('#quiz.on button.next')"):
                pg.click('#quiz button.next'); quizzes+=1; continue
            if pg.evaluate("getComputedStyle(document.querySelector('#tapme')).display!='none' || document.querySelector('#card').classList.contains('on') || !!document.querySelector('#ten .lab')"):
                pg.click('#stage',position={'x':30,'y':30})
        return skipvis, skipped, quizzes, set(skipDuringQuiz)
    P={"rarity":3,"showColor":1,"pre":"flicker","hibi":2,"cutin":"chance","cats":0,"kakutei":None,"reverse":None,"gase":False}
    print('1かいめ（スキップなし）:', run('#b1', plan=P))
    print('2かいめ 1かい スキップ:', run('#b1', plan=P))
    print('10れん スキップ:', run('#b10', plan10={"items":[0,1,4,0,3,2,0,1,0,5],"n3":3,"n4":2,"good":True,"pre":"wink","slowspin":True,"cutin":"dai","shake":[],"blackout":False,"morelight":0,"late":False,"twin":False,"hug":-1,"gase":False}))
    print(errs); b.close()
