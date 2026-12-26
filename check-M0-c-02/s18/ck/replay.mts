// replay.mts <dump dir> <out jsonl> <shard> <of>: every dumped layCourse input laid on THIS mirror's source; one line a town.
import { readFileSync, readdirSync, appendFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { heightAt, layCourse } from '../../packages/layout/src/enceinte/course.ts';
const [dir, out, shardText, ofText] = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => f.endsWith('.dump.json.gz')).sort();
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).file as string) : []);
files.forEach((file, i) => {
  if (i % Number(ofText) !== Number(shardText) || done.has(file)) return;
  const calls = JSON.parse(gunzipSync(readFileSync(`${dir}/${file}`)).toString()) as any[];
  const rows = calls.map((c, k) => {
    const pts = c.nearPts as { x: number; y: number }[];
    const near = (b: any) => pts.filter((q) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY);
    const input = { ...c.plain, height: c.terrain === null ? () => 0 : heightAt(c.terrain), near };
    const t0 = performance.now();
    let answer: unknown;
    try { answer = layCourse(input as never); } catch (e) { answer = { thrown: String((e as Error).stack).slice(0, 400) }; }
    return { k, ms: Math.round(performance.now() - t0), dumpedMs: Math.round(c.ms), noTerrain: c.terrain === null, same: JSON.stringify(answer) === JSON.stringify(c.answer), answer };
  });
  appendFileSync(out, JSON.stringify({ file, rows }) + '\n');
});
