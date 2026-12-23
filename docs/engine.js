/* engine.js: the football itself.
   Play  = the simulation of ONE play. It knows nothing about the page, so it can be tested without a browser.
   Field = draws a Play on a <canvas>.
   All distances are yards. x runs from 0 (own goal line) to 100 (the goal line you attack), y from 0 to 24. */
const H=24,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

class Play{
  /* o.kind 'run' | 'pass' | 'open';  o.k = defender speed (1 = normal);  o.call = 'run' | 'pass' | 'blitz' (defense's guess)
     o.bot = the computer plays the offense */
  constructor(o){
    Object.assign(this,{k:1,call:null,bot:false,first:null},o);
    this.t=0;this.live=false;this.done=null;this.ty=12;this.sprint=1.1;this.sprinting=false;this.thrown=null;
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
    let sp=this.caught?6.3:7;if(this.sprinting&&this.sprint>0){sp*=1.3;this.sprint-=dt}
    c.vy=clamp((this.ty-c.y)*5,-6.4,6.4);c.vx=sp*(1-.32*Math.abs(c.vy)/6.4);c.x+=c.vx*dt;c.y+=c.vy*dt;
  }
  think(){ // the computer's running brain: steer to the emptiest lane ahead
    const c=this.car;let best=-9;for(let y=2;y<=22;y+=2){let s=-Math.abs(y-c.y)*.42;for(const d of this.pl)if(d.s=='d'&&d.x>c.x-1&&d.x<c.x+9)s-=Math.max(0,3-Math.abs(d.y-y))*(1.4-(d.x-c.x)/9);if(s>best){best=s;this.ty=y}}
  }
  defend(dt){
    const c=this.car,run=this.isRunning();
    for(const d of this.pl){
      if(d.s=='o'){if(d!=c&&this.caught&&d.route)this.routeStep(d,dt);continue}
      const f=this.free[d.id]??(this.caught?0:1),b=this.by?.[d.id]&&this.g(this.by[d.id]);
      if(b&&this.t<f&&b!=c){ // still blocked: he leans toward the ball, the blocker stays in his way
        const side=Math.sign(d.hy-this.hole)||1;d.id[0]=='D'&&this.kind=='run'?this.move(d,d.hx+1.1,this.hole+side*Math.max(2.3,Math.abs(d.hy-this.hole)),this.t>.2?2.1:0,dt):this.move(d,c.x,c.y,this.t>.2?1:0,dt);const g=Math.atan2(c.y-d.y,c.x-d.x);this.move(b,d.x+Math.cos(g)*1.05,d.y+Math.sin(g)*1.05,5.5,dt);
      }else if(this.t>=f){if(this.kind=='open'&&!d.on){if(c.x<d.x-8)continue;d.on=1}const sp=(d.sp||{D:4.8,L:this.caught?6:5.1,C:this.caught?7.5:6,S:this.caught?7.7:5.6}[d.id[0]])*this.k;this.chase(d,sp,dt);if(b)b.vx=b.vy=0}
      if(run&&!(this.t<this.grace)&&dist(d,c)<(b&&this.t<f?.28:1.05)&&(this.by1=d.id+(b&&this.t<f?'*':'')))return this.end('tackle');
    }
  }
  passStep(dt){
    const t=this.t,q=this.g('QB'),th=this.thrown;
    if(t>.22&&this.car.id=='C')this.car=q;
    if(t<1.2)this.move(q,this.los-6.6,12,3.4,dt);
    const rb=this.g('RB');this.move(rb,this.los-5.2,14.6,2,dt);this.move(this.g('TE'),this.los-1.6,18,2,dt);
    for(const r of this.rec){this.routeStep(r,dt);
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
      const [i,m]=near<1?[.17,.72]:near<2?[.03,.33]:[0,.05];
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

const POS={QB:'QB',RB:'RB',WR:'WR',TE:'TE',C:'C',LG:'G',RG:'G',LT:'T',RT:'T',DL:'DL',LB:'LB',CB:'CB',S:'S'};
class Field{
  constructor(cv){this.cv=cv;this.c=cv.getContext('2d');this.cam=0;this.bits=[];this.V=34;this.off='k';this.A='#d50a0a';this.B='#1b2f86';this.names=['KITES','RHINOS']}
  size(){const r=this.cv.clientWidth||600;if(this.fill)this.V=r/(this.cv.clientHeight||400)*H;else this.V=r<500?27:34;const d=Math.min(2,devicePixelRatio||1);if(this.w!=r||this.d!=d){this.w=r;this.d=d;this.cv.width=r*d;this.cv.height=r*H/this.V*d}this.s=r/this.V}
  world(e){const b=this.cv.getBoundingClientRect();return{x:(e.clientX-b.left)/b.width*this.V+this.cam,y:(e.clientY-b.top)/b.height*H}}
  look(x,snap){const t=clamp(x-(this.V<30?8.5:11),-9,110-this.V);this.cam=snap?t:this.cam+(t-this.cam)*.09}
  draw(p,o={}){
    this.size();const{c,s,cam}=this,K=this.off=='k',A=K?this.A:this.B,B=K?this.B:this.A,[NA,NB]=K?this.names:[this.names[1],this.names[0]],X=x=>(x-cam)*s;
    c.setTransform(this.d,0,0,this.d,0,0);const w=this.w,h=H*s;c.fillStyle='#17593a';c.fillRect(0,0,w,h);
    c.fillStyle='#1b6341';for(let x=0;x<100;x+=10)c.fillRect(X(x),0,5*s,h);
    c.fillStyle=A;c.fillRect(X(-10),0,10*s,h);c.fillStyle=B;c.fillRect(X(100),0,10*s,h);
    c.save();c.fillStyle='#fff';c.font=`${3.6*s}px Anton,Impact,sans-serif`;c.textAlign='center';c.textBaseline='middle';
    for(const[x,t,r]of[[-5,NA,-1],[105,NB,1]]){c.save();c.translate(X(x),h/2);c.rotate(r*Math.PI/2);c.fillText(t,0,0,20*s);c.restore()}c.restore();
    c.strokeStyle='#ffffffb0';c.lineWidth=Math.max(1,.12*s);c.beginPath();for(let x=0;x<=100;x+=5){c.moveTo(X(x),0);c.lineTo(X(x),h)}c.stroke();
    c.beginPath();for(let x=1;x<100;x++)if(x%5){const q=X(x);if(q<0||q>w)continue;c.moveTo(q,8*s);c.lineTo(q,8.6*s);c.moveTo(q,15.4*s);c.lineTo(q,16*s)}c.stroke();
    c.lineWidth=.45*s;c.strokeStyle='#fff';c.beginPath();for(const x of[0,100]){c.moveTo(X(x),0);c.lineTo(X(x),h)}c.stroke();
    c.font=`${Math.max(13,1.7*s)}px Anton,Impact,sans-serif`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#ffffffd9';
    for(let x=10;x<100;x+=10)c.fillText(x>50?100-x:x,X(x),h-.7*s);
    if(o.los!=null){c.fillStyle='#5fb8ff';c.fillRect(X(o.los)-.17*s,0,.34*s,h)}
    if(o.first!=null&&o.first<100){c.fillStyle='#ffc62f';c.fillRect(X(o.first)-.17*s,0,.34*s,h)}
    if(!p)return this.confetti();
    if(o.routes&&p.rec&&!p.thrown){c.strokeStyle='#ffffffc0';c.setLineDash([.5*s,.6*s]);c.lineWidth=.2*s;for(const r of p.rec){c.beginPath();c.moveTo(X(r.x),r.y*s);r.route.slice(r.ri).forEach(q=>c.lineTo(X(q.x),q.y*s));c.stroke()}c.setLineDash([])}
    /* players are tracking dots, the way TV and coaches show them: team colour, position letters, a trail behind whoever matters */
    for(const q of p.pl){const hot=q==p.car&&p.isRunning()||q.route&&p.live&&!p.caught;if(!p.live||!hot){if(!p.done)q.tr=null;if(!q.tr)continue}else{(q.tr=q.tr||[]).push([q.x,q.y]);if(q.tr.length>46)q.tr.shift()}
      c.lineCap='round';for(let i=1;i<q.tr.length;i++){c.strokeStyle=q.s=='o'?A:B;c.globalAlpha=i/q.tr.length*.75;c.lineWidth=(.25+i/q.tr.length*.75)*s;c.beginPath();c.moveTo(X(q.tr[i-1][0]),q.tr[i-1][1]*s);c.lineTo(X(q.tr[i][0]),q.tr[i][1]*s);c.stroke()}c.globalAlpha=1;c.lineCap='butt'}
    for(const q of p.pl){const a=q.s=='o',x=X(q.x),y=q.y*s,r=.95*s;if(x<-2*s||x>w+2*s)continue;c.fillStyle='#0005';c.beginPath();c.arc(x+.12*s,y+.22*s,r,0,7);c.fill();c.fillStyle=a?A:B;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=Math.max(1.2,.13*s);c.stroke();
      const n=POS[q.id.replace(/\d/g,'')];if(n&&s>13&&!o.hide){c.fillStyle='#fff';c.font=`700 ${.92*s}px "Barlow Condensed",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(n,x,y+.05*s)}}
    const tag=(x,y,t,bg='#10261a',fg='#fff')=>{c.font=`800 ${Math.max(13,1.15*s)}px Barlow,sans-serif`;const tw=c.measureText(t).width+10,th=Math.max(18,1.6*s),px=clamp(X(x)-tw/2,2,w-tw-2),py=clamp(y*s-1.5*s-th,2,h-th-2);c.fillStyle=bg;c.beginPath();c.roundRect(px,py,tw,th,4);c.fill();c.fillStyle=fg;c.textAlign='left';c.textBaseline='middle';c.fillText(t,px+5,py+th/2+1)};
    if(p.kind=='pass'&&!p.bot&&!p.caught&&!p.done&&p.rec)for(const r of p.rec){const n=p.open(r),col=!p.live?'#ffc62f':n>2?'#ffc62f':'#ffffff90';c.strokeStyle=col;c.lineWidth=(n>2?.32:.16)*s;c.beginPath();c.arc(X(r.x),r.y*s,1.7*s,0,7);c.stroke();tag(r.x,r.y,p.live&&n>2?r.n+' open':r.n,p.live&&n>2?'#ffc62f':'#10261a',p.live&&n>2?'#10261a':'#fff')}
    if(!p.bot&&(p.isRunning()||(p.kind!='pass'&&!p.live&&!p.done)||p.caught)&&!o.quiet){const r=p.kind=='run'&&!p.isRunning()?p.g('RB'):p.car;tag(r.x,r.y,'You','#ffc62f','#10261a')}
    (o.tags||[]).forEach(([q,t])=>tag(q.x,q.y,t,'#ffc62f','#10261a'));
    const b=p.ball;c.fillStyle='#0005';c.beginPath();c.ellipse(X(b.x),(b.y+.5)*s,.6*s,.3*s,0,0,7);c.fill();
    const z=1+b.z*.22;c.save();c.translate(X(b.x),(b.y-b.z*1.1)*s);if(p.thrown&&!p.caught)c.rotate(Math.atan2(p.thrown.y1-p.thrown.y0,p.thrown.x1-p.thrown.x0));const L=.95*s*z,M=.55*s*z;c.fillStyle='#7a3b1c';c.strokeStyle='#fff';c.lineWidth=.1*s;c.beginPath();c.moveTo(-L,0);c.quadraticCurveTo(0,-M*2,L,0);c.quadraticCurveTo(0,M*2,-L,0);c.fill();c.stroke();c.beginPath();c.moveTo(-.3*L,0);c.lineTo(.3*L,0);c.stroke();c.restore();
    if(o.flag){c.fillStyle='#ffc62f';c.save();c.translate(X(o.flag.x),o.flag.y*s);c.rotate(.4);c.fillRect(-.8*s,-.5*s,1.6*s,1.1*s);c.restore()}
    this.confetti();
  }
  party(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;for(let i=0;i<90;i++)this.bits.push({x:rnd(0,1),y:rnd(-.6,0),v:rnd(.006,.014),c:['#d50a0a','#ffc62f','#fff','#5fb8ff'][i%4],r:rnd(0,6)})}
  confetti(){const c=this.c,h=H*this.s;for(const b of this.bits){b.y+=b.v;b.r+=.12;c.save();c.translate(b.x*this.w,b.y*h);c.rotate(b.r);c.fillStyle=b.c;c.fillRect(-4,-6,8,12);c.restore()}this.bits=this.bits.filter(b=>b.y<1.05)}
  /* the kicking view: standing behind the kicker, looking at the posts */
  kick(k){
    this.size();const c=this.c,w=this.w,h=H*this.s;c.setTransform(this.d,0,0,this.d,0,0);
    let g=c.createLinearGradient(0,0,0,h*.62);g.addColorStop(0,'#8fd0f5');g.addColorStop(1,'#e4f5fd');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#3a6ea8';c.fillRect(0,h*.5,w,h*.13);for(let i=0;i<w/9;i++){c.fillStyle=['#d50a0a','#fff','#ffc62f','#1b2f86','#f7b58f'][i*7%5];c.beginPath();c.arc(i*9+4,h*(.53+(i*13%7)*.011),3.4,0,7);c.fill()}
    c.fillStyle='#17593a';c.fillRect(0,h*.62,w,h);c.strokeStyle='#fff9';c.lineWidth=2;for(const y of[.65,.7,.78,.9]){c.beginPath();c.moveTo(0,h*y);c.lineTo(w,h*y);c.stroke()}
    const pw=k.w*w*.42,cx=w/2,by=h*.42;c.lineCap='round';c.strokeStyle='#ffc62f';c.lineWidth=Math.max(5,w*.011);c.beginPath();c.moveTo(cx,h*.64);c.lineTo(cx,by);c.moveTo(cx-pw,h*.08);c.lineTo(cx-pw,by);c.lineTo(cx+pw,by);c.lineTo(cx+pw,h*.08);c.stroke();c.lineCap='butt';
    const y0=h*.86,ax=cx+k.a*w*.42;if(k.u==null){c.strokeStyle='#10261a';c.lineWidth=4;c.setLineDash([2,9]);c.lineCap='round';c.beginPath();c.moveTo(cx,y0-14);c.lineTo(ax,h*.3);c.stroke();c.setLineDash([]);c.lineCap='butt';c.fillStyle='#10261a';c.beginPath();c.arc(ax,h*.3,9,0,7);c.fill()}
    const u=k.u||0,bx=cx+(ax-cx)*u,yy=y0+(h*.26-y0)*u-Math.sin(u*Math.PI)*h*.14,z=1-.62*u;c.save();c.translate(bx,yy);c.rotate(u*14);const R=Math.max(15,w*.032)*z;c.fillStyle='#8b431f';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.ellipse(0,0,R*.62,R,0,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(0,-R*.35);c.lineTo(0,R*.35);c.stroke();c.restore();
    this.confetti();
  }
}
if(typeof module!='undefined')module.exports={Play,Drive};
