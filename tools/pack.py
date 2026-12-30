# Packs models, heap physics and the card mosaic into site/js/models.js
import pickle,json,zlib,base64,numpy as np,random
from shapely.geometry import Polygon,MultiPoint,box as sbox,Point
from shapely.ops import voronoi_diagram
D=pickle.load(open('build/models.pkl','rb')); J=json.load(open('build/sim.json')); blob=b''; H=dict(models={},atlas=2048)
def push(a):
    global blob
    while len(blob)%4: blob+=b'\0'
    o=len(blob); blob+=a.tobytes(); return o
for n,d in D.items():
    if n=='cart': continue
    c=np.array(J['c'].get(n,[0,0,0])) if n[:2]!='L_' else np.zeros(3)
    V=d['V']-c; V=np.stack([V[:,0],V[:,2],-V[:,1]],1); N=np.stack([d['N'][:,0],d['N'][:,2],-d['N'][:,1]],1)
    s=float(np.abs(V).max()); k=len(V)
    # reorder vertices by first use: smaller file, faster draw
    F=d['F'].reshape(-1); _,fi=np.unique(F,return_index=True); od=F[np.sort(fi)]; inv=np.full(k,0); inv[od]=np.arange(len(od)); F=inv[F]
    V,N,UV,C,A,MR=V[od],N[od],d['UV'][od],d['C'][od],d['AO'][od],d['MR'][od]; k=len(od)
    P=np.round(V/s*32767).astype('<i2')
    H['models'][n]=dict(v=k,i=len(F),s=round(s,5),b=[V.min(0).round(3).tolist(),V.max(0).round(3).tolist()],
      p=push(P),n=push(np.round(N*127).clip(-127,127).astype('i1')),u=push(np.round(UV*65535).astype('<u2')),c=push(np.round(np.c_[C,A]*255).astype('u1')),m=push(np.round(MR*255).astype('u1')),x=push(F.astype('<u2')))
fr=J['frames']; idx=list(range(0,len(fr)-1,3))+[len(fr)-1]; T=np.zeros((len(idx),len(J['order']),7),'f8')
last=None
for a,f in enumerate(idx):
    for i,p in enumerate(fr[f]):
        if p is None: T[a,i]=[0,0,0,0,0,0,0]
        else:
            q=np.array([p[3],p[5],-p[4],p[6]]); 
            if a and T[a-1,i,3:].any() and np.dot(T[a-1,i,3:],q)<0: q=-q
            T[a,i]=[p[0],p[2],-p[1],*q]
H['order']=J['order']; H['sim']=dict(f=len(idx),step=3,o=0)
q=np.zeros(T.shape,'<i2'); q[...,:3]=np.round(T[...,:3]*2000); q[...,3:]=np.round(T[...,3:]*32000)
q=q.transpose(1,2,0); dq=np.diff(q.astype(int),axis=2,prepend=0).astype('<i2')     # per item, per channel, as differences
H['sim']['o']=push(dq)
# mosaic: 5.4 x 3.4 card cut into shards
random.seed(5); rng=np.random.default_rng(5); W,Ht,R=5.4,3.4,.3
card=sbox(-W/2+R,-Ht/2+R,W/2-R,Ht/2-R).buffer(R,quad_segs=6)
pts=np.c_[rng.uniform(-W/2,W/2,300),rng.uniform(-Ht/2,Ht/2,300)]
def cells(pts):
    vd=voronoi_diagram(MultiPoint(pts),envelope=sbox(-6,-6,6,6)); return [g.intersection(card) for g in vd.geoms if g.intersects(card)]
for _ in range(2): pts=np.array([[g.centroid.x,g.centroid.y] for g in cells(pts) if not g.is_empty])
pal=['#E2DFD4','#C08E58','#2468B0','#E8B018','#A83226','#1F7A52','#CFC8B2','#AEB4B8','#2B2D30','#A9CFD6']; wt=[5,4,4,4,3,5,4,2,2,3]
sh=[]
for g in cells(pts):
    c=g.centroid; g=g.buffer(-.014,join_style=2).simplify(.008)
    if g.is_empty or g.geom_type!='Polygon' or g.area<.004: continue
    # writing area (lower left, and the band at the top left) stays one deep green
    dark=c.x+c.y*.12<.62+rng.uniform(-.2,.2) or (c.y>.8 and c.x<1.25)
    col=10 if dark else random.choices(range(10),wt)[0]
    P=np.array(g.exterior.coords)[:-1]; 
    if Polygon(P).exterior.is_ccw is False: P=P[::-1]
    sh.append([col,round(c.x,3),round(c.y,3)]+(P-np.array([c.x,c.y])).round(3).reshape(-1).tolist())
H['card']=dict(w=W,h=Ht,pal=pal+['#0B4F39'],shards=sh)
raw=json.dumps(H,separators=(',',':'),ensure_ascii=True).encode(); head=len(raw).to_bytes(4,'little')+raw; head+=b' '*(-len(head)%4)
z=zlib.compress(head+blob,9)
open('site/js/models.js','w').write('window.EG_DATA="'+base64.b64encode(z).decode()+'";\nwindow.EG_ATLAS="data:image/webp;base64,'+base64.b64encode(open('build/atlas.webp','rb').read()).decode()+'";\n')
import os
open('site/js/shards.js','w').write('window.EG_SHARDS='+json.dumps(dict(H['card'],bytes=os.path.getsize('site/js/models.js')),separators=(',',':'))+';\nwindow.EG_LOGO="data:image/svg+xml;base64,'+base64.b64encode(open('site/assets/logo.svg','rb').read()).decode()+'";\n')
print('shards',len(sh),'raw',len(head+blob)//1024,'KB, packed',len(z)//1024,'KB, js',len(z)*4//3//1024,'KB','frames',len(idx))
json.dump(sh,open('build/shards.json','w'))
