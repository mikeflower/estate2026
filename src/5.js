
// ===================== stato del viaggio =====================
const S = { d: START, hold: false, v: 0, lane: 0, laneV: 0, on: false, pause: false, rate: 4, eff: 1, view: 0, end: false, t: 0, brake: 0, roll: 0, pitch: 0, inT: 0, snd: true, low: false, yaw: .6, tilt: .22, dist: 7 };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const envMats = [];                                              // materiali dell'auto: riflessi regolabili a parte in galleria

function vMax(d) { // velocità consigliata in ogni punto (m/s)
  let v = 36; const q = detAt(d);
  if (q) { if (d < q.b) v = lerp(36, 13, ss(q.a + 60, q.b - 60, d)); else if (d < q.c) v = 12.5; else v = lerp(12.5, 36, ss(q.c + 40, q.e - 20, d)); }
  if (d > TUN[0] - 40 && d < TUN[1]) v = min(v, 25);
  for (const s of SIGHTS) if (!s.road) { const k = 1 - ss(s.gate ? 12 : 20, s.gate ? 34 : 48, abs(d - s.d + (s.gate ? 0 : 6))); v = lerp(v, s.gate ? 7.5 : 5, k); }
  return v;
}
// ===================== inquadrature =====================
const VIEWS = ['regia', 'dietro', 'davanti', 'fianco', 'drone', 'libera'];
const PLAN = [ // [metro, inquadratura] della regia automatica
  [-1e9, 'hero'], [START + 45, 'chase'], [700, 'drone'], [1010, 'chase'], [1210, 'side'], [1400, 'chase'], [1590, 'hero'], [1665, 'bard'], [1885, 'chase'], [2150, 'via'], [2420, 'chase'], [2660, 'front'], [2800, 'chase'],
  [3190, 'side'], [3290, 'low'], [3400, 'front'], [3480, 'chase'], [3740, 'hero'], [3900, 'chase'], [4030, 'via'], [4290, 'chase'], [4560, 'side'], [4720, 'chase'], [5040, 'vines'], [5230, 'vinesR'], [5385, 'front'], [5480, 'chase'], [5900, 'drone'], [6360, 'chase'], [6500, 'low'], [6562, 'front'], [6610, 'chase'], [6745, 'front'], [6775, 'chase'], [6985, 'low'], [7060, 'chase'], [7160, 'front'], [7215, 'chase'], [7290, 'drone'], [7600, 'chase'],
  [7800, 'hero'], [7960, 'chase'], [8160, 'side'], [8330, 'low'], [8520, 'chase'], [8800, 'drone'], [9260, 'chase'], [9420, 'low'], [9490, 'front'], [9530, 'chase'], [9640, 'low'], [9688, 'chase'], [9724, 'orbit'], [9808, 'chase'], [9900, 'drone'], [10200, 'chase'], [10440, 'hero'], [10600, 'chase'], [10900, 'front'], [11020, 'chase'], [11300, 'side'], [11480, 'chase']
];
for (const q of DET.slice(3)) { PLAN.push([q.a - 100, 'drone'], [q.b - 90, 'chase']); if (q.c < END) { const nx = DET[DET.indexOf(q) + 1].a, L = nx - q.e; PLAN.push([q.c + 40, 'drone'], [q.e - 110, 'chase'], [q.e + L * .16, DET.indexOf(q) % 2 ? 'front' : 'hero'], [q.e + L * .34, 'chase'], [q.e + L * .52, 'side'], [q.e + L * .72, 'chase']); } }
for (const s of SIGHTS) if (s.gate && s.d > 9900) PLAN.push([s.d - 48, 'low'], [s.d + 22, 'front'], [s.d + 58, 'chase']);
PLAN.push([B.dinant - 180, 'chase'], [B.breskens + 60, 'sea'], [B.breskens + 200, 'chase'], [B.breskens + 300, 'sea'], [B.breskens + 380, 'chase'], [STOPD - 90, 'chase'], [STOPD - 34, 'orbit']); PLAN.sort((a, b) => a[0] - b[0]);
function shotName(d) {
  if (!S.on) return 'intro'; const v = VIEWS[S.view];
  if (v === 'dietro') return 'chase'; if (v === 'davanti') return 'front'; if (v === 'fianco') return 'side'; if (v === 'drone') return d > TUN[0] - 20 && d < TUN[1] + 12 ? 'chase' : 'drone'; if (v === 'libera') return 'free';
  for (const s of SIGHTS) if (s.side && !s.road && d > s.d - 34 && d < s.d + 20) return 'sight:' + SIGHTS.indexOf(s);
  let r = 'chase'; for (const p of PLAN) if (d >= p[0]) r = p[1]; return r;
}
const camP = new THREE.Vector3(), camT = new THREE.Vector3(), wantP = new THREE.Vector3(), wantT = new THREE.Vector3(); const FILL = ['chase', 'front', 'side', 'hero']; let shotV = 0, shot = '', shotT = 0, wantF = 50;
const V3 = (o, p, f, r, u) => o.set(p.x + p.fx * f + p.rx * r, p.y + u, p.z + p.fz * f + p.rz * r);
const along = (o, d, r, u) => { const p = pathAt(d); return V3(o, p, 0, S.lane + r, u); };
function frame(name, p, t) { // p = posizione dell'auto; riempie wantP / wantT / wantF
  wantF = 50; const asp = camera.aspect < 1 ? 1.3 : 1;
  if (name.startsWith('sight')) { const s = SIGHTS[+name.slice(6)], b = -s.side, k = ss(s.d - 34, s.d + 20, S.d); V3(wantP, p, lerp(-6.5, 2.5, k), b * 6.1, lerp(1.15, 2.6, k)); const m = pathAt(s.d); wantT.set(m.x + s.u * .8, m.y + s.h * .5, m.z); const cT = V3(new THREE.Vector3(), p, 1.5, 0, 1.0), dir = wantT.clone().sub(wantP).normalize(), dc = cT.sub(wantP).normalize(); dir.lerp(dc, s.h > 60 ? .33 : .42).normalize(); wantT.copy(wantP).addScaledVector(dir, 20); wantF = s.h > 60 ? 74 : 62; }
  else switch (name) {
    case 'low': along(wantP, S.d - 5.4, -.5, 1.0); along(wantT, S.d + 14, 0, 2.2); wantF = 58; break;
    case 'front': along(wantP, S.d + 4.3 * asp, -.6 + sin(t * .25) * .35, 1.62); V3(wantT, p, .1, 0, .96); wantF = 33; break;
    case 'hero': along(wantP, S.d + 5.6 * asp, 2.7, .92); V3(wantT, p, .2, -.2, .82); wantF = 44; break;
    case 'side': V3(wantP, p, .9 - t * .12, -4.5, 1.25); V3(wantT, p, .1, 0, .86); wantF = 46; break;
    case 'drone': { const dd = S.d - 26; along(wantP, dd, -10, 17); along(wantT, S.d + 26, 3, 0); wantF = 52; break; }
    case 'via': V3(wantP, p, 26, 34, 5 + t * .5); V3(wantT, p, 3, -3, .5); wantF = 40; break;
    case 'sea': V3(wantP, p, -9, -5.5, 3.6 + t * .12); V3(wantT, p, 12, 9, .8); wantF = 58; break;
    case 'bard': { const s = SIGHTS.find(q => q.key === 'bard'); along(wantP, S.d - 8, -1.6, 1.9); const a = pathAt(s.d, zero); wantT.set(a.x + s.u, a.y + 118, a.z); const dir = wantT.clone().sub(wantP).normalize(), dc = V3(new THREE.Vector3(), p, 4, 0, 1).sub(wantP).normalize(); dir.lerp(dc, .45); wantT.copy(wantP).addScaledVector(dir.normalize(), 20); wantF = 56; break; }
    case 'vines': V3(wantP, p, -4, 5.0, 2.5); V3(wantT, p, 5, -8, 1.4); wantF = 56; break;
    case 'vinesR': V3(wantP, p, -5.5, -3.6, 3.1); V3(wantT, p, 7, 6, .9); wantF = 58; break;
    case 'orbit': { const a = -2.5 + t * .10, R = 7.4 + min(t, 26) * .10; wantP.set(p.x + sin(a) * R, p.y + 1.5 + min(t, 26) * .06, p.z - cos(a) * R); V3(wantT, p, 1, 0, 1.6); wantF = 52; break; }
    case 'intro': { const a = 2.55 + sin(S.t * .12) * .42; wantP.set(p.x + sin(a) * 5.6 * asp, p.y + 1.35, p.z + cos(a) * 5.6 * asp); V3(wantT, p, 0, camera.aspect < 1 ? 0 : .75, .62); wantF = 42; break; }
    case 'free': { const a = Math.atan2(-p.fx, -p.fz) + S.yaw, c = cos(S.tilt); wantP.set(p.x + sin(a) * S.dist * c, p.y + .9 + sin(S.tilt) * S.dist, p.z + cos(a) * S.dist * c); V3(wantT, p, 0, 0, 1); break; }
    default: along(wantP, S.d - 7.0 * asp, .25, 2.2); along(wantT, S.d + 10, 0, .95); wantF = 52;
  }
}
function moveCamera(p, dt) {
  let n = shotName(S.d); if (n !== shot && !S.view && !shotV && (S.eff > 1.2 && shotT < 2.6 || shotName(S.d + S.v * S.eff * 1.5) !== n) && FILL.includes(shot) && (FILL.includes(n) || n === 'drone' || n === 'via')) n = shot; shotV = S.view; // a 4× niente stacchi troppo fitti
  const cut = n !== shot; if (cut) { shot = n; shotT = 0; } shotT += dt;
  frame(n, p, shotT); const gy = S.d > TUN[0] - 40 && S.d < TUN[1] + 40 ? p.y : terrain(wantP.x - roadX(-wantP.z), -wantP.z); if (wantP.y < gy + .5) wantP.y = gy + .5;
  const k = cut ? 1 : 1 - exp(-dt * (n === 'chase' || n === 'low' ? 14 : 9));
  // la posizione segue l'auto rigidamente, si ammorbidisce solo lo scarto
  if (cut) { camP.copy(wantP).sub(car.position); camT.copy(wantT).sub(car.position); } else { camP.lerp(_p.copy(wantP).sub(car.position), k); camT.lerp(_p.copy(wantT).sub(car.position), k); }
  camera.position.copy(camP).add(car.position); const sh = reduced ? 0 : S.v / 36 * .006; camera.position.y += sin(S.t * 31) * sh * .5; camera.position.x += sin(S.t * 23) * sh * .5;
  camera.lookAt(_p.copy(camT).add(car.position)); const f = wantF * (camera.aspect < 1 ? 1.22 : 1); camera.fov = cut ? f : lerp(camera.fov, f, 1 - exp(-dt * 3)); camera.updateProjectionMatrix();
}

// ===================== traffico =====================
const BADW = [[0, 1230], ...DET.slice(1).flatMap(q => [[q.a - 520, q.a + 200], [q.c + 50, q.e + 150]])];
function moveTraffic(dt) {
  const near = DET.some((q, i) => i ? S.d > q.a - 330 && S.d < q.e + 150 : S.d < 1230); // vicino agli svincoli chi è davanti accelera e chi è dietro resta dietro
  for (const t of traffic) {
    const gap = t.d - S.d;
    if (!t.on || gap < -170 || gap > 1500) { // riparte più avanti, dove l'auto lo incontrerà lontano dagli svincoli
      t.on = false; t.g.visible = false; const g = t.dir > 0 ? rr(260, 700) : rr(420, 1400), d = S.d + g, meet = S.d + g * 36 / 10;
      if (d > END - 500 || d < 0) continue; if (t.dir > 0 && (S.v < 20 || BADW.some(w => meet > w[0] && meet < w[1] || d > w[0] && d < w[1]) || BADW.some(w => S.d < w[0] && meet > w[0]))) continue;
      if (traffic.some(o => o !== t && o.on && o.dir === t.dir && o.u === t.u && abs(o.d - d) < 70)) continue; t.d = d; t.on = true; t.g.visible = true;
    }
    let tv = t.dir > 0 ? 26 : -(t.u < -7 ? 28 : 35); if (t.dir > 0) { if (near && gap > t.len / 2 + 8) tv = max(26, S.v + 6); else if (near && gap < -t.len / 2 - 5) tv = min(26, max(0, S.v - 3)); else if (S.v < 26) tv *= S.v / 26 * .9 + .1; }
    t.d += tv * dt;
    const x1 = roadX(t.d + 1), x0 = roadX(t.d), a = Math.atan2(-(x1 - x0), 1); t.g.position.set(x0 + t.u, roadY(t.d), -t.d); t.g.rotation.set(0, t.dir > 0 ? a : a + PI, 0); t.g.rotation.order = 'YXZ'; t.g.rotation.x = Math.atan(roadY(t.d + 1) - roadY(t.d)) * t.dir;
  }
  // corsia di sorpasso
  let want = 0; if (!detAt(S.d + 60)) for (const t of traffic) if (t.on && t.dir > 0) { const g = t.d - S.d; if (g > -(t.len + 9) && g < 62) want = -3.75; }
  const a = clamp((want - S.lane) * 1.1, -1.55, 1.55); S.laneV += (a - S.laneV) * (1 - exp(-dt * 2.2)); S.lane += S.laneV * dt;
}

// ===================== luce, galleria =====================
const tubeL = []; let roofCaster;
function tunnelLights() {
  for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffd6a0, 0, 26, 1.6); scene.add(l); tubeL.push(l); }
  const g = new THREE.BoxGeometry(44, 20, TUN[1] - TUN[0] - 2); roofCaster = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); roofCaster.position.set(0, roadY(3200) + 9, -(TUN[0] + TUN[1]) / 2); roofCaster.castShadow = true; scene.add(roofCaster);
}
function light(dt) {
  setDay(S.d); const cd = -camera.position.z, inside = ss(TUN[0], TUN[0] + 26, S.d) * (1 - ss(TUN[1] - 16, TUN[1] + 4, S.d)); S.inT = inside;
  sun.intensity = sun.userData.base; const p = car.position, R = sun.userData.R; // l'ombra segue l'auto a passi, così non sfarfalla
  const st = R * 2 / sun.shadow.mapSize.x * 8, f = shot === 'orbit' || shot.startsWith('sight') ? 10 : 34, sp = pathAt(S.d + f); sun.target.position.set(Math.round(sp.x / st) * st, Math.round(sp.y / st) * st, Math.round(sp.z / st) * st); sun.position.copy(sun.target.position).addScaledVector(sunDir, 330); sun.target.updateMatrixWorld();
  roofCaster.visible = S.d > TUN[0] - 200 && S.d < TUN[1] + 100;
  const i0 = floor((S.d - TUN[0] - 6) / 12); tubeL.forEach((l, k) => { const q = TUN[0] + 6 + (i0 + k) * 12, ok = q > TUN[0] && q < TUN[1]; l.position.set(roadX(q) + 8.9, roadY(q) + 6.2, -q); l.intensity = ok ? 95 * (1 - ss(7, 24, abs(q - S.d))) : 0; });
  if (EVE.value > .01 && !inside) { const N = LAMPS.map(q => [abs(q[0] - S.d - 3), q]).sort((a, b) => a[0] - b[0]); tubeL.forEach((l, k) => { const [w, q] = N[k]; l.position.set(roadX(q[0]) + q[1], 4.5, -q[0]); l.intensity = EVE.value * 85 * (1 - ss(9, 21, w)); }); }
  rainUpdate();
  headSpot.intensity = max(inside, EVE.value * .55, RAIN.value * .25) * 160; bodyMat.userData.brake.value = lerp(bodyMat.userData.brake.value, S.brake, .15);
  const inCam = cd > TUN[0] + 2 && cd < TUN[1] - 2; const e = inCam ? 1.35 : .86; renderer.toneMappingExposure = lerp(renderer.toneMappingExposure, e, 1 - exp(-dt * (inCam ? 1.6 : 1.1)));
  for (const m of envMats) { if (m.envMap !== envRT.texture) { m.envMap = envRT.texture; } m.envMapIntensity = lerp(1.15, .07, inside); }
  sky.position.copy(camera.position); skyU.t.value = S.t;
}
function gatherEnv(root) { root.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial && !envMats.includes(o.material)) { envMats.push(o.material); o.material.envMap = envRT.texture; o.material.needsUpdate = true; } }); }

// ===================== pioggia =====================
let rainL, rainP; const rainU = { t: skyU.t, k: RAIN, cam: { value: new THREE.Vector3() }, gy: { value: 0 } };
function makeRain() { // strisce che cadono attorno alla camera e schizzi sulla strada
  const pos = [], e = [], N = 1500; for (let i = 0; i < N; i++) { const p = [rnd() * 30, rnd() * 16, rnd() * 30]; pos.push(...p, ...p); e.push(0, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 1));
  rainL = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: rainU, vertexShader: 'attribute float e;uniform float t,k;uniform vec3 cam;varying float a;void main(){vec3 B=vec3(30.,16.,30.);vec3 p=position+vec3(t*1.1,-t*10.5,t*.4);vec3 q=mod(p-cam,B)-B*.5;float r=length(q.xz);a=(1.-e*.75)*k*smoothstep(1.2,3.,r)*(1.-smoothstep(11.,15.,r))*.6;vec3 w=cam+q+e*vec3(-.045,.42,-.016);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(vec3(.80,.85,.90),a);}' })); rainL.frustumCulled = false; rainL.renderOrder = 6; scene.add(rainL);
  const s = [], h = []; for (let i = 0; i < 420; i++) { s.push(rnd() * 24, 0, rnd() * 24); h.push(rnd()); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(s, 3)); G.setAttribute('h', new THREE.Float32BufferAttribute(h, 1));
  rainP = new THREE.Points(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: rainU, vertexShader: 'attribute float h;uniform float t,k,gy;uniform vec3 cam;varying float a;void main(){float c=t*2.6+h*9.,f=fract(c),n=floor(c);vec2 o=fract(sin(vec2(n*12.9+h*78.2,n*39.3+h*11.1))*4375.5)*24.;vec2 q=mod(position.xz+o-cam.xz,24.)-12.;vec4 m=viewMatrix*vec4(cam.x+q.x,gy+.05,cam.z+q.y,1.);a=(1.-f)*k*.55;gl_PointSize=min(14.,(.03+.09*f)*900./max(1.,-m.z));gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){vec2 p=(gl_PointCoord-.5)*vec2(2.,3.4);float d=length(p);gl_FragColor=vec4(vec3(.85,.9,.95),a*smoothstep(1.,.85,d)*smoothstep(.45,.8,d));}' })); rainP.frustumCulled = false; rainP.renderOrder = 5; scene.add(rainP);
}
function rainUpdate() { const on = RAIN.value > .01; rainL.visible = rainP.visible = on; if (on) { rainU.cam.value.copy(camera.position); rainU.gy.value = car.position.y; } }

// ===================== suono =====================
let ac = null, A = {};
function initAudio() {
  if (ac) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const mast = ac.createGain(); mast.gain.value = .9; mast.connect(ac.destination); A.mast = mast;
  const N = ac.sampleRate * 2, b = ac.createBuffer(1, N, ac.sampleRate), q = b.getChannelData(0); let l = 0; for (let i = 0; i < N; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; q[i] = l * 6; }
  const ns = ac.createBufferSource(); ns.buffer = b; ns.loop = true; A.wf = ac.createBiquadFilter(); A.wf.type = 'bandpass'; A.wf.Q.value = .4; A.wg = ac.createGain(); A.wg.gain.value = 0; ns.connect(A.wf).connect(A.wg).connect(mast); { const h = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 1400; A.rg = ac.createGain(); A.rg.gain.value = 0; ns.connect(h).connect(A.rg).connect(mast); } ns.start();
  A.eg = ac.createGain(); A.eg.gain.value = 0; A.ef = ac.createBiquadFilter(); A.ef.type = 'lowpass'; A.ef.frequency.value = 300; A.ef.connect(A.eg).connect(mast); A.os = [1, 2, 3, .5].map((m, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = i === 0 ? 'sawtooth' : 'triangle'; g.gain.value = [.3, .22, .1, .32][i]; o.connect(g).connect(A.ef); o.start(); o._m = m; return o; });
  const ir = ac.createBuffer(2, ac.sampleRate * 2.6, ac.sampleRate); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2.6; } A.rev = ac.createConvolver(); A.rev.buffer = ir; A.mg = ac.createGain(); A.mg.gain.value = .5; const w = ac.createGain(); w.gain.value = .4; A.mg.connect(mast); A.mg.connect(A.rev); A.rev.connect(w).connect(mast); A.next = ac.currentTime + .2; A.step = 0;
}
const CH = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 59, 62, 67], [45, 52, 61, 64, 69]], MEL = [78, 0, 76, 74, 0, 73, 74, 0, 71, 0, 74, 76, 0, 78, 0, 0, 79, 0, 78, 76, 0, 74, 71, 0, 73, 0, 76, 74, 0, 69, 0, 0];
function note(m, t, dur, vol, type = 'triangle', cut = 2400) { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12); f.type = 'lowpass'; f.frequency.value = cut; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0004, t + dur); o.connect(f).connect(g).connect(A.mg); o.start(t); o.stop(t + dur + .05); }
let gear = 0;
function sound() {
  if (!ac) return; const t = ac.currentTime, live = S.on && !S.pause && S.snd; A.mast.gain.setTargetAtTime(S.snd ? .9 : 0, t, .08);
  const v = S.v, G = [0, 9, 15, 22, 29, 60]; gear = 0; while (v > G[gear + 1]) gear++; const r = .32 + .62 * (v - G[gear]) / (G[gear + 1] - G[gear]), f = 48 + r * 92; A.os.forEach(o => o.frequency.setTargetAtTime(f * o._m, t, .12)); A.ef.frequency.setTargetAtTime(240 + r * 520 + S.inT * 500, t, .15); A.eg.gain.setTargetAtTime(live ? .05 + r * .035 + S.inT * .05 : 0, t, .2); A.wf.frequency.setTargetAtTime(260 + v * 22, t, .3); A.wg.gain.setTargetAtTime(live ? .02 + (v / 36) ** 2 * .30 + S.inT * .12 : 0, t, .3);
  A.rg.gain.setTargetAtTime(live ? RAIN.value * .5 : 0, t, .4);
  A.mg.gain.setTargetAtTime(live || S.end && S.snd ? .5 : 0, t, .4); if (A.next < t - .3) A.next = t + .1; const s8 = .26;
  while (A.next < t + .35) { const s = A.step++, bar = floor(s / 8), c = CH[bar % 4], k = s % 8; if (live || S.end) { if (k === 0) { note(c[0] - 12, A.next, 1.9, .20, 'triangle', 500); for (const m of c.slice(1, 4)) note(m, A.next, 2.3, .035, 'sine'); } note(c[1 + [0, 2, 1, 3, 2, 3, 1, 2][k]] + 12, A.next, .5, .045 + (k % 2 ? 0 : .02)); const m = MEL[s % 32]; if (m && floor(bar / 4) % 2) note(m, A.next, .9, .055, 'triangle', 3000); } A.next += s8; }
}

// ===================== pannelli =====================
const PLACES = [[-1e9, 'Torino', 'Partenza', 'town it'], [710, 'A5', 'Torino–Aosta', 'it'], [2300, 'Verso il Monte Bianco', 'Valle d’Aosta', 'it'], [TUN[0], 'Tunnel del Monte Bianco', '11,6 km sotto le Alpi', 'it'], [3280, 'Tunnel del Monte Bianco', 'Benvenuti in Francia', ''], [TUN[1], 'Francia', 'Valle di Chamonix', ''], [4750, 'Borgogna', 'verso Digione', ''], [6000, 'Uscita Digione', 'si lascia l’autostrada', ''], [6450, 'Digione', 'Dijon', 'town'], [7250, 'A31', 'rientro in autostrada', ''], [7760, 'Lorena', 'verso Nancy', ''], [8900, 'Uscita Nancy', 'si lascia l’autostrada', ''], [9350, 'Nancy', 'Lorena', 'town'], [9880, 'A31', 'verso il Lussemburgo', ''], [LUX[0], 'Lussemburgo', 'solo di passaggio', ''], [LUX[1], 'Belgio', 'Ardenne, verso Dinant', '']];
{ const N = { dinant: ['Dinant', 'Vallonia', 'verso Ieper'], ieper: ['Ieper', 'Ypres, Fiandre', 'verso Leuven'], leuven: ['Leuven', 'Lovanio', 'verso Bruxelles'], bruxelles: ['Bruxelles', 'Brussel', 'verso Bruges'], bruges: ['Bruges', 'Brugge', 'verso Sluis, Olanda'], sluis: ['Sluis', 'Olanda', 'verso Breskens'], breskens: ['Breskens', 'Olanda, sul mare', 'di nuovo verso Bruges'], bruges2: ['Bruges', 'Brugge, i canali', 'verso Gent'], gent: ['Gent', 'Gand, arrivo'] };
  for (const k in N) { const q = Q[k], n = N[k], nl = k === 'sluis' || k === 'breskens'; PLACES.push([q.a, 'Uscita ' + n[0], 'si lascia l’autostrada', ''], [q.b, n[0], n[1], nl ? 'town nl' : 'town be']); if (n[2]) PLACES.push([q.c, 'In viaggio', n[2], '']); } }
// linea del viaggio: tappe a distanza regolare, con più spazio dove si attraversano le Alpi e il Lussemburgo
const STOPS = [['Torino', START, START, 'torino'], ['Digione', 6800, 5820, 'digione'], ['Nancy', 9600, 8700, 'nancy'], ...[['Dinant', 'dinant'], ['Ieper', 'ieper'], ['Leuven', 'leuven'], ['Bruxelles', 'bruxelles'], ['Bruges', 'bruges'], ['Sluis', 'sluis'], ['Breskens', 'breskens'], ['Bruges', 'bruges2']].map(([n, k]) => [n, (Q[k].b + Q[k].c) / 2, Q[k].a - 200, k]), ['Gent', STOPD, Q.gent.a - 200, 'gent']];
const LW = STOPS.map((_, i) => i === 1 ? 2.1 : i === 3 ? 2 : i ? 1 : 0), LT = LW.reduce((a, b) => a + b, 0); let lacc = 0; const LP = STOPS.map((s, i) => [s[1], (lacc += LW[i]) / LT * 100]);
const lineF = d => { if (d <= LP[0][0]) return 0; for (let i = 1; i < LP.length; i++) if (d <= LP[i][0]) return lerp(LP[i - 1][1], LP[i][1], (d - LP[i - 1][0]) / (LP[i][0] - LP[i - 1][0])); return 100; };
let lineX = -1;
let plI = -1, cdI = -2;
// schede e cartelli restano a schermo un tempo minimo reale, qualunque sia la velocità del viaggio
let cdT = 0, sgQ = [], sgI = -1, sgT = 0, sgD = -1e9;
function cards() {
  const now = performance.now() / 1000, ah = S.pause ? 0 : S.v * (S.eff - 1) * .7; let c = -1; if (S.on) SIGHTS.forEach((s, k) => { if (S.d > s.d - s.r - ah && S.d < cardEnd(s)) c = k; });
  if (c === cdI) return; const far = cdI >= 0 && abs(S.d - SIGHTS[cdI].d) > 700; if (cdI >= 0 && !far && now - cdT < (c < 0 ? 4.5 : 2.8)) return;
  cdI = c; cdT = now; const e = $('card'); if (c >= 0) { e.children[0].textContent = SIGHTS[c].t; e.children[1].textContent = SIGHTS[c].x; e.classList.add('on'); } else e.classList.remove('on');
}
function bigSigns() { // il cartello che sta arrivando compare in grande in alto e ci resta il tempo di leggerlo
  if (!S.on || S.pause) return; const now = performance.now() / 1000, look = d => max(60, S.v * S.eff * 1.6), e = $('road');
  const f = S.d + look(S.d); if (abs(f - sgD) > 600) { sgQ = []; sgI = -1; sgD = f - 1; e.classList.remove('on'); }
  CART.forEach((c, k) => { if (c.d > sgD && c.d <= f) sgQ.push(k); }); sgD = max(sgD, f);
  while (sgQ.length > 1 && CART[sgQ[0]].d < S.d - S.v * S.eff * 2) sgQ.shift(); const age = now - sgT;
  if (sgQ.length && (sgI < 0 || age > 2.3)) {
    sgI = sgQ.shift(); sgT = now; const c = CART[sgI]; if (!c.cv) c.cv = c.p.map(a => signCv(...a)); e.replaceChildren(...c.cv); e.className = c.p.length > 1 ? 'two' : ''; void e.offsetWidth; e.classList.add('on');
    e.setAttribute('aria-label', 'Cartello: ' + c.p.map(a => a[0].map(l => l[0]).join(' ')).join(', '));
  } else if (sgI >= 0 && age > 3.2 && S.d > CART[sgI].d) { sgI = -1; e.classList.remove('on'); }
}
function hud() {
  mapTick(S.d);
  let i = 0; PLACES.forEach((p, k) => { if (S.d >= p[0]) i = k; }); if (i !== plI) { plI = i; const [, a, b, c] = PLACES[i], s = $('sign'); s.className = c; s.textContent = a; const m = document.createElement('small'); m.textContent = b; s.append(m); }
  $('speed').firstChild.nodeValue = Math.round(S.v * 3.6) + ' '; const f = lineF(S.d); if (abs(f - lineX) > .4) { lineX = f; const w = $('lw'); if (w.scrollWidth > w.clientWidth + 4) w.scrollLeft = f / 100 * $('line').clientWidth + 34 - w.clientWidth / 2; } $('done').style.width = f + '%'; $('dot').style.left = f + '%';
  cards(); bigSigns();
}
function jump(d, name) { // si cambia zona a schermo scuro, mentre il paesaggio nuovo si prepara
  if (S.hold) return; S.hold = true; const F = $('fade'), say = p => { F.textContent = 'Preparo ' + (name || 'la strada') + '… ' + Math.round(p * 100) + '%'; }; F.textContent = ''; F.style.opacity = 1;
  setTimeout(async () => { await ensure(d, say); S.d = d; S.v = vMax(d) * .9; S.lane = S.laneV = 0; S.end = false; S.pause = false; labels(); for (const t of traffic) { t.on = false; t.g.visible = false; } shot = ''; envAt = -1e9; S.hold = false; setTimeout(() => { F.style.opacity = 0; }, 120); }, 380);
}
function labels() { $('pause').textContent = S.end ? 'Rivedi il viaggio' : S.pause ? 'Riprendi' : 'Pausa'; $('rate').textContent = 'Velocità ' + S.rate + '×'; $('cam').textContent = 'Vista: ' + VIEWS[S.view]; $('snd').textContent = 'Audio: ' + (S.snd ? 'sì' : 'no'); $('qual').textContent = 'Grafica: ' + (S.low ? 'leggera' : 'alta'); }
{ const L = $('line'); STOPS.forEach(([n, d, to, k], i) => { const b = document.createElement('button'); b.id = 'stop-' + k; b.textContent = n; b.style.left = LP[i][1] + '%'; b.setAttribute('aria-label', 'Vai a ' + n + (k === 'bruges2' ? ', secondo passaggio' : '')); b.onclick = () => jump(to, n); L.append(b); const u = document.createElement('u'); u.style.left = LP[i][1] + '%'; L.append(u); });
  for (const [n, a, b] of [['M. Bianco', ...TUN], ['Lux', ...LUX]]) { const s = document.createElement('span'); s.style.left = lineF(a) + '%'; s.style.width = lineF(b) - lineF(a) + '%'; const e = document.createElement('em'); e.textContent = n; e.style.left = lineF((a + b) / 2) + '%'; L.append(s, e); } L.append($('dot')); }
let colI = 0, wasP = false;
// un solo bottone con tre puntini: apre l'elenco delle opzioni, che si richiude appena se ne sceglie una
const menu = (on, back) => { $('ctl').hidden = !on; $('opt').hidden = on; $('opt').setAttribute('aria-expanded', on); if (on) $('pause').focus({ preventScroll: true }); else if (back) $('opt').focus({ preventScroll: true }); };
$('opt').onclick = () => menu(true); $('ctl').addEventListener('click', e => { if (e.target.closest('button')) menu(false, true); });
addEventListener('pointerdown', e => { if (!$('ctl').hidden && !$('ctl').contains(e.target)) menu(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('ctl').hidden) menu(false, true); });
let mapOn = false; // la cartina ferma il viaggio, che riprende da solo quando la si chiude
const closeMap = () => { if (!mapOn) return; mapOn = false; if ($('mapD').open) $('mapD').close(); S.pause = wasP; labels(); };
const openMap = () => { if (mapOn) return; mapOn = true; wasP = S.pause; S.pause = true; labels(); $('mapD').showModal(); };
buildMap((k, n) => { closeMap(); jump(STOPS.find(s => s[3] === k)[2], n); });
$('map').onclick = $('mini').onclick = openMap; $('mapX').onclick = closeMap; $('mapD').oncancel = $('mapD').onclose = closeMap; $('mapD').onclick = e => { if (e.target === $('mapD')) closeMap(); };
$('pause').onclick = () => { if (S.end) return jump(START, 'Torino'); S.pause = !S.pause; labels(); };
$('rate').onclick = () => { S.rate = S.rate === 1 ? 2 : S.rate === 2 ? 4 : 1; labels(); };
$('cam').onclick = () => { S.view = (S.view + 1) % VIEWS.length; labels(); };
$('snd').onclick = () => { S.snd = !S.snd; initAudio(); labels(); };
$('color').onclick = () => { colI = (colI + 1) % PAINT.length; bodyMat.color.set(PAINT[colI][1]); CM.mir.color.set(PAINT[colI][1]); };
$('qual').onclick = () => { quality(!S.low); labels(); };
addEventListener('keydown', e => { if (!S.on || $('mapD').open || e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return; if (e.key === ' ') { e.preventDefault(); $('pause').click(); } if (e.key === 'v' || e.key === 'c') $('cam').click(); if (e.key === 'm') $('snd').click(); });
{ let dr = null; const v = $('view'); v.addEventListener('pointerdown', e => { if (!S.on) return; dr = [e.clientX, e.clientY]; v.setPointerCapture(e.pointerId); }); v.addEventListener('pointermove', e => { if (!dr) return; const dx = e.clientX - dr[0], dy = e.clientY - dr[1]; if (S.view !== 5) { if (hypot(dx, dy) < 8) return; S.view = 5; S.yaw = 0; S.tilt = .2; labels(); } S.yaw -= dx * .006; S.tilt = clamp(S.tilt + dy * .004, .02, 1.3); dr = [e.clientX, e.clientY]; }); v.addEventListener('pointerup', () => { dr = null; }); v.addEventListener('wheel', e => { S.dist = clamp(S.dist * (1 + e.deltaY * .001), 4, 22); }, { passive: true }); }

// ===================== immagine finale =====================
let composer, bloom, prK = 1;
function quality(low) { S.low = low; prK = low ? .8 : 1; setShadow(low ? 1536 : 2560, low ? 50 : 72); size(); }
function size() {
  const w = innerWidth, h = innerHeight, pr = min(devicePixelRatio || 1, S.low ? 1 : 1.75) * prK; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (composer) composer.dispose(); composer = null; if (S.low) return; const rt = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: 4 }); composer = new EffectComposer(renderer, rt); composer.setPixelRatio(pr); composer.setSize(w, h); composer.addPass(new RenderPass(scene, camera)); bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), .12, .5, 2.4); composer.addPass(bloom); composer.addPass(new OutputPass());
}
addEventListener('resize', size);

// ===================== ciclo =====================
const cardEnd = s => s.d + (s.end ? 1e9 : s.road ? s.r * .5 : s.slow ? 50 : s.gate ? 14 : 24);
function advance(dt) { // manda avanti il viaggio alla velocità scelta, a passi piccoli
  S.eff = S.on ? lerp(S.eff, S.rate, 1 - exp(-dt * 7)) : 1; // sempre la velocità scelta
  const n = max(1, Math.ceil(S.eff * max(1, dt / .05) - .01)); let p; for (let i = 0; i < n; i++) p = step(dt * S.eff / n, dt / n); return p;
}
function step(dt, rt = dt) { // dt = tempo del viaggio, rt = tempo vero (vento, vibrazioni)
  S.t += rt; const run = S.on && !S.pause && !S.hold; if (run) {
    let t = min(vMax(S.d), vMax(S.d + S.v * 1.1), vMax(S.d + S.v * 2)); const left = STOPD - S.d; t = min(t, sqrt(max(0, 2 * 1.5 * (left - .1)))); if (left < .4) { t = 0; if (!S.end) { S.end = true; S.d = STOPD; labels(); } }
    const a = clamp((t - S.v) * 1.4, -4.5, 3.2); S.v = max(0, S.v + a * dt); if (S.end) S.v = 0; S.brake = a < -.6 || S.end ? 1 : 0; S.pitch = lerp(S.pitch, clamp(a * .006, -.022, .016), 1 - exp(-dt * 4));
    S.d += S.v * dt / pathAt(S.d).L; moveTraffic(dt);
  }
  const p = pathAt(S.d), q = pathAt(S.d + 3); if (S.lane) { p.x += p.rx * S.lane; p.z += p.rz * S.lane; }
  car.position.set(p.x, p.y + .012, p.z); const latH = S.v > 1 ? Math.atan(S.laneV / max(S.v, 6)) : 0, yaw = Math.atan2(-p.fx, -p.fz) - latH; car.rotation.order = 'YXZ'; car.rotation.set(p.pitch, yaw, 0);
  let turn = Math.atan2(-q.fx, -q.fz) - Math.atan2(-p.fx, -p.fz); const curv = turn / 3; S.roll = lerp(S.roll, clamp(curv * S.v * S.v * .0045 - S.laneV * .008, -.035, .035), 1 - exp(-dt * 3));
  const mv = run ? S.v / 36 : 0; chassis.rotation.set(S.pitch + sin(S.t * 9) * .0011 * mv, 0, -S.roll); chassis.position.y = (sin(S.t * 13) * .0022 + sin(S.t * 7.3) * .003) * mv;
  if (run) for (const w of wheels) w.rotation.x -= S.v * dt / RWH; const st = clamp(curv * 2.6 * 1.6 - latH * .8, -.4, .4); for (const h of steerW) h.rotation.y = lerp(h.rotation.y, st, .2); wheelRim.rotation.z = lerp(wheelRim.rotation.z, st * 7, .15);
  hairU.value = S.t; hairW.value = lerp(hairW.value, S.on ? clamp(S.v / 30, .06, 1) : .05, .04); const look = SIGHTS.find(s => s.side && S.on && abs(S.d - s.d + 8) < 30 && !s.road); const hy = look ? -look.side * .62 : sin(S.t * .31) * .13; ladyHead.rotation.y = lerp(ladyHead.rotation.y, hy + (S.on ? 0 : .22), 1 - exp(-dt * 2)); ladyHead.rotation.x = lerp(ladyHead.rotation.x, look ? .13 : 0, .03); manHead.rotation.y = lerp(manHead.rotation.y, look && S.v < 7 ? -look.side * .4 : st * .7 - (S.on ? 0 : .12), 1 - exp(-dt * 2));
  return p;
}
let last = 0, slow = 0, seen = 0, shF = 0, wk = 0;
function loop(ts) {
  requestAnimationFrame(loop); const raw = (ts - last) / 1000; last = ts; if (S.hold) { sound(); return; } const dt = clamp(raw, .001, .15), w0 = wk; { const u = nextReg(S.d, .42, 0); wk = 0; if (!work(S.d, u ? 26 : S.on ? 2 + S.rate * 2.5 : 10) || workMs > 1) wk = workMs; } if (shF % 90 === 0) release(S.d); for (const q of SPIN) q.o.rotation.z += dt * q.v; const p = advance(dt);
  moveCamera(p, dt); cull(S.d); light(dt); shF++; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = shF % (S.low ? 3 : 2) === 0 || shotT < .1; hud(); sound(); composer ? composer.render(dt) : renderer.render(scene, camera);
  // se il computer fatica, abbassa da solo la risoluzione
  if (raw < .4 && !document.hidden && w0 < 1.5 && wk < 1.5) { seen++; slow = lerp(slow, raw, .03); if (seen > 160 && slow > .036) { seen = 60; if (prK > .62) { prK *= .85; size(); } else if (!S.low) { quality(true); labels(); } } }
}
const noSun = m => { // materiali dentro la galleria: niente sole né cielo, solo le lampade
  const old = m.onBeforeCompile; m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vZw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZw=(modelMatrix*vec4(position,1.)).z;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vZw;').replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('NUM_DIR_LIGHTS > 0', '0 > 0')).replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\niblIrradiance*=.03;radiance*=.05;').replace('#include <emissivemap_fragment>', `float lk=cos((-vZw-${TUN[0]}.-6.)*.5236)*.5+.5;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.80,.55)*(.12+.22*lk*lk);`); }; m.customProgramCacheKey = () => 'nosun'; return m; };

(async () => {
  try {
    await document.fonts.load('800 40px Overpass').catch(() => {}); setShadow(2048, 72); setDay(S.d, true);
    await tick('Preparo l’asfalto…'); await makeMaterials(); for (const k of ['road', 'concrete']) MAT[k + 'T'] = noSun(MAT[k].clone());
    await tick('Lucido la cabrio…'); makeCar(); makeTraffic(); buildWorld(); signsNorth(); buildCities(); tunnelLights(); makeRain();
    await ensure(START, p => { goBtn.textContent = 'Costruisco Torino e la strada… ' + Math.round(p * 100) + '%'; });
    gatherEnv(car); traffic.forEach(t => gatherEnv(t.g)); envMats.splice(0, envMats.length, ...envMats.filter(m => m !== CM.plate));
    for (const t of traffic) t.g.visible = false; quality(false); labels(); cull(S.d); step(.016); await tick('Accendo il motore…');
    requestAnimationFrame(t => { last = t; loop(t); goBtn.textContent = 'Parti'; goBtn.disabled = false; goBtn.focus(); });
    window.claude?.hot?.snapshot?.(() => ({ d: S.d }));
  } catch (e) { console.error(e.stack || e); fatal('Qualcosa non si è caricato: ricarica la pagina'); }
})();
goBtn.onclick = () => { initAudio(); S.on = true; $('start').style.opacity = 0; setTimeout(() => { $('start').hidden = true; }, 700); $('bar').hidden = $('top').hidden = $('mini').hidden = false; labels(); };
if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') window.__v = { nextReg, sg: () => [sgI, cdI], B, Q, REG, renderInfo: () => renderer.info, go: async (d, v = 0, t = 0) => { S.hold = true; await ensure(d); S.hold = false; S.on = true; S.pause = true; S.view = v; S.d = d; S.v = vMax(d); shot = ''; envAt = -1e9; cull(d); $('start').hidden = true; $('bar').hidden = $('top').hidden = $('mini').hidden = false; release(d); }, S, STOPD, camera_: camera, jump, scene, renderer, camera, SIGHTS, CART, step, advance, traffic, shot: () => shot };
</script></body></html>
