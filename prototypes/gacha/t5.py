import json,sys
from playwright.sync_api import sync_playwright
q6=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__),'quiz6.json')))
cases=[('c',cc,i) for cc,qs in q6['country'].items() for i in range(len(qs))]+[('i',k,i) for k,qs in q6['item'].items() for i in range(len(qs))]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for W,H in [(360,740),(412,915)]:
        pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('file://'+__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'index.html'))); bad=[]
        for kind,k,i in cases:
            for mode in ('wrong','right'):
                r=pg.evaluate("""async ([kind,k,i,mode])=>{
                  const item = kind=='c' ? ITEMS.find(x=>x[2]==k) || ['x','x',k,0] : (ITEMS.find(x=>x[0]==k)||[k,k,'jp',0]);
                  pickQuiz=()=>({key:'t',q: kind=='c'?QUIZ6.country[k][i]:QUIZ6.item[k][i], cc: kind=='c'?k:item[2], label:'', now:1});
                  const P = quiz(item,3); await new Promise(r=>setTimeout(r,30));
                  const q=document.querySelector('#quiz'); const btns=[...q.querySelectorAll('button')];
                  const Q = kind=='c'?QUIZ6.country[k][i]:QUIZ6.item[k][i];
                  const right = Q.t=='flag' ? CN[k] : Q.a;
                  const pickb = btns.find(x=> mode=='right' ? x.textContent==right : x.textContent!=right);
                  pickb.click(); await new Promise(r=>setTimeout(r,320));
                  const qr=q.getBoundingClientRect(); let worst=0;
                  for (const el of q.children){ if(getComputedStyle(el).display=='none')continue; const e=el.getBoundingClientRect(); worst=Math.max(worst, e.bottom-qr.bottom, qr.top-e.top, e.right-qr.right, qr.left-e.left);}
                  const pre=1; q.querySelector('button.next').click(); await P; return worst;}""",[kind,k,i,mode])
                if r>0: bad.append((k,i,mode,round(r)))
        print(W,'bad',len(bad),bad[:8],errs[:2])
    b.close()
