// frame.mts <out>: the FRAME site of slant.test.ts with the frame at 20 to 60 m outside the east side, one line a frame (for the live mutant W14).
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { layCourse, type CourseInput } from '../../packages/layout/src/enceinte/course.ts';
import { distToRing } from '../../packages/layout/src/enceinte/plane.ts';
import { made, point, slant, west, square } from '../../packages/layout/test/enceinte/courses.ts';
const DEG = Math.PI / 180;
const riverAt = (wide: number, deg: number) => {
  const c = Math.sin(deg * DEG), s = Math.cos(deg * DEG);
  const bank = (side: 1 | -1) => Array.from({ length: 121 }, (_, i) => -1500 + 25 * i).map((t) => point(100 * (400 + t * c + side * (wide / 2) * s), 100 * (t * s - side * (wide / 2) * c)));
  return [...bank(1), ...bank(-1).reverse()];
};
const rows: string[] = [];
for (const [wide, deg] of [[30, 12], [30, 8], [60, 8], [30, -12]] as const) for (let off = 20; off <= 60; off += 1) {
  const frame: CourseInput['frame'] = { ring: square(400 + off, 0.01).filter((_, i) => i % 13 === 0), clearanceCm: 1500 };
  const i = made(400, 150, [slant(400, 300, 0), west(400)], { waters: [{ body: 'w', ring: riverAt(wide, deg) }], frame } as never);
  const a = layCourse(i);
  if ('why' in a) { rows.push(JSON.stringify({ wide, deg, off, why: a.why })); continue; }
  const x = a.crossings.find((o) => o.entry.x > 0 && Math.abs(o.entry.y) < 20_000)!;
  const least = Math.round(Math.min(...a.line.map((p) => distToRing(p, frame!.ring))));
  rows.push(JSON.stringify({ wide, deg, off, east: Math.round(Math.hypot(x.entry.x - x.exit.x, x.entry.y - x.exit.y)), held: a.held.map((h) => h.why), leastToFrame: least, points: a.line.length, hash: createHash('sha256').update(JSON.stringify(a)).digest('hex').slice(0, 12) }));
}
writeFileSync(process.argv[2], rows.join('\n') + '\n');
