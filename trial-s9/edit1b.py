p='/home/user/maps-scratch/waves/trial-s9/var/l12/polygons.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r('''export function dropFolds(ring: Ring, reach: Reach): Ring {''','''export function dropFolds(ring: Ring, reach: Reach, every = false): Ring {''')
r('''    if ((a2 <= b2 ?''','''    if (!every && (a2 <= b2 ?''')
r('''way —, on a shore or not:''','''way —, or, with `every`, however far they part; on a shore or not:''')
r('''export function mendStep(rings: readonly Ring[], reach: Reach, covered: readonly Ring[]): {''','''export function mendStep(rings: readonly Ring[], reach: Reach, covered: readonly Ring[], every = false): {''')
r('''    const w = covered.length === 0 ? c : dropFolds(welded, reach);
''','''    const w = covered.length === 0 ? c : dropFolds(welded, reach, every);
''')
r('''    else if (w.length < c.length) how.add('a fold along the shore dropped');
''','''    else if (w.length < c.length) how.add('a fold along the shore dropped');
    if (every && covered.length > 0) {
      const kept = dropFolds(welded, reach);
      const lost = Math.round((area2(kept) - area2(w)) * 0.00005);
      const gone = kept.filter((q) => !w.includes(q));
      if (lost > 0 && gone.length > 0) {
        const at = gone.reduce((m, q) => (q.x < m.x || (q.x === m.x && q.y < m.y) ? q : m));
        how.add(`corners of ${String(lost)} m² in all from (${String(at.x)}, ${String(at.y)}) cut off`);
      }
    }
''')
r(''' * or a segment through an earlier body's water (`throughWater`); null when they pass.
 */''',''' * or a segment through an earlier body's water (`throughWater`); null when they pass. With `every` (the rung's last resort)
 * the sharp corners go as the folds do, and what a ring loses by them is named: its area (m², rounded, from half a square
 * metre) and the first of the corners by x, then by y.
 */''')
r('''export function mendedRings(
  tries''','''export function mendedRings(
  tries: readonly { rings: readonly Ring[]; cause: string }[],
  simple: { pts: LatticePoint[]; half: number[] },
  frameRing: Ring[],
  reach: Reach,
  covered: readonly Ring[],
): { rings: Ring[]; how: string[]; warnings: readonly Warning[] } | string | null {
  const m = rung(tries, simple, frameRing, reach, covered, false);
  return covered.length === 0 || (m !== null && typeof m !== 'string') ? m : rung(tries, simple, frameRing, reach, covered, true);
}

/** The three steps of `mendedRings`, once: with `every`, each `mendStep` cuts the sharp corners off too. */
function rung(
  tries''')
r('''  reach: Reach,
  covered: readonly Ring[],
): { rings: Ring[]; how: string[]; warnings: readonly Warning[] } | string | null {
  let narrow''','''  reach: Reach,
  covered: readonly Ring[],
  every: boolean,
): { rings: Ring[]; how: string[]; warnings: readonly Warning[] } | string | null {
  let narrow''')
i=s.index('function rung('); j=s.index('\n}\n',i); s=s[:i]+s[i:j].replace(', reach, covered);\n    if (s.left === null) return',', reach, covered, every);\n    if (s.left === null) return').replace('mendStep(rings, reach, covered)','mendStep(rings, reach, covered, every)').replace('const s = mendStep(t.rings, reach, covered);','const s = mendStep(t.rings, reach, covered, every);')+s[j:]
assert s[i:s.index('\n}\n',i)].count(', every)')==3
r(''' * `tries` are the ring sets with their causes, in order;''',''' * Beside an earlier body all three keep the sharp corners first (`dropFolds`); only where no ring set stands so are they taken
 * once more with those corners cut off, their water named, and the refusal is that second pass's (round S9; N-s6-6).
 * `tries` are the ring sets with their causes, in order;''')
import os
os.makedirs('/home/user/maps-scratch/waves/trial-s9/var/fin',exist_ok=True)
import shutil,glob
for f in glob.glob('/home/user/maps-scratch/waves/trial-s9/var/l12/*.ts'): shutil.copy(f,'/home/user/maps-scratch/waves/trial-s9/var/fin/')
open('/home/user/maps-scratch/waves/trial-s9/var/fin/polygons.ts','w').write(s)
