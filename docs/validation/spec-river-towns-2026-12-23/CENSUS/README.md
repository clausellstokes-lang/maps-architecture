# One town from the command line

`bash setup.sh <empty dir>` makes the joint trial tree (0164e91a and `joint.diff`: the walls' course, the roads' courses, the land, the ribbon). Then, for each town,

    python3 one.py --tree <dir> <fixture> <seed> [--ha H] [--frame F] [--config ribbon|final] [--set K=V,...] [--keep file]

prints one JSON line. `final` is the form without the ribbon. A refused town is a line too, with the reason in `refusals`.

| field | what |
|---|---|
| `refusals`, `fallbacks` | a stage that refused, or an error thrown; walls whose own course found no band and took the plain trace |
| `streets_off_gate` | streets that pass a wall where no gate is |
| `gates_outward_over_10` | road gates where the wall bends outward by more than 10 degrees, arms of 70 m |
| `corners_over_60` | corners of the walls over 60 degrees, arms of 25 m (`wall-shape-2026-12-23/measure.py`) |
| `worst_road`, `roads_over_1_6` | length over straight distance of one main road between its own two ends |
| `detour`, `worst`, `swing` | from the plaza to the town's edge over the whole network, median and worst sixth of the compass, as in the study |
| `through` ... `T`, `n` | the study's other figures (`seven.py`): `round` 4 pi A / P2, `long` length over width, `off` the centre's place, `order`, `T` share of three-way junctions |
| `gap_between_walls_m` | from the inner wall to the outer one, every 10 m |
| `near_axis_m` | metres near an axis, and all, inside and outside the last wall |
| `walls[].land_ha` | the wall's own area |
| `s3_ms` | S3's time; it means something only with a core to itself |

The land comes from the stream `site.land` (93) and the walls from `stages.rings` (94), as Q293 rules them, so a seed here is the seed of the built round. `--set RINGS=0` gives one wall, `--set RINGS=1.6` two with that growth (today's shares), `--set LANDG=40` a quality of 0.4.

## The census of 2026-12-23

`bash run.sh <tree of setup.sh> <out dir> <NAME> lists/<list>.txt [workers]` runs a work list, one town a process; it can be stopped and started again, and it pushes what it has every ten minutes to wip/run-NAME. `python3 fold.py <out dir>` prints the figures by part and fixture and names every refusal, every wall on the plain trace and every town that misses a bar. The lists: `strength.txt` (Z = the form as it stands, A40 and A50 = quality 0.4 and 0.5, A30k15 and A40k15 = the grain half as strong again, all with a grain that turns over 3.6 km, on the same thirty flat towns), `open.txt` and `hills.txt` (205 towns nobody had looked at).
