# Visual retrofit status (2026-12-12)

Engine: done (course.js: diagram / sequence / steps; format in WRITER_BRIEF.md VISUALS). Validator: `node tools/check-viz.js <module files>`.

Done: every module in ai, backend, senior, sysdesign has viz blocks (all lessons in nearly every module).

Remaining:
- ai/rev.js: 3 of 7 lessons without viz (review sheets; optional).
- sysdesign/rev.js: 2 of 22 lessons without viz (review sheets; optional).
- behavioral/*: no viz; text interview content, diagrams add little.
- Lesson-structure tightening (hook -> picture -> details -> example -> mistakes -> interview Q&A) not audited module by module.

## ASCII sweep (2026-12-12, later run)
Converted every remaining ASCII architecture/flow figure to viz blocks: ai/agents-2 (MCP architecture, refund state machine; duplicates dropped), ai/eval (duplicates dropped), behavioral/bh-1 (prep loop), senior/k8s-2 (rolling update, RBAC; duplicates dropped), sysdesign/dist-2 (Raft states), fund-1 (TLS 1.3 sequence, DNS hierarchy), sec (RBAC).
Kept on purpose as static `pre.diagram` (not architecture): plots/curves (ai ml-1, ml-2, ft, serve, math, nn; sysdesign rel-1), tables and worked arrays (backend/db-1, DSA), memory layouts (backend/os-1), UML class diagrams (sysdesign lld-1, lld-3 — the lesson teaches drawing UML), timelines/trace trees (rel-2, ai/ops, xp-3).
Check: `grep -oE '(─+▶|◀─+|-{2,}&gt;|\+-{3,}\+)' -r courses/data` lists only those kept files.
