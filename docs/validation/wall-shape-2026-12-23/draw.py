import sys
sys.path.insert(0,'/home/user/maps-architecture/docs/validation/wall-shape-2026-12-23')
from sketch import *
R,STEP=100,70
OUT='/tmp/claude-0/s/142475026878/scratchpad/wallshape/'
def d(p,close=False): return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in p)+('Z' if close else '')
def panel(name,new,box):
    svg,walls,_,gates=town(name); ways=paths(svg,'way.body')
    prim=[p for p,w,_ in ways if w and w>7 and len(p)>1]; sec=[p for p,w,_ in ways if w and abs(w-5.2)<.05]
    water=re.search(r'data-semantic="water.river">.*?d="([^"]*)"',svg,re.S); water=water.group(1) if water else ''
    blocks=re.search(r'data-semantic="ground.block"><path[^>]*d="([^"]*)"',svg,re.S).group(1)
    x,y,w,h=box; u=w/900
    s=[f'<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="{x} {y} {w} {h}"><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#f6f1e4"/>']
    s.append(f'<g transform="scale(0.01)"><path d="{blocks}" fill="#e4dac4" fill-rule="evenodd"/></g>')
    s.append('<g fill="none" stroke="#fffaf0" stroke-linejoin="round" stroke-linecap="round">'+''.join(f'<path d="{d(p)}" stroke-width="{max(6,1.6*u)}"/>' for p in sec)+'</g>')
    s.append('<g fill="none" stroke="#b9a37c" stroke-linejoin="round" stroke-linecap="round">'+''.join(f'<path d="{d(p)}" stroke-width="{max(9,2.6*u)}"/>' for p in prim)+'</g>')
    s.append(f'<g transform="scale(0.01)"><path d="{water}" fill="#8fb0c4" fill-rule="evenodd"/></g>')
    info=[]
    for k,wl in enumerate(walls):
        poly=Polygon(wl); poly=poly if poly.is_valid else largest(poly.buffer(0))
        line=wl if not new else None
        if new:
            rd=rounded(poly,R); ex=LineString(rd.exterior.coords)
            cr=[]
            for p in prim:
                i=LineString(p).intersection(ex)
                for c in (i.geoms if hasattr(i,'geoms') else [i]):
                    if c.geom_type=='Point' and all(math.dist(c.coords[0],q)>30 for q in cr): cr.append(c.coords[0])
            line=runs(rd,cr,STEP); line=line+[line[0]]
        else:
            ex=LineString(wl); cr=[]
            for p in prim:
                i=LineString(p).intersection(ex)
                for c in (i.geoms if hasattr(i,'geoms') else [i]):
                    if c.geom_type in('Point',) and all(math.dist(c.coords[0],q)>30 for q in cr): cr.append(c.coords[0])
        col='#b3261e' if new else '#1f1b16'
        s.append(f'<path d="{d(line)}" fill="none" stroke="{col}" stroke-width="{4.2*u}" stroke-linejoin="round"/>')
        s+= [f'<circle cx="{a:.1f}" cy="{b:.1f}" r="{5.6*u}" fill="#f6f1e4" stroke="{col}" stroke-width="{2.2*u}"/>' for a,b in cr]
        info.append(measure(line,cr))
    s.append('</svg>'); return ''.join(s),info
def box(name):
    svg,walls,_,_=town(name); p=[q for w in walls for q in w]; xs=[a for a,_ in p]; ys=[b for _,b in p]
    cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; h=max(max(xs)-min(xs),max(ys)-min(ys))*1.1; return (cx-h/2,cy-h/2,h,h)
html=['<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#fbf8f1;font:26px/1.35 Georgia,serif;color:#2b241d;width:1880px}.g{display:grid;grid-template-columns:900px 900px;gap:24px;padding:28px}h2{font-size:34px;margin:0 0 6px}p{margin:8px 0 14px}svg{border-radius:10px;display:block}</style><div class="g">']
for name,label in (('river-303-city-town','River town'),('flat-101-city-town','Town on flat land')):
    b=box(name)
    for new in (False,True):
        s,i=panel(name,new,b); print(name,new,[{q:x[q] for q in('m','o60','tip','turn25','hull')} for x in i])
        km=sum(x['m'] for x in i)/1000; sharp=sum(x['o60']+x['i60'] for x in i)
        html.append(f'<div><h2>{label} {"with rounded walls (sketch)" if new else "today"}</h2><p>{km:.1f} km of wall, {sharp} sharp corners</p>{s}</div>')
html.append('</div>'); html.append('<p style="padding:0 28px 28px;margin:0;width:1800px">A sharp corner is a turn of more than 60 degrees. Circles mark where a main road crosses a wall. The sketch keeps the same amount of land inside each wall. It does not yet fit the wall to the river bank, and the streets are still those of today.</p>'); open(OUT+'walls.html','w').write(''.join(html))
