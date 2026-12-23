// Plays thousands of plays without a browser to check the game is fair. Run: node tune.js
const{Play,Drive}=require('./docs/engine.js');
const sim=(o,n=1500)=>{const r={},g=[];let T=0;for(let i=0;i<n;i++){const p=new Play({los:40,bot:true,...o});p.snap();while(!p.done)p.step(1/60);r[p.done.type]=(r[p.done.type]||0)+1;g.push(p.done.x-40);T+=p.done.t}
g.sort((a,b)=>a-b);const pc=q=>g[n*q|0].toFixed(1);return`avg ${(g.reduce((a,b)=>a+b)/n).toFixed(1)}  p10 ${pc(.1)} p50 ${pc(.5)} p90 ${pc(.9)}  ${Object.entries(r).map(([k,v])=>k+' '+(v/n*100).toFixed(0)+'%').join(' ')} ${(T/n).toFixed(1)}s`};
for(const kind of['run','pass'])for(const call of[null,'run','pass','blitz'])console.log(kind,'vs',call,'|',sim({kind,call}));
class Lazy extends Play{think(){}};{const n=1000;let s=0;for(let i=0;i<n;i++){const p=new Lazy({los:40,kind:'run',bot:true});p.snap();while(!p.done)p.step(1/60);s+=p.done.x-40}console.log('runner who never steers: avg',(s/n).toFixed(1))}
let w=0;for(let i=0;i<500;i++){let los=60,k=0;while(k<30){const p=new Play({kind:'open',los,bot:true,spots:[[10,7],[17,16],[25,10],[33,14]].map(([x,y])=>[60+x,y]).filter(q=>q[0]>los+4)});p.snap();while(!p.done)p.step(1/60);k++;if(p.done.type=='td')break;los=Math.min(96,p.done.x)}w+=k}console.log('open field tries to score',w/500);
class Sprinter extends Play{think(){super.think();this.sprinting=this.car.x>this.los-1}}
for(const k of[1,.9,.8]){const n=1500,g=[];for(let i=0;i<n;i++){const p=new Sprinter({los:40,kind:'run',bot:true,k});p.snap();while(!p.done)p.step(1/60);g.push(p.done.x-40)}g.sort((a,b)=>a-b);console.log(`run with sprint, defender speed ${k}: avg ${(g.reduce((a,b)=>a+b)/n).toFixed(1)} p10 ${g[n*.1|0].toFixed(1)} p50 ${g[n>>1].toFixed(1)} p90 ${g[n*.9|0].toFixed(1)}`)}
