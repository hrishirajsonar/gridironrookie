"""Plays the course like a visitor and takes pictures. Usage: python3 test.py"""
import sys,pathlib
from playwright.sync_api import sync_playwright
S=pathlib.Path(__file__).parent/'site';O=pathlib.Path('/tmp/shots');O.mkdir(exist_ok=True);errs=[]
# Robot player: runs the page 'fast' and answers everything.
BOT="""async([lv,cap])=>{LF.go(lv);const T=performance.now();let shots=0;for(;;){const play=LF.play,onTap=LF.onTap;if(performance.now()-T>cap)return 'TIMEOUT at '+document.getElementById('say').innerText;
 if(!document.getElementById('card').hidden)return 'reached card: '+document.getElementById('say').innerText.replace(/\\n/g,' / ');
 const b=[...document.querySelectorAll('#opts button')];if(b.length){const t=b.find(x=>/Throw|Field goal|Hurry|Keep|Next|37|38|50/.test(x.innerText)&&Math.random()<.8)||b[Math.random()*b.length|0];t.click()}
 else if(onTap){const q=document.getElementById('say').innerText;if(lv==2){const ids=['QB','C','RB','WR1','LG','DL1','LB1','S1'],i=parseInt(q)-1;if(!isNaN(i))window._i=i;const p=play.g(ids[window._i]);onTap({x:p.x,y:p.y})}else onTap({x:0,y:0})}
 else if(play&&!play.quiet&&!play.bot&&!play.live&&!play.done)play.snap();
 else if(play&&play.live&&!play.bot){if(play.kind=='pass'&&!play.caught){if(!play.thrown&&play.t>1.3){const o=play.rec.map(r=>play.open(r)),m=Math.max(...o);if(m>2.4||play.t>2.8)play.throwTo(o.indexOf(m))}}else Play.prototype.think.call(play)}
 await new Promise(r=>setTimeout(r,16))}}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':900})
    g.on('pageerror',lambda e:errs.append(str(e)))
    # speed the clock up 8x so a full game takes seconds
    g.add_init_script("{const r=requestAnimationFrame,s=setTimeout,n0=performance.now();let v=0;window.requestAnimationFrame=f=>s(()=>f(v+=33),4);window.setTimeout=(f,t)=>s(f,t/8)}")
    g.goto(f'file://{S}/index.html',wait_until='domcontentloaded')
    for lv in range(10):
        for rep in range(2 if lv in(3,6,8,9) else 1):print(lv+1,g.evaluate(BOT,[lv,60000]))
        # answer the quiz: first a wrong answer, then right ones
        g.evaluate("async()=>{document.getElementById('nx').click();let first=1;while(document.querySelector('#card .opts [data-j]')){const L=LEVELS[LF.lv],h=document.querySelector('#card h3').innerText,q=L.q.find(q=>q[0]==h),j=first?(q[2]+1)%q[1].length:q[2];first=0;document.querySelector(`#card .opts [data-j='${j}']`).click();document.getElementById('nx').click()}}")
    print('done levels:',g.evaluate("LF.S.done.length"),'| errors:',errs)
    b.close()
