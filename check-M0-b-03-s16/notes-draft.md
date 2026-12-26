
## Hardening round S12, second pass — the closing check's notes (lane `check/M0-b-03-close-s16`, 2026-12-25)

| id | observation | suggested handling | milestone |
|---|---|---|---|
| S16-c1 | Of a batch of several districts, warnings told for the first alone are not seen (`townStage.write` with the sink handed only to `items[0]`: the four hand files and `written-integrated` seed 4 green). The two districts of the hand case are in two groups, and the towns do not hold the sink. The source is right: counted in a mirror on `written-integrated` seeds 1 and 4, the sink is told the plans' sums | in `writtenTowns.ts`, hand `groupedFabric` a sink that adds up and hold it to the plans' `report.warnings` | M4 |
