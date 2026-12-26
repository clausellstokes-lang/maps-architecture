// six8.mts <src> <n> <fixture name>… : the stored edges under n 1 cm nudges (streets still): farthest move (cm) a draw, and what jumped
import { load, nudge } from './lib.mts'; import { cmp } from './cmp.ts'; import { readFileSync } from 'node:fs';
const [src, n, ...fs] = process.argv.slice(2); const { layCourse, heightAt } = await load(src);
for (const f of fs) { const { terrain, nearPts, ...d } = JSON.parse(readFileSync(new URL(`../../packages/layout/test/enceinte/fixtures/edge-${f}.json`, import.meta.url), 'utf8')); const banks = d.waters.flatMap((w: any) => [w.ring, ...(w.holes ?? [])].flat()); const N = nearPts ?? banks;
  const inp = { pointSpacingCm: 7000, crossingSlideCm: 4000, turnWeight: 1, departureWeight: 1, heightCapM: 1, ...d, height: heightAt(terrain), near: (b: any) => N.filter((q: any) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY) };
  const a = layCourse(inp); const out: any[] = []; for (let q = 1; q <= Number(n); q++) { const b = layCourse(nudge(inp, q)); if (b.why) { out.push(b.why); continue; } const c: any = cmp(a.line, b.line); out.push(Math.round(c.max) + (c.max > 30 ? `@${c.at.x},${c.at.y}` : '')); }
  console.log(f, 'x' + a.crossings.length, a.crossings.map((c: any) => Math.round(Math.hypot(c.entry.x - c.exit.x, c.entry.y - c.exit.y) / 100)).join(), 'apart' in d ? 'apart' : '', out.join('  ')); }
