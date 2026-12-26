// steady.mts <out json>: the 14 stored walls with a long crossing under the checker's own nudge (xorshift32, not the tests' draw):
// every point of the edge that is no street's place moved by -1, 0 or 1 cm in x and y, 8 draws; the wall's greatest move (cm).
import { writeFileSync } from 'node:fs';
import { layCourse } from '../../packages/layout/src/enceinte/course.ts';
import { apart, LONG, stored } from '../../packages/layout/test/enceinte/courses.ts';
const out: Record<string, unknown> = {};
for (const name of LONG) {
  const i = stored(name);
  const still = new Set(i.streets.map((s) => `${s.at.x},${s.at.y}`));
  const ref = layCourse(i);
  const moves: (number | string)[] = [];
  for (let q = 1; q <= 8; q += 1) {
    let h = (0x9e3779b9 ^ (q * 2654435761)) >>> 0;
    const draw = (): number => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return (h % 3) - 1; };
    const edge = i.edge.map((p) => (still.has(`${p.x},${p.y}`) ? p : ({ ...p, x: p.x + draw(), y: p.y + draw() })));
    const c = layCourse({ ...i, edge: edge as never });
    moves.push('why' in ref || 'why' in c ? `no course ${'why' in c ? c.why : ''}` : Math.round(apart(ref.line, c.line)));
  }
  out[name] = moves;
  console.log(name, moves.join(' '));
}
writeFileSync(process.argv[2], JSON.stringify(out));
