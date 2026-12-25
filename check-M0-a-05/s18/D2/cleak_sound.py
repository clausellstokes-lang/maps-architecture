#!/usr/bin/env python3
"""check/M0-a-05-close-s18, seat 3: the certificate WITHOUT the leak join (my C-LEAK text) asked of every commit of bfuzz.test.ts
at PLAT_FUZZ_RUNS=1000, PLAT_FUZZ_SEED=23122026 (sound.bfuzz's own command) in a slot mirror; restored and proven clean after."""
import os, shutil, subprocess, time
W = '/home/user/maps-scratch/waves/check-M0-a-05/s18'; D2 = W + '/D2'
SRC = 'packages/kernel/src/insert'; TST = 'packages/kernel/test/insert/step3-5'
slot = None
while slot is None:
    for i in range(3):
        try: os.mkdir(f'{W}/m{i}.lock'); slot = f'{W}/m{i}'; lock = f'{W}/m{i}.lock'; break
        except FileExistsError: pass
    if slot is None: time.sleep(5)
def restore():
    for d in (SRC, TST):
        shutil.rmtree(f'{slot}/plat/{d}'); shutil.copytree(f'{W}/tree/plat/{d}', f'{slot}/plat/{d}')
try:
    restore()
    path = f'{slot}/plat/{TST}/certificate.ts'; text = open(path).read()
    old = "const leaks = (v: number): boolean => rules.leak !== false && "; new = "const leaks = (v: number): boolean => rules.leak === 0 && "
    assert text.count(old) == 1
    open(path, 'w').write(text.replace(old, new))
    e = dict(os.environ); e.update({'PLAT_CERTIFY_COMMITS': '1', 'PLAT_FUZZ_RUNS': '1000', 'PLAT_FUZZ_SEED': '23122026'})
    with open(f'{D2}/cleak.sound.log', 'w') as f:
        rc = subprocess.run(f'corepack pnpm exec vitest run --project kernel --maxWorkers=1 --silent=false {TST}/bfuzz.test.ts', shell=True, cwd=slot + '/plat', env=e, stdout=f, stderr=subprocess.STDOUT).returncode
    open(f'{D2}/cleak.sound.rc', 'w').write(f'{rc}\n')
finally:
    restore()
    clean = subprocess.run(f'diff -rq {W}/tree/plat/packages {slot}/plat/packages -x node_modules -x dist', shell=True, capture_output=True, text=True).stdout.strip()
    open(f'{D2}/cleak.sound.slot', 'w').write('slot restored: ' + ('clean' if clean == '' else 'NOT CLEAN ' + clean) + '\n')
    os.rmdir(lock)
