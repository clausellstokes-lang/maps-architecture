# A trial of the scaffold delta (2026-12-22)

*Run by the session on a scratch copy of `plat/`; nothing was written in the tree. It is a miniature: nine empty packages with their references, every module folder of M1.md section 8 with an empty index and its barrel line, the direction rows, `MODEL_PACKAGES`, `SHIPPED`, the vitest projects. Not in it: the libraries, axe-core, the forward names, the build script, the DOM lib, the tier switch.*

| step | result |
|---|---|
| install, `tsc -b`, lint | exit 0, 0, 0 |
| the pin-holding tests before the change (tools, kernel num / facade / scaffold / types / gate, model types / schema / records, tables, the scaffold tests, the scanner, the tier manifest), `PLAT_FUZZ_RUNS` 20 | all green |
| the same after it | 8 red, listed below |

| red test | why | who restates it |
|---|---|---|
| kernel/test/num/api-surface: the barrel in Appendix B's order | three new folders | M1-scaf-01 |
| tools/lint/rules: fail-kernel-imports-up, fail-unknown-folder | they plant `render` as unknown | M1-scaf-01, then M1-scaf-02 |
| tools/lint/index: the digest closure's seeds | content and plots are model packages | M1-scaf-01, then M1-scaf-02 (found by this trial) |
| tools/scaffold/workspace: the root builds the fourteen projects | 32 now | M1-scaf-01 |
| tools/scaffold/workspace: model's index; port's index | the folder `adapters` | M1-scaf-01 |
| bench/test/tiers/manifest: the type check per project | the PR tier's pinned list | M1-scaf-01 (found by this trial) |

Also tried: a stub in a file of its own that re-exports its filler's binding compiles beside the filler's own barrel line and runs (esbuild); two different bindings of one name fail with TS2308 (M1-C-0064). `zod` 4.6.7 has no dependency; `cbor-x` 1.6.9 has one optional dependency, which the vendoring strips.

Limits: the pin-holding tests were found by a search for tests that read files or list exports; the rest of the suite was not run. Later items were not tried: rule 10 of M1.md section 7 covers a pin nobody foresaw.
