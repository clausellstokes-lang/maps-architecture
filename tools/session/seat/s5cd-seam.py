"""the stage's quota, edge and cut read with the loose clusters (M0-c-04 S15 LINE 4) in M0-c-05's tests"""
T='/home/user/wt-prev/plat/packages/layout/test/growth/s5cd/'
def ed(f,*prs):
    t=open(T+f,encoding='utf-8').read()
    for a,b in prs:
        assert t.count(a)==1,(f,t.count(a),a[:80]); t=t.replace(a,b)
    open(T+f,'w',encoding='utf-8').write(t)
ed('capacity.test.ts',
 ("""        // The stand-in: the stage's quota at its measured built share, spread as its built land is.
        const q = g.site.land.stagesHa[d.k - 1] * 1e8;
""","""        // The stand-in: the stage's quota, less the land of the clusters that stand by themselves, at its measured built share, spread as its built land is.
        const q = g.site.land.stagesHa[d.k - 1] * 1e8 - (g.run.state.stages[d.k - 1].boundary!.looseCm2 ?? 0);
"""))
ed('edge.test.ts',
 ("it.each([86, 31])('flat CITY, seed %i: no street of the last stage stands more than 5 m outside its edge and the last wall'","it.each([86, 31])('flat CITY, seed %i: no street of the last stage stands more than 5 m outside its edge, its clusters and the last wall'"),
 ("    const rings = [last.boundary?.set.outline ?? [], ...(wall === undefined ? [] : [wall])];\n","    const rings = [last.boundary?.set.outline ?? [], ...(last.boundary?.loose ?? []), ...(wall === undefined ? [] : [wall])];\n"))
ed('prune.test.ts',
 ("""          const outline = gs.boundary!.set.outline;
          let d = Infinity;
          for (let i = 0; i < outline.length; i += 1) d = Math.min(d, segDist(t.cutAt, outline[i], outline[(i + 1) % outline.length]));
          expect(d).toBeLessThan(2);
          for (const q of st.points.slice(0, -1)) expect(insideRing(outline, q)).toBe(true);
""","""          // The boundary is the outline and the ring of each cluster that stands by itself: the street is cut at one of them and keeps inside it.
          const rings = [gs.boundary!.set.outline, ...(gs.boundary!.loose ?? [])];
          const off = rings.map((r) => r.reduce((d, q, i) => Math.min(d, segDist(t.cutAt, q, r[(i + 1) % r.length])), Infinity));
          expect(Math.min(...off)).toBeLessThan(2);
          for (const q of st.points.slice(0, -1)) expect(rings.some((r) => insideRing(r, q))).toBe(true);
"""))
print('ok')
