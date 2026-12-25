// Hardening round S2 (L15, note N5): code no rule reads, and the garbage collector's timing.
export function f(o: object): unknown[] {
  return [
    eval('Math.sin(1)'), // planted: forbiddenGlobal
    new Function('return Math.sin(1)'), // planted: forbiddenGlobal
    globalThis.Function('return 1'), // planted: forbiddenGlobal
    new WeakRef(o), // planted: forbiddenGlobal
    new FinalizationRegistry(() => undefined), // planted: forbiddenGlobal
  ];
}
