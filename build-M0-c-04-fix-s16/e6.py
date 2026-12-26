B='/home/user/maps-architecture/plat/packages/layout/src/growth/'
def edit(f,reps):
    s=open(B+f).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a)
        s=s.replace(a,b)
    open(B+f,'w').write(s)
edit('boundary.ts',[
("ring: beyondShared(ccw(openRing(points)), older, later, outerCm) });","ring: openRing(beyondShared(ccw(openRing(points)), older, later, outerCm).map(lat)) });"),
])
edit('mainRoads.ts',[
("""  /** What the line shares with the wall before it, where it was asked to. */
  readonly shared?: Pick<SharedWall, 'stretches' | 'waists'>;
}""","""  /** What the line shares with the wall before it, where it was asked to. */
  readonly shared?: Pick<SharedWall, 'stretches' | 'waists'>;
  /** The way that crossed the edge on a shared stretch and meets the joined line's own part: it is owed a gate of the later wall's own. */
  readonly owed?: Id;
}"""),
("""    if (off !== undefined) return none(`${off.way}, which crosses the edge where the walls are one, meets the later wall's own part`);
""","""    if (off !== undefined) return { ...none(`${off.way}, which crosses the edge where the walls are one, meets the later wall's own part`), owed: off.way };
"""),
("""    const { older, near } = sharing;
    const c = stageCourse(state, edge, lines, xs.filter((x) => !near.on(x.at)), prev, { ...sharing, through: xs.filter((x) => near.on(x.at)) });
""","""    const { older, near } = sharing;
    // The crossings on a stretch pass at the older wall's gates. The line may leave that wall a little before the edge does: a road that
    // passes there has a gate of this wall's own, and the course is asked again with it.
    const own = new Set(xs.filter((x) => !near.on(x.at)));
    const ask = (): StageCourse => stageCourse(state, edge, lines, xs.filter((x) => own.has(x)), prev, { ...sharing, through: xs.filter((x) => !own.has(x)) });
    let c = ask();
    for (let had = -1; c.owed !== undefined && had < own.size; c = ask()) {
      had = own.size;
      for (const x of xs) if (x.way === c.owed) own.add(x);
    }
"""),
])
