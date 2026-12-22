import { join } from 'node:path'; import { pathToFileURL } from 'node:url';
export const root = process.cwd(); export const at = (p: string) => pathToFileURL(join(root, p)).href;
export const SH = ['base', 'one', 'area', 'maj16', 'q34', 'all', 'all4', 'neigh'];
const dseg = (x: number, y: number, S: any[]) => { let d = Infinity; for (const [c, e] of S) { const dx = e.x - c.x, dy = e.y - c.y, l = dx * dx + dy * dy; const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((x - c.x) * dx + (y - c.y) * dy) / l)); const q = (x - c.x - t * dx) ** 2 + (y - c.y - t * dy) ** 2; if (q < d) d = q; } return Math.sqrt(d); };
export const segsOf = (R: any[][]) => { const o: any[] = []; for (const r of R) r.forEach((a, i) => o.push([a, r[(i + 1) % r.length]])); return o; };
/** farthest vertex or edge midpoint of A from B's boundary */
export const far = (A: any[][], B: any[][]) => { const S = segsOf(B); let m = 0; for (const [a, b] of segsOf(A)) m = Math.max(m, dseg(a.x, a.y, S), dseg((a.x + b.x) / 2, (a.y + b.y) / 2, S)); return m; };
