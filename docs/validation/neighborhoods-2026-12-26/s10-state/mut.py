# mut.py <id>: writes the mutant into the mirror (its file copied afresh from the tree first); 'list', 'check'.
import sys,shutil
R='/home/user/maps-architecture/plat/packages/layout/src/districts/'
X='/home/user/maps-scratch/waves/selfcheck-build-M0-e-04-fix-s10/plat/packages/layout/src/districts/'
G='grow.ts'; J='s6.json'; S='stage.ts'
B="together(d, m) <= top + floor"
BIT="d.areaCm2 < (opts.pastBoundCm2 ?? 0);"
GO="goesWithin(d) || goesPast(d);"
SORT="besideOf(d, longestFirst(d)).sort((a, b) => together(d, a) - together(d, b));"
MASK="(blocked(d.seed.kind) | BARRIER.WALL_LINE) & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)"
PASTM="    const beside = "+SORT+"\n    if (beside.length === 0) return false;\n    merge(d, holeless(d, beside) ?? beside[0], 'scrap');"
pm=lambda new: (PASTM,PASTM.replace(SORT,"longestFirst(d).filter((m) => (m.barriers & "+new+") === 0).sort((a, b) => together(d, a) - together(d, b));"))
CELL='"pastBoundM2": {"value": 1000,'
ACROSS="const across = holeless(d, met.filter("; STREET="const street = holeless(d, met.filter("; MET="const met = longestFirst(d).filter((m) => "+B+");"
MU={
'1a-outside-alone':[(G,B,"!isApart(d) || "+B)],
'1a2-inside-alone':[(G,B,"isApart(d) || "+B)],
'1b-at-top':[(G,B,"together(d, m) <= top")],
'1c-twice-top':[(G,B,"together(d, m) <= 2 * top")],
'1d-strict':[(G,B,"together(d, m) < top + floor")],
'1e-taker-alone':[(G,B,"together(d, m) - d.areaCm2 <= top + floor")],
'1f-open-edge-alone':[(G,STREET,"const street = holeless(d, longestFirst(d).filter(")],
'1g-street-alone':[(G,ACROSS,"const across = holeless(d, longestFirst(d).filter(")],
'2a-left-standing':[(G,GO,"goesWithin(d);")],
'2b-past-first':[(G,GO,"goesPast(d) || goesWithin(d);")],
'2c-longest-edge':[(G,SORT,"besideOf(d, longestFirst(d));")],
'2d-most-excess':[(G,SORT,"besideOf(d, longestFirst(d)).sort((a, b) => together(d, b) - together(d, a));")],
'2e-500':[(J,CELL,CELL.replace('1000','500'))],
'2f-2000':[(J,CELL,CELL.replace('1000','2000'))],
'2g-at-1000':[(G,BIT,BIT.replace('<','<=',1))],
'2h-across-wall-line':[(G,)+pm("blocked(d.seed.kind) & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)")],
'2i-inside-alone':[(G,"if (!isBit(d)) return false;","if (!isBit(d) || isApart(d)) return false;")],
'2i2-outside-alone':[(G,"if (!isBit(d)) return false;","if (!isBit(d) || !isApart(d)) return false;")],
'2j-across-water':[(G,)+pm(MASK.replace("BARRIER.RESERVED)","BARRIER.RESERVED | BARRIER.WATER)"))],
'2j2-across-perimeter':[(G,)+pm(MASK.replace("BARRIER.RESERVED)","BARRIER.RESERVED | BARRIER.PERIMETER)"))],
'2j3-not-street':[(G,)+pm(MASK.replace("BARRIER.ARTERIAL | ",""))],
'2j4-not-setback':[(G,)+pm(MASK.replace("BARRIER.WALL | ",""))],
'2j5-not-reserved':[(G,)+pm(MASK.replace(" | BARRIER.RESERVED",""))],
'2k-feature-sent':[(G,"opts.count !== undefined && plain(d) && "+BIT,"opts.count !== undefined && "+BIT)],
'2l-stop-holds-it':[(G," || isBit(d)) && goes(d)",") && goes(d)")],
'2m-before-strips':[(G,"    const own = strip(d, false);","    if (goesPast(d)) return true;\n    const own = strip(d, false);")],
'2m2-before-far-strip':[(G,"    const over = strip(d, true);","    if (goesPast(d)) return true;\n    const over = strip(d, true);")],
'2n-hole-ignored':[(G,PASTM,PASTM.replace("holeless(d, beside) ?? beside[0]","beside[0]"))],
'2n2-hole-refused':[(G,PASTM,PASTM.replace("    merge(d, holeless(d, beside) ?? beside[0], 'scrap');","    const h = holeless(d, beside);\n    if (h === undefined) return false;\n    merge(d, h, 'scrap');"))],
'2o-tie-lower-order':[(G,SORT,"besideOf(d, longestFirst(d)).sort((a, b) => together(d, a) - together(d, b) || a.order - b.order);")],
'2o2-tie-shortest':[(G,SORT,"besideOf(d, longestFirst(d)).sort((a, b) => together(d, a) - together(d, b) || a.sharedCm - b.sharedCm);")],
'2p-no-reason':[(G,PASTM,PASTM.replace(", 'scrap')",")"))],
'2q-only-scraps':[(G,"if (!isBit(d)) return false;","if (!isBit(d) || !isScrap(d)) return false;")],
}
STAGE={'3a-stage-not-told':[(S,"      pastBoundCm2: small.pastBoundCm2,\n","")]}
MU.update(STAGE)
if __name__=='__main__':
    if sys.argv[1]=='list': print('\n'.join(MU)); sys.exit()
    for f in (G,J,S): shutil.copyfile(R+f,X+f)
    if sys.argv[1]=='check':
        for k,v in MU.items():
            for f,a,b in v:
                if open(R+f).read().count(a)!=1 or a==b: print(k,open(R+f).read().count(a),a[:70])
        sys.exit()
    if sys.argv[1]=='restore': sys.exit()
    for f,a,b in MU[sys.argv[1]]:
        s=open(X+f).read(); assert s.count(a)==1,(sys.argv[1],a[:80]); open(X+f,'w').write(s.replace(a,b))
