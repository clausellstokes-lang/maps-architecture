# The steadiness bar with the map's border as a law (child GH, 2026-12-23)

Every point of the edge moved by -1, 0 or 1 cm, three draws a wall; the farthest place of the wall that moves. Joint tree.

- **Ten CITY towns, 20 walls** (flat 1 to 3; river 1, 2, 3, 9; relief-60 1, 5; relief-3000 7): 24 cm at the most (river 1's second wall), all under the bar of 35.6 cm. No wall there is nearer to the border than 1.58 km, so the law cannot touch them.
- **The 12 ha frame that the town fills, 12 towns: the bar is broken, WITH AND WITHOUT THE LAW.** Farthest move in metres, seeds 1 to 12:

| form | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| no border law | 0.6 | 18.7 | 0.1 | 1.5 | 0.3 | 13.4 | 6.8 | 0.0 | 0.0 | 0.1 | 0.8 | 0.6 |
| a point beyond the border is barred (s9-frame.json) | 4.2 | 0.2 | 27.1 | 0.8 | 0.0 | 13.4 | 0.1 | 0.7 | 0.7 | 0.0 | 0.6 | 0.1 |
| the border limits each point's room | 0.0 | 0.2 | 0.1 | 1.2 | 0.0 | 6.4 | 0.1 | 1.6 | 1.6 | 0.0 | 0.0 | 24.7 |

Over 5 m: 3, 2 and 2 of 12. Neither form of the law is better on these figures; both keep every wall 15 m inside. The cause is not the border: the ring is about 340 m across with seven gates, so a wall of 33 to 37 points changes its form as a whole. Class 2 (a town of 12 ha that fills its map, built for a test); the bar was never measured there before. No proposal to cure it now. A pin on steadiness must not use this frame.
