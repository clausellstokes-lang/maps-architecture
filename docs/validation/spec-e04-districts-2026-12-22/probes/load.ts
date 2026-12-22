import { readFileSync } from 'node:fs';
import { createRng, entityKey, CONCERNS, STAGES } from '@plat/kernel';
import { lineageHash } from '@plat/model';
export function load(file: string): any {
  const d = JSON.parse(readFileSync(file, 'utf8'));
  const e = d.ex; if (!e) return null;
  const vx: number[] = [], vy: number[] = [], origin: number[] = [];
  for (const [h, o, x, y] of e.half) { origin[h] = o; vx[o] = x; vy[o] = y; }
  const next = new Map<number, number>(); const halfFace = new Map<number, number>();
  e.rings.forEach((rs: number[][], i: number) => rs.forEach((r) => r.forEach((h, k) => { next.set(h, r[(k + 1) % r.length]); halfFace.set(h, i); })));
  const wl = new Set<number>(); // half-edges carrying the wall line itself
  for (const [h, rs] of e.roles) if (rs.some((x: string) => /^wall(_gate)?:/.test(x))) { wl.add(h); wl.add(h ^ 1); }
  const wallLen = new Map<string, number>();
  e.rings.forEach((rs: number[][], i: number) => rs.forEach((r) => r.forEach((h) => { const j = halfFace.get(h ^ 1); if (j !== undefined && wl.has(h)) wallLen.set(i + ',' + j, 1); })));
  const plat: any = { vertices: { x: vx, y: vy }, halfEdges: { origin, next: (() => { const a: number[] = []; next.forEach((v, k) => { a[k] = v; }); return a; })(), level: new Uint8Array(origin.length) } };
  const g = { plat, faces: e.faces.map((f: any, i: number) => ({ face: i, key: f.key, areaCm2: f.a, perimeterCm: f.per, owner: f.owner, water: f.water, side: f.side, centroid: f.c })),
    links: e.links.map((ls: any[], i: number) => new Map(ls.map((l) => [l[0], { other: l[0], lengthCm: l[1], barriers: l[2] | (wallLen.has(i + ',' + l[0]) ? 128 : 0) }]))), rings: e.rings, halfFace, ringBarriers: e.ringBarriers, shores: e.shores.map((s: any) => new Map(s)) } as any;
  const rng = createRng();
  const stream = (lineage: any, turn: number) => { const tl = lineageHash({ arena: e.key, unit: lineage, stage: STAGES.S6 as any, epoch: e.epoch, index: turn, reroll: e.reroll }); return rng.stream(entityKey(e.seedKey, tl, e.key), STAGES.S6, CONCERNS['district.seed'], { reroll: e.reroll, attempt: 0, epoch: e.epoch, salt: 0 }); };
  return { d, e, g, claimable: e.claimable as boolean[], features: e.features, stream };
}
