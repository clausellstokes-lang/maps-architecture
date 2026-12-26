exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
T='packages/testkit/test/'
t=open(R+T+'ladders/coverage.test.ts').read()
for a,b in [('expect(built.length).toBe(28)','expect(built.length).toBe(29)'),('expect(s.builtRows).toBe(28)','expect(s.builtRows).toBe(29)'),('expect(s.builtReached).toBe(28)','expect(s.builtReached).toBe(29)'),('expect(s.builtClean).toBe(28)','expect(s.builtClean).toBe(29)'),('expect(Object.keys(s.rungs).length).toBe(28)','expect(Object.keys(s.rungs).length).toBe(29)'),('toEqual([28, 27, 27, false])','toEqual([29, 28, 28, false])')]:
    assert t.count(a)==1,a
    t=t.replace(a,b)
open(R+T+'ladders/coverage.test.ts','w').write(t)
sub(T+'ladders/plain.test.ts',[
("    // What it reaches: F-CUT's whole M0 ladder and S5b's one unserved road; every other built leaf 0.\n    expect([...b.reached].sort()).toEqual([...cut, 'S4/S5b F-ROUTE unserved'].sort());\n","    // What it reaches: F-CUT's M0 ladder but its last rung, for no plan of a district is ever refused (M0-b-03 S13: the bar is 0 uses at\n    // CITY); and S5b's one unserved road. Every other built leaf 0.\n    const met = cut.filter((leaf) => leaf !== 'S8 F-CUT commit');\n    expect(met).toHaveLength(cut.length - 1);\n    expect(b.leaves['S8 F-CUT commit']).toBe(0);\n    expect([...b.reached].sort()).toEqual([...met, 'S4/S5b F-ROUTE unserved'].sort());\n"),
("    for (const leaf of cut) expect([leaf,","    for (const leaf of met) expect([leaf,"),
])
