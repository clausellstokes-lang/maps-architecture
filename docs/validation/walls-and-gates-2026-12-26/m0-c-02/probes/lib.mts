import { readFileSync } from 'node:fs';
export type Q = { x: number; y: number };
export async function load(src: string) { const C = await import(`${src}/course.ts`); const P = await import(`${src}/plane.ts`); return { ...C, plane: P }; }
export function read(f: string, heightAt: any): any { const d = JSON.parse(readFileSync(f, 'utf8')); const { nearPts, terrain, was, ...rest } = d; return { inp: { ...rest, height: heightAt(terrain), near: (b: any) => nearPts.filter((q: Q) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY) }, was }; }
export function nudge(inp: any, q: number, amp = 1): any { let h = q * 7919; const J = () => { h = (h * 1103515245 + 12345) % 2147483648; return amp * (((h >> 16) % 3) - 1); }; const gk = new Set(inp.streets.map((g: any) => `${g.at.x},${g.at.y}`)); return { ...inp, edge: inp.edge.map((p: any) => (gk.has(`${p.x},${p.y}`) ? p : { x: p.x + J(), y: p.y + J() })) }; }
