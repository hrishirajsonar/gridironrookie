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
    seen=lambda:g.evaluate("[...document.querySelectorAll('section[data-ch]')].filter(e=>!e.hidden).map(e=>e.id).join(' ')")
    print('at first :',seen());g.click('#sug');print('name     :',g.input_value('#nm'),'|',g.inner_text('#who'));g.click('#suitgo')
    def prize(n):
        g.wait_for_selector('#prize[open]');print(f'{n:9}: {g.inner_text("#ph")} | card says: {g.inner_text("#cf")} {g.inner_text("#cs")}'.replace('\n',' '));assert '/10' not in g.inner_text('#prize')
    def keep():g.click('#keep');print('           now open:',seen())
    play=lambda i:print(f'  {i}:',g.evaluate(BOT,[i,45000]))
    play('bomb');prize('throw');keep()
    g.evaluate("()=>{for(let i=0;i<4;i++)document.querySelector('#tq .o button').click()}");g.click('#tc');prize('draft');keep()
    g.evaluate("()=>{const e=document.getElementById('wrong');scrollTo(0,e.offsetTop+e.offsetHeight-innerHeight)}");g.wait_for_timeout(400);g.evaluate("document.getElementById('claim').click()");prize('number');g.click('#nu');keep()
    play('heist');prize('sign');g.click('#sign');g.click('#sign');keep()
    play('who');prize('player');g.click('#rpos button:nth-child(3)');keep()
    for _ in range(9):
        play('ladder')
        if g.evaluate("document.getElementById('prize').open"):break
    prize('kick');keep()
    # the dance: start the music, tap a different move about once a beat, then collect after the replay starts
    g.evaluate("document.getElementById('dance').scrollIntoView()");g.wait_for_timeout(300);g.click('#dgo')
    g.evaluate("""async()=>{const b=document.querySelectorAll('#mv button'),t=document.getElementById('dgo');for(let i=0;t.textContent=='Stop'&&i<400;i++){b[i%12].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await new Promise(r=>setTimeout(r,400))}}""")
    print('  dance:',g.inner_text('#dv'));assert 'out of 10' in g.inner_text('#dv') or 'team' in g.inner_text('#dv')
    if g.inner_text('#dgo').lower()=='skip the replay':g.click('#dgo')
    g.click('#dgo');prize('dance');keep()
    play('clock');prize('last');g.click('#peel');print('peeled   :',g.inner_text('#ph'),g.get_attribute('#rcard','class'));keep()
    for i in 'sprint throws points coach villain ref big'.split():play(i)
    print('errors   :',errs);b.close()
