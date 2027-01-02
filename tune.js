// Plays thousands of plays without a browser to check the games are fair. Run: node tune.js
// "beginner" steers a bit, sidesteps late and only sometimes breaks a hold. "good" does both well.
const{Play,Drive}=require('./docs/engine.js');
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const play=(o,skill)=>{const p=new Play(o);p.snap();let m=0;while(!p.done){if(p.isRunning()){if(Math.random()<skill*.25)p.think();const n=Math.min(...p.pl.filter(d=>d.s=='d'&&!(d.stun>p.t)).map(d=>D(d,p.car)));if(p.grip){m+=1/60;if(m>(skill>.7?.15:.24)){m=0;p.tap()}}else if(n<2.1&&Math.random()<skill*.12)p.tap()}
 else if(p.kind=='pass'&&!p.thrown&&p.t>1.2){const r=p.rec.map(r=>p.open(r)),b=Math.max(...r);if(b>2.2||p.t>(skill>.7?2.8:2.2)){const i=skill>.7||Math.random()<.6?r.indexOf(b):Math.random()*3|0,q=p.rec[i];p.throwAt(q.x+Math.random()*3-1,q.y+Math.random()*3-1.5)}}p.step(1/60)}return p.done};
const N=1500,rate=(o,s)=>{const c={},g=[];for(let i=0;i<N;i++){const d=play(o,s);c[d.type]=(c[d.type]||0)+1;g.push(d.x-o.los)}g.sort((a,b)=>a-b);return`median ${g[N>>1].toFixed(1)} yd, top tenth ${g[N*.9|0].toFixed(1)}  `+Object.entries(c).map(([k,v])=>`${k} ${(v/N*100).toFixed(0)}%`).join(' ')};
for(const[n,s]of[['beginner',.35],['good',.9]]){console.log(n);console.log(' throw from the 22:',rate({kind:'pass',los:78,k:.74},s));console.log(' run             :',rate({kind:'run',los:40,k:.84},s));
 let w=0;for(let i=0;i<400;i++){const d=new Drive(25);let f=0;for(;;){const r=d.gain(play({kind:'run',los:d.los,k:.84},s).x);if(r=='first'&&++f>1||r=='td'){w++;break}if(r=='downs'||r=='safety')break}}console.log(' two first downs in one go:',(w/4).toFixed(0)+'%')}
