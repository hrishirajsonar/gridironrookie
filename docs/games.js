/* games.js: every playable moment. Each entry in GAMES is one game; journey.js opens them in the full-screen player. */
const $=i=>document.getElementById(i),R=(a,f)=>a.map(f).join('');
/* ---------- sound: tiny generated noises, no files ---------- */
let ac;const snd=(k)=>{if(!snd.on)return;try{ac=ac||new AudioContext;const t=ac.currentTime,g=ac.createGain();g.connect(ac.destination);
  if(k=='whoosh'){const b=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.createBufferSource(),f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(3200,t+.28);n.buffer=b;n.connect(f);f.connect(g);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.16,t+.2);g.gain.linearRampToValueAtTime(.001,t+.45);n.start();return}
  if(k=='cheer'){const b=ac.createBuffer(1,ac.sampleRate*1.3,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.createBufferSource(),f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=900;n.buffer=b;n.connect(f);f.connect(g);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.28,t+.2);g.gain.linearRampToValueAtTime(.001,t+1.3);n.start();return}
  const o=ac.createOscillator();o.connect(g);const n={whistle:[2300,.28,'sine'],good:[660,.16,'triangle'],bad:[190,.22,'triangle'],kick:[120,.12,'square'],hit:[85,.34,'triangle'],tick:[1500,.03,'sine']}[k];o.type=n[2];o.frequency.setValueAtTime(n[0],t);if(k=='good')o.frequency.setValueAtTime(990,t+.08);if(k=='whistle')for(let i=0;i<8;i++)o.frequency.setValueAtTime(i%2?2300:2450,t+i*.035);g.gain.setValueAtTime(k=='hit'?.4:.09,t);g.gain.exponentialRampToValueAtTime(.001,t+n[1]);o.start();o.stop(t+n[1])}catch{}};
/* ---------- the stage ---------- */
let gen=0,F,play,raf=0,slow=1,view={},keys={};
const wait=ms=>{const g=gen;return new Promise(r=>setTimeout(()=>g==gen&&r(),ms))};
const say=(h,p='')=>{$('say').innerHTML=`<b>${h}</b>${p?`<span>${p}</span>`:''}`};
const hud=o=>{Object.assign(hud.v,o);const v=hud.v;$('hud').innerHTML=(v.score?`<i style="background:var(--t1)">YOU ${v.score[0]}</i><i style="background:#1b2f86">RHI ${v.score[1]}</i>`:'')+(v.q?`<i>${v.q}</i>`:'')+(v.clock!=null?`<i>${Math.floor(Math.max(0,v.clock)/60)}:${String(Math.floor(Math.max(0,v.clock)%60)).padStart(2,'0')}</i>`:'')+(v.down?`<i class="d">${v.down}</i>`:'')+(v.x?`<i>${v.x}</i>`:'');$('hud').hidden=!$('hud').innerHTML};hud.v={};
/* ---------- the button bar. Whatever you can do right now is a big button here, and nothing else is ----------
   b = {id, t: label, s: small line under it, key: keyboard hint, c: css class, ic: 'up' | 'down', press, release} */
const ICON={up:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 22 16H2Z"/></svg>',down:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 2 8H22Z"/></svg>'};
let bar=[],barKey='';const setBar=(k,list)=>{if(k==barKey)return;barKey=k;bar=list;$('opts').className='n'+Math.min(4,list.length);$('opts').innerHTML=R(list,(b,i)=>`<button data-i="${i}" id="b-${b.id??i}" class="${b.c||''}">${b.ic?ICON[b.ic]:''}<span>${b.t}${b.s?`<small>${b.s}</small>`:''}</span>${b.key?`<kbd>${b.key}</kbd>`:''}</button>`)};
$('opts').onpointerdown=e=>{const x=e.target.closest('button'),b=x&&bar[x.dataset.i];if(!b||b.pick)return;e.preventDefault();x.classList.add('dn');try{x.setPointerCapture(e.pointerId)}catch{}b.press?.()};
for(const n of['pointerup','pointercancel'])$('opts').addEventListener(n,e=>{const x=e.target.closest('button'),b=x&&bar[x.dataset.i];if(x)x.classList.remove('dn');b?.release?.()});
$('opts').onclick=e=>{const x=e.target.closest('button'),b=x&&bar[x.dataset.i];if(!b)return;if(b.pick)b.pick();else if(!e.detail){b.press?.();b.release?.()}}; // e.detail is 0 when the keyboard pressed it
let ticket=0;const choose=opts=>{const g=gen;return new Promise(r=>setBar('c'+ ++ticket,opts.map((o,i)=>({t:typeof o=='string'?o:o[0],s:typeof o=='string'?'':o[2]||'',c:o[3]||'',pick(){if(g!=gen)return;setBar('',[]);r(i)}}))))};
const ok=(t='Continue')=>choose([t]);
const frame=()=>F.draw(play,view);
const still=(los,first,o={})=>{play=new Play({kind:'run',los,...o});play.quiet=1;view={los,first,quiet:1};F.look(los,1);frame()};
/* ---------- lessons: the first time something matters, the game stops and shows you. Each is shown once per visitor ---------- */
const learn={has:k=>(S.tut||[]).includes(k),done(k){if(!this.has(k)){S.tut=[...(S.tut||[]),k];save()}}};
/* run one play on the canvas; resolves with {type,x,t} */
const run=(o,v={})=>{const g=gen;cancelAnimationFrame(raf);play=new Play(o);const p=play;view={los:o.kind=='open'?null:o.los,first:o.first,...v};F.look(o.los,1);F.pops=[];slow=o.slow||1;setBar('',[]);let stop=null; // stop = the lesson on screen
  const pulse=id=>document.querySelectorAll('#opts button').forEach(b=>b.classList.toggle('hint',b.id=='b-'+id)),
  go=()=>{if(p.live||p.done)return;p.snap();snd('whistle');if(o.kind!='pass')say('Run!','Everyone in '+(F.off=='k'?'the other colour':'your colour')+' wants to stop you.');else say('Wait for green','Green number: he’s free. Throw it to him.')},
  toss=n=>{if(p.thrown||!p.live||p.t<.5)return;p.throwTo(n);snd('whoosh');if(stop)learn.done('throw');stop=null;view.point=null;say('Ball in the air','')},
  press=d=>{const r=p.press(d),c=p.car;if(stop&&r){learn.done(stop);stop=null;view.point=null;say(p.grip?'Keep tapping!':'Nice. Keep running!','')}if(r=='cut')snd('whoosh');if(r=='fight')snd('tick');if(r=='free'){F.pop('Broke free!',c.x,c.y);snd('good');F.shake=.5;say('You broke free!','')}};
  if(!o.bot){p.steer=0;run.go=go;run.toss=toss;run.press=press;say(o.kind=='pass'?'Ready to throw':'Ready to run',o.kind=='pass'?'Press Hike. Your three catchers will run.':'Press Hike, then dodge up and down.')}else setTimeout(()=>{if(g==gen){p.snap();snd('whistle')}},900);
  const buttons=()=>{if(o.bot||p.done)return setBar('',[]);
    if(!p.live)return setBar('hike',[{id:'hike',t:'Hike!',s:'Start the play',key:'Space',c:'gold',press:go}]);
    if(p.kind=='pass'&&!p.caught){if(p.thrown)return setBar('air',[]);setBar('pass',p.rec.map((r,i)=>({id:'t'+i,t:`<em>${r.n}</em>Throw`,s:' ',key:r.n,press:()=>toss(i)})));p.rec.forEach((r,i)=>{const b=$('b-t'+i),free=p.open(r)>2;if(!b)return;b.className=(free?'free':'cov')+(stop=='throw'&&view.point==r?' hint':'');b.querySelector('small').textContent=free?'He’s free!':'Covered'});return}
    if(!p.isRunning())return setBar('hand',[]);
    if(p.grip){setBar('grip',[{id:'grip',t:'Tap! Tap! Tap!',s:'Break free',key:'Space',c:'fight',press:()=>press(0)}]);const b=$('b-grip');if(b)b.style.setProperty('--f',p.grip.n/p.grip.need*100+'%');return}
    setBar('run',[{id:'up',t:'Up',ic:'up',key:'↑',press:()=>press(-1),release:()=>p.release()},{id:'down',t:'Down',ic:'down',key:'↓',press:()=>press(1),release:()=>p.release()}])};
  const teach=()=>{if(o.bot||stop||!p.live||p.done)return;
    if(p.kind=='pass'&&!p.thrown&&!p.caught&&!learn.has('throw')&&p.t>1.1){const r=p.rec.find(r=>p.open(r)>2.3);if(r){stop='throw';view.point=r;say(`Number ${r.n} is free!`,`Press the green ${r.n} button to throw.`)}}
    else if(p.grip&&!learn.has('grip')){stop='grip';say('He’s got you!','Tap the button as fast as you can.')}
    else if(p.isRunning()&&!p.grip&&!learn.has('dodge')){const c=p.car,d=p.pl.find(d=>d.s=='d'&&!(d.stun>p.t)&&d.x>c.x&&d.x-c.x<3.4&&Math.abs(d.y-c.y)<2&&p.t>=(p.free[d.id]??0));if(d){const up=d.y>c.y&&c.y>4||c.y>H-4;stop='dodge';view.point=d;say('Here he comes!',`Press ${up?'Up':'Down'} to slip past him.`);buttons();pulse(up?'up':'down')}}};
  return new Promise(r=>{let last=0,hold=0,was=null;const tick=n=>{if(g!=gen)return;const dt=stop?0:Math.min(.034,(n-last)/1000||0)*slow;last=n;
    for(let i=0;i<2&&dt;i++)p.step(dt/2);if(dt)v.tick?.(p,dt);F.look(p.ball.x);teach();
    if(p.grip&&!was){snd('hit');F.shake=.7;if(!stop)say('He’s got you!','Tap to break free.')}was=p.grip;if(p.caught&&!p.told){p.told=1;snd('good');if(!p.done)F.pop('Caught!',p.car.x,p.car.y),say('Caught! Now run!','Dodge up and down.')}
    buttons();frame();
    if(p.done&&!hold){hold=1;const t=p.done.type;snd(t=='td'?'cheer':t=='tackle'||t=='sack'?'hit':'whistle');if(['tackle','sack'].includes(t))F.shake=1;if(t=='td'&&F.off=='k')F.party()}
    if(p.done&&(hold+=1)>(p.done.type=='td'?70:44))return r(p.done);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)})};
const yds=(d,los)=>Math.round(d.x-los);
/* the kick: a marker swings left and right. Press Kick while it's in the green. Further away, the green shrinks and the marker speeds up */
const kickIt=(yd,name)=>{const g=gen;cancelAnimationFrame(raf);play=null;const k={yd,ax:0,z:3},far=clamp((yd-22)/46,0,1);k.A=3/(.6-.34*far);const sp=1.7+1.1*far;let t=-1.5,stop=0;
  say(`${name}: ${yd} yards`,'Press Kick when the marker is in the green.');
  return new Promise(r=>{let last=0,end=0;const shoot=()=>{if(k.u!=null)return;if(stop){learn.done('kick');stop=0}k.u=0;k.hit=Math.abs(k.ax)<k.z;setBar('air',[]);snd('hit')};run.kick=shoot;setBar('kick',[{id:'kick',t:'Kick!',key:'Space',c:'gold',press:shoot}]);
    const tick=n=>{if(g!=gen)return;const dt=Math.min(.034,(n-last)/1000||0);last=n;
    if(k.u==null){if(!stop)t+=dt*sp;k.ax=Math.sin(t)*k.A;if(!stop&&!learn.has('kick')&&t>-.06&&t<.4){stop=1;say('Now!','It’s in the green. Press Kick.')}$('b-kick')?.classList.toggle('hint',Math.abs(k.ax)<k.z)}
    else if(k.u<1){k.u=Math.min(1,k.u+dt*.85);if(k.u==1){snd(k.hit?'cheer':'bad');if(k.hit)F.party();say(k.hit?'It’s good!':k.ax>0?'Wide right':'Wide left',k.hit?'':'Wait until the marker is in the green.')}}else end+=dt;
    F.kick(k);if(end>(k.hit?1.1:1.2)){run.kick=null;return r(k.hit)}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)})};
/* ---------- describing what happened, in plain words ---------- */
const tell=(d,los,who='You')=>{const y=yds(d,los),n=Math.abs(y),Y=n==1?'yard':'yards';return{td:['Touchdown!','Six points.'],tackle:[y>0?`Gain of ${y} ${n==1?'yard':'yards'}`:y<0?`Loss of ${n} ${Y}`:'No gain','Tackled in bounds.'],oob:[`Out of bounds after ${y} ${Y}`,'The play stops there.'],inc:['Incomplete','Nobody caught it. Back to the same spot, one try used.'],int:['Intercepted!',who=='You'?'A defender caught your pass. Their ball now.':'Your defender caught it. Your ball!'],sack:[`Sacked! Loss of ${n}`,'The quarterback was tackled behind the line.']}[d.type]};
const cpuCall=d=>{const r=Math.random(),long=d.togo>7&&d.down>1;return r<.4?null:long?(r<.8?'pass':'blitz'):r<.6?'run':r<.8?'pass':'blitz'};
/* ---------- a drive with you on offense ---------- */
async function attack(los,o={}){
  const d=new Drive(los);let clock=o.clock,tos=o.tos??0;
  const next=(t,ms=1500)=>o.auto?wait(ms):ok(t);
  const H1=()=>hud({down:o.noDowns?null:d.label,clock,x:o.tos!=null?`Timeouts ${tos}`:null});
  for(;;){H1();still(d.los,d.first);
    let act=0;const list=[];if(o.run!==false)list.push(['Run','run','Safe and short']);if(o.pass)list.push(['Throw','pass','Risky and long']);
    if(d.down==4&&o.fourth){const fg=117-d.los;if(fg<=58)list.push([`Kick`,'fg',`${fg} yards, worth 3`]);if(d.los<62)list.push(['Punt','punt','Give the ball away, far off'])}
    if(list.length>1){say(`${d.label} on ${d.los<50?'your':'the'} ${spot(d.los).replace('own ','')}`,o.hint?.(d,clock)||'What’s the plan?');act=await choose(list)}
    const a=list[act][1];
    if(a=='punt'){await kickAway(d.los);return{end:'punt',los:d.los}}
    if(a=='fg'){const g=await kickIt(117-d.los,'Field goal');return{end:g?'fg':'miss',los:d.los,clock}}
    const p=await run({kind:a,los:d.los,first:d.first,k:o.k||.92,slow:a=='pass'?(o.slowPass||.85):1,call:o.call===undefined?cpuCall(d):o.call},{routes:a=='pass'});
    const from=d.los;if(clock!=null)clock-=p.t+1;const[h,x]=tell(p,from);
    if(p.type=='int'){say(h,x);o.on?.('int');await next();return{end:'int',los:p.x,clock}}
    const res=d.gain(p.type=='inc'?from:p.x);if(p.type=='inc')d.los=from;
    o.on?.(p.type,play);H1();
    if(res=='td'){say(h,x);await wait(300);return{end:'td',clock}}
    if(res=='safety'){say('Safety','You were tackled in your own end zone. Two points to the Rhinos.');await ok();return{end:'safety'}}
    if(res=='downs'){say(h,o.noDowns?'':'That was the fourth try, and you’re short. The Rhinos get the ball right here.');if(!o.noDowns){await next();return{end:'downs',los:d.los,clock}}}
    const first=res=='first'&&!o.noDowns;if(first)snd('good');
    if(clock!=null&&clock<=0){say('Time’s up','The clock hit zero.');await ok();return{end:'time'}}
    if(o.stop?.())return{end:'goal'};
    if(clock!=null&&o.auto&&['tackle','sack'].includes(p.type)){clock-=8;H1();say(h+(first?'. First down!':''),'You were tackled on the field, so <b>the clock keeps running</b>. Hurry!');still(d.los,d.first);if(clock<=0){hud({clock:0});say('Time’s up','The clock ran out.');await next();return{end:'time'}}await wait(1300);continue}
    if(clock!=null&&['tackle','sack'].includes(p.type)){
      say(h+(first?'. First down!':''),'You were tackled in bounds, so <b>the clock is still running</b>. Quick!');still(d.los,d.first);
      const c=[['Hurry to the line (about 13 seconds)','h']];if(tos)c.push([`Use a timeout (${tos} left)`,'t']);if(d.down<4)c.push(['Spike the ball (6 seconds, costs a try)','s']);
      const v=c[await choose(c)][1];if(v=='h')clock-=13;if(v=='t')tos--;if(v=='s'){clock-=6;d.down++}
      if(clock<=0){hud({clock:0});say('Time’s up','The clock ran out while you were lining up.');await ok();return{end:'time'}}
      continue}
    say(h+(first?'. First down!':''),first?'Four fresh tries.':clock!=null?'<b>The clock has stopped.</b>':x);if(first)F.pop('First down!',p.x,8);still(d.los,d.first);await next(first?'Keep going':'Next play',first?1700:1300)}
}
async function kickAway(los){const land=Math.min(98,los+rnd(38,48));say('Punt!','The ball sails far away.');snd('kick');play=new Play({kind:'run',los});const g=gen;let t=0,last=0;cancelAnimationFrame(raf);view={quiet:1};
  await new Promise(r=>{const f=n=>{if(g!=gen)return;t+=Math.min(.034,(n-last)/1000||0);last=n;const u=Math.min(1,t/1.8);play.ball={x:los-8+(land-los+8)*u,y:12,z:16*u*(1-u)};F.look(play.ball.x);frame();u<1?raf=requestAnimationFrame(f):r()};raf=requestAnimationFrame(f)});return land}
/* ---------- a drive with you on defense ---------- */
async function defend(los,o={}){
  F.off='r';const d=new Drive(los),back=r=>{F.off='k';return r};
  for(;;){hud({down:d.label});
    if(d.down==4){const fg=117-d.los;if(fg<=52&&!o.noFg){const g=Math.random()<1.12-fg*.0085;say(g?'The Rhinos kick a field goal. Good.':'Their field goal misses!',`From ${fg} yards.`);snd(g?'bad':'cheer');await ok();return back({end:g?'fg':'miss',los:d.los})}
      if(d.togo>1||d.los<50){still(d.los,d.first);say('You stopped them!','It’s 4th down, so they punt the ball away to you.');snd('cheer');F.party();await ok();const l=await kickAway(d.los);return back({end:'punt',los:Math.min(80,l)})}}
    const pRun=d.down==1?.52:d.togo<=2?.8:d.togo<=6?.45:.12,kind=Math.random()<pRun?'run':'pass';
    still(d.los,d.first,{disguise:kind=='pass'});
    say(`They have ${d.label}`,kind=='run'||Math.random()<.25?'The runner is lined up close behind the quarterback.':'Their catchers are spread out wide.');
    const call=['run','pass','blitz'][await choose([['Stop the run',0,'Good if he’s close'],['Guard the pass',0,'Good if they need many yards'],['Blitz',0,'All in on the thrower']])],from=d.los;
    const p=await run({kind,los:d.los,first:d.first,call,bot:true,k:o.k||1.04});
    const right=call==kind||call=='blitz'&&p.type=='sack';let[h,x]=tell(p,from,'They');
    const why=right?`You guessed ${kind}. Great read.`:call=='blitz'?`It was a ${kind}. The blitz didn’t get there.`:`It was a ${kind}, and you were set up for a ${call}.`;
    if(p.type=='int'){say(h,x);snd('cheer');F.party();await ok();return back({end:'int',los:p.x})}
    const res=d.gain(p.type=='inc'?from:p.x);if(p.type=='inc')d.los=from;hud({down:d.label});
    if(res=='td'){say('Rhinos touchdown',why);snd('bad');await ok();return back({end:'td'})}
    if(res=='safety'){say('Safety!','You tackled them in their own end zone. Two points for you.');snd('cheer');await ok();return back({end:'safety'})}
    if(res=='downs'){say('Stopped on 4th down!','Your ball.');snd('cheer');F.party();await ok();return back({end:'downs',los:d.los})}
    say(h+(res=='first'?'. First down for them':''),why);await ok('Next play')}
}
/* ---------- the games ---------- */
const GAMES={
/* take the kick all the way. Each touchdown adds a tackler; three tackles and it's over */
sprint:async()=>{hud.v={};let n=0,lives=3;while(lives){hud({x:`Touchdowns ${n}`,q:`Lives ${lives}`});const sp=Array.from({length:4+n},(_,i)=>[24+i*(62/(4+n))+rnd(-3,3),rnd(3,21)]),p=await run({kind:'open',los:12,k:Math.min(1.12,.86+n*.035),spots:sp});if(p.type=='td'){n++;say('All the way!','One more tackler next time.')}else{lives--;say(p.type=='oob'?'You stepped out':'Got you',lives?'Same again.':'');}await wait(700)}
  const old=S.ret||0;S.ret=Math.max(old,n);say(n>old?`New best: ${n}`:`${n} ${n==1?'touchdown':'touchdowns'}`,n>old?'Somebody call the newspapers.':`Your best is ${S.ret}.`)},
heist:async()=>{hud.v={};let firsts=0,k=.92;for(;;){const r=await attack(25,{k,call:null,pass:false,auto:1,stop:()=>firsts>=2,on:(t,p)=>{if(p&&p.done.x>=p.first)firsts++}});
    if(r.end=='goal'||r.end=='td')return say('You got away with it!','You kept the ball by moving it 10 yards at a time. That’s how teams march down the field.');k-=.07;say('Their ball','It happens to the best teams. Hint: dodge at the last moment, when he’s right in front of you.');await ok('Take the ball back')}},
coach:async()=>{const Q=[[30,8,[7,7],'2nd','Early on, tied game',{p:'Safe and sensible. The Rhinos now start far away.',f:0,g:'If you miss, the Rhinos are already close enough to score. Most coaches punt here.'},'p'],[78,6,[14,16],'4th','Ten seconds left, you’re down by 2',{f:'39 yards for the win. Exactly the moment kickers live for.',g:'Even if you make it, the time’s gone. Three points wins this.',p:'You’d be giving the ball away while losing. The game would end.'},'f'],[58,1,[10,10],'3rd','Just one yard needed, tied game',{g:'One yard is very gettable, and a punt from here gains little.',p:'Not wrong, just timid. More and more coaches go for this.',f:'That’s 59 yards. Possible, but a miss gives them great position.'},'g'],[72,12,[17,23],'4th','Twenty seconds left, you’re down by 6',{g:'It’s hard, but it’s the only way. Three points still loses.',f:'Good kick, and you still lose by 3. You needed a touchdown.',p:'That would end your chances.'},'g']];
  let r=0;hud.v={};for(const[los,to,sc,q,sit,why,best]of Q){hud({score:sc,q,down:`4th & ${to}`});still(los,los+to);say(sit,`${los<50?'You’re on your own '+los:'You’re on the Rhinos’ '+(100-los)}. ${to} ${to==1?'yard':'yards'} to go.`);const fg=117-los,o=[['Punt','p'],...(why.f?[[`Field goal (${fg} yards)`,'f']]:[]),['Go for it','g']],a=o[await choose(o)][1],g=a==best;if(g)r++;snd(g?'good':'bad');say(g?'Most coaches agree.':'Most coaches wouldn’t.',why[a]);await ok()}
  say(`You agreed with most coaches ${r} out of 4 times`,'Real coaches get these wrong too, and lose their jobs over it.')},
villain:async()=>{hud.v={};let n=0;for(;;){const r=await defend(35,{k:1.02+n*.05,noFg:true});if(r.end!='td')return say('You got the ball back!','You read the situation and guessed what was coming. That’s defense.');n++;say('They scored','Use the clue: how many yards do they need?');await ok('Try again')}},
/* what is he saying? Three answers, one picture. Five rounds in the journey, all of them in the locker room */
ref:async()=>{hud.v={};hud({});let r=0;const Q=[...SIGNALS].sort(()=>Math.random()-.5).slice(0,gameDone?5:8);$('pic').hidden=false;for(let i=0;i<Q.length;i++){const[f,n,w]=Q[i],o=[n,...SIGNALS.map(x=>x[1]).filter(x=>x!=n).sort(()=>Math.random()-.5).slice(0,2)].sort(()=>Math.random()-.5);$('pic').className='';$('picimg').src=`img/ref-${f}.webp`;$('picimg').alt='A referee making a signal with his arms';hud({x:`${i+1} of ${Q.length}`,q:`Right ${r}`});say('What’s he telling you?','');const a=await choose(o),ok1=o[a]==n;if(ok1)r++;snd(ok1?'good':'bad');$('pic').className=ok1?'right':'wrong';hud({q:`Right ${r}`});say(ok1?`Yes: ${n}`:`No, that’s ${n.toLowerCase()}`,w);await ok('Next')}
  $('picimg').src='img/ref-touchdown.webp';$('pic').className='';say(`${r} out of ${Q.length}`,r>=Q.length-1?'You could watch with the sound off.':'You’ll see the touchdown one most. Everybody loves that one.')},
clock:async()=>{for(let n=0;;n++){hud.v={score:[20,24],q:'4th'};const r=await attack(52,{pass:true,run:false,auto:1,clock:70+n*15,tos:null,k:.9-n*.06,call:null,slowPass:.9});if(r.end=='td'){hud({score:[26,24]});return say('Touchdown! You win 26–24!','Seventy seconds, one touchdown. That’s how reputations start.')}say('So close',n?'You’ll get a bit more time on this one.':'Hint: after a catch, run off the top or bottom of the field and the clock stops.');await ok('One more try')}},
big:()=>bigGame(),
/* one throw at a time, straight at the end zone */
bomb:async()=>{hud.v={};hud({});for(let n=0;;n++){const p=await run({kind:'pass',los:78,k:Math.max(.56,.72-n*.05),slow:.9,call:n>1?'run':null},{routes:true});
  if(p.type=='td')return say('TOUCHDOWN!',n?`It took ${n+1} throws. The scoreboard doesn’t care.`:'First throw. Six points.');
  const[h]=tell(p,78);say(h,{inc:'So close. Only throw to a green number.',int:'The other team caught it! A grey number means he’s covered.',sack:'You held it too long and got flattened. Four seconds, remember?'}[p.type]||'Caught, but tackled short. Dodge up or down after the catch.');await wait(1500)}},
/* keep moving back. Three misses and you're done */
ladder:async()=>{hud.v={};let best=0,miss=0;const Y=[22,30,38,45,52,58,63,68];for(let i=0;i<Y.length&&miss<3;){const y=Y[i];hud({x:best?`Best ${best}`:'Start close',q:`Misses left ${3-miss}`});if(await kickIt(y,y==68?'For the record':'Kick')){best=y;i++}else miss++;await wait(150)}ladderBest=Math.max(ladderBest,best);
  say(best==68?'68 yards!':best?`${best} yards!`:'Shanked it!',best==68?'You just matched the longest kick in NFL history. Put it on your fridge.':best>57?'That would win real games on real TV.':best>44?'A pro would be happy with that.':best?'A solid start. The posts look tiny from back there, don’t they?':'It happens to millionaires too.')}};
let ladderBest=0;
async function bigGame(){
  const sc=[0,0];hud.v={score:sc};const N=['1st','2nd','3rd','4th'];let los=30;
  const after=async()=>{say('Touchdown! What next?','Kick for 1 point, or run one more play from the 2 for 2 points?');hud({down:null});if(await choose([['Kick',0,'Worth 1'],['One more play',0,'Worth 2']])==0){if(await kickIt(33,'Extra point'))sc[0]++}else{still(98,100);say('Get into the end zone','Two points if you make it.');const c=['Run','Throw'],a=await choose(c),p=await run({kind:a?'pass':'run',los:98,first:100,k:.92,slow:a?.85:1,call:cpuCall({togo:2,down:1})},{routes:a});if(p.type=='td'){sc[0]+=2;say('Two points!')}else say('Stopped','No extra points this time.');await ok()}hud({score:sc})};
  for(let q=0;q<4;q++){const mine=q==0||q==3;hud({score:sc,q:N[q],down:null});still(mine?los:100-los,null);
    say([`Coin toss: you win it and take the ball`,'2nd quarter: Rhinos’ ball','3rd quarter: Rhinos’ ball again','4th quarter: last chance'][q],['One drive per quarter in this short version.','Time to defend.','You had it first at the start, so they get it first after halftime.',`It’s ${sc[0]}–${sc[1]}. ${sc[0]>sc[1]?'You’re ahead. Finish it.':sc[0]==sc[1]?'All level. Any score wins.':sc[1]-sc[0]<=3?'A field goal ties or wins it.':sc[1]-sc[0]<=8?'You need a touchdown.':'It’s a long way back, but score anyway.'}`][q]);await ok(q==3?'Let’s go':'Ready');
    if(mine){const r=await attack(q?Math.max(25,los):30,{pass:true,fourth:true,hint:d=>d.down==4?'Last try. Kick, or go for it?':d.togo<=3?'Short distance. A run could do it.':d.togo>8&&d.down>1?'Long way. They’ll expect a pass.':'What’s the plan?'});
      if(r.end=='td'){sc[0]+=6;hud({score:sc});await after();los=30}else if(r.end=='fg'){sc[0]+=3;los=30}else if(r.end=='safety'){sc[1]+=2;los=40}else los=clamp(Math.round(r.end=='punt'?Math.max(20,100-(r.los+43)):100-(r.los??50)),10,75)}
    else{const r=await defend(clamp(los,15,75),{k:1.05});if(r.end=='td'){sc[1]+=7;los=30}else if(r.end=='fg'){sc[1]+=3;los=30}else if(r.end=='safety'){sc[0]+=2;los=40}else los=clamp(Math.round(100-r.los),15,75);if(q==1)los=30}
    hud({score:sc,down:null})}
  const w=sc[0]-sc[1];if(w>0){F.party();snd('cheer');frame();loopParty()}say(w>0?`You win ${sc[0]}–${sc[1]}!`:w?`Rhinos win ${sc[1]}–${sc[0]}`:`It ends ${sc[0]}–${sc[1]}`,w>0?'Four quarters. You called every play.':w?'Demand a rematch. Revenge is a football tradition.':'A tie. In the regular season that can really happen after overtime.')}
const loopParty=()=>{const g=gen,f=()=>{if(g!=gen||!F.bits.length)return;frame();requestAnimationFrame(f)};f()};
