/* course.js: the ten levels, and the screen that runs them.
   Every level goes: play it, name it, check it, enjoy a true story. Edit the text in LEVELS; edit how a level plays in GAMES. */
const LEVELS=[
{n:'Get to the end zone',m:'You have the ball. Reach the blue end zone on the right without being tackled.',
 learn:[['End zone','The coloured strip at each end. Get the ball in there and you score.'],['Tackle','A defender brings you down and the play stops. The ball stays where you fell.'],['Out of bounds','Cross the edge of the field and the play stops too.']],
 q:[['What were you trying to reach?',['The goalposts','The end zone','The sideline'],1,'Carry the ball into the end zone and it’s a touchdown.'],['You’re tackled at the 40. Where does the next play start?',['Back at the beginning','At the 40','At halfway'],1,'Ground you win stays won. That’s why football is a fight over land.']],
 s:['The man who ran the wrong way','In 1964 Jim Marshall of the Minnesota Vikings grabbed a loose ball and ran 66 yards into the end zone. The wrong one. It gave the other team two points, and an opponent came over to thank him. His team still won.','https://en.wikipedia.org/wiki/Jim_Marshall_(defensive_end)','https://www.youtube.com/watch?v=f5AKkypC5Qg','Watch the run']},
{n:'Four tries',m:'New rule. You get four tries (called downs) to gain 10 yards and reach the yellow line. Do it twice.',
 learn:[['Down','One try. You get four of them.'],['2nd & 6','Second try, six yards still needed. Try number first, distance second.'],['First down','Reach the yellow line and the count goes back to four fresh tries.']],
 q:[['The screen says “3rd & 2”. What does it mean?',['Two tries left, three yards to go','Third try, two yards to go','Third quarter, two minutes left'],1,'Which try, then how far.'],['It’s 1st & 10 and you gain 4. What comes next?',['1st & 6','2nd & 6','2nd & 4'],1,'One try used, and 10 − 4 = 6.'],['You’re tackled short on your 4th try. Now what?',['The other team gets the ball','You get one more try','You lose points'],0,'Right there on that spot. It’s called a turnover on downs.']],
 s:['The yellow line isn’t there','Players can’t see the yellow line. It’s drawn on by computer for TV, first used in a 1998 game. The hard part was making it look painted under the players’ feet instead of over them.','https://en.wikipedia.org/wiki/1st_%26_Ten_(graphics_system)','https://www.youtube.com/results?search_query=how+the+yellow+first+down+line+works','See how it works']},
{n:'Who’s who',m:'Every player has one job. Read the clue, then tap the right player.',
 learn:[['Offense','The team with the ball: quarterback, runner, catchers and five big blockers.'],['Defense','The team without it: big men up front, linebackers in the middle, fast ones at the back.'],['Eleven each','Always. And teams swap players between plays, so most people have one special skill.']],
 q:[['Who usually throws the ball?',['The center','The quarterback','The safety'],1,'He gets the ball on nearly every play and decides what happens to it.'],['Who protects the quarterback?',['The offensive line','The cornerbacks','The linebackers'],0,'Five blockers in a row. They almost never touch the ball.'],['Quick look back: “2nd & 8” means…',['8 tries left','Second try, 8 yards to go','Second quarter'],1,'Try first, distance second.']],
 s:['Why teams stand in a circle','In 1894 a deaf quarterback named Paul Hubbard was playing another deaf team that could read his sign language. So he gathered his players into a tight circle to hide his hands. Every football team on Earth now does it. It’s called the huddle.','https://www.smithsonianmag.com/innovation/deaf-quarterback-changed-sports-forever-inventing-huddle-180987178/','https://www.youtube.com/results?search_query=Paul+Hubbard+huddle+Gallaudet','Find the story']},
{n:'Throw it',m:'You’re the quarterback. Tap a catcher to throw. A thick yellow ring means he’s open. Catch three.',
 learn:[['Incomplete','Nobody catches it. No gain, one try gone, and the clock stops.'],['Interception','A defender catches it. Now it’s their ball.'],['Sack','You waited too long and got tackled behind the line.']],
 q:[['A pass hits the grass. Where’s the next play?',['Where it landed','Same place as before','Ten yards back'],1,'It’s as if it never happened, except you’ve used a try.'],['Which throw is most dangerous?',['To a catcher with a defender right beside him','To a catcher all alone','To a short, open catcher'],0,'That’s how interceptions happen.'],['Look back: which players can’t normally catch a pass?',['The five big blockers','The wide receivers','The running back'],0,'Center, guards and tackles block. Everyone else is a target.']],
 s:['Throwing used to be a crime','Until 1906 you weren’t allowed to throw the ball forward at all. Even then, a pass nobody touched cost you 15 yards. The game was so rough that the throw was brought in partly to spread players out and save lives.','https://en.wikipedia.org/wiki/Forward_pass','https://www.youtube.com/results?search_query=NFL+best+throws+every+season','Watch great throws']},
{n:'Kick for points',m:'Work out how far the kick is, then tap to stop the ball between the posts. Three kicks, each one longer.',
 learn:[['Touchdown = 6','Then a short kick adds 1, or one more play into the end zone adds 2.'],['Field goal = 3','A kick through the posts, usually when you’re stuck on 4th down.'],['Add 17','Ball on the 20? That’s a 37-yard kick: 10 for the end zone, 7 for the kicker’s space.']],
 q:[['A team scores a touchdown and the extra kick. How many points?',['3','6','7'],2,'6 + 1.'],['The ball is on the 30. How long is the field goal?',['30 yards','47 yards','57 yards'],1,'30 + 17.'],['You’re losing by 8. Can one touchdown tie it?',['Yes, with the two-point play','No, never','Yes, with the extra kick'],0,'6 + 2 = 8. Remember that near the end of a close game.']],
 s:['The 68-yard kick','In November 2025 Cam Little of the Jacksonville Jaguars kicked a field goal from 68 yards away, the longest in an NFL game. He stood on his own side of the halfway line. Two months later he made one from 67.','https://www.espn.com/nfl/story/_/id/40994229','https://www.youtube.com/results?search_query=Cam+Little+68+yard+field+goal+NFL','Watch the kick']},
{n:'The big decision',m:'It’s 4th down. You’re the coach. Kick it away, kick for points, or risk everything?',
 learn:[['Punt','Kick the ball far away on purpose, so the other team starts deep in its own end.'],['Go for it','Use your last try. Make it and you keep going. Miss and they get the ball right there.'],['It depends','How far to go, where you are, the score and the time. That’s the coach’s whole puzzle.']],
 q:[['4th & 11 on your own 20, early in the game. Most coaches…',['Punt','Kick a field goal','Go for it'],0,'Failing there would hand over an easy score.'],['You’re down by 5 with ten seconds left. Is a field goal any use?',['Yes','No'],1,'Three points still loses. You need a touchdown.'],['Look back: a pass is caught by the defense. That’s…',['a sack','an interception','a punt'],1,'And they keep the ball.']],
 s:['The Philly Special','In the 2018 Super Bowl the Philadelphia Eagles had 4th down right at the goal line. Everyone expected a kick. Instead the ball was passed around, and somebody threw it to the quarterback, who was standing all alone. Touchdown. There’s now a statue of the moment the play was called.','https://en.wikipedia.org/wiki/Philly_Special','https://www.youtube.com/results?search_query=NFL+Philly+Special+Super+Bowl+LII','Watch the trick']},
{n:'Now stop them',m:'Switch sides. The Rhinos have the ball. Before each play, guess what’s coming. Get the ball back without letting them score.',
 learn:[['Read the clues','Short distance? Expect a run. Long distance? Expect a pass.'],['Blitz','Send extra players after the quarterback. Great if you get there, risky if you don’t.'],['Get off the field','Stop them on 3rd down and they’ll usually punt. That’s a win for the defense.']],
 q:[['It’s 3rd & 14. What should the defense expect?',['A run','A pass','A punt'],1,'Fourteen yards is a long way to run.'],['What’s the danger of a blitz?',['It costs points','Fewer players left to guard the catchers','It’s against the rules'],1,'Pressure against protection. That’s the trade.'],['Look back: the quarterback is tackled 8 yards behind the line. That’s…',['a sack','a safety','a fumble'],0,'If it happened in his own end zone, it would be a safety: 2 points for the defense.']],
 s:['The Refrigerator scores','William Perry was a defender so big that his nickname was “The Refrigerator”. In the 1986 Super Bowl his coach put him on offense near the goal line, handed him the ball, and he crashed in for a touchdown.','https://en.wikipedia.org/wiki/William_Perry_(American_football)','https://www.youtube.com/results?search_query=William+Refrigerator+Perry+touchdown+Super+Bowl+XX','Watch him score']},
{n:'Spot the foul',m:'You’re the referee. Watch each play, then say what went wrong.',
 learn:[['Yellow flag','An official saw a foul. The guilty team usually loses yards.'],['Before the snap','Moving early costs 5 yards: false start (offense) or offside (defense).'],['Declined','The team that was fouled can say “no thanks” if the play turned out better for them.']],
 q:[['An attacker twitches before the snap. What’s the call?',['Offside','False start','Holding'],1,'Five yards back.'],['You caught a 40-yard touchdown, but the defense was offside. You…',['Take the 5 yards','Decline the penalty and keep the touchdown'],1,'So wait for the referee before you cheer or groan.'],['Look back: offense holds on 1st & 10. They go back 10 and try again. Now it’s…',['1st & 20','2nd & 10','2nd & 20'],0,'The try doesn’t count, but the distance grew.']],
 s:['The flag made from curtains','Referees used to blow horns, and nobody in the noise knew why. In 1941 an Ohio coach, Dwight Beede, asked his wife Irma to sew something they could throw instead. She used coloured cloth and curtain weights.','https://nfhs.org/stories/75-years-later-the-inspiration-behind-the-penalty-flag','https://www.youtube.com/results?search_query=NFL+penalties+explained+for+beginners','Penalties explained']},
{n:'Beat the clock',m:'You’re losing 20–24. 1:10 left, two timeouts. A field goal won’t do. Get a touchdown.',
 learn:[['The clock keeps running','After a tackle inside the field, the seconds keep going while you line up.'],['The clock stops','After an incomplete pass, a step out of bounds, a score or a timeout.'],['Spike','Throw the ball at the ground on purpose. It stops the clock but costs a try.']],
 q:[['You’re winning with a minute left. What’s best?',['Long passes','Runs that stay in bounds','Run out of bounds'],1,'Keep the clock moving. Or just kneel down.'],['Which one stops the clock?',['A tackle in the middle','An incomplete pass','A first down'],1,'That’s why teams who are behind keep throwing.'],['Look back: you’re losing by 4 with 5 seconds left, ball on the 10. You…',['Kick a field goal','Try for a touchdown'],1,'Three points isn’t enough.']],
 s:['The game nobody saw end','In 1968 the New York Jets led Oakland by 3 with about a minute left. TV switched over to a children’s film, Heidi. Oakland then scored two touchdowns in nine seconds and won. Furious fans jammed the phone lines, and networks learned to show games to the end.','https://en.wikipedia.org/wiki/Heidi_Game','https://www.youtube.com/results?search_query=Heidi+Game+1968+Raiders+Jets','Find the clip']},
{n:'The big game',m:'Everything you’ve learned, together. Four quarters against the Rhinos: you attack, defend, kick and decide.',
 learn:[['Two halves','Four quarters. Whoever kicks off first gets the ball first after halftime.'],['Momentum','A turnover, a big stop or a 4th-down gamble can flip everything.'],['You can read it now','Score, quarter, clock, down and distance. That little TV box makes sense.']],
 q:[['KIT 17, RHI 20, 4th quarter, 0:08 left, 4th & 6 on the Rhinos’ 21. You’d…',['Punt','Kick the field goal to tie','Kneel'],1,'21 + 17 = 38 yards. Very makeable.'],['There’s a flag on a play you loved. First thing to do?',['Celebrate','Wait for the referee','Leave'],1,'It might be on the other team, or be declined.'],['Which team is happier: a drive that ends in a punt, or the defense that forced it?',['The offense','The defense'],1,'No points given up, and they get the ball.']],
 s:['Colder than your freezer','The 1967 championship in Green Bay was played at about −25 °C. The referees’ metal whistles froze, so they shouted the calls instead. Green Bay won by diving over the line with 13 seconds left. People still call it the Ice Bowl.','https://en.wikipedia.org/wiki/Ice_Bowl','https://www.youtube.com/results?search_query=Ice+Bowl+1967+Packers+Cowboys','See the ice']}];
const SPY=['A kickoff','A first down','A run up the middle','An incomplete pass','A punt','A field goal','A touchdown','A sack','A yellow flag','A replay review','A timeout','Someone going out of bounds on purpose'];
const SURE=['I knew what the down and distance meant most of the time.','I could tell who had the ball and which way they were going.','I guessed at least a few plays before they happened.','I understood why a team punted, kicked or went for it.','I followed the score without working it out.','I wanted to know what happened next.'];

if(typeof document!='undefined'){
const $=i=>document.getElementById(i),R=(a,f)=>a.map(f).join('');
/* ---------- progress, kept only in this browser ---------- */
let S={done:[],spy:[],sure:[],pg:0,pb:0,snd:1};try{S={...S,...JSON.parse(localStorage.lf1||'{}')}}catch{}
const save=()=>{try{localStorage.lf1=JSON.stringify(S)}catch{}};
/* ---------- sound: tiny generated noises, no files ---------- */
let ac;const snd=(k)=>{if(!S.snd)return;try{ac=ac||new AudioContext;const t=ac.currentTime,g=ac.createGain();g.connect(ac.destination);
  if(k=='cheer'){const b=ac.createBuffer(1,ac.sampleRate*1.3,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=ac.createBufferSource(),f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=900;n.buffer=b;n.connect(f);f.connect(g);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.28,t+.2);g.gain.linearRampToValueAtTime(.001,t+1.3);n.start();return}
  const o=ac.createOscillator();o.connect(g);const n={whistle:[2300,.28,'sine'],good:[660,.16,'triangle'],bad:[190,.22,'triangle'],kick:[120,.12,'square']}[k];o.type=n[2];o.frequency.setValueAtTime(n[0],t);if(k=='good')o.frequency.setValueAtTime(990,t+.08);if(k=='whistle')for(let i=0;i<8;i++)o.frequency.setValueAtTime(i%2?2300:2450,t+i*.035);g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+n[1]);o.start();o.stop(t+n[1])}catch{}};
/* ---------- the stage ---------- */
let lv=0,ph=0,gen=0,F,play,raf=0,slow=1,view={},keys={},onTap=null;
const wait=ms=>{const g=gen;return new Promise(r=>setTimeout(()=>g==gen&&r(),ms))};
const say=(h,p='')=>{$('say').innerHTML=`<b>${h}</b>${p?`<span>${p}</span>`:''}`};
const hud=o=>{Object.assign(hud.v,o);const v=hud.v;$('hud').innerHTML=(v.score?`<i style="background:#f0432c">KIT ${v.score[0]}</i><i style="background:#1b2f86">RHI ${v.score[1]}</i>`:'')+(v.q?`<i>${v.q}</i>`:'')+(v.clock!=null?`<i>${Math.floor(Math.max(0,v.clock)/60)}:${String(Math.floor(Math.max(0,v.clock)%60)).padStart(2,'0')}</i>`:'')+(v.down?`<i class="d">${v.down}</i>`:'')+(v.x?`<i>${v.x}</i>`:'');$('hud').hidden=!$('hud').innerHTML};hud.v={};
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
const GAMES=[
async()=>{hud.v={};hud({});let los=60,n=0;const spots=[[10,7],[17,16],[25,10],[33,14]];
  for(;;){n++;const p=await run({kind:'open',los,k:Math.max(.7,1-n*.05),spots:spots.map(([x,y])=>[60+x,y]).filter(q=>q[0]>los+4)});if(p.type=='td')return say('Touchdown!',n==1?'First try. Show-off.':'You got there. Every bit of ground counted.');
    los=Math.min(95,Math.round(p.x));say(p.type=='oob'?'Out of bounds':'Tackled!','That’s where the ball stays. You start again from right here, not from the beginning.');await ok('Go again')}},
async()=>{hud.v={};let firsts=0,k=.9;for(;;){const r=await attack(25,{k,call:null,pass:false,stop:()=>firsts>=2,on:(t,p)=>{if(p&&p.done.x>=p.first)firsts++}});
    if(r.end=='goal'||r.end=='td')return say('Two first downs!','You kept the ball by moving it 10 yards at a time. That’s how teams march down the field.');k-=.07;say('Their ball','It happens to the best teams. Hint: run toward the widest gap, and press Burst when you’re through it.');await ok('Take the ball back')}},
async()=>{hud.v={};hud({});const los=40,W=[['QB','Tap the quarterback. He stands behind the middle and gets the ball first.','Quarterback'],['C','Tap the center. He’s in the middle of the line and snaps the ball back to start the play.','Center'],['RB','Tap the running back. He stands deepest, waiting to take the ball and run.','Running back'],['WR','Tap a wide receiver. They stand far out wide, ready to sprint and catch.','Wide receiver'],['OL','Tap an offensive lineman: one of the big blockers beside the center.','Offensive line'],['DL','Now the blue team. Tap a defensive lineman, right up at the line.','Defensive line'],['LB','Tap a linebacker. They stand a few steps behind the line, ready for anything.','Linebacker'],['S','Tap a safety. He’s the last man back.','Safety']];
  const g=gen;cancelAnimationFrame(raf);play=new Play({kind:'pass',los});play.bot=1;view={quiet:1,los,tags:[]};F.look(los,1);
  const fits=(p,w)=>w=='WR'?/^WR/.test(p.id):w=='OL'?/^(LT|LG|RG|RT)$/.test(p.id):w=='DL'?/^DL/.test(p.id):w=='LB'?/^LB/.test(p.id):w=='S'?/^S/.test(p.id):p.id==w;
  for(let i=0;i<W.length;i++){const[w,clue,name]=W[i];say(`${i+1} of ${W.length}`,clue);let miss=0;view.tags=[];frame();
    await new Promise(r=>{onTap=(q)=>{if(g!=gen)return;const p=play.pl.map(p=>[dist(p,q),p]).sort((a,b)=>a[0]-b[0])[0];if(p[0]>2.6)return;if(fits(p[1],w)){onTap=null;view.tags=[[p[1],name]];frame();snd('good');r()}else{snd('bad');miss++;say('Not him',clue);if(miss>1){view.tags=play.pl.filter(p=>fits(p,w)).slice(0,1).map(p=>[p,'Here']);frame()}}}});
    await wait(850)}
  say('You know the team','Next time you watch, find the quarterback first. Everything starts with him.')},
async()=>{hud.v={};let c=0;const x=()=>`Catches ${c} of 3`;while(c<3){hud({x:x()});const r=await attack(35,{run:false,pass:true,k:.9,call:null,slowPass:.72,on:(t,p)=>{if(p?.caught)c++;setTimeout(()=>hud({x:x()}))},stop:()=>c>=3});if(r.end=='td'&&c<3){await ok('Again')}else if(c<3&&r.end!='goal'){say('New chance','Your catches still count. Look for a yellow ring before you throw.');await ok()}}say('Three catches!','You waited, found the open man and let it go. That’s the quarterback’s job.')},
async()=>{hud.v={score:[0,0]};let pts=0;const K=[[8,[8,25,35]],[21,[21,31,38]],[33,[33,43,50]]];for(const[y,o]of K){hud({score:[pts,0]});still(100-y,null);say(`The ball is on the ${y}-yard line`,'How long is the kick? Remember: 10 yards of end zone, plus 7 behind the line.');const a=await choose(o.map(v=>v+' yards'));const g=o[a]==y+17;snd(g?'good':'bad');say(g?'Exactly right.':`It’s ${y+17}.`,`${y} + 17 = ${y+17} yards.`);await ok('Take the kick');if(await kickIt(y+17,'Field goal')){pts+=3;hud({score:[pts,0]})}await wait(200)}
  say(pts?`${pts} points from kicks`:'Unlucky!',pts==9?'Perfect. Teams would pay you millions.':'Long ones are hard. That’s why distance matters so much on 4th down.')},
async()=>{const Q=[[30,8,[7,7],'2nd','Early on, tied game',{p:'Safe and sensible. The Rhinos now start far away.',f:0,g:'If you miss, the Rhinos are already close enough to score. Most coaches punt here.'},'p'],[78,6,[14,16],'4th','Ten seconds left, you’re down by 2',{f:'39 yards for the win. Exactly the moment kickers live for.',g:'Even if you make it, the time’s gone. Three points wins this.',p:'You’d be giving the ball away while losing. The game would end.'},'f'],[58,1,[10,10],'3rd','Just one yard needed, tied game',{g:'One yard is very gettable, and a punt from here gains little.',p:'Not wrong, just timid. More and more coaches go for this.',f:'That’s 59 yards. Possible, but a miss gives them great position.'},'g'],[72,12,[17,23],'4th','Twenty seconds left, you’re down by 6',{g:'It’s hard, but it’s the only way. Three points still loses.',f:'Good kick, and you still lose by 3. You needed a touchdown.',p:'That would end your chances.'},'g']];
  let r=0;hud.v={};for(const[los,to,sc,q,sit,why,best]of Q){hud({score:sc,q,down:`4th & ${to}`});still(los,los+to);say(sit,`${los<50?'You’re on your own '+los:'You’re on the Rhinos’ '+(100-los)}. ${to} ${to==1?'yard':'yards'} to go.`);const fg=117-los,o=[['Punt','p'],...(why.f?[[`Field goal (${fg} yards)`,'f']]:[]),['Go for it','g']],a=o[await choose(o)][1],g=a==best;if(g)r++;snd(g?'good':'bad');say(g?'Most coaches agree.':'Most coaches wouldn’t.',why[a]);await ok()}
  say(`You agreed with most coaches ${r} out of 4 times`,'Real coaches argue about these for days. Now you can too.')},
async()=>{hud.v={};let n=0;for(;;){const r=await defend(35,{k:1.02+n*.05,noFg:true});if(r.end!='td')return say('You got the ball back!','You read the situation and guessed what was coming. That’s defense.');n++;say('They scored','Use the clue: how many yards do they need?');await ok('Try again')}},
fouls,
async()=>{for(let n=0;;n++){hud.v={score:[20,24],q:'4th'};say('Two-minute drill','You need a touchdown. Every second counts.');const r=await attack(52,{pass:true,clock:70+n*15,tos:2,k:.92-n*.05,call:undefined,slowPass:.8,hint:(d,c)=>c<20?'Hardly any time. Throw toward the end zone.':'Passes near the edge can stop the clock.'});if(r.end=='td'){hud({score:[26,24]});return say('Touchdown! You win 26–24!','That’s the most exciting minute in sport, and you just ran it.')}say('So close',n?'You’ll get a bit more time on this one.':'Try stopping the clock more often. Timeouts are no use after the game.');await ok('One more try')}},
bigGame];
async function fouls(){hud.v={};
  const base=()=>{const p=new Play({kind:'pass',los:40,call:null});p.bot=1;p.lag={WR1:.6,WR2:.6,WR3:.6};return p};
  const C=[
   {a:'False start',o:['Offside','False start','Holding'],w:'A red blocker jumped before the snap. Five yards back.',f:(p,t)=>{const q=p.g('LG');q.x=q.hx+(t>1.2&&t<1.7?1.5*Math.sin((t-1.2)*6.3):0);if(t>1.35)return q}},
   {a:'Offside',o:['Offside','False start','Pass interference'],w:'A blue defender was over the line before the ball moved. Five yards forward for the Kites.',f:(p,t)=>{const q=p.g('DL1');if(t>1)q.x=Math.max(37.6,q.hx-(t-1)*5);if(t>1.55)return q}},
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
  const w=sc[0]-sc[1];if(w>0){F.party();snd('cheer');frame();loopParty()}say(w>0?`You win ${sc[0]}–${sc[1]}!`:w?`Rhinos win ${sc[1]}–${sc[0]}`:`It ends ${sc[0]}–${sc[1]}`,w>0?'You just played a full game of American football and knew what was going on.':w?'A close one. You can replay it any time, and you still finished the course.':'A tie. In the regular season that can really happen after overtime.')}
const loopParty=()=>{const g=gen,f=()=>{if(g!=gen||!F.bits.length)return;frame();requestAnimationFrame(f)};f()};
/* ---------- moving through a level ---------- */
const PH=['Play','Name it','Check','True story'];
const map=()=>{const y=S.done.length*10;$('map').innerHTML=R(LEVELS,(l,i)=>`<button data-l="${i}" class="${S.done.includes(i)?'ok':''}" ${i==lv?'aria-current="step"':''}><b>${S.done.includes(i)?'✓':i+1}</b><span>${l.n}</span></button>`)+`<button data-l="10" class="end" ${lv==10?'aria-current="step"':''}><b>TD</b><span>Watch a real game</span></button>`;$('yd').textContent=y==100?'Touchdown! 100 of 100 yards':`${y} of 100 yards`;$('bar').style.width=y+'%'};
const go=(l,scroll=1)=>{gen++;cancelAnimationFrame(raf);onTap=null;play=null;F.off='k';F.bits=[];lv=l;ph=0;map();$('final').hidden=l<10;$('stage').hidden=l>9;if(l<10)phase(0);else final();if(scroll)$(l<10?'stage':'final').scrollIntoView({behavior:'smooth',block:'start'})};
async function phase(p){ph=p;const L=LEVELS[lv],g=gen;$('ltitle').textContent=`Level ${lv+1}: ${L.n}`;$('steps').innerHTML=R(PH,(x,i)=>`<li class="${i<p?'was':i==p?'now':''}">${x}</li>`);$('game').hidden=p!=0;$('card').hidden=p==0;$('opts').innerHTML='';
  if(p==0){$('lm').textContent=L.m;$('skip').hidden=false;$('burst').hidden=true;hud.v={};hud({});F.size();play=null;view={};F.look(lv==0?60:40,1);still(lv==0?60:40,null);say('Ready?',L.m);await ok('Start');await GAMES[lv]();if(g!=gen)return;$('skip').hidden=true;hud.v={...hud.v};await ok('What did I just learn?');phase(1)}
  if(p==1){$('card').innerHTML=`<h3>You just did it. Here’s what it’s called.</h3><div class="terms">${R(L.learn,([a,b])=>`<div><b>${a}</b><p>${b}</p></div>`)}</div><button class="big" id="nx">Quick check</button>`;$('nx').onclick=()=>phase(2);focus()}
  if(p==2){const Q=L.q.map((q,i)=>i);let n=0;const ask=()=>{if(!Q.length){if(!S.done.includes(lv)){S.done.push(lv);save();map();snd('cheer')}return phase(3)}
      const i=Q.shift(),[q,o,a,w]=L.q[i];$('card').innerHTML=`<p class="n">${L.q.length-Q.length>n?'':''}${Q.length+1} to go</p><h3>${q}</h3><div class="opts">${R(o,(x,j)=>`<button data-j="${j}">${x}</button>`)}</div><div id="fb" aria-live="polite"></div>`;focus();
      $('card').querySelector('.opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;const j=+b.dataset.j,g=j==a;snd(g?'good':'bad');e.currentTarget.onclick=null;e.currentTarget.querySelectorAll('button').forEach((x,k)=>{x.disabled=true;x.className=k==a?'ok':k==j?'no':''});if(!g)Q.push(i);$('fb').innerHTML=`<p><b>${g?'Yes.':'Not quite.'}</b> ${w}${g?'':' You’ll see this one again in a moment.'}</p><button class="big" id="nx">Next</button>`;$('nx').onclick=ask;$('nx').focus()}};ask()}
  if(p==3){const[h,t,src,v,vl]=L.s;$('card').innerHTML=`<p class="n">Ten yards gained. Here’s a true story for the trip.</p><h3>${h}</h3><p class="st">${t}</p><p><a href="${v}" target="_blank" rel="noopener">${vl} on YouTube</a> &nbsp; <a href="${src}" target="_blank" rel="noopener">Read more</a></p><div class="opts"><button class="big" id="nx">${lv<9?`Next: ${LEVELS[lv+1].n}`:'Watch a real game'}</button><button id="rp">Play this level again</button></div>`;$('nx').onclick=()=>go(lv+1);$('rp').onclick=()=>go(lv);focus()}}
const focus=()=>{const c=$('card');c.tabIndex=-1;c.focus({preventScroll:true});if($('stage').getBoundingClientRect().top<-40)$('stage').scrollIntoView({block:'start'})};
/* ---------- the real test: a second screen for a real match ---------- */
function final(){const a=S.pg+S.pb;$('spy').innerHTML=R(SPY,(x,i)=>`<button data-i="${i}" aria-pressed="${S.spy.includes(i)}">${x}</button>`);$('spyn').textContent=`${S.spy.length} of ${SPY.length} spotted`;$('pred').textContent=a?`${S.pg} right out of ${a} (${Math.round(S.pg/a*100)}%)`:'No guesses yet';
  $('sure').innerHTML=R(SURE,(x,i)=>`<label><input type="checkbox" id="su${i}" ${S.sure.includes(i)?'checked':''}> ${x}</label>`);const n=S.sure.length;$('verdict').textContent=n>4?'It worked. You can follow a football game.':n>2?'Nearly there. Replay the levels that felt shaky, then watch another quarter.':n?'Tick the ones that were true for you.':'Come back and answer these after you’ve watched.'}
/* ---------- wiring ---------- */
F=new Field($('cv'));const cv=$('cv');
const xy=e=>{const q=F.world(e);if(play&&!play.bot){if(play.kind=='pass'&&!play.caught&&play.live&&!play.thrown){const r=play.rec.map((r,i)=>[dist(r,q),i]).sort((a,b)=>a[0]-b[0])[0];if(e.type=='pointerdown'&&r[0]<4.5)play.throwTo(r[1])}else play.ty=q.y}return q};
cv.onpointerdown=e=>{e.preventDefault();cv.focus({preventScroll:true});if(onTap)return onTap(F.world(e));if(play&&!play.live&&!play.done&&!play.bot&&!play.quiet){play.snap();snd('whistle');say(play.kind=='pass'?'Find the open man!':'Run!');return}xy(e)};
cv.onpointermove=e=>{if(play&&(e.buttons||e.pointerType=='mouse')&&(play.kind!='pass'||play.caught))xy(e)};
addEventListener('keydown',e=>{if(document.activeElement!=cv&&document.activeElement!=$('burst'))return;const k=e.key;if(['ArrowUp','ArrowDown',' ','Enter'].includes(k)&&document.activeElement==cv)e.preventDefault();if(e.repeat)return;keys[k]=1;
  if((k==' '||k=='Enter')&&document.activeElement==cv){if(onTap&&lv!=2)return onTap({x:0,y:0});if(play&&!play.live&&!play.done&&!play.bot&&!play.quiet){play.snap();snd('whistle');say(play.kind=='pass'?'Find the open man!':'Run!');keys[' ']=0}}
  if(play?.kind=='pass'&&'123'.includes(k)&&k)play.throwTo(+k-1)});
addEventListener('keyup',e=>keys[e.key]=0);
const bt=$('burst');bt.onpointerdown=()=>keys.b=1;addEventListener('pointerup',()=>keys.b=0);addEventListener('pointercancel',()=>keys.b=0);
$('map').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.l)};$('skip').onclick=()=>{gen++;cancelAnimationFrame(raf);onTap=null;F.off='k';phase(1)};
$('start').onclick=()=>go(Math.min(10,LEVELS.findIndex((l,i)=>!S.done.includes(i))+1?LEVELS.findIndex((l,i)=>!S.done.includes(i)):10));
$('snd').onclick=()=>{S.snd=S.snd?0:1;save();sb()};const sb=()=>$('snd').textContent=S.snd?'Sound on':'Sound off';sb();
$('spy').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;S.spy=S.spy.includes(i)?S.spy.filter(x=>x!=i):[...S.spy,i];save();final()};
$('pr').onclick=()=>{S.pg++;save();final()};$('pw').onclick=()=>{S.pb++;save();final()};
$('sure').onchange=()=>{S.sure=SURE.map((_,i)=>i).filter(i=>$('su'+i).checked);save();final()};
$('reset').onclick=()=>{S={...S,done:[],spy:[],sure:[],pg:0,pb:0};save();go(0)};
new ResizeObserver(()=>{if(play&&!play.live)frame()}).observe(cv);
/* the same lessons as plain text, for reading and for search engines (build.py freezes this into the HTML) */
$('outline').innerHTML=R(LEVELS,(l,i)=>`<article><h3>${i+1}. ${l.n}</h3><dl>${R(l.learn,([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`)}</dl></article>`);
if(S.done.length)$('start').textContent=S.done.length>9?'Watch a real game':'Carry on';
document.fonts?.ready.then(()=>{if(play&&!play.live)frame()});
go(Math.max(0,S.done.length>9?10:LEVELS.findIndex((l,i)=>!S.done.includes(i))),0);
/* a small door for test.py */
window.LF={go,get play(){return play},get onTap(){return onTap},get lv(){return lv},get S(){return S}};
}
