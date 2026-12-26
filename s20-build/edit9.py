f='/home/user/maps-architecture/plat/packages/layout/test/districts/ribbon.test.ts'
s=open(f).read()
a="""    // a second square at a corner: two pieces of land that meet at a point, the boundary walks round both
    const two = [sq[0], [-3000, 0], [-3000, -3000], [0, -3000], ...sq] as const;
    expect(ring(two)).toEqual(two);
"""
assert s.count(a)==1
s=s.replace(a,"""    // a second square at a corner: two pieces of land that meet at a point, the boundary walks round both; the larger alone is the
    // outline, wherever the boundary begins, and of two equal ones the first it comes round (M0-c-04 S20, LINE 3 (f))
    const two = [sq[0], [-3000, 0], [-3000, -3000], [0, -3000], ...sq] as const;
    expect(ring(two)).toEqual(sq);
    expect(ring([...sq, ...two.slice(0, 4)])).toEqual(sq);
    const large = [sq[0], [-12_000, 0], [-12_000, -12_000], [0, -12_000]] as const;
    expect(ring([...large, ...sq])).toEqual(large);
    const same = [sq[0], [-9000, 0], [-9000, -9000], [0, -9000]] as const;
    expect(ring([...same, ...sq])).toEqual(same);
    expect(ring([...sq, ...same])).toEqual(sq);
""")
open(f,'w').write(s)
