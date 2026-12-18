// The dice: the hero / final-section physics pile (three.js + cannon-es) and the three vector dice of section 03.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as CANNON from 'cannon-es';

const root = document.documentElement;
const hero = document.querySelector('.hero');
const endEl = document.querySelector('.end');
const canvas = document.getElementById('dice');
const heroInfo = document.getElementById('heroInfo');
const pct = document.getElementById('pct');
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- tunables ---------- */
const U = 100;                 // px per world unit
const RADIUS = 0.107;          // corner radius (share of die size)
const LANES = 6;               // how many dice deep the pile is
const DENSITY = 4;             // dice count multiplier
const GRAVITY = 22;
const LOAD_MIN = reduced ? 0.6 : 2.5;   // seconds the loader is shown at least
const FLIP = 0.62;             // seconds per loader flip
const OPEN = 0.9;              // seconds for the die to widen into the portal
const PORTAL = 2;              // portal size, in dice
const POUR = 3.0;              // seconds to pour all dice
// FREQ palette: magenta, lilac, pink, coral, gold
const PAL = [
  { c:'#ff35e3', p:'#FFFFFF' },
  { c:'#b6adff', p:'#0F0F0F' },
  { c:'#ff98e7', p:'#0F0F0F' },
  { c:'#ff4e52', p:'#FFFFFF' },
  { c:'#ffb923', p:'#0F0F0F' },
];
const FACE_VALUES = [1, 6, 2, 5, 3, 4];           // +x -x +y -y +z -z (opposites sum to 7)
const NORMALS = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(a => new THREE.Vector3(...a));
const PIPS = {
  1:[[.5,.5]], 2:[[.27,.27],[.73,.73]], 3:[[.27,.27],[.5,.5],[.73,.73]],
  4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],
  5:[[.27,.27],[.73,.27],[.5,.5],[.27,.73],[.73,.73]],
  6:[[.27,.24],[.73,.24],[.27,.5],[.73,.5],[.27,.76],[.73,.76]],
};
function faceTexture(color, pip, value) {
  const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const g = cv.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, s, s);
  g.fillStyle = pip;
  for (const [x, y] of PIPS[value]) { g.beginPath(); g.arc(x * s, y * s, s * .088, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const flatSet = (c, p, extra = {}) => FACE_VALUES.map(v => new THREE.MeshBasicMaterial({ map: faceTexture(c, p, v), ...extra }));
const diceGeo = new RoundedBoxGeometry(1, 1, 1, 5, RADIUS);
const tmpV = new THREE.Vector3();
function faceUp(q) {          // value of the face that looks at the viewer
  let best = 0, bz = -2;
  for (let i = 0; i < 6; i++) { tmpV.copy(NORMALS[i]).applyQuaternion(q); if (tmpV.z > bz) { bz = tmpV.z; best = i; } }
  return FACE_VALUES[best];
}

/* ================= HERO / FINAL SECTION: physics dice ================= */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
cam.position.set(0, 0, 60);
const sun = new THREE.DirectionalLight(0xffffff, 2.3);
sun.position.set(-5, 10, 16);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.4));

const texSets = PAL.map(({ c, p }) => FACE_VALUES.map(v => faceTexture(c, p, v)));
const litSet = shade => texSets.map(ts => ts.map(map => new THREE.MeshStandardMaterial({ map, color: new THREE.Color(shade, shade, shade), roughness: .42, metalness: 0, envMapIntensity: .55 * shade })));
const litMats = litSet(1), midMats = litSet(.6), darkMats = litSet(.26);   // dice come out of the dark of the portal
// loader die: flat white fill, ink pips, no light at all
const flatMats = flatSet('#ffffff', '#0f0f0f');
const source = new THREE.Mesh(diceGeo, flatMats);
scene.add(source);
// the portal: the same die seen front-on, pips gone, twice the size — a flat ink opening the dice pour out of
const pShape = new THREE.Shape(), pr = RADIUS, ph = .5;
pShape.moveTo(-ph + pr, -ph); pShape.lineTo(ph - pr, -ph); pShape.absarc(ph - pr, -ph + pr, pr, -Math.PI / 2, 0);
pShape.lineTo(ph, ph - pr); pShape.absarc(ph - pr, ph - pr, pr, 0, Math.PI / 2);
pShape.lineTo(-ph + pr, ph); pShape.absarc(-ph + pr, ph - pr, pr, Math.PI / 2, Math.PI);
pShape.lineTo(-ph, -ph + pr); pShape.absarc(-ph + pr, -ph + pr, pr, Math.PI, Math.PI * 1.5);
const portal = new THREE.Mesh(new THREE.ShapeGeometry(pShape, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
portal.visible = false;
scene.add(portal);

const G_DICE = 1, G_NEW = 2, G_WALL = 4, G_PTR = 8;
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -GRAVITY, 0) });
world.allowSleep = true;
world.solver.iterations = 10;
world.broadphase = new CANNON.SAPBroadphase(world);
world.defaultContactMaterial.contactEquationRelaxation = 4;
world.defaultContactMaterial.friction = 0.14;
world.defaultContactMaterial.restitution = 0.15;
const slickMat = new CANNON.Material('slick'), diceMat = new CANNON.Material('dice');
world.addContactMaterial(new CANNON.ContactMaterial(slickMat, diceMat, { friction: 0, restitution: .1, contactEquationRelaxation: 4 }));
world.addContactMaterial(new CANNON.ContactMaterial(diceMat, diceMat, { friction: .16, restitution: .12, contactEquationRelaxation: 4 }));
function wall(euler, material) {
  const b = new CANNON.Body({ type: CANNON.Body.STATIC, material, shape: new CANNON.Plane(), collisionFilterGroup: G_WALL, collisionFilterMask: G_DICE | G_NEW });
  b.quaternion.setFromEuler(...euler); world.addBody(b); return b;
}
const floor = wall([-Math.PI / 2, 0, 0]);
const wallL = wall([0, Math.PI / 2, 0]);
const wallR = wall([0, -Math.PI / 2, 0]);
const wallB = wall([0, 0, 0], slickMat);
const wallF = wall([0, Math.PI, 0], slickMat);
// mouse: sweeping over the dice throws them around
const mouse = { x: 0, y: 0, vx: 0, vy: 0, t: 0, has: false, moved: false };
function scatter() {
  mouse.moved = false;
  const sp = Math.hypot(mouse.vx, mouse.vy);
  if (sp < 1.2) return;
  const k = Math.min(1, 30 / sp) * .8, R = die * 1.8;
  for (const d of dice) {
    if (d.out) continue;
    const p = d.body.position, dx = p.x - mouse.x, dy = p.y - mouse.y, dist = Math.hypot(dx, dy);
    if (dist > R) continue;
    const f = 1 - dist / R, v = d.body.velocity, w = d.body.angularVelocity, n = dist || 1;
    d.body.wakeUp();
    v.x += (mouse.vx * k + dx / n * 5) * f;
    v.y += (mouse.vy * k + dy / n * 5 + 4.5) * f;
    w.x += rnd(-7, 7) * f; w.y += rnd(-7, 7) * f; w.z += rnd(-7, 7) * f;
  }
}
function setHalf(d, h) {
  const sh = d.body.shapes[0];
  sh.halfExtents.set(h, h, h);
  sh.updateConvexPolyhedronRepresentation();
  sh.updateBoundingSphereRadius();
  d.body.updateBoundingRadius();
  d.body.aabbNeedsUpdate = true;
}

let host = hero, dumped = false;
let W = 1, H = 1, die = 1, depth = 2, floorY = -3, count = 30;
const dice = [];
const rnd = (a, b) => a + Math.random() * (b - a);
const laneZ = i => ((i % LANES) - (LANES - 1) / 2) * die * 1.1;

function layout() {
  W = host.clientWidth; H = host.clientHeight;
  renderer.setSize(W, H, false);
  cam.left = -W / 2 / U; cam.right = W / 2 / U; cam.top = H / 2 / U; cam.bottom = -H / 2 / U;
  cam.updateProjectionMatrix();
  die = Math.min(100, Math.max(54, W * 0.066)) / U;
  depth = die * (LANES * 1.1 + .2);
  floorY = -H / 2 / U;                       // dice rest on the bottom edge of the section
  floor.position.y = dumped ? -500 : floorY;
  wallL.position.x = -W / 2 / U; wallR.position.x = W / 2 / U;
  wallB.position.z = -depth / 2; wallF.position.z = depth / 2;
  for (const d of dice) {
    d.body.position.x = Math.max(-W / 2 / U + die, Math.min(W / 2 / U - die, d.body.position.x));
    if (!d.out) d.body.wakeUp();
  }
}
function pickCount() {
  const S = die * 1.25 * U;
  const band = Math.max(1.2, Math.min(2.4, (hero.clientHeight - heroInfo.offsetTop - 80) / S));
  count = Math.round(Math.min(190, DENSITY * Math.max(8, (hero.clientWidth / S) * band * 1.25)));
}
function spreadX(n) {
  const half = W / 2 / U - die * .7;
  const xs = Array.from({ length: n }, (_, i) => -half + (2 * half) * ((i + Math.random()) / n));
  for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; }
  return xs;
}
function fresh(d, force) {
  d.age = 0; d.force = force; d.mature = false; d.out = false; d.mesh.visible = true;
  d.body.collisionFilterGroup = G_NEW; d.body.collisionFilterMask = G_DICE | G_WALL;
  d.body.wakeUp();
}
function addDie(pi, pos, quat, vel, spin) {
  const mesh = new THREE.Mesh(diceGeo, litMats[pi]);
  mesh.scale.setScalar(die);
  scene.add(mesh);
  const h = die / 2;
  const body = new CANNON.Body({ mass: 1, material: diceMat, shape: new CANNON.Box(new CANNON.Vec3(h, h, h)), linearDamping: .03, angularDamping: .12 });
  body.sleepSpeedLimit = .35; body.sleepTimeLimit = .45;
  body.position.set(pos.x, pos.y, pos.z);
  body.quaternion.set(quat.x, quat.y, quat.z, quat.w);
  body.velocity.set(vel.x, vel.y, vel.z);
  body.angularVelocity.set(spin.x, spin.y, spin.z);
  world.addBody(body);
  const d = { mesh, body, pi };
  fresh(d, 1.6);
  dice.push(d);
  return d;
}
let targets = [];
function spawnFromPortal(i) {
  const sx = portal.position.x, sy = portal.position.y, P = die * PORTAL;
  const vy = rnd(-1, 3);
  const drop = Math.max(.5, sy - floorY - die);
  const t = (vy + Math.sqrt(vy * vy + 2 * GRAVITY * drop)) / GRAVITY;   // time to reach the floor
  const vx = (targets[i] - sx) / t;                                     // aims each die at its own spot along the width
  const d = addDie((i + Math.floor(i / LANES) * 2) % PAL.length,
    { x: sx + rnd(-.22, .22) * P, y: sy + rnd(-.22, .22) * P, z: laneZ(i) },
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(0, 6.3), rnd(0, 6.3), rnd(0, 6.3))),
    { x: vx * .55, y: vy, z: 0 },
    { x: rnd(-8, 8), y: rnd(-8, 8), z: rnd(-8, 8) });
  // born tiny and dark deep in the portal, colliding from the first frame: dice shove each other apart as they grow and come out.
  // They are always drawn in front of the flat opening, so nothing ever cuts through its edges.
  d.mature = true; d.body.collisionFilterGroup = G_DICE; d.body.collisionFilterMask = G_DICE | G_NEW | G_WALL;
  d.grow = 0;
  d.mesh.material = darkMats[d.pi]; d.mesh.scale.setScalar(die * .16); setHalf(d, die * .08);
  d.push = vx * .45;                                                    // the rest of the sideways speed comes once it is out
}
// all dice fall in again from above the section
function rain() {
  dumped = false; floor.position.y = floorY;
  const xs = spreadX(dice.length), top = H / 2 / U + die;
  dice.forEach((d, i) => {
    fresh(d, 5);
    d.body.position.set(xs[i], top + (i / dice.length) * 11 + rnd(0, .6), laneZ(i));
    d.body.velocity.set(0, -rnd(0, 3), 0);
    d.body.angularVelocity.set(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6));
    d.body.quaternion.setFromEuler(rnd(0, 6.3), rnd(0, 6.3), rnd(0, 6.3));
  });
}
// the floor opens and the roll is counted
function dump() {
  dumped = true; floor.position.y = -500;
  let total = 0;
  for (const d of dice) { total += faceUp(d.mesh.quaternion); d.body.wakeUp(); d.body.velocity.y -= rnd(0, 1.5); }
  showReceipt(dice.length, total);
}
function tableTotal() { let t = 0; for (const d of dice) t += faceUp(d.mesh.quaternion); return t; }

/* ---------- receipt of the roll (top of section 01) ---------- */
const receipt = document.getElementById('receipt');
function showReceipt(n, total) {
  const mean = 3.5 * n, sd = Math.sqrt(35 * n / 12), lo = Math.round(mean - 1.2816 * sd), hi = Math.round(mean + 1.2816 * sd);
  const N = document.getElementById('rcN'), T = document.getElementById('rcT');
  N.dataset.count = n; T.dataset.count = total;
  document.getElementById('rcP').textContent = `Before you scrolled, FREQ's 80% range for this roll was ${lo}–${hi}. ` +
    (total >= lo && total <= hi ? 'Called it.' : 'You landed in the unlikely 20% — that happens one time in five.');
  receipt.classList.add('in');
  if (window.__countUp) { window.__countUp(N, 900); window.__countUp(T, 1400); } else { N.textContent = n; T.textContent = total; }
}

/* ---------- intro timeline ---------- */
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0)];
const qBase = new THREE.Quaternion(), qStep = new THREE.Quaternion();
let phase, pT, flipI, elapsed, spawned, spawnAcc, portalX = 0, fontsReady = false;
document.fonts.ready.then(() => { fontsReady = true; });

function setHost(el) { if (host === el) return; host = el; el.prepend(canvas); layout(); }
function reset() {
  for (const d of dice) { scene.remove(d.mesh); world.removeBody(d.body); }
  dice.length = 0; dumped = false;
  setHost(hero);
  phase = 'load'; pT = 0; flipI = 0; elapsed = 0; spawned = 0; spawnAcc = 0;
  qBase.identity(); source.quaternion.identity(); source.position.set(0, 0, 30); source.visible = true;
  portal.visible = false; portal.material.opacity = 0;
  root.classList.remove('ready'); root.classList.add('loading');
  layout(); pickCount();
  source.scale.setScalar(die);
}

function step(dt) {
  elapsed += dt; pT += dt;
  if (phase === 'load') {
    pct.textContent = Math.min(100, Math.round(elapsed / LOAD_MIN * 100)) + '%';
    const p = ease(Math.min(1, pT / (FLIP * .74)));
    qStep.setFromAxisAngle(AXES[flipI % 2], p * Math.PI / 2);
    source.quaternion.copy(qStep).multiply(qBase);
    source.scale.setScalar(die * (1 + .06 * Math.sin(p * Math.PI)));
    if (pT >= FLIP) {
      qStep.setFromAxisAngle(AXES[flipI % 2], Math.PI / 2);
      qBase.premultiply(qStep).normalize(); flipI++; pT = 0;
      if (elapsed >= LOAD_MIN && fontsReady) {
        phase = 'open'; source.quaternion.copy(qBase);
        layout(); pickCount(); targets = spreadX(count);
        // keep the opening clear of the paragraph that starts under the headline
        const rx = parseFloat(hero.style.getPropertyValue('--rx')) || 0, P = die * PORTAL * U;
        portalX = rx > W * .4 ? Math.min(0, (rx - 24 - P / 2 - W / 2) / U) : 0;
        portal.visible = true; portal.position.set(0, 0, 40);
        root.classList.remove('loading'); root.classList.add('ready');
      }
    }
  } else if (phase === 'open') {
    const t = Math.min(1, pT / OPEN), e = ease(t), sc = die * (1 + (PORTAL - 1) * e);
    source.scale.setScalar(sc); portal.scale.setScalar(sc);
    source.position.x = portal.position.x = portalX * e;
    portal.material.opacity = Math.min(1, t * 2.2);              // the pips sink into the ink
    if (t >= 1) { phase = 'pour'; pT = 0; source.visible = false; portal.position.z = -depth; }
  } else if (phase === 'pour') {
    const every = POUR / count;
    spawnAcc += dt;
    let popped = false;
    while (spawnAcc >= every && spawned < count) { spawnAcc -= every; spawnFromPortal(spawned++); popped = true; }
    portal.userData.pop = popped ? 1 : Math.max(0, (portal.userData.pop || 0) - dt * 9);
    portal.scale.setScalar(die * PORTAL * (1 + .03 * portal.userData.pop));
    if (spawned >= count) { phase = 'close'; pT = 0; }
  } else if (phase === 'close') {
    const t = Math.min(1, Math.max(0, pT - .35) / .55), e = ease(t);
    portal.scale.setScalar(Math.max(.0001, die * PORTAL * (1 - e)));
    if (t >= 1) { portal.visible = false; phase = 'idle'; sync(); }
  }

  // physics
  if (mouse.moved) scatter();
  world.step(1 / 60, dt, 2);
  const S = die, edge = floorY - die * 1.5;
  for (const d of dice) {
    if (d.out) continue;
    d.age += dt;
    if (d.grow != null) {
      d.grow = Math.min(1, d.grow + dt / .34);
      const sc = die * (.16 + .84 * (1 - Math.pow(1 - d.grow, 3)));
      d.mesh.scale.setScalar(sc); setHalf(d, sc / 2);
      d.mesh.material = d.grow < .3 ? darkMats[d.pi] : d.grow < .62 ? midMats[d.pi] : litMats[d.pi];
      if (d.grow >= 1) { d.grow = null; d.body.velocity.x += d.push; }
    }
    const p = d.body.position;
    if (!d.mature && d.age > .22) {
      // fly free, start colliding with other dice just above the pile underneath — keeps the spread even and nothing pops apart
      let top = floorY, near = false;
      for (const o of dice) if (o.mature && !o.out) {
        const q = o.body.position;
        if (Math.abs(q.x - p.x) < S * 1.1 && Math.abs(q.z - p.z) < S && q.y + S / 2 > top) top = q.y + S / 2;
        if (q.distanceSquared(p) < S * S * .9) near = true;
      }
      if ((p.y - S / 2 < top + S * .3 && !near) || d.age > d.force) { d.mature = true; d.body.collisionFilterGroup = G_DICE; d.body.collisionFilterMask = G_DICE | G_NEW | G_WALL; }
    }
    const v = d.body.velocity, w = d.body.angularVelocity, vl = v.length(), wl = w.length();
    if (vl > 13) v.scale(13 / vl, v);
    if (wl > 14) w.scale(14 / wl, w);
    d.mesh.position.copy(p);
    d.mesh.quaternion.copy(d.body.quaternion);
    if (p.y < edge) {
      if (dumped) { d.out = true; d.mesh.visible = false; d.body.sleep(); }
      else { p.set(rnd(-2, 2), H / 2 / U + die, laneZ(0)); v.set(0, 0, 0); }
    }
  }
}

/* ---------- scroll: tip the dice out of the hero, rain them again in the last section ---------- */
const tally = document.getElementById('tally');
let tallyTimer;
function scheduleTally() {
  clearTimeout(tallyTimer); tally.classList.add('off');
  tallyTimer = setTimeout(() => {
    if (host !== endEl) return;
    const N = document.getElementById('tlN'), T = document.getElementById('tlT');
    N.dataset.count = dice.length; T.dataset.count = tableTotal();
    tally.classList.remove('off');
    if (window.__countUp) { window.__countUp(N, 800); window.__countUp(T, 1300); } else { N.textContent = dice.length; T.textContent = T.dataset.count; }
  }, 4600);
}
function sync() {
  if (phase !== 'idle') return;
  const vh = innerHeight, endTop = endEl.getBoundingClientRect().top;
  if (endTop < vh * .6) { if (host !== endEl) { setHost(endEl); rain(); scheduleTally(); } return; }
  if (host === endEl) {
    if (endTop < vh) return;
    for (const d of dice) { d.out = true; d.mesh.visible = false; d.body.sleep(); }
    dumped = true; setHost(hero);
  }
  if (!dumped && scrollY > hero.clientHeight * .07) dump();
  else if (dumped && scrollY < hero.clientHeight * .03) rain();
}
addEventListener('scroll', sync, { passive: true });

/* ---------- run ---------- */
const seen = new Map(); let last = performance.now();
const secIO = new IntersectionObserver(es => { for (const e of es) seen.set(e.target, e.isIntersecting); last = performance.now(); });
secIO.observe(hero); secIO.observe(endEl);
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (seen.get(host) === false || document.hidden || dt <= 0) return;
  step(dt);
  renderer.render(scene, cam);
}
for (const el of [hero, endEl]) {
  el.addEventListener('pointermove', e => {
    if (el !== host) return;
    const r = el.getBoundingClientRect(), now = performance.now();
    const x = (e.clientX - r.left - W / 2) / U, y = (H / 2 - (e.clientY - r.top)) / U;
    if (mouse.has) { const dt = Math.max(8, now - mouse.t) / 1000; mouse.vx = (x - mouse.x) / dt; mouse.vy = (y - mouse.y) / dt; mouse.moved = true; }
    mouse.x = x; mouse.y = y; mouse.t = now; mouse.has = true;
  });
  el.addEventListener('pointerleave', () => { mouse.has = false; });
}
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (phase === 'load') source.scale.setScalar(die); for (const d of dice) d.mesh.scale.setScalar(die); layoutSteps(); }, 120); });
document.getElementById('reroll').addEventListener('click', () => { if (phase === 'idle' && host === endEl) { rain(); scheduleTally(); } });
addEventListener('keydown', e => { if (e.key === 'r' && !e.metaKey && !e.ctrlKey && scrollY < 40) reset(); });

/* ================= SECTION 03: flat vector dice that roll to 1, 2, 3 ================= */
const stepsEl = document.getElementById('steps'), PADC = 48;
const r2 = new THREE.WebGLRenderer({ canvas: document.getElementById('stepDice'), antialias: true, alpha: true });
r2.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene2 = new THREE.Scene();
const cam2 = new THREE.OrthographicCamera(0, 1, 0, -1, 0.1, 1000); cam2.position.z = 400;
const Q_FACE = {
  1: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2),
  2: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2),
  3: new THREE.Quaternion(),
};
const stepDice = [...document.querySelectorAll('.die-slot')].map((slot, i) => {
  const pal = PAL[[0, 3, 4][i]];
  const m = new THREE.Mesh(diceGeo, flatSet(pal.c, pal.p));
  m.scale.setScalar(0); scene2.add(m);
  return { slot, m, v: +slot.dataset.v, axis: new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-.6, .6)).normalize(), turns: rnd(3.2, 4.4) * Math.PI * 2, size: 72 };
});
let stepsT0 = null, stepsDone = false;
function layoutSteps() {
  const w = stepsEl.clientWidth + PADC * 2, h = stepsEl.clientHeight + PADC * 2;
  r2.setSize(w, h, false);
  cam2.right = w; cam2.bottom = -h; cam2.updateProjectionMatrix();
  for (const d of stepDice) {
    d.size = d.slot.offsetWidth;
    d.m.position.set(d.slot.offsetLeft + PADC + d.size / 2, -(d.slot.offsetTop + PADC + d.size / 2), 0);
    if (stepsDone) d.m.scale.setScalar(d.size);
  }
  r2.render(scene2, cam2);
}
function stepsFrame(now) {
  let busy = false;
  stepDice.forEach((d, i) => {
    const t = (now - stepsT0 - (i * 500 + 400)) / 1700;
    if (t < 1) busy = true;
    if (t <= 0) { d.m.scale.setScalar(0); return; }
    const k = Math.min(1, t), e = 1 - Math.pow(1 - k, 4), g = Math.min(1, k * 3.2);
    qStep.setFromAxisAngle(d.axis, (1 - e) * d.turns);
    d.m.quaternion.copy(qStep).multiply(Q_FACE[d.v]);
    d.m.scale.setScalar(d.size * (1 - Math.pow(1 - g, 3)) * (1 + .1 * Math.sin(Math.PI * Math.min(1, k * 1.15)) * (1 - k)));
  });
  r2.render(scene2, cam2);
  if (busy) requestAnimationFrame(stepsFrame); else stepsDone = true;
}
root.classList.add('gl-steps');
layoutSteps();
new IntersectionObserver((es, o) => {
  if (!es[0].isIntersecting) return; o.disconnect();
  if (reduced) { stepsDone = true; stepDice.forEach(d => d.m.quaternion.copy(Q_FACE[d.v])); layoutSteps(); return; }
  stepsT0 = performance.now(); requestAnimationFrame(stepsFrame);
}, { threshold: .25 }).observe(stepsEl);

window.__diceBoot = true;
reset();
requestAnimationFrame(frame);
