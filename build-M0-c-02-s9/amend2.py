F='/home/user/maps-architecture/plat/packages/layout/src/enceinte/course.ts'
s=open(F).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
r('''  /** Is p in water, within 2 m of the core, or outside the frame or nearer to it than its clearance? */
  barred(p: XY): boolean;
''','''  /** Is p inside the frame and no nearer to it than its clearance (without a frame: yes)? */
  framed(p: XY): boolean;
  /** Is p in water, within 2 m of the core, or not `framed`? */
  barred(p: XY): boolean;
''')
r('''  const barred = (p: XY): boolean =>
    input.waters.some((w) => inside(w.ring, p)) ||
    input.core.some((c) => inside(c, p) || distToRing(p, c) < CORE_CLEAR_CM) ||
    (frame !== undefined && (!inside(frame.ring, p) || distToRing(p, frame.ring) < frame.clearanceCm));
''','''  const framed = (p: XY): boolean => frame === undefined || (inside(frame.ring, p) && distToRing(p, frame.ring) >= frame.clearanceCm);
  const barred = (p: XY): boolean => !framed(p) || input.waters.some((w) => inside(w.ring, p)) || input.core.some((c) => inside(c, p) || distToRing(p, c) < CORE_CLEAR_CM);
''')
r("within, inBand, barred };","within, inBand, framed, barred };")
r('''  // The whole chord keeps the band, not its ends alone: across a wide river it runs far inside a round edge.
  const holds = (a: XY, b: XY): boolean => g.inBand(a, b) && chordInWater(w, a, b);
''','''  // The whole chord keeps the band, not its ends alone: across a wide river it runs far inside a round edge. An end keeps
  // the frame where the crossing as found does.
  const framedEntry = g.framed(c.entry);
  const framedExit = g.framed(c.exit);
  const kept = (a: XY, b: XY): boolean => g.inBand(a, b) && (!framedEntry || g.framed(a)) && (!framedExit || g.framed(b));
  const holds = (a: XY, b: XY): boolean => kept(a, b) && chordInWater(w, a, b);
''')
r("if (s.clear && g.inBand(s.entry, s.exit)) return","if (s.clear && kept(s.entry, s.exit)) return")
r('''  /** The map's border, and how far inside it every moved point stands (cm); none: no border is read. */
''','''  /** The map's border, and how far inside it every moved point and every slid end stands (cm); none: no border is read. */
''')
open(F,'w').write(s)
