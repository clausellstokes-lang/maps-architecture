import subprocess,re,sys,os
R='/home/user/maps-scratch/mut-wt/plat/';B=R+'packages/layout/src/districts/'
G,S='grow.ts','seeds.ts'
M=[('m29 a scrap across a street and a setback line stays (both sites)',G,'BARRIER.WALL | BARRIER.ARTERIAL','BARRIER.WALL'),
('m30 the shortest edge first',G,'y[1].len - x[1].len ||','x[1].len - y[1].len ||'),
("m31 the district before the strip of the scrap's side",G,'if (!s.own) {','if (s.own || !s.own) {'),
('m32 a strip across a street refused',G,'if ((l.barriers & BARRIER.WALL_LINE) === 0) r.own = true;','if ((l.barriers & (BARRIER.WALL_LINE | BARRIER.ARTERIAL)) === 0) r.own = true;'),
('control',G,'',''),
('m1 no merge across a street',G,'free(d) ? partner(d, BARRIER.ARTERIAL) : null','free(d) ? null : null'),
("m2 a feature's district merges across a street",G,'(opts.count !== undefined && free(d) ? partner','(opts.count !== undefined ? partner'),
('m3 the merge crosses every barrier',G,'free(d) ? partner(d, BARRIER.ARTERIAL)','free(d) ? partner(d, 255)'),
('m4 no pocket',G,'if (into === null && scrap) {','if (into === null && scrap && !scrap) {'),
('m5 every partnerless district a pocket',G,'2 * d.areaCm2 < (opts.pocketWidthCm ?? 0) * d.perimeterCm','(opts.pocketWidthCm ?? 0) > 0'),
('m6 the seat may be a speck',S,'if (compArea[i] >= floorCm2) {','if (compArea[i] >= 0) {'),
('m7 the largest seat',S,'g.faces[x].areaCm2 - g.faces[y].areaCm2 || x - y','g.faces[y].areaCm2 - g.faces[x].areaCm2 || x - y'),
('m8 no limit',S,'seats.slice(0, Math.max(1, Math.floor(nd / 3)))','seats'),
('m9 the limit in seed order',S,'g.faces[x.face].areaCm2 - g.faces[y.face].areaCm2 || x.k - y.k','x.k - y.k'),
('m10 no count step',G,'alive().length > opts.count + 1)','alive().length > opts.count + 1e9)'),
('m11 the count step to N_d',G,'alive().length > opts.count + 1)','alive().length > opts.count)'),
('m12 the stop dropped',G,'solid <= opts.count - 1','solid <= -1'),
('m13 the largest union',G,'u >= best.u','u <= best.u'),
("m14 blind to the band's top",G,'u > top ? 2 :','u > 1e300 ? 2 :'),
('m15 blind to wards',G,'t.seed.rate < 1 ? 1 : 0','t.seed.rate < -1 ? 1 : 0'),
('m16 a pocket joins across the wall line',G,'into = partner(d, BARRIER.WALL | BARRIER.ARTERIAL);','into = partner(d, BARRIER.WALL | BARRIER.ARTERIAL | BARRIER.WALL_LINE);'),

('m17 the stop counts the scraps',G,'filter((d) => !isScrap(d)).length','length'),
('m18 a strip across the wall first',G,'if (!s.own) {','if (!s.own && !s.over) {'),
('m19 the count step crosses every barrier',G,'if ((v.bits & ~BARRIER.ARTERIAL) !== 0) continue;','if ((v.bits & 0) !== 0) continue;'),
('m20 the count step makes a hole',G,'if (enclosesHole(d, t)) continue;',''),
('m21 the lower seed order survives',G,'const swap = free(t) && (t.areaCm2 < d.areaCm2 ||','const swap = free(t) && (t.seed.order > d.seed.order ||'),
('m22 no reach',S,'dist[i] <= WARD_REACH_CM * WARD_REACH_CM','dist[i] < Infinity'),
('m23 the walk crosses the wall line',S,'(BARRIER.WATER | BARRIER.WALL_LINE)','BARRIER.WATER'),
("m24 the market's face not kept",S,'features.filter((f) => !isWard(f))','features.filter(() => false)'),
('m25 two wards a seat',S,'picked.add(cand[0]);',''),
('m26 none of the wards kept at N_d 1, 2',S,'Math.max(1, Math.floor(nd / 3))','Math.floor(nd / 3)'),
('m27 the walk crosses water',S,'(BARRIER.WATER | BARRIER.WALL_LINE)','BARRIER.WALL_LINE'),
("m28 the walk leaves the anchor's side",S,'=== 0 && okSide(j)) {','=== 0 && claimable[j]) {')]
for n,f,a,b in M:
  if len(sys.argv)>1 and n.split()[0] not in sys.argv[1:]: continue
  src=open(B+f).read()
  if a: assert src.count(a)==(2 if n.startswith('m29') else 1),(n,src.count(a))
  open(B+f,'w').write(src.replace(a,b) if a else src)
  try:
    r=subprocess.run("node_modules/.bin/vitest run --maxWorkers=1 packages/layout/test/districts/q217.test.ts -t 'street|pocket|seat|cap|count:|scrap'",shell=True,capture_output=True,text=True,cwd=R)
  finally: open(B+f,'w').write(src)
  o=re.sub(r'\x1b\[[0-9;]*m','',r.stdout); print(n,'->','red: '+', '.join(sorted(set(re.findall(r'× (\w+):',o)))) if r.returncode else 'GREEN',flush=True)
