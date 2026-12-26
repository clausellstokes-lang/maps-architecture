# Launch texts, one file a child (from 2026-12-26 on)

A child session is created with a short prompt that points at its file here; the file is the whole order. So another seat (another account too) starts the same child again with the same words:
`create_session` with source_url of this repository, source_revision claude/youthful-rubin-nvkvm0, clone_depth 200, model opus (sonnet for a run child), extra_allowed_tools ["Workflow","Agent","mcp__claude-code-remote__send_message"], the append_system_prompt of
tools/session/seat/hi-create.json with the parent's id changed to the seat's own, and the prompt "You are child XX of the Maps programme's managing session, PARENT = <own id>. Your whole binding prompt is the file …/launches/xx.md in your clone … Read it WHOLE first, then do exactly what it says."
In the file the PARENT line names the seat that wrote it: say in the prompt that the new id rules. Where a child had already worked, say which commit of its branch to go on from (docs/TAKEOVER.md, the table of children).
The texts are made by tools/session/seat/mk-wave.py. The launches before HJ stand whole in tools/session/seat/<letter>-create.json.
