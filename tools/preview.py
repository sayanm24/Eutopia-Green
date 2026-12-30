import os,sys; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import bpy,pickle,numpy as np,math,sys
D=pickle.load(open(ROOT+'build/models.pkl','rb')); bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
mat=bpy.data.materials.new('m'); mat.use_nodes=True; nt=mat.node_tree; b=nt.nodes['Principled BSDF']
im=nt.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(ROOT+'build/atlas.png')
at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='C'; mr=nt.nodes.new('ShaderNodeAttribute'); mr.attribute_name='MR'
mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1
nt.links.new(im.outputs[0],mx.inputs[6]); nt.links.new(at.outputs[0],mx.inputs[7]); nt.links.new(mx.outputs[2],b.inputs['Base Color'])
sp=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(mr.outputs[0],sp.inputs[0]); nt.links.new(sp.outputs[0],b.inputs['Metallic']); nt.links.new(sp.outputs[1],b.inputs['Roughness'])
names=sys.argv[1].split(',') if len(sys.argv)>1 else list(D)
cols=int(sys.argv[2]) if len(sys.argv)>2 else 6; gap=5
for i,n in enumerate(names):
    d=D[n]; me=bpy.data.meshes.new(n); V=d['V'].copy(); 
    me.from_pydata(V.tolist(),[],d['F'].tolist()); F=d['F'].reshape(-1)
    uv=me.uv_layers.new(); q=d['UV'][F].copy(); q[:,1]=1-q[:,1]; uv.data.foreach_set('uv',q.astype('f4').reshape(-1)); me.update()
    lin=np.where(d['C']<=.04045,d['C']/12.92,((d['C']+.055)/1.055)**2.4)
    a=me.attributes.new('C','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[lin,np.ones(len(V))].astype('f4').reshape(-1))
    a=me.attributes.new('MR','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[d['MR'],np.zeros(len(V)),np.ones(len(V))].astype('f4').reshape(-1))
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.update(); me.validate(); me.materials.append(mat)
    o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); o.location=((i%cols)*gap,-(i//cols)*gap*1.15,0); s=1 if np.ptp(V,0).max()>2 else 1.9; o.scale=(s,s,s); o.rotation_euler=(0,0,math.radians(-28))
rows=(len(names)+cols-1)//cols
fl=bpy.data.meshes.new('f'); fl.from_pydata([(-99,-99,-.35),(99,-99,-.35),(99,99,-.35),(-99,99,-.35)],[],[(0,1,2,3)]); fm=bpy.data.materials.new('f'); fm.use_nodes=True; fm.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.02,.17,.09,1); fl.materials.append(fm); sc.collection.objects.link(bpy.data.objects.new('f',fl))
c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co; c.type='ORTHO'; c.ortho_scale=cols*gap*1.02
from mathutils import Vector
ctr=Vector(((cols-1)*gap/2,-(rows-1)*gap*1.15/2,.8)); dr=Vector((0,-1,.95)).normalized(); co.location=ctr+dr*60; co.rotation_euler=(-dr).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6
l=bpy.data.lights.new('l','SUN'); l.energy=3.5; l.angle=.15; lo=bpy.data.objects.new('l',l); lo.rotation_euler=(math.radians(42),math.radians(18),math.radians(20)); sc.collection.objects.link(lo)
sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.render.resolution_x=1500; sc.render.resolution_y=int(1500*rows*1.15*.75/cols*1.05); sc.view_settings.view_transform='AgX'; sc.render.filepath='/tmp/p.png'; bpy.ops.render.render(write_still=True)
