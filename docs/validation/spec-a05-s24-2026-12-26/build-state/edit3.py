R='/home/user/maps-architecture/plat/packages/kernel/test/insert/step3-5/'
def ed(f,subs):
    s=open(R+f).read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+f,'w').write(s)
s=open(R+'certificate.ts').read()
i=s.index("  if (process.env.ZZ_SHOW !== undefined) for (const [e, h] of hosts) {"); j=s.index("  const reach = (closed: ReadonlySet<number>)")
s=s[:i]+s[j:]
s=s.replace("import { appendFileSync } from 'node:fs';\n","")
open(R+'certificate.ts','w').write(s)
ed('certificate.ts',[
("""// `rules` turns single rules off for the mutants the tests kill (C-SPLIT, C-CONF, C-SHARE, C-ALONE, C-LEAK, C-PAIR, C-RIM).
""","""// FOUR RULES MORE (round S24, LINE 2), each only closing what no lawful mesh can use, read of §3.10's clearance on the
// edges as a route splits them:
//   · THE SHADOW (`shadowed`): a vertex z beside a host u – w that is no neighbour of w and can become none is nearer than
//     minEdge to the piece from a seat q to w: q is closed, unless an arc can join z to a seat of the host at q or between
//     q and w. With it THE FLIP (`flipped`): a seat that stands across another edge from its own host's line needs that
//     edge split too, at least minEdge away;
//   · REACH (`joinable`): an end of a near edge, or z, is a partner only where a straight arc can get to it. The two are
//     read again until no seat falls;
//   · LANDING (`landable`): a free end is a lattice point within the bound itself, at least minEdge from every edge that no
//     seat splits and no end of which an arc from it reaches;
//   · THE RIM (`leakRim`): a leak, and a way round a vertex through the 3 cm rim, need the vertex inside the band: an arc
//     that passes it lies in the band, which is convex.
// ONE READING APART, off unless asked (`exact`): an end asked exactly on a standing usable vertex ends there, as round S22
// rules step 2 for the port route. A cut that needs it is NO PROOF that no route exists — flat-9 and integrated-751 each
// have a route in bound that ends beside the vertex asked, and the ordinary passes land such a point elsewhere (Q357) —: it
// is 'refused by step 2', a class of its own (certifyChain.ts `verdictOf`).
//
// `rules` turns single rules off for the mutants the tests kill (C-SPLIT, C-CONF, C-SHARE, C-ALONE, C-LEAK, C-PAIR, C-RIM;
// S24: SHADOW, REACH, LANDING, THE RIM).
"""),
("""  /** S24: a seat whose far piece comes nearer than minEdge to a vertex no arc joins to the host is closed. */
  readonly shadow?: boolean;
  /** S24: a route vertex frees a seat of a near edge only where an arc joins the two. */
  readonly reach?: boolean;
  /** S24: a free end keeps minEdge from an edge no seat splits and no end of which it can join. */
  readonly landing?: boolean;
  /**
   * S24: read step 2 as round S22 rules it for the port route: an end asked exactly on a standing usable vertex ends on it. Off unless
   * asked: a cut that needs it says 'refused by step 2', never 'no route exists'.
   */
  readonly exact?: boolean;
  /** S24: a leak needs its vertex inside the band itself (an arc round it lies in the convex band, so the vertex does). */
  readonly leakRim?: boolean;
""","""  /** S24: a seat whose piece comes nearer than minEdge to a vertex no arc joins to the host is closed; the flip. */
  readonly shadow?: boolean;
  /** S24: a route vertex frees a seat of a near edge only where an arc joins the two. */
  readonly reach?: boolean;
  /** S24: a free end keeps minEdge from an edge no seat splits and no end of which it can join. */
  readonly landing?: boolean;
  /** S24: a leak, and a way round a vertex through the rim, need the vertex inside the band itself. */
  readonly leakRim?: boolean;
  /** S24, OFF unless asked: an end asked exactly on a standing usable vertex ends on it (never a proof; see above). */
  readonly exact?: boolean;
"""),
("  /** Can a straight arc from the point (on the host `e`, or -1) end at the vertex v? */","  /** Can a straight arc from the point (a seat of the edge `e`, or −1) end at the vertex v? */"),
("""  /**
   * Can a straight arc a - b stand, whatever the route splits? An edge f stops it for good where the arc meets f with both its
   * ends as given and with its seats put back on their hosts' own lines (`ea`, `eb`: a seat stands up to a hot pixel off
   * its host, and it is the host that lies on one side of f, before a split and after it): f and its split form bound a
   * sliver no standing vertex and no host lies in, so a straight arc that enters it leaves it only across the split form.
   */
  const foot =""","""  /** The seat's place on its host's own line (a seat stands up to a hot pixel off it); a point of no edge (−1) as it is. */
  const foot ="""),
("  const parts = (f: number, a: P2, b: P2): boolean => {","  /** Does the segment a – b cross the edge f, each properly on both sides of the other? */\n  const parts = (f: number, a: P2, b: P2): boolean => {"),
("  const joinable = (a: P2, ea: number, b: P2, eb: number, skip","""  /**
   * REACH: can a straight arc a – b stand, whatever the route splits (`ea`, `eb` the hosts its seats stand on, or −1)? An edge
   * f stops it for good where the arc crosses f both as given and with its seats put back on their hosts' lines — it is the
   * host that lies on one side of f, before a split and after it —: f and its split form bound a sliver that holds no
   * vertex and no host, so a straight arc that enters it leaves it only across the split form.
   */
  const joinable = (a: P2, ea: number, b: P2, eb: number, skip"""),
("""  // THE SHADOW: z beside the host u - w, joined to u alone. The piece from a seat q on to w hangs on q and on w (or on a
  // later seat of the host): where z is no neighbour of w, cannot become one, and no arc joins it to a seat of the host,
  // no seat may leave z nearer than minEdge to that piece.
""","""  // THE SHADOW: z beside the host u – w. The piece from a seat q on to w hangs on q and on w (or on a later seat of the
  // host): where z is no neighbour of w, cannot become one, and no arc joins it to a seat of the host at q or between q and
  // w, no seat may leave z nearer than minEdge to that piece.
"""),
("  // THE FLIP: a seat across another edge f from its own host stands only where f is split too, at a seat at least minEdge away\n  // (two vertices nearer than that are exempt from one another's edges only by two arcs that would cross).\n","  // THE FLIP: a seat across another edge f from its own host stands only where f is split too, at a seat at least minEdge\n  // away (two vertices nearer than that are exempt from one another's edges only by two arcs that would cross).\n"),
("  const seats = new Map<number, P2[]>();\n  for (;;) {\n","  const seats = new Map<number, P2[]>();\n  // Read again until no seat falls: a seat closed is a partner no more.\n  for (;;) {\n"),
("    if (rules.shadow !== false) for (const [e, list] of possible) possible.set(e, list.filter((q) => !flipped(e, q)));\n    if (rules.shadow !== false) for (const [e, list] of possible) possible.set(e, shadowed(e, list));\n","    if (rules.shadow !== false) {\n      for (const [e, list] of possible) possible.set(e, list.filter((q) => !flipped(e, q)));\n      for (const [e, list] of possible) possible.set(e, shadowed(e, list));\n    }\n"),
("""  // THE RIM'S RAYS: past a vertex that stands outside the band (in the rim) no arc goes round it, for the band is convex: the
  // rim is closed along the ray from it straight away from the segment.
""","""  // THE RIM: past a vertex that stands outside the band no arc goes round it, for the band is convex: the rim is closed
  // along the ray from it straight away from the segment.
"""),
("""  // An end asked exactly on a standing usable vertex ends there (step 2); a free end is a lattice point of its cell within
  // the bound itself, clear of every edge that no seat splits and no end of which an arc from it reaches.
""","""  // LANDING: a free end is a lattice point of its cell within the bound itself, clear of every edge that no seat splits and
  // no end of which an arc from it reaches. With `exact`, an end asked on a standing usable vertex is that vertex alone.
"""),
])
ed('certifyChain.ts',[
("""/** The commits asked with""","""/**
 * What the certificate says of a refused chain (round S24, LINE 2): 'certified' — no lawful route exists; 'step 2' — a route
 * may exist, but none from an end asked exactly on a standing vertex, where step 2 as round S22 rules it for the port
 * route ends the chain (the reading `exact`: a lawful refusal under J264, never a proof); 'open' — nothing said.
 */
export type RefusalVerdict = 'certified' | 'step 2' | 'open';
export function verdictOf(p: Plat, level: Level, cls: 'mandatory' | 'optional', points: readonly P2[], opts: { closed?: boolean; pinned?: readonly number[] }): { readonly verdict: RefusalVerdict; readonly cut: Cut | null } {
  const cut = certifyChain(p, level, cls, points, opts);
  if (cut !== null) return { verdict: 'certified', cut };
  const at2 = certifyChain(p, level, cls, points, opts, { exact: true });
  return at2 === null ? { verdict: 'open', cut: null } : { verdict: 'step 2', cut: at2 };
}

/** The commits asked with"""),
("""/** A cut as one line: its segment and its walls. */
export function cutText(cut: Cut | null): string {
  if (cut === null) return 'open';
  const [[ax, ay], [bx, by]] = cut.segment;
  return `certified: (""","""/** A verdict as one line: its cut's segment and walls. */
export function cutText({ verdict, cut }: ReturnType<typeof verdictOf>): string {
  if (cut === null) return 'open';
  const [[ax, ay], [bx, by]] = cut.segment;
  return `${verdict === 'certified' ? 'certified' : 'refused by step 2'}: ("""),
])
ed('caps.ts',[
("""  /** The refusals the band certificate proves (no lawful route exists, certificate.ts), and the rest (round S18, LINE 3). */
  certified = 0;
  open = 0;
  add(detail: string, certified: boolean): void {
    if (certified) this.certified += 1;
    else this.open += 1;
""","""  /**
   * The refusals the band certificate proves (no lawful route exists, certificate.ts; round S18, LINE 3), those step 2 alone
   * makes (an end asked on a standing vertex; certifyChain.ts `verdictOf`, round S24, LINE 2), and the rest.
   */
  certified = 0;
  step2 = 0;
  open = 0;
  add(detail: string, verdict: 'certified' | 'step 2' | 'open'): void {
    if (verdict === 'certified') this.certified += 1;
    else if (verdict === 'step 2') this.step2 += 1;
    else this.open += 1;
"""),
("certified: classes.certified, open: classes.open };","certified: classes.certified, step2: classes.step2, open: classes.open };"),
("unclassed one's detail listed, and (round S18, LINE 3) how many of them the band certificate proves and how many are\n * open —","unclassed one's detail listed, and (rounds S18, LINE 3, and S24, LINE 2) how many of them the band certificate proves, how\n * many step 2 alone makes and how many are open —"),
("'open' or 'certified: …' (certifyChain.ts `cutText`)","'open', 'certified: …' or 'refused by step 2: …' (certifyChain.ts `cutText`)"),
])
