# Draft amendment — where the design's text changes if these rounds are bound (a proposal; nothing applied)

Only §3.7 states something the rounds contradict. §4.2 S3 (9) and §4.4 S5a – S5d describe what is laid, not how it is computed,
and stand as written.

**(a) §3.7, *Decision*, one sentence added after "… with no re-snap round trip".** "A union that is only the input of a later
insertion — the setback lines of a wall, the corridor a strip stops at, the closing F-WALL's re-offset takes — may be cut in ONE
exact pass over the same strips, joins and ends (`exactBuffer`, `exactUnionLess`: one arrangement of the input segments on
integer coordinates, each crossing rounded once, no attraction); its rings obey the insertion rules where they are laid, by
`insertChain`, like every chain. Where the result itself is kept — a kerb, a band, a perimeter, a block — the operation stays
this section's."

**(b) §3.4, the operations list.** The two operations of (a), read-only, beside `buffer`.

**(c) §5.2, F-WALL, two rungs named.** *Before* the re-offset is reported failed, the overlay's re-offset is tried where the exact
one did not hold. *After* a trace its own insertion carried over the 40 m band, the trace is made once more in the band less
2 · √2 · attractCm. Both are repairs of our own intermediates (J264; N-58) and are reported like the other rungs.

**(d) §12.4, the S4 and S5 rows, and §16 M0 (c).** The mechanism text of S5 reads "≤ 8 µs per insertion …; ≈ 5 000 proposals":
measured, a CITY has 320 – 370 proposals and S5's cost is the walls and the main roads. The row should carry the walls (per
walled stage: one trace, two exact cuts, two batches). The NUMBERS stay the timing phase's (J558 (2), J618): this trial gives
the cloud figures in README.md and an estimate for the Mac, no declaration.
