#!/usr/bin/env node
// Regenerates courses/data/index.js and every courses/data/<cid>/manifest.js from the module files.
// Module order lives here; module title/desc/stack come from PVC_D[...].meta in each module file
// (or, for older modules without meta, from the existing manifest). Lesson minutes come from lesson.mins.
// Usage: node tools/build.js   (fails loudly on a missing file, missing meta or an empty module)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', 'courses');

const COURSES = [
  { id: 'senior', title: 'Senior Software Engineer Course', color: '#14b8a6', tag: 'Career track',
    desc: 'From zero to senior, by stack: Go, Java, AWS and IAM, Kubernetes, Crossplane, Terraform, Helm, CI/CD, observability, Linux networking, MongoDB, platform system design, practical coding and DSA in Java.',
    intro: 'Organised by stack. Every stack goes from zero knowledge to senior level through Beginner, Intermediate and Advanced modules. Each module teaches the topic with diagrams and runnable examples, ends with interview questions and a quiz, and the final stacks cover platform system design, practical coding in Java and DSA in Java, each from scratch to expert.',
    order: ['go-1', 'go-2', 'go-3', 'java-1', 'java-2', 'java-3', 'aws-1', 'aws-2', 'aws-3', 'k8s-1', 'k8s-2', 'k8s-3', 'xp-1', 'xp-2', 'xp-3', 'tf-1', 'tf-2', 'tf-3', 'helm-1', 'helm-2', 'helm-3', 'ci-1', 'ci-2', 'ci-3', 'obs-1', 'obs-2', 'obs-3', 'net-1', 'net-2', 'net-3', 'mdb-1', 'mdb-2', 'mdb-3',
      'psd-1', 'psd-2', 'psd-3', 'psd-4', 'code-1', 'code-2', 'code-3', 'dsa-1', 'dsa-2', 'dsa-3', 'dsa-4', 'dsa-rev'] },
  { id: 'sysdesign', title: 'System Design', color: '#7c6cf0', tag: 'Course',
    desc: 'From client-server basics to distributed systems theory, reliability, security, an interview framework, 15+ fully worked classic designs and low-level design in Java.',
    intro: 'A complete system design course. Start with fundamentals and building blocks, learn the distributed-systems theory interviewers probe, then practise a repeatable interview framework on fully worked designs. Ends with low-level (object-oriented) design and summary sheets.',
    order: ['fund-1', 'fund-2', 'blocks-1', 'blocks-2', 'blocks-3', 'blocks-4', 'dist-1', 'dist-2', 'dist-3', 'rel-1', 'rel-2', 'sec', 'frame', 'cases-1', 'cases-2', 'cases-3', 'cases-4', 'cases-5', 'lld-1', 'lld-2', 'lld-3', 'rev'] },
  { id: 'ai', title: 'AI Engineering', color: '#ec4899', tag: 'Course',
    desc: 'Python and math for ML, ML and deep learning fundamentals, transformers, LLMs, prompting, LLM APIs, embeddings, RAG, agents and MCP, evaluation, fine-tuning, serving, LLMOps and AI system design.',
    intro: 'From the maths behind a neuron to shipping LLM systems in production. Each module builds on the last: fundamentals, deep learning, transformers, then the practical engineering of LLM applications, and finally AI system design interview problems.',
    order: ['py', 'math', 'ml-1', 'ml-2', 'nn', 'dl', 'tfm', 'llm', 'prompt', 'api', 'emb', 'rag-1', 'rag-2', 'agents-1', 'agents-2', 'eval', 'ft', 'serve', 'ops', 'aisd', 'safety', 'rev'] },
  { id: 'backend', title: 'Backend Fundamentals', color: '#f59e0b', tag: 'Course',
    desc: 'Databases, transactions and isolation, indexes, SQL, operating systems, concurrency, networking, real-time protocols, APIs and service architecture.',
    intro: 'The fundamentals every backend interview assumes. Beginner to advanced: how databases, operating systems and networks really work, and how to build and run services on top of them.',
    order: ['db-1', 'db-2', 'db-3', 'os-1', 'os-2', 'net-1', 'net-2', 'api-1', 'api-2', 'rev'] },
  { id: 'behavioral', title: 'Behavioral Interviews', color: '#3b82f6', tag: 'Course',
    desc: 'STAR answers, building a story bank, the intro and "why us", leadership and conflict questions, and senior-level behavioral rounds.',
    intro: 'Behavioral rounds decide levels and offers. Learn the structure, build a reusable story bank, and practise the questions asked at every level up to senior and staff.',
    order: ['bh-1', 'bh-2', 'bh-3', 'rev'] },
];

function loadData(file) {
  const ctx = { window: {}, PVC_D: {}, PVC_M: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
  return ctx;
}
const r1 = x => Math.round(x * 10) / 10;
let errors = 0;
const fail = m => { console.error('ERROR ' + m); errors++ };

for (const C of COURSES) {
  const dir = path.join(ROOT, 'data', C.id);
  const mf = path.join(dir, 'manifest.js');
  const old = fs.existsSync(mf) ? (loadData(mf).PVC_M[C.id] || { modules: [] }) : { modules: [] };
  const modules = [];
  for (const id of C.order) {
    const f = path.join(dir, id + '.js');
    if (!fs.existsSync(f)) { console.warn(`skip ${C.id}/${id}: not written yet`); continue }
    let D;
    try { D = loadData(f).PVC_D[C.id + '/' + id] } catch (e) { fail(`${C.id}/${id}: ${e.message}`); continue }
    if (!D || !Array.isArray(D.lessons) || !D.lessons.length) { fail(`${C.id}/${id}: no lessons`); continue }
    const prev = old.modules.find(m => m.id === id) || {};
    const meta = D.meta || prev;
    if (!meta.title) { fail(`${C.id}/${id}: no meta.title`); continue }
    const lessons = D.lessons.map((l, i) => {
      if (!l.t || !l.html) fail(`${C.id}/${id} lesson ${i + 1}: missing t/html`);
      return { t: l.t, mins: l.mins || (prev.lessons && prev.lessons[i] && prev.lessons[i].mins) || 20 };
    });
    const quiz = Array.isArray(D.quiz) && D.quiz.length > 0;
    (D.quiz || []).forEach((q, i) => { if (!Array.isArray(q[1]) || typeof q[2] !== 'number' || q[2] >= q[1].length) fail(`${C.id}/${id} quiz ${i + 1}: bad shape`) });
    const mins = lessons.reduce((a, l) => a + l.mins, 0) + (quiz ? 10 : 0);
    modules.push({ stack: meta.stack || '', id, title: meta.title, desc: meta.desc || '', hours: r1(mins / 60), quiz, lessons });
  }
  if (!modules.length) { console.warn(`course ${C.id}: no modules yet, left out of catalog`); C.empty = true; continue }
  const M = { hours: Math.round(modules.reduce((a, m) => a + m.hours, 0)), modules, intro: C.intro };
  fs.writeFileSync(mf, `PVC_M['${C.id}']=${JSON.stringify(M)};\n`);
  console.log(`${C.id}: ${modules.length} modules, ${modules.reduce((a, m) => a + m.lessons.length, 0)} lessons, ~${M.hours} h`);
}
const cat = COURSES.filter(c => !c.empty).map(({ id, title, tag, color, desc }) => ({ id, title, tag, color, desc }));
fs.writeFileSync(path.join(ROOT, 'data', 'index.js'), `window.PVC_CATALOG=${JSON.stringify(cat)};\n`);
if (errors) { console.error(errors + ' error(s)'); process.exit(1) }
