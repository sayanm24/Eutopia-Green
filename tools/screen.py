# Draws the screen of the repaired laptop in the office picture (build/ready-screen.png), then run renders.py office
import os; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
def ttf(n):
    p=ROOT+f'build/{n}.ttf'; f=TTFont(ROOT+f'site/assets/fonts/{n}.woff2'); f.flavor=None; f.save(p); return p
H=ImageFont.truetype(ttf('shrikhand'),92); B=ImageFont.truetype(ttf('baloo-2'),50); B.set_variation_by_axes([560])
im=Image.new('RGB',(1024,664),(244,242,233)); d=ImageDraw.Draw(im); d.rectangle((0,0,1024,30),fill=(232,176,24)); d.text((70,186),'Ready for work',font=H,fill=(16,36,29),anchor='lm')
for i,t in enumerate(('Data wiped','Battery changed','Cleaned and tested')):
    y=332+i*100; d.line([(78,y+2),(98,y+22),(140,y-24)],fill=(14,107,79),width=13,joint='curve'); d.text((176,y+4),t,font=B,fill=(38,54,47),anchor='lm')
im.save(ROOT+'build/ready-screen.png')
