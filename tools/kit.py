import os,sys; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
# Small modelling kit on top of Blender (bpy). 1 unit = 10 cm, z is up.
import bpy, bmesh, math, json, numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
AT=json.load(open(ROOT+'build/atlas.json'))
def hx(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in(0,2,4))   # stays sRGB 0-1
class Model:
    def __init__(s,name): s.name=name; s.V=[];s.N=[];s.UV=[];s.C=[];s.MR=[];s.F=[]; s.n=0; s.groups=[]
    def add(s,V,N,UV,C,MR,F):
        s.V.append(V);s.N.append(N);s.UV.append(UV);s.C.append(C);s.MR.append(MR);s.F.append(F+s.n); s.n+=len(V)
    def arrays(s): return [np.concatenate(a) for a in(s.V,s.N,s.UV,s.C,s.MR,s.F)]
WH=np.array([(AT['white'][0]+8)/2048,(AT['white'][1]+8)/2048])
def put(model,bm,col,metal=0.,rough=.6,at=(0,0,0),rot=(0,0,0),tex=None,axis=None,smooth=35,bevel=0,seg=1,limit=30,box=None,flip=False,wn=True):
    """bm -> model. tex = atlas region projected along axis ('+z','-y',...) onto faces that face that way."""
    if bevel>0:
        es=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(limit)]
        bmesh.ops.bevel(bm,geom=es,offset=bevel,segments=seg,profile=.6,affect='EDGES',clamp_overlap=True)
    bmesh.ops.triangulate(bm,faces=bm.faces)
    me=bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    me.set_sharp_from_angle(angle=math.radians(smooth))
    ob=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(ob)
    if wn:
        m=ob.modifiers.new('w','WEIGHTED_NORMAL'); m.keep_sharp=True; m.weight=60
    ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    nl=len(ev.loops); P=np.empty(len(ev.vertices)*3); ev.vertices.foreach_get('co',P); P=P.reshape(-1,3)
    vi=np.empty(nl,int); ev.loops.foreach_get('vertex_index',vi)
    NN=np.empty(nl*3); ev.corner_normals.foreach_get('vector',NN); NN=NN.reshape(-1,3)
    FN=np.empty(len(ev.polygons)*3); ev.polygons.foreach_get('normal',FN); FN=np.repeat(FN.reshape(-1,3),3,0)
    LP=P[vi]; UV=np.tile(WH,(nl,1))
    if tex:
        ax='xyz'.index(axis[1]); sg=1 if axis[0]=='+' else -1
        m=FN[:,ax]*sg>.72
        lo,hi=(P.min(0),P.max(0)) if box is None else (np.array(box[0]),np.array(box[1]))
        q=(LP-lo)/np.maximum(hi-lo,1e-6)
        u,v={'+z':(q[:,0],1-q[:,1]),'-z':(1-q[:,0],1-q[:,1]),'-y':(q[:,0],1-q[:,2]),'+y':(1-q[:,0],1-q[:,2]),'+x':(q[:,1],1-q[:,2]),'-x':(1-q[:,1],1-q[:,2])}[axis]
        if flip: u,v=v,1-u
        x,y,w,h=AT[tex]; pad=1.5
        UV[m,0]=((x+pad)+np.clip(u[m],0,1)*(w-2*pad))/2048; UV[m,1]=((y+pad)+np.clip(v[m],0,1)*(h-2*pad))/2048
    if tex is None and axis and axis[0]=='c':      # wrap a region round the z axis: axis='cyl:bottle'
        x,y,w,h=AT[axis[4:]]; cen=LP.reshape(-1,3,3).mean(1); ca=np.repeat(np.arctan2(cen[:,1],cen[:,0]),3)
        a=np.arctan2(LP[:,1],LP[:,0]); a=ca+((a-ca+np.pi)%(2*np.pi)-np.pi); u=np.clip(a/(2*np.pi)+.5,0,1); v=1-(LP[:,2]-P[:,2].min())/(np.ptp(P[:,2]))
        UV[:,0]=(x+2+u*(w-4))/2048; UV[:,1]=(y+2+v*(h-4))/2048
    ob.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    from mathutils import Euler
    M=np.array(Euler([math.radians(a) for a in rot]).to_matrix())
    LP=LP@M.T+np.array(at); NN=NN@M.T
    key=np.round(np.concatenate([LP*4000,NN*60,UV*4096],1)).astype(np.int64)
    _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1)
    k=len(ix); c=np.tile(np.array(hx(col) if isinstance(col,str) else col),(k,1))
    model.add(LP[ix],NN[ix],UV[ix],c,np.tile([metal,rough],(k,1)),inv.reshape(-1,3))
def ring(w,d,r,seg):
    r=min(r,w/2-1e-3,d/2-1e-3); out=[]
    for cx,cy,a0 in((w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)):
        for i in range(seg+1):
            a=math.radians(a0+90*i/seg); out.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return out
def loft(rings,cap=(1,1)):
    """rings: list of (list of 2D points, z, (ox,oy))"""
    bm=bmesh.new(); L=[]
    for pts,z,*o in rings:
        ox,oy=o[0] if o else (0,0); L.append([bm.verts.new((p[0]+ox,p[1]+oy,z)) for p in pts])
    n=len(L[0])
    for a,b in zip(L,L[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    if cap[0]: bm.faces.new(L[0][::-1])
    if cap[1]: bm.faces.new(L[-1])
    return bm
def slab(w,d,h,r=.1,b=.03,seg=4,bs=2):
    """rounded-corner plate with softened top and bottom edges, z from 0 to h"""
    R=[]
    for i in range(bs+1):
        a=math.pi/2*i/bs; R.append((ring(w-2*b*(1-math.sin(a)),d-2*b*(1-math.sin(a)),max(r-b*(1-math.sin(a)),.01),seg),b*(1-math.cos(a))))
    for i in range(bs+1):
        a=math.pi/2*i/bs; R.append((ring(w-2*b*(1-math.cos(a)),d-2*b*(1-math.cos(a)),max(r-b*(1-math.cos(a)),.01),seg),h-b+b*math.sin(a)))
    return loft(R)
def box(w,d,h):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); 
    for v in bm.verts: v.co=Vector((v.co.x*w,v.co.y*d,(v.co.z+.5)*h))
    return bm
def lathe(prof,seg=20,cap=(0,0)):
    return loft([([(r*math.cos(2*math.pi*i/seg),r*math.sin(2*math.pi*i/seg)) for i in range(seg)],z) for r,z in prof],cap)
def tube(path,r,seg=6,closed=False,taper=None):
    bm=bmesh.new(); P=[Vector(p) for p in path]; n=len(P); L=[]; up=Vector((0,0,1)); prev=None
    for i,p in enumerate(P):
        t=(P[(i+1)%n]-P[i-1]) if closed else (P[min(i+1,n-1)]-P[max(i-1,0)])
        t.normalize()
        if prev is None: a=t.cross(up if abs(t.z)<.9 else Vector((1,0,0))).normalized()
        else: a=(prev-t*prev.dot(t)).normalized()
        prev=a; b=t.cross(a); rr=r*(taper[i] if taper else 1)
        L.append([bm.verts.new(p+a*rr*math.cos(2*math.pi*k/seg)+b*rr*math.sin(2*math.pi*k/seg)) for k in range(seg)])
    for i in range(n if closed else n-1):
        A,B=L[i],L[(i+1)%n]
        for k in range(seg): bm.faces.new((A[k],B[k],B[(k+1)%seg],A[(k+1)%seg]))
    if not closed: bm.faces.new(L[0]); bm.faces.new(L[-1][::-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return bm
def smoothpath(pts,k=4,closed=False):
    P=[np.array(p,float) for p in pts]; n=len(P); out=[]
    for i in range(n if closed else n-1):
        g=lambda j:P[j%n] if closed else P[min(max(j,0),n-1)]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for s in range(k):
            t=s/k; out.append(tuple(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)))
    if not closed: out.append(tuple(P[-1]))
    return out
def ao(model,rays=40,dist=1.2,ground=None,strength=1.):
    V,N,UV,C,MR,F=model.arrays()
    t=BVHTree.FromPolygons([tuple(v) for v in V],[tuple(int(i) for i in f) for f in F])
    rng=np.random.default_rng(1); u=rng.random((rays,2)); ph=2*np.pi*(np.arange(rays)*.618%1); r=np.sqrt((np.arange(rays)+.5)/rays); H=np.stack([r*np.cos(ph),r*np.sin(ph),np.sqrt(1-r*r)],1)
    out=np.ones(len(V))
    for i in range(len(V)):
        n=Vector(N[i]); 
        if n.length<.1: continue
        n.normalize(); a=n.orthogonal().normalized(); b=n.cross(a); o=Vector(V[i])+n*.012; h=0
        for q in H:
            dr=a*q[0]+b*q[1]+n*q[2]; hit=t.ray_cast(o,dr,dist)
            if hit[0] is not None: h+=1-(hit[3]/dist)*.7
        out[i]=1-strength*h/rays
    return np.clip(out,.12,1)
