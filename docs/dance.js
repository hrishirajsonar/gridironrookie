/* dance.js: the touchdown dance. Loaded after mag.js and uses its S, save, know, award, has, calm.

   How it works
   - MOVES lists the twelve moves. Each is ONE photo plus a small motion (a function of the beat).
     Mirroring a photo on the beat is what turns a still "high knees" into marching.
   - The reader taps moves live over 16 beats. Every tap is stored as {beat, move, grade}.
   - Then the same list is played back with the whole team dancing it. Nothing is recorded as video.
   - The music is generated: all the notes are booked on the audio clock when the song starts, so it can't drift. */
{const BPM=122,B=60000/BPM,COUNT=4,LEN=16;
/* foot = [middle of the feet, ground line] in photo pixels. go(b) gets the beats since the move started and returns
   x,y (photo pixels, up is minus), r (degrees), s (size), m (1 = mirrored), sq (squash) */
const hop=b=>Math.abs(Math.sin(b*Math.PI)),odd=b=>Math.floor(b)%2,half=b=>Math.floor(b*2)%2,ease=b=>1-(1-Math.min(1,b))**3;
const MOVES=[
['High knees','12-dance-knees',[450,1064],b=>({m:half(b),y:-46*Math.abs(Math.sin(b*2*Math.PI)),x:half(b)?26:-26})],
['Air guitar','13-dance-guitar',[470,1070],b=>({r:-5+6*Math.sin(b*2*Math.PI),y:-16*hop(b*2),m:Math.floor(b/2)%2})],
['The robot','11-dance-robot',[445,1080],b=>({r:[-3,0,3,0][Math.floor(b*2)%4],m:odd(b),x:[-26,0,26,0][Math.floor(b*2)%4]})],
['Star jump','10-dance-star',[445,1040],b=>({y:-150*Math.abs(Math.sin(b*Math.PI)),s:1+.05*hop(b)})],
['The flex','14-dance-flex',[447,1084],b=>({s:1+.09*Math.abs(Math.cos(b*Math.PI))**3,r:3*Math.sin(b*Math.PI)})],
['The spike','09-dance-spike',[440,1050],b=>({y:-190*(1-ease(b%2*2.6)),r:-9*(1-ease(b%2*2.6)),m:Math.floor(b/2)%2,hit:b%2<.5&&b%2>.36})],
['High kick','08-kicker',[345,1064],b=>({m:odd(b),r:-16*(1-ease(b%1*3)),y:-26*hop(b)})],
['The heist','07-cornerback',[450,1050],b=>({x:(odd(b)?-1:1)*170*(b%1-.5),y:-110*Math.sin(b%1*Math.PI),m:odd(b)})],
['Skyscraper','04-receiver',[455,1111],b=>({y:-120*hop(b),s:1+.04*hop(b),r:odd(b)?4:-4})],
['The stomp','05-lineman',[432,1099],b=>({x:odd(b)?46:-46,r:odd(b)?6:-6,y:-60*(1-ease(b%1*3)),hit:b%1>.3&&b%1<.45})],
['The prowl','06-pass-rusher',[440,1039],b=>({m:Math.floor(b/2)%2,x:(Math.floor(b/2)%2?-1:1)*(b%2-1)*110,y:-14*hop(b*2)})],
['The cannon','03-quarterback',[445,1118],b=>({m:odd(b),r:9*(1-ease(b%1*2.4)),x:(odd(b)?1:-1)*24})]];
const cv2=$('dfloor'),c=cv2.getContext('2d'),pads=$('mv');let W=0,H=0,D=1,bg=null,tint='',seen=0,raf=0,last=0;
pads.innerHTML=R(MOVES,([n,f],i)=>`<button data-m="${i}"><img src="img/${f}.webp" alt="" loading="lazy" width="90" height="116"><span>${n}</span></button>`);
const pics=[...pads.querySelectorAll('img')],back=new Image;let shade=[];
/* teammates in the back are the same photos, darkened once and kept */
const dark=i=>shade[i]||(pics[i].naturalWidth?shade[i]=(()=>{const o=document.createElement('canvas'),k=.6,p=pics[i];o.width=p.naturalWidth*k;o.height=p.naturalHeight*k;const x=o.getContext('2d');x.drawImage(p,0,0,o.width,o.height);x.globalCompositeOperation='source-atop';x.fillStyle='#04122b58';x.fillRect(0,0,o.width,o.height);return o})():null);
/* the stadium behind: the dusk photo, softened by drawing it small, washed in the team's colour */
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim()||'#041e42';
const scene=()=>{const t=css('--t1');if(bg&&bg.width==W&&bg.height==H&&t==tint)return;tint=t;bg=document.createElement('canvas');bg.width=W;bg.height=H;const x=bg.getContext('2d');x.fillStyle='#020f24';x.fillRect(0,0,W,H);
 if(back.naturalWidth){const s=document.createElement('canvas');s.width=560;s.height=Math.round(300*H/W);const y=s.getContext('2d'),iw=890,k=Math.max(s.width/iw,s.height/756),w=iw*k,h=756*k;y.drawImage(back,0,0,iw,756,(s.width-w)/2,(s.height-h)*(W>H?.42:.5),w,h);x.imageSmoothingQuality='high';x.drawImage(s,0,0,W,H)}
 x.globalCompositeOperation='multiply';x.fillStyle='#aab4d2';x.fillRect(0,0,W,H);x.globalCompositeOperation='lighter';{const g=x.createRadialGradient(W*.5,H*.35,0,W*.5,H*.35,W*.62);g.addColorStop(0,t);g.addColorStop(1,'#000');x.globalAlpha=.6;x.fillStyle=g;x.fillRect(0,0,W,H);x.globalAlpha=1}x.globalCompositeOperation='source-over';const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#020f24a0');g.addColorStop(.35,'#020f2420');g.addColorStop(.75,'#020f2400');g.addColorStop(1,'#020f24');x.fillStyle=g;x.fillRect(0,0,W,H)};
const size=()=>{const r=cv2.getBoundingClientRect();if(!r.width)return;D=Math.min(2,devicePixelRatio||1);W=cv2.width=Math.round(r.width*D);H=cv2.height=Math.round(r.height*D);bg=null;paint(performance.now())};
/* state */
let mode='idle',t0=0,taps=[],now=[4,0],prev=null,bits=[],grade=null,shake=0,bus=null,score=0,shown=-1,lag=0;
const figure=(i,b,x,y,k,far)=>{const p=far?dark(i):pics[i],n=pics[i];if(!p||!n.naturalWidth)return 0;const v=calm?{}:MOVES[i][3](Math.max(0,b)),[fx,fy]=MOVES[i][2],q=far?p.width/n.naturalWidth:1,pop=calm?1:1+.1*Math.max(0,1-b*5);
 const sh=Math.max(.35,1+(v.y||0)/320);c.save();c.globalAlpha*=.55*sh;c.fillStyle='#000';c.beginPath();c.ellipse(x+(v.x||0)*k,y+4*D,190*k*sh,24*k*sh,0,0,7);c.fill();c.restore();
 c.save();c.translate(x+(v.x||0)*k,y+(v.y||0)*k);c.rotate((v.r||0)*Math.PI/180);const s=k*(v.s||1)*pop;c.scale((v.m?-1:1)*s/q,s/q);c.drawImage(p,-fx*q,-fy*q);c.restore();return v.hit};
const beam=(x,a,w,al)=>{c.save();c.translate(x,-H*.05);c.rotate(a);const g=c.createLinearGradient(0,0,0,H*1.1);g.addColorStop(0,`rgba(255,255,255,${al})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(-6*D,0);c.lineTo(6*D,0);c.lineTo(w,H*1.1);c.lineTo(-w,H*1.1);c.fill();c.restore()};
const paint=n=>{if(!W)return;scene();const wide=W/D>760,b=(n-t0)/B,cx=W*(wide?.62:.5),gy=H*(wide?.9:.88),k=Math.min(H*(wide?.76:.7)/1060,W*(wide?.5:.98)/860);c.imageSmoothingQuality='high';c.setTransform(1,0,0,1,0,0);
 if(shake>.02&&!calm){c.translate((Math.random()-.5)*14*D*shake,(Math.random()-.5)*14*D*shake);shake*=.86}
 c.drawImage(bg,0,0);const team=mode=='team',hot=mode!='idle',sw=calm?0:Math.sin(n/900)*.16;c.globalCompositeOperation='lighter';beam(W*.08,-.5+sw,W*.1,hot?.2:.1);beam(W*.92,.5-sw,W*.1,hot?.2:.1);if(hot){beam(W*.4,-.18-sw,W*.08,.13);beam(W*.8,.18+sw,W*.08,.13)}
 const g=c.createRadialGradient(cx,gy-450*k,0,cx,gy-450*k,700*k);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
 if(!calm&&hot)for(let i=0;i<5;i++){const r=Math.sin(Math.floor(n/70)*12.9+i*78.2)*43758.5,u=r-Math.floor(r),r2=Math.sin(Math.floor(n/70)*39.3+i*11.1)*24634.6,v=r2-Math.floor(r2);c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(u*W,H*(.36+v*.16),2.2*D,0,7);c.fill()}
 c.globalCompositeOperation='source-over';
 const[i,at]=now,lb=(n-at)/B;
 if(team){for(const[d,z]of[[2,.56],[1,.72]])for(const s of[-1,1])figure(i,lb-d*.12,cx+s*d*(wide?375:330)*k,gy-(1-z)*160*k,k*z,1)}
 else if(prev&&!calm&&lb<.35){c.globalAlpha=.3*(1-lb/.35);figure(prev,0,cx-90*k*lb*3,gy,k);c.globalAlpha=1}
 if(figure(i,lb,cx,gy,k)&&!calm)shake=Math.max(shake,.5);
 bits=bits.filter(p=>p.y<H+20);for(const p of bits){p.x+=p.vx;p.y+=p.vy;p.vy+=.05*D;p.a+=p.w;c.save();c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle=p.c;c.fillRect(-4*D,-2*D*Math.cos(p.a*2),8*D,4*D);c.restore()}
 /* the beat strip along the bottom, and the big words */
 if(hot){const w=W/LEN;for(let q=0;q<LEN;q++){const hits=taps.filter(t=>Math.floor(t.b)==q&&t.b<=b),best=Math.max(-1,...hits.map(t=>t.g));c.fillStyle=best>=2?'#ffc62f':best>=0?'#ffffff':q<b?'#ffffff66':'#ffffff26';c.fillRect(q*w+2*D,H-10*D,w-4*D,10*D)}}
 const word=(t,x,y,px,a,col='#fff')=>{c.globalAlpha=a;c.fillStyle=col;c.textAlign='center';c.font=`400 ${px}px Anton,Impact,sans-serif`;c.shadowColor='#000a';c.shadowBlur=18*D;c.fillText(t,x,y);c.shadowBlur=0;c.globalAlpha=1};
 if(mode=='live'&&b<0){const q=Math.ceil(-b);word(q,cx,gy-330*k,520*k*(1+.25*(b-Math.floor(b))),1-.5*(b-Math.floor(b)),'#ffc62f')}
 if(grade&&n-grade.at<600){const u=(n-grade.at)/600;word(['Off the beat','Close','On the beat!'][grade.g],wide?W*.2:cx,wide?H*.62-14*D*u:H-24*D,(wide?64:34)*D*(1+.18*Math.max(0,1-u*6)),1-u**3,grade.g>1?'#ffc62f':'#fff')}};
/* ---------- music ---------- */
const music=()=>{bus=null;if(!snd.on)return 60;try{ac=ac||new AudioContext;ac.resume();const o=bus=ac.createGain();o.connect(ac.destination);const z=ac.currentTime+.08,e=30/BPM,len=ac.sampleRate*.3,nb=ac.createBuffer(1,len,ac.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<len;i++)nd[i]=Math.random()*2-1;
 const env=(t,v,d)=>{const g=ac.createGain();g.connect(o);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);return g};
 const noise=(t,v,d,f,type)=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter();s.buffer=nb;q.type=type;q.frequency.value=f;s.connect(q);q.connect(env(t,v,d));s.start(t);s.stop(t+d)};
 const tone=(t,v,d,f,type,to)=>{const s=ac.createOscillator();s.type=type;s.frequency.setValueAtTime(f,t);if(to)s.frequency.exponentialRampToValueAtTime(to,t+d*.7);s.connect(env(t,v,d));s.start(t);s.stop(t+d)};
 for(let i=0;i<COUNT;i++)noise(z+i*2*e,.4,.05,2600,'bandpass');
 const bass=[41,0,41,49,0,41,55,62],horn={0:[196,247,330],3:[196,247,330],10:[220,277,330]};
 for(let i=0;i<LEN*2;i++){const t=z+(COUNT*2+i)*e,p=i%8;if([0,3,4].includes(p))tone(t,.55,.22,150,'sine',44);if(p==2||p==6){noise(t,.3,.17,1500,'highpass');tone(t,.16,.1,210,'triangle',120)}noise(t,p%2?.05:.1,.045,8000,'highpass');if(bass[p])tone(t,.2,.24,bass[p]*(i%16>7?1.122:1),'sawtooth');const h=horn[i%16];if(h)h.forEach(f=>tone(t,.05,.2,f*2,'sawtooth'))}
 const t=z+(COUNT+LEN)*2*e;[196,247,330,392].forEach(f=>tone(t,.07,.9,f*2,'sawtooth'));tone(t,.5,.4,150,'sine',40);return 80+(ac.outputLatency||0)*1000}catch{return 60}};
const hush=()=>{if(bus){try{bus.disconnect()}catch{}bus=null}};
/* ---------- running it ---------- */
const say2=t=>$('dv').textContent=t,label=()=>{$('dance').classList.toggle('team',mode=='team');$('dgo').textContent=mode=='live'?'Stop':mode=='team'?'Skip the replay':!score?'Hit the music':has('dance')?'Dance again':'Collect your prize';$('dre').hidden=mode!='idle'||!score};
const show=(i,at)=>{if(now[0]!=i)prev=now[0];now=[i,at];[...pads.children].forEach((x,k)=>x.classList.toggle('on',k==i))};
const begin2=m=>{hush();mode=m;lag=music()-8;t0=0;shown=-1;if(m=='live'){taps=[];score=0;say2('Tap a move on every beat. Mix them up.')}else say2('Now the whole team does your dance.');label();wake();const q=cv2.getBoundingClientRect(),f=pads.getBoundingClientRect();if(q.top<0||f.bottom>innerHeight)cv2.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'})}; // dancer and buttons must both be on screen
const idle=()=>{hush();mode='idle';label()};
const end=()=>{hush();if(mode=='team'){idle();return say2(verdict())}
 mode='idle';const n=taps.length;if(n<4){score=0;label();return say2('The crowd barely saw you move. Hit the music and tap at least four moves.')}
 const time=taps.reduce((a,t)=>a+t.g/2,0)/n,kinds=new Set(taps.map(t=>t.i)).size;score=+Math.min(10,Math.max(1,5*time+3*Math.min(1,kinds/6)+2*Math.min(1,n/12))).toFixed(1);tip=time<.6?'Listen for the drum and tap right on it.':kinds<6?'Use more different moves next time.':n<12?'Fill every beat next time.':'They’re on their feet.';
 S.dn=Math.max(S.dn||0,score);save();know();snd('cheer');if(!calm){const cs=[css('--t2'),'#fff','#ffc62f'];for(let i=0;i<150;i++)bits.push({x:Math.random()*W,y:-Math.random()*H*.6,vx:(Math.random()-.5)*2*D,vy:(1+Math.random()*2)*D,a:Math.random()*6,w:(Math.random()-.5)*.3,c:cs[i%3]})}
 say2(verdict());label();setTimeout(()=>{if(mode=='idle'&&score&&seen)begin2('team')},1800)};
let tip='';const verdict=()=>`Crowd score: ${score} out of 10. ${tip}`;
const tick=n=>{raf=0;if(!seen&&mode=='idle')return;last=n;if(mode!='idle'&&!t0)t0=n+lag+COUNT*B; // the song starts on the first frame after the button
 const b=(n-t0)/B;if(bus)bus.gain.value=snd.on?1:0;
 if(mode=='team'){let k=-1;taps.forEach((t,i)=>{if(t.b<=b)k=i});if(k!=shown&&k>=0){shown=k;show(taps[k].i,t0+taps[k].b*B)}}
 if(mode!='idle'&&b>=LEN)end();else if(mode=='idle'&&!calm&&n-now[1]>B*4)show((now[0]+5)%12,n);
 paint(n);raf=requestAnimationFrame(tick)};
const wake=()=>{if(!raf)raf=requestAnimationFrame(tick)};
/* a tap counts from half a beat before the first drum; the grade is the distance to the nearest half beat */
pads.addEventListener('pointerdown',e=>{const x=e.target.closest('button');if(x)hit(+x.dataset.m)});pads.addEventListener('click',e=>{const x=e.target.closest('button');if(x&&!e.detail)hit(+x.dataset.m)}); // e.detail is 0 for the keyboard
const hit=i=>{const n=last&&seen?Math.max(last,0):performance.now();if(mode=='team')idle();show(i,n);wake();if(mode!='live'||!t0)return;const b=(n-t0)/B;if(b<-.5||b>=LEN)return;const off=Math.abs(b-Math.round(b)),g=off<.2?2:off<.33?1:0;grade={g,at:n};taps.push({b:Math.max(0,b),i,g})};
$('dgo').onclick=()=>{if(mode=='live'){idle();return say2('')}if(mode=='team')return end();if(score&&!has('dance'))return award('dance');begin2('live')};$('dre').onclick=()=>begin2('team');
new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;if(seen){if(!back.src){back.onload=()=>{bg=null;wake()};back.src='img/17-kick.webp'}wake()}else if(mode!='idle')idle()},{threshold:.05}).observe(cv2);
new ResizeObserver(size).observe(cv2);pics.forEach(p=>p.onload=()=>{if(calm)wake()});label()}
