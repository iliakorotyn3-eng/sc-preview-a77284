// Hero scene: an abstract metallic ribbon sculpture on a plinth in a dim virtual gallery.
// Mouse moves the camera gently, scroll dollies in. The loop runs only while the hero is visible.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse)').matches;
const small = () => innerWidth < 760;

let ctx = null; // lazily created, reused between visits to the home view

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

// Closed trefoil path with a rounded flat section that makes three half twists.
function ribbonGeometry({ seg = 420, ring = 28, width = 0.3, thick = 0.035 } = {}) {
  const pts = [];
  const N = 200;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const r = 1 + 0.42 * Math.cos(3 * t);
    pts.push(new THREE.Vector3(r * Math.cos(2 * t), 0.42 * Math.sin(3 * t) * 1.15, r * Math.sin(2 * t)));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal');
  const frames = curve.computeFrenetFrames(seg, true);
  const pos = new Float32Array((seg + 1) * ring * 3);
  const nor = new Float32Array((seg + 1) * ring * 3);
  const uv = new Float32Array((seg + 1) * ring * 2);
  const P = new THREE.Vector3();
  const n = 4; // superellipse exponent: flat faces, softly rounded edges
  for (let s = 0; s <= seg; s++) {
    const u = s / seg;
    curve.getPointAt(u, P);
    const k = s % seg;
    const Nn = frames.normals[k], B = frames.binormals[k];
    const twist = u * Math.PI * 3; // odd half-turns close seamlessly for a symmetric section
    // width also breathes along the loop so the form feels sculpted, not extruded
    const w = width * (0.8 + 0.2 * Math.cos(u * Math.PI * 6));
    for (let r = 0; r < ring; r++) {
      const a = (r / ring) * Math.PI * 2;
      const c = Math.cos(a), si = Math.sin(a);
      const x = w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
      const y = thick * Math.sign(si) * Math.pow(Math.abs(si), 2 / n);
      // analytic normal of the superellipse, then rotated by the twist
      let nx = Math.sign(c) * Math.pow(Math.abs(c), 2 - 2 / n) / w;
      let ny = Math.sign(si) * Math.pow(Math.abs(si), 2 - 2 / n) / thick;
      const l = Math.hypot(nx, ny) || 1;
      nx /= l; ny /= l;
      const ct = Math.cos(twist), st = Math.sin(twist);
      const X = x * ct - y * st, Y = x * st + y * ct;
      const NX = nx * ct - ny * st, NY = nx * st + ny * ct;
      const i = (s * ring + r) * 3;
      pos[i] = P.x + Nn.x * X + B.x * Y;
      pos[i + 1] = P.y + Nn.y * X + B.y * Y;
      pos[i + 2] = P.z + Nn.z * X + B.z * Y;
      nor[i] = Nn.x * NX + B.x * NY;
      nor[i + 1] = Nn.y * NX + B.y * NY;
      nor[i + 2] = Nn.z * NX + B.z * NY;
      uv[(s * ring + r) * 2] = u;
      uv[(s * ring + r) * 2 + 1] = r / ring;
    }
  }
  // the last ring sits where the first one does, but rotated by half the section
  const half = ring / 2;
  for (let r = 0; r < ring; r++) {
    const src = r * 3, dst = (seg * ring + ((r + half) % ring)) * 3;
    for (let j = 0; j < 3; j++) { pos[dst + j] = pos[src + j]; nor[dst + j] = nor[src + j]; }
  }
  const idx = [];
  for (let s = 0; s < seg; s++) {
    for (let r = 0; r < ring; r++) {
      const a = s * ring + r, b = s * ring + ((r + 1) % ring);
      const c = (s + 1) * ring + r, d = (s + 1) * ring + ((r + 1) % ring);
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

function beamMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uOpacity: { value: 0.11 }, uColor: { value: new THREE.Color('#f1dcc0') } },
    vertexShader: /* glsl */ `
      varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){
        vH = uv.y;
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; uniform vec3 uColor;
      varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){
        float edge = pow(abs(dot(vN, vV)), 2.0);
        float fade = smoothstep(0.0, 0.55, vH) * smoothstep(1.0, 0.75, vH);
        gl_FragColor = vec4(uColor, edge * fade * uOpacity);
      }`,
  });
}

function dust(count) {
  const g = new THREE.BufferGeometry();
  const p = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 2.2;
    p[i * 3] = Math.cos(a) * r;
    p[i * 3 + 1] = Math.random() * 5.5;
    p[i * 3 + 2] = Math.sin(a) * r;
    seed[i] = Math.random();
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPx: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float seed; uniform float uTime; uniform float uPx; varying float vA;
      void main(){
        vec3 p = position;
        p.y = mod(p.y + uTime * (0.05 + seed * 0.06), 5.5);
        p.x += sin(uTime * 0.3 + seed * 20.0) * 0.12;
        p.z += cos(uTime * 0.25 + seed * 14.0) * 0.12;
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.2 + seed * 2.2) * uPx * (4.0 / -mv.z);
        vA = (0.25 + 0.75 * seed) * smoothstep(0.0, 1.0, p.y) * smoothstep(5.5, 3.5, p.y);
      }`,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(1.0, 0.92, 0.8, smoothstep(0.5, 0.0, d) * vA * 0.55);
      }`,
  });
  return new THREE.Points(g, m);
}

// The gallery's lighting is painted into textures once, so the walls and floor cost
// almost nothing per pixel. Only the sculpture and plinth are lit in real time.
function paint(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function floorTexture(R) {
  // canvas y grows with world z; one pixel = 2R/size world units
  return paint(1024, 1024, (g, S) => {
    const px = (v) => (v / (2 * R)) * S;
    const cx = S / 2, cz = S / 2;
    g.fillStyle = '#15120f';
    g.fillRect(0, 0, S, S);
    // warm pool from the spotlight, slightly in front of the plinth
    let gr = g.createRadialGradient(cx + px(0.35), cz + px(0.55), 0, cx + px(0.35), cz + px(0.55), px(5.2));
    gr.addColorStop(0, 'rgba(120,100,80,0.55)');
    gr.addColorStop(0.35, 'rgba(90,74,58,0.32)');
    gr.addColorStop(1, 'rgba(60,50,40,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
    // soft contact shadow around the plinth base
    gr = g.createRadialGradient(cx - px(0.12), cz - px(0.18), px(0.7), cx - px(0.12), cz - px(0.18), px(1.9));
    gr.addColorStop(0, 'rgba(6,5,4,0.85)');
    gr.addColorStop(1, 'rgba(6,5,4,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
  });
}

function wallTexture() {
  // u wraps around the cylinder (0.5 = behind the sculpture), v runs bottom to top
  return paint(1024, 256, (g, W, H) => {
    const v = g.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, '#0e0c0b');
    v.addColorStop(0.55, '#171411');
    v.addColorStop(1, '#1e1a16');
    g.fillStyle = v;
    g.fillRect(0, 0, W, H);
    g.save();
    g.translate(W * 0.5, H * 0.78);
    g.scale(1, 2.2);
    const r = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.11);
    r.addColorStop(0, 'rgba(70,58,46,0.55)');
    r.addColorStop(1, 'rgba(70,58,46,0)');
    g.fillStyle = r;
    g.fillRect(-W, -H, W * 2, H * 2);
    g.restore();
  });
}

function create(canvas) {
  const lite = coarse || small() || (navigator.hardwareConcurrency || 8) <= 4;
  // at 1.5x supersampling already smooths edges; below that MSAA is cheap and needed
  const dpr = Math.min(devicePixelRatio, lite ? 1.25 : 1.5);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: dpr <= 1.25, powerPreference: 'high-performance' });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const bg = new THREE.Color('#131110');
  scene.background = bg;
  scene.fog = new THREE.Fog(bg, 7, 17);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.42;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // gallery shell (baked, unlit)
  const floorTex = floorTexture(16);
  floorTex.anisotropy = aniso;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshBasicMaterial({ map: floorTex }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(9, 9, 12, 72, 1, true),
    new THREE.MeshBasicMaterial({ map: wallTexture(), side: THREE.BackSide })
  );
  wall.position.y = 6;
  scene.add(wall);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.98, 0.5, lite ? 48 : 72),
    new THREE.MeshStandardMaterial({ color: '#8d8478', roughness: 0.88, metalness: 0 })
  );
  plinth.position.y = 0.25;
  plinth.receiveShadow = true;
  scene.add(plinth);

  // sculpture
  const sculpt = new THREE.Group();
  sculpt.position.y = 1.72;
  const metal = new THREE.MeshStandardMaterial({
    color: '#b8783c',
    metalness: 1,
    roughness: 0.2,
    envMapIntensity: 1.25,
  });
  const ribbon = new THREE.Mesh(ribbonGeometry(lite ? { seg: 260, ring: 18 } : { seg: 360, ring: 24 }), metal);
  ribbon.castShadow = true;
  ribbon.scale.setScalar(0.82);
  ribbon.rotation.x = 0.35;
  sculpt.add(ribbon);
  scene.add(sculpt);

  // lighting: a high warm key that draws a pool of light, a cool rim and a little fill
  const key = new THREE.SpotLight('#ffe8cf', 120, 20, 0.42, 0.85, 2);
  key.position.set(1.6, 8.2, 2.4);
  key.target.position.set(0, 1.2, 0);
  key.castShadow = true;
  // the shadow only has to cover the plinth top, so a narrow frustum keeps a small map sharp
  key.shadow.mapSize.set(lite ? 512 : 1024, lite ? 512 : 1024);
  key.shadow.focus = 0.45;
  key.shadow.bias = -0.0006;
  key.shadow.radius = 4;
  key.shadow.camera.near = 4;
  key.shadow.camera.far = 10;
  scene.add(key, key.target);

  const rim = new THREE.DirectionalLight('#b9c6d6', 1.4);
  rim.position.set(-4, 3, -5);
  scene.add(rim);
  const warm = new THREE.PointLight('#c08a55', 9, 9, 2);
  warm.position.set(3.2, 1.4, -1.5);
  scene.add(warm);
  scene.add(new THREE.HemisphereLight('#3a332c', '#0c0b0a', 0.6));

  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 2.2, 8, 32, 1, true), beamMaterial());
  beam.position.set(0.85, 4.1, 1.25);
  beam.rotation.set(-0.27, 0, -0.19);
  scene.add(beam);

  const motes = dust(lite ? 120 : 260);
  motes.position.set(0.3, 0, 0.4);
  scene.add(motes);

  return {
    renderer, scene, camera, sculpt, ribbon, motes, key,
    mouse: { x: 0, y: 0, tx: 0, ty: 0 },
    progress: 0,
    t0: performance.now(),
    clock: new THREE.Clock(false),
    spin: 0,
    running: false,
    visible: false,
    raf: 0,
    // adaptive quality: lower the pixel ratio if frames keep missing their budget
    dpr,
    minDpr: Math.min(dpr, 1), // never below one pixel per CSS pixel: that looks blocky
    last: 0,
    count: 0,
    sum: 0,
  };
}

function resize() {
  const { renderer, camera } = ctx;
  const el = renderer.domElement;
  const w = el.clientWidth, h = el.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // keep the sculpture comfortably framed on tall phone screens
  camera.fov = w / h < 0.8 ? 44 : 32;
  camera.updateProjectionMatrix();
  ctx.motes.material.uniforms.uPx.value = renderer.getPixelRatio() * (h / 800);
}

// Lowers the pixel ratio a step at a time while the scene keeps running slower than ~45 fps.
function adapt(c, dt) {
  if (c.dpr <= c.minDpr) return;
  c.count++;
  c.sum += dt;
  if (c.count < 45) return;
  const avg = c.sum / c.count;
  c.count = 0;
  c.sum = 0;
  if (avg > 22) {
    c.dpr = Math.max(c.minDpr, +(c.dpr - 0.25).toFixed(2));
    c.renderer.setPixelRatio(c.dpr);
    resize();
  }
}

function loop(now) {
  const c = ctx;
  if (!c.running) return;
  c.raf = requestAnimationFrame(loop);
  // high-refresh screens would render twice as often for no visible gain
  if (now - c.last < 15) return;
  // frames slower than 100 ms are browser throttling (background tab, hidden pane), not GPU load
  if (c.last && now - c.last < 100) adapt(c, now - c.last);
  c.last = now;
  frame(now);
}

function frame(now) {
  const c = ctx;
  const still = reduced.matches;
  const dt = Math.min(c.clock.getDelta(), 0.05);
  const t = (now - c.t0) / 1000;

  // fade the exposure in once, as if the gallery lights warm up
  const intro = still ? 1 : Math.min(1, t / 2.2);
  c.renderer.toneMappingExposure = 0.9 * (1 - Math.pow(1 - intro, 3));

  c.mouse.x += (c.mouse.tx - c.mouse.x) * 0.045;
  c.mouse.y += (c.mouse.ty - c.mouse.y) * 0.045;
  if (!still) c.spin += dt * 0.16;

  const p = c.progress;
  const e = p * p * (3 - 2 * p);
  c.sculpt.rotation.y = c.spin + e * 1.4;
  c.sculpt.position.y = 1.72 + (still ? 0 : Math.sin(t * 0.8) * 0.035);
  c.ribbon.rotation.z = still ? 0 : Math.sin(t * 0.35) * 0.06;
  const rise = still ? 1 : 1 - Math.pow(1 - intro, 4);
  c.sculpt.scale.setScalar(0.9 + 0.1 * rise);

  const wide = c.camera.aspect > 1;
  const baseX = wide ? -1.3 : 0; // sculpture sits right of the headline on wide screens
  const dist = THREE.MathUtils.lerp(wide ? 7.4 : 8.6, wide ? 4.3 : 5.4, e);
  const yaw = c.mouse.x * 0.22;
  c.camera.position.set(
    baseX * (1 - e) + Math.sin(yaw) * dist,
    THREE.MathUtils.lerp(2.35, 2.05, e) + c.mouse.y * 0.35,
    Math.cos(yaw) * dist
  );
  // on tall screens the headline fills the lower half, so the sculpture is framed high
  const lookY = wide ? 1.75 : THREE.MathUtils.lerp(0.35, 1.4, e);
  c.camera.lookAt(baseX * (1 - e), lookY + c.mouse.y * 0.08, 0);

  c.motes.material.uniforms.uTime.value = still ? 0 : t;
  c.renderer.render(c.scene, c.camera);
}

function start() {
  if (!ctx || ctx.running || !ctx.visible || document.hidden) return;
  ctx.running = true;
  ctx.clock.start();
  if (reduced.matches) {
    ctx.running = false;
    frame(performance.now());
  } else {
    ctx.last = 0;
    ctx.raf = requestAnimationFrame(loop);
  }
}

function stop() {
  if (!ctx) return;
  ctx.running = false;
  cancelAnimationFrame(ctx.raf);
  ctx.clock.stop();
}

const onPointer = (e) => {
  if (!ctx) return;
  ctx.mouse.tx = (e.clientX / innerWidth) * 2 - 1;
  ctx.mouse.ty = -((e.clientY / innerHeight) * 2 - 1);
};
const onResize = () => { if (ctx) { resize(); if (!ctx.running) frame(performance.now()); } };
const onVis = () => (document.hidden ? stop() : start());

let io = null;

// Mounts the scene into the given host element. Returns false if WebGL is unavailable.
export function mountHero(host) {
  if (!webglOK()) return false;
  if (!ctx) {
    const canvas = document.createElement('canvas');
    canvas.className = 'hero-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    try {
      ctx = create(canvas);
    } catch (err) {
      console.warn('Hero 3D disabled:', err);
      return false;
    }
  } else {
    ctx.t0 = performance.now(); // replay the light-up on every visit
  }
  host.prepend(ctx.renderer.domElement);
  if (new URLSearchParams(location.search).has('perf')) window.__hero = ctx;
  resize();
  addEventListener('pointermove', onPointer, { passive: true });
  addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVis);
  reduced.addEventListener?.('change', onResize);
  io = new IntersectionObserver(([en]) => {
    ctx.visible = en.isIntersecting;
    ctx.visible ? start() : stop();
  });
  io.observe(host);
  return true;
}

export function setHeroProgress(p) {
  if (!ctx) return;
  ctx.progress = Math.max(0, Math.min(1, p));
  if (reduced.matches && ctx.visible) frame(performance.now());
}

export function unmountHero() {
  if (!ctx) return;
  stop();
  io?.disconnect();
  io = null;
  ctx.visible = false;
  removeEventListener('pointermove', onPointer);
  removeEventListener('resize', onResize);
  document.removeEventListener('visibilitychange', onVis);
  reduced.removeEventListener?.('change', onResize);
  ctx.renderer.domElement.remove();
}
