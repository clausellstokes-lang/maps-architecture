# The raw lines of the picture

Four towns, each in both forms (`-today`, `-new`). Lengths are in centimetres, y runs north. In every town the centre was moved to 60 to 300 m from the bank (a trial option, no part of the order).

| file | walls | river | town's limit | what it shows |
|---|---|---|---|---|
| `river-33-one-wall-70m` | 1 | 70 m | 15 m | the wall stops at the bank |
| `river-20-two-walls-45m` | 2 (grown 2.5 times) | 45 m | 15 m | both walls stop, one behind the other |
| `river-11-narrow-18m` | 1 | 18 m | 30 m | a river under the limit: crossed at water gates, both forms the same |
| `relief-60-11-two-walls-60m` | 2 (grown 2.5 times) | 60 m | 20 m | the same on hills |

**Set by hand, not drawn:** the walls, the river's width, the limit. **The land of the last stage** follows the gate roads in both forms: a short trial of M0-c-04 S10 LINES 1 and 3 (without the rows of plots of LINE 4), which this base does not hold yet. No town here ran S6 or S8, so `blocks` is empty.

Keys: `water` (rings), `bridgeSites` (all), `bridgesUsed`, `walls[]` (`ring`, `gates`, `waterGates` as pairs of bank points), `roads` (main), `streets`, `lastStageOutline`, `lastStageLand.nodes` (cell middles, each `cellHa` hectares), `plaza`, `centre`, `frame`.
