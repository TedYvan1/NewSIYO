/* ============ SIYO — Monde 3D (WebGL / Three.js) ============
   Un décor 3D fixe derrière tout le site. La caméra le traverse au défilement :
   globe (l'Afrique, l'entreprise) · océan de points (l'eau) · réseau de conduites
   (adduction, assainissement) · tour de forage · quartier en construction (VRD, bâtiment).
   Chaque page choisit son parcours via <body data-scene="…">. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = innerWidth < 760;
const COL = { bg: 0x061329, water: 0x64a7de, sun: 0xf6ae2d, navy2: 0x194073 };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- Rendu ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: !small, powerPreference: 'high-performance' });
} catch (e) {
  root.classList.add('no-webgl');
  throw e;
}
let dpr = Math.min(devicePixelRatio, small ? 1.25 : 1.5);
renderer.setPixelRatio(dpr);
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(COL.bg, 1);
renderer.domElement.className = 'world3d';
renderer.domElement.setAttribute('aria-hidden', 'true');
document.body.prepend(renderer.domElement);
const veil = document.createElement('div');
veil.className = 'world-veil';
renderer.domElement.after(veil);
root.classList.add('webgl');

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(COL.bg, small ? 0.02 : 0.016);
const camera = new THREE.PerspectiveCamera(small ? 64 : 50, innerWidth / innerHeight, 0.1, 400);

scene.add(new THREE.AmbientLight(0x9cc0e6, 1.2));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(20, 40, 25);
scene.add(keyLight);
const sunLight = new THREE.PointLight(COL.sun, 260, 70, 1.5);
sunLight.position.set(-22, 16, 10);
scene.add(sunLight);
const waterLight = new THREE.PointLight(COL.water, 320, 80, 1.5);
waterLight.position.set(26, 12, 6);
scene.add(waterLight);

/* ---------- Océan de points (shader de vagues) ---------- */
const N = small ? 100 : 150, SIZE = 150;
const oceanGeo = new THREE.PlaneGeometry(SIZE, SIZE, N, N);
oceanGeo.rotateX(-Math.PI / 2);
const oceanMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  uniforms: {
    uTime: { value: 0 },
    uPix: { value: dpr },
    uWater: { value: new THREE.Color(COL.water) },
    uSun: { value: new THREE.Color(COL.sun) },
  },
  vertexShader: /* glsl */ `
    uniform float uTime; uniform float uPix;
    varying float vH; varying float vD;
    void main(){
      vec3 p = position;
      float h = sin(p.x*0.18 + uTime*0.9)*0.9
              + sin(p.z*0.22 + uTime*0.7)*0.7
              + sin((p.x+p.z)*0.09 + uTime*0.5)*1.1;
      p.y += h; vH = h;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vD = -mv.z;
      gl_PointSize = uPix * (2.0 + max(h, 0.0) * 0.9) * (40.0 / -mv.z);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uWater; uniform vec3 uSun;
    varying float vH; varying float vD;
    void main(){
      float d = length(gl_PointCoord - 0.5);
      if (d > 0.5) discard;
      float a = smoothstep(0.5, 0.0, d);
      vec3 col = mix(uWater * 0.45, uWater, smoothstep(-1.5, 1.2, vH));
      col = mix(col, uSun, smoothstep(1.7, 2.6, vH) * 0.85);
      float fog = exp(-vD * 0.017);
      gl_FragColor = vec4(col, a * fog * 0.95);
    }`,
});
scene.add(new THREE.Points(oceanGeo, oceanMat));

/* ---------- Globe de points (l'Afrique, l'entreprise) ---------- */
const globe = new THREE.Group();
globe.position.set(0, 9, -20);
scene.add(globe);
const R = 6, GN = small ? 900 : 1700;
const gp = new Float32Array(GN * 3);
for (let i = 0; i < GN; i++) {
  const y = 1 - (i / (GN - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
  gp[i * 3] = Math.cos(th) * r * R; gp[i * 3 + 1] = y * R; gp[i * 3 + 2] = Math.sin(th) * r * R;
}
const gGeo = new THREE.BufferGeometry();
gGeo.setAttribute('position', new THREE.BufferAttribute(gp, 3));
const sphereDots = new THREE.Points(gGeo, new THREE.PointsMaterial({ color: COL.water, size: 0.1, transparent: true, opacity: 0.95, depthWrite: false }));
globe.add(sphereDots);
globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.96, 48, 48), new THREE.MeshBasicMaterial({ color: COL.navy2, transparent: true, opacity: 0.45 })));
const equator = new THREE.Mesh(new THREE.TorusGeometry(R * 1.02, 0.05, 8, 180), new THREE.MeshBasicMaterial({ color: COL.sun }));
equator.rotation.x = Math.PI / 2;
globe.add(equator);
const orbits = [];
[[R * 1.45, 0.9, COL.sun, 0.55], [R * 1.75, -0.5, COL.water, 0.32]].forEach(([rad, tilt, c, spd]) => {
  const o = new THREE.Group();
  o.rotation.set(tilt, 0, tilt * 0.6);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.018, 6, 220), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55 }));
  ring.rotation.x = Math.PI / 2;
  o.add(ring);
  const sat = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), new THREE.MeshBasicMaterial({ color: c }));
  sat.position.x = rad;
  o.add(sat);
  o.userData.spd = spd;
  globe.add(o);
  orbits.push(o);
});

/* ---------- Réseau de conduites avec flux d'eau ---------- */
const pipes = new THREE.Group();
pipes.position.set(25, 2.5, 0);
scene.add(pipes);
const pipeMat = new THREE.MeshStandardMaterial({ color: 0x2f6aa8, metalness: 0.55, roughness: 0.3, emissive: 0x0d3260, emissiveIntensity: 0.8 });
const valveMat = new THREE.MeshStandardMaterial({ color: COL.sun, metalness: 0.4, roughness: 0.35, emissive: 0x6b4205, emissiveIntensity: 0.9 });
const flowGeo = new THREE.SphereGeometry(0.14, 8, 8);
const flowMat = new THREE.MeshBasicMaterial({ color: 0xbfe4ff });
const pipePaths = [
  [[-12, 0, -8], [-6, 1, -6], [0, 0.5, -7], [6, 2, -4], [12, 1, -6]],
  [[-12, 1.5, 0], [-5, 3, 2], [0, 1, 0], [5, 2.5, 1], [12, 1.5, -1]],
  [[-10, 0.5, 8], [-4, 2, 6], [2, 1, 8], [8, 3, 5], [12, 2, 7]],
  [[0, 0.5, -7], [0.5, 2, -3], [0, 1, 0], [-0.5, 2.5, 4], [2, 1, 8]],
  [[6, 2, -4], [7, 4, -1], [5, 2.5, 1], [7, 3.5, 3], [8, 3, 5]],
];
const flows = [];
const tmpM = new THREE.Matrix4();
pipePaths.forEach((pts, i) => {
  const main = i < 3;
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => V(...p)));
  pipes.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 140, main ? 0.34 : 0.22, 14, false), pipeMat));
  pts.forEach((p, k) => {
    const j = new THREE.Mesh(new THREE.SphereGeometry(main ? 0.52 : 0.38, 18, 18), k % 2 ? pipeMat : valveMat);
    j.position.set(...p);
    pipes.add(j);
  });
  const n = small ? 10 : 20;
  const inst = new THREE.InstancedMesh(flowGeo, flowMat, n);
  inst.userData = { curve, n, off: Math.random(), speed: main ? 0.07 : 0.11 };
  pipes.add(inst);
  flows.push(inst);
});

/* ---------- Tour de forage ---------- */
const drill = new THREE.Group();
drill.position.set(-25, 0, 5);
scene.add(drill);
const tower = new THREE.LineSegments(
  new THREE.WireframeGeometry(new THREE.CylinderGeometry(0.6, 2.8, 16, 4, 7, true)),
  new THREE.LineBasicMaterial({ color: COL.sun, transparent: true, opacity: 0.9 })
);
tower.position.y = 10.5;
tower.rotation.y = Math.PI / 4;
drill.add(tower);
const crown = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 1.6), valveMat);
crown.position.y = 18.8;
drill.add(crown);
const deck = new THREE.Mesh(new THREE.BoxGeometry(8, 0.35, 8), new THREE.MeshStandardMaterial({ color: 0x12305a, metalness: 0.4, roughness: 0.5, emissive: 0x061a33 }));
deck.position.y = 2.4;
drill.add(deck);
drill.add(new THREE.LineSegments(new THREE.EdgesGeometry(deck.geometry), new THREE.LineBasicMaterial({ color: COL.water })).translateY(2.4));
const drillString = new THREE.Group();
drill.add(drillString);
const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 40, 12), new THREE.MeshStandardMaterial({ color: 0xc9d6e4, metalness: 0.9, roughness: 0.25 }));
rod.position.y = -3;
drillString.add(rod);
const bit = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.8, 6), valveMat);
bit.rotation.x = Math.PI;
bit.position.y = -23.6;
drillString.add(bit);
const helixPts = [];
for (let i = 0; i <= 200; i++) {
  const t = i / 200, a = t * Math.PI * 14;
  helixPts.push(V(Math.cos(a) * 0.55, -22.5 + t * 7, Math.sin(a) * 0.55));
}
drillString.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(helixPts), new THREE.LineBasicMaterial({ color: COL.sun })));
const boreRings = [];
for (let i = 0; i < 12; i++) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.035, 6, 64), new THREE.MeshBasicMaterial({ color: COL.water, transparent: true, opacity: 0.7 }));
  ring.rotation.x = Math.PI / 2;
  ring.userData.i = i;
  drill.add(ring);
  boreRings.push(ring);
}

/* ---------- Quartier en construction (VRD & bâtiment) ---------- */
const city = new THREE.Group();
city.position.set(0, 1.6, 32);
scene.add(city);
const bMat = new THREE.MeshStandardMaterial({ color: 0x113560, metalness: 0.35, roughness: 0.45, emissive: 0x0a2244, emissiveIntensity: 0.9 });
const edgeWater = new THREE.LineBasicMaterial({ color: COL.water, transparent: true, opacity: 0.85 });
const edgeSun = new THREE.LineBasicMaterial({ color: COL.sun });
const blocks = [];
for (let x = -3; x <= 3; x++) {
  for (let z = -3; z <= 3; z++) {
    if (x === 0 || z === 0) continue; // voies de circulation (VRD)
    const h = 1 + Math.random() * (7 - Math.hypot(x, z));
    const geo = new THREE.BoxGeometry(2.1, Math.max(1, h), 2.1);
    geo.translate(0, Math.max(1, h) / 2, 0);
    const b = new THREE.Mesh(geo, bMat);
    b.position.set(x * 3, 0, z * 3);
    b.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), Math.random() < 0.22 ? edgeSun : edgeWater));
    b.scale.y = 0.001;
    b.userData.delay = Math.hypot(x, z) * 0.12 + Math.random() * 0.2;
    city.add(b);
    blocks.push(b);
  }
}
const roadPts = [V(-11, 0.05, 0), V(11, 0.05, 0), V(0, 0.05, -11), V(0, 0.05, 11)];
const roads = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(roadPts), new THREE.LineDashedMaterial({ color: COL.sun, dashSize: 0.7, gapSize: 0.5 }));
roads.computeLineDistances();
city.add(roads);
const slab = new THREE.Mesh(new THREE.BoxGeometry(23, 0.3, 23), new THREE.MeshStandardMaterial({ color: 0x0a1f3d, roughness: 0.8, emissive: 0x040f22 }));
slab.position.y = -0.15;
city.add(slab);
// grue
const crane = new THREE.Group();
crane.position.set(6, 0, -6);
city.add(crane);
const craneMat = new THREE.LineBasicMaterial({ color: COL.sun });
const mast = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.BoxGeometry(0.7, 14, 0.7, 1, 10, 1)), craneMat);
mast.position.y = 7;
crane.add(mast);
const jib = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.BoxGeometry(12, 0.6, 0.6, 12, 1, 1)), craneMat);
jib.position.set(3, 14, 0);
crane.add(jib);
let cityReveal = 0;

/* ---------- Particules en suspension ---------- */
const PN = small ? 260 : 700;
const pp = new Float32Array(PN * 3);
for (let i = 0; i < PN; i++) { pp[i * 3] = (Math.random() - 0.5) * 110; pp[i * 3 + 1] = Math.random() * 30; pp[i * 3 + 2] = (Math.random() - 0.5) * 110; }
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xa9d2f5, size: 0.08, transparent: true, opacity: 0.55, depthWrite: false }));
scene.add(dust);

/* ---------- Plans de caméra ---------- */
// p : position de la caméra · t : point visé sur grand écran (le sujet est décalé à droite, le texte
// occupe la gauche) · f : le sujet lui-même, visé en plein centre sur petit écran.
const SHOTS = {
  globe: { p: V(-4, 10.5, 4), t: V(-7, 8.5, -20), f: V(0, 10, -20) },
  globeClose: { p: V(9, 12, -7), t: V(-2, 9, -20), f: V(0, 10, -20) },
  water: { p: V(2, 4.5, 16), t: V(-6, 2, -6) },
  pipes: { p: V(14, 9, 17), t: V(21, 2.5, 0), f: V(25, 3, 0) },
  pipesLow: { p: V(31, 5.5, 12), t: V(22, 2.5, -2), f: V(25, 3, 0) },
  drill: { p: V(-12, 9, 21), t: V(-30, 5, 4), f: V(-25, 9, 5) },
  drillDeep: { p: V(-17, -5, 15), t: V(-27, -12, 5), f: V(-25, -14, 5) },
  city: { p: V(14, 15, 52), t: V(-3, 3, 31), f: V(0, 4, 32) },
  cityLow: { p: V(-9, 5, 45), t: V(4, 4, 30), f: V(0, 5, 32) },
  overview: { p: V(0, 34, 50), t: V(0, 0, 4) },
};
if (small) Object.values(SHOTS).forEach((s) => { if (s.f) s.t = s.f; });
const SEQ = {
  home: [['.hero', 'globe'], ['#expertises', 'pipes'], ['#realisations', 'city'], ['#methode', 'drill'], ['#contact', 'overview']],
  entreprise: [['.page-hero', 'globeClose'], ['#mot-du-dg', 'water'], ['#engagements', 'pipes'], ['.tl', 'cityLow'], ['.cta-band', 'overview']],
  forage: [['.page-hero', 'drill'], ['.svc-layout', 'drillDeep'], ['.cta-band', 'overview']],
  'eau-potable': [['.page-hero', 'pipes'], ['.svc-layout', 'pipesLow'], ['.cta-band', 'overview']],
  assainissement: [['.page-hero', 'water'], ['.svc-layout', 'pipesLow'], ['.cta-band', 'overview']],
  vrd: [['.page-hero', 'city'], ['.svc-layout', 'cityLow'], ['.cta-band', 'overview']],
  rehabilitation: [['.page-hero', 'cityLow'], ['.svc-layout', 'city'], ['.cta-band', 'overview']],
  construction: [['.page-hero', 'city'], ['.svc-layout', 'cityLow'], ['.cta-band', 'overview']],
  contact: [['.page-hero', 'overview'], ['#devis', 'water']],
};
const seq = (SEQ[document.body.dataset.scene] || SEQ.home).filter(([sel]) => document.querySelector(sel));
let anchors = [];
function measure() {
  anchors = seq.map(([sel], i) => {
    if (i === 0) return 0;
    const el = document.querySelector(sel);
    return Math.max(1, el.getBoundingClientRect().top + scrollY - innerHeight * 0.55);
  });
}
const first = SHOTS[seq[0] ? seq[0][1] : 'globe'];
camera.position.copy(first.p);
const look = first.t.clone();
camera.lookAt(look);
const goalP = new THREE.Vector3(), goalT = new THREE.Vector3();
let activeShot = seq[0] ? seq[0][1] : 'globe';
function cameraGoal() {
  const y = scrollY;
  let i = 0;
  while (i < anchors.length - 1 && y >= anchors[i + 1]) i++;
  const a = SHOTS[seq[i][1]], next = seq[i + 1] ? SHOTS[seq[i + 1][1]] : null;
  if (!next || reduce) { goalP.copy(a.p); goalT.copy(a.t); activeShot = seq[i][1]; return; }
  let t = (y - anchors[i]) / (anchors[i + 1] - anchors[i]);
  t = t * t * (3 - 2 * t);
  goalP.lerpVectors(a.p, next.p, t);
  goalP.y += Math.sin(t * Math.PI) * 4; // la caméra s'élève entre deux plans
  goalT.lerpVectors(a.t, next.t, t);
  activeShot = t < 0.5 ? seq[i][1] : seq[i + 1][1];
}

/* ---------- Souris ---------- */
let mx = 0, my = 0, tmx = 0, tmy = 0;
addEventListener('pointermove', (e) => { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5; }, { passive: true });

/* ---------- Post-traitement : halo lumineux (ordinateur) ---------- */
let composer = null;
function setupBloom() {
  composer = new EffectComposer(renderer);
  composer.setPixelRatio(1); // le halo est calculé en basse définition : invisible à l'œil, bien plus léger
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.85, 0.55, 0.5));
  composer.addPass(new OutputPass());
}
if (!small && !reduce) setupBloom();

/* ---------- Boucle ---------- */
const clock = new THREE.Clock();
let time = 0, winT = 0, winN = 0, level = 0;
// Paliers d'allègement si l'ordinateur peine : sans halo → définition 1 → définition 0,75.
function degrade() {
  if (level === 0 && composer) { composer = null; }
  else if (dpr > 1) { dpr = 1; }
  else if (dpr > 0.75) { dpr = 0.75; }
  else return;
  level++;
  renderer.setPixelRatio(dpr);
  oceanMat.uniforms.uPix.value = dpr;
}
function tick() {
  requestAnimationFrame(tick);
  if (document.hidden) return;
  const raw = clock.getDelta();
  const dt = Math.min(raw, 0.05);
  if (!reduce) time += dt;

  // mesure sur des fenêtres de 2 s ; une pause (onglet en arrière-plan) ne compte pas
  // les 3 premières secondes (chargement, compilation des shaders) ne comptent pas
  if (raw < 0.5 && clock.elapsedTime > 3) { winT += raw; winN++; }
  if (winT > 2) {
    if (winN / winT < 40) degrade();
    winT = 0; winN = 0;
  }

  oceanMat.uniforms.uTime.value = time;
  globe.rotation.y = time * 0.12;
  orbits.forEach((o) => { o.rotation.y = time * o.userData.spd; });
  flows.forEach((inst) => {
    const { curve, n, off, speed } = inst.userData;
    for (let k = 0; k < n; k++) {
      const p = curve.getPointAt((off + k / n + time * speed) % 1);
      tmpM.makeTranslation(p.x, p.y, p.z);
      inst.setMatrixAt(k, tmpM);
    }
    inst.instanceMatrix.needsUpdate = true;
  });
  drillString.rotation.y = time * 2.2;
  boreRings.forEach((r) => {
    const f = ((r.userData.i + time * 0.8) % 12) / 12;
    r.position.y = 1 - f * 24;
    r.material.opacity = 0.75 * (1 - f);
    r.scale.setScalar(1 + f * 0.6);
  });
  crane.rotation.y = Math.sin(time * 0.25) * 0.6;
  dust.position.y = (time * 0.3) % 6;

  cameraGoal();
  if (/city|overview/.test(activeShot) || reduce) cityReveal = Math.min(1, cityReveal + dt * 0.5);
  blocks.forEach((b) => {
    const k = Math.max(0, Math.min(1, (cityReveal * 2.2 - b.userData.delay)));
    b.scale.y = reduce ? 1 : Math.max(0.001, 1 - Math.pow(1 - k, 3));
  });

  mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
  const ease = reduce ? 1 : 0.055;
  goalP.x += mx * 2.2; goalP.y -= my * 1.4;
  camera.position.lerp(goalP, ease);
  look.lerp(goalT, ease);
  camera.lookAt(look);

  if (composer) composer.render(); else renderer.render(scene, camera);
}

function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  if (composer) composer.setSize(innerWidth, innerHeight);
  measure();
}
addEventListener('resize', resize);
addEventListener('load', measure);
setTimeout(measure, 1200);
measure();
tick();
