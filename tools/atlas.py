import os,sys; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
# Draws the one texture sheet that every 3D object shares. All print on it is made up.
import random, math, json, io
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
import os
B=ROOT+'build/'; N=ROOT+'node_modules/'
def ttf(src,name):
    p=B+name
    if not os.path.exists(p):
        f=TTFont(N+src); f.flavor=None; f.save(p)
    return p
AN=ttf('@fontsource-variable/anek-latin/files/anek-latin-latin-standard-normal.woff2','anek.ttf')
BN=ttf('@fontsource/hind-siliguri/files/hind-siliguri-bengali-700-normal.woff2','bn700.ttf')
BL=ttf('@fontsource/hind-siliguri/files/hind-siliguri-latin-700-normal.woff2','bl700.ttf')
def fA(s,w=700,wd=100):
    f=ImageFont.truetype(AN,s)
    try:
        ax=f.get_variation_axes(); f.set_variation_by_axes([w if b'eight' in a['name'] or 'eight' in str(a['name']) else wd for a in ax])
    except Exception as e: print('axes',e)
    return f
HN=ttf('@fontsource/mukta/files/mukta-devanagari-800-normal.woff2','hn800.ttf'); YA=ttf('@fontsource/yatra-one/files/yatra-one-devanagari-400-normal.woff2','ya.ttf')
def fH(s,f=None): return ImageFont.truetype(f or HN,s,layout_engine=ImageFont.Layout.RAQM)
def fB(s): return ImageFont.truetype(BN,s,layout_engine=ImageFont.Layout.RAQM)
random.seed(4)
S=2048
im=Image.new('RGB',(S,S),(255,255,255)); d=ImageDraw.Draw(im); R={}
def reg(n,x,y,w,h): R[n]=(x,y,w,h); return x,y,w,h
reg('white',8,8,16,16)
# newspaper
x,y,w,h=reg('news',0,48,896,640); d.rectangle((x,y,x+w,y+h),fill=(226,224,214))
def lines(x0,y0,cw,n,lh=8,col=(120,118,112)):
    for i in range(n):
        xx=x0
        while xx<x0+cw-8:
            l=random.randint(8,34); l=min(l,x0+cw-xx)
            if i==n-1 and xx>x0+cw*.5: break
            d.rectangle((xx,y0+i*lh,xx+l,y0+i*lh+3),fill=col); xx+=l+5
d.text((x+w/2,y+44),'সকালের খবর',font=fB(74),fill=(28,28,30),anchor='mm')
d.line((x+20,y+90,x+w-20,y+90),fill=(40,40,40),width=3); d.line((x+20,y+96,x+w-20,y+96),fill=(40,40,40),width=1)
d.text((x+24,y+140),'Old phones pile up',font=fA(66,800),fill=(25,25,27),anchor='lm')
d.text((x+24,y+200),'in city cupboards',font=fA(66,800),fill=(25,25,27),anchor='lm')
for c in range(3): lines(x+24+c*196,y+246,180,46)
px,py,pw,ph=x+620,y+118,250,230; d.rectangle((px,py,px+pw,py+ph),fill=(150,148,142))
for i in range(900):
    a,b=random.randint(0,pw-6),random.randint(0,ph-6); g=int(70+110*(b/ph)+random.randint(-25,25)); d.rectangle((px+a,py+b,px+a+6,py+b+6),fill=(g,g,g-4))
d.text((px,py+ph+34),'Rain by evening',font=fA(34,700),fill=(30,30,30),anchor='lm'); lines(px,py+ph+62,250,27)
x,y,w,h=reg('newsside',0,692,896,60)
for j in range(h):
    g=random.choice((205,214,190,222,176)); d.line((x,y+j,x+w,y+j),fill=(g,g-2,g-10))
# circuit board
x,y,w,h=reg('pcb',900,48,640,448); d.rectangle((x,y,x+w,y+h),fill=(26,104,70))
for i in range(150):
    a,b=x+random.randint(4,w-90),y+random.randint(4,h-60); pts=[(a,b)]
    for k in range(4):
        dx,dy=random.choice(((1,0),(0,1),(1,1),(1,-1),(1,0))); L=random.randint(10,46); a=min(max(a+dx*L,x+4),x+w-4); b=min(max(b+dy*L,y+4),y+h-4); pts.append((a,b))
    d.line(pts,fill=(52,146,100),width=random.choice((2,2,3)))
    for q in(pts[0],pts[-1]): d.ellipse((q[0]-4,q[1]-4,q[0]+4,q[1]+4),fill=(214,178,96)); d.ellipse((q[0]-1,q[1]-1,q[0]+1,q[1]+1),fill=(20,50,36))
for i in range(120):
    a,b=x+random.randint(4,w-24),y+random.randint(4,h-16); d.rectangle((a,b,a+12,b+6),fill=(196,186,160)); d.rectangle((a+3,b,a+9,b+6),fill=(52,42,36))
# cardboard
x,y,w,h=reg('carton',900,500,512,512); d.rectangle((x,y,x+w,y+h),fill=(214,214,214))
for i in range(0,w,5):
    g=random.randint(204,222); d.line((x+i,y,x+i,y+h),fill=(g,g,g))
for i in range(140):
    a,b=x+random.randint(0,w-60),y+random.randint(0,h-3); g=random.randint(186,232); d.line((a,b,a+random.randint(10,60),b),fill=(g,g,g))
d.rectangle((x,y+226,x+w,y+286),fill=(238,228,205)); d.line((x,y+226,x+w,y+226),fill=(190,182,165)); d.line((x,y+286,x+w,y+286),fill=(190,182,165))
def glass(cx,cy,s,c):
    d.polygon([(cx-s*.32,cy-s*.5),(cx+s*.32,cy-s*.5),(cx+s*.24,cy),(cx+s*.05,cy+s*.08),(cx+s*.05,cy+s*.4),(cx+s*.25,cy+s*.5),(cx-s*.25,cy+s*.5),(cx-s*.05,cy+s*.4),(cx-s*.05,cy+s*.08),(cx-s*.24,cy)],outline=c,width=5)
glass(x+92,y+400,110,(96,80,66))
for k in(0,1): 
    cx=x+200+k*64; d.line((cx,y+450,cx,y+360),fill=(96,80,66),width=8); d.polygon([(cx-18,y+376),(cx+18,y+376),(cx,y+346)],fill=(96,80,66))
d.text((x+296,y+374),'सँभालकर रखें',font=fH(40),fill=(96,80,66),anchor='lm'); d.text((x+296,y+432),'HANDLE\nWITH CARE',font=fA(28,800),fill=(96,80,66),anchor='lm',spacing=0)
# mustard oil tin
x,y,w,h=reg('tin',1544,48,496,760); d.rectangle((x,y,x+w,y+h),fill=(232,176,24))
d.rectangle((x,y,x+w,y+70),fill=(176,42,30)); d.rectangle((x,y+h-90,x+w,y+h),fill=(176,42,30))
d.ellipse((x+38,y+150,x+w-38,y+560),fill=(250,240,206),outline=(176,42,30),width=12)
d.text((x+w/2,y+270),'সরষের',font=fB(118),fill=(176,42,30),anchor='mm'); d.text((x+w/2,y+390),'তেল',font=fB(118),fill=(176,42,30),anchor='mm')
d.text((x+w/2,y+492),'15 kg',font=fA(56,800),fill=(38,84,52),anchor='mm')
for k in range(9):
    a=x+44+k*51; d.ellipse((a-13,y+596,a+13,y+622),fill=(214,120,10)); d.ellipse((a-6,y+603,a+6,y+615),fill=(255,226,110))
for i in range(260):
    a,b=x+random.randint(0,w-8),y+int(h*(1-random.random()**2.4*.5))-6; c=random.choice(((128,72,34),(150,92,44),(108,62,34))); r=random.randint(1,5); d.ellipse((a,b,a+r*2,b+r),fill=c)
# keyboards: legends laid out on a unit grid (rows of keys), shared by both keyboards
rows=[list('`1234567890-=')+['⌫'],['⇥']+list('QWERTYUIOP[]\\'),['Caps']+list("ASDFGHJKL;'")+['Enter',''],['Shift']+list('ZXCVBNM,./')+['Shift','↑',''],['Ctrl','Fn','Alt','','','','','','','Alt','Ctrl','←','↓','→']]
for name,(X,Y,W,H),ink in(('beigekeys',(0,1016,1024,320),(62,60,58)),('lapkeys',(0,1340,1024,320),(236,238,238))):
    reg(name,X,Y,W,H); d.rectangle((X,Y,X+W,Y+H),fill=(255,255,255) if name=='beigekeys' else (30,32,34))
    cw,ch=W/14,H/5
    for r,row in enumerate(rows):
        for c,k in enumerate(row[:14]):
            if not k: continue
            f=fA(32 if len(k)==1 else 17,600)
            if k in'⌫⇥↑←↓→':
                cx,cy=X+c*cw+cw*.42,Y+r*ch+ch*.42; a={'↑':(0,-1),'↓':(0,1),'←':(-1,0),'→':(1,0),'⌫':(-1,0),'⇥':(1,0)}[k]
                d.line((cx-a[0]*9,cy-a[1]*9,cx+a[0]*9,cy+a[1]*9),fill=ink,width=3); p=(-a[1],a[0]); t=(cx+a[0]*11,cy+a[1]*11); d.polygon([t,(t[0]-a[0]*9+p[0]*6,t[1]-a[1]*9+p[1]*6),(t[0]-a[0]*9-p[0]*6,t[1]-a[1]*9-p[1]*6)],fill=ink)
            else: d.text((X+c*cw+cw*.26,Y+r*ch+ch*.42),k,font=f,fill=ink,anchor='lm')
# feature phone face
x,y,w,h=reg('fphone',1028,1016,232,560); d.rectangle((x,y,x+w,y+h),fill=(255,255,255))
d.rounded_rectangle((x+26,y+48,x+w-26,y+218),10,fill=(24,30,28)); d.rectangle((x+38,y+60,x+w-38,y+206),fill=(134,156,112))
d.text((x+w/2,y+120),'11:59',font=fA(54,700),fill=(40,52,36),anchor='mm'); d.text((x+w/2,y+170),'No SIM',font=fA(24,600),fill=(40,52,36),anchor='mm')
for i,k in enumerate('123456789*0#'):
    cx,cy=x+48+(i%3)*68,y+316+(i//3)*58; d.text((cx,cy),k,font=fA(38,700),fill=(30,32,34),anchor='mm')
d.line((x+30,y+252,x+66,y+252),fill=(40,150,80),width=9); d.line((x+w-66,y+252,x+w-30,y+252),fill=(200,50,40),width=9)
# cracked phone glass
x,y,w,h=reg('crack',1264,1016,276,560); d.rectangle((x,y,x+w,y+h),fill=(20,22,26))
c0=(x+190,y+130)
for i in range(17):
    a=i/17*6.283+random.random()*.2; q=c0; pts=[q]
    for k in range(9):
        a+=random.uniform(-.28,.28); q=(q[0]+math.cos(a)*random.randint(18,60),q[1]+math.sin(a)*random.randint(18,60)); pts.append((min(max(q[0],x),x+w),min(max(q[1],y),y+h)))
    d.line(pts,fill=(150,158,166),width=random.choice((1,2,2)))
for r in(16,34,60,96):
    pts=[(c0[0]+math.cos(t/14*6.283)*r*random.uniform(.75,1.2),c0[1]+math.sin(t/14*6.283)*r*random.uniform(.75,1.2)) for t in range(14)]
    d.line([(min(max(p[0],x),x+w),max(p[1],y)) for p in pts+[pts[0]]],fill=(120,128,136),width=1)
# radio face
x,y,w,h=reg('radio',1544,812,496,300); d.rectangle((x,y,x+w,y+h),fill=(255,255,255))
d.rounded_rectangle((x+16,y+18,x+w-16,y+84),8,fill=(238,226,190)); 
for i in range(41):
    a=x+34+i*10.6; d.line((a,y+(40 if i%5 else 30),a,y+54),fill=(60,40,30),width=2)
for i,t in enumerate(('88','92','96','100','104','108')): d.text((x+46+i*80,y+68),t,font=fA(20,700),fill=(120,30,20),anchor='mm')
d.line((x+300,y+22,x+300,y+80),fill=(210,40,30),width=4)
for r in range(12):
    for c in range(20): d.ellipse((x+28+c*13,y+106+r*15,x+36+c*13,y+114+r*15),fill=(40,24,22))
# labels
x,y,w,h=reg('hdd',1544,1116,300,420); d.rectangle((x,y,x+w,y+h),fill=(236,238,238)); d.rectangle((x,y,x+w,y+76),fill=(20,96,120)); d.text((x+20,y+38),'500 GB',font=fA(54,800),fill=(255,255,255),anchor='lm')
for i in range(6): d.rectangle((x+20,y+104+i*24,x+20+random.randint(110,240),y+112+i*24),fill=(110,114,118))
for i in range(60):
    a=x+20+i*4.4; d.line((a,y+290,a,y+372),fill=(20,20,20) if random.random()>.45 else (236,238,238),width=3)
x,y,w,h=reg('batt',1544,1540,496,150); d.rectangle((x,y,x+w,y+h),fill=(48,50,54)); d.text((x+22,y+48),'Li-ion battery',font=fA(42,700),fill=(230,230,230),anchor='lm'); d.text((x+22,y+104),'11.1 V   48 Wh',font=fA(32,500),fill=(190,192,196),anchor='lm'); d.rectangle((x+w-116,y+34,x+w-34,y+112),outline=(230,230,230),width=5); d.rectangle((x+w-34,y+58,x+w-24,y+90),fill=(230,230,230))
x,y,w,h=reg('bottle',0,1664,768,150); d.rectangle((x,y,x+w,y+h),fill=(30,110,168)); 
for k in range(3): d.text((x+128+k*256,y+66),'জল',font=fB(92),fill=(255,255,255),anchor='mm')
d.rectangle((x,y+126,x+w,y+h),fill=(230,240,244))
cols=((196,60,44),(38,92,140),(240,188,60),(60,120,84)); tt=('Physics\nClass XII','Accounts\nregister','Atlas','हिन्दी\nकॉपी')
for i in range(4):
    x,y,w,h=reg('book%d'%i,772+i*192,1700,184,260); d.rectangle((x,y,x+w,y+h),fill=cols[i]); d.rectangle((x+18,y+40,x+w-18,y+130),fill=(246,242,228)); d.text((x+w/2,y+84),tt[i],font=fA(32,700) if i<3 else fH(38),fill=(30,30,34),anchor='mm',align='center',spacing=0); d.line((x+12,y,x+12,y+h),fill=tuple(int(c*.7) for c in cols[i]),width=4)
x,y,w,h=reg('sticker',1848,1116,192,140); d.rectangle((x,y,x+w,y+h),fill=(240,240,236)); 
for i in range(6): d.rectangle((x+12,y+14+i*20,x+12+random.randint(60,166),y+20+i*20),fill=(90,92,96))
x,y,w,h=reg('cream',1848,1262,190,270); d.rectangle((x,y,x+w,y+h),fill=(255,255,255))
# Hindi print: tea tin, flour sack, folded newspaper, notebook
x,y,w,h=reg('tea',0,1822,768,220); d.rectangle((x,y,x+w,y+h),fill=(158,34,44)); d.rectangle((x,y,x+w,y+16),fill=(236,184,60)); d.rectangle((x,y+h-18,x+w,y+h),fill=(236,184,60))
for k in range(2):
    c=x+192+k*384; d.rounded_rectangle((c-150,y+36,c+150,y+h-38),58,fill=(250,236,200),outline=(236,184,60),width=7); d.text((c,y+88),'चाय पत्ती',font=fH(74,YA),fill=(132,24,34),anchor='mm'); d.text((c,y+150),'500 g',font=fA(36,800),fill=(44,84,56),anchor='mm')
    for j in(-1,1): # two leaves and a bud, hand drawn
        q=c+j*192; q=x+(q-x)%w
        for a,l in((-.9,62),(.9,62),(0,74)): 
            ux,uy=math.sin(a),-math.cos(a); b0=(q,y+158); t=(b0[0]+ux*l,b0[1]+uy*l); m1=((b0[0]+t[0])/2-uy*13,(b0[1]+t[1])/2+ux*13); m2=((b0[0]+t[0])/2+uy*13,(b0[1]+t[1])/2-ux*13); d.polygon([b0,m1,t,m2],fill=(236,184,60)); 
x,y,w,h=reg('atta',1544,1698,496,348); d.rectangle((x,y,x+w,y+h),fill=(240,234,214))
for i in range(0,w,4): d.line((x+i,y,x+i,y+h),fill=(233,226,204) if i%8 else (246,241,224))
for j in range(0,h,4): d.line((x,y+j,x+w,y+j),fill=(236,229,208)) if j%8 else None
d.rectangle((x,y+26,x+w,y+40),fill=(196,78,24)); d.rectangle((x,y+h-40,x+w,y+h-26),fill=(196,78,24))
d.text((x+w/2,y+150),'आटा',font=fH(190,YA),fill=(196,78,24),anchor='mm'); d.text((x+w/2,y+264),'गेहूँ का  १० किलो',font=fH(50),fill=(70,60,40),anchor='mm')
for j in(-1,1): # ears of wheat
    for i in range(6):
        cx,cy=x+w/2+j*204,y+92+i*24
        for t in(-1,1): d.ellipse((cx+t*9-7,cy-13,cx+t*9+7,cy+9),fill=(214,150,40))
    d.line((x+w/2+j*204,y+80,x+w/2+j*204,y+262),fill=(150,104,30),width=4)
x,y,w,h=reg('newsH',0,760,430,250); d.rectangle((x,y,x+w,y+h),fill=(228,226,214)); d.rectangle((x,y,x+w,y+64),fill=(170,34,30)); d.text((x+w/2,y+31),'आज की ख़बर',font=fH(56),fill=(255,250,236),anchor='mm')
d.text((x+16,y+104),'पुराना फ़ोन बेकार नहीं',font=fH(42),fill=(26,26,28),anchor='lm'); lines(x+16,y+138,196,13); lines(x+222,y+138,192,13)
im.save(B+'atlas.png'); im.save(ROOT+'build/atlas.webp',quality=82,method=6); json.dump(R,open(B+'atlas.json','w'))
print(os.path.getsize(ROOT+'build/atlas.webp')//1024,'KB')
