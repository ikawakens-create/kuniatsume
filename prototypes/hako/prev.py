import re,sys,os
from playwright.sync_api import sync_playwright
D='/mnt/user-data/outputs/artifacts/814d7f3e-1169-494f-b801-37f9c84413d1/project'
os.makedirs('shots',exist_ok=True)
SIZES={'Themes':(1290,680),'Times':(1290,520),'Flow':(1290,760),'Rules':(1290,1500)}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for f in sys.argv[1:]:
        s=open(f'{D}/{f}.dc.html').read()
        css=re.search(r'<style>(.*?)</style>',s,re.S).group(1)
        body=re.search(r'</helmet>(.*)</x-dc>',s,re.S).group(1)
        body=re.sub(r'<sc-if value="\{\{(is_morning|is_evening|is_night|is_nightoff|not_day|hideX)\}\}"[^>]*>.*?</sc-if>','',body,flags=re.S)
        body=body.replace('{{','').replace('}}','')
        w,h=SIZES.get(f,(390,844))
        pg=b.new_page(viewport={'width':w,'height':h})
        pg.set_content('<html><head><style>'+css+'</style></head><body>'+body+'</body></html>')
        pg.wait_for_timeout(300)
        pg.screenshot(path=f'shots/{f}.png',full_page=True)
    b.close()
