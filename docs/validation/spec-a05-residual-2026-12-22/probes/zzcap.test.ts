// PROBE: captures the buffer chain of Q211 (the insertChain log of its overlay at the refusal).
import { appendFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { buffer } from '../../../src/arr/index.js';

describe('zz capture', () => {
  it('Q211', () => {
    (globalThis as { __zzFs?: unknown }).__zzFs = { appendFileSync };
    const pt = (x: number, y: number): { x: number; y: number } => ({ x, y });
    const r = (buffer as unknown as (c: unknown, w: number, j: string, e: string) => { ok: boolean; code?: string; detail?: string })([[pt(0, 1926), pt(10415, 0), pt(0, 2579), pt(8393, 3)]], 1994, 'round', 'round');
    console.log('Q211', r.ok ? 'ok' : `${r.code} ${r.detail}`);
  }, 600_000);
});
