# pairs.py <out.png> <base raw> <trial raw> <half m> <town:x:y:caption> … : before (left) beside after (right), a row a place, double size, no names
import sys,subprocess,tempfile,os
from PIL import Image,ImageDraw,ImageFont
out,a,b,half=sys.argv[1:5]; T='/home/user/maps-architecture/tools/session/towns/draw.py'
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
rows=[]; d=tempfile.mkdtemp()
for i,s in enumerate(sys.argv[5:]):
    t,x,y,c=s.split(':',3); r=[]
    for k,raw in enumerate((a,b)):
        p=f'{d}/{i}{k}.png'; subprocess.run(['python3',T,'--crop',raw,p,t,x,y,half],check=True,stdout=subprocess.DEVNULL)
        im=Image.open(p).convert('RGB'); w,h=im.size
        r.append(im.crop((58,34,w-14,h-68)))
    rows.append((c,r))
w,h=rows[0][1][0].size; G=24; H=64
im=Image.new('RGB',(2*w+3*G,60+len(rows)*(h+H)+G),'white'); q=ImageDraw.Draw(im)
q.text((G,14),'Before',font=font,fill='black'); q.text((w+2*G,14),'After',font=font,fill='black')
for i,(c,r) in enumerate(rows):
    y=60+i*(h+H); q.text((G,y+12),c,font=font,fill='#444')
    for k in (0,1): im.paste(r[k],(G+k*(w+G),y+H))
im.save(out,optimize=True); print(im.size)
