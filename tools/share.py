import os,sys; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
from PIL import Image,ImageDraw,ImageFont
R=ROOT+''
for i in range(9): Image.open(f'/tmp/b{i}.png').convert('RGB').save(R+f'site/assets/stills/b{i}.webp',quality=78,method=6)
Image.open('/tmp/crate.png').convert('RGB').save(R+'site/assets/stills/crate.webp',quality=80,method=6)
im=Image.new('RGB',(1200,630),(14,107,79)); h=Image.open('/tmp/b0.png').convert('RGB').resize((1024,576)); m=Image.new('L',(1024,576),0); p=m.load()
for x in range(1024):
    for y in range(576): p[x,y]=int(255*min(1,max(0,(x-60)/220))*min(1,y/70)*min(1,(575-y)/40))
im.paste(h,(330,40),m); d=ImageDraw.Draw(im); f=ImageFont.truetype(R+'build/shrikhand.ttf',72); d.multiline_text((56,140),'Your monthly\njunk pays\nfor your\nnext device',font=f,fill='white',spacing=4); im.save(R+'site/assets/share.jpg',quality=86)
