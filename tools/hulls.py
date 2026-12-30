import os,sys; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import pickle,json,numpy as np
from scipy.spatial import ConvexHull
D=pickle.load(open(ROOT+'build/models.pkl','rb')); o={}
for n,d in D.items():
    if n[:2]=='L_' or n in('crate','cart'): continue
    V=d['V']; 
    if n=='coil': V=V[np.abs(V[:,0])<1.1]
    V=V[ConvexHull(V).vertices]; lo,hi=d['V'].min(0),d['V'].max(0)
    if n=='radio': V=V[V[:,2]<2.3]
    c=(V.max(0)+V.min(0))/2; o[n]=dict(c=c.tolist(),v=(V-c).round(4).reshape(-1).tolist())
o['laptop']=dict(c=[0,0,.18],v=[k for x in(-1.75,1.75) for y in(-1.225,1.225) for z in(-.18,.18) for k in(x,y,z)])
json.dump(o,open(ROOT+'build/hulls.json','w'))
