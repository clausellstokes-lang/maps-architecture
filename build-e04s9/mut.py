# mut.py <id> : writes the mutant into the mirror's grow.ts (copied afresh from the tree); 'list' names them.
import sys,shutil
T='/home/user/maps-architecture/plat/packages/layout/src/districts/grow.ts'
M='/home/user/maps-scratch/waves/selfcheck-build-M0-e-04-fix-s9/plat/packages/layout/src/districts/grow.ts'
STREET="const street = holeless("
BOUND="!isApart(d) || d.areaCm2 + (byOrder.get(m.order) as Grown).areaCm2 <= top + floor"
WHO="touchCm > 0 && !(laneCm > 0 && touchCm <= width)"
BESIDE="    const beside = met.filter((m) => (m.barriers & (refused | BARRIER.WALL_LINE) & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)) === 0);\n    if (beside.length === 0) return false;\n    merge(d, holeless(d, beside) ?? beside[0], 'scrap');\n    return true;\n"
OWN="    const own = strip(d, false);\n"
MU={
'1a-street-off-in-ring':[(STREET,"const street = isAlone(d) ? undefined : holeless(")],
'1b-one-hand-only':[(STREET,"const street = isAlone(d) && met.some((m) => m.order > d.seed.order) ? undefined : holeless(")],
'1b2-other-hand-only':[(STREET,"const street = isAlone(d) && met.some((m) => m.order < d.seed.order) ? undefined : holeless(")],
'1c-count-step-moves':[("if (!plain(d) || isAlone(d)) continue;","if (!plain(d)) continue;"),("if (isApart(t) || isAlone(t)) continue;","if (isApart(t)) continue;")],
'1c2-count-from':[("if (!plain(d) || isAlone(d)) continue;","if (!plain(d)) continue;")],
'1c3-count-into':[("if (isApart(t) || isAlone(t)) continue;","if (isApart(t)) continue;")],
'2a-no-bound':[(BOUND,"true")],
'2b-bound-at-top':[(BOUND,BOUND.replace("top + floor","top"))],
'2c-taker-alone':[(BOUND,"!isApart(d) || (byOrder.get(m.order) as Grown).areaCm2 <= top + floor")],
'2c2-taker-under-top':[(BOUND,"!isApart(d) || (byOrder.get(m.order) as Grown).areaCm2 <= top")],
'2d-inside-too':[(BOUND,BOUND.replace("!isApart(d) || ",""))],
'2e-read-once':[(BOUND,"!isApart(d) || d.areaCm2 + (atStart.get(m.order) ?? 0) <= top + floor"),("  /** Sends one small district on its way","  const atStart = new Map(grown.map((d) => [d.seed.order, d.areaCm2]));\n  /** Sends one small district on its way")],
'2f-strict':[(BOUND,BOUND.replace("<=","<"))],
'2g-only-longest-asked':[("    const refused = blocked(d.seed.kind);\n    const across","    if (isApart(d) && met.length > 0 && met[0].order !== longestFirst(d)[0].order) return false;\n    const refused = blocked(d.seed.kind);\n    const across")],
'2h-scrap-not-bounded':[(BOUND,"!isApart(d) || isScrap(d) || d.areaCm2 + (byOrder.get(m.order) as Grown).areaCm2 <= top + floor")],
'3a-no-change':[(WHO,"touchCm > 0")],
'3b-length-alone':[(WHO,"touchCm > width")],
'3c-lane-alone':[(WHO,"touchCm > 0 && !(laneCm > 0)")],
'3d-whole-boundary':[("if (onWallLine(g.plat, h)) sum += edgeLength(g.plat, h);","{ const j = g.halfFace.get(h ^ 1); if (j !== undefined && ((g.links[i].get(j)?.barriers ?? 0) & BARRIER.WALL_LINE) !== 0) sum += edgeLength(g.plat, h); }")],
'3e-10m-for-all':[(WHO,"false")],
'3f-inside-too':[("if (!isApart(d)) return 2 * d.areaCm2 < width * d.perimeterCm;","if (!isApart(d) && !(wallCm(d) > 0 && wallCm(d) <= width && d.faces.some((i) => spurCm(i) > 0))) return 2 * d.areaCm2 < width * d.perimeterCm;"),("(opts.apartScrapWidthCm ?? width);\n","(opts.apartScrapWidthCm ?? 1000);\n")],
'3g-face-by-face':[("const touchCm = wallCm(d);","const touchCm = Math.max(...d.faces.map((i) => wallCm({ ...d, faces: [i] })));")],
'3h-under-20':[("touchCm <= width","touchCm < width")],
'4a-left-out':[(BESIDE,"    return false;\n")],
'4b-shortest':[("merge(d, holeless(d, beside) ?? beside[0], 'scrap');","beside.reverse(); merge(d, holeless(d, beside) ?? beside[0], 'scrap');")],
'4b2-lowest-order':[("merge(d, holeless(d, beside) ?? beside[0], 'scrap');","beside.sort((a, b) => a.order - b.order); merge(d, holeless(d, beside) ?? beside[0], 'scrap');")],
'4c-across-water':[("BARRIER.WALL | BARRIER.RESERVED)) === 0","BARRIER.WALL | BARRIER.WATER | BARRIER.RESERVED)) === 0")],
'4c2-across-wall-line':[("(refused | BARRIER.WALL_LINE) & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)","refused & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)")],
'4c3-across-perimeter':[("BARRIER.WALL | BARRIER.RESERVED)) === 0","BARRIER.WALL | BARRIER.PERIMETER | BARRIER.RESERVED)) === 0")],
'4d-before-strips':[(OWN,"    const early = met.filter((m) => (m.barriers & (refused | BARRIER.WALL_LINE) & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)) === 0);\n    if (early.length > 0) {\n      merge(d, holeless(d, early) ?? early[0], 'scrap');\n      return true;\n    }\n"+OWN)],
'4e-no-scrap-too':[("    if (!isScrap(d)) return false;\n","    if (!isScrap(d)) {\n      const beside = met.filter((m) => (m.barriers & (refused | BARRIER.WALL_LINE) & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)) === 0);\n      if (beside.length === 0) return false;\n      merge(d, holeless(d, beside) ?? beside[0], 'scrap');\n      return true;\n    }\n")],
'4f-hole-ignored':[("merge(d, holeless(d, beside) ?? beside[0], 'scrap');","merge(d, beside[0], 'scrap');")],
'4g-hole-refused':[("    merge(d, holeless(d, beside) ?? beside[0], 'scrap');\n","    const b = holeless(d, beside);\n    if (b === undefined) return false;\n    merge(d, b, 'scrap');\n")],
'4h-before-across-strip':[("    const over = strip(d, true);\n","    const early = met.filter((m) => (m.barriers & (refused | BARRIER.WALL_LINE) & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)) === 0);\n    if (early.length > 0) {\n      merge(d, holeless(d, early) ?? early[0], 'scrap');\n      return true;\n    }\n    const over = strip(d, true);\n")],
}
if __name__=='__main__':
    if sys.argv[1]=='list': print('\n'.join(MU)); sys.exit()
    if sys.argv[1]=='check':
        s=open(T).read()
        for k,v in MU.items():
            for a,b in v:
                if s.count(a)!=1: print(k,s.count(a),a[:70])
        sys.exit()
    shutil.copyfile(T,M); s=open(M).read()
    for a,b in MU[sys.argv[1]]:
        assert s.count(a)==1,(sys.argv[1],s.count(a),a[:80]); s=s.replace(a,b)
    open(M,'w').write(s)
