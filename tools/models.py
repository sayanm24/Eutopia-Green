import os,sys; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import sys; sys.path.insert(0,ROOT+'tools')
from kit import *
import pickle, random, time
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(7); M={}
BEIGE='#CFC8B2'; BEIGE2='#BDB59D'; DARK='#2B2D30'; BLK='#191B1D'; STEEL='#B9BDC0'; ALU='#C9CDD0'
import bmesh
def sheet(vs,fs):
    b=bmesh.new(); v=[b.verts.new(p) for p in vs]
    for f in fs: b.faces.new([v[i] for i in f])
    return b
def new(n): M[n]=Model(n); return M[n]
def keys(m,z,x0,y0,w,d,cols,rows,tex,kc,kh=.05,gap=.03,rough=.55,wide=True):
    cw,ch=w/cols,d/rows; bx=((x0,y0,0),(x0+w,y0+d,1))
    for r in range(rows):
        c=0
        while c<cols:
            k=1
            if r==rows-1 and c==3 and wide: k=6
            elif (r,c) in((2,12),(3,11)) and wide: k=2
            kw,kd=cw*k-gap,ch-gap; cx=x0+cw*c+cw*k/2; cy=y0+d-ch*r-ch/2; s=min(cw,ch)*.11
            bm=loft([([(-kw/2,-kd/2),(kw/2,-kd/2),(kw/2,kd/2),(-kw/2,kd/2)],0),([(-kw/2+s*.35,-kd/2+s*.35),(kw/2-s*.35,-kd/2+s*.35),(kw/2-s*.35,kd/2-s*.35),(-kw/2+s*.35,kd/2-s*.35)],kh*.8),([(-kw/2+s,-kd/2+s),(kw/2-s,-kd/2+s),(kw/2-s,kd/2-s),(-kw/2+s,kd/2-s)],kh)],(0,1))
            bmesh.ops.translate(bm,verts=bm.verts,vec=(cx,cy,z)); put(m,bm,kc,0,rough,tex=tex,axis='+z',box=bx,smooth=50); c+=k
# ---- the main laptop, in parts that come apart -------------------------------------------------
W,D=3.5,2.45
m=new('L_base')
put(m,slab(W,D,.16,.16,.05),'#3A3D40',.1,.5)
put(m,slab(W-.14,D-.14,.05,.12,.01),'#26282A',0,.8,at=(0,0,.118))
for i in range(12): put(m,box(.9,.028,.03),BLK,0,.8,at=(-.9,.35+i*.055,-.012))
for x in(-1.5,1.5):
    for y in(-1,1): put(m,lathe([(.12,0),(.12,-.03),(.09,-.045)][::-1],14,(1,0)),BLK,0,.9,at=(x,y,0))
for i,(y,w) in enumerate(((.7,.26),(.35,.17),(.12,.17),(-.15,.2))): put(m,box(.03,w,.07),(.75,.77,.78) if i else (.1,.1,.11),.8 if i else 0,.3,at=(W/2-.008,y,.05))
for i,(y,w) in enumerate(((.8,.3),(.4,.17),(0,.6))): put(m,box(.03,w,.07 if i<2 else .025),(.7,.72,.74) if i==1 else (.09,.09,.1),.7 if i==1 else 0,.35,at=(-W/2+.008,y,.05))
for x in(-1.15,1.15): put(m,lathe([(.07,-.32),(.07,.32)],12,(1,1)),'#1F2123',.3,.4,at=(x,D/2-.06,.18),rot=(0,90,0))
m=new('L_board')
put(m,slab(3.0,1.15,.035,.05,.008,2,1),'#FFFFFF',0,.45,tex='pcb',axis='+z')
for x,y,w,d,h in((-.35,.1,.42,.42,.06),(.35,.2,.3,.3,.05),(.9,-.25,.22,.3,.04),(-.95,-.3,.26,.18,.04),(1.2,.3,.16,.16,.05),(.2,-.38,.36,.12,.04)):
    put(m,box(w,d,h),'#1B1D20',0,.35,at=(x,y,.035),bevel=.01)
put(m,box(.3,.3,.03),STEEL,1,.22,at=(-.35,.1,.095),bevel=.008)
for j in range(2):
    put(m,box(1.1,.24,.045),'#1E6B4B',0,.5,at=(.75,-.02+.0*j-.0+(.0),.06+j*.06),bevel=.004)
    for k in range(4): put(m,box(.2,.15,.03),'#17191B',0,.4,at=(.35+k*.27,-.02,.1+j*.06))
put(m,tube(smoothpath([(-.35,.1,.15),(-.75,.22,.15),(-1.05,.36,.14),(-1.2,.4,.13)],4),.045,8),'#C77B4A',1,.25)
put(m,lathe([(.36,0),(.36,.13),(.33,.14),(.29,.14),(.29,.05),(.0,.05)],26),'#2A2C2F',0,.5,at=(-1.12,.1,.03))
for k in range(17):
    a=2*math.pi*k/17; bm=box(.17,.012,.07); put(m,bm,'#4A4E52',0,.4,at=(-1.12+.19*math.cos(a),.1+.19*math.sin(a),.09),rot=(0,0,math.degrees(a)+28))
put(m,lathe([(.1,0),(.1,.09),(.07,.1),(0,.1)],16),'#33363A',0,.35,at=(-1.12,.1,.08))
for i in range(12): put(m,lathe([(.03,0),(.03,.07),(.024,.075),(0,.075)],8),(.75,.76,.78),.9,.3,at=(random.uniform(-.1,1.35),random.choice((-.47,.46)),.03))
m=new('L_batt')
put(m,slab(1.62,.62,.1,.06,.02,3,1),'#FFFFFF',0,.5,tex='batt',axis='+z')
put(m,tube(smoothpath([(.6,.3,.05),(.62,.42,.05),(.52,.5,.04)],3),.018,5),'#C23B2E',0,.5); put(m,tube(smoothpath([(.66,.3,.05),(.68,.42,.05),(.58,.52,.04)],3),.018,5),'#1B1C1E',0,.5)
m=new('L_ssd'); put(m,box(.82,.24,.03),'#1D5A8C',0,.45,bevel=.006); 
for k in range(3): put(m,box(.2,.17,.03),'#15171A',0,.35,at=(-.24+k*.25,0,.03),bevel=.005)
put(m,box(.04,.2,.02),'#D9B45A',1,.3,at=(.42,0,.006))
m=new('L_deck')
put(m,slab(W,D,.09,.16,.03),'#9EA3A6',.55,.38)
put(m,slab(3.12,1.12,.02,.06,.008,2,1),'#1C1E20',0,.7,at=(0,.33,.078))
keys(m,.095,-1.5,-.18,3.0,1.03,14,5,'lapkeys','#FFFFFF',.035,.026,.5)
put(m,slab(1.02,.62,.012,.05,.005,3,1),'#8A8F92',.5,.3,at=(0,-.72,.086))
for s in(-1,1):
    for i in range(3):
        for j in range(12): put(m,lathe([(.014,0),(0,.001)],5),BLK,0,.9,at=(s*1.2+(j-5.5)*.05,1.06+i*.045,.0915))
put(m,slab(.42,.24,.006,.02,.002,2,1),'#FFFFFF',0,.5,at=(-1.42,-.95,.0885),tex='sticker',axis='+z')
m=new('L_lid')   # hinge line at y=0, lid lies along -y when closed, screen faces down (-z)
put(m,slab(W,D-.04,.08,.16,.035),'#8F9497',.6,.36,at=(0,-(D-.04)/2,.012))
m=new('L_panel')
f=.13; w2,h2=W-.06,D-.1
put(m,slab(w2,h2,.02,.13,.006,3,1),'#1A1C1E',0,.45,at=(0,-(D-.04)/2,-.006))
put(m,lathe([(.02,0),(0,.001)],10),'#3E5570',.3,.1,at=(0,-h2+.0,-.0075),rot=(180,0,0))
# ---- one-piece things ------------------------------------------------------------------------
m=new('laptopB')
put(m,slab(3.3,2.6,.2,.12,.05),'#2D3034',.1,.5); put(m,slab(3.3,2.6,.14,.12,.05),'#3B4A5E',.35,.42,at=(0,0,.215))
put(m,box(3.1,2.4,.03),BLK,0,.9,at=(0,0,.19)); put(m,box(.7,.03,.09),(.12,.12,.13),0,.4,at=(.8,-1.3,.05))
for i,x in enumerate((-1.2,-.95,-.5)): put(m,box(.16,.03,.07),STEEL,.8,.3,at=(x,-1.297,.06))
for i in range(10): put(m,box(.03,.05,.09),BLK,0,.8,at=(-1.648,-.9+i*.09,.06))
m=new('crt')
R=lambda w,h,r:ring(w,h,r,3)
I_=(0,-.15)
bm=loft([(R(2.8,2.2,.12),.13,I_),(R(2.86,2.26,.14),.1,I_),(R(3.08,2.48,.16),-.03,I_),(R(3.5,3.1,.18),-.02),(R(3.62,3.22,.22),.06),(R(3.62,3.22,.22),.5),(R(3.45,3.05,.2),.62),(R(3.1,2.75,.25),1.3,(0,.02)),(R(2.2,2.0,.3),2.3,(0,.05)),(R(1.5,1.4,.25),2.6,(0,.05)),(R(1.4,1.3,.25),3.0,(0,.05))],(0,1)); put(m,bm,BEIGE,0,.55,rot=(-90,0,0),at=(0,0,2.05),smooth=28)
# screen: recess and curved glass, facing -y
bm=bmesh.new(); G=[[bm.verts.new((( i/8-.5)*2.84,(j/7-.5)*2.22,.11*(1-((i/8-.5)*2)**2)*(1)+.09*(1-((j/7-.5)*2)**2))) for i in range(9)] for j in range(8)]
for j in range(7):
    for i in range(8): bm.faces.new((G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]))
put(m,bm,'#1D2A28',.1,.07,rot=(90,0,0),at=(0,.1,2.2),smooth=60)
for i in range(4): put(m,box(.16,.05,.08),BEIGE2,0,.5,at=(.5+i*.24,-.02,.62),bevel=.015)
put(m,lathe([(.09,0),(.09,.06),(.07,.075),(0,.075)],14),BEIGE2,0,.5,rot=(90,0,0),at=(1.5,-.0,.66)); put(m,box(.05,.04,.03),'#3BC46B',0,.3,at=(1.32,-.03,.65))
for i in range(9): put(m,box(1.9-.05*i,.05,.05),'#6E6856',0,.9,at=(0,.86+i*.13,(3.575-(.24+i*.13)*.25 if i<4 else 3.405-(i*.13-.44)*.405)-.036),rot=(-14 if i<4 else -22,0,0))
put(m,loft([(R(1.5,1.5,.5),.18),(R(1.0,1.0,.4),.3),(R(1.0,1.0,.4),.55)]),BEIGE2,0,.55,at=(0,.7,0)); put(m,slab(2.3,2.1,.2,.7,.07,5),BEIGE,0,.55,at=(0,.7,0))
m=new('tower')
put(m,slab(1.85,4.1,4.1,.05,.03,2,1),BEIGE2,0,.6); put(m,slab(1.9,.26,4.15,.09,.05,3,2),BEIGE,0,.55,at=(0,-2.1,0))
for z in(3.45,2.95): put(m,box(1.5,.05,.42),BEIGE,0,.5,at=(0,-2.235,z),bevel=.02); put(m,box(1.3,.03,.02),'#6E6856',0,.9,at=(0,-2.262,z+.12)); put(m,box(.17,.05,.06),BEIGE2,0,.5,at=(.55,-2.262,z+.05),bevel=.01)
put(m,box(1.05,.05,.26),BEIGE,0,.5,at=(0,-2.235,2.52),bevel=.02); put(m,box(.86,.03,.05),BLK,0,.8,at=(0,-2.262,2.64)); 
put(m,lathe([(.17,0),(.17,.05),(.14,.07),(0,.07)],18),BEIGE2,0,.4,rot=(90,0,0),at=(.0,-2.22,1.85)); put(m,lathe([(.07,0),(.07,.05),(0,.055)],12),BEIGE2,0,.4,rot=(90,0,0),at=(0,-2.22,1.5))
for i in range(2): put(m,box(.09,.03,.05),('#3BC46B','#E0A020')[i],0,.3,at=(-.1+i*.2,-2.235,1.3))
for i in range(9): put(m,box(1.3,.03,.045),'#6E6856',0,.9,at=(0,-2.226,.3+i*.09))
for i in range(8): put(m,box(.02,1.1,.05),'#5E5948',0,.9,at=(.924,1,.7+i*.13)); put(m,box(.02,1.1,.05),'#5E5948',0,.9,at=(-.924,1,.7+i*.13))
put(m,box(1.7,.03,3.9),STEEL,.8,.45,at=(0,2.045,.1)); put(m,box(1.4,.03,.75),'#3A3D40',.4,.6,at=(0,2.06,3.1))
for i in range(6): put(m,box(1.1,.03,.12),'#8D9194',.8,.4,at=(0,2.065,.4+i*.2))
m=new('keyboard')
put(m,slab(4.4,1.55,.2,.1,.06,3),BEIGE,0,.55); put(m,slab(4.15,1.15,.03,.05,.01,2,1),BEIGE2,0,.7,at=(0,-.08,.185))
keys(m,.21,-2.0,-.62,3.0,1.08,14,5,'beigekeys','#E4DECB',.1,.03,.5); keys(m,.21,1.12,-.62,.86,1.08,4,5,None,'#D3CCB6',.1,.03,.5,False)
put(m,tube(smoothpath([(-1.2,.77,.1),(-1.2,1.1,.08),(-.7,1.35,.05),(0,1.2,.05),(.3,1.45,.05)],4),.035,6),BEIGE2,0,.6)
m=new('mouse')
bm=loft([(ring(.62,1.05,.28,4),0),(ring(.66,1.1,.3,4),.08),(ring(.64,1.06,.3,4),.2,(0,.02)),(ring(.5,.86,.24,4),.31,(0,.05)),(ring(.26,.5,.12,4),.37,(0,.08))]); put(m,bm,BEIGE,0,.5,smooth=70)
put(m,lathe([(.09,-.035),(.1,-.02),(.1,.02),(.09,.035)],14,(1,1)),'#4A4C4E',0,.5,rot=(0,90,0),at=(0,-.3,.27)); put(m,box(.012,.36,.05),'#6E6856',0,.9,at=(0,-.3,.265),rot=(14,0,0))
put(m,tube(smoothpath([(0,-.52,.12),(.05,-.8,.05),(.5,-1.1,.04),(.95,-.8,.04),(.9,-.2,.04),(1.1,.3,.04)],4),.03,6),BEIGE2,0,.6)
m=new('fphone')
put(m,slab(.5,1.15,.17,.14,.055,4,3),'#3E5A78',.1,.38); put(m,slab(.45,1.08,.02,.12,.008,4,1),'#C9CED0',.3,.35,at=(0,0,.16),tex='fphone',axis='+z')
for i in range(12): put(m,slab(.115,.07,.02,.03,.008,2,1),'#EDEFEE',0,.5,at=(-.14+(i%3)*.133,-.085-(i//3)*.112,.175),tex='fphone',axis='+z',box=((-.225,-.54,0),(.225,.54,1)) if 0 else None) if 0 else None
put(m,slab(.13,.09,.025,.04,.01,3,1),'#8E979C',.6,.25,at=(0,.06,.175)); put(m,tube([(.18,.5,.09),(.18,.72,.09)],.035,8),'#1E2124',0,.5)
m=new('sphone')
put(m,slab(.72,1.48,.09,.11,.035,4,2),'#B9BCC0',.7,.3); put(m,slab(.68,1.44,.012,.095,.004,4,1),'#FFFFFF',.05,.12,at=(0,0,.084),tex='crack',axis='+z')
put(m,slab(.2,.34,.025,.08,.01,3,1),'#2A2C2F',.2,.3,at=(-.2,.48,-.02)); 
for y in(.56,.4): put(m,lathe([(.055,0),(.055,-.02),(.0,-.02)][::-1],12),'#0E1012',.4,.1,at=(-.2,y,-.012))
m=new('hdd')
put(m,slab(1.02,1.47,.26,.05,.02,2,1),'#A9ADB0',.85,.4); put(m,box(.8,1.1,.012),'#FFFFFF',0,.5,at=(0,.05,.256),tex='hdd',axis='+z'); put(m,box(.95,1.3,.03),'#FFFFFF',0,.5,at=(0,-.02,-.02),tex='pcb',axis='-z')
for x in(-.44,.44):
    for y in(-.65,.65): put(m,lathe([(.035,0),(.035,.01),(0,.012)],8),'#55585B',.9,.4,at=(x,y,.255))
m=new('radio')
put(m,slab(3.0,.72,1.8,.12,.07,4,2),'#A83226',0,.42); put(m,slab(2.8,.03,1.6,.01,.01,1,1),'#F1E8CF',0,.5,at=(0,-.355,.1),tex='radio',axis='-y')
for x,z,r in((.75,.42,.21),(.75,.95,.14),(1.18,.95,.14)): put(m,lathe([(r,0),(r,.14),(r*.86,.18),(0,.18)],22),'#E9E2CC',.2,.35,rot=(90,0,0),at=(x,-.36,z+.0))
put(m,tube(smoothpath([(-1.3,0,1.75),(-1.3,0,2.05),(-1.1,0,2.2),(1.1,0,2.2),(1.3,0,2.05),(1.3,0,1.75)],3),.06,8),'#2A2422',0,.5)
put(m,tube([(1.3,.25,1.8),(1.55,.25,2.6),(1.9,.25,3.7)],.022,6),STEEL,1,.2); put(m,lathe([(.045,-.04),(.045,.04)],8,(1,1)),STEEL,1,.2,at=(1.9,.25,3.72))
m=new('coil')
pts=[]; 
for i in range(76):
    a=i/15*2*math.pi; r=.62+.07*math.sin(i*1.3)+.05*(i//15); pts.append((r*math.cos(a),r*.86*math.sin(a),.07+.075*(i//15)+.03*math.sin(i*.9)))
put(m,tube(pts+[(1.0,.3,.1),(1.3,.1,.06)],.045,6),'#1C1E20',0,.55)
put(m,slab(.34,.3,.24,.09,.04,3,1),'#1C1E20',0,.5,at=(1.5,.02,0)); 
for y,z,r in((-.05,.08,.03),(.12,.08,.03),(.035,.18,.036)): put(m,lathe([(r,0),(r,.2),(r*.6,.22),(0,.22)],8),'#D6B25C',1,.25,rot=(0,90,0),at=(1.66,y-.02,z))
put(m,tube([(0,-.95,.18),(0,-.3,.18)],.09,8),'#D8D3C4',0,.7)
# ---- household waste
m=new('bundle')
z=0
for i in range(9):
    h=random.uniform(.13,.2); put(m,slab(2.9+random.uniform(-.07,.07),2.05+random.uniform(-.06,.06),h-.008,.03,h*.34,1,2),(.94,.93,.89) if i%3 else (.87,.86,.8),0,.92,at=(random.uniform(-.05,.05),random.uniform(-.05,.05),z),rot=(0,0,random.uniform(-2.2,2.2)),tex='news' if i==8 else ('newsside'),axis='+z' if i==8 else '-y'); z+=h
H=z
def twine(p,**k): put(m,tube(p,.03,5,True),'#A9793C',0,.95,smooth=80)
def band(w,h0,ax,off):
    q=[]; r=.05
    for a,b in((-w/2-.03,-.03),(0,-.045),(w/2+.03,-.03),(w/2+.05,h0*.5),(w/2+.02,h0+.03),(0,h0+.03),(-w/2-.02,h0+.03),(-w/2-.05,h0*.5)): q.append((a,off,b) if ax=='x' else (off,a,b))
    return smoothpath(q,3,True)
twine(band(2.92,H,'x',.08)); twine(band(2.92,H,'x',.15)); twine(band(2.08,H,'y',-.1)); twine(band(2.08,H,'y',-.03))
put(m,lathe([(0,-.05),(.09,-.03),(.1,.02),(.05,.07),(0,.08)],8),'#A9793C',0,.95,at=(-.06,.11,H+.05))
for s in(-1,1): put(m,tube(smoothpath([(-.06,.11,H+.06),(-.06+s*.22,.3,H+.2),(-.06+s*.46,.26,H+.08),(-.06+s*.3,.08,H+.05),(-.06,.11,H+.06)],4),.026,5),'#A9793C',0,.95,smooth=80); put(m,tube(smoothpath([(-.06,.11,H+.05),(-.06+s*.15,-.15,H+.07),(-.06+s*.38,-.34,H+.03)],3),.026,5),'#A9793C',0,.95,smooth=80)
m=new('carton')
KW,KD,KH=2.7,2.1,1.9; KB='#C08E58'
for sx in(-1,1): put(m,box(.05,KD,KH),KB,0,.92,at=(sx*KW/2,0,0),tex='carton',axis='+x' if sx>0 else '-x')
for sy in(-1,1): put(m,box(KW,.05,KH),KB,0,.92,at=(0,sy*KD/2,0),tex='carton',axis='+y' if sy>0 else '-y')
put(m,box(KW,KD,.05),KB,0,.92); put(m,box(KW-.06,KD-.06,.04),'#8E673D',0,.95,at=(0,0,KH-.32))
for sy,an in((-1,-16),(1,28)): put(m,box(KW-.03,KD/2,.045),KB,0,.92,rot=(an*-sy if 0 else sy*-an,0,0),at=(0,sy*(KD/2-math.cos(math.radians(an))*KD/4),KH+math.sin(math.radians(an))*-sy*-sy*KD/4 if 0 else KH-math.sin(math.radians(-abs(an)))*KD/4*(1 if an>0 else .7)),tex='carton',axis='+z')
for sx in(-1,1): put(m,box(1.0,KD-.04,.045),'#B38350',0,.92,rot=(0,sx*34,0),at=(sx*(KW/2+.4),0,KH-.27),tex='carton',axis='+z')
m=new('books')
z=0
for i,(c,w,d,h) in enumerate((('#C43C2C',1.85,2.45,.3),('#265C8C',1.7,2.3,.42),('#3C7854',1.6,2.15,.2),('#F0BC3C',1.45,2.0,.26))):
    r=random.uniform(-11,11); bx=[3-1,1,3,2][i] if 0 else [0,1,3,2][i]
    put(m,slab(w,d,.035,.02,.012,1,1),c,0,.55,at=(0,0,z),rot=(0,0,r)); put(m,box(w-.09,d-.1,h-.07),(.93,.9,.8),0,.95,at=(.02,0,z+.035),rot=(0,0,r)); put(m,slab(w,d,.035,.02,.012,1,1),'#FFFFFF',0,.5,at=(0,0,z+h-.035),rot=(0,0,r),tex='book%d'%bx,axis='+z'); a=math.radians(r); put(m,box(.04,d,h),c,0,.55,at=(-(w/2)*math.cos(a),-(w/2)*math.sin(a),z),rot=(0,0,r),bevel=.012); z+=h
m=new('bottle')
put(m,lathe([(0,.05),(.22,0),(.3,.03),(.33,.12),(.33,.5),(.3,.54),(.33,.58),(.33,.66)],18),'#A9CFD6',.15,.14,smooth=60); 
bm=lathe([(.336,.66),(.336,1.12)],18); put(m,bm,'#FFFFFF',0,.4,smooth=80,axis='cyl:bottle')
put(m,lathe([(.33,1.12),(.33,1.2),(.3,1.24),(.33,1.28),(.31,1.5),(.2,1.78),(.13,1.92),(.13,2.02),(.17,2.04),(.13,2.06)],18),'#A9CFD6',.15,.14,smooth=60)
put(m,lathe([(.155,2.06),(.16,2.08),(.16,2.22),(.14,2.25),(0,2.25)],16),'#F2F4F2',0,.45)
m=new('bucket')
put(m,lathe([(0,.06),(.86,.06),(.9,0),(.93,.05),(1.06,1.3),(1.2,2.15),(1.3,2.17),(1.31,2.26),(1.27,2.3),(1.19,2.28),(1.14,2.15),(1.0,1.3),(.86,.12),(0,.12)],26),'#2468B0',0,.38,smooth=40)
put(m,tube(smoothpath([(1.3,0,2.15),(1.34,-.5,2.0),(1.0,-1.15,1.7),(0,-1.5,1.55),(-1.0,-1.15,1.7),(-1.34,-.5,2.0),(-1.3,0,2.15)],4),.03,6),STEEL,.9,.35); put(m,tube([(-.35,-1.46,1.57),(0,-1.5,1.55),(.35,-1.46,1.57)],.08,8),'#F0EEE6',0,.5)
m=new('pot')
put(m,lathe([(0,.03),(.6,.0),(.95,.18),(1.16,.6),(1.14,1.05),(.96,1.36),(.94,1.46),(1.12,1.54),(1.13,1.58),(1.08,1.6),(.9,1.5),(.9,1.38),(1.08,1.04),(1.1,.6),(.9,.24),(.55,.08),(0,.09)],28),'#C6C9CB',.95,.3,smooth=50)
m=new('tin')
put(m,slab(2.2,2.2,3.3,.16,.05,3,2),'#C9A24A',.55,.42); 
for ax,p,s in(('-y',(0,-1.106,.14),(2.0,.012,3.0)),('+y',(0,1.106,.14),(2.0,.012,3.0)),('+x',(1.106,0,.14),(.012,2.0,3.0)),('-x',(-1.106,0,.14),(.012,2.0,3.0))): put(m,box(*s),'#FFFFFF',.25,.42,at=p,tex='tin',axis=ax)
for z in(.06,3.2): put(m,slab(2.27,2.27,.07,.18,.03,3,1),'#B9BDC0',.95,.35,at=(0,0,z))
put(m,lathe([(.3,0),(.3,.06),(.25,.08),(0,.08)],16),'#B9BDC0',.95,.3,at=(.55,.55,3.3)); put(m,tube(smoothpath([(-.7,-.35,3.3),(-.68,-.35,3.5),(-.35,-.35,3.6),(-.02,-.35,3.5),(0,-.35,3.3)],3),.035,6),STEEL,.95,.35)

m=new('tea')
put(m,lathe([(0,.03),(.6,.03),(.63,0),(.65,.03),(.63,.06),(.62,.1)],30),'#B9BDC0',.95,.3,smooth=40); put(m,lathe([(.62,.1),(.62,1.52)],30),'#FFFFFF',.35,.34,smooth=80,axis='cyl:tea')
put(m,lathe([(.62,1.52),(.63,1.56),(.6,1.6),(.52,1.6),(.52,1.57),(.5,1.57)],30),'#B9BDC0',.95,.3,smooth=40); put(m,lathe([(.5,1.57),(.5,1.74),(.47,1.78),(.12,1.79),(.1,1.8),(0,1.8)],26),'#D8A838',.9,.28,smooth=40)
m=new('atta')
AW,AD=1.75,.86; prof=[(0,.86,.8),(.05,.97,.95),(.25,1.0,1.04),(.7,1.0,1.08),(1.3,1.0,1.02),(1.75,.99,.8),(2.02,1.0,.42),(2.2,1.0,.1),(2.34,1.0,.09)]
def sq(w,d,z,wob=0):
    n=40; o=[]
    for i in range(n):
        t=i/n*6.28318; c,q=math.cos(t),math.sin(t); e=.5; o.append((math.copysign(abs(c)**e,c)*w/2,math.copysign(abs(q)**.62,q)*d/2*(1+wob*math.sin(t*5+z*4))))
    return (o,z)
put(m,loft([sq(AW*a,AD*b,z,.025) for z,a,b in prof]),'#EDE6CF',0,.85,smooth=60)
for s in(-1,1):
    rows=[(z,b) for z,a,b in prof if .2<z<1.8]; r=[]
    for z,b in rows: r.append([(-.74+k*.148,s*(AD*b/2*(1-abs((-.74+k*.148)/.93)**3.2*.22)+.012),z) for k in range(11)])
    vs=[p for q in r for p in q]; fs=[]
    for i in range(len(r)-1):
        for k in range(10): f=(i*11+k,i*11+k+1,i*11+k+12,i*11+k+11); fs.append(f if s<0 else f[::-1])
    put(m,sheet(vs,fs),'#FFFFFF',0,.8,smooth=80,tex='atta',axis='-y' if s<0 else '+y')
put(m,tube([(-.84,-.05,2.26),(-.3,-.052,2.25),(.3,-.05,2.27),(.84,-.052,2.26)],.014,5),'#A83226',0,.8)
m=new('newsH')
put(m,slab(2.5,1.62,.16,.05,.04,2,2),'#E2E0D2',0,.95,smooth=60); put(m,box(2.46,1.58,.012),'#FFFFFF',0,.95,at=(0,0,.156),tex='newsH',axis='+z'); put(m,tube([(-1.24,-.8,.08),(1.24,-.8,.08)],.075,8),'#D8D6C8',0,.95,smooth=80)

m=new('cart')          # flat cart, only used for the picture in the waiting line
WD='#9A6B3C'
for k in range(7): put(m,box(6.6,.44,.13),('#A87442','#96683A','#B07C49')[k%3],0,.85,at=(0,-1.44+k*.48,1.62),bevel=.02)
for x in(-2.9,0,2.9): put(m,box(.2,3.3,.2),'#1F7A52',.1,.55,at=(x,0,1.42),bevel=.02)
for y in(-1.45,1.45): put(m,box(6.7,.16,.24),'#1F7A52',.1,.55,at=(0,y,1.38),bevel=.02)
for x in(-1.95,1.95):
    put(m,tube([(x,-1.95,.95),(x,1.95,.95)],.07,8),STEEL,.9,.4)
    for y in(-1.8,1.8):
        put(m,tube([(x+.86*math.cos(t/32*6.28318),y,.95+.86*math.sin(t/32*6.28318)) for t in range(32)],.09,8,True),'#26282B',0,.8,smooth=80); put(m,tube([(x+.76*math.cos(t/32*6.28318),y,.95+.76*math.sin(t/32*6.28318)) for t in range(32)],.035,6,True),'#C9CCCF',.95,.3,smooth=80)
        for t in range(14): put(m,tube([(x,y,.95),(x+.76*math.cos(t/14*6.28318),y,.95+.76*math.sin(t/14*6.28318))],.014,4),'#C9CCCF',.95,.35)
        put(m,tube([(x,y-.12,.95),(x,y+.12,.95)],.13,10),'#A83226',.2,.5)
for y in(-1.3,1.3): put(m,tube(smoothpath([(-3.2,y,1.5),(-4.0,y,1.9),(-4.5,y,2.7)],4),.06,7),'#1F7A52',.2,.45,smooth=80)
put(m,tube([(-4.5,-1.36,2.7),(-4.5,1.36,2.7)],.075,8),'#26282B',0,.7)

# ---- pickup crate for the form
m=new('crate'); CW,CD,CHt,CY=5.6,4.0,2.5,'#E6A912'
put(m,slab(CW,CD,.12,.25,.03,3,1),CY,0,.45)
for i in range(7): put(m,box(.16,CD-.3,.05),'#B98305',0,.6,at=(-CW/2+.7+i*.7,0,.12))
def wall(L,at,rz):
    for z0,h in((.1,.34),(.62,.2),(1.0,.2),(1.38,.2),(1.76,.2),(2.12,.38)):
        put(m,box(L,.09 if z0>2 else .12,h),CY,0,.45,at=(at[0],at[1],z0),rot=(0,0,rz),bevel=.025)      # the top one is thinner, so it hides inside the rim
    k=int(L/.95)
    for i in range(k+1):
        o=(i/k-.5)*(L-.16); a=math.radians(rz); put(m,box(.16,.17,2.24),CY,0,.45,at=(at[0]+o*math.cos(a),at[1]+o*math.sin(a),.14),rot=(0,0,rz),bevel=.03)
wall(CW-.3,(0,-CD/2+.08),0); wall(CW-.3,(0,CD/2-.08),0); wall(CD-.3,(-CW/2+.08,0),90); wall(CD-.3,(CW/2-.08,0),90)
for x in(-1,1):
    for y in(-1,1): put(m,box(.19,.19,2.28),CY,0,.45,at=(x*(CW/2-.125),y*(CD/2-.125),.1),bevel=.07,seg=2)
bmr=loft([(ring(CW+.1,CD+.1,.32,4),2.42),(ring(CW+.16,CD+.16,.34,4),2.46),(ring(CW+.16,CD+.16,.34,4),2.56),(ring(CW+.1,CD+.1,.32,4),2.6),(ring(CW-.24,CD-.24,.2,4),2.6),(ring(CW-.28,CD-.28,.18,4),2.55),(ring(CW-.28,CD-.28,.18,4),2.4)],(0,0)); put(m,bmr,CY,0,.42)
t=time.time(); out={}
for n,m in M.items():
    a=ao(m,36,.9 if n[:2]!='L_' else .35); V,N,UV,C,MR,F=m.arrays(); out[n]=dict(V=V,N=N,UV=UV,C=C,MR=MR,F=F,AO=a); print(f'{n:9} v{len(V):6} t{len(F):6}')
print('total v',sum(len(o['V']) for o in out.values()),'t',sum(len(o['F']) for o in out.values()),round(time.time()-t,1),'s')
pickle.dump(out,open(ROOT+'build/models.pkl','wb'))
