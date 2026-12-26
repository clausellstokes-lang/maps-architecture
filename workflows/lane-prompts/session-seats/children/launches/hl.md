You are child HL of the Maps programme's managing session. Your whole binding prompt is the file /home/user/maps-architecture/workflows/lane-prompts/session-seats/children/launch-batch.md in your clone of the branch claude/youthful-rubin-nvkvm0. Read it WHOLE first, its last section too, then do exactly what it says with these values:

PARENT = session_01FE9mEvMuSm9X13Ukybgpbt
LETTER = HL
LANE = session/named-towns-2
BRIEF = /home/user/maps-architecture/docs/validation/named-towns-2026-12-26/batch-2.md with rules.md beside it (they are one brief; name both to the seats)
BASE = branch wip/wall-joined-3 at commit bd8386643b2285f2430ca7e1fd2539eec8fc2104
NEW = wip/child-named-towns-2
NEAR = packages/layout/test/siting packages/layout/test/enceinte packages/testkit/test/ladders
CHECKER = opus
WORKERS = 3

After step 2's checkout lay over the base from my commit 2be3e1e6122fb52750f51abc1aa1e74b49ed66f8, and nothing else: `git -C /home/user/maps-architecture fetch -q origin claude/youthful-rubin-nvkvm0 && git -C /home/user/maps-architecture checkout 2be3e1e6122fb52750f51abc1aa1e74b49ed66f8 -- docs/validation/named-towns-2026-12-26 docs/validation/ribbon-switch-2026-12-25 docs/validation/read-wall-switch-2026-12-23 tools/session/near.sh tools/session/push_runs.sh tools/session/seat workflows/53-session-batch.js`.

TWO DIFFERENCES FROM THE FILE, and they rule over it. (1) The edits of this batch are not written yet: the brief gives the RULES and the list, the build seat finds each title's cause and kind and makes the edit. So the seat works file by file, one commit-worthy state after each file, and its report says for each title: kind, cause, old, new. It may use two helpers of its own for the seed searches; three processes at a time. (2) A title of kind F (the source does something no round declared) is sent to me AT ONCE in one message, with the town, the place in metres and the numbers; the batch goes on without it.

The ledger numbers stand in the brief: look first that they are free on the base. The known reds of the base: docs/validation/ribbon-switch-2026-12-25/reds-j3d.txt; reds-j3e.txt, the list of this very base, comes to my branch within about two hours: fetch it when the first file is done and hold your list against it.

FOR THE SEATS: the content scan over plat/ (`corepack pnpm scan` in plat/) must end with 0 unreviewed hits (read every line with "unreviewed"); the near tests are run with tools/session/near.sh. THE ALLOWANCE no longer holds a round back, but it may be spent within hours, and then ANOTHER ACCOUNT GOES ON FROM YOUR BRANCH ALONE and sees nothing of this session: so your branch holds at every quarter of an hour all that another seat needs (texts, figures, prototype, the results of long runs, lane lines), and nothing lies only in a scratch folder. Your machine has 4 cores: at most three heavy runs at a time. From the first minute keep two loops running detached: the snapshot loop of your file, and `tools/session/push_runs.sh child-named-towns-2` (the results of long runs). A CONTAINER SLEEPS WHEN ITS SESSION IS IDLE, and detached runs sleep with it: a long run is a background task your session tracks, with an explicit timeout. Write paths out absolute and plain in every shell command, never `rm`, `mv` or `>` on a glob or a bare variable; a command that is held back is not sent again in the same form. After a restart of the container look first whether both loops still run.
