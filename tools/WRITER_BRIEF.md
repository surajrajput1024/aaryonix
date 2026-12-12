# Prepverse module writer brief

Repo: ~/projects/personal/company-site (static site "Aaryonix", GitHub Pages; course platform lives in courses/). You write course MODULE FILES only.

## File format (exact)
One file per module: `courses/data/<course>/<module>.js`, a single statement:

```js
PVC_D['<course>/<module>']={"meta":{"stack":"<Stack name>","title":"<Stack>: <Level>","desc":"one or two sentences"},
"lessons":[{"t":"Lesson title","mins":30,"html":"<p>...</p>","iq":[["Question?","<p>answer html</p>"]]}],
"quiz":[["Question?",["opt A","opt B","opt C","opt D"],1,"why the answer is right"]],
"recap":"<ul><li>...</li></ul>"};
```
Generate it with a small Python or Node script that builds the data as objects and writes JSON (never hand-escape JSON). Put such generator scripts in the session scratchpad, not in the repo.
Look at `courses/data/senior/k8s-1.js` and `courses/data/senior/go-3.js` for the style. Engine: `courses/course.js`.

## HTML you may use inside `html`
`<h2>`,`<h3>`,`<p>`,`<ul>/<ol>`,`<b>`,`<code>`, tables wrapped `<div class="tw"><table>...</table></div>`,
code `<pre><code class="language-java">...</code></pre>` (escape `<`,`>`,`&` inside code as entities),
ASCII diagrams `<pre class="diagram"><code class="language-text">...</code></pre>`, inline `<svg>` (use `currentColor`, viewBox, no fixed colors that break dark mode),
callouts `<div class="call key"><b>Key idea</b>...</div>`, `<div class="call mis"><b>Common mistake</b>...</div>`, `<div class="call tip"><b>Interview tip</b>...</div>`.
Optional further reading only at the very end of a lesson: `<h3>Further reading (optional)</h3><ul><li><a href="...">...</a></li></ul>`.

## Content standard (hard)
- Complete curriculum, scratch to expert, textbook quality: each lesson teaches from first principles, then builds up: prose explanation, a diagram, worked example and/or runnable code, callouts, edge cases, production notes. Typical lesson 1,200-3,000 words of html. 4-7 lessons per module. Lesson `mins` realistic (20-50).
- `iq`: 2-5 interview questions per lesson with full model answers (small section; teaching is the main part).
- `quiz`: 8-12 questions per module, 4 options, correct index (0-based), explanation. Vary the correct index.
- `recap`: bullet summary of the module.
- Self-contained: the learner never needs to leave the site.
- Generic only: no personal names, employers, salaries, internal system names. No "N-day plan" / crash / "last day before interview" framing.
- DSA: problem statements in your own words (never copy LeetCode text), examples, intuition, complexity, full Java solution.
- Correctness matters. Be conservative when unsure; no invented numbers presented as facts.
- Nothing stubbed, no "coming soon", no TODO.

## Fold old material
If your course has a `rev.js` (old summary sheets), read the lessons matching your topics and make sure every fact in them is also taught in your modules.

## After EACH finished module
1. `node --check courses/data/<course>/<module>.js`
2. `node tools/build-courses.js` (must report no ERROR for your module; it rewrites manifests: do NOT commit manifests or courses/data/index.js, the coordinator does)
3. `git add courses/data/<course>/<module>.js && git commit -m "<Course>: <module title>"` then `git pull --rebase --autostash -q && git push -q`. If git reports an index.lock or a rejected push (other writers work in parallel), wait a few seconds and retry. Never mention Claude or Anthropic in commits. Never use `git add -A`, never commit other files, never reset/stash others' work.
Do not edit courses/course.js, courses/index.html, tools/build-courses.js or other writers' files.

When done, reply with: modules written, lesson count per module, anything left unfinished.
- NEVER open or launch any browser. Do not touch the prepverse repo. Write only your assigned module files.

## VISUALS (Suraj 2026-12-12, mandatory for every lesson from now on)

### Diagram blocks (course.js engine, no dependencies)
Put a block anywhere inside a lesson `html` as a JSON script tag; course.js turns it into an animated figure with Play / Back / Step / Reset (reduced-motion users get instant steps):
```python
def viz(o): return '<script type="application/json" class="viz">' + json.dumps(o).replace('</', '<\\/') + '</script>'
```
1. Architecture / HLD diagram with animated request packets:
```json
{"type":"diagram","title":"Read path","caption":"optional note under the figure",
 "nodes":[{"id":"u","label":"Client","kind":"client","x":0,"y":1},{"id":"lb","label":"Load\nbalancer","kind":"lb","x":1,"y":1},
          {"id":"api","label":"API","kind":"service","x":2,"y":1},{"id":"c","label":"Redis","kind":"cache","x":3,"y":0},{"id":"db","label":"Postgres","kind":"db","x":3,"y":2}],
 "edges":[{"from":"u","to":"lb","label":"HTTPS"},{"from":"lb","to":"api"},{"from":"api","to":"c"},{"from":"api","to":"db","dashed":true}],
 "flows":[{"name":"Cache hit","path":["u","lb","api","c","api","lb","u"],"note":"shown before Play","captions":["one caption per hop (optional)"]},
          {"name":"Redis down","fail":true,"path":["u","lb","api","c"],"note":"what happens when the cache fails"}]}
```
   - `kind`: client | user | lb | service | db | cache | queue | cdn | storage | external (each has its own icon and colour).
   - `x`,`y` are grid cells (x 0..6 columns, y 0..4 rows; keep x <= 6 so it fits on phones). Labels: max ~12 chars per line, `\n` for a 2nd line.
   - `flows`: a dropdown lets the learner pick one. `fail:true` paints the flow red and marks the last node as failed. Every HLD diagram: at least one normal flow + one failure flow.
2. Sequence diagram (step-through messages):
```json
{"type":"sequence","title":"TCP handshake","note":"intro caption","actors":["Client","Server"],
 "steps":[{"from":"Client","to":"Server","msg":"SYN seq=x","note":"why"},{"from":"Server","to":"Client","msg":"SYN-ACK","dashed":true},{"from":"A","to":"A","msg":"self call"},{"from":"Client","to":"Server","msg":"timeout","fail":true}]}
```
   Max ~5 actors; `msg` short (<= 28 chars), detail goes in `note`.
3. Step-through visualiser (algorithms / data structures): each frame is html.
```json
{"type":"steps","title":"Two pointers on a sorted array","frames":[{"title":"Start: L=0, R=5","html":"<div class=\"vz-cells\"><span class=\"hi\">1</span><span>3</span><span class=\"dim\">4</span></div><p>why this move</p>"}]}
```
   Helper classes inside frames: `.vz-cells` row of boxes with `span.hi` (pointer/current), `span.ok` (done/answer), `span.dim` (discarded); any normal lesson HTML (tables, pre, svg) also works.

### Where they are required
The course must be best-in-class and visually teach. Every lesson that explains a system, flow, data structure or protocol MUST include at least one diagram, and every HLD/system design lesson several:
- Use the course diagram blocks provided by course.js (`{type:"diagram", ...}` animated architecture/flow diagrams, `{type:"sequence", ...}` animated sequence diagrams, `{type:"steps", ...}` step-through visualisations) (documented above); never plain ASCII for architecture.
- HLD designs: animated request path (client -> LB -> services -> cache/DB/queue), with a play/step control, and a "what happens when X fails" variant.
- Each lesson: hook -> intuition with a picture -> details -> worked example -> common mistakes -> interview questions with model answers. Goal: after finishing, a learner can answer most interview questions on the topic.
