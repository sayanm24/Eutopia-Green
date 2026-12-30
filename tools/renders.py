import os,sys; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
# Cycles pictures for the page: python3 renders.py things|crt|office
import sys,re,math
src=open(ROOT+'tools/preview.py').read().split("names=sys.argv")[0]; exec(src)
from mathutils import Vector,Matrix,Euler
import random
OUT='/tmp/r_'
def mesh(n,tint=None):
    d=D[n]; me=bpy.data.meshes.new(n); me.from_pydata(d['V'].tolist(),[],d['F'].tolist()); F=d['F'].reshape(-1)
    uv=me.uv_layers.new(); q=d['UV'][F].copy(); q[:,1]=1-q[:,1]; uv.data.foreach_set('uv',q.astype('f4').reshape(-1)); me.update()
    C=np.where(d['C']<=.04045,d['C']/12.92,((d['C']+.055)/1.055)**2.4)
    a=me.attributes.new('C','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype('f4').reshape(-1))
    a=me.attributes.new('MR','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[d['MR'],np.zeros(len(C)),np.ones(len(C))].astype('f4').reshape(-1))
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(35)); me.validate(); return me
def add(n,loc=(0,0,0),rot=(0,0,0),s=1,m=None,par=None):
    me=mesh(n); me.materials.append(m or mat); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); o.matrix_world=(par or Matrix())@Matrix.Translation(loc)@Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()@Matrix.Scale(s,4); return o
def dusty(k=1.):
    m=mat.copy(); t=m.node_tree; b=t.nodes['Principled BSDF']; old=b.inputs['Base Color'].links[0].from_socket
    ge=t.nodes.new('ShaderNodeNewGeometry'); se=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(ge.outputs['Normal'],se.inputs[0])
    no=t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2.2; no.inputs['Detail'].default_value=8; no.inputs['Roughness'].default_value=.7; t.links.new(ge.outputs['Position'],no.inputs['Vector'])
    ma=t.nodes.new('ShaderNodeMath'); ma.operation='MULTIPLY'; t.links.new(se.outputs[2],ma.inputs[0]); t.links.new(no.outputs[0],ma.inputs[1]); cl=t.nodes.new('ShaderNodeMath'); cl.operation='MULTIPLY'; cl.use_clamp=True; cl.inputs[1].default_value=1.15*k; t.links.new(ma.outputs[0],cl.inputs[0])
    mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; t.links.new(cl.outputs[0],mx.inputs[0]); t.links.new(old,mx.inputs[6]); mx.inputs[7].default_value=(.25,.215,.165,1); t.links.new(mx.outputs[2],b.inputs['Base Color'])
    for l in list(b.inputs['Roughness'].links): t.links.remove(l)
    b.inputs['Roughness'].default_value=.75; return m
def look(c,az,el,dist,lens=70):
    cd=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cd); sc.collection.objects.link(co); sc.camera=co; cd.lens=lens; a,e=math.radians(az),math.radians(el); d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e))); co.location=Vector(c)+d*dist; co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); return cd
def area(loc,to,size,pw,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=pw; l.color=col; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.9,.88,1); w.node_tree.nodes['Background'].inputs[1].default_value=.45
sc.render.engine='CYCLES'; sc.cycles.use_denoising=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
def go(name,wd,ht,sm=48,alpha=False):
    sc.cycles.samples=sm; sc.render.film_transparent=alpha; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA' if alpha else 'RGB'; sc.render.resolution_x=wd; sc.render.resolution_y=ht; sc.render.filepath=OUT+name+'.png'; bpy.ops.render.render(write_still=True)
def wipe():
    for o in list(sc.collection.objects): bpy.data.objects.remove(o)
def emis(c,s):
    m=bpy.data.materials.new('e'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=s; b.inputs['Roughness'].default_value=.2; return m
def quad(pts,m):
    me=bpy.data.meshes.new('q'); me.from_pydata(pts,[],[(0,1,2,3)]); uv=me.uv_layers.new(); uv.data.foreach_set('uv',[0,0,1,0,1,1,0,1]); me.materials.append(m); o=bpy.data.objects.new('q',me); sc.collection.objects.link(o); return o
def picmat(path,s):
    m=emis((1,1,1),s); t=m.node_tree; i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(path); t.links.new(i.outputs[0],t.nodes['Principled BSDF'].inputs['Emission Color']); return m
what=sys.argv[1]
if what=='things':
    sets=dict(laptop=[('laptopB',(0,0,0),(0,0,0),1)],desktop=[('crt',(0,.0,0),(0,0,0),1),('keyboard',(.1,-2.1,0),(0,0,0),.85)],phone=[('fphone',(-.42,0,0),(62,0,12),1),('sphone',(.42,.15,0),(68,0,-10),1)],other=[('radio',(0,.3,0),(0,0,0),1),('coil',(-.2,-1.3,0),(0,0,20),.9)],paper=[('bundle',(0,0,0),(0,0,0),1)],carton=[('carton',(0,0,0),(0,0,0),1)],plastic=[('bucket',(-.3,.2,0),(0,0,0),1),('bottle',(1.25,-.9,0),(0,0,-90),1)],metal=[('tin',(-.75,.6,0),(0,0,0),1),('pot',(1.05,-.7,0),(0,0,0),.95)])
    for k,L in sets.items():
        wipe(); obs=[add(n,l,r,s) for n,l,r,s in L]; bpy.context.view_layer.update()
        P=np.array([tuple(o.matrix_world@v.co) for o in obs for v in o.data.vertices]); c=(P.max(0)+P.min(0))/2; R=np.linalg.norm(P-c,axis=1).max()
        look(c,-28,24,R*5.0,85); area((-R*2.4,-R*2.2,R*4),c,R*2.6,R*R*150,(1,.96,.9)); area((R*3,-R,R*1.5),c,R*1.6,R*R*36,(1,.85,.65)); area((0,R*3,R*2.5),c,R*2,R*R*70); go(k,300,300,40,True)
if what=='crt':
    for k in('off','on'):
        wipe(); add('crt',m=dusty(.9) if k=='off' else None)
        if k=='on':
            m=picmat(ROOT+'build/crt-screen.png',1.3)
            G=9; vs=[(((i/8-.5)*2.82),.1-(.112*(1-((i/8-.5)*2)**2)+.092*(1-((j/8-.5)*2)**2))-.004,2.2+(j/8-.5)*2.2) for j in range(9) for i in range(9)]; me=bpy.data.meshes.new('s'); me.from_pydata(vs,[],[(j*9+i,j*9+i+1,j*9+i+10,j*9+i+9) for j in range(8) for i in range(8)]); uv=me.uv_layers.new(); uv.data.foreach_set('uv',[c for p in me.polygons for v in p.vertices for c in((v%9)/8,(v//9)/8)]); me.polygons.foreach_set('use_smooth',[True]*64); me.materials.append(m); o=bpy.data.objects.new('s',me); sc.collection.objects.link(o)
        c=(0,.55,1.9); look(c,-20,12,17,100); area((-7,-8,10),c,6,2600,(1,.96,.9)); area((8,-4,4),c,4,500,(1,.85,.65)); area((0,8,8),c,5,900); go('crt'+k,400,400,48,True)
if what=='office':
    wipe(); random.seed(3)
    fm=bpy.data.materials.new('fl'); fm.use_nodes=True; t=fm.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.75
    br=t.nodes.new('ShaderNodeTexBrick'); br.offset=0; br.inputs['Scale'].default_value=1; br.inputs['Mortar Size'].default_value=.012; br.inputs['Brick Width'].default_value=1; br.inputs['Row Height'].default_value=1; br.inputs['Color1'].default_value=br.inputs['Color2'].default_value=(.0044,.147,.0785,1); br.inputs['Mortar'].default_value=(.03,.24,.15,1); ge=t.nodes.new('ShaderNodeNewGeometry'); t.links.new(ge.outputs['Position'],br.inputs['Vector']); t.links.new(br.outputs[0],b.inputs['Base Color'])
    me=bpy.data.meshes.new('f'); me.from_pydata([(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[],[(0,1,2,3)]); me.materials.append(fm); sc.collection.objects.link(bpy.data.objects.new('f',me))
    dm=[dusty(k) for k in(.8,1.,1.15)]; z=0
    def lid(M,m=None,op=0,scr=None):
        add('L_base',par=M,m=m); add('L_deck',(0,0,.17),par=M,m=m); H=M@Matrix.Translation((0,1.2,.262))@Euler((math.radians(-op),0,0)).to_matrix().to_4x4(); add('L_lid',par=H,m=m); add('L_panel',par=H,m=None)
        if scr:
            o=quad([(-1.59,-2.23,-.0085),(1.59,-2.23,-.0085),(1.59,-.17,-.0085),(-1.59,-.17,-.0085)],scr); o.data.uv_layers[0].data.foreach_set('uv',[0,1,1,1,1,0,0,0]); o.matrix_world=H
    for i in range(10):
        M=Matrix.Translation((-2.3+random.uniform(-.13,.13),.9+random.uniform(-.13,.13),z))@Matrix.Rotation(math.radians(24+random.uniform(-9,9)),4,'Z')
        if i%3==1: lid(M,random.choice(dm)); z+=.36
        else: add('laptopB',par=M,m=random.choice(dm)); z+=.372
    lid(Matrix.Translation((2.0,-.7,0))@Matrix.Rotation(math.radians(-16),4,'Z'),None,112,picmat(ROOT+'build/ready-screen.png',1.1))
    add('coil',(-3.9,-2.1,0),(0,0,40),1,dm[0]); add('mouse',(4.3,-1.9,0),(0,0,-24)); add('hdd',(-.75,-2.5,0),(0,0,12)); add('hdd',(-1.95,-2.9,0),(0,0,-30))
    c=(.3,-.1,1.55); cd=look(c,-6,17,17.5,60); cd.dof.use_dof=True; cd.dof.focus_distance=17.2; cd.dof.aperture_fstop=.35
    area((-9,-6,12),(0,0,1),7,3000,(1,.95,.86)); area((9,-3,6),(1,0,1),4,600,(1,.8,.55)); area((2,10,8),(0,0,1),6,1100,(.85,1,.95)); go('office',1600,1100,56)

if what=='line':      # same camera and scale for both, so they stand on one ground line
    def shot(name,L,wd,ht,c,sw,sm=48):
        wipe(); [add(n,l,r,k) for n,l,r,k in L]; cd=look(c,-24,13,60,85); cd.type='ORTHO'; cd.ortho_scale=sw; R=5
        area((-R*1.6,-R*2.2,R*3),c,R*1.6,R*R*170,(1,.96,.9)); area((R*3,-R,R*1.5),c,R*1.3,R*R*40,(1,.85,.65)); area((0,R*3,R*2.5),c,R*2,R*R*80); go(name,wd,ht,sm,True)
    shot('cart',[('cart',(0,0,0),(0,0,0),1)],560,280,(-.4,0,1.55),10.6)
    J=dict(crateA=[('bundle',(-1.15,.1,.9),(0,0,8),.85),('fphone',(.5,-1.1,2.3),(40,0,30),1.3),('laptopB',(1.1,.3,2.2),(0,-34,12),.72),('tea',(.2,-.6,1.7),(10,8,0),1.1)],crateB=[('atta',(-1.3,0,1.1),(0,8,4),1.05),('bottle',(-.1,-.6,1.5),(14,14,0),1),('radio',(1.2,.1,1.7),(0,6,8),.72),('coil',(.5,-1.0,1.9),(0,10,0),.7)],crateC=[('carton',(-.9,.2,1.0),(0,0,6),.8),('keyboard',(1.0,-.1,2.4),(6,-48,14),.75),('newsH',(.9,-1.0,2.2),(52,0,6),.95)])
    for k,L in J.items(): shot(k,[('crate',(0,0,0),(0,0,0),1)]+L,300,240,(0,0,1.95),8.3)
