/* journey.js: shows script.js one full-screen moment at a time.
   go(i) is the heart of it: clear the screen, draw SCREENS[i] with the function named after its type, move the ball up the field.
   Every type in DRAW gets (screen, done): it draws itself into #view and calls done() when the reader may move on. */

/* ---------- what this reader has done, kept in this browser only ---------- */
let S={b:-1,max:-1,end:0,got:[],name:'',team:'',td:0,lad:0,num:7,sig:[],pos:'03-quarterback',snd:1,pg:0,pb:0,spy:[],sure:[]};try{S={...S,...JSON.parse(localStorage.gr3||'{}')};if(!S.name)S.name=JSON.parse(localStorage.gr2||'{}').name||''}catch{}
const save=()=>{try{localStorage.gr3=JSON.stringify(S)}catch{}},esc=t=>t.replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const V=$('view'),me=()=>S.name.trim()||'Rookie',fill=t=>esc(t).replace(/\{(\w+)\}/g,(_,k)=>({name:esc(me()),team:TEAMS[S.team]?.[0]||'team',kick:S.lad||22})[k]);
const lines=h=>h.map((l,i)=>`<span class="ln"><span style="--i:${i}">${fill(l)}</span></span>`).join('');
/* a photo, or its moving version when there is one */
const shot=(n,cls='',pos='',alt='')=>CLIPS.includes(n)&&!calm?`<video class="${cls}" style="object-position:${pos||'50% 50%'}" src="clip/${n}.mp4" poster="img/${n}.webp" autoplay muted loop playsinline aria-label="${alt}"></video>`:`<img class="${cls}" style="object-position:${pos||'50% 50%'}" src="img/${n}.webp" alt="${alt}">`;
const dress=()=>{const t=TEAMS[S.team],r=document.documentElement.style;r.setProperty('--t1',t?t[2]:'#d50a0a');r.setProperty('--t2',t?t[3]:'#fff');for(const f of fields){f.A=t?t[2]:'#d50a0a';f.B=t?t[4]:'#1b2f86';f.names=[me().toUpperCase(),'RHINOS']}};
const fields=[];F=new Field($('cv'));fields.push(F);

/* ---------- moving between screens ---------- */
let cur=0,alive=0,next=null,ready=0; // alive changes on every move, so timers of an old screen can tell they're out of date
const later=(f,ms)=>{const a=alive;setTimeout(()=>a==alive&&f(),ms)};
const show=i=>{alive++;next=null;ready=performance.now()+350;$('store').append($('cardbox'));V.innerHTML='';V.scrollTop=0;cur=i;const s=SCREENS[i];document.body.className='on '+(s?'s-'+s.t:'s-cover');
 if(!s){$('bar').hidden=true;cover();return}
 S.b=i;S.max=Math.max(S.max,i);save();$('bar').hidden=false;field(i);DRAW[s.t](s,()=>go(i+1));
 const n=SCREENS[i+1];if(n)for(const p of[n.img,...(n.shots||[])].filter(Boolean))new Image().src=`img/${p}.webp`; // fetch the next pictures early
 V.querySelector('h1,h2')?.focus({preventScroll:true})};
const go=i=>{if(i>=SCREENS.length){S.end=1;S.b=-1;save();return wipe(()=>room())}
 const a=SCREENS[cur],b=SCREENS[i];$('room').hidden=true;if(a&&b&&a.ch==b.ch&&document.body.classList.contains('on')&&b.t!='cut')return show(i);wipe(()=>show(i))};
/* the TV-style wipe: three slanted bars in your team's colours cross the screen; the new screen appears while they cover it */
let wiping=0;const wipe=f=>{if(calm){f();return}if(wiping)return;wiping=1;const w=$('wipe');w.className='';void w.offsetWidth;w.className='run';snd('whoosh');setTimeout(f,330);setTimeout(()=>{w.className='';wiping=0},760)};
/* the field along the top. The ball is you. */
const field=i=>{const y=Math.round(100*i/(SCREENS.length-1));$('ball').style.left=y+'%';$('gain').style.width=y+'%';$('drive').setAttribute('aria-valuenow',y)};
/* tapping anywhere moves on, unless the screen has something to do */
const tapOn=f=>next=f;const advance=()=>{if(next&&performance.now()>ready&&!wiping){const f=next;next=null;f()}};
V.addEventListener('click',e=>{if(e.target.closest('button,input,a,.rcard'))return;advance()});
addEventListener('keydown',e=>{if($('play').open||/INPUT|BUTTON|A/.test(document.activeElement.tagName))return;if([' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();advance()}if(e.key=='ArrowLeft')back()});
const back=()=>{if(!wiping)S.b>0?show(S.b-1):wipe(()=>{S.b=0;show(-1)})};$('back').onclick=back;
const btn=(t,f,cls='go')=>{const b=document.createElement('button');b.className=cls;b.textContent=t;b.onclick=()=>{if(performance.now()>ready&&!wiping)f()};return b};

/* ---------- the cover ---------- */
const cover=()=>{const r=S.b>0;V.innerHTML=`<section class="scr cover"><h1 tabindex="-1"><span>Gridiron</span><em>Rookie</em></h1><img class="hero" src="img/${S.got.includes('peel')?'02-hero-no-tape':'01-hero'}.webp" alt="A football player in a white helmet with ROOKIE written on black tape, stadium lights reflected in his dark visor">
<form id="suit"><label for="nm">What should the crowd shout?</label><div class="nr"><input type="text" id="nm" maxlength="14" placeholder="Your name" autocomplete="off" spellcheck="false"><button type="button" id="sug">Surprise me</button></div><p id="who" aria-live="polite"></p><button class="go" id="start">${r?'Carry on':'Take the field'}</button></form>
<p class="legal">Independent fan site, not the NFL’s. <button id="know" class="lk">${S.end?'Locker room':'I already watch football'}</button></p></section>`;
 const nm=$('nm');nm.value=S.name;nm.oninput=()=>{S.name=nm.value;$('who').textContent='';save();dress()};let k=Math.random()*LEGENDS.length|0;
 $('sug').onclick=()=>{k=(k+1)%LEGENDS.length;const[n,w]=LEGENDS[k];nm.value=S.name=n;$('who').textContent=w;$('sug').textContent='Another';save();dress()};
 $('suit').onsubmit=e=>{e.preventDefault();nm.blur();go(r?S.b:0)};$('know').onclick=()=>wipe(room)};

/* ---------- every type of screen ---------- */
const text=(s,b)=>`<div class="tx"><h2 tabindex="-1">${lines(s.h)}</h2><p class="deck rise">${fill(s.p)}</p></div>`;
const scene=(s,inner='',cls='')=>V.insertAdjacentHTML('beforeend',`<section class="scr ${cls}">${s.img?`<div class="bg">${shot(s.img,'cam',s.pos,s.alt||'')}</div>`:''}${s.note?`<small class="note">${s.note}</small>`:''}${s.cut?`<img class="fig" src="img/${s.cut}.webp" alt="">`:''}${text(s)}${inner}</section>`);
const cta=(t,f)=>{const b=btn(t,f);b.classList.add('rise','last');V.querySelector('.tx').append(b);return b};
const DRAW={
photo(s,done){scene(s,'','photo');cta(s.cta,done);tapOn(done)},
play(s,done){scene(s,'',s.img?'photo':'plain');const b=cta(s.cta,()=>openGame(s.game,done));if(s.game=='ladder'&&S.lad)b.insertAdjacentHTML('afterend',`<small class="best">Your best: ${S.lad} yards</small>`)},
ball(s,done){V.innerHTML=`<section class="scr ballbg${s.look?' look':''}"><img class="spin" src="img/16-ball.webp" alt="">${text(s)}</section>`;cta(s.cta,done);tapOn(done);if(s.look)$('drive').classList.add('hey'),later(()=>$('drive').classList.remove('hey'),4200)},
big(s,done){V.innerHTML=`<section class="scr bigno"><b aria-hidden="true">${s.big}</b>${text(s)}</section>`;cta(s.cta,done);tapOn(done)},
/* celebration: three hard cuts on the drum, then the word with the player in front of it, like a magazine cover */
cut(s,done){const w=fill(s.word),n=s.shots.length;V.innerHTML=`<section class="scr cut"><div class="bg"><img src="img/17-kick.webp" alt=""></div><div class="wd" aria-hidden="true" style="--n:${w.length}">${w}</div>${s.shots.map((x,i)=>`<img class="pose p${i}" src="img/${x}.webp" alt="">`).join('')}<div class="tx"><h2 class="sr" tabindex="-1">${w}</h2><p class="deck">${fill(s.p)}</p></div></section>`;
 const el=V.firstElementChild,ps=[...el.querySelectorAll('.pose')],step=calm?0:360;ps.forEach((p,i)=>later(()=>{ps.forEach((q,k)=>q.classList.toggle('on',k==i));if(i<n-1)snd('hit');else{el.classList.add('end');snd('hit');snd('cheer');rain(el)}},step*i+(calm?0:250)));
 later(()=>{const b=cta('Next',done);b.classList.remove('rise');tapOn(done)},step*n+900)},
card(s,done){const a=s.get;if(!S.got.includes(a))S.got.push(a);save();V.innerHTML=`<section class="scr cardscr"><div class="tx"><h2 tabindex="-1">${lines([s.h])}</h2><p class="deck rise">${fill(s.p)}</p><div id="tools" class="rise"></div></div></section>`;V.firstElementChild.prepend($('cardbox'));$('cardbox').className=calm?'':'land';Card.show(a);snd('cheer');const t=$('tools');
 if(a=='num'){t.innerHTML='<div class="row"><button aria-label="Lower number">−</button><b></b><button aria-label="Higher number">+</button></div>';const b=t.querySelector('b'),up=d=>{S.num=(S.num+d+100)%100;b.textContent=S.num;save();Card.draw();snd('tick')};b.textContent=S.num;const[x,y]=t.querySelectorAll('button');x.onclick=()=>up(-1);y.onclick=()=>up(1)}
 if(a=='pos'){t.innerHTML=`<div class="faces">${CAST.map(c=>`<button data-p="${c[5]}" aria-pressed="${S.pos==c[5]}" aria-label="${c[1]}"><img src="img/${c[5]}.webp" alt=""><span>${c[1]}</span></button>`).join('')}</div>`;t.onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;S.pos=b.dataset.p;save();t.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));Card.draw();snd('good')}}
 if(a=='sig'){const b=btn(S.sig.length?'Sign again':'Clear it',()=>{S.sig=[];save();Card.ink()},'');Card.sign(1);t.innerHTML='<p>Use your finger or mouse, right on the card.</p>';t.append(b)}
 if(a=='peel'&&!S.peel){const b=btn('Rip it off',()=>Card.peel());t.append(b);Card.onpeel=()=>{b.remove();V.querySelector('h2').textContent='You’re a starter';V.querySelector('.deck').textContent='Gold card. Welcome to football.';rain(V.firstElementChild);cta('Open the locker room',done)};return}
 cta(a=='peel'?'Open the locker room':'Keep it',()=>{Card.sign(0);done()})},
paper(s,done){V.innerHTML=`<section class="scr desk"><article class="paper"><div class="mh">The Morning Yard</div><h2 tabindex="-1">${esc(me())} is no ordinary rookie!</h2><div class="ppic"><img src="img/03-quarterback.webp" alt="The quarterback, arm cocked, about to throw"></div><p>Eyewitnesses describe “a throw from another planet”. Five giants were left lying in a heap. By midnight, every team in the league wanted a word.</p></article><div class="tx"><p class="deck rise">Your phone is ringing.</p></div></section>`;cta(s.cta,done);tapOn(done)},
/* four questions, then the phone call */
draft(s,done){let i=0,sc={};const ask=()=>{const[q,o]=TQ[i];V.innerHTML=`<section class="scr ask"><img class="fig" src="img/${['05-lineman','06-pass-rusher','04-receiver','14-dance-flex'][i]}.webp" alt=""><div class="tx"><h2 tabindex="-1">${lines([q])}</h2><div class="opts">${o.map((x,k)=>`<button data-k="${k}" class="rise" style="--d:${k}">${x[0]}</button>`).join('')}</div></div></section>`;
  V.querySelector('.opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;o[b.dataset.k][1].split(' ').forEach(t=>sc[t]=(sc[t]||0)+1);snd('hit');if(++i<TQ.length)return ask();const m=Math.max(...Object.values(sc)),w=Object.keys(sc).filter(k=>sc[k]==m);wipe(()=>call(w[Math.random()*w.length|0]))}};
 const call=id=>{S.team=id;save();dress();snd('cheer');const t=TEAMS[id];V.innerHTML=`<section class="scr call"><div class="wd" aria-hidden="true" style="--n:${t[0].length}">${t[0]}</div><img class="hero" src="img/01-hero.webp" alt=""><div class="tx"><p class="deck">${t[1]} wants you.</p><h2 class="sr" tabindex="-1">${t[1]} ${t[0]}</h2><p>${t[5]}</p><p>${t[6]}</p></div></section>`;const b=cta('Sign me up',done);b.classList.remove('rise');const o=btn('Other teams are calling',()=>{V.querySelector('.tx').innerHTML=`<p class="deck">Who do you pick up for?</p><div class="teams">${Object.keys(TEAMS).map(k=>`<button data-t="${k}" style="background:${TEAMS[k][2]};border-color:${TEAMS[k][3]}">${TEAMS[k][0]}</button>`).join('')}</div>`;V.querySelector('.teams').onclick=e=>{const b=e.target.closest('button');if(b)call(b.dataset.t)}},'lk');b.after(o)};
 S.team&&S.got.includes('team')?call(S.team):ask()},
/* ten blocks, four tries, no opponent: the whole rule in one minute */
tries(s,done){V.innerHTML=`<section class="scr triescr"><div class="tx"><h2 tabindex="-1" id="tl">1st & 10</h2><p class="deck" id="tt" aria-live="polite">First try. Ten yards to go.</p></div><div class="tries" id="tries" aria-hidden="true">${'<i></i>'.repeat(10)}<img src="img/16-ball.webp" alt=""></div><div class="tx"></div></section>`;let d=1,y=0;const T=$('tries'),paint=()=>{T.style.setProperty('--y',y);T.querySelectorAll('i').forEach((x,i)=>x.classList.toggle('on',i<y))},end=V.querySelector('.tx:last-child'),run=btn('Push',()=>{
  const g=Math.min(10-y,[0,1,2,3,3,4,5,6][Math.random()*8|0]);y+=g;paint();snd(g?'hit':'bad');const w=g?`${g} ${g==1?'yard':'yards'}.`:'Nothing. Stopped dead.';
  if(y>=10){$('tl').textContent='First down!';$('tt').textContent='Ten yards. Now you get four fresh tries, and the whole thing starts again.';snd('cheer');rain(V.firstElementChild);run.remove();end.append(btn('Got it',done));tapOn(done)}
  else if(d==4){$('tl').textContent='Their ball';$('tt').textContent=`${w} Four tries, and you’re ${10-y} short. They take it right there.`;run.textContent='Take it back';d=0;y=0}
  else{if(!d)paint();d++;$('tl').textContent=`${['1st','2nd','3rd','4th'][d-1]} & ${10-y}`;$('tt').textContent=d==1?'New chance. Ten yards to go.':`${w} ${10-y} to go${d==4?', and this is the last try.':'.'}`}});end.append(run)},
/* the wrong-way run. Nobody tells the reader it's the wrong way. */
run(s,done){V.innerHTML=`<section class="scr runscr"><canvas aria-hidden="true"></canvas><p class="cap" aria-live="polite"></p><b class="yd" aria-hidden="true">0</b><button class="go hold">Hold to run</button></section>`;const sec=V.firstElementChild,f=new Field(sec.querySelector('canvas')),cap=sec.querySelector('.cap'),yd=sec.querySelector('.yd'),hb=sec.querySelector('.hold');f.fill=1;f.A=getComputedStyle(document.documentElement).getPropertyValue('--t1');f.B='#8a93a6';f.names=['YOUR OWN END','THEIR END'];f.size();
 const P=(id,s,x,y)=>({id,s,x,y,vx:-5,vy:0,hy:y}),pl=[P('m','o',66,12),...[[72,3],[74,21],[78,5]].map((q,i)=>P('t'+i,'o',...q)),...[[75,10],[80,15],[84,8]].map((q,i)=>P('d'+i,'d',...q))],p={pl,live:true,t:0,bot:1,quiet:1,kind:'x',ball:{x:66,y:12,z:0},isRunning:()=>false};let m=0,hold=0,last=0,over=0,c=-1;const a=alive;
 const tick=n=>{if(a!=alive)return;const dt=Math.min(.05,(n-last)/1000||0);last=n;if(hold&&m<1)m=Math.min(1,m+dt/6.2);p.t=m*16;pl[0].x=66-m*70;pl[0].y=12+Math.sin(m*9)*2;pl.forEach((q,i)=>{q.vx=hold&&m<1?-5:0;q.wave=i>0&&i<4});pl.slice(1,4).forEach((t,i)=>{t.x=[72,74,78][i]-m*66;t.y=t.hy+Math.sin(n/90+i)*.35});pl.slice(4).forEach((t,i)=>t.x=[75,80,84][i]-m*48);p.ball={x:pl[0].x-.5,y:pl[0].y+.3,z:0};f.look(pl[0].x-(f.V<24?0:6),1);f.draw(p,{quiet:1,tags:m<1?[[pl[0],'You']]:[]});yd.textContent=Math.round(m*66);
  let k=0;RUN.forEach((r,i)=>{if(m>=r[0])k=i});if(k!=c){c=k;cap.textContent=RUN[k][1];cap.classList.remove('pop');void cap.offsetWidth;cap.classList.add('pop');if(k)snd(k==RUN.length-1?'cheer':'tick')}
  if(m==1&&!over){over=1;hb.hidden=true;later(()=>{snd('whistle');sec.insertAdjacentHTML('beforeend',`<div class="oops"><div class="tx"><h2 tabindex="-1">${lines(['Wrong.','End.','Zone.'])}</h2><p class="deck rise">You just ran 66 yards to your own end. That’s why they were screaming.</p></div></div>`);snd('bad');cta('Nobody would really do that',done);ready=performance.now()+900;tapOn(done)},1500)}requestAnimationFrame(tick)};requestAnimationFrame(tick);
 const on=e=>{if(!over){e.preventDefault();hold=1;hb.classList.add('dn')}},off=()=>{hold=0;hb.classList.remove('dn')};sec.onpointerdown=on;sec.onpointerup=sec.onpointercancel=sec.onpointerleave=off;hb.onkeydown=e=>{if(e.key==' '||e.key=='Enter')on(e)};hb.onkeyup=off;sec.oncontextmenu=e=>e.preventDefault()},
/* send the right man: learn six jobs by choosing who does them */
pick(s,done){let k=0;const ask=()=>{const[q,r,w]=PICK[k],o=[r,...w].sort(()=>Math.random()-.5);V.innerHTML=`<section class="scr pick"><div class="tx"><h2 tabindex="-1">${lines([q])}</h2></div><div class="men">${o.map(i=>`<button data-i="${i}" aria-label="Player ${CAST[i][4]}"><b aria-hidden="true">${CAST[i][4]}</b><img src="img/${CAST[i][5]}.webp" alt=""></button>`).join('')}</div><p class="deck" id="pm" aria-live="polite">Tap your man.</p></section>`;
  V.querySelector('.men').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const i=+b.dataset.i;if(i!=r){b.disabled=true;snd('bad');$('pm').textContent=`Not him. That’s a ${CAST[i][1].toLowerCase()}. ${CAST[i][2].split('.')[0]}.`;return}
   snd('hit');const c=CAST[r];V.innerHTML=`<section class="scr man"><b class="no" aria-hidden="true">${c[4]}</b><img class="fig" src="img/${c[5]}.webp" alt=""><div class="tx"><p class="job">${c[1]}</p><h2 tabindex="-1">${lines(c[0].split(' '))}</h2><p class="deck rise">${c[2]}</p><p class="rise">${c[3]}</p></div></section>`;ready=performance.now()+500;const n=()=>{if(++k<PICK.length)ask();else done()};cta(k<PICK.length-1?'Next problem':'That’s your team',n);tapOn(n)}};ask()},
/* real or made up */
real(s,done){let k=0,r=0;const ask=()=>{const[q,v,a,ph]=REAL[k];V.innerHTML=`<section class="scr real${ph?'':' solo'}">${ph?`<img class="fig" src="img/${ph}.webp" alt="">`:''}<div class="tx"><p class="job">Real or made up?</p><h2 tabindex="-1">${lines([q])}</h2><div class="two"><button class="go" data-v="1">Real</button><button class="go alt" data-v="0">Made up</button></div></div></section>`;
  V.querySelector('.two').onclick=e=>{const b=e.target.closest('button');if(!b)return;const ok=+b.dataset.v==v;if(ok)r++;snd(ok?'good':'bad');const t=V.querySelector('.tx');V.firstElementChild.classList.add(v?'yes':'no');t.innerHTML=`<p class="stamp" role="status">${v?'Real':'Made up'}</p><p class="deck">${ok?'':'Fooled you. '}${a}</p>`;ready=performance.now()+350;const n=()=>{if(++k<REAL.length)return ask();V.innerHTML=`<section class="scr bigno"><b aria-hidden="true">${r}/${REAL.length}</b>${text({h:[r>4?'Nobody fools you':r>2?'Good instincts':'They got you'],p:'Football is stranger than anything you could invent.'})}</section>`;cta('One last thing',done);tapOn(done)};cta('Next',n).classList.remove('rise');tapOn(n)}};ask()},
/* a clock that runs while you read */
clock(s,done){V.innerHTML=`<section class="scr clock"><img class="hero" src="img/01-hero.webp" alt=""><div class="ck" aria-hidden="true">1:10</div>${text({h:['Losing by 4'],p:'A secret about the clock: get tackled and it keeps running. Drop the ball or step off the field, and it stops. You need a touchdown.'})}</section>`;let t=70;const a=alive,c=V.querySelector('.ck');if(!calm){const i=setInterval(()=>{if(a!=alive)return clearInterval(i);if($('play').open)return;t=t>1?t-1:70;c.textContent=`${t/60|0}:${String(t%60).padStart(2,'0')}`;if(t<11)c.classList.toggle('hot')},1000)}cta(s.cta,()=>openGame(s.game,done))}};
/* confetti in your colours */
const rain=el=>{if(calm)return;el.insertAdjacentHTML('beforeend',`<div class="rain" aria-hidden="true">${Array.from({length:70},(_,i)=>`<i style="left:${Math.random()*100}%;background:${['var(--t1)','var(--t2)','#fff','#ffc62f'][i%4]};animation-delay:${(Math.random()*.9).toFixed(2)}s;animation-duration:${(1.8+Math.random()*1.6).toFixed(2)}s"></i>`).join('')}</div>`)};

/* ---------- the rookie card: only what you've won is on it ---------- */
const Card=(()=>{const rc=$('rcard'),sg=$('sig'),tp=$('ctape'),has=x=>S.got.includes(x);let signing=0,ln=null,dn=null,flipable=0;
 const ink=()=>{const r=sg.clientWidth*2,h=sg.clientHeight*2;if(!r)return;sg.width=r;sg.height=h;const x=sg.getContext('2d');x.strokeStyle='#fff';x.lineWidth=r*.011;x.lineCap=x.lineJoin='round';x.shadowColor='#0008';x.shadowBlur=6;for(const l of S.sig){x.beginPath();l.forEach(([a,b],i)=>i?x.lineTo(a*r,b*h):x.moveTo(a*r,b*h));x.stroke()}};
 const draw=()=>{const t=TEAMS[S.team];rc.className='rcard '+(S.peel?'f-g':has('team')?'f-t':'f-c')+(signing?' sg':'');
  $('cf').innerHTML=`<span class="rb">${S.peel?'Starter':'Rookie'}</span>${has('team')&&t?`<span class="tm">${t[1]} ${t[0]}</span>`:''}${has('num')?`<b class="no">${S.num}</b>`:''}<img class="who" src="img/${S.pos}.webp" alt=""><b class="nn">${esc(me())}</b>`;
  $('cs').innerHTML=[['Touchdowns',S.td],['Longest kick',S.lad]].filter(x=>x[1]).map(([a,b])=>`<div><dd>${b}</dd><dt>${a}</dt></div>`).join('');$('cb').innerHTML=KNOW.filter(k=>has(k[0])||k[0]=='kick'&&S.lad).map(k=>`<p><b>${k[1]}</b>${k[2]}</p>`).join('');tp.hidden=!has('peel')||!!S.peel};
 const pt=e=>{const b=sg.getBoundingClientRect();return[+((e.clientX-b.left)/b.width).toFixed(3),+((e.clientY-b.top)/b.height).toFixed(3)]};
 const tilt=(x,y)=>{rc.style.setProperty('--rx',`${(-y*16).toFixed(1)}deg`);rc.style.setProperty('--ry',`${(x*20).toFixed(1)}deg`);rc.style.setProperty('--gx',`${50+x*90}%`);rc.style.setProperty('--gy',`${50+y*70}%`)};
 $('cardbox').onpointermove=e=>{if(ln){ln.push(pt(e));return ink()}if(signing||calm)return;const b=$('cardbox').getBoundingClientRect();tilt((e.clientX-b.left)/b.width-.5,(e.clientY-b.top)/b.height-.5)};$('cardbox').onpointerleave=()=>{if(!ln)tilt(0,0)};
 sg.onpointerdown=e=>{if(!signing)return;e.preventDefault();sg.setPointerCapture(e.pointerId);ln=[pt(e)];if(S.sig.length>14)S.sig.shift();S.sig.push(ln)};sg.onpointerup=sg.onpointercancel=()=>{if(ln){ln=null;save()}};
 rc.onclick=()=>{if(flipable&&!signing)rc.classList.toggle('flip')};
 const api={draw,ink,onpeel:null,show(){flipable=0;signing=0;draw();requestAnimationFrame(ink)},sign(v){signing=v;tilt(0,0);draw()},free(){flipable=1;draw();requestAnimationFrame(ink)},peel(){S.peel=1;save();tp.style.transform='';draw();snd('whoosh');snd('cheer');api.onpeel?.()}};
 tp.onpointerdown=e=>{e.stopPropagation();dn=[e.clientX,e.clientY];tp.setPointerCapture(e.pointerId)};tp.onpointermove=e=>{if(!dn)return;const d=Math.hypot(e.clientX-dn[0],e.clientY-dn[1]);tp.style.transform=`translate(${(e.clientX-dn[0])*.8}px,${(e.clientY-dn[1])*.8}px) rotate(${-12+d*.12}deg)`;if(d>120){dn=null;api.peel()}};tp.onpointerup=()=>{dn=null;tp.style.transform=''};tp.onclick=e=>e.stopPropagation();
 new ResizeObserver(ink).observe(sg);return api})();

/* ---------- games. done = we're in the journey, so go straight on when it ends ---------- */
let gameDone=null,gid='';
const openGame=async(id,done=null)=>{gid=id;gameDone=done;const[t,m,b]=PLAY[id];if(!$('play').open)$('play').showModal();dress();gen++;const g=gen;cancelAnimationFrame(raf);onTap=null;F.off='k';F.bits=[];$('pt').textContent=t;$('btw').hidden=true;$('px').textContent=done?'Skip':'Close';$('play').scrollTop=0;pad=null;hud.v={};hud({});
 if(!done){still(id=='bomb'?80:id=='sprint'?60:40,null);say(m);await ok('Let’s go')}await GAMES[id]();if(g!=gen)return;
 if(id=='bomb')S.td++;if(id=='ladder')S.lad=Math.max(S.lad,ladderBest);save();
 if(done){if(id=='ladder'&&!ladderBest){if(await choose(['Try again','Move on'])==0)return openGame(id,done)}else await wait(1700);const f=gameDone;closeGame();return f()}
 $('btw').innerHTML=`<p>${b}</p>`;$('btw').hidden=false;const c=await choose(['Done','Play again']);c?openGame(id):closeGame()};
const closeGame=()=>{gen++;cancelAnimationFrame(raf);onTap=null;play=pad=null;gameDone=null;$('play').close()};
/* skipping a game also skips its celebration */
$('px').onclick=()=>{const d=gameDone;closeGame();if(d){const n=SCREENS[cur+1];go(cur+(n&&n.t=='cut'?2:1))}};$('play').addEventListener('cancel',e=>{e.preventDefault();closeGame()});
/* controls: finger, mouse or keyboard. One press starts the play; then hold to steer or aim, tap to sidestep or fight */
const cv=$('cv'),begin=()=>{if(play&&!play.live&&!play.done&&!play.bot&&!play.quiet){play.snap();snd('whistle');say(play.kind=='pass'?'Press where it should land':'Run!');return true}};
const tap=y=>{const r=play.tap(y),c=play.car;if(r=='cut')snd('whoosh'),F.pop(['Missed him!','Too quick!','See you!'][play.cuts]||'',c.x,c.y,'#fff');if(r=='fight')snd('tick');if(r=='free')F.pop('Broke free!',c.x,c.y),snd('good'),F.shake=.5};
const aiming=()=>play&&play.kind=='pass'&&!play.bot&&play.live&&!play.thrown&&!play.caught;
cv.onpointerdown=e=>{e.preventDefault();cv.focus({preventScroll:true});try{cv.setPointerCapture(e.pointerId)}catch{}const q=F.world(e);if(pad)return pad.down(q);if(onTap)return onTap(q);if(begin()||!play||play.bot)return;if(aiming())play.aim=q;else if(play.isRunning())tap(q.y)};
cv.onpointermove=e=>{const q=F.world(e);if(pad)return pad.move(q);if(!play||play.bot)return;if(aiming()){if(play.aim)play.aim=q}else if((e.buttons||e.pointerType=='mouse')&&play.isRunning())play.ty=q.y};
cv.onpointerup=e=>{if(pad)return pad.up();if(aiming()&&play.aim){const a=play.aim;if(play.t<.35)return play.aim=null;play.throwAt(a.x,a.y);play.aim=null;snd('whoosh')}};cv.onpointercancel=()=>{if(pad)pad.up();if(play)play.aim=null};
addEventListener('keydown',e=>{if(document.activeElement!=cv)return;const k=e.key;if(['ArrowUp','ArrowDown',' ','Enter'].includes(k))e.preventDefault();if(e.repeat)return;keys[k]=1;if(k==' '||k=='Enter'){if(onTap)return onTap({x:0,y:0});if(!begin()&&play&&!play.bot&&play.isRunning())tap()}if(aiming()&&'123'.includes(k)){const r=play.rec[k-1];if(r)play.throwAt(r.x,r.y)}});addEventListener('keyup',e=>keys[e.key]=0);
new ResizeObserver(()=>{if(play&&!play.live&&$('play').open)frame()}).observe(cv);
const sb=()=>{$('snd').textContent=S.snd?'Sound on':'Sound off';snd.on=S.snd};$('snd').onclick=()=>{S.snd=S.snd?0:1;save();sb()};
