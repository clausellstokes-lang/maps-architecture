"""the owner's picture: four places, before beside after, double size, no file names or numbers"""
from PIL import Image,ImageDraw,ImageFont
import subprocess
subprocess.run(['python3','pic.py','p7','o.png','700','river-13:-161:-492:330','river-59:787:-888:300','relief-60-17:-1480:180:300','relief-60-25:-1300:900:1000'],check=True)
im=Image.open('o.png'); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',40)
out=Image.new('RGB',(im.width+40,im.height+110),'white'); out.paste(im,(20,90)); g=ImageDraw.Draw(out)
g.text((20,24),'Before',fill='black',font=f); g.text((740,24),'After',fill='black',font=f)
out.save('/home/user/maps-architecture/docs/validation/river-line-2026-12-26/river-line.png'); print(out.size)
