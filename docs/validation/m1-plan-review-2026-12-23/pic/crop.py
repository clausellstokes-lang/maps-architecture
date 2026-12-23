# Cuts a square out of a picture: python3 -I crop.py <svg> <out> <px x> <px y> <px side> (pixels of the 1600 px picture)
import re,sys
src,out,px,py,side=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5])
s=open(src,encoding='utf-8').read()
m=re.search(r'viewBox="([-0-9.]+) ([-0-9.]+) ([-0-9.]+) ([-0-9.]+)"',s)
x,y,w,h=map(float,m.groups()); u=w/1600
s=s.replace(m.group(0),f'viewBox="{x+px*u} {y+py*u} {side*u} {side*u}"',1)
open(out,'w',encoding='utf-8').write(s)
print(out,'side m',round(side*u/100),'cm per px',round(side*u/1600,1))
