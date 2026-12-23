"""A robot reader: plays all twelve games, takes the team quiz, dances, scrolls. Usage: python3 test.py"""
import pathlib
from playwright.sync_api import sync_playwright
S=pathlib.Path(__file__).parent/'docs';errs=[]
BOT="""async([id,cap])=>{void LF.open(id);const T=performance.now();for(;;){const play=LF.play,onTap=LF.onTap,el=i=>document.getElementById(i);if(performance.now()-T>cap)return 'TIMEOUT: '+el('say').innerText;
 if(!el('btw').hidden){const r=el('say').innerText.replace(/\\n+/g,' / ');document.querySelector('#opts button').click();return r}
 const b=[...document.querySelectorAll('#opts button')];if(b.length){(b.find(x=>/Throw|Field goal|Hurry|Keep|Next/.test(x.innerText)&&Math.random()<.8)||b[Math.random()*b.length|0]).click()}
 else if(onTap){if(id=='who'){const i=parseInt(el('say').innerText)-1;if(!isNaN(i))window._i=i;const p=play.g(['QB','C','RB','WR1','LG','DL1','LB1','S1'][window._i]);onTap({x:p.x,y:p.y})}else if(Math.random()<.05)onTap({x:0,y:0})}
 else if(play&&!play.quiet&&!play.bot&&!play.live&&!play.done)play.snap();
 else if(play&&play.live&&!play.bot){if(play.kind=='pass'&&!play.caught){if(!play.thrown&&play.t>1.3){const o=play.rec.map(r=>play.open(r)),m=Math.max(...o);if(m>2.4||play.t>2.8)play.throwTo(o.indexOf(m))}}else Play.prototype.think.call(play)}
 await new Promise(r=>setTimeout(r,16))}}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900});g.set_default_timeout(8000)
    g.on('pageerror',lambda e:errs.append(str(e)))
    g.add_init_script("{const s=setTimeout;let v=0;window.requestAnimationFrame=f=>s(()=>f(v+=33),4);window.setTimeout=(f,t)=>s(f,t/8)}") # 8x speed
    g.goto(f'file://{S}/index.html',wait_until='domcontentloaded')
    g.fill('#nm','Hrishi')
    for i in 'bomb heist who ladder clock sprint throws points coach villain ref big'.split():print(f'{i:8}',g.evaluate(BOT,[i,45000]))
    g.evaluate("()=>{for(let i=0;i<4;i++)document.querySelector('#tq .o button').click()}");print('team    ',g.inner_text('#tq .t'))
    g.evaluate("()=>{document.getElementById('dcl').click();document.querySelectorAll('#mv button').forEach((b,i)=>i<4&&b.click())}");g.wait_for_timeout(2500);print('dance   ',g.inner_text('#dv'))
    g.evaluate("()=>{const e=document.getElementById('wrong');scrollTo(0,e.offsetTop+e.offsetHeight-innerHeight)}");g.wait_for_timeout(500)
    print('card    ',g.inner_text('#sd')+' | '+g.inner_text('#cb').replace('\n',' / '));print('front   ',g.inner_text('#hl'),'|',g.inner_text('#sd'));g.click('#peel');g.click('[data-f="3"]');g.click('#nu');print('peeled  ',g.inner_text('#sh'),'|',g.get_attribute('#rcard','class'));print('stickers',g.evaluate('LF.S.st.join(" ")'));print('errors  ',errs);b.close()
