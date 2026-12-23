/* games.js: every playable moment. Each entry in GAMES is one game; mag.js opens them in the full-screen player. */
const $=i=>document.getElementById(i),R=(a,f)=>a.map(f).join('');
/* ---------- sound: tiny generated noises, no files ---------- */
let ac;const snd=(k)=>{if(!snd.on)return;try{ac=ac||new AudioContext;const t=ac.currentTime,g=ac.createGain();g.connect(ac.destination);
  if(k=='cheer'){const b=ac.createBuffer(1,ac.sampleRate*1.3,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.createBufferSource(),f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=900;n.buffer=b;n.connect(f);f.connect(g);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.28,t+.2);g.gain.linearRampToValueAtTime(.001,t+1.3);n.start();return}
  const o=ac.createOscillator();o.connect(g);const n={whistle:[2300,.28,'sine'],good:[660,.16,'triangle'],bad:[190,.22,'triangle'],kick:[120,.12,'square']}[k];o.type=n[2];o.frequency.setValueAtTime(n[0],t);if(k=='good')o.frequency.setValueAtTime(990,t+.08);if(k=='whistle')for(let i=0;i<8;i++)o.frequency.setValueAtTime(i%2?2300:2450,t+i*.035);g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+n[1]);o.start();o.stop(t+n[1])}catch{}};
/* ---------- the stage ---------- */
let gen=0,F,play,raf=0,slow=1,view={},keys={},onTap=null;
const wait=ms=>{const g=gen;return new Promise(r=>setTimeout(()=>g==gen&&r(),ms))};
const say=(h,p='')=>{$('say').innerHTML=`<b>${h}</b>${p?`<span>${p}</span>`:''}`};
const hud=o=>{Object.assign(hud.v,o);const v=hud.v;$('hud').innerHTML=(v.score?`<i style="background:var(--t1)">YOU ${v.score[0]}</i><i style="background:#1b2f86">RHI ${v.score[1]}</i>`:'')+(v.q?`<i>${v.q}</i>`:'')+(v.clock!=null?`<i>${Math.floor(Math.max(0,v.clock)/60)}:${String(Math.floor(Math.max(0,v.clock)%60)).padStart(2,'0')}</i>`:'')+(v.down?`<i class="d">${v.down}</i>`:'')+(v.x?`<i>${v.x}</i>`:'');$('hud').hidden=!$('hud').innerHTML};hud.v={};
const choose=opts=>{const g=gen;return new Promise(r=>{$('opts').innerHTML=R(opts,(o,i)=>`<button data-i="${i}">${typeof o=='string'?o:o[0]}</button>`);$('opts').onclick=e=>{const b=e.target.closest('button');if(!b||g!=gen)return;$('opts').innerHTML='';$('opts').onclick=null;r(+b.dataset.i)}})};
const ok=(t='Continue')=>choose([t]);
const frame=()=>F.draw(play,view);
const still=(los,first,o={})=>{play=new Play({kind:'run',los,...o});play.quiet=1;view={los,first,quiet:1};F.look(los,1);frame()};
/* run one play on the canvas; resolves with {type,x,t} */
const run=(o,v={})=>{const g=gen;cancelAnimationFrame(raf);play=new Play(o);view={los:o.kind=='open'?null:o.los,first:o.first,...v};F.look(o.los,1);slow=o.slow||1;$('opts').innerHTML='';$('burst').hidden=true;
  if(!o.bot)$('cv').focus({preventScroll:true}),say(o.kind=='pass'?'Tap the field to start the play':'Tap the field to go',o.kind=='pass'?'Then tap a catcher to throw, or press 1, 2 or 3.':'Then steer: hold where you want to run, or use the up and down arrow keys.');
  if(o.bot)setTimeout(()=>{if(g==gen){play.snap();snd('whistle')}},900);
  return new Promise(r=>{let last=0,hold=0;const tick=n=>{if(g!=gen)return;const dt=Math.min(.034,(n-last)/1000||0)*slow;last=n;
    if(keys.ArrowUp||keys.w)play.ty=Math.max(0,play.car.y-4);if(keys.ArrowDown||keys.s)play.ty=Math.min(H,play.car.y+4);play.sprinting=!!keys[' ']||keys.b;
    for(let i=0;i<2;i++)play.step(dt/2);v.tick?.(play,dt);F.look(play.ball.x);frame();if(!o.bot&&!play.done)$('burst').hidden=!(play.live&&play.isRunning());
    if(play.done&&!hold){hold=1;$('burst').hidden=true;snd(play.done.type=='td'?'cheer':'whistle');if(play.done.type=='td'&&F.off=='k')F.party()}
    if(play.done&&(hold+=1)>38&&!F.bits.length)return r(play.done);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)})};
const yds=(d,los)=>Math.round(d.x-los);
const kickIt=(yd,name)=>{const g=gen;cancelAnimationFrame(raf);play=null;const k={a:0,w:clamp(.78-yd*.0095,.17,.6)},sp=1.5+yd/42;let t=Math.random()*3+.6,go=0,hit=null;k.a=Math.sin(t);$('opts').innerHTML='';$('burst').hidden=true;
  say(`${name}: ${yd} yards`,'Tap when the ball lines up between the posts.');
  return new Promise(r=>{let last=0,end=0;const tap=()=>{if(!go){go=1;k.u=0;hit=Math.abs(k.a)<k.w-.02;snd('kick')}};onTap=tap;const tick=n=>{if(g!=gen)return;const dt=Math.min(.034,(n-last)/1000||0);last=n;
    if(!go){t+=dt*sp;k.a=Math.sin(t)}else if(k.u<1){k.u=Math.min(1,k.u+dt*.95);if(k.u==1){snd(hit?'cheer':'bad');if(hit)F.party();say(hit?'It’s good!':'No good. Wide of the posts.')}}else end+=dt;
    F.kick(k);if(end>1.1&&!F.bits.length){onTap=null;return r(hit)}raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)})};
/* ---------- describing what happened, in plain words ---------- */
const tell=(d,los,who='You')=>{const y=yds(d,los),n=Math.abs(y),Y=n==1?'yard':'yards';return{td:['Touchdown!','Six points.'],tackle:[y>0?`Gain of ${y} ${n==1?'yard':'yards'}`:y<0?`Loss of ${n} ${Y}`:'No gain','Tackled in bounds.'],oob:[`Out of bounds after ${y} ${Y}`,'The play stops there.'],inc:['Incomplete','Nobody caught it. Back to the same spot, one try used.'],int:['Intercepted!',who=='You'?'A defender caught your pass. Their ball now.':'Your defender caught it. Your ball!'],sack:[`Sacked! Loss of ${n}`,'The quarterback was tackled behind the line.']}[d.type]};
const cpuCall=d=>{const r=Math.random(),long=d.togo>7&&d.down>1;return r<.4?null:long?(r<.8?'pass':'blitz'):r<.6?'run':r<.8?'pass':'blitz'};
/* ---------- a drive with you on offense ---------- */
async function attack(los,o={}){
  const d=new Drive(los);let clock=o.clock,tos=o.tos??0;
  const H1=()=>hud({down:o.noDowns?null:d.label,clock,x:o.tos!=null?`Timeouts ${tos}`:null});
  for(;;){H1();still(d.los,d.first);
    let act=0;const list=[];if(o.run!==false)list.push(['Run it','run']);if(o.pass)list.push(['Throw it','pass']);
    if(d.down==4&&o.fourth){const fg=117-d.los;if(fg<=58)list.push([`Field goal (${fg} yards)`,'fg']);if(d.los<62)list.push(['Punt','punt'])}
    if(list.length>1){say(`${d.label} on ${d.los<50?'your':'the'} ${spot(d.los).replace('own ','')}`,o.hint?.(d,clock)||'What’s the plan?');act=await choose(list)}
    const a=list[act][1];
    if(a=='punt'){await kickAway(d.los);return{end:'punt',los:d.los}}
    if(a=='fg'){const g=await kickIt(117-d.los,'Field goal');return{end:g?'fg':'miss',los:d.los,clock}}
    const p=await run({kind:a,los:d.los,first:d.first,k:o.k||.92,slow:a=='pass'?(o.slowPass||.85):1,call:o.call===undefined?cpuCall(d):o.call},{routes:a=='pass'});
    const from=d.los;if(clock!=null)clock-=p.t+1;const[h,x]=tell(p,from);
    if(p.type=='int'){say(h,x);o.on?.('int');await ok();return{end:'int',los:p.x,clock}}
    const res=d.gain(p.type=='inc'?from:p.x);if(p.type=='inc')d.los=from;
    o.on?.(p.type,play);H1();
    if(res=='td'){say(h,x);await wait(300);return{end:'td',clock}}
    if(res=='safety'){say('Safety','You were tackled in your own end zone. Two points to the Rhinos.');await ok();return{end:'safety'}}
    if(res=='downs'){say(h,o.noDowns?'':'That was the fourth try, and you’re short. The Rhinos get the ball right here.');if(!o.noDowns){await ok();return{end:'downs',los:d.los,clock}}}
    const first=res=='first'&&!o.noDowns;if(first)snd('good');
    if(clock!=null&&clock<=0){say('Time’s up','The clock hit zero.');await ok();return{end:'time'}}
    if(o.stop?.())return{end:'goal'};
    if(clock!=null&&['tackle','sack'].includes(p.type)){
      say(h+(first?'. First down!':''),'You were tackled in bounds, so <b>the clock is still running</b>. Quick!');still(d.los,d.first);
      const c=[['Hurry to the line (about 13 seconds)','h']];if(tos)c.push([`Use a timeout (${tos} left)`,'t']);if(d.down<4)c.push(['Spike the ball (6 seconds, costs a try)','s']);
      const v=c[await choose(c)][1];if(v=='h')clock-=13;if(v=='t')tos--;if(v=='s'){clock-=6;d.down++}
      if(clock<=0){hud({clock:0});say('Time’s up','The clock ran out while you were lining up.');await ok();return{end:'time'}}
      continue}
    say(h+(first?'. First down!':''),first?'Four fresh tries.':clock!=null?'The clock has stopped.':x);still(d.los,d.first);await ok(first?'Keep going':'Next play')}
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
    const call=['run','pass','blitz'][await choose(['Stop the run','Guard the pass','Blitz!'])],from=d.los;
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
/* ---------- the ten games ---------- */
const GAMES={
sprint:async()=>{hud.v={};hud({});let los=60,n=0;const spots=[[10,7],[17,16],[25,10],[33,14]];
  for(;;){n++;const p=await run({kind:'open',los,k:Math.max(.7,1-n*.05),spots:spots.map(([x,y])=>[60+x,y]).filter(q=>q[0]>los+4)});if(p.type=='td')return say('Touchdown!',n==1?'First try. Show-off.':'You got there. Every bit of ground counted.');
    los=Math.min(95,Math.round(p.x));say(p.type=='oob'?'Out of bounds':'Tackled!','That’s where the ball stays. You start again from right here, not from the beginning.');await ok('Go again')}},
heist:async()=>{hud.v={};let firsts=0,k=.9;for(;;){const r=await attack(25,{k,call:null,pass:false,stop:()=>firsts>=2,on:(t,p)=>{if(p&&p.done.x>=p.first)firsts++}});
    if(r.end=='goal'||r.end=='td')return say('You got away with it!','You kept the ball by moving it 10 yards at a time. That’s how teams march down the field.');k-=.07;say('Their ball','It happens to the best teams. Hint: run toward the widest gap, and press Burst when you’re through it.');await ok('Take the ball back')}},
who:async()=>{hud.v={};hud({});const los=40,W=[['QB','Tap the quarterback. He stands behind the middle and gets the ball first.','Quarterback'],['C','Tap the center. He’s in the middle of the line and snaps the ball back to start the play.','Center'],['RB','Tap the running back. He stands deepest, waiting to take the ball and run.','Running back'],['WR','Tap a wide receiver. They stand far out wide, ready to sprint and catch.','Wide receiver'],['OL','Tap an offensive lineman: one of the big blockers beside the center.','Offensive line'],['DL','Now the other team. Tap a defensive lineman, right up at the line.','Defensive line'],['LB','Tap a linebacker. They stand a few steps behind the line, ready for anything.','Linebacker'],['S','Tap a safety. He’s the last man back.','Safety']];
  const g=gen;cancelAnimationFrame(raf);play=new Play({kind:'pass',los});play.bot=1;view={quiet:1,los,tags:[]};F.look(los,1);
  const fits=(p,w)=>w=='WR'?/^WR/.test(p.id):w=='OL'?/^(LT|LG|RG|RT)$/.test(p.id):w=='DL'?/^DL/.test(p.id):w=='LB'?/^LB/.test(p.id):w=='S'?/^S/.test(p.id):p.id==w;
  for(let i=0;i<W.length;i++){const[w,clue,name]=W[i];say(`${i+1} of ${W.length}`,clue);let miss=0;view.tags=[];frame();
    await new Promise(r=>{onTap=(q)=>{if(g!=gen)return;const p=play.pl.map(p=>[dist(p,q),p]).sort((a,b)=>a[0]-b[0])[0];if(p[0]>2.6)return;if(fits(p[1],w)){onTap=null;view.tags=[[p[1],name]];frame();snd('good');r()}else{snd('bad');miss++;say('Not him',clue);if(miss>1){view.tags=play.pl.filter(p=>fits(p,w)).slice(0,1).map(p=>[p,'Here']);frame()}}}});
    await wait(850)}
  say('You know the team','Next time you watch, find the quarterback first. Everything starts with him.')},
throws:async()=>{hud.v={};let c=0;const x=()=>`Catches ${c} of 3`;while(c<3){hud({x:x()});const r=await attack(35,{run:false,pass:true,k:.9,call:null,slowPass:.72,on:(t,p)=>{if(p?.caught)c++;setTimeout(()=>hud({x:x()}))},stop:()=>c>=3});if(r.end=='td'&&c<3){await ok('Again')}else if(c<3&&r.end!='goal'){say('New chance','Your catches still count. Look for a yellow ring before you throw.');await ok()}}say('Three catches!','You waited, found the open man and let it go. That’s the quarterback’s job.')},
points:async()=>{hud.v={score:[0,0]};let pts=0;const K=[[8,[8,25,35]],[21,[21,31,38]],[33,[33,43,50]]];for(const[y,o]of K){hud({score:[pts,0]});still(100-y,null);say(`The ball is on the ${y}-yard line`,'How long is the kick? Remember: 10 yards of end zone, plus 7 behind the line.');const a=await choose(o.map(v=>v+' yards'));const g=o[a]==y+17;snd(g?'good':'bad');say(g?'Exactly right.':`It’s ${y+17}.`,`${y} + 17 = ${y+17} yards.`);await ok('Take the kick');if(await kickIt(y+17,'Field goal')){pts+=3;hud({score:[pts,0]})}await wait(200)}
  say(pts?`${pts} points from kicks`:'Unlucky!',pts==9?'Perfect. Teams would pay you millions.':'Long ones are hard. That’s why distance matters so much on 4th down.')},
coach:async()=>{const Q=[[30,8,[7,7],'2nd','Early on, tied game',{p:'Safe and sensible. The Rhinos now start far away.',f:0,g:'If you miss, the Rhinos are already close enough to score. Most coaches punt here.'},'p'],[78,6,[14,16],'4th','Ten seconds left, you’re down by 2',{f:'39 yards for the win. Exactly the moment kickers live for.',g:'Even if you make it, the time’s gone. Three points wins this.',p:'You’d be giving the ball away while losing. The game would end.'},'f'],[58,1,[10,10],'3rd','Just one yard needed, tied game',{g:'One yard is very gettable, and a punt from here gains little.',p:'Not wrong, just timid. More and more coaches go for this.',f:'That’s 59 yards. Possible, but a miss gives them great position.'},'g'],[72,12,[17,23],'4th','Twenty seconds left, you’re down by 6',{g:'It’s hard, but it’s the only way. Three points still loses.',f:'Good kick, and you still lose by 3. You needed a touchdown.',p:'That would end your chances.'},'g']];
  let r=0;hud.v={};for(const[los,to,sc,q,sit,why,best]of Q){hud({score:sc,q,down:`4th & ${to}`});still(los,los+to);say(sit,`${los<50?'You’re on your own '+los:'You’re on the Rhinos’ '+(100-los)}. ${to} ${to==1?'yard':'yards'} to go.`);const fg=117-los,o=[['Punt','p'],...(why.f?[[`Field goal (${fg} yards)`,'f']]:[]),['Go for it','g']],a=o[await choose(o)][1],g=a==best;if(g)r++;snd(g?'good':'bad');say(g?'Most coaches agree.':'Most coaches wouldn’t.',why[a]);await ok()}
  say(`You agreed with most coaches ${r} out of 4 times`,'Real coaches argue about these for days. Now you can too.')},
villain:async()=>{hud.v={};let n=0;for(;;){const r=await defend(35,{k:1.02+n*.05,noFg:true});if(r.end!='td')return say('You got the ball back!','You read the situation and guessed what was coming. That’s defense.');n++;say('They scored','Use the clue: how many yards do they need?');await ok('Try again')}},
ref:()=>fouls(),
clock:async()=>{for(let n=0;;n++){hud.v={score:[20,24],q:'4th'};say('Two-minute drill','You need a touchdown. Every second counts.');const r=await attack(52,{pass:true,clock:70+n*15,tos:2,k:.92-n*.05,call:undefined,slowPass:.8,hint:(d,c)=>c<20?'Hardly any time. Throw toward the end zone.':'Passes near the edge can stop the clock.'});if(r.end=='td'){hud({score:[26,24]});return say('Touchdown! You win 26–24!','That’s the most exciting minute in sport, and you just ran it.')}say('So close',n?'You’ll get a bit more time on this one.':'Try stopping the clock more often. Timeouts are no use after the game.');await ok('One more try')}},
big:()=>bigGame(),
/* one throw at a time, straight at the end zone */
bomb:async()=>{hud.v={};hud({});for(let n=0;;n++){const p=await run({kind:'pass',los:80,k:Math.max(.62,.86-n*.05),slow:.72,call:n>2?'run':null},{routes:true});
  if(p.type=='td')return say('TOUCHDOWN!',n?`It took ${n+1} throws. Nobody will remember that part.`:'First throw. Are you serious?');
  const[h]=tell(p,80);say(h,{inc:'So close. Wait for a thick yellow ring, then throw.',int:'The other team caught it! Throw to someone standing alone.',sack:'You held it too long and got flattened. Four seconds, remember?'}[p.type]||'Caught, but tackled before the end zone. Aim deeper, or run for it after the catch.');await ok('Again!')}},
/* keep moving back until you miss */
ladder:async()=>{hud.v={};let best=0;for(const y of[22,30,38,45,52,58,63,68]){hud({x:best?`Best ${best} yards`:'Start close'});if(y==68)say('68 yards. The record.');if(!await kickIt(y,y==68?'For the world record':'Kick')){ladderBest=Math.max(ladderBest,best);return say(best?`${best} yards!`:'Shanked it!',best>57?'That would win real games on real TV.':best>44?'A pro would be happy with that.':best?'A solid start. The posts look tiny from back there, don’t they?':'It happens to millionaires too.')}best=y;await wait(250)}ladderBest=68;say('68 yards!','You just matched the longest kick in NFL history. Put it on your fridge.')}};
let ladderBest=0;
async function fouls(){hud.v={};F.A='#d50a0a';F.B='#1b2f86';
  const base=()=>{const p=new Play({kind:'pass',los:40,call:null});p.bot=1;p.lag={WR1:.6,WR2:.6,WR3:.6};return p};
  const C=[
   {a:'False start',o:['Offside','False start','Holding'],w:'A red blocker jumped before the snap. Five yards back.',f:(p,t)=>{const q=p.g('LG');q.x=q.hx+(t>1.2&&t<1.7?1.5*Math.sin((t-1.2)*6.3):0);if(t>1.35)return q}},
   {a:'Offside',o:['Offside','False start','Pass interference'],w:'A blue defender was over the line before the ball moved. Five yards forward for the red team.',f:(p,t)=>{const q=p.g('DL1');if(t>1)q.x=Math.max(37.6,q.hx-(t-1)*5);if(t>1.55)return q}},
   {a:'Delay of game',o:['False start','Delay of game','Nothing. Fair play'],w:'The play clock reached zero before the snap. Five yards back.',f:(p,t)=>{hud({x:`Play clock :0${Math.max(0,3-Math.floor(t))}`});if(t>3.4)return p.g('QB')},d:4},
   {a:'Pass interference',o:['Holding','Offside','Pass interference'],w:'The defender knocked the catcher over before the ball arrived. First down, right where it happened.',f:(p,t)=>{const r=p.g('WR1'),d=p.g('CB1'),q=p.g('QB');const u=clamp((t-.6)/2.2,0,1);r.x=39+u*14;d.x=46+u*(r.x-46)+(1-u)*.5;d.y=t<2.1?r.y+2.6:r.y+Math.max(.3,2.6-(t-2.1)*6);if(t>2.45)r.y=2+Math.min(1.2,(t-2.45)*3);q.x=Math.max(33.5,q.hx-Math.min(1.5,t));const b=clamp((t-1.7)/1.5,0,1);p.car=q;if(t>1.7)p.ball={x:q.x+(53.5-q.x)*b,y:12+(2-12)*b,z:7*b*(1-b)};if(t>2.6)return r},d:3.6},
   {a:'Holding',o:['Holding','Face mask','False start'],w:'The blocker grabbed the defender and wouldn’t let go. You may push, but not hold. Ten yards back.',f:(p,t)=>{const o=p.g('RT'),d=p.g('DL3'),q=p.g('QB');p.car=q;q.x=Math.max(33,40-5.2-t*.8);if(t>.6){const u=Math.min(1,(t-.6)/1.4);d.x=41.2-u*3.6;d.y=16.8-u*.6+Math.sin(t*14)*.25;o.x=d.x+1.1;o.y=d.y+.9+Math.sin(t*14)*.25}if(t>2)return o},d:3.2}];
  let r=0;for(let i=0;i<C.length;i++){const c=C[i];let again=1;while(again){again=0;hud({x:null});say(`Play ${i+1} of 5. Watch closely…`);await clip(base(),c);say('What was the foul?');const a=await choose([...c.o,'Watch again']);if(a==c.o.length){again=1;continue}const g=c.o[a]==c.a;if(g)r++;snd(g?'good':'bad');say(g?`Yes: ${c.a.toLowerCase()}`:`It was ${c.a.toLowerCase()}`,c.w);await ok()}}
  hud({x:null});say(`${r} out of 5 calls right`,r>3?'Someone give this person a striped shirt.':'Referees train for years. You’ll spot them faster on TV, because they explain every call.')}
function clip(p,c){const g=gen;play=p;view={los:40,first:50,quiet:1};F.look(40,1);cancelAnimationFrame(raf);let t=0,last=0,fl=0;return new Promise(r=>{const f=n=>{if(g!=gen)return;t+=Math.min(.034,(n-last)/1000||0);last=n;const q=c.f(p,t);if(q&&!fl){fl=1;snd('whistle');view.flag={x:q.x+1.8,y:clamp(q.y+2,2,22)}}if(c.a!='Pass interference'||t<1.7)p.ball={x:p.car.x+.55,y:p.car.y+.3,z:0};frame();t<(c.d||2.6)?raf=requestAnimationFrame(f):r()};raf=requestAnimationFrame(f)})}
async function bigGame(){
  const sc=[0,0];hud.v={score:sc};const N=['1st','2nd','3rd','4th'];let los=30;
  const after=async()=>{say('Touchdown! What next?','Kick for 1 point, or run one more play from the 2 for 2 points?');hud({down:null});if(await choose(['Kick for 1','Go for 2'])==0){if(await kickIt(33,'Extra point'))sc[0]++}else{still(98,100);say('Get into the end zone','Two points if you make it.');const c=['Run it','Throw it'],a=await choose(c),p=await run({kind:a?'pass':'run',los:98,first:100,k:.92,slow:a?.85:1,call:cpuCall({togo:2,down:1})},{routes:a});if(p.type=='td'){sc[0]+=2;say('Two points!')}else say('Stopped','No extra points this time.');await ok()}hud({score:sc})};
  for(let q=0;q<4;q++){const mine=q==0||q==3;hud({score:sc,q:N[q],down:null});still(mine?los:100-los,null);
    say([`Coin toss: you win it and take the ball`,'2nd quarter: Rhinos’ ball','3rd quarter: Rhinos’ ball again','4th quarter: last chance'][q],['One drive per quarter in this short version.','Time to defend.','You had it first at the start, so they get it first after halftime.',`It’s ${sc[0]}–${sc[1]}. ${sc[0]>sc[1]?'You’re ahead. Finish it.':sc[0]==sc[1]?'All level. Any score wins.':sc[1]-sc[0]<=3?'A field goal ties or wins it.':sc[1]-sc[0]<=8?'You need a touchdown.':'It’s a long way back, but score anyway.'}`][q]);await ok(q==3?'Let’s go':'Ready');
    if(mine){const r=await attack(q?Math.max(25,los):30,{pass:true,fourth:true,hint:d=>d.down==4?'Last try. Kick, or go for it?':d.togo<=3?'Short distance. A run could do it.':d.togo>8&&d.down>1?'Long way. They’ll expect a pass.':'What’s the plan?'});
      if(r.end=='td'){sc[0]+=6;hud({score:sc});await after();los=30}else if(r.end=='fg'){sc[0]+=3;los=30}else if(r.end=='safety'){sc[1]+=2;los=40}else los=clamp(Math.round(r.end=='punt'?Math.max(20,100-(r.los+43)):100-(r.los??50)),10,75)}
    else{const r=await defend(clamp(los,15,75),{k:1.05});if(r.end=='td'){sc[1]+=7;los=30}else if(r.end=='fg'){sc[1]+=3;los=30}else if(r.end=='safety'){sc[0]+=2;los=40}else los=clamp(Math.round(100-r.los),15,75);if(q==1)los=30}
    hud({score:sc,down:null})}
  const w=sc[0]-sc[1];if(w>0){F.party();snd('cheer');frame();loopParty()}say(w>0?`You win ${sc[0]}–${sc[1]}!`:w?`Rhinos win ${sc[1]}–${sc[0]}`:`It ends ${sc[0]}–${sc[1]}`,w>0?'You just played a full game of American football and knew what was going on.':w?'Demand a rematch. Revenge is a football tradition.':'A tie. In the regular season that can really happen after overtime.')}
const loopParty=()=>{const g=gen,f=()=>{if(g!=gen||!F.bits.length)return;frame();requestAnimationFrame(f)};f()};
