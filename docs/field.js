/* field.js: draws the games. Pixel players on a field seen from the side, the way the classic football games looked.
   The players are typed out below, one letter per pixel, so you can redraw them in a text editor. */
const POS={QB:'QB',RB:'RB',WR:'WR',TE:'TE',C:'C',LG:'G',RG:'G',LT:'T',RT:'T',DL:'DL',LB:'LB',CB:'CB',S:'S'};
/* H helmet  h shine  m face mask  S skin  J shirt  j shirt in shadow  N number  P trousers  p trousers in shadow  G glove  K shoe */
const HEAD=['....HHHHH.....','...HhhHHHH....','...HhHHHHHm...','...HHHHSSmm...','...HHHHSSSm...','....HHHHmm....'];
const TORSO={a:['..JJJJJJJ.....','.JJJJJJJJJ....','.JJJNNNJJJS...','.SJJNNNJjSG...','.SSJJJJJj.....','..GJJJJj......'],b:['..JJJJJJJ.....','.JJJJJJJJJ....','.jJJNNNJJJ....','.jSSNNNJJJS...','..JSGJJjJSG...','..JJJJJj......'],
up:['..JJJJJJJSS...','.JJJJJJJJSS...','.JJJNNNJJ.....','.SJJNNNJj.....','.SSJJJJJj.....','..GJJJJj......']};
const LEGS={a:['...PPPPPP.....','..PPPPPPPP....','.PPPp..PPPP...','.PPp.....PPS..','KSS.......SS..','KK........KKK.'],b:['...PPPPPP.....','...PPPPPP.....','...PPpPPP.....','....PPpPP.....','....SS.SS.....','....KKKKKK....'],c:['...PPPPPP.....','..PPPPPPP.....','..PPPp.PPP....','.PPPp...PPp...','.SS......SS...','.KKK.....KKK..'],s:['...PPPPPP.....','...PPPPPP.....','..PPPp.PPP....','..PPp...PPp...','..SS....SS....','..KKK...KKK...'],k:['...PPPPPP.....','...PPPPPPPP...','...PPp.PPPPSK.','...PPp....SSK.','...SS.........','...KKK........']};
const LOW=['..............','..............','..............','..............','..............','......HHHHH...','.....HhhHHHH..','..JJJHhHHHHHm.','.JJJJHHHHSSmm.','.JJNNJHHHSSm..','PPJNNJJJHHmm..','PPPPJJJJ..S...','PPPPPPJJ..S...','.PPPPPP...S...','..PPpPPp..G...','.SS...SS......','.KKK..KKK.....','..............'];
const POSES={r0:[...HEAD,...TORSO.a,...LEGS.a],r1:[...HEAD,...TORSO.a,...LEGS.b],r2:[...HEAD,...TORSO.b,...LEGS.c],r3:[...HEAD,...TORSO.b,...LEGS.b],stand:[...HEAD,...TORSO.b,...LEGS.s],up:[...HEAD,...TORSO.up,...LEGS.s],kick:[...HEAD,...TORSO.b,...LEGS.k],low:LOW};
POSES.up[3]='...HHHHSSmmSS.';POSES.up[4]='...HHHHSSSmSS.';POSES.up[2]='...HhHHHHHm.GG';
const SKIN=['#8d5a3b','#c98d63','#e8b48c','#5f3a25'],made={};
const shade=(h,k)=>{const n=parseInt(h.length<5?h.slice(1).replace(/./g,'$&$&'):h.slice(1),16);return`rgb(${[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,v*k+(k>1?30:0)))|0)})`};
/* one pose in one colour, with a dark outline so it reads on grass. Made once, then reused */
const sprite=(pose,col,skin=0)=>{const key=pose+col+skin;if(made[key])return made[key];const o=document.createElement('canvas');o.width=16;o.height=20;const x=o.getContext('2d'),m=POSES[pose],C={H:'#f4f6fa',h:'#ffffff',m:'#8f9bb0',S:SKIN[skin],J:col,j:shade(col,.68),N:'#ffffff',P:'#f1f3f7',p:'#b9c2d2',G:'#ffffff',K:'#20242e'};if(col=='#fff'){C.J='#dfe5ee';C.N='#041e42'}C.H=shade(col,1.12);C.h='#ffffffcc';
 const at=(r,c)=>m[r]?.[c]&&m[r][c]!='.';for(let r=-1;r<=18;r++)for(let c=-1;c<=14;c++)if(!at(r,c)&&(at(r-1,c)||at(r+1,c)||at(r,c-1)||at(r,c+1))){x.fillStyle='#0b1018';x.fillRect(c+1,r+1,1,1)}
 m.forEach((row,r)=>[...row].forEach((v,c)=>{if(v!='.'){x.fillStyle=C[v];x.fillRect(c+1,r+1,1,1)}}));return made[key]=o};
/* a strip of crowd, two frames so it can bounce */
const crowd=(A,f,w=240,h=34)=>{const key='c'+A+f+w+h;if(made[key])return made[key];const o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d');x.fillStyle='#0a1326';x.fillRect(0,0,w,h);let q=7;const R1=()=>(q=q*16807%2147483647)/2147483647;for(let r=0;r<h/5+1;r++)for(let i=0;i<w/5;i++){const X=i*5+(r%2)*2,Y=r*5+(R1()<.5?f:0),v=R1();x.fillStyle=v<.5?A:v<.66?'#ffffff':v<.76?'#ffc62f':shade(A,.6);x.fillRect(X,Y+2,4,4);x.fillStyle=SKIN[R1()*4|0];x.fillRect(X+1,Y,2,2);if(R1()<.12&&f){x.fillRect(X-1,Y-1,1,3);x.fillRect(X+4,Y-1,1,3)}}const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#020f24e0');g.addColorStop(1,'#020f2433');x.fillStyle=g;x.fillRect(0,0,w,h);return made[key]=o};

const TOP=4.6; // yards of stand drawn above the field
class Field{
  constructor(cv){this.cv=cv;this.c=cv.getContext('2d');this.cam=0;this.bits=[];this.pops=[];this.V=34;this.off='k';this.A='#d50a0a';this.B='#1b2f86';this.names=['KITES','RHINOS'];this.shake=0}
  size(){const r=this.cv.clientWidth||600;if(this.fill)this.V=r/(this.cv.clientHeight||400)*(H+TOP);else this.V=r<500?25:34;const d=Math.min(2,devicePixelRatio||1);if(this.w!=r||this.d!=d||this.hh!=this.cv.clientHeight){this.w=r;this.d=d;this.hh=this.cv.clientHeight;this.cv.width=r*d;this.cv.height=r*(H+TOP)/this.V*d}this.s=r/this.V}
  world(e){const b=this.cv.getBoundingClientRect();return{x:(e.clientX-b.left)/b.width*this.V+this.cam,y:(e.clientY-b.top)/b.height*(H+TOP)-TOP,px:(e.clientX-b.left)/b.width,py:(e.clientY-b.top)/b.height}}
  look(x,snap){const t=clamp(x-(this.V<30?7.5:11),-9,110-this.V);this.cam=snap?t:this.cam+(t-this.cam)*.09}
  pop(t,x,y,col='#ffc62f'){this.pops.push({t,x,y,col,n:0})}
  man(p,i,pose,col,o={}){const{c,s,cam}=this,z=Math.max(1,Math.round(s*this.d*3.1/18))/this.d,im=sprite(pose,col,i%4),x=(p.x-cam)*s,y=p.y*s,w=16*z,h=20*z;
    c.fillStyle='#0004';c.beginPath();c.ellipse(x,y+.5*s,.95*s,.34*s,0,0,7);c.fill();c.save();c.translate(Math.round(x*this.d)/this.d,Math.round((y+.62*s-(o.z||0))*this.d)/this.d);if(o.down){c.translate(0,-3*z);c.rotate(o.left?-1.5708:1.5708);c.drawImage(im,-w*.5,-h*.5,w,h)}else{if(o.left)c.scale(-1,1);c.drawImage(im,-w/2,-h+z,w,h)}c.restore();return z}
  draw(p,o={}){
    this.size();const{c,s,cam}=this,K=this.off=='k',A=K?this.A:this.B,B=K?this.B:this.A,[NA,NB]=K?this.names:[this.names[1],this.names[0]],X=x=>(x-cam)*s,w=this.w,h=H*s,T=TOP*s,now=performance.now(),loud=this.bits.length>0;
    c.setTransform(this.d,0,0,this.d,0,0);c.imageSmoothingEnabled=false;if(this.shake>.02&&!calmGame){c.translate((Math.random()-.5)*9*this.shake,(Math.random()-.5)*9*this.shake);this.shake*=.85}
    /* stand and boards slide with the camera, a little slower than the grass */
    const im=crowd(this.A,loud?(now/180|0)%2:0),cz=T*.74/34*1;for(let x=-((cam+12)*s*.7%(240*cz));x<w;x+=240*cz)c.drawImage(im,x,0,240*cz+1,34*cz);
    c.fillStyle='#04122b';c.fillRect(0,T*.74,w,T*.26);c.fillStyle=this.A;c.fillRect(0,T*.74,w,Math.max(2,T*.04));c.fillStyle='#fff';c.font=`${T*.16}px Anton,Impact,sans-serif`;c.textBaseline='middle';c.textAlign='left';if(!this.fill)for(let x=-((cam+12)*s%(13*s));x<w;x+=13*s)c.fillText('GRIDIRON  ROOKIE',x,T*.89);
    c.translate(0,T);c.save();c.beginPath();c.rect(0,-T,w,h+T+2);c.clip();
    c.fillStyle='#2a7a45';c.fillRect(0,0,w,h);c.fillStyle='#2f8550';for(let x=0;x<100;x+=10)c.fillRect(X(x),0,5*s,h);
    c.fillStyle='#ffffff0b';const u=s/4;for(let i=0;i<150;i++){const gx=(i*37.7%120)-10,gy=i*13.3%24;c.fillRect(X(gx),gy*s,u*2,u)}
    c.fillStyle=A;c.fillRect(X(-10),0,10*s,h);c.fillStyle=B;c.fillRect(X(100),0,10*s,h);
    c.save();c.fillStyle='#fff';c.font=`${3.6*s}px Anton,Impact,sans-serif`;c.textAlign='center';for(const[x,t,r]of[[-5,NA,-1],[105,NB,1]]){c.save();c.translate(X(x),h/2);c.rotate(r*Math.PI/2);c.fillText(t,0,0,20*s);c.restore()}c.restore();
    c.fillStyle='#ffffffb8';const lw=Math.max(1,.14*s);for(let x=5;x<100;x+=5)c.fillRect(X(x)-lw/2,0,lw,h);for(let x=1;x<100;x++)if(x%5){const q=X(x);if(q>0&&q<w){c.fillRect(q-lw/2,8*s,lw,.6*s);c.fillRect(q-lw/2,15.4*s,lw,.6*s)}}
    c.fillStyle='#fff';for(const x of[0,100])c.fillRect(X(x)-.25*s,0,.5*s,h);
    c.font=`${Math.max(13,1.9*s)}px Anton,Impact,sans-serif`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#ffffffe0';for(let x=10;x<100;x+=10)c.fillText(x>50?100-x:x,X(x),h-.5*s);
    if(o.los!=null){c.fillStyle='#5fb8ff';c.fillRect(X(o.los)-.17*s,0,.34*s,h)}if(o.first!=null&&o.first<100){c.fillStyle='#ffc62f';c.fillRect(X(o.first)-.17*s,0,.34*s,h)}
    if(!p){c.restore();return this.confetti()}
    if(o.routes&&p.rec&&!p.thrown&&!p.live){c.strokeStyle='#ffffffc8';c.setLineDash([.5*s,.6*s]);c.lineWidth=.2*s;for(const r of p.rec){c.beginPath();c.moveTo(X(r.x),r.y*s);r.route.slice(r.ri).forEach(q=>c.lineTo(X(q.x),q.y*s));c.stroke()}c.setLineDash([])}
    /* rings on the grass show who is free, and who the ball is for */
    const ring=(q,col,r=1.5)=>{c.strokeStyle=col;c.lineWidth=.26*s;c.beginPath();c.ellipse(X(q.x),q.y*s+.45*s,r*s,r*.5*s,0,0,7);c.stroke()},aim=p.aim&&!p.thrown?p.aimAt(p.aim.x,p.aim.y):null;
    if(p.kind=='pass'&&!p.bot&&!p.caught&&!p.done&&p.rec)for(const r of p.rec){const n=p.open(r);if(aim?.r==r&&!aim.wild)ring(r,'#fff',1.9);if(!p.live||n>2)ring(r,'#ffc62f')}
    if(!p.bot&&p.isRunning()&&!p.done)ring(p.car,p.grip?'#ff5a4f':'#ffc62f',1.3);
    const all=[...p.pl].map((q,i)=>[q,i]).sort((a,b)=>a[0].y-b[0].y);
    for(const[q,i]of all){const off=q.s=='o',x=X(q.x);if(x<-3*s||x>w+3*s)continue;const car=q==p.car,sp=Math.hypot(q.vx||0,q.vy||0),line=/^(C|LG|RG|LT|RT|DL)/.test(q.id);let pose='stand',left=off?q.vx<-1:!(q.vx>1.5);
      if(q.wave&&now/140%2<1)pose='up';else if(p.live&&sp>.7)pose='r'+(Math.floor((q.x*1.15+q.y*.9+i)%4+4)%4);else if(line&&!p.done&&(!p.live||sp<.7))pose='low';if(p.kind=='pass'&&q.id=='QB'&&(p.aim||p.thrown&&p.thrown.t<.25))pose='up';if(p.thrown&&!p.caught&&q==p.thrown.r&&p.thrown.t>p.thrown.T-.35)pose='up';if(p.done?.type=='td'&&off)pose=now/200%2+i%2<1.5?'up':'stand';
      const down=p.done&&car&&['tackle','sack'].includes(p.done.type)||q.stun>p.t;this.man(q,i,pose,off?A:B,{left,down,z:car&&p.cut>0?.5*s:0})}
    const tag=(x,y,t,bg='#10261a',fg='#fff')=>{c.font=`800 ${Math.max(14,1.15*s)}px Barlow,sans-serif`;const tw=c.measureText(t).width+12,th=Math.max(20,1.7*s),px=clamp(X(x)-tw/2,2,w-tw-2),py=clamp(y*s-2.9*s-th,2,h-th-2);c.fillStyle=bg;c.fillRect(px,py,tw,th);c.fillStyle=fg;c.textAlign='left';c.textBaseline='middle';c.fillText(t,px+6,py+th/2+1)};
    if(!p.bot&&!o.quiet&&!p.done&&(p.isRunning()||p.kind!='pass'&&!p.live))tag((p.kind=='run'&&!p.isRunning()?p.g('RB'):p.car).x,(p.kind=='run'&&!p.isRunning()?p.g('RB'):p.car).y,'You','#ffc62f','#10261a');
    (o.tags||[]).forEach(([q,t])=>tag(q.x,q.y,t,'#ffc62f','#10261a'));
    /* where the throw will go */
    if(aim){const q=p.g('QB'),n=12;c.fillStyle='#fff';for(let i=1;i<n;i++){const v=i/n,bx=X(q.x+(aim.x-q.x)*v),by=(q.y+(aim.y-q.y)*v)*s-Math.sin(v*Math.PI)*3.4*s-1.5*s*(1-v);c.fillRect(bx-.16*s,by-.16*s,.34*s,.34*s)}ring(aim,aim.wild?'#ff5a4f':'#ffc62f',1.1)}
    const b=p.ball,held=!p.thrown||p.caught;c.fillStyle='#0005';if(!held){c.beginPath();c.ellipse(X(b.x),(b.y+.5)*s,.55*s,.25*s,0,0,7);c.fill()}
    if(!p.done||held){const L=(held?.5:.72)*s,M=(held?.32:.46)*s;c.save();c.translate(X(b.x)+(held?.35*s:0),b.y*s-(held?1*s:b.z*1.1*s+1.2*s));if(!held)c.rotate(Math.atan2(p.thrown.y1-p.thrown.y0,p.thrown.x1-p.thrown.x0)+Math.sin(now/60)*.15);c.fillStyle='#0b1018';c.beginPath();c.ellipse(0,0,L+.1*s,M+.1*s,0,0,7);c.fill();c.fillStyle='#9a4f26';c.beginPath();c.ellipse(0,0,L,M,0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(-L*.35,-.05*s,L*.7,.11*s);c.restore()}
    if(o.flag){c.fillStyle='#ffc62f';c.save();c.translate(X(o.flag.x),o.flag.y*s);c.rotate(.4);c.fillRect(-.8*s,-.5*s,1.6*s,1.1*s);c.restore()}
    /* held: the fight bar */
    if(p.grip){const g=p.grip,bw=6*s,bx=clamp(X(p.car.x)-bw/2,4,w-bw-4),by=Math.max(4,p.car.y*s-6*s);c.fillStyle='#0b1018';c.fillRect(bx-3,by-3,bw+6,1.1*s+6);c.fillStyle='#ffc62f';c.fillRect(bx,by,bw*g.n/g.need,1.1*s);c.fillStyle='#ff5a4f';c.fillRect(bx,by+.85*s,bw*(1-g.t/1.35),.25*s);if(now/120%2<1.3)tag(p.car.x,p.car.y-4.2,'TAP TAP TAP!','#ff5a4f','#fff')}
    for(const q of this.pops){q.n++;c.globalAlpha=Math.max(0,1-q.n/46);c.font=`${2.4*s}px Anton,Impact,sans-serif`;c.textAlign='center';c.lineWidth=.35*s;c.strokeStyle='#0b1018';c.fillStyle=q.col;const px=clamp(X(q.x),5*s,w-5*s),py=Math.max(2.6*s,(q.y-3.4)*s-q.n*.05*s);c.strokeText(q.t,px,py);c.fillText(q.t,px,py);c.globalAlpha=1}this.pops=this.pops.filter(q=>q.n<46);
    c.restore();this.confetti();
  }
  party(){if(calmGame)return;for(let i=0;i<110;i++)this.bits.push({x:rnd(0,1),y:rnd(-.6,0),v:rnd(.006,.014),c:['#d50a0a','#ffc62f','#fff','#5fb8ff'][i%4],r:rnd(0,6)})}
  confetti(){const c=this.c,h=(H+TOP)*this.s;c.setTransform(this.d,0,0,this.d,0,0);for(const b of this.bits){b.y+=b.v;b.r+=.12;c.fillStyle=b.c;c.fillRect(b.x*this.w,b.y*h,7,Math.abs(Math.cos(b.r))*9+2)}this.bits=this.bits.filter(b=>b.y<1.05)}
  /* the kick, seen from behind the ball. k = {yd, ax (aim, yards off centre), pow (0-1), need, wind, held, u (flight 0-1), hit, short}. Drawn small, then blown up. */
  kick(k){this.size();const L=this.lo=this.lo||document.createElement('canvas'),w=L.width=this.V<30?200:288,h=L.height=Math.round(w*this.cv.height/this.cv.width),c=L.getContext('2d'),R0=(x,y,a,b,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))};c.imageSmoothingEnabled=false;
    const hz=Math.round(h*.5),cx=w/2,loud=this.bits.length>0;['#05122c','#0a1d42','#14305f','#274a7d'].forEach((f,i)=>R0(0,hz*i/4*.62,w,hz,f));
    for(const x of[.09,.91]){R0(w*x-1,h*.06,2,hz*.6,'#2b3a58');R0(w*x-13,h*.03,26,8,'#1a2642');for(let i=0;i<4;i++)for(let j=0;j<2;j++)R0(w*x-11+i*6,h*.03+1+j*4,4,2,'#fffbe0')}
    const im=crowd(this.A,loud?(performance.now()/180|0)%2:0);for(let x=0;x<w;x+=240)c.drawImage(im,x,hz-34);R0(0,hz-3,w,4,this.A);
    for(let i=0,y=hz+1,b=2;y<h;i++){R0(0,y,w,b+1,i%2?'#2a7a45':'#2f8550');y+=b;b=b*1.45+1}c.fillStyle='#ffffffa0';for(const x of[-.55,.55]){for(let y=hz+2;y<h;y+=7){const q=(y-hz)/(h-hz);c.fillRect(cx+x*w*(.12+q*1.3),y,2,3)}}
    const f=w*1.36,pw=3.1/k.yd*f,by=hz+3+60/k.yd,bar=by-pw*1.07,top=bar-Math.max(46,pw*2.4),t=Math.max(2,Math.round(pw*.09)),Y='#ffc62f';R0(cx-t/2,bar,t,by-bar,Y);R0(cx-pw-t/2,bar,pw*2+t,t,Y);R0(cx-pw-t/2,top,t,bar-top,Y);R0(cx+pw-t/2,top,t,bar-top,Y);R0(cx-pw-t/2+t,top,1,bar-top,'#b98500');R0(cx+pw-t/2+t,top,1,bar-top,'#b98500');
    /* wind flag on the right post */
    if(k.wind){const q=Math.sign(k.wind),n=3+Math.abs(k.wind)*3;R0(q>0?cx+pw:cx+pw-n,top-5,n,4,'#ff5a4f')}
    const gx=cx,gy=h*.83,tx=cx+(k.ax+(k.u!=null?k.wind:0))/k.yd*f,ty=bar-pw*.75;
    const pt=u=>{const e=k.short?Math.min(1,u/.8):u,end=k.short?by+2:ty;return[gx+(cx+(k.ax+k.wind*u)/k.yd*f-gx)*(1-(1-u)**1.6),gy+(end-gy)*(1-(1-e)**1.7)-Math.sin(u*Math.PI)*h*.16]};
    if(k.u==null){const q=cx+k.ax/k.yd*f,ok=k.pow>=k.need;if(k.held){for(let i=1;i<14;i++){const u=i/14;R0(gx+(q-gx)*(1-(1-u)**1.6)-1,gy+(ty-gy)*(1-(1-u)**1.7)-Math.sin(u*Math.PI)*h*.16,2,2,ok?'#fff':'#ffffff70')}
        const cr=ok?'#ffc62f':'#ff5a4f';R0(q-6,ty,4,2,cr);R0(q+3,ty,4,2,cr);R0(q-.5,ty-6,2,4,cr);R0(q-.5,ty+4,2,4,cr);
        const bh=h*.42,bx=w-16,y0=h*.88;R0(bx-2,y0-bh-2,11,bh+4,'#0b1018');R0(bx,y0-bh*k.pow,7,bh*k.pow,ok?'#2fc46b':'#ff5a4f');R0(bx-4,y0-bh*k.need,15,2,'#fff')}}
    const z=Math.max(1,Math.round(h/80)),km=sprite(k.u!=null&&k.u<.35?'kick':'stand','#fff',1);c.drawImage(km,Math.round(gx-16*z-(k.u==null?6:-4)),Math.round(gy-18*z+2),16*z,20*z);
    const[bx,y]=k.u==null?[gx,gy-3]:pt(Math.min(1,k.u)),r=Math.max(2,(1-.72*(k.u||0))*h*.026),sp=(k.u||0)*26;R0(bx-r*.7-1,y-r-1,r*1.4+2,r*2+2,'#0b1018');R0(bx-r*.7,y-r,r*1.4,r*2,'#9a4f26');R0(bx-r*.2,y-r+(Math.sin(sp)*.5+.5)*r*1.4,r*.5,Math.max(1,r*.5),'#fff');
    const C=this.c;C.setTransform(1,0,0,1,0,0);C.imageSmoothingEnabled=false;C.drawImage(L,0,0,this.cv.width,this.cv.height);C.setTransform(this.d,0,0,this.d,0,0);
    if(k.wind&&k.u==null){C.font='700 20px "Barlow Condensed",sans-serif';C.fillStyle='#fff';C.textAlign='center';C.textBaseline='top';C.fillText(`Wind ${k.wind>0?'→':'←'} ${'I'.repeat(Math.ceil(Math.abs(k.wind)/.7))}`,this.w/2,12)}
    this.confetti()}
}
const calmGame=typeof matchMedia!='undefined'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
