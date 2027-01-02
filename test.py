"""A robot reader: goes through the whole journey like a visitor, plays every game, opens every locker-room door. Usage: python3 test.py"""
import pathlib
from playwright.sync_api import sync_playwright
S=pathlib.Path(__file__).parent/'docs';errs=[]
# plays whatever game is open until it closes, like an average beginner
BOT="""async cap=>{const T=performance.now(),el=i=>document.getElementById(i);let last='';while(el('play').open){if(performance.now()-T>cap)return 'TIMEOUT: '+el('say').innerText;const play=LF.play,onTap=LF.onTap;last=el('say').innerText.replace(/\\n+/g,' / ')||last;
 const b=[...document.querySelectorAll('#opts button')];if(b.length){(b.find(x=>/Done|Move on/.test(x.innerText))||b.find(x=>/Throw|Field goal|Hurry|Keep|Next/.test(x.innerText)&&Math.random()<.8)||b[Math.random()*b.length|0]).click()}
 else if(onTap){if(Math.random()<.2)onTap({x:0,y:0})}
 else if(play&&!play.quiet&&!play.bot&&!play.live&&!play.done)play.snap();
 else if(play&&play.live&&!play.bot){if(play.isRunning()){if(play.grip){if(Math.random()<.4)play.tap()}else{play.think();const c=play.car;if(play.pl.some(d=>d.s=='d'&&!(d.stun>play.t)&&dist(d,c)<2)&&Math.random()<.3)play.tap()}}else if(play.kind=='pass'&&!play.thrown&&play.t>1.2){const o=play.rec.map(r=>play.open(r)),m=Math.max(...o);if(m>2.2||play.t>2.5){const r=play.rec[o.indexOf(m)];play.throwAt(r.x+1,r.y)}}}
 await new Promise(r=>setTimeout(r,16))}return last}"""
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1200,'height':800});g.set_default_timeout(6000);g.on('pageerror',lambda e:errs.append(str(e)))
    g.add_init_script("{const s=setTimeout;let v=0;window.requestAnimationFrame=f=>s(()=>f(v+=33),4);window.setTimeout=(f,t)=>s(f,t/8)}") # 8x speed
    g.goto(f'file://{S}/index.html',wait_until='domcontentloaded')
    assert g.evaluate("document.documentElement.scrollHeight<=innerHeight"),'the cover must not scroll'
    g.click('#sug');print('name:',g.input_value('#nm'),'|',g.inner_text('#who'));g.fill('#nm','Hrishi');g.wait_for_timeout(400);g.click('#start')
    n=g.evaluate('SCREENS.length');seen=-1
    while True:
        g.wait_for_timeout(460);i=g.evaluate('LF.cur')
        if not g.evaluate("document.body.classList.contains('on')"):break
        if i==seen:raise SystemExit(f'stuck on screen {i}: '+g.inner_text('#view')[:200])
        assert i==seen+1 or seen<0,f'jumped from {seen} to {i}';seen=i;s=g.evaluate('i=>SCREENS[i]',i);t=s['t'];out=''
        assert g.evaluate("$('view').scrollHeight-innerHeight")<4,f'screen {i} scrolls';assert g.locator('#view section').count()==1
        last=lambda:g.locator('#view .tx .go').last
        if t in('play','clock'):last().click();out=g.evaluate(BOT,90000)
        elif t=='draft':
            for _ in range(4):g.click('.opts button >> nth=0');g.wait_for_timeout(120)
            g.wait_for_timeout(300);out=g.inner_text('.call h2');last().click()
        elif t=='tries':
            while g.inner_text('#tl').lower()!='first down!':g.locator('.triescr .go').click();g.wait_for_timeout(40)
            out=g.inner_text('#tt');g.wait_for_timeout(50);g.locator('.triescr .go').click()
        elif t=='run':
            x=g.locator('.hold').bounding_box();g.mouse.move(x['x']+20,x['y']+20);g.mouse.down();g.wait_for_selector('.oops');g.mouse.up();out=g.inner_text('.oops h2').replace('\n',' ');g.wait_for_timeout(950);last().click()
        elif t=='pick':
            for k in range(6):g.click(f'.men [data-i="{g.evaluate("k=>PICK[k][1]",k)}"]');out+=g.inner_text('.job')+', ';g.wait_for_timeout(540);last().click();g.wait_for_timeout(60)
        elif t=='real':
            for k in range(6):g.click('.two [data-v="1"]');g.wait_for_timeout(390);last().click();g.wait_for_timeout(60)
            out=g.inner_text('.bigno b');g.wait_for_timeout(400);last().click()
        elif t=='card' and s['get']=='peel':
            g.locator('#tools .go').click();out=g.inner_text('#view h2').replace('\n',' ')+' '+g.get_attribute('#rcard','class');g.wait_for_timeout(100);last().click()
        else:
            if t=='card' and s['get']=='num':g.click('[aria-label="Higher number"]')
            if t=='card' and s['get']=='pos':g.click('.faces button >> nth=2')
            out=g.inner_text('#cf').replace('\n',' ') if t=='card' else g.locator('#view h2').first.inner_text().replace('\n',' ');last().click()
        print(f'{i:2} {t:6}',out[:120])
    assert seen==n-1;print('locker room:',g.inner_text('#room h1'))
    for d in 'game stories nums mine ask train'.split():
        g.click(f'[data-door="{d}"]');g.wait_for_timeout(60);assert g.locator('.panel:visible').count()==1
        if d=='mine':g.click('#rcard');assert 'flip' in g.get_attribute('#rcard','class')
        if d!='train':g.click('#out')
    for k in g.evaluate('Object.keys(PLAY)'):g.click(f'[data-play="{k}"]');print('  game',k,'|',g.evaluate(BOT,90000)[:110])
    g.reload();g.wait_for_timeout(300);assert g.locator('.cover').count()==1;print('errors:',errs);b.close();assert not errs
