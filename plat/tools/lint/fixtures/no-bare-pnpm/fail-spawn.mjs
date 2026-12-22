// lint-as: tools/zz-fixture/fail.mjs
// A bare pnpm passed to spawn / spawnSync / execFile / exec / execSync (C-0093 (b)).
import * as cp from 'node:child_process';
import { exec, execSync, spawn, spawnSync } from 'node:child_process';
spawn('pnpm', ['test']); // planted: barePnpm
spawnSync('pnpm'); // planted: barePnpm
cp.execFileSync('pnpm', ['-v']); // planted: barePnpm
execSync('pnpm install'); // planted: barePnpm
exec('cd plat && pnpm test'); // planted: barePnpm
// The command string of a shell call (hardening round S2; L15, note N5).
spawnSync('sh', ['-c', 'pnpm test']); // planted: barePnpm
spawn('/bin/bash', ['-lc', 'cd plat && pnpm test']); // planted: barePnpm
cp.execFile('zsh', ['-c', 'CI=1 pnpm -v']); // planted: barePnpm
spawnSync('cmd.exe', ['/d', '/s', '/C', 'pnpm', 'test']); // planted: barePnpm
