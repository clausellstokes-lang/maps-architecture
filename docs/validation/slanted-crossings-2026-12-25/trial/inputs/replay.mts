// replay.mts <outfile> <dump files…> : lays each dumped input with this tree's layCourse; one JSON line each
import { readFileSync, appendFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const root = process.env.TREE + '/plat/packages/layout/src/enceinte/';
const { layCourse, heightAt } = await import(root + 'course.ts');
const [out, ...files] = process.argv.slice(2);
writeFileSync(out, '');
for (const f of files) {
  const d = JSON.parse(gunzipSync(readFileSync(f)).toString());
  const near = (b: any) => d.near.filter((q: any) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY);
  const input = { ...d.input, height: heightAt(d.terrain), near };
  (globalThis as any).__T = [];
  const t = performance.now(); let r: any; try { r = layCourse(input); } catch (e) { r = { why: 'THROW ' + (e as Error).stack }; }
  const ms = Math.round(performance.now() - t);
  const same = JSON.stringify(r) === JSON.stringify(d.out);
  const name = f.split('/').pop()!.replace('.json.gz', '');
  appendFileSync(out, JSON.stringify({ name, ms, same, tries: (globalThis as any).__T, base: d.out, now: r, edge: d.input.edge, waters: d.input.waters, streets: d.input.streets, ways: d.input.ways, core: d.input.core }) + '\n');
}
