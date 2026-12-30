# Makes build/page: the same site, ready for a private claude.ai page (fonts inside the css, form kept when the page updates)
import os,shutil,base64
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; O=ROOT+'build/page/'
shutil.rmtree(O,ignore_errors=True); shutil.copytree(ROOT+'site',O,ignore=shutil.ignore_patterns('vercel.json','OFL.txt','fonts','share.jpg'))
c=open(O+'css/style.css').read()
for f in('shrikhand','shrikhand-rupee','baloo-2','baloo-2-rupee'): c=c.replace(f'url(../assets/fonts/{f}.woff2)','url(data:font/woff2;base64,'+base64.b64encode(open(ROOT+f'site/assets/fonts/{f}.woff2','rb').read()).decode()+')')
open(O+'css/style.css','w').write(c); h=open(O+'index.html').read()
import re
h=re.sub(r'<link rel="preload"[^>]*>\n','',h); h=re.sub(r'<meta property="og:image"[^>]*>\n','',h)
h=h.replace('</title>','</title>\n<meta name="claude:search" content="Website for Eutopia Green, a Kolkata e-waste and junk-for-credit startup idea. Scrolling plays one 3D story: a heap of junk is sorted, a laptop is wiped and repaired, and home junk turns into a credit card made of pieces. Below are a savings slider, an office section, questions and a pickup waiting line with a 3D crate and a ticket. Green repair-mat look.">',1)
h=h.replace('</body>','<script>addEventListener("load",function(){var h=window.claude&&claude.hot,F=window.EG_FORM;if(!h||!F)return;if(h.snapshot)h.snapshot(function(){return F.state()});if(h.ready)h.ready(function(d){F.restore(d)});else F.restore(h.data)})</script>\n</body>')
open(O+'index.html','w').write(h)
