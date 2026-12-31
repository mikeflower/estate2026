// ===================== soste: a Digione, Nancy, Bruges, Cadzand, Breskens e Gent l'auto si ferma e loro scendono =====================
const DJD = 6922, NAD = 9713, BSD = B.breskens + 243, GT = { out: 1.4, dawn: 5.6, end: 10.6 };
const upright = d => { const n = d === DJD || d === NAD ? .15 : 0; return u => max(n, u > 11 && d === BSD ? terrain(OFF + u, d) + .02 : n); };
const duoAt = (p, d, u, y, ry) => { p.G.position.set(roadX(d) + OFF + u, y, -d); p.G.rotation.set(0, ry, 0); };
const still = p => { p.C.rotation.set(0, 0, 0); p.H.rotation.set(0, 0, 0); };
const showDuo = on => { if (duo.m.G.visible === on) return; seatG.visible = !on; duo.m.G.visible = duo.w.G.visible = on; };
const gls = []; let phone = null;
function makeProps() { // calici di Borgogna e telefono del selfie
  const gm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false }), wm = mm(0x5a0614, .18, 0, { emissive: 0x3a0008, emissiveIntensity: .35 });
  for (const p of [duo.m, duo.w]) { const G = new THREE.Group(); add(G, new THREE.CylinderGeometry(.034, .036, .004, 20), gm, 0, -.055, 0); add(G, new THREE.CylinderGeometry(.0035, .0035, .085, 8), gm, 0, -.012, 0); add(G, new THREE.LatheGeometry([[.004, .03], [.030, .045], [.044, .075], [.045, .10], [.034, .145]].map(q => new THREE.Vector2(...q)), 22), gm); add(G, new THREE.LatheGeometry([[0, .034], [.028, .047], [.042, .076], [.043, .090], [0, .090]].map(q => new THREE.Vector2(...q)), 22), wm); G.traverse(o => { o.castShadow = false; }); G.scale.setScalar(1.15); G.position.set(0, -.315, -.035); p.arms[1][1].add(G); G.visible = false; gls.push(G); }
  phone = new THREE.Group(); add(phone, rbx(.078, .16, .010, .006), CM.black); add(phone, new THREE.PlaneGeometry(.070, .148), CM.screen, 0, 0, .0056); phone.position.set(0, -.36, -.03); phone.rotation.set(-1.45, 0, 0); duo.m.arms[1][1].add(phone); phone.visible = false;
}
const propsOff = () => { gls.forEach(g => { g.visible = false; }); if (phone) phone.visible = false; };
// --- Digione: un bicchiere di Borgogna davanti al Palazzo dei Duchi
const DJ = { on: 1.3, end: 8.4 };
function djTick(T) {
  const on = T >= DJ.on && T < DJ.end - .8; showDuo(on); gls.forEach(g => { g.visible = on; }); if (!on) return; const s = T - DJ.on;
  const rise = ss(.3, .95, s) * (1 - ss(1.65, 2.1, s)), clink = ss(.95, 1.15, s) * (1 - ss(1.35, 1.6, s)), sip = ss(2.2, 2.8, s) * (1 - ss(4.0, 4.6, s)); if (s > 1.15 && s - .05 < 1.15 && !djTick.k) { djTick.k = 1; ting(); } if (s < 1) djTick.k = 0;
  [[duo.m, DJD - .62, 12.95, -.50], [duo.w, DJD + .62, 12.95, PI + .50]].forEach(([p, d, u, ry], i) => { duoAt(p, d, u, .14, ry); still(p); const ax = lerp(.42, .92, rise) + clink * .16 + .60 * sip, kx = lerp(1.25, .62, rise) + .95 * sip;
    pose(p, 0, 0, { ax: [.10, ax], az: [-.08, -.05 - .16 * rise], kx: [.35, kx], kz: [0, -.28 * sip] }); gls[i].rotation.set(-(ax + kx) + .62 * sip, 0, 0); p.H.rotation.set(-.12 * sip + .03, (i ? -.38 : .38) * (1 - sip) , 0); p.C.rotation.y = (i ? -.06 : .06) * rise; });
}
function makeDij() { // botte col vassoio, bottiglia e formaggio, e due ombrelloni del caffè
  region(DJD - 8, DJD + 12, 700, function* () { const K = new Kit(), U = 13.95, y = .14; K.push(roadX(DJD) + OFF + U, y, -DJD);
    K.lathe('wood', [[0, 0], [.27, 0], [.33, .25], [.35, .48], [.33, .71], [.27, .96], [0, .96]], 0, 0, 0, 24, { c: 0xd2a873 }); for (const [h, r] of [[.10, .305], [.30, .345], [.64, .345], [.84, .305]]) K.cyl('iron', r + .008, r + .008, .05, 0, h, 0, 28); K.cyl('wood', .43, .43, .04, 0, .96, 0, 28, { c: 0xe6c79a });
    K.lathe('plain', [[0, 0], [.040, 0], [.040, .19], [.015, .25], [.015, .31], [0, .31]], .12, 1.0, -.02, 16, { c: 0x12281a }); K.cyl('plain', .041, .041, .085, .12, 1.06, -.02, 16, { c: 0xf2ead2 }); K.cyl('plain', .017, .017, .05, .12, 1.27, -.02, 12, { c: 0x6a0f1c }); K.box('wood', .30, .02, .20, -.10, 1.0, .10, { c: 0xb98a58 }); K.box('plain', .10, .05, .07, -.14, 1.02, .10, { c: 0xf0c860 }); for (let i = 0; i < 4; i++) K.sph('plain', .022, -.04 + i * .035, 1.04, .13, { c: 0xc98a3c }, 8, 6); K.pop();
    for (const [u, d, q] of [[17.6, -4.4, 0x7a1f24], [17.4, 6.0, 0x7a1f24], [20.4, 3.0, 0x7a1f24]]) { K.push(roadX(DJD) + OFF + u, y, -(DJD + d)); K.cyl('steel', .03, .03, 2.7, 0, 0, 0, 8); for (let i = 0; i < 8; i++) K.add('plain', new THREE.ConeGeometry(1.5, .5, 1, 1, true, i * PI / 4, PI / 4), 0, 2.6, 0, { c: i % 2 ? q : 0xf6efdd }); K.cyl('wood', .40, .40, .04, 0, .74, 0, 20, { c: 0xe6c79a }); K.cyl('iron', .03, .03, .74, 0, 0, 0, 8); for (const a of [.4, 2.5, 4.6]) { K.push(cos(a) * .85, 0, sin(a) * .85, -a + PI / 2); K.box('wood', .40, .05, .40, 0, .45, 0, { c: 0xb98a58 }); K.box('wood', .40, .45, .04, 0, .5, .2, { c: 0xb98a58 }); for (const x of [-.17, .17]) for (const z of [-.17, .17]) K.box('iron', .03, .45, .03, x, 0, z); K.pop(); } K.pop(); }
    yield; addChunk(yield* K.gen(), DJD - 8, DJD + 12, 700); });
}
// --- Nancy: due passi e una giravolta in Place Stanislas
const NY = { on: 1.2, spin: 3.9, end: 9.2 };
function nyTick(T) {
  const on = T >= NY.on && T < NY.end - .8, m = duo.m, w = duo.w; showDuo(on); if (!on) return; const U = 5.6, y = .15;
  if (T < NY.spin) { const q = (T - NY.on) / (NY.spin - NY.on), d = NAD + lerp(3.4, 7.4, q), ph = (T - NY.on) * 1.72 * PI; duoAt(m, d, U - .34, y + abs(cos(ph)) * .02, 0); duoAt(w, d + .04, U + .34, y + abs(cos(ph + .25)) * .02, 0); pose(m, ph, 1, { ax: [0, -.05], az: [0, .16] }); pose(w, ph + .25, .92, { ax: [-.05, 0], az: [-.16, 0] }); m.H.rotation.set(-.05, -.32 * ss(.2, .5, q), 0); w.H.rotation.set(-.06, .30 * ss(.4, .7, q), 0); m.C.rotation.y = sin(ph) * .05; w.C.rotation.y = -sin(ph) * .06; return; }
  const s = T - NY.spin, turn = ss(.15, .7, s), a = lerp(0, 1, ss(.7, 3.0, s)), up = ss(.35, .85, s) * (1 - ss(2.9, 3.4, s)), hug = ss(3.0, 3.7, s), D = NAD + 7.4; still(m); still(w); // lui alza il braccio, lei gira due volte sotto la mano
  duoAt(m, D, U - lerp(.34, .27, turn), y, -PI / 2 * turn); duoAt(w, D + .04, U + lerp(lerp(.34, .28, turn), .06, hug), y + abs(sin(a * 4 * PI)) * .025 * (up > .5 ? 1 : 0), PI / 2 * turn + a * 4 * PI);
  pose(m, 0, 0, { ax: [lerp(.05, .75, hug), lerp(.1, 2.38, up) + .75 * hug], az: [-.05, -.10 * up], kx: [lerp(.1, .9, hug), .12 + .75 * hug], kz: [.4 * hug, -.4 * hug] }); pose(w, sin(s * 9) * .3 * up, .12 * up, { ax: [lerp(.15, .85, hug), lerp(.05, .85, hug)], az: [-.55 * up, .10], kx: [.45, .45 + .35 * hug], kz: [.35 * hug, -.35 * hug] });
  w.arms[0][0].rotation.x += 2.55 * up; w.arms[0][0].rotation.z = lerp(w.arms[0][0].rotation.z, .26, up); m.H.rotation.set(.10 * hug, 0, .10 * hug); w.H.rotation.set(-.08 * hug, 0, -.16 * hug);
}
// --- Breskens: il selfie col faro
const BK = { on: 1.3, cam: 4.0, snap: 5.2, end: 9.0 }, BKU = 12.6, BKDIR = (() => { const x = 33 - BKU, z = -(262 - 243 - 1.5), l = hypot(x, z); return [x / l, z / l]; })(); let snapQ = false;
function bkTick(T, o) {
  const on = T >= BK.on && T < BK.end - .7, m = duo.m, w = duo.w; showDuo(on); phone.visible = on && T < BK.cam; if (!on) return; const [dx, dz] = BKDIR, ry = Math.atan2(dx, dz), X = roadX(BSD) + OFF + BKU, Z = -(BSD + 1.5), y = terrain(OFF + BKU, BSD + 1.5) + .02, e = ss(.2, 1.0, T - BK.on), rx = dz, rz = -dx; // guardano verso la strada, il faro alle spalle
  still(m); still(w); m.G.position.set(X + rx * .20, y, Z + rz * .20); w.G.position.set(X - rx * .24, y, Z - rz * .24); m.G.rotation.set(0, ry, 0); w.G.rotation.set(0, ry - .10, .07 * e);
  pose(m, 0, 0, { ax: [.18, lerp(.1, 1.62, e)], az: [-.35 * e, .06], kx: [.25, lerp(.2, .10, e)], kz: [-.5 * e, 0] }); pose(w, 0, 0, { ax: [.20, .10], az: [-.28 * e, .06], kx: [2.35 * e, .2], kz: [.30 * e, 0] }); m.H.rotation.set(-.04, 0, -.10 * e); w.H.rotation.set(-.05, .10, .16 * e);
  document.body.classList.toggle('foto', T >= BK.cam); if (o < BK.snap && T >= BK.snap) { snapQ = true; click(); }
}
function polaroid() { // la foto è proprio quello che si vede in quel momento
  snapQ = false; const c = $('pola').children[0], x = c.getContext('2d'), v = renderer.domElement, P = v.height > v.width, n = min(v.width, v.height) * (P ? .99 : .92); try { x.drawImage(v, (v.width - n) / 2, max(0, (v.height - n) * (P ? .66 : .42)), n, n, 0, 0, c.width, c.height); } catch (e) { return; } $('pola').classList.add('on'); HYF.f = .9;
}
// --- Gent: l'alba sul canale
function gtTick(T, o) {
  const on = T >= GT.out && T < GT.end - .9, m = duo.m, w = duo.w; showDuo(on); if (o < GT.dawn && T >= GT.dawn || o < GT.end - .9 && T >= GT.end - .9) envAt = -1e9; if (!on) return;
  const X = roadX(STOPD) + OFF, q = clamp((T - GT.out) / (GT.dawn - GT.out), 0, 1), walk = T < GT.dawn, u = walk ? lerp(-3.7, -10.0, q) : -10.35, d = STOPD + (walk ? lerp(.6, 3.3, q) : 3.5), dir = walk ? Math.atan2(6.3, 2.7) : PI * .86, ph = (T - GT.out) * 1.85 * PI, fx = -sin(dir), fz = -cos(dir); // affiancati: lei alla destra di lui, come in auto
  [[m, -.23], [w, .25]].forEach(([p, s]) => { const x = X + u - fz * s, z = -d + fx * s; p.G.position.set(x, .03 + .12 * ss(-HALF + .25, -HALF - .1, x - X) + (walk ? abs(cos(ph)) * .022 : 0), z); p.G.rotation.set(0, dir, 0); });
  if (walk) { pose(m, ph, 1, { ax: [0, -.05], az: [0, .16] }); pose(w, ph + .25, .92, { ax: [-.05, 0], az: [-.16, 0] }); m.H.rotation.set(0, -.25 * ss(.25, .6, q), 0); w.H.rotation.set(0, .35 * ss(.15, .5, q), 0); m.C.rotation.y = sin(ph) * .05; w.C.rotation.y = -sin(ph) * .06; }
  else { const e = ss(.5, 2.2, T - GT.dawn), br = sin(S.t * 1.5) * .008; pose(m, 0, 0, { ax: [.06, lerp(0, .32, e)], az: [-.08, lerp(.12, .62, e)], kx: [.12, lerp(.1, .15, e)], kz: [0, .75 * e] }); pose(w, 0, 0, { ax: [lerp(.05, .25, e), .55], az: [-.05, .12], kx: [.2, .5] }); w.G.rotation.z = .075 * e; w.H.rotation.set(-.02, .12 * e, .30 * e); m.H.rotation.set(br, -.10 * e, -.10 * e); w.G.position.x += fz * .07 * e; w.G.position.z -= fx * .07 * e; m.C.rotation.y = w.C.rotation.y = 0; }
}
const SOS = [
  { k: 'dij', d: DJD, end: DJ.end, tick: djTick, shot: T => T < DJ.on || T >= DJ.end - .8 ? 'dij' : T < DJ.on + 2.05 ? 'dij2' : 'dij3' },
  { k: 'nan', d: NAD, end: NY.end, tick: nyTick, shot: T => T < NY.on || T >= NY.end - .8 ? 'nan' : T < NY.spin ? 'nan2' : 'nan3' },
  { k: 'waf', d: FRD, end: SO.end, tick: waffleTick, shot: T => T < SO.walk || T >= SO.end - .9 ? 'sosta' : T < SO.eat ? 'sosta2' : 'sosta3' },
  { k: 'mare', d: CZD, end: SM.end, tick: mareTick, shot: T => T < SM.walk || T >= SM.end - .9 ? 'mare' : T < SM.shore ? 'mare2' : T < SM.back ? 'mare3' : 'mare4' },
  { k: 'self', d: BSD, end: BK.end, tick: bkTick, shot: T => T < BK.on || T >= BK.end - .7 ? 'self' : T < BK.cam ? 'self2' : 'self3' },
  { k: 'gent', d: STOPD, end: GT.end, tick: gtTick, shot: T => T < GT.out || T >= GT.end - .9 ? 'fin' : T < GT.dawn ? 'passeggio' : 'alba' }
].map(s => Object.assign(s, { done: false }));
const nextSos = () => SOS.find(s => !s.done && S.d < s.d), sosK = () => S.so >= 0 ? SOS[S.sk].k : '';
function sosTick(dt) { if (!(S.so >= 0)) return; const s = SOS[S.sk], o = S.so; S.so += dt; if (S.so >= s.end) return sosStop(true); s.tick(S.so, o); }
function sosStop(done) {
  if (S.so >= 0) { seatG.visible = true; for (const p of [duo.m, duo.w]) { p.G.visible = false; p.G.rotation.set(0, 0, 0); still(p); } cones.forEach(c => { c.visible = false; }); fryG.forEach(f => { f.visible = false; }); propsOff(); envAt = -1e9; if (done) SOS[S.sk].done = true; }
  S.so = -1; $('pola').classList.remove('on'); document.body.classList.remove('foto'); if (!done) SOS.forEach(s => { s.done = S.d > s.d - .5; });
}
function click() { if (!ac || !A.nb || !S.snd) return; const t = ac.currentTime; for (const q of [0, .07]) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = A.nb; f.type = 'bandpass'; f.frequency.value = q ? 2600 : 3800; g.gain.setValueAtTime(.35, t + q); g.gain.exponentialRampToValueAtTime(.0005, t + q + .04); s.connect(f).connect(g).connect(A.mast); s.start(t + q, .3); s.stop(t + q + .05); } }
function ting() { if (!ac || !S.snd) return; const t = ac.currentTime; for (const [f, v] of [[2350, .05], [3720, .035], [5480, .018]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0002, t + 1.1); o.connect(g).connect(A.mast); o.start(t); o.stop(t + 1.15); } }

// ===================== Dinant vista dall'acqua: il battello e i riflessi veri nella Mosa =====================
const BATT = { o: null, r: null, a: B.dinant + 138, b: B.dinant + 292 };
const battD = () => BATT.a + 30 + (S.d - BATT.a) * .84;
function makeBatt() {
  const c = Q.dinant.c; region(BATT.a - 60, BATT.b + 60, 900, function* () { const K = new Kit(), W = 0xf7f5ee, N = 0x16406e; // la prua verso +x, poi si gira
    K.ext('plain', [[-13, .1], [11.4, .1], [14.2, 1.7], [-13.4, 1.5]], 4.8, 0, 0, 0, { c: N }); K.ext('plain', [[-13.5, 1.35], [14, 1.5], [14.4, 1.85], [-13.5, 1.65]], 4.95, 0, 0, 0, { c: W }); K.box('plain', 19, 1.95, 4.3, -2, 1.6, 0, { c: W }); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) K.box('warm', 1.65, 1.05, .08, -10.2 + i * 2.06, 2.15, s * 2.14); K.box('plain', 20, .16, 4.8, -2, 3.55, 0, { c: W });
    K.box('plain', 2.7, 2.0, 2.9, 6.2, 3.7, 0, { c: W }); K.box('glass', 2.76, .9, 2.96, 6.2, 4.45, 0); K.box('plain', 3.2, .14, 3.4, 6.2, 5.7, 0, { c: N }); for (const s of [-1, 1]) { for (let x = -11.6; x < 5; x += 1.5) K.cyl('steel', .025, .025, .95, x, 3.7, s * 2.25, 6); K.box('steel', 16.6, .05, .05, -3.4, 4.62, s * 2.25); K.box('steel', 16.6, .03, .03, -3.4, 4.2, s * 2.25); }
    K.cyl('steel', .035, .025, 2.4, -13, 1.6, 0, 8); for (let i = 0; i < 3; i++) K.box('plain', .42, .85, .03, -13.25 - i * .42, 3.05, 0, { c: [0x15161a, 0xf4c81e, 0xd6202c][i] }); yield; const cl = [0xc4483c, 0x2f5f8a, 0xe8e2d2, 0xd9a13c, 0xb86a8a, 0x3f8a7a];
    for (let i = 0; i < 13; i++) { const x = -11 + i * 1.18, z = (i % 3 - 1) * 1.5, h = .95 + (i * 37 % 10) * .012; K.push(x, 3.7, z, i * 1.7, h); for (const q of [-1, 1]) { K.cyl('plain', .055, .085, .86, q * .09, 0, 0, 8, { c: 0x2a3448 }); K.cyl('plain', .038, .05, .58, q * .235, .84, 0, 8, { rz: q * .08, c: cl[i % 6] }); } K.lathe('plain', [[0, .84], [.15, .85], [.185, 1.3], [.17, 1.42], [.05, 1.54]], 0, 0, 0, 12, { sz: .66, c: cl[i % 6] }); K.sph('plain', .11, 0, 1.63, 0, { sy: 1.15, c: 0xd9a07c }, 10, 8); K.sph('plain', .118, 0, 1.67, -.02, { c: [0x2a1a10, 0x6a4424, 0xb08a50][i % 3] }, 10, 8); K.pop(); } yield;
    const G = yield* K.gen(), H = new THREE.Group(); H.add(G); BATT.o = G; addChunk(H, BATT.a - 60, BATT.b + 60, 900); });
  const sh = { name: 'mosa', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, nz: { value: null }, t: { value: 0 }, hor: { value: new THREE.Color() } },
    vertexShader: 'uniform mat4 textureMatrix;varying vec4 v;varying vec3 w;void main(){v=textureMatrix*vec4(position,1.);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform sampler2D tDiffuse,nz;uniform float t;uniform vec3 hor;varying vec4 v;varying vec3 w;void main(){vec3 e=cameraPosition-w;float D=length(e);e/=D;vec2 n=vec2(texture2D(nz,w.xz*vec2(.050,.020)+vec2(t*.012,t*.006)).r+texture2D(nz,w.xz*vec2(.17,.07)-vec2(t*.02,-t*.013)).r*.6-.8,texture2D(nz,w.xz*vec2(.035,.055)+vec2(-t*.01,t*.012)).r-.5);
      vec4 q=v;q.xy+=n*vec2(.030,.10)*q.w;vec3 c=texture2DProj(tDiffuse,q).rgb;float F=.10+.86*pow(1.-clamp(e.y+n.y*.10,0.,1.),4.);vec3 deep=vec3(.030,.075,.072);gl_FragColor=vec4(mix(deep,c*.90,F),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` };
  const R = BATT.r = new Reflector(new THREE.PlaneGeometry(64.6, 760), { textureWidth: 1024, textureHeight: 768, clipBias: .002, shader: sh }); R.material.uniforms.nz = skyU.nz; R.material.uniforms.t = skyU.t; R.rotation.x = -PI / 2; R.position.set(roadX(B.dinant + 300) + 195.1, -2.55, -(B.dinant + 330)); R.visible = false; scene.add(R);
}
function battTick() { const on = shot === 'battello'; if (BATT.r) BATT.r.visible = on; const o = BATT.o; if (!o || S.d < BATT.a - 300 || S.d > BATT.b + 200) return; const d = battD(); o.position.set(roadX(d) + 216, -2.95 + sin(S.t * .9) * .03, -d); o.rotation.set(sin(S.t * .7) * .010, PI / 2, 0); }

// ===================== Bruges, terza volta: Kruispoort e i mulini sui bastioni =====================
function makeBruges3() {
  const b = B.bruges3, c = Q.bruges3.c; street(b - 20, c + 20, 'bruges', [[0, b + 62, b + 98, 0], [-1, b + 128, b + 346, 999]]);
  one(b + 60, b + 100, 900, K => { sq(K, b + 62, b + 98, -30, -HALF - WALK); sq(K, b + 62, b + 98, HALF + WALK, 30); at(K, b + 80, 0, 0, gentpoort); });
  one(b + 130, b + 344, 1200, function* (K) { K.push(OFF, 0, 0); canal(K, b + 140, b + 336, -27, -13.5); rail(K, b + 140, b + 336, -13); K.pop(); });
  for (const [d, u, a] of [[b + 192, -45, .3], [b + 286, -46, .25]]) region(d - 30, d + 30, 1200, function* () { const K = new Kit(), ry = PI / 2 - a; at(K, d, u, ry, mulino, .8); yield; const G = yield* K.gen(), R = new THREE.Group(), P = pale(); R.position.set(roadX(d) + OFF + u, 20.2, -d); R.rotation.y = ry; R.scale.setScalar(.8); P.position.z = 6; R.add(P); G.add(R); SPIN.push({ o: P, v: .7 }); addChunk(G, d - 30, d + 30, 1200); });
  trees(b + 130, b + 346, 'plane', Array.from({ length: 11 }, (_, i) => [-31 - (i % 3) * 13, b + 138 + i * 20, .75 + (i % 4) * .08]).filter(([, d]) => abs(d - b - 192) > 15 && abs(d - b - 286) > 15)); people(crowd(b + 230, -11.6, 10, 90, .7)); people(crowd(b + 200, 8.6, 9, 80, .8));
}

// ===================== rientro lampo: tutta la strada al contrario in pochi secondi =====================
const HYF = { f: 0, k: { value: 0 }, t: { value: 0 } }; // f = lampo bianco, k = quanto si allunga l'immagine
const HOPS = [['Lussemburgo', 'già passato', 10480], ['Nancy', 'ciao Place Stanislas', 7850], ['Digione', 'tra i vigneti', 4950], ['Monte Bianco', 'di nuovo sotto le Alpi', 3016], ['Aosta', 'aria di casa', 1700]], HT0 = 2.7, HTD = 1.3, HT = HT0 + HOPS.length * HTD;
const KEEP = [...HOPS.map(h => [h[2], 560]), [START, 0]], early = () => S.on && !S.home && (S.hy >= 0 || S.d > B.gent + 200);
const ready = ([d, m]) => !nextReg(d, .6, m) && !(job && job.r.d1 > d - 460 && job.r.d0 < d + 2600);
const kept = r => early() && KEEP.some(([k]) => r.d1 > k - 500 && r.d0 < k + 600 + r.near) || S.home && r.d1 > START - 500 && r.d0 < START + r.near + 600;
function preload(ms) { if (!early()) return; const t0 = performance.now(); for (const [d, m] of KEEP) { const left = ms - (performance.now() - t0); if (left < 1 || !work(d, left, .6, m)) return; } }
const vd = () => S.home ? HE : S.hy >= 0 ? HY0 + (HE - HY0 - 1) * clamp(S.hy / HT, 0, 1) : S.d; // dove siamo sulla linea del viaggio e sulla cartina
function hyStart() { S.hy = 0; S.hop = -1; S.lane = S.laneV = 0; for (const t of traffic) { t.on = false; t.g.visible = false; } whoosh(2.4); }
function hyTick(dt) {
  HYF.f = max(0, HYF.f - dt * 2.6); if (flT >= 2) $('flash').style.opacity = HYF.f * (reduced ? .3 : 1); HYF.t.value += dt; const kw = S.hy >= 0 ? ss(.2, 2.2, S.hy) : S.fin >= 0 ? 1 - ss(0, .5, S.fin) : 0; HYF.k.value = reduced ? 0 : kw * .95; if (!(S.hy >= 0)) return;
  const T = S.hy += dt; S.v = lerp(36, 430, ss(0, 2.4, T)); S.brake = 0; let h = T < HT0 ? -1 : floor((T - HT0) / HTD);
  if (h !== S.hop) { while (h < HOPS.length && !ready(KEEP[h])) { S.hy += HTD; h++; } S.hop = h; if (h >= HOPS.length) { if (ready(KEEP[HOPS.length])) return homeStart(); S.hy = -1; return jump(HE, 'Torino'); } S.d = HOPS[h][2]; HYF.f = .75; envAt = -1e9; shot = ''; whoosh(1.2); }
  S.d += S.v * dt; if (S.hop < 0) S.d = min(S.d, END - 500); for (const w of wheels) w.rotation.x -= 38 * dt; S.pitch = lerp(S.pitch, -.018, .1);
}
function whoosh(l) { if (!ac || !A.nb || !S.snd) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = A.nb; s.loop = true; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(2400, t + l * .55); f.frequency.exponentialRampToValueAtTime(400, t + l); g.gain.setValueAtTime(.0005, t); g.gain.linearRampToValueAtTime(.38, t + l * .5); g.gain.exponentialRampToValueAtTime(.0005, t + l); s.connect(f).connect(g).connect(A.mast); s.start(t, Math.random()); s.stop(t + l + .05); }
const hyU = () => ({ uniforms: { tDiffuse: { value: null }, k: { value: 0 }, t: { value: 0 }, asp: { value: 1.6 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform float k,t,asp;void main(){vec2 c=vec2(.5,.47),d=u-c;float r=length(d*vec2(min(asp,1.3),1.)),m=smoothstep(.13,.62,r);float j=fract(sin(dot(u,vec2(12.9898,78.233)))*43758.5453);vec3 s=vec3(0.);for(int i=0;i<14;i++){float f=(float(i)+j)/14.;s+=texture2D(tDiffuse,c+d*(1.-k*.42*f*m)).rgb;}s/=14.;
    float a=atan(d.y,d.x*asp)*38.,i=floor(a),n=fract(sin(i*91.7)*4375.8),q=fract(r*.9-t*(2.2+n*2.)+n*9.);s+=vec3(.75,.85,1.)*step(.72,n)*smoothstep(.5,.0,abs(fract(a)-.5))*smoothstep(.30,.75,r)*smoothstep(0.,.25,q)*smoothstep(.6,.3,q)*.30*k;gl_FragColor=vec4(s,1.);}` });

// ===================== arrivo a Torino: scaricano le valigie, piene di adesivi =====================
const FT = { arr: 3.6, un: 4.1, pose: 4.1 + LOAD - .2, wide: 4.1 + LOAD + 3.0, cred: 4.1 + LOAD + 4.0, end: 4.1 + LOAD + 28 };
const finOn = () => S.fin >= 0;
function stickers(V, list, sd0) { // adesivi disegnati, uno diverso per ogni tappa
  const W = 512, H = 744, c = mkC(W, H), x = c.getContext('2d'); let sd = sd0; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  list.forEach(([t, bg, fg, sh], i) => { const n = list.length, cx = W * (i % 2 ? .70 : .30) + (r() - .5) * 36, cy = H * (.10 + .80 * (floor(i / 2) + .5) / Math.ceil(n / 2)) + (r() - .5) * 26, s = min(90, H / Math.ceil(n / 2) * .47); x.save(); x.translate(cx, cy); x.rotate((r() - .5) * .62);
    const box = q => { x.beginPath(); if (sh === 'o') x.ellipse(0, 0, s * 1.18 + q, s * .82 + q, 0, 0, 7); else if (sh === 'c') x.arc(0, 0, s * .98 + q, 0, 7); else if (sh === 't') { x.moveTo(-s * 1.2 - q, -s * .62 - q); x.lineTo(s * .95 + q, -s * .62 - q); x.lineTo(s * 1.35 + q * 1.4, 0); x.lineTo(s * .95 + q, s * .62 + q); x.lineTo(-s * 1.2 - q, s * .62 + q); x.closePath(); } else x.roundRect(-s * 1.2 - q, -s * .64 - q, s * 2.4 + q * 2, s * 1.28 + q * 2, 14 + q); };
    x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 7; x.shadowOffsetY = 3; box(9); x.fillStyle = '#fbf8ef'; x.fill(); x.shadowColor = 'transparent'; box(0); x.fillStyle = bg; x.fill(); x.save(); box(-7); x.strokeStyle = fg; x.globalAlpha = .55; x.lineWidth = 3; x.stroke(); x.restore(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = s * .62; do { x.font = `800 ${f}px Overpass, Arial, sans-serif`; f *= .94; } while (x.measureText(t).width > s * (sh === 'c' ? 1.6 : 1.98)); x.fillText(t, 0, s * .05); x.font = `600 ${s * .23}px Overpass, Arial, sans-serif`; x.fillText('ESTATE 2026', 0, s * .43); x.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .35, roughness: .5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .10 }), G = new THREE.Group(); for (const q of [-1, 1]) { const p = add(G, new THREE.PlaneGeometry(.425, .618), m, 0, .39, q * .1295); if (q < 0) p.rotation.y = PI; p.castShadow = false; } G.visible = false; V.add(G); V.userData.st = G;
}
function makeStickers() {
  stickers(VAL, [['DIJON', '#7a1230', '#ffe9b8', 'o'], ['NANCY', '#1a2a5e', '#e8c24a', 'c'], ['LUXEMBOURG', '#d6202c', '#ffffff', 'r'], ['DINANT', '#f0b020', '#17181c', 't'], ['IEPER', '#ffffff', '#c4161c', 'c'], ['LEUVEN', '#0f6a46', '#fff3d0', 'o'], ['BRUXELLES', '#17181c', '#f4c81e', 'r'], ['TORINO', '#0b3a86', '#ffd23f', 'o']], 77);
  stickers(VAL2, [['BRUGGE', '#8a2a1a', '#ffefd0', 'o'], ['SLUIS', '#e8772a', '#ffffff', 'c'], ['CADZAND', '#2f86a8', '#fff6dc', 'r'], ['BRESKENS', '#17181c', '#ffffff', 't'], ['GENT', '#1f3f8a', '#ffffff', 'c'], ['WAFELS', '#d8902e', '#4a2412', 'o']], 991);
}
function homeStart() { S.home = true; S.hy = -1; S.hop = -1; S.end = true; S.fin = 0; S.d = START - 34; S.v = 19; S.lane = S.laneV = 0; S.brake = 0; HYF.f = .8; envAt = -1e9; shot = ''; $('card').classList.remove('on'); $('road').classList.remove('on'); labels(); }
function finTick(dt) {
  if (S.fin < 0) return; const o = S.fin; S.fin += dt; const T = S.fin, m = duo.m, w = duo.w, Y = roadY(START), od = S.d;
  if (T < FT.arr) { const q = T / FT.arr; S.d = START - 34 * (1 - q) ** 2; S.v = 68 / FT.arr * (1 - q); S.brake = T > .8 ? 1 : 0; } else { S.d = START; S.v = 0; S.brake = T < FT.un ? 1 : 0; } for (const q of wheels) q.rotation.x -= (S.d - od) / RWH;
  if (o < 1 && T >= 1) panels(false); if (T >= FT.un && !VAL.userData.st.visible) { preSet(true); for (const V of [VAL, VAL2]) V.userData.st.visible = true; CM.led.emissiveIntensity = .25; shot = ''; } // anche saltando l'arrivo gli adesivi ci sono
  if (T >= FT.un && T < FT.pose) { const s = LOAD - .1 - (T - FT.un); loadPose(s); if (s < .3 && s + dt >= .3) boom(260); }
  if (T >= FT.pose) { if (o < FT.pose) { setHood(0); preSet(true); shot = ''; } const e = ss(.6, 2.6, T - FT.pose), D = 3.75, br = sin(S.t * 1.5) * .008; // in posa accanto alle valigie
    m.G.position.set(pX(-.62), Y + .015, pZ(D)); w.G.position.set(pX(-.62 + lerp(.56, .47, e)), Y + .015, pZ(D + .02)); m.G.rotation.set(0, .05, 0); w.G.rotation.set(0, -.05, .06 * e);
    pose(m, 0, 0, { ax: [.06, lerp(0, -.35, e)], az: [-.10, lerp(.12, .95, e)], kx: [.15, .3], kz: [0, -.2 * e] }); pose(w, 0, 0, { ax: [lerp(.05, .22, e), .10], az: [-.05, .10], kx: [.15, .25] }); m.H.rotation.set(br, -.10 * e, -.08 * e); w.H.rotation.set(-.02, .16 * e, .26 * e); m.C.rotation.y = w.C.rotation.y = 0;
    VAL.position.set(pX(-1.24), Y + .01, pZ(D + .34)); VAL.rotation.set(0, .10, 0); VAL2.position.set(pX(-1.79), Y + .01, pZ(D + .46)); VAL2.rotation.set(0, -.16, 0); for (const V of [VAL, VAL2]) { V.visible = true; V.userData.h.visible = false; } }
  credits(T);
}
function finStop() { S.hy = -1; S.hop = -1; HYF.f = 0; if (!S.home && S.fin < 0) return; S.home = false; S.end = false; S.fin = -1; S.v = 0; preSet(false); setHood(0); for (const V of [VAL, VAL2]) V.userData.st.visible = false; CM.led.emissiveIntensity = 1.9; $('cred').hidden = true; $('again').hidden = true; envAt = -1e9; panels(true); }

// ===================== inquadrature delle scene nuove =====================
const SHOTS = {
  dij() { const X = roadX(DJD) + OFF, P = camera.aspect < 1; wantP.set(X - (P ? 9.6 : 5.6), 2.1, -(DJD - (P ? 1.5 : 6.2))); wantT.set(X + 11, P ? 3.4 : 3.6, -(DJD + 2.5)); wantF = 54; },
  dij2() { const X = roadX(DJD) + OFF, q = S.so - DJ.on, P = camera.aspect < 1; wantP.set(X + (P ? 8.9 : 9.75) - q * .08, 1.5, -(DJD - .5 + q * .12)); wantT.set(X + 13.2, P ? 1.55 : 1.62, -(DJD + .06)); wantF = P ? 46 : 42; },
  dij3() { const X = roadX(DJD) + OFF, q = S.so - DJ.on - 2, P = camera.aspect < 1; wantP.set(X + (P ? 7.2 : 8.0) - q * .10, 1.25, -(DJD - 2.0 + q * .10)); wantT.set(X + 14.2, P ? 2.3 : 2.45, -(DJD + .9)); wantF = 48; },
  nan() { const X = roadX(NAD) + OFF, P = camera.aspect < 1; wantP.set(X - 3.4, 1.7, -(NAD - (P ? 10 : 8.4))); wantT.set(X + .8, 2.6, -(NAD + 12)); wantF = 54; },
  nan2() { const X = roadX(NAD) + OFF, q = S.so - NY.on; wantP.set(X + 6.9, 1.55, -(NAD + .1 + q * .95)); wantT.set(X + 3.7, 2.35, -(NAD + 14 + q)); wantF = 52; },
  nan3() { const X = roadX(NAD) + OFF, q = S.so - NY.spin, a = -.34 + q * .055, R = camera.aspect < 1 ? 5.6 : 4.9; wantP.set(X + 5.6 - sin(a) * R, 1.35 + q * .05, -(NAD + 7.4 - cos(a) * R)); wantT.set(X + 5.35, 1.95, -(NAD + 7.6)); wantF = 50; },
  self() { const X = roadX(BSD) + OFF, P = camera.aspect < 1; wantP.set(X - (P ? 8.6 : 5.4), 2.0, -(BSD - (P ? 3.5 : 6.6))); wantT.set(X + 9, P ? 5.0 : 4.4, -(BSD + 5)); wantF = 56; },
  self2() { const [dx, dz] = BKDIR, X = roadX(BSD) + OFF + BKU, Z = -(BSD + 1.5), y = terrain(OFF + BKU, BSD + 1.5), q = S.so - BK.on, R = camera.aspect < 1 ? 4.3 : 3.7; wantP.set(X - dx * R - dz * (1.7 - q * .1), y + 1.35, Z - dz * R + dx * (1.7 - q * .1)); wantT.set(X + dx * .4, y + 1.9, Z + dz * .4); wantF = 54; },
  self3() { const [dx, dz] = BKDIR, X = roadX(BSD) + OFF + BKU, Z = -(BSD + 1.5), y = terrain(OFF + BKU, BSD + 1.5), P = camera.aspect < 1; wantP.set(X - dx * (P ? 1.6 : .98), y + 1.70, Z - dz * (P ? 1.6 : .98)); wantT.set(X + dx * 2, y + 2.06, Z + dz * 2); wantF = P ? 58 : 60; },
  battello() { const P = camera.aspect < 1, d = S.d - (P ? 62 : 34); wantP.set(roadX(S.d) + (P ? 211 : 208), .55, -d); wantT.set(roadX(S.d) + (P ? 229 : 232.5), P ? 5 : 3.4, -(d + (P ? 62 : 55))); wantF = P ? 60 : 54; },
  hy() { const a = camera.aspect < 1 ? 1.3 : 1, l = S.hop % 2 === 0; along(wantP, S.d - 6.6 * a, l ? -.9 : .4, l ? 1.15 : 2.0); along(wantT, S.d + 12, 0, l ? 1.7 : 1.1); wantF = lerp(54, 76, ss(.2, 2.2, S.hy)); },
  casa1() { const P = camera.aspect < 1; wantP.set(pX(P ? 2.6 : 3.7), 1.25, pZ(P ? 9.4 : 7.4)); wantT.set(car.position.x + (P ? 0 : -.9), 1.0, lerp(car.position.z, pZ(0), .35)); wantF = 46; },
  casa2() { const q = S.fin - FT.un, e = camera.aspect < 1 ? 1.25 : 1; wantP.set(pX(-3.7 * e - q * .06), 1.7, pZ(1.4 + 3.9 * e)); wantT.set(pX(.35), .95, pZ(1.6)); wantF = 46; },
  casa3() { const q = S.fin - FT.pose, P = camera.aspect < 1; wantP.set(pX(-1.30 + q * .06), .98, pZ((P ? 7.0 : 5.95) - q * .06)); wantT.set(pX(P ? -1.50 : -1.42), .56, pZ(4.15)); wantF = P ? 46 : 42; },
  casa4() { const q = min(S.fin - FT.wide, 40), e = 1 - exp(-q / 6), P = camera.aspect < 1; wantP.set(pX(P ? lerp(-1.2, -.6, e) : lerp(-.7, .7, e)), lerp(.95, 1.55, e), pZ(P ? lerp(8.0, 11.8, e) : lerp(6.6, 9.4, e))); wantT.set(pX(P ? lerp(-1.3, -.8, e) : lerp(-1.1, -.10, e)), lerp(.75, P ? 2.3 : 1.75, e), pZ(2.6)); wantF = 46; }
};
