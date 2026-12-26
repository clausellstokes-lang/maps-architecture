// nudge.mts <enceinte src dir> <n> <in.json> ... : the wall under n random 1 cm nudges: farthest move and where
import { load, read, nudge } from './lib.mts'; import { cmp } from './cmp.ts';
const [src, n, ...fs] = process.argv.slice(2); const { layCourse, heightAt } = await load(src);
for (const f of fs) { const { inp, was } = read(f, heightAt); const t = performance.now(); const a = layCourse(inp); const ms = Math.round(performance.now() - t); const out: any[] = []; if (a.line) for (let q = 1; q <= Number(n); q++) { const b = layCourse(nudge(inp, q)); out.push(b.line ? ((c) => [Math.round(c.max), c.at && [c.at.x, c.at.y]])(cmp(a.line, b.line) as any) : b.why); }
  console.log(f.split('/').pop(), a.why ?? `line ${a.line.length} same as town ${JSON.stringify(a.line) === JSON.stringify(was.line)} x${a.crossings.length}`, 'held', JSON.stringify(a.held ?? []), ms + 'ms', JSON.stringify(out)); }
