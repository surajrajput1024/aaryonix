// Generic course engine. Routes: #courses, #course/<cid>, #course/<cid>/<mod>/<NN|quiz|recap>
// Data: courses/index.js -> PVC_CATALOG; courses/<cid>/manifest.js -> PVC_M[cid]; courses/<cid>/<mod>.js -> PVC_D["cid/mod"]
window.PVC_M = window.PVC_M || {}; window.PVC_D = window.PVC_D || {};
(function () {
  const $ = s => document.querySelector(s);
  const KEY = 'pv-course';
  let P = {}; try { P = JSON.parse(localStorage.getItem(KEY) || '{}') } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)) } catch (e) {} };
  const loaded = {};
  const load = src => loaded[src] || (loaded[src] = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = src + '?v=' + (window.PVC_VER || 1);
    s.onload = ok; s.onerror = () => { delete loaded[src]; no(new Error('Could not load ' + src)) };
    document.head.appendChild(s);
  }));
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const pad = n => String(n).padStart(2, '0');
  const done = (cid, mid, k) => !!P[cid + '/' + mid + '/' + k];
  function stats(cid) {
    const M = PVC_M[cid]; let t = 0, d = 0;
    M.modules.forEach(m => { m.lessons.forEach((_, i) => { t++; if (done(cid, m.id, pad(i + 1))) d++ }) });
    return { t, d, pct: t ? Math.round(d / t * 100) : 0 };
  }
  function modStats(cid, m) { const d = m.lessons.filter((_, i) => done(cid, m.id, pad(i + 1))).length; return { d, t: m.lessons.length } }
  const view = () => $('#courseview');
  function show() { window.scrollTo(0, 0) }
  function crumbs(parts) { return `<div class="cv-crumbs">${parts.map(([t, h]) => h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`).join(' / ')}</div>` }
  const title = t => { document.title = t ? t + ' · Prepverse' : 'Prepverse: free interview-prep courses' };
  async function loadAll() {
    await load('data/index.js');
    await Promise.all(PVC_CATALOG.map(c => load(`data/${c.id}/manifest.js`).catch(() => {})));
  }
  // Home: landing, "continue", search over every lesson title, catalog
  async function home() {
    await loadAll(); title('');
    const C = PVC_CATALOG.filter(c => PVC_M[c.id]);
    const tot = C.reduce((a, c) => a + stats(c.id).t, 0);
    const last = P._last && P._last.h ? P._last : null;
    view().innerHTML = `<section class="hero"><h1>Interview prep that <span>actually teaches</span>.</h1>
      <p>Free, complete courses from beginner to advanced: textbook-style lessons with diagrams, runnable code, interview questions and a quiz for every module. No sign-up; progress stays in your browser.</p>
      <a class="btn p" href="${last ? esc(last.h) : '#course/' + C[0].id}">${last ? 'Continue learning' : 'Start learning'}</a><button class="btn" id="pv-browse">Browse ${C.length} courses · ${tot} lessons</button></section>
      <div class="home">${last ? `<h2>Continue where you left off</h2><a class="cont" style="--c:${(C.find(c => c.id === last.cid) || {}).color || ''}" href="${esc(last.h)}"><div><b>${esc(last.t)}</b><small>${esc(last.sub)}</small></div><span class="go">Resume →</span></a>` : ''}
      <h2>Search every lesson</h2><div class="search"><input id="pv-q" type="search" placeholder="Try: consistent hashing, RAG, sliding window, IAM…" aria-label="Search lessons" autocomplete="off"></div><div class="results" id="pv-r" aria-live="polite"></div>
      <h2 id="catalog">Courses</h2><div class="cv-cards">${C.map(c => { const M = PVC_M[c.id], s = stats(c.id);
        return `<a class="cv-ccard" style="--c:${c.color}" href="#course/${c.id}"><span class="tag">${esc(c.tag || 'Course')}</span><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p>
        <small>${M.modules.length} modules · ${s.t} lessons · ~${M.hours} h</small><div class="track"><i style="width:${s.pct}%"></i></div><small>${s.pct}% complete</small></a>` }).join('')}</div></div>`;
    $('#pv-browse').onclick = () => $('#catalog').scrollIntoView({ behavior: 'smooth' });
    const idx = [];
    C.forEach(c => PVC_M[c.id].modules.forEach(m => m.lessons.forEach((l, i) => idx.push({ t: l.t, sub: `${c.title} · ${m.title}`, h: `#course/${c.id}/${m.id}/${pad(i + 1)}`, k: (l.t + ' ' + m.title + ' ' + (m.stack || '') + ' ' + (m.desc || '')).toLowerCase() }))));
    const q = $('#pv-q'), r = $('#pv-r');
    q.oninput = () => {
      const w = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      if (!w.length) { r.innerHTML = ''; return }
      const inT = x => w.some(t => x.t.toLowerCase().includes(t)) ? 1 : 0;
      const hits = idx.filter(x => w.every(t => x.k.includes(t))).sort((a, b) => inT(b) - inT(a)).slice(0, 25);
      const re = new RegExp('(' + w.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
      const hl = t => esc(t).replace(re, '<mark>$1</mark>');
      r.innerHTML = hits.length ? hits.map(x => `<a href="${x.h}">${hl(x.t)}<small>${esc(x.sub)}</small></a>`).join('') : '<p class="cv-hint">No lessons match. Try a shorter word.</p>';
    };
  }

  async function landing(cid) {
    await load('data/index.js'); await load(`data/${cid}/manifest.js`);
    const C = PVC_CATALOG.find(c => c.id === cid), M = PVC_M[cid], s = stats(cid);
    const next = firstUndone(cid); title(C.title);
    view().innerHTML = `<div class="cv-wrap cv-single" style="--c:${C.color}">${crumbs([['Courses', '#'], [C.title]])}
      <h1 class="cv-h1">${esc(C.title)}</h1><p class="cv-lead">${esc(M.intro || C.desc)}</p>
      <div class="cv-stat"><div><b>${M.modules.length}</b> modules</div><div><b>${s.t}</b> lessons</div><div><b>~${M.hours} h</b> estimated</div><div><b>${s.pct}%</b> done</div></div>
      <div class="track big"><i style="width:${s.pct}%"></i></div>
      <p><a class="btn p" href="${next}">${s.d ? 'Continue' : 'Start the course'}</a> <button class="btn" onclick="PVC.reset('${cid}')">Reset progress</button></p>
      ${M.modules.map((m, mi) => { const ms = modStats(cid, m); return `${m.stack && (mi === 0 || M.modules[mi - 1].stack !== m.stack) ? `<h2 class="cv-stack">${esc(m.stack)}</h2>` : ''}<div class="cv-mod"><h3><span class="cv-num">${mi + 1}</span>${esc(m.title)} <small>${ms.d}/${ms.t} · ~${m.hours} h</small></h3><p>${esc(m.desc || '')}</p>
        <ol>${m.lessons.map((l, i) => `<li class="${done(cid, m.id, pad(i + 1)) ? 'ok' : ''}"><a href="#course/${cid}/${m.id}/${pad(i + 1)}">${esc(l.t)}</a> <small>${l.mins} min</small></li>`).join('')}
        ${m.quiz ? `<li class="${done(cid, m.id, 'quiz') ? 'ok' : ''}"><a href="#course/${cid}/${m.id}/quiz">Module quiz</a></li>` : ''}<li><a href="#course/${cid}/${m.id}/recap">Module recap</a></li></ol></div>` }).join('')}</div>`;
  }
  function firstUndone(cid) {
    const M = PVC_M[cid];
    for (const m of M.modules) for (let i = 0; i < m.lessons.length; i++) if (!done(cid, m.id, pad(i + 1))) return `#course/${cid}/${m.id}/${pad(i + 1)}`;
    return `#course/${cid}/${M.modules[0].id}/01`;
  }
  // flat sequence for prev/next
  function seq(cid) {
    const out = [];
    PVC_M[cid].modules.forEach(m => { m.lessons.forEach((_, i) => out.push([m.id, pad(i + 1)])); if (m.quiz) out.push([m.id, 'quiz']); out.push([m.id, 'recap']) });
    return out;
  }
  function sidebar(cid, mid, key) {
    const M = PVC_M[cid];
    return `<aside class="cv-side"><a class="cv-back" href="#course/${cid}">← ${esc(PVC_CATALOG.find(c => c.id === cid).title)}</a>
      ${M.modules.map((m, mi) => `${m.stack && (mi === 0 || M.modules[mi - 1].stack !== m.stack) ? `<div class="cv-sstack">${esc(m.stack)}</div>` : ''}<details ${m.id === mid ? 'open' : ''}><summary><span class="cv-num">${mi + 1}</span>${esc(m.title)}</summary>
      ${m.lessons.map((l, i) => `<a class="${m.id === mid && key === pad(i + 1) ? 'on' : ''} ${done(cid, m.id, pad(i + 1)) ? 'ok' : ''}" href="#course/${cid}/${m.id}/${pad(i + 1)}">${i + 1}. ${esc(l.t)}</a>`).join('')}
      ${m.quiz ? `<a class="${m.id === mid && key === 'quiz' ? 'on' : ''} ${done(cid, m.id, 'quiz') ? 'ok' : ''}" href="#course/${cid}/${m.id}/quiz">Quiz</a>` : ''}
      <a class="${m.id === mid && key === 'recap' ? 'on' : ''}" href="#course/${cid}/${m.id}/recap">Recap</a></details>`).join('')}</aside>`;
  }
  async function page(cid, mid, key) {
    await load('data/index.js'); await load(`data/${cid}/manifest.js`);
    const M = PVC_M[cid], C = PVC_CATALOG.find(c => c.id === cid), mi = M.modules.findIndex(m => m.id === mid), m = M.modules[mi];
    if (!m) return landing(cid);
    view().innerHTML = `<div class="cv-wrap" style="--c:${C.color}">${sidebar(cid, mid, key)}<article class="cv-main"><p class="cv-lead">Loading…</p></article></div>`;
    try { await load(`data/${cid}/${mid}.js`) } catch (e) { $('.cv-main').innerHTML = `<p>${esc(e.message)}. Check your connection and reload.</p>`; return }
    const D = PVC_D[cid + '/' + mid], S = seq(cid), at = S.findIndex(([a, b]) => a === mid && b === key);
    const prev = S[at - 1], nxt = S[at + 1];
    const nav = `<div class="cv-nav">${prev ? `<a class="btn" href="#course/${cid}/${prev[0]}/${prev[1]}">← Previous</a>` : '<span></span>'}
      ${/^\d+$/.test(key) ? `<button class="btn ${done(cid, mid, key) ? '' : 'p'}" id="cv-done">${done(cid, mid, key) ? '✓ Completed' : 'Mark complete'}</button>` : ''}
      ${nxt ? `<a class="btn" href="#course/${cid}/${nxt[0]}/${nxt[1]}">Next →</a>` : '<span></span>'}</div>`;
    let body = '', title_ = '';
    if (key === 'quiz') { title_ = 'Module quiz'; body = quizHtml(D.quiz) }
    else if (key === 'recap') { title_ = 'Module recap'; body = D.recap }
    else { const L = D.lessons[+key - 1]; if (!L) return landing(cid); title_ = L.t;
      body = L.html + (L.iq && L.iq.length ? `<h2>Interview questions</h2><p class="cv-hint">Answer out loud first, then open to check.</p>${L.iq.map(([q, a]) => `<details class="cv-iq"><summary>${q}</summary><div>${a}</div></details>`).join('')}` : '') }
    $('.cv-main').innerHTML = crumbs([[C.title, '#course/' + cid], [`Module ${mi + 1}: ${m.title}`]]) +
      `<h1 class="cv-h1">${esc(title_)}</h1>${/^\d+$/.test(key) ? `<p class="cv-meta">Lesson ${+key} of ${m.lessons.length} · ${m.lessons[+key - 1].mins} min</p>` : ''}<div class="cv-body">${body}</div>${nav}`;
    const b = $('#cv-done'); if (b) b.onclick = () => { const k = cid + '/' + mid + '/' + key; P[k] = P[k] ? 0 : 1; if (!P[k]) delete P[k]; save(); page(cid, mid, key) };
    title(title_ + ' · ' + C.title); P._last = { cid, h: location.hash, t: title_, sub: `${C.title} · Module ${mi + 1}: ${m.title}` }; save();
    enhance();
    if (key === 'quiz') wireQuiz(cid, mid, D.quiz);
    window.scrollTo(0, 0);
  }
  function quizHtml(Q) {
    return `<p class="cv-hint">${Q.length} questions. Pick an answer for each, then submit.</p>` + Q.map((q, i) => `<div class="qz" data-i="${i}"><div><b>${i + 1}.</b> ${esc(q[0])}</div>${q[1].map((o, oi) => `<label class="cv-opt"><input type="radio" name="q${i}" value="${oi}"> ${esc(o)}</label>`).join('')}<i style="display:none">${esc(q[3])}</i></div>`).join('') + `<p><button class="btn p" id="cv-sub">Submit answers</button></p><div id="cv-score"></div>`;
  }
  function wireQuiz(cid, mid, Q) {
    $('#cv-sub').onclick = () => {
      let sc = 0;
      document.querySelectorAll('.cv-main .qz').forEach(el => {
        const i = +el.dataset.i, sel = el.querySelector('input:checked'), k = Q[i][2];
        el.querySelectorAll('label').forEach((l, li) => { l.classList.toggle('ok', li === k); l.classList.toggle('no', !!sel && +sel.value === li && li !== k) });
        if (sel && +sel.value === k) sc++;
        el.querySelector('i').style.display = 'block';
      });
      const pct = Math.round(sc / Q.length * 100);
      $('#cv-score').innerHTML = `<div class="call ${pct >= 70 ? 'key' : 'mis'}"><b>Score: ${sc}/${Q.length} (${pct}%)</b>${pct >= 70 ? 'Passed. Module quiz marked complete.' : 'Below 70%. Re-read the lessons for the questions you missed and try again.'}</div>`;
      if (pct >= 70) { P[cid + '/' + mid + '/quiz'] = 1; save() }
    };
  }
  // ---- Visual blocks: <script type="application/json" class="viz">{type:"diagram"|"sequence"|"steps",...}</script> inside lesson html ----
  const RM = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KC = { client: '#38bdf8', user: '#38bdf8', lb: '#a78bfa', service: '#7c5cff', db: '#f59e0b', cache: '#ef4444', queue: '#22c55e', cdn: '#06b6d4', storage: '#eab308', external: '#94a3b8' };
  const NW = 112, NH = 52, GX = 140, GY = 100;
  const ctr = n => [n.x * GX + 70, n.y * GY + 40];
  function icon(k, x, y, c) { // 18px glyph at (x,y)
    const s = `stroke="${c}" fill="none" stroke-width="1.6"`;
    return ({
      db: `<ellipse cx="${x + 9}" cy="${y + 4}" rx="8" ry="3" ${s}/><path d="M${x + 1} ${y + 4}v10c0 4 16 4 16 0V${y + 4}" ${s}/>`,
      storage: `<path d="M${x + 1} ${y + 3}h6l2 2h8v11H${x + 1}z" ${s}/>`,
      cache: `<path d="M${x + 10} ${y}l-7 10h6l-2 8 8-11h-6z" ${s}/>`,
      queue: `<rect x="${x}" y="${y + 3}" width="18" height="12" rx="2" ${s}/><path d="M${x + 6} ${y + 3}v12M${x + 12} ${y + 3}v12" ${s}/>`,
      lb: `<path d="M${x} ${y + 9}h6M${x + 6} ${y + 9}l10-7M${x + 6} ${y + 9}h10M${x + 6} ${y + 9}l10 7" ${s}/>`,
      cdn: `<circle cx="${x + 9}" cy="${y + 9}" r="8" ${s}/><path d="M${x + 1} ${y + 9}h16M${x + 9} ${y + 1}c-5 5-5 11 0 16c5-5 5-11 0-16" ${s}/>`,
      user: `<circle cx="${x + 9}" cy="${y + 5}" r="4" ${s}/><path d="M${x + 1} ${y + 18}c0-6 16-6 16 0" ${s}/>`,
      client: `<rect x="${x}" y="${y + 1}" width="18" height="12" rx="2" ${s}/><path d="M${x + 5} ${y + 17}h8" ${s}/>`,
      external: `<path d="M${x + 4} ${y + 14}a5 5 0 0 1 1-10a6 6 0 0 1 11 3a4 4 0 0 1-1 7z" ${s}/>`
    })[k] || `<rect x="${x + 1}" y="${y + 1}" width="16" height="16" rx="3" ${s}/><path d="M${x + 5} ${y + 7}h8M${x + 5} ${y + 11}h8" ${s}/>`;
  }
  function clip(a, b) { // point where segment centre(a)->centre(b) leaves box b
    const [x1, y1] = ctr(a), [x2, y2] = ctr(b), dx = x2 - x1, dy = y2 - y1;
    const t = Math.min(dx ? (NW / 2 + 4) / Math.abs(dx) : 1e9, dy ? (NH / 2 + 4) / Math.abs(dy) : 1e9);
    return [x2 - dx * t, y2 - dy * t];
  }
  function controls(el, names, cap) {
    el.insertAdjacentHTML('beforeend', `<div class="vz-bar">${names.length > 1 ? `<select aria-label="Choose flow">${names.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join('')}</select>` : ''}<button class="btn p" data-a="play">▶ Play</button><button class="btn" data-a="prev">◀ Back</button><button class="btn" data-a="step">Step ▶</button><button class="btn" data-a="reset">↺ Reset</button></div><div class="vz-cap" aria-live="polite">${cap}</div>`);
    return { cap: el.querySelector('.vz-cap'), sel: el.querySelector('select') };
  }
  // shared player: n steps, show(i) renders state after step i (-1 = start)
  function player(el, n, show, getN) {
    let i = -1, timer = 0;
    const stop = () => { clearTimeout(timer); timer = 0; el.querySelector('[data-a=play]').textContent = '▶ Play' };
    const go = j => { i = Math.max(-1, Math.min(j, (getN ? getN() : n) - 1)); show(i) };
    const tick = () => { if (i >= (getN ? getN() : n) - 1) return stop(); go(i + 1); timer = setTimeout(tick, RM() ? 2200 : 1700) };
    el.querySelector('.vz-bar').onclick = e => { const a = e.target.dataset && e.target.dataset.a; if (!a) return;
      if (a === 'play') { if (timer) return stop(); if (i >= (getN ? getN() : n) - 1) go(-1); e.target.textContent = '❚❚ Pause'; tick() }
      else { stop(); go(a === 'step' ? i + 1 : a === 'prev' ? i - 1 : -1) } };
    return { stop, go, at: () => i };
  }
  function vDiagram(el, d) {
    const N = {}; d.nodes.forEach(n => N[n.id] = n);
    const W = Math.max(...d.nodes.map(n => n.x)) * GX + 140, H = Math.max(...d.nodes.map(n => n.y)) * GY + 80;
    const edges = (d.edges || []).map((e, i) => { const a = N[e.from], b = N[e.to]; if (!a || !b) return '';
      const [x1, y1] = clip(b, a), [x2, y2] = clip(a, b);
      return `<g class="vz-e" data-k="${esc(e.from + '>' + e.to)}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#vzA)"${e.dashed ? ' stroke-dasharray="5 4"' : ''}/>${e.label ? `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 5}">${esc(e.label)}</text>` : ''}</g>` }).join('');
    const nodes = d.nodes.map(n => { const [cx, cy] = ctr(n), c = KC[n.kind] || KC.service, x = cx - NW / 2, y = cy - NH / 2, lines = String(n.label).split('\n');
      return `<g class="vz-n" data-id="${esc(n.id)}" style="--k:${c}"><rect x="${x}" y="${y}" width="${NW}" height="${NH}" rx="10"/>${icon(n.kind, x + 8, cy - 9, c)}${lines.map((t, li) => `<text x="${x + 32}" y="${cy + 4 + (li - (lines.length - 1) / 2) * 14}">${esc(t)}</text>`).join('')}</g>` }).join('');
    const flows = d.flows || [];
    el.innerHTML = `${d.title ? `<div class="vz-t">${esc(d.title)}</div>` : ''}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(d.title || 'Architecture diagram')}"><defs><marker id="vzA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>${edges}${nodes}<circle class="vz-pk" r="8" cx="-20" cy="-20"/></svg>`;
    if (!flows.length) return;
    const svg = el.querySelector('svg'), pk = svg.querySelector('.vz-pk');
    const { cap, sel } = controls(el, flows.map(f => (f.fail ? '✖ ' : '') + f.name), esc(flows[0].note || 'Press Play to watch the request.'));
    const F = () => flows[sel ? +sel.value : 0];
    let raf = 0;
    const move = (a, b, done) => { cancelAnimationFrame(raf); const [x1, y1] = ctr(a), [x2, y2] = ctr(b);
      if (RM()) { pk.setAttribute('cx', x2); pk.setAttribute('cy', y2); return done() }
      const t0 = performance.now(), T = 900; const f = t => { const p = Math.min(1, (t - t0) / T), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        pk.setAttribute('cx', x1 + (x2 - x1) * e); pk.setAttribute('cy', y1 + (y2 - y1) * e); if (p < 1) raf = requestAnimationFrame(f); else done() }; raf = requestAnimationFrame(f) };
    const show = i => { const f = F(), p = f.path, caps = f.captions || [];
      svg.classList.toggle('fail', !!f.fail);
      svg.querySelectorAll('.vz-n').forEach(g => { const k = p.indexOf(g.dataset.id); g.classList.toggle('on', k >= 0 && k <= i + 1 && i >= 0); g.classList.toggle('dead', !!f.fail && i === p.length - 2 && g.dataset.id === p[p.length - 1]) });
      svg.querySelectorAll('.vz-e').forEach(g => { let on = false; for (let k = 0; k <= i; k++) { const s = p[k] + '>' + p[k + 1], r = p[k + 1] + '>' + p[k]; if (g.dataset.k === s || g.dataset.k === r) on = true } g.classList.toggle('on', on) });
      if (i < 0) { cancelAnimationFrame(raf); pk.setAttribute('cx', -20); pk.setAttribute('cy', -20); cap.innerHTML = `<b>${esc(f.name)}</b> ${esc(f.note || '')}`; return }
      const a = N[p[i]], b = N[p[i + 1]]; if (!a || !b) return;
      const [x, y] = ctr(a); pk.setAttribute('cx', x); pk.setAttribute('cy', y);
      cap.innerHTML = `<span class="vz-no">${i + 1}/${p.length - 1}</span> ${esc(caps[i] || (a.label + ' → ' + b.label).replace(/\n/g, ' '))}`;
      move(a, b, () => {}) };
    const pl = player(el, 0, show, () => F().path.length - 1);
    if (sel) sel.onchange = () => { pl.stop(); pl.go(-1) };
  }
  function vSequence(el, d) {
    const A = d.actors, n = A.length, colW = 150, W = n * colW, rowH = 46, H = 70 + d.steps.length * rowH + 20;
    const X = a => A.indexOf(a) * colW + colW / 2;
    const steps = d.steps.map((s, i) => { const x1 = X(s.from), x2 = X(s.to), y = 80 + i * rowH;
      const self = x1 === x2, line = self ? `<path d="M${x1} ${y - 8}h36v16h-32" fill="none" marker-end="url(#vzS)"/>` : `<line x1="${x1}" y1="${y}" x2="${x2 + (x2 > x1 ? -4 : 4)}" y2="${y}" marker-end="url(#vzS)"${s.dashed ? ' stroke-dasharray="5 4"' : ''}/>`;
      return `<g class="vz-s${s.fail ? ' bad' : ''}" data-i="${i}">${line}<text x="${self ? x1 + 42 : (x1 + x2) / 2}" y="${y - 7}"${self ? ' text-anchor="start"' : ''}>${esc(s.msg)}</text></g>` }).join('');
    el.innerHTML = `${d.title ? `<div class="vz-t">${esc(d.title)}</div>` : ''}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(d.title || 'Sequence diagram')}"><defs><marker id="vzS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>
      ${A.map((a, i) => `<g class="vz-a"><line x1="${X(a)}" y1="44" x2="${X(a)}" y2="${H - 8}"/><rect x="${i * colW + 10}" y="8" width="${colW - 20}" height="34" rx="8"/><text x="${X(a)}" y="30">${esc(a)}</text></g>`).join('')}${steps}</svg>`;
    const { cap } = controls(el, [], esc(d.note || 'Press Play or Step to walk through the messages.'));
    const g = el.querySelectorAll('.vz-s');
    player(el, d.steps.length, i => { g.forEach((x, k) => { x.classList.toggle('show', k <= i); x.classList.toggle('cur', k === i) });
      const s = d.steps[i]; cap.innerHTML = i < 0 ? esc(d.note || 'Press Play or Step to walk through the messages.') : `<span class="vz-no">${i + 1}/${d.steps.length}</span> <b>${esc(s.from)} → ${esc(s.to)}:</b> ${esc(s.msg)}${s.note ? ' — ' + esc(s.note) : ''}` });
  }
  function vSteps(el, d) { // frame html is author-written trusted course content
    el.innerHTML = `${d.title ? `<div class="vz-t">${esc(d.title)}</div>` : ''}<div class="vz-fr"></div><div class="vz-dots">${d.frames.map((_, i) => `<i data-i="${i}"></i>`).join('')}</div>`;
    const fr = el.querySelector('.vz-fr'), dots = el.querySelectorAll('.vz-dots i');
    controls(el, [], '');
    el.querySelector('.vz-cap').remove();
    const show = i => { const k = Math.max(0, i), f = d.frames[k]; fr.innerHTML = `<div class="vz-ft"><span class="vz-no">${k + 1}/${d.frames.length}</span> ${esc(f.title || '')}</div>${f.html || ''}`; dots.forEach((x, j) => x.classList.toggle('on', j === k)) };
    const pl = player(el, d.frames.length, show); pl.go(0);
    dots.forEach(x => x.onclick = () => { pl.stop(); pl.go(+x.dataset.i) });
  }
  function visuals() {
    document.querySelectorAll('.cv-main script.viz').forEach(s => {
      const el = document.createElement('figure'); el.className = 'vz';
      try { const d = JSON.parse(s.textContent); el.classList.add('vz-' + d.type); ({ diagram: vDiagram, sequence: vSequence, steps: vSteps })[d.type](el, d); if (d.caption) el.insertAdjacentHTML('beforeend', `<figcaption>${esc(d.caption)}</figcaption>`) }
      catch (e) { el.textContent = 'Diagram failed to load: ' + e.message }
      s.replaceWith(el);
    });
  }
  function enhance() {
    visuals();
    document.querySelectorAll('.cv-main pre').forEach(pre => {
      const code = pre.querySelector('code'); if (!code) return;
      if (window.hljs && !pre.classList.contains('diagram')) try { hljs.highlightElement(code) } catch (e) {}
      const b = document.createElement('button'); b.className = 'cv-copy'; b.textContent = 'Copy';
      b.onclick = () => { const t = code.innerText; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => b.textContent = 'Copied', () => b.textContent = 'Select + copy'); setTimeout(() => b.textContent = 'Copy', 1500) };
      pre.appendChild(b);
    });
    document.querySelectorAll('.cv-main input[data-k]').forEach(x => { const k = 'pvc-tick-' + x.dataset.k; x.checked = !!P[k]; x.onchange = () => { if (x.checked) P[k] = 1; else delete P[k]; save() } });
  }
  async function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    const p = h.split('/');
    try {
      if (p[0] === 'course' && p[1] && !p[2]) { show(); await landing(p[1]) }
      else if (p[0] === 'course' && p[3]) { show(); await page(p[1], p[2], p[3]) }
      else { show(); await home() }
    } catch (e) { view().innerHTML = `<div class="cv-wrap cv-single"><p>Something went wrong: ${esc(e.message)}. <a href="#">Back to courses</a></p></div>` }
  }
  window.PVC = { reset(cid) { if (!confirm('Reset all progress for this course?')) return; Object.keys(P).forEach(k => { if (k.startsWith(cid + '/')) delete P[k] }); save(); route() } };
  window.addEventListener('hashchange', route);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', route); else route();
})();
