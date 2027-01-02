import bpy,json,math,sys,numpy as np
from mathutils import Vector,Matrix,Quaternion
args=sys.argv[1:];FAST='fast' in args;want=[a for a in args if a not in('fast','face')]
# ---------- human (MakeHuman base, CC0) ----------
V=[];F=[];grp='';UV=[]
for l in open('base.obj'):
    if l[:2]=='v ':V.append([float(x) for x in l.split()[1:4]])
    elif l[:2]=='g ':grp=l.split()[1]
    elif l[:2]=='f ':F.append((grp,[int(x.split('/')[0])-1 for x in l.split()[1:]]))
V=np.array(V)
def target(n,k):
    for l in open(f't/{n}.target'):
        if l[0]!='#' and l.strip():
            i,x,y,z=l.split();V[int(i)]+=k*np.array([float(x),float(y),float(z)])
target('caucasian-male-young',.45);target('caucasian-male-old',.55);target('universal-male-young-maxmuscle-averageweight',.3)
P=np.stack([V[:,0],-V[:,2],V[:,1]],1)*.1
body=[f for g,f in F if g=='body'];eyes=[f for g,f in F if g in('helper-l-eye','helper-r-eye')]
P[:,2]-=P[np.unique(np.concatenate(body))][:,2].min()
W=json.load(open('default_weights.mhw'))['weights'];SK=json.load(open('default.mhskel'))
J={k:P[v].mean(0) for k,v in SK['joints'].items()}
bw=np.zeros((len(P),len(W)));names=list(W)
for j,n in enumerate(names):
    for i,w in W[n]:bw[i,j]=w
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;col=sc.collection
# ---------- skeleton ----------
ad=bpy.data.armatures.new('rig');rig=bpy.data.objects.new('rig',ad);col.objects.link(rig);bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT')
for n,b in SK['bones'].items():
    e=ad.edit_bones.new(n);e.head=J[b['head']];e.tail=J[b['tail']]
    pl=SK['planes'].get(b['rotation_plane']) if isinstance(b['rotation_plane'],str) else None
    if pl:
        a,c,d=[Vector(J[x]) for x in pl];nn=(c-a).cross(d-c)
        if nn.length>1e-9:e.align_roll(nn.normalized())
for n,b in SK['bones'].items():
    if b['parent']:ad.edit_bones[n].parent=ad.edit_bones[b['parent']]
bpy.ops.object.mode_set(mode='OBJECT')
def mesh(name,pts,faces,w=None,rest=None):
    used=np.unique(np.concatenate([np.array(f) for f in faces]));mp={int(o):i for i,o in enumerate(used)}
    m=bpy.data.meshes.new(name);m.from_pydata([tuple(p) for p in pts[used]],[],[[mp[int(i)] for i in f] for f in faces]);m.update();o=bpy.data.objects.new(name,m);col.objects.link(o)
    at=m.attributes.new('rest','FLOAT_VECTOR','POINT');at.data.foreach_set('vector',(P if rest is None else rest)[used].ravel())
    for p in m.polygons:p.use_smooth=True
    if w is not None:
        for j,n in enumerate(names):
            c=w[used,j];k=np.nonzero(c>.001)[0]
            if len(k):
                g=o.vertex_groups.new(name=n)
                for i in k:g.add([int(i)],float(c[i]),'REPLACE')
        a=o.modifiers.new('rig','ARMATURE');a.object=rig;a.use_deform_preserve_volume=True
    return o,used
_arm=sum(bw[:,i] for i,n_ in enumerate(names) if n_.startswith(('upperarm','lowerarm','shoulder','clavicle')));_keep=[]
_cz=J['neck01____head'][2]-.085;_wr=[(J[f'wrist.{q}____head'],J[f'lowerarm01.{q}____head']) for q in'LR']
for f in body:
    c=P[f].mean(0);hid=.72<c[2]<_cz and abs(c[0])<.9
    for w_,e_ in _wr:
        d=(w_-e_)/np.linalg.norm(w_-e_)
        if (c-w_)@d>-.05 and abs(c[0]-w_[0])<.2:hid=False
    if c[2]>=_cz-.0 and bw[f][:,[i for i,n_ in enumerate(names) if n_.startswith(('upperarm','lowerarm'))]].sum(1).mean()>.3 and abs(c[0])<J['lowerarm01.L____head'][0]:hid=True
    if c[2]<.72:hid=True
    if not hid:_keep.append(f)
man,_=mesh('man',P,_keep,bw)
# eyes follow the head
hw=np.zeros_like(bw);hw[:,names.index('head')]=1;eye,_=mesh('eyes',P,eyes,hw)
# ---------- clothes: cut from the body, moved outwards, then draped ----------
nrm=np.zeros_like(P)
for f in body:
    a=P[f];n=np.cross(a[1]-a[0],a[2]-a[0]);n=n/(np.linalg.norm(n)+1e-12)
    for i in f:nrm[i]+=n
nrm/=np.linalg.norm(nrm,axis=1)[:,None]+1e-12
idx=lambda *k:[i for i,n in enumerate(names) if any(n.startswith(x) for x in k)]
arm=bw[:,idx('upperarm','lowerarm')].sum(1);hand=bw[:,idx('wrist','metacarpal','finger')].sum(1);head=bw[:,idx('head','jaw','neck02','neck03','oris','levator','temporalis','orbicularis','oculi','risorius','special','tongue')].sum(1);foot=bw[:,idx('foot','toe')].sum(1)
waist=J['spine05____head'][2]+.02;ankle=.09
crotch=J['upperleg01.L____head'][2]-.05
avg=lambda f,a:a[f].mean()
shirtF=[f for f in body if avg(f,P[:,2])>waist-.06 and avg(f,hand)<.45 and avg(f,head)<.5]
pantF=[f for f in body if ankle<avg(f,P[:,2])<waist+.02 and avg(f,hand)<.1 and avg(f,arm)<.3]
def smooth_field(x,faces,it):
    for _ in range(it):
        s=np.zeros_like(x);c=np.zeros(len(x))
        for f in faces:
            m=x[f].mean(0)
            s[f]+=m;c[f]+=1
        k=c>0;x=x.copy();x[k]=(s[k].T/c[k]).T
    return x
def garment(name,faces,off,it):
    q=P.copy();u=np.unique(np.concatenate(faces));q[u]+=nrm[u]*off[u][:,None];q=smooth_field(q,faces,it)
    d=((q-P)*nrm).sum(1);low=d<off*.55;q[low]+=nrm[low]*(off*.55-d)[low][:,None]
    return mesh(name,q,faces,bw)
off=np.full(len(P),.020);off+=.022*np.clip((1.28-P[:,2])/.2,0,1)*(arm<.3);off=np.where(arm>.4,.022,off);off=np.where(hand>.05,.006,off);off=np.where(P[:,2]<waist+.035,.004+.5*np.clip(P[:,2]-waist,0,1),off)
shirt,su=garment('shirt',shirtF,off,5)
pants,pu=garment('pants',pantF,np.full(len(P),.022),6)
# stripe coordinate, fixed in the cloth: across the chest on the body, around the arm on the sleeve
def stripes(o,used):
    m=o.data;uv=m.uv_layers.new(name='st');q=np.array([v.co[:] for v in m.vertices]);isarm=arm[used];out=np.zeros(len(used));au={}
    for sd,s in((1,'L'),(-1,'R')):
        a=J[f'upperarm01.{s}____head'];b=J[f'lowerarm01.{s}____head'];c=J[f'wrist.{s}____head'];
        for i in range(len(q)):
            if q[i][0]*sd<=0:continue
            p=q[i];D=(c-a)/np.linalg.norm(c-a);t=(p-a)@D;tb=(b-a)@D
            mid=a+(b-a)*(t/tb) if t<tb else b+(c-b)*((t-tb)/((c-a)@D-tb)) # the middle of the arm at this height
            r=p-mid;u=np.array([0,-1,0.]);u-=D*(u@D);u/=np.linalg.norm(u);w=np.cross(D,u);au[i]=math.atan2(r@w,r@u)*.055*sd
    th=np.linspace(0,2*math.pi,721);cyb=-.02;ex_,ey_=np.cos(th)*.175,np.sin(th)*.125;ds=np.concatenate([[0],np.cumsum(np.hypot(np.diff(ex_),np.diff(ey_)))]);per=ds[-1];k_=round(per/.0576)*.0576/per
    def arc(p):
        a=(math.atan2((p[1]-cyb)/.125,p[0]/.175)+math.pi/2)%(2*math.pi);return float(np.interp((a+1.5*math.pi)%(2*math.pi),th,ds)-np.interp(1.5*math.pi,th,ds))*k_
    PER=per*k_
    fl=m.attributes.new('slv','FLOAT','FACE')
    for p in m.polygons:
        vs=list(p.vertices);sl=np.mean([isarm[i] for i in vs])>.5;fl.data[p.index].value=float(sl)
        a=[au.get(i,0) for i in vs] if sl else [arc(q[i]) for i in vs]
        if sl and max(a)-min(a)>.16:a=[x+.3456 if x<0 else x for x in a]
        if not sl and max(a)-min(a)>.3:a=[x+PER if x<0 else x for x in a]
        for l,x in zip(p.loop_indices,a):uv.data[l].uv=(x,0)
stripes(shirt,su)
nz=J['neck01____head'];trim=shirt.data.attributes.new('trim','FLOAT','POINT');cu=[J['wrist.L____head'],J['wrist.R____head']];la=[J['lowerarm01.L____head'],J['lowerarm01.R____head']]
vals=[]
for v in shirt.data.vertices:
    p=np.array(v.co[:]);t=0.
    for c,a in zip(cu,la):
        d=(c-a)/np.linalg.norm(c-a)
        if (p-c)@d>-.035 and abs(p[0]-c[0])<.12:t=1.
    vals.append(t)
trim.data.foreach_set('value',vals)
import collections
ed=collections.Counter(tuple(sorted(e)) for p in shirt.data.polygons for e in p.edge_keys);bd={i for e,c in ed.items() if c==1 for i in e if shirt.data.vertices[i].co.z>1.35};nb=set(bd)
for p in shirt.data.polygons:
    if set(p.vertices)&bd:nb|=set(p.vertices)
for i in nb:trim.data[i].value=1.
pinw=[]
# ---------- look ----------
def mat(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;return m,m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']
def simple(name,c,r=.6,**k):
    m,n,l,b=mat(name);b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r
    for a,v in k.items():b.inputs[a].default_value=v
    return m
def weave(n,l,b,scale=900,st=.12,wr=None):
    t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;g=n.new('ShaderNodeBump');g.inputs['Strength'].default_value=st;g.inputs['Distance'].default_value=.0006;l.new(t.outputs['Fac'],g.inputs['Height'])
    c=n.new('ShaderNodeTexCoord');l.new(c.outputs['Object'],t.inputs['Vector']);l.new(g.outputs['Normal'],b.inputs['Normal'])
m,n,l,b=mat('stripe');uv=n.new('ShaderNodeUVMap');uv.uv_map='st';sp=n.new('ShaderNodeSeparateXYZ');l.new(uv.outputs[0],sp.inputs[0])
ma=lambda op,a,bv:(lambda x:(setattr(x,'operation',op),l.new(a,x.inputs[0]),x.inputs.__getitem__(1).__setattr__('default_value',bv),x.outputs[0])[-1])(n.new('ShaderNodeMath'))
S0=.0576
s=ma('ADD',sp.outputs[0],S0*20+S0*.25);s=ma('DIVIDE',s,S0);s=ma('FRACT',s,0);s=ma('GREATER_THAN',s,.5)
mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(.82,.83,.85,1);mx.inputs[7].default_value=(.012,.012,.015,1);ta=n.new('ShaderNodeAttribute');ta.attribute_name='trim';mm=n.new('ShaderNodeMath');mm.operation='MAXIMUM';l.new(s,mm.inputs[0]);tg2=n.new('ShaderNodeMath');tg2.operation='GREATER_THAN';tg2.inputs[1].default_value=.5;l.new(ta.outputs['Fac'],tg2.inputs[0]);l.new(tg2.outputs[0],mm.inputs[1]);l.new(mm.outputs[0],mx.inputs[0]);l.new(mx.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.72;b.inputs['Sheen Weight'].default_value=.25;weave(n,l,b);shirt.data.materials.append(m)
blk=simple('black',(.012,.012,.014),.55);m,n,l,b=mat('trouser');b.inputs['Base Color'].default_value=(.014,.014,.017,1);b.inputs['Roughness'].default_value=.65;b.inputs['Sheen Weight'].default_value=.3;weave(n,l,b);pants.data.materials.append(m)
shirt.data.materials.append(blk)
# skin: colour drawn from the resting position of each point, so brows, stubble and hair stay put
e=(J['eye.L____head']+J['eye.R____head']*np.array([1,1,1]))/2;ex=abs(J['eye.L____head'][0]);ez=e[2];hd=P[np.unique(np.concatenate(body))];face=P[(head>.9)];top=face[:,2].max();chin=J['jaw____tail'][2] if 'jaw____tail' in J else ez-.11
m,n,l,b=mat('skin');at=m.node_tree.nodes.new('ShaderNodeAttribute');at.attribute_name='paint';noi=n.new('ShaderNodeTexNoise');noi.inputs['Scale'].default_value=38;noi.inputs['Detail'].default_value=8;tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],noi.inputs['Vector'])
hsv=n.new('ShaderNodeHueSaturation');l.new(at.outputs['Color'],hsv.inputs['Color']);mr=n.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.8;mr.inputs['To Max'].default_value=1.18;l.new(noi.outputs['Fac'],mr.inputs[0]);l.new(mr.outputs[0],hsv.inputs['Value']);l.new(hsv.outputs[0],b.inputs['Base Color'])
b.inputs['Subsurface Weight'].default_value=.18;b.inputs['Subsurface Radius'].default_value=(.02,.008,.004);b.inputs['Subsurface Scale'].default_value=.3;b.inputs['Roughness'].default_value=.48
n2=n.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=420;n2.inputs['Detail'].default_value=3;l.new(tc.outputs['Object'],n2.inputs['Vector']);bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.22;bu.inputs['Distance'].default_value=.0008;l.new(n2.outputs['Fac'],bu.inputs['Height']);l.new(bu.outputs['Normal'],b.inputs['Normal']);man.data.materials.append(m)
m,n,l,b=mat('eye');at2=n.new('ShaderNodeAttribute');at2.attribute_name='paint';l.new(at2.outputs['Color'],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.08;eye.data.materials.append(m)
hit,_=mesh('hit',P,[f for f in body if avg(f,P[:,2])>.7 and avg(f,hand)<.6 and avg(f,head)<.8],bw);hit.hide_render=True
# ---------- more points, so paint and folds have detail ----------
def subdiv(o,lv):
    md=o.modifiers.new('sub','SUBSURF');md.levels=md.render_levels=lv
    bpy.context.view_layer.objects.active=o
    while o.modifiers.find('sub')>0:bpy.ops.object.modifier_move_up({'object':o}) if False else o.modifiers.move(o.modifiers.find('sub'),0)
    with bpy.context.temp_override(object=o,active_object=o,selected_objects=[o]):bpy.ops.object.modifier_apply(modifier='sub')
subdiv(man,2);subdiv(eye,1);subdiv(shirt,1);subdiv(pants,1)
def paint(o,fn):
    m=o.data;r=np.zeros(len(m.vertices)*3);m.attributes['rest'].data.foreach_get('vector',r);r=r.reshape(-1,3);c=fn(r);a=m.attributes.new('paint','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).ravel())
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
fy=face[:,1].min()
def skinc(r):
    base=np.array([.50,.265,.17]);c=np.tile(base,(len(r),1));x=np.abs(r[:,0]);y=r[:,1];z=r[:,2];H=z>1.0
    mix=lambda c,k,col:c*(1-k[:,None])+np.array(col)*k[:,None]
    fr=ss(fy+.10,fy+.05,y)
    c=mix(c,.35*fr*np.exp(-((x-.038)/.018)**2-((z-(ez-.045))/.02)**2),(.55,.16,.11))           # cheeks
    c=mix(c,.5*fr*np.exp(-(x/.012)**2-((z-(ez-.043))/.016)**2),(.52,.17,.12))                    # nose
    c=mix(c,.42*ss(ez-.045,ez-.075,z)*ss(ez-.17,ez-.13,z)*ss(fy+.13,fy+.09,y)*H,(.17,.12,.105))  # shaved jaw
    lip=fr*np.exp(-(x/.026)**4-((z-LIP)/.0085)**4);c=mix(c,.75*lip,(.42,.135,.11))
    by=ez+.0205+.006*np.exp(-((x-ex-.004)/.014)**2)-.10*np.clip(x-ex-.016,0,1);br=fr*np.exp(-((z-by)/.0042)**4)*ss(ex-.021,ex-.014,x)*ss(ex+.030,ex+.018,x);c=mix(c,.85*br,(.045,.028,.02))
    c=mix(c,.55*fr*np.exp(-((x-ex)/.016)**4-((z-ez)/.0072)**4),(.16,.07,.05))                     # lash line shadow
    hair=ss(EARY-.032,EARY-.020,y)*ss(ez-.012,ez+.004,z)*H+ss(EARY-.006,EARY+.006,y)*ss(ez-.055,ez-.035,z)*H+ss(EARY+.03,EARY+.05,y)*ss(ez-.075,ez-.055,z)*H;hair=np.clip(hair,0,1);hair=np.maximum(hair,ss(ez+.06,ez+.07,z));c=mix(c,.92*hair,(.03,.022,.018));return c
LIP=J['oris05____tail'][2] if 'oris05____tail' in J else ez-.075
print('eye',ex,ez,'faceY',fy,'lip',LIP,'top',top,'oris',{k:np.round(v,3).tolist() for k,v in J.items() if 'oris' in k and 'L_' not in k and 'R_' not in k})
er=face[np.argsort(-np.abs(face[:,0]))[:60]];EARY=er[:,1].mean();print('ear',er.mean(0))
paint(man,skinc)
def eyec(r):
    c=np.tile([.72,.70,.68],(len(r),1));d=np.hypot(np.abs(r[:,0])-ex,r[:,2]-ez);f=r[:,1]<np.median(r[:,1]);c[(d<.0062)&f]=[.10,.055,.03];c[(d<.0026)&f]=[.004,.004,.004];return c
paint(eye,eyec)
# ---------- cap, belt, whistle, flag ----------
def follow(o,bone):
    g=o.vertex_groups.new(name=bone);g.add(list(range(len(o.data.vertices))),1,'REPLACE');a=o.modifiers.new('rig','ARMATURE');a.object=rig
def surf(name,grid,mt,thick=.0025):
    h,w=len(grid),len(grid[0]);m=bpy.data.meshes.new(name);m.from_pydata([p for r in grid for p in r],[],[(i*w+j,i*w+j+1,(i+1)*w+j+1,(i+1)*w+j) for i in range(h-1) for j in range(w-1)]);o=bpy.data.objects.new(name,m);col.objects.link(o);o.data.materials.append(mt)
    for p in m.polygons:p.use_smooth=True
    s=o.modifiers.new('s','SOLIDIFY');s.thickness=thick;s.offset=1;return o
sk=face[face[:,2]>ez+.045];cx,cy=0,(sk[:,1].min()+sk[:,1].max())/2;rx=sk[:,0].max()+.0055;ry=(sk[:,1].max()-sk[:,1].min())/2+.008;zb=ez+.040;ht=top-zb+.009
white=mat('cap');mcap,n,l,b=white;b.inputs['Base Color'].default_value=(.80,.81,.83,1);b.inputs['Roughness'].default_value=.8;weave(n,l,b,700,.25)
g=[]
for i in range(25):
    t=i/24*math.pi/2;r=[]
    for j in range(97):
        a=j/96*2*math.pi;k=math.cos(t)**.84;zz=zb+ht*math.sin(t)**1.02-.012*(1-math.sin(t))*(0.5+.5*math.sin(a));seam=1-.008*math.exp(-((((a/(math.pi/3))%1)-.5)/.045)**2*0-(min((a/(math.pi/3))%1,1-(a/(math.pi/3))%1)/.03)**2)*(k>.1)
        r.append((cx+rx*k*math.cos(a)*seam,cy+ry*k*math.sin(a)*seam,zz))
    g.append(r)
cap=surf('cap',g,mcap);follow(cap,'head')
g=[]
for i in range(13):
    t=i/12;r=[]
    for j in range(41):
        u=j/40*2-1;a=-math.pi/2+u*1.12;X=rx*math.cos(a);Y=ry*math.sin(a);ext=.08*t*(1-abs(u)**2.6)**.6 if abs(u)<1 else 0
        x=cx+X*(1+.02*t);y=cy+Y-ext;z=zb-.004-.012*(.5+.5*math.sin(a))-.20*ext-4.4*x*x*(ext/.08)+.0035
        r.append((x,y,z))
    g.append(r)
brim=surf('brim',g,mcap,.003);follow(brim,'head')
btn=bpy.ops.mesh.primitive_uv_sphere_add(radius=.006,location=(0,cy,zb+ht));o=bpy.context.object;o.scale=(1,1,.5);o.data.materials.append(mcap);o.name='btn';bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);follow(o,'head')
# belt: a ring round the trousers
ring=[v.co.copy() for v in pants.data.vertices if abs(v.co.z-(waist-.005))<.02];g=[]
for dz in(-.019,-.017,.017,.019):
    r=[]
    for j in range(81):
        a=j/80*2*math.pi;d=max((p.x*math.cos(a)+(p.y-RY)*math.sin(a) for p in ring),default=.15) if False else None
        r.append(a)
    g.append(r)
RY=sum(p.y for p in ring)/len(ring);pol={}
for p in ring:pol.setdefault(int((math.atan2(p.y-RY,p.x)%(2*math.pi))/(2*math.pi)*40),[]).append(math.hypot(p.x,p.y-RY))
rad=[max(pol.get(i,pol.get((i+1)%40,pol.get((i-1)%40,[.15])))) for i in range(40)];rad=np.array(rad)
for _ in range(3):rad=(np.roll(rad,1)+rad*2+np.roll(rad,-1))/4
G=[[(math.cos(j/80*2*math.pi)*(rad[(j//2)%40]+.0035),RY+math.sin(j/80*2*math.pi)*(rad[(j//2)%40]+.0035),waist-.005+dz) for j in range(81)] for dz in(-.02,-.007,.007,.02)]
belt=surf('belt',G,simple('belt',(.01,.01,.012),.3),.004);follow(belt,'spine05')
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,min(p[1] for p in G[1])-.006,waist-.005));o=bpy.context.object;o.scale=(.045,.006,.036);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);bv=o.modifiers.new('b','BEVEL');bv.width=.003;bv.segments=3;o.data.materials.append(simple('metal',(.6,.6,.62),.25,Metallic=1));follow(o,'spine05');bpy.context.view_layer.objects.active=o
# ---------- posing: say where the wrist goes, the elbow and shoulder follow ----------
pb=rig.pose.bones
for x in pb:x.rotation_mode='QUATERNION'
tg={}
for s in'LR':
    for k in('t','p'):o=bpy.data.objects.new(k+s,None);col.objects.link(o);tg[k+s]=o
    for bn in(f'upperarm02.{s}',f'lowerarm02.{s}'):
        for a in'xyz':setattr(pb[bn],'lock_ik_'+a,True)
    c=pb[f'lowerarm02.{s}'].constraints.new('IK');c.target=tg['t'+s];c.pole_target=tg['p'+s];c.chain_count=4;c.iterations=200;tg['c'+s]=c
upd=bpy.context.view_layer.update
def turn(bone,axis,deg): # rotate a bone about a world axis
    upd();p=pb[bone];M=rig.matrix_world@p.matrix;h=M.to_translation();R=Matrix.Translation(h)@Matrix.Rotation(math.radians(deg),4,Vector(axis))@Matrix.Translation(-h);p.matrix=rig.matrix_world.inverted()@R@M;upd()
def fixpole(s): # choose the pole angle that really puts the elbow nearest the pole
    c=tg['c'+s];best=None
    for a in range(-180,180,10):
        c.pole_angle=math.radians(a);upd();d=(pb[f'lowerarm01.{s}'].head-tg['p'+s].location).length
        if best is None or d<best[0]:best=(d,a)
    c.pole_angle=math.radians(best[1]);upd()
def hand(s,fingers,palm): # fingers: direction they point; palm: direction the palm faces
    upd();p=pb[f'wrist.{s}'];Mh=p.matrix.copy();f0=(pb[f'finger3-1.{s}'].head-p.head).normalized();ac=(pb[f'finger2-1.{s}'].head-pb[f'finger5-1.{s}'].head).normalized();n0=f0.cross(ac).normalized()*(-1 if s=='R' else 1)
    f1=Vector(fingers).normalized();n1=Vector(palm);n1=(n1-f1*n1.dot(f1)).normalized();A=Matrix((f0,n0,f0.cross(n0))).transposed();B=Matrix((f1,n1,f1.cross(n1))).transposed();R=(B@A.inverted()).to_4x4();h=p.head.copy();p.matrix=Matrix.Translation(h)@R@Matrix.Translation(-h)@Mh;upd()
def curl(s,a,thumb=10,only=None):
    for f in range(2,6):
        k=a if only is None or f not in only else only[f]
        for q,m in((1,1),(2,1.15),(3,.8)):
            b=pb[f'finger{f}-{q}.{s}'];b.rotation_quaternion=Quaternion((0,0,1),math.radians(SG[s]*k*m))
    for q in(2,3):pb[f'finger1-{q}.{s}'].rotation_quaternion=Quaternion((0,0,1),math.radians(SG[s]*thumb))
SG={'L':1,'R':1}
def test_sign():
    for s in'LR':
        upd();p=pb[f'wrist.{s}'];f0=(pb[f'finger3-1.{s}'].head-p.head).normalized();ac=(pb[f'finger2-1.{s}'].head-pb[f'finger5-1.{s}'].head).normalized();n0=f0.cross(ac).normalized()*(-1 if s=='R' else 1)
        b=pb[f'finger3-1.{s}'];t0=pb[f'finger3-3.{s}'].tail.copy();b.rotation_quaternion=Quaternion((0,0,1),math.radians(40));upd();SG[s]=1 if (pb[f'finger3-3.{s}'].tail-t0).dot(n0)>0 else -1;b.rotation_quaternion=Quaternion()
    print('curl',SG)
def reset():
    for x in pb:x.rotation_quaternion=Quaternion();x.location=(0,0,0)
def arm_to(s,wrist,pole,lift=0):
    sg=1 if s=='L' else -1
    if lift:turn(f'clavicle.{s}',(0,1,0),-sg*lift*.45);turn(f'shoulder01.{s}',(0,1,0),-sg*lift*.55)
    sh=pb[f'upperarm01.{s}'].head;tg['t'+s].location=Vector(wrist);tg['p'+s].location=Vector(pole);fixpole(s)
reset();upd();test_sign()
SL=pb['upperarm01.L'].head.copy();AL=(pb['lowerarm01.L'].head-SL).length+(pb['wrist.L'].head-pb['lowerarm01.L'].head).length;SZ=SL.z;SX=SL.x;SY=SL.y;print('shoulder',SL,'arm',AL)
def both(fn):fn('L',1);fn('R',-1)
Z=Vector((0,0,1));cz=SZ-.16 # chest height
def relaxed(s,g):arm_to(s,(g*(SX+.10),SY-.05,SZ-AL*.97),(g*(SX+.5),SY+.6,SZ-.3));hand(s,(g*.05,-.12,-1),(-g,-.1,0));curl(s,22,12)
def touchdown(s,g):arm_to(s,(g*(SX+.06),SY-.03,SZ+.12+AL),(g*(SX+.8),SY+.3,SZ+.35),32);hand(s,(0,0,1),(-g,0,0));curl(s,4,0)
def nogood(s,g):arm_to(s,(g*(SX+AL*.90),SY-.20,SZ-.20),(g*(SX+.3),SY+.7,SZ-.5));hand(s,(g,-.25,-.22),(0,0,-1));curl(s,5,2)
def timeout(s,g):arm_to(s,(-g*.055,SY-.10-(.045 if g>0 else 0),top+.13),(g*(SX+.55),SY+.02,SZ+.25),30);hand(s,(-g*.62,0,.9),(0,-1,0));curl(s,5,2)
def safety(s,g):arm_to(s,(g*.030,SY-.07,top+.13),(g*(SX+.6),SY+.02,SZ+.25),32);hand(s,(0,0,1),(-g,0,0));curl(s,2,0)
def falsestart(s,g):arm_to(s,(-g*.055,SY-(.33 if g>0 else .25),cz+(.075 if g>0 else -.045)),(g*(SX+.6),SY-.12,cz-.12));hand(s,(-g,-.05,0),(0,0,-1) if g>0 else (0,.4,-1));curl(s,82,48)
def holding(s,g):
    if s=='L':arm_to(s,(.02,SY-.30,cz+.135),(SX+.35,SY-.1,cz-.5));hand(s,(-.45,-.1,.9),(-.1,1,0));curl(s,84,50)
    else:arm_to(s,(-.075,SY-.335,cz+.075),(-SX-.6,SY-.1,cz-.3));hand(s,(1,-.02,.12),(0,1,-.15));curl(s,50,38)
def interference(s,g):arm_to(s,(g*(SX-.005),SY-AL*.94,SZ+.00),(g*(SX+.3),SY-.2,SZ-.8));hand(s,(0,-.18,1),(0,-1,0));curl(s,5,0)
def first(s,g):
    if s=='R':arm_to(s,(-(SX+AL*.985),SY-.03,SZ+.03),(-SX-.3,SY+.8,SZ-.5),8);hand(s,(-1,-.02,.02),(0,-1,0) if 0 else (0,0,-1));curl(s,3,2)
    else:relaxed(s,g)
def folded(s,g):arm_to(s,(-g*.11,SY-(.30 if g>0 else .235),cz+(.035 if g>0 else .02)),(g*(SX+.45),SY-.1,cz-.35));hand(s,(-g,.18,.25),(0,1,-.2));curl(s,20,12)
POSE={'ready':relaxed,'touchdown':touchdown,'first-down':first,'no-good':nogood,'time-out':timeout,'safety':safety,'false-start':falsestart,'holding':holding,'interference':interference}
YAW={'interference':-52,'holding':-14,'false-start':-16,'ready':12}
# ---------- studio: hard key from the upper left, cool rim on the right, like the player shots ----------
piv=bpy.data.objects.new('piv',None);col.objects.link(piv)
def area(loc,rot_to,size,e,c):
    d=bpy.data.lights.new('a','AREA');d.size=size;d.energy=e;d.color=c;o=bpy.data.objects.new('a',d);o.location=loc;o.rotation_euler=(Vector(rot_to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();col.objects.link(o)
area((-2.0,-2.6,3.1),(0,0,1.35),.8,210,(1,.96,.9));area((2.2,1.3,2.3),(0,0,1.4),.9,190,(.72,.84,1));area((-1.9,1.6,2.2),(0,0,1.5),.7,70,(.85,.92,1));area((1.8,-3.2,1.3),(0,0,1.2),2.6,38,(.8,.88,1))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.42,.55,1);w.node_tree.nodes['Background'].inputs[1].default_value=.22
cam=bpy.data.cameras.new('c');cam.lens=85;co=bpy.data.objects.new('c',cam);col.objects.link(co);sc.camera=co;tz=1.44;co.location=(0,-6.4,1.45);co.rotation_euler=(Vector((0,0,tz))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES';sc.cycles.samples=24 if FAST else 72;sc.cycles.use_denoising=True;sc.render.film_transparent=True;sc.render.resolution_x=420 if FAST else 1400;sc.render.resolution_y=420 if FAST else 1400;cam.sensor_fit='VERTICAL';cam.sensor_height=24;cam.lens=85*1.04;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
print('verts',len(man.data.vertices),len(shirt.data.vertices))
exec(open('render.py').read())
