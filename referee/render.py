import os
# the shirt is simulated: the man moves from rest into the pose over 24 frames and the cloth settles for 14 more
g=shirt.vertex_groups.new(name='pin');q=[v.co.copy() for v in shirt.data.vertices];tr=[a.value for a in shirt.data.attributes['trim'].data]
for i,p in enumerate(q):
    k=1. if p.z<waist+.012 or tr[i]>.5 and p.z>1.3 and abs(p.x)<.14 else .95 if tr[i]>.5 else min(.8,.25+6*max(0,abs(p.x)-.15)) if abs(p.x)>.15 and p.z>1.1 else .2 if p.z>1.36 else 0
    if k:g.add([i],k,'REPLACE')
a=hit.modifiers.new('c','COLLISION');hit.collision.thickness_outer=.004;hit.collision.cloth_friction=4
c=shirt.modifiers.new('cloth','CLOTH');st=c.settings;st.quality=10;st.mass=.18;st.tension_stiffness=st.compression_stiffness=18;st.shear_stiffness=6;st.bending_stiffness=.35;st.tension_damping=st.compression_damping=6;st.vertex_group_mass='pin';st.shrink_min=-.035;st.pin_stiffness=1
c.collision_settings.distance_min=.004;c.collision_settings.collision_quality=3;c.collision_settings.use_self_collision=False;c.point_cache.frame_start=1;c.point_cache.frame_end=46
s2=shirt.modifiers.new('sm','SMOOTH');s2.factor=.4;s2.iterations=2;s3=shirt.modifiers.new('sub2','SUBSURF');s3.levels=s3.render_levels=1 if FAST else 2
bpy.context.view_layer.objects.active=rig
for n,fn in POSE.items():
    if want and n not in want:continue
    sc.frame_set(1);rig.animation_data_clear();reset();c.show_viewport=c.show_render=False
    for s in'LR':tg['c'+s].mute=False
    upd();both(fn);upd()
    M={b.name:b.matrix.copy() for b in pb}
    for s in'LR':tg['c'+s].mute=True
    def put(b): # parents first
        b.matrix=M[b.name];upd()
        for k in b.children:
            if any(k.name.startswith(x) for x in('spine','clav','shoul','upperarm','lowerarm','wrist','meta','finger','neck')):put(k)
    for b in pb:
        if b.parent is None or b.parent.name=='root':put(b)
    Q={b.name:b.rotation_quaternion.copy() for b in pb};L={b.name:b.location.copy() for b in pb}
    for b in pb:
        if b.name.split('.')[0].rstrip('0123456789-') in('clavicle','shoulder','upperarm','lowerarm','wrist','metacarpal','finger'):
            b.rotation_quaternion=Quaternion();b.location=(0,0,0);b.keyframe_insert('rotation_quaternion',frame=1);b.keyframe_insert('location',frame=1);b.rotation_quaternion=Q[b.name];b.location=L[b.name];b.keyframe_insert('rotation_quaternion',frame=33);b.keyframe_insert('location',frame=33)
    c.show_viewport=c.show_render=True;c.point_cache.frame_end=46;c.settings.mass=c.settings.mass
    for f in range(1,47):sc.frame_set(f)
    ya=math.radians(YAW.get(n,0))
    for o in col.objects:
        if o.type in('LIGHT','CAMERA'):
            if 'L0' not in o:o['L0']=[*o.location];o['R0']=[*o.rotation_euler]
            o.location=Matrix.Rotation(ya,3,'Z')@Vector(o['L0']);o.rotation_euler=(o['R0'][0],o['R0'][1],o['R0'][2]+ya)
    if 'face' in sys.argv:cam.lens=420;co.rotation_euler=(Vector((0,0,1.62))-co.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=f'./out/{"f-" if FAST else ""}{n}.png';bpy.ops.render.render(write_still=True);print('done',n,flush=True)
