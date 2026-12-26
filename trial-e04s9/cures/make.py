import subprocess,os
D='/home/user/maps-scratch/waves/trial-e04s9/'; O='/home/user/maps-architecture/docs/validation/neighborhoods-2026-12-26/trial/'
P='plat/packages/layout/src/districts/grow.ts'
base=open(D+'grow.base.ts').read()
C={
'a-one-ring-one-quarter':[(
"    const street = isAlone(d) ? undefined : holeless(","    const street = holeless("),
("//     outline: a way that ends inside one of its faces is no edge of it. A district seeded in a loose ring (`alone`)\n//     goes across no street, so a main road through the ring leaves one on each hand;\n",
"//     outline: a way that ends inside one of its faces is no edge of it. In a loose ring too the floor's merge crosses a\n//     street: a group of houses with a main road through it is one district, for nothing but its own ring is in reach;\n"),
("a district seeded on one merges across no street (default: every one may). */","the count step moves no district seeded on one (default: none is held). */")],
'b-the-most-outside':[(
"    const met = longestFirst(d);\n","    // outside the last wall the merge stops at the band's top and floor together: what one last small one may bring there\n    const met = longestFirst(d).filter((m) => !isApart(d) || d.areaCm2 + (byOrder.get(m.order) as Grown).areaCm2 <= top + floor);\n")],
'c-a-row-with-its-lane':[(
"  const meetsWall = (d: Grown): boolean => d.faces.some((i) => (g.ringBarriers[i] & BARRIER.WALL_LINE) !== 0);\n",
"  /** The length of `d`'s boundary on the wall line. */\n  const wallCm = (d: Grown): number => {\n    let sum = 0;\n    for (const i of d.faces) for (const l of g.links[i].values()) if ((l.barriers & BARRIER.WALL_LINE) !== 0) sum += l.lengthCm;\n    return sum;\n  };\n"),(
"    const least = meetsWall(d) ? width : (opts.apartScrapWidthCm ?? width);\n    return 2 * d.areaCm2 < least * d.faces.reduce((sum, i) => sum - spurCm(i), d.perimeterCm);",
"    const laneCm = d.faces.reduce((sum, i) => sum + spurCm(i), 0);\n    // a row of plots, by the lane that ends inside it, may touch the wall's line where the strip stops beside the gate\n    const touch = wallCm(d);\n    const least = touch > (laneCm > 0 ? width : 0) ? width : (opts.apartScrapWidthCm ?? width);\n    return 2 * d.areaCm2 < least * (d.perimeterCm - laneCm);")],
'd-a-scrap-at-the-market':[(
"    if (over !== null) giveToStrip(d, over);\n    return over !== null;",
"    if (over !== null) {\n      giveToStrip(d, over);\n      return true;\n    }\n    // the last resort: across a reservation's line, to the district it shares the most border with\n    const beside = met.filter((m) => (m.barriers & (refused | BARRIER.WALL_LINE) & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)) === 0);\n    if (beside.length === 0) return false;\n    merge(d, holeless(d, beside) ?? beside[0], 'scrap');\n    return true;")],
}
os.makedirs(O,exist_ok=True)
def app(s,es):
    for a,b in es:
        assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
    return s
def diff(s,name):
    open(D+'cures/new.ts','w').write(s)
    r=subprocess.run(['diff','-u','--label','a/'+P,'--label','b/'+P,D+'grow.base.ts',D+'cures/new.ts'],capture_output=True,text=True).stdout
    open(O+name+'.diff','w').write(r); print(name,r.count('\n'))
s=base
for n,es in C.items(): diff(app(base,es),n); s=app(s,es)
diff(s,'all-four'); open(D+'cures/grow.all.ts','w').write(s)
