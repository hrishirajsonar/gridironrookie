/* engine.js: the football itself.
   Play  = the simulation of ONE play. It knows nothing about the page, so it can be tested without a browser.
   Drive = the rule of downs. (Drawing lives in field.js.)
   All distances are yards. x runs from 0 (own goal line) to 100 (the goal line you attack), y from 0 to 24. */
const H=24,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

class Play{
  /* o.kind 'run' | 'pass' | 'open';  o.k = defender speed (1 = normal);  o.call = 'run' | 'pass' | 'blitz' (defense's guess)
     o.bot = the computer plays the offense */
  constructor(o){
    Object.assign(this,{k:1,call:null,bot:false,first:null},o);
    this.t=0;this.live=false;this.done=null;this.ty=12;this.thrown=null;this.cuts=3;this.cut=0;this.grip=null;this.broke=0;this.fast=0; // cuts = sidesteps left, grip = being held right now
    const L=this.los,P=(id,s,x,y)=>({id,s,x:L+x,y,vx:0,vy:0,hx:L+x,hy:y});
    if(this.kind=='open'){
      this.pl=[P('RB','o',0,12),...this.spots.map(([x,y],i)=>Object.assign(P('D'+i,'d',x-L,y),{sp:4.7}))];
      this.car=this.pl[0];this.ty=12;
    }else{
      const spread=this.kind=='pass'||this.disguise;
      this.pl=[...[7.6,9.8,12,14.2,16.4].map((y,i)=>P(['LT','LG','C','RG','RT'][i],'o',-1.1,y)),P('TE','o',-1.2,18.6),
        P('WR1','o',-.9,2),P('WR3','o',-1.6,spread?5:20.8),P('WR2','o',-.9,22.4),P('QB','o',spread?-5.2:-2.4,12),P('RB','o',-6.6,spread?14.6:12.4),
        ...[7.4,10.6,13.4,16.8].map((y,i)=>P('DL'+i,'d',1.2,y)),...[8,12,16.2].map((y,i)=>P('LB'+i,'d',this.call=='run'?3.6:5,y)),
        P('CB1','d',5,2.2),P('CB2','d',5,21.8),P('S1','d',this.call=='run'?8:11,7),P('S2','d',this.call=='pass'?13:11,17)];
      this.car=this.g('C');
    }
    this.ball={x:this.car.x+.5,y:this.car.y,z:0};
    if(this.kind=='pass')this.setRoutes();
    this.setBlocks();
  }
  g(id){return this.pl.find(p=>p.id==id)}
  setRoutes(){
    const R={go:[[22,0]],slant:[[3,0],[10,6]],out:[[8,0],[8.5,-3.4]],curl:[[9,0],[6.6,.8]],post:[[9,0],[20,6]],cross:[[4,0],[7,13]]};
    const pick=a=>a[Math.random()*a.length|0],use={WR1:pick(['go','slant','curl','post']),WR3:pick(['slant','cross','curl']),WR2:pick(['go','out','curl','slant'])};
    this.rec=['WR1','WR3','WR2'].map((id,n)=>{const p=this.g(id),up=p.y>12?-1:1;p.n=n+1;
      p.route=R[use[id]].map(([x,y])=>({x:Math.min(108,this.los+x),y:clamp(p.hy+y*up*(use[id]=='out'?1:1),1.2,H-1.2)}));p.ri=0;return p});
    const slow=this.call=='pass'?-.22:this.call=='run'?.28:this.call=='blitz'?.16:0;
    this.cov={WR1:'CB1',WR2:'CB2',WR3:'LB0'};this.lag={};for(const r in this.cov)this.lag[r]=clamp(rnd(.05,.8)+slow,.05,1.3);
  }
  setBlocks(){
    this.free={};const f=(id,a,b)=>this.free[id]=rnd(a,b);
    if(this.kind=='open')return this.pl.slice(1).forEach(d=>this.free[d.id]=0);
    const m=this.call=='run'?.55:this.call=='pass'?1.3:this.call=='blitz'?.75:1,ps=this.kind=='pass';
    [0,1,2,3].forEach(i=>ps?f('DL'+i,2.5*m,4.4*m):f('DL'+i,1.75*m,3.6*m));
    this.by={DL0:'LT',DL1:'LG',DL2:'RG',DL3:'RT',LB1:'C',LB2:'TE'};
    if(ps){this.by={DL0:'LT',DL1:'LG',DL2:'RG',DL3:'RT'};this.rush=this.call=='blitz'?['LB1','LB2']:[];this.rush.forEach(id=>f(id,.2,.5))}
    else{const o=[-1.9,0,1.9][Math.random()*3|0];this.hole=12+o;f('LB1',1.8*m,3.4*m);f('LB2',1.7*m,3.4*m);this.free.LB0=this.call=='run'?.35:this.call=='blitz'?.1:rnd(1.2,2.7);
      this.by.CB1='WR1';this.by.CB2='WR2';f('CB1',1.6,3);f('CB2',1.6,3);this.free.S1=this.call=='run'?.3:rnd(.9,1.7);this.free.S2=this.call=='run'?.4:rnd(.9,1.7)}
  }
  snap(){if(!this.live&&!this.done){this.live=true;this.t=0}}
  open(r){return Math.min(...this.pl.filter(p=>p.s=='d').map(d=>dist(d,r)))}
  end(type,x=this.car.x){if(!this.done){this.done={type,x:clamp(x,-10,100),t:this.t};this.live=false}}
  move(p,x,y,sp,dt){const d=Math.hypot(x-p.x,y-p.y);if(d<.05){p.vx=p.vy=0;return}const s=Math.min(sp,d/dt);p.vx=(x-p.x)/d*s;p.vy=(y-p.y)/d*s;p.x+=p.vx*dt;p.y+=p.vy*dt}
  chase(d,sp,dt){const c=this.car,l=clamp(dist(d,c)/(sp+4),0,this.caught?1.8:.75);this.move(d,c.x+c.vx*l,c.y+c.vy*l,sp,dt)}
  throwTo(n){
    if(this.kind!='pass'||!this.live||this.thrown||this.t<.7)return;const r=this.rec[n],q=this.g('QB'),T=dist(q,r)/21+.3;
    /* lead the receiver: aim where he will be, not where he is */
    const g={x:r.x,y:r.y,vx:r.vx,vy:r.vy,ri:r.ri,route:r.route};for(let i=0;i<T*30;i++)this.routeStep(g,1/30);
    this.thrown={r,T,t:0,x0:q.x,y0:q.y,x1:g.x,y1:g.y};
  }
  /* where a receiver will be when a ball thrown now would reach him */
  lead(r,T){const g={x:r.x,y:r.y,vx:r.vx,vy:r.vy,ri:r.ri,route:r.route};for(let i=0;i<T*30;i++)this.routeStep(g,1/30);return g}
  /* which catcher a throw to this spot is for, and where it will really land: near enough to a friend, it finds him */
  aimAt(x,y){const q=this.g('QB');let b=null;for(const r of this.rec){const g=this.lead(r,dist(q,r)/21+.3),d=Math.min(dist(g,{x,y}),dist(r,{x,y}));if(!b||d<b.d)b={r,g,d}}
    return b.d<4.2?{r:b.r,x:b.g.x,y:b.g.y}:{r:b.r,x:clamp(x,q.x+2,107),y:clamp(y,1,H-1),wild:1}}
  throwAt(x,y){if(this.kind!='pass'||!this.live||this.thrown||this.t<.35)return;const q=this.g('QB'),a=this.aimAt(x,y);this.thrown={r:a.r,T:Math.hypot(a.x-q.x,a.y-q.y)/21+.3,t:0,x0:q.x,y0:q.y,x1:a.x,y1:a.y,wild:a.wild}}
  routeStep(p,dt){const w=p.route[p.ri];if(!w){p.vx=p.vy=0;return}this.move(p,w.x,w.y,7,dt);if(Math.hypot(w.x-p.x,w.y-p.y)<.2)p.ri++}
  step(dt){
    if(!this.live)return;this.t+=dt;const t=this.t,c=this.car;
    if(this.kind=='pass'&&!this.caught)this.passStep(dt);
    else{
      if(this.kind=='run'&&t<.75){ // snap, then hand-off: the runner isn't yours yet
        const q=this.g('QB'),r=this.g('RB');if(t>.22)this.car=q;if(t>.6&&this.car!=r){this.car=r;this.ty=r.y}
        this.move(r,this.los-4.2,12.2,6,dt);
      }else this.carry(dt);
      this.defend(dt);
    }
    const b=this.ball;if(!this.thrown||this.caught){b.x=this.car.x+.55;b.y=this.car.y+.3;b.z=0}
    if(this.done)return;
    if(this.car.x>=100&&this.isRunning())return this.end('td',100);
    if(this.isRunning()&&(this.car.y<.3||this.car.y>H-.3))return this.end('oob');
    if(t>25)this.end('tackle');
  }
  isRunning(){return this.kind=='open'||this.caught||this.kind=='run'&&this.t>=.75}
  carry(dt){
    const c=this.car;if(this.bot)this.think();
    if(this.grip){const g=this.grip;g.t+=dt;c.vx=1.5;c.vy=0;c.x+=c.vx*dt;if(g.t>1.35)this.end('tackle');return}
    let sp=(this.caught?6.6:7)*(this.fast>this.t?1.3:1);if(this.cut>0){this.cut-=dt;c.vx=sp*.9;c.vy=this.dir*11;c.x+=c.vx*dt;c.y=clamp(c.y+c.vy*dt,.5,H-.5);return}
    c.vy=clamp((this.ty-c.y)*5,-6.4,6.4);c.vx=sp*(1-.32*Math.abs(c.vy)/6.4);c.x+=c.vx*dt;c.y+=c.vy*dt;
  }
  /* one button does two things, like the old consoles: sidestep when you're free, fight when you're held */
  tap(y){if(!this.live||!this.isRunning())return;const c=this.car;
    if(this.grip){const g=this.grip;if(++g.n>=g.need){g.ds.forEach(d=>{d.stun=this.t+1.5;d.x-=.9});this.grip=null;this.broke++;this.fast=this.t+.7;return'free'}return'fight'}
    if(y!=null)this.ty=y;if(this.cuts<1||this.cut>0)return;
    const n=this.pl.filter(d=>d.s=='d'&&!(d.stun>this.t)).sort((a,b)=>dist(a,c)-dist(b,c))[0];
    this.dir=y!=null&&Math.abs(y-c.y)>1.2?Math.sign(y-c.y):n&&n.y>c.y?-1:1;if(c.y<3)this.dir=1;if(c.y>H-3)this.dir=-1;this.cuts--;this.cut=.3;this.ty=clamp(c.y+this.dir*3.4,1,H-1);return'cut'}
  /* a defender has hands on you. You get a second or so to break loose; more hands make it harder */
  touch(d){if(this.cut>0||d.stun>this.t)return;if(this.bot||this.broke>1){this.by1=d.id;return this.end('tackle')}
    if(!this.grip)this.grip={ds:[d],need:4+this.broke*2,n:0,t:0};else if(!this.grip.ds.includes(d)){this.grip.ds.push(d);this.grip.need+=2}}
  think(){ // the computer's running brain: steer to the emptiest lane ahead
    const c=this.car;let best=-9;for(let y=2;y<=22;y+=2){let s=-Math.abs(y-c.y)*.42;for(const d of this.pl)if(d.s=='d'&&d.x>c.x-1&&d.x<c.x+9)s-=Math.max(0,3-Math.abs(d.y-y))*(1.4-(d.x-c.x)/9);if(s>best){best=s;this.ty=y}}
  }
  defend(dt){
    const c=this.car,run=this.isRunning();
    for(const d of this.pl){
      if(d.s=='o'){if(d!=c&&this.caught&&d.route)this.routeStep(d,dt);continue}
      if(d.stun>this.t){d.vx=d.vy=0;continue}if(this.grip?.ds.includes(d)){d.x=c.x+(d.x<c.x?-.7:.7);d.y+=(c.y-d.y)*.3;continue}
      const f=this.free[d.id]??(this.caught?0:1),b=this.by?.[d.id]&&this.g(this.by[d.id]);
      if(b&&this.t<f&&b!=c){ // still blocked: he leans toward the ball, the blocker stays in his way
        const side=Math.sign(d.hy-this.hole)||1;d.id[0]=='D'&&this.kind=='run'?this.move(d,d.hx+1.1,this.hole+side*Math.max(2.3,Math.abs(d.hy-this.hole)),this.t>.2?2.1:0,dt):this.move(d,c.x,c.y,this.t>.2?1:0,dt);const g=Math.atan2(c.y-d.y,c.x-d.x);this.move(b,d.x+Math.cos(g)*1.05,d.y+Math.sin(g)*1.05,5.5,dt);
      }else if(this.t>=f){if(this.kind=='open'&&!d.on){if(c.x<d.x-8)continue;d.on=1}const sp=(d.sp||{D:4.8,L:this.caught?6:5.1,C:this.caught?7.5:6,S:this.caught?7.7:5.6}[d.id[0]])*this.k;this.chase(d,sp,dt);if(b)b.vx=b.vy=0}
      if(run&&!(this.t<this.grace)&&dist(d,c)<(b&&this.t<f?.28:.95)){this.touch(d);if(this.done)return}
    }
  }
  passStep(dt){
    const t=this.t,q=this.g('QB'),th=this.thrown;
    if(t>.22&&this.car.id=='C')this.car=q;
    if(t<1.2)this.move(q,this.los-6.6,12,3.4,dt);
    const rb=this.g('RB');this.move(rb,this.los-5.2,14.6,2,dt);this.move(this.g('TE'),this.los-1.6,18,2,dt);
    for(const r of this.rec){if(th?.wild&&th.r==r)this.move(r,th.x1,th.y1,7.6,dt);else this.routeStep(r,dt);
      const d=this.g(this.cov[r.id]);(r.h=r.h||[]).push({x:r.x,y:r.y,t});const old=r.h.find(h=>h.t>=t-this.lag[r.id])||r.h[0];
      if(!th||th.t<.25)this.move(d,old.x+1,old.y+(r.y>12?-.7:.7),7.1*this.k,dt)}
    const deep=Math.max(...this.rec.map(r=>r.x));
    if(!th){this.move(this.g('S1'),Math.max(this.los+10,deep+2.5),7,6.6,dt);this.move(this.g('S2'),Math.max(this.los+10,deep+2.5),17,6.6,dt)}
    for(const id of['LB1','LB2'])if(!this.rush.includes(id)&&!th)this.move(this.g(id),this.los+6,id=='LB1'?10.5:15.5,3,dt);
    for(const id of['DL0','DL1','DL2','DL3',...this.rush]){const d=this.g(id),b=this.by[id]&&this.g(this.by[id]);
      if(t<this.free[id]&&b){this.move(d,q.x+3,q.y+(d.hy-12)*.8,1.1,dt);this.move(b,d.x-1.05,d.y+(12-d.y)*.06,5,dt)}
      else if(t>=this.free[id]){this.move(d,q.x,q.y,5.4*this.k,dt);if(!th&&dist(d,q)<1.05)return this.end('sack',q.x)}}
    if(this.bot&&!th&&t>1.5){const o=this.rec.map(r=>this.open(r)),m=Math.max(...o);if(m>2.6||t>2.9)this.throwTo(o.indexOf(m))}
    if(!th)return;
    th.t+=dt;const u=clamp(th.t/th.T,0,1);Object.assign(this.ball,{x:th.x0+(th.x1-th.x0)*u,y:th.y0+(th.y1-th.y0)*u,z:4*u*(1-u)*Math.min(3.4,th.T*2.4)});
    if(th.t>.25)for(const d of this.pl)if(d.s=='d'&&d.id[0]!='D'&&Math.hypot(d.x-th.x1,d.y-th.y1)<9)this.move(d,th.x1+1.3,th.y1,4.6*this.k,dt);
    if(u>=1){const p=this.ball,near=Math.min(...this.pl.filter(d=>d.s=='d').map(d=>dist(d,p))),r=Math.random();this.near=near;
      const [i,m]=dist(th.r,p)>2.4?[near<1.3?.3:0,1]:near<.9?[.12,.5]:near<1.8?[.02,.2]:[0,.02];
      if(r<i)return this.end('int',th.x1);if(r<m)return this.end('inc',this.los);
      this.caught=true;this.grace=t+.4;this.car=th.r;th.r.x=th.x1;th.r.y=th.y1;this.ty=th.r.y;this.free={};this.by={};
      for(const d of this.pl)if(d.s=='d')this.free[d.id]=t+(d.id[0]=='D'?.5:.12);
      if(th.x1>=100)this.end('td',100)}
  }
}
/* where does the ball go next? The rule of downs, in one place. */
class Drive{
  constructor(los){this.los=los;this.down=1;this.first=Math.min(100,los+10)}
  get togo(){return Math.max(1,Math.round(this.first-this.los))}
  get label(){return['1st','2nd','3rd','4th'][this.down-1]+' & '+(this.first>=100?'Goal':this.togo)}
  /* returns 'td' | 'safety' | 'first' | 'next' | 'downs' */
  gain(x){this.los=clamp(x,0,100);if(x>=100)return'td';if(x<=0)return'safety';this.los=clamp(Math.round(x),1,99);
    if(this.los>=this.first){this.down=1;this.first=Math.min(100,this.los+10);return'first'}
    if(this.down==4)return'downs';this.down++;return'next'}
}
const spot=x=>x==50?'midfield':x<50?`own ${x}`:`Rhinos’ ${100-x}`;
if(typeof module!='undefined')module.exports={Play,Drive};
