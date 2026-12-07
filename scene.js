// 3D hero: glowing core inside a slowly turning shield shell, four orbiting nodes (the four divisions)
// joined by light paths, plus a drifting star field. Low-poly, no shadows, so it runs on cheap phones.
import * as THREE from 'three';

const canvas = document.getElementById('bg');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
catch (e) { canvas.remove(); throw e; } // no WebGL: CSS gradient background stays

renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
cam.position.set(0, 0, 9);

const group = new THREE.Group(); scene.add(group);

// core
const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1),
  new THREE.MeshBasicMaterial({ color: 0x7c5cff }));
group.add(core);
const glow = new THREE.Mesh(new THREE.SphereGeometry(1.35, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0x5b8cff, transparent: true, opacity: 0.12 }));
group.add(glow);

// shield shell (wireframe)
const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 1),
  new THREE.MeshBasicMaterial({ color: 0x38e1ff, wireframe: true, transparent: true, opacity: 0.35 }));
group.add(shell);

// four orbiting division nodes + light paths to the core
const colors = [0x38e1ff, 0x7c5cff, 0xff5ca8, 0x4dffb5];
const nodes = colors.map((c, i) => {
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: c }));
  m.userData = { r: 3.4 + (i % 2) * 0.5, s: 0.25 + i * 0.07, o: (i * Math.PI) / 2, t: 0.6 * (i % 2 ? 1 : -1) };
  group.add(m); return m;
});
const lineGeo = new THREE.BufferGeometry();
lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(nodes.length * 6), 3));
const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: 0x8fb4ff, transparent: true, opacity: 0.35 }));
group.add(lines);

// stars
const N = innerWidth < 700 ? 600 : 1400, sp = new Float32Array(N * 3);
for (let i = 0; i < N * 3; i++) sp[i] = (Math.random() - 0.5) * 60;
const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x9fb3ff, size: 0.05, transparent: true, opacity: 0.7 }));
scene.add(stars);

let mx = 0, my = 0, scrollY0 = 0;
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
addEventListener('scroll', () => { scrollY0 = scrollY; }, { passive: true });

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  group.position.x = w > 900 ? 2.6 : 0; group.position.y = w > 900 ? 0 : 3.1;
  group.scale.setScalar(w > 900 ? 1 : 0.55);
}
addEventListener('resize', resize); resize();

const clock = new THREE.Clock();
function frame() {
  const t = clock.getElapsedTime();
  shell.rotation.y = t * 0.15; shell.rotation.x = t * 0.07;
  core.rotation.y = -t * 0.4;
  glow.scale.setScalar(1 + Math.sin(t * 2) * 0.05);
  const pos = lineGeo.attributes.position.array;
  nodes.forEach((n, i) => {
    const d = n.userData, a = d.o + t * d.s;
    n.position.set(Math.cos(a) * d.r, Math.sin(a * 0.9) * d.t * 1.6, Math.sin(a) * d.r);
    n.rotation.y = t;
    pos.set([0, 0, 0, n.position.x, n.position.y, n.position.z], i * 6);
  });
  lineGeo.attributes.position.needsUpdate = true;
  group.rotation.y += (mx * 0.6 - group.rotation.y) * 0.05;
  group.rotation.x += (my * 0.4 - group.rotation.x) * 0.05;
  stars.rotation.y = t * 0.01;
  cam.position.y = -scrollY0 * 0.002;
  renderer.render(scene, cam);
  if (!reduce) requestAnimationFrame(frame);
}
frame();
document.addEventListener('visibilitychange', () => { if (!document.hidden && !reduce) clock.start(); });
