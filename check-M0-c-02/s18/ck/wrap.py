# wrap.py <mirror plat dir>: the checker's dump wrapper appended to that mirror's enceinte/course.ts (census mirrors only), and the
# session's town measurer set beside the checker's driver in <mirror>/bench/ck/.
import sys, os, shutil
m = sys.argv[1]
S = '/home/user/maps-scratch/waves/check-M0-c-02/s18/ck/'
T = '/home/user/maps-architecture/tools/session/seat/'
f = m + '/packages/layout/src/enceinte/course.ts'
c = open(f).read()
if '__CK_DUMP' in c: sys.exit('already wrapped')
a = 'export function layCourse(input: CourseInput): Course | { readonly why: CourseWhy } {'
b = 'export function heightAt(terrain: HeightGrid): (p: XY) => number {'
assert c.count(a) == 1 and c.count(b) == 1
c = c.replace(a, a.replace('export function layCourse(', 'function ckLayCourse(')).replace(b, b.replace('export function heightAt(', 'function ckHeightAt('))
c += '''
// ---- check/M0-c-02-close-s18: every call's input and answer, for the census (this mirror only) ----
const CK_TERRAINS = new WeakMap<object, HeightGrid>();
export function heightAt(terrain: HeightGrid): (p: XY) => number {
  const f = ckHeightAt(terrain);
  CK_TERRAINS.set(f, terrain);
  return f;
}
export function layCourse(input: CourseInput): Course | { readonly why: CourseWhy } {
  const t0 = performance.now();
  const answer = ckLayCourse(input);
  const ms = performance.now() - t0;
  const sink = (globalThis as { __CK_DUMP?: unknown[] }).__CK_DUMP;
  if (sink !== undefined) {
    const { height, near, ...plain } = input;
    const t = CK_TERRAINS.get(height);
    const all = near({ minX: -16000000, minY: -16000000, maxX: 16000000, maxY: 16000000 } as never).map((p) => ({ x: p.x, y: p.y }));
    sink.push({ ms, plain, terrain: t === undefined ? null : { cellCm: t.cellCm, cols: t.cols, rows: t.rows, originX: t.originX, originY: t.originY, heightCm: Array.from(t.heightCm as ArrayLike<number>) }, nearPts: all, answer });
  }
  return answer;
}
'''
open(f, 'w').write(c)
os.makedirs(m + '/bench/ck', exist_ok=True)
shutil.copy(T + 'town.mts', m + '/bench/ck/town.mts')
shutil.copy(T + 'linkb2/cmp.ts.txt', m + '/bench/ck/cmp.ts')
shutil.copy(S + 'town1.mts', m + '/bench/ck/town1.mts')
print('wrapped', m)
