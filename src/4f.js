// ===================== Breskens: gabbiani, traghetto e mare =====================
const GULL = { n: 22, im: null, d: B.breskens + 262, next: 0 }, seaNear = d => ss(Q.breskens.a + 160, B.breskens + 60, d) * (1 - ss(Q.breskens.c + 40, Q.breskens.e, d));
function gullGeo() { // corpo affusolato e ali in due tratti; le ali battono nello shader
  const L = [], W = [.93, .93, .92], GR = [.52, .56, .60], BK = [.03, .03, .035], YE = [.95, .62, .06];
  const put = (g, c, w = 0) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => c).flat(), 3)); g.setAttribute('wing', new THREE.Float32BufferAttribute(new Array(n).fill(w), 1)); L.push(g); };
  put(new THREE.SphereGeometry(1, 14, 10).scale(.085, .08, .27), W); put(new THREE.SphereGeometry(.062, 12, 8).translate(0, .035, -.27), W); put(new THREE.ConeGeometry(.018, .09, 6).rotateX(-PI / 2).translate(0, .025, -.36), YE); put(new THREE.ConeGeometry(.085, .22, 4).rotateX(PI / 2).scale(1, .2, 1).translate(0, .01, .33), W);
  const quad = (a, b, c, d) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...b, ...d, ...c], 3)); g.computeVertexNormals(); return g; };
  for (const s of [-1, 1]) { put(quad([s * .05, .04, -.13], [s * .40, .05, -.21], [s * .05, .04, .12], [s * .40, .05, .02]), GR, 1); put(quad([s * .40, .05, -.21], [s * .78, .05, -.10], [s * .40, .05, .02], [s * .78, .05, .02]), GR, 1); put(quad([s * .78, .05, -.10], [s * 1.0, .05, .07], [s * .78, .05, .02], [s * .98, .05, .10]), BK, 1); }
  return mergeGeometries(L);
}
function makeGulls() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide, emissive: 0xffd8c0, emissiveIntensity: .07 }), g = gullGeo(), ph = new Float32Array(GULL.n); for (let i = 0; i < GULL.n; i++) ph[i] = (i * 2.399) % 6.283; g.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 1));
  m.onBeforeCompile = s => { s.uniforms.t = skyU.t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float wing,ph;uniform float t;').replace('#include <begin_vertex>', `#include <begin_vertex>
    if(wing>.5){float x=abs(transformed.x),q=smoothstep(-.35,.45,sin(t*.55+ph*3.)),w=t*8.5+ph*5.,a=.16+q*.62*sin(w),b=-.30+q*.55*sin(w-.9);float i=min(x,.40),o=max(x-.40,0.);transformed.y+=i*sin(a)+o*sin(a+b);transformed.x=sign(transformed.x)*(i*cos(a)+o*cos(a+b));}`); };
  const im = GULL.im = new THREE.InstancedMesh(g, m, GULL.n); im.frustumCulled = false; im.visible = false; scene.add(im);
}
const gullPos = (i, t, o) => { // giri attorno al faro, voli bassi sulla spiaggia e tre gabbiani che accompagnano l'auto
  const c = Math.sin(i * 12.9898) * 43758.5453, r = c - floor(c), X = roadX(GULL.d) + OFF;
  if (i < 3) { const p = car.position, k = S.t * .5 + i * 2.1; return o.set(p.x + 4.6 + i * 1.5 + sin(k * 1.3) * .9, p.y + 2.5 + i * .55 + sin(k * 1.9) * .35, p.z - 5.5 - i * 1.7 + cos(k) * 1.3); }
  const far = i > 13, R = far ? 16 + r * 26 : 6.5 + r * 10, w = (i % 2 ? 1 : -1) * (far ? .30 : .52) * (.8 + r * .4), a = t * w + i * 2.4; return o.set(X + 33 + (far ? 14 : 0) + cos(a) * R, (far ? 7 + r * 12 : 9 + r * 15) + sin(t * .7 + i) * 1.4, -GULL.d + sin(a) * R * 1.15);
};
const _g0 = new THREE.Vector3(), _g1 = new THREE.Vector3();
function gullTick() {
  const on = S.d > Q.breskens.a + 120 && S.d < Q.breskens.e; GULL.im.visible = on; if (!on) return;
  const k3 = ss(B.breskens + 20, B.breskens + 90, S.d) * (1 - ss(Q.breskens.c - 60, Q.breskens.c + 10, S.d));
  for (let i = 0; i < GULL.n; i++) { gullPos(i, S.t, _g0); if (i < 3) { _g0.y += (1 - k3) * 22; _g0.x += (1 - k3) * 30; gullPos(i, S.t + .1, _g1); _q.setFromEuler(_e.set(0, sin(S.t * .6 + i) * .18, sin(S.t * .8 + i * 2) * .22)); } else { gullPos(i, S.t + .15, _g1); const x = _g1.x - _g0.x, y = _g1.y - _g0.y, z = _g1.z - _g0.z; _q.setFromEuler(_e.set(Math.atan2(y, hypot(x, z)) * .7, Math.atan2(-x, -z), (i % 2 ? -1 : 1) * .34, 'YXZ')); _e.order = 'XYZ'; } GULL.im.setMatrixAt(i, _m.compose(_g0, _q, _s.setScalar(i < 3 ? 1.0 : 1.35))); }
  GULL.im.instanceMatrix.needsUpdate = true;
  if (ac && !S.pause && S.snd && seaNear(S.d) > .4 && S.t > GULL.next) { GULL.next = S.t + rr2(.7, 2.4); cry(); }
}
const rr2 = (a, b) => a + (b - a) * Math.random(); // caso solo per i suoni: non tocca il paesaggio
function cry() { // verso del gabbiano: due o tre note che salgono e ricadono
  const n = Math.random() < .5 ? 2 : 4, f0 = rr2(900, 1250), v = rr2(.018, .045), p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (p.pan) p.pan.value = rr2(-.2, .9); p.connect(A.mast); p.connect(A.rev);
  for (let i = 0; i < n; i++) { const t = ac.currentTime + .02 + i * rr2(.23, .30), L = rr2(.17, .25) * (i ? 1 : 1.5), g = ac.createGain(), b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f0 * 2.1; b.Q.value = 1.1; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.linearRampToValueAtTime(v * .7, t + L * .6); g.gain.exponentialRampToValueAtTime(.0004, t + L);
    for (const [ty, k] of [['sawtooth', 1], ['triangle', 1.01]]) { const o = ac.createOscillator(); o.type = ty; o.frequency.setValueAtTime(f0 * k * .82, t); o.frequency.linearRampToValueAtTime(f0 * k * 1.22, t + L * .3); o.frequency.exponentialRampToValueAtTime(f0 * k * .74, t + L); o.connect(b); o.start(t); o.stop(t + L + .03); } b.connect(g).connect(p); }
}
const FERRY = { o: null };
function makeFerry() { // traghetto bianco con le finestre accese, attraversa piano l'orizzonte
  const b = B.breskens; region(b - 200, Q.breskens.c + 420, 2600, function* () { const K = new Kit(), W = 0xf2f0ea, N = 0x1c3a63;
    K.ext('plain', [[-58, -1], [52, -1], [64, 9], [-60, 8]], 17, 0, 0, 0, { c: N }); K.ext('plain', [[-59.6, 6.4], [62, 7.2], [64.2, 9.2], [-60, 8.2]], 17.2, 0, 0, 0, { c: W }); for (const [y, a, z, w] of [[8.2, -56, 50, 16], [11.4, -54, 45, 15], [14.6, -50, 40, 14]]) { K.box('plain', z - a, 3.1, w, (a + z) / 2, y, 0, { c: W }); for (let x = a + 3; x < z - 2; x += 3.1) K.box('warm', 1.9, 1.15, w + .12, x, y + 1.1, 0); } K.box('plain', 15, 3.4, 15.4, 31, 17.7, 0, { c: W }); K.box('dark', 15.3, 1.2, 14, 31.2, 19.1, 0); K.box('plain', 9, 7.5, 6, -24, 17.7, 0, { c: 0xc4392e }); K.box('plain', 9.2, 1.5, 6.2, -24, 23, 0, { c: 0x17191c }); K.cyl('steel', .3, .15, 12, 29, 21, 0, 8); K.sph('lampOn', .5, 29, 33.4, 0, {}, 8, 6); for (let x = -46; x < 22; x += 9) K.box('plain', 5.6, 1.6, 2, x, 17.7, 7, { c: 0xe8772a }); K.ext('sail', [[62, .2], [82, -.6], [62, -.6]], 5, 0, .2, 0); yield;
    const G = yield* K.gen(), H = new THREE.Group(); H.add(G); FERRY.o = G; ferryTick(); addChunk(H, b - 200, Q.breskens.c + 420, 2600); });
}
function ferryTick() { const o = FERRY.o; if (!o) return; const d = GULL.d + 330 - S.t % 400 * 1.6; o.position.set(roadX(GULL.d) + OFF + 330, -2.5 + sin(S.t * .5) * .12, -d); o.rotation.set(sin(S.t * .45) * .008, -PI / 2, 0); }

// ===================== Bruxelles: la Grand-Place si accende =====================
const SHOW = { k: { value: 0 }, z: { value: new THREE.Vector2(-(B.bruxelles + 542), -(B.bruxelles + 412)) }, x: { value: 0 }, g: null };
const showK = d => ss(B.bruxelles + 384, B.bruxelles + 430, d) * (1 - ss(B.bruxelles + 536, B.bruxelles + 590, d));
const HUE = 'vec3 hueC(float h){return clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);}';
function showMats() { // fasci colorati che salgono sulle facciate e scivolano da una casa all'altra
  SHOW.x.value = roadX(B.bruxelles + 477) + OFF; for (const [k, a] of [['ashlar', 1], ['stone', 1], ['slate', .8], ['gold', 1.2], ['plain', .5], ['pave', .20]]) { const m = MAT[k], old = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey.call(m) : ''; m.onBeforeCompile = (s, r) => { if (old) old.call(m, s, r); Object.assign(s.uniforms, { shK: SHOW.k, shZ: SHOW.z, shX: SHOW.x, shT: skyU.t });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSh=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float shK,shX,shT;uniform vec2 shZ;varying vec3 vSh;' + HUE).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if(shK>.004&&vSh.z>shZ.x&&vSh.z<shZ.y&&abs(vSh.x-shX)<62.){float ax=(vSh.x-shX+vSh.z)/7.2,ii=floor(ax),ff=fract(ax)-.5,y=max(vSh.y,0.);
      float h=ii*.137+shT*.11+y*.004,bm=exp(-ff*ff*9.)*(.35+.65*smoothstep(-.4,.9,sin(shT*1.7+ii*1.9)));vec3 c1=mix(vec3(dot(hueC(h),vec3(.33))),hueC(h),.92),c2=hueC(h+.36);
      totalEmissiveRadiance+=(diffuseColor.rgb*.85+.05)*shK*${a.toFixed(2)}*(c1*bm*(.35+2.1*exp(-y/15.))+c2*.42*smoothstep(8.,46.,y)*(.6+.4*sin(y*.22-shT*2.6)));}`); };
    m.customProgramCacheKey = () => 'show' + a + key; m.needsUpdate = true; }
  // fari che salgono nel cielo dagli angoli della piazza
  const g = SHOW.g = new THREE.Group(); g.visible = false; scene.add(g); const geo = new THREE.CylinderGeometry(5.2, .35, 95, 28, 1, true).translate(0, 47.5, 0);
  for (const [i, [u, d]] of [[-41, 426], [-41, 528], [41, 426], [41, 528], [-16, 424], [16, 530]].entries()) { const c = new THREE.Color().setHSL([.95, .58, .13, .78, .45, .06][i], 1, .55), q = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: SHOW.k, c: { value: c } }, vertexShader: 'varying float y;varying vec3 n,v;void main(){y=position.y/95.;vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float y;varying vec3 n,v;uniform float k;uniform vec3 c;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(c*k*f*.30*pow(1.-y,1.5)*smoothstep(0.,.03,y),1.);}' })); q.position.set(SHOW.x.value + u, 1, -(B.bruxelles + d)); q.renderOrder = 4; q.userData.i = i; g.add(q); }
}
function showTick() { const k = SHOW.k.value = showK(S.d); SHOW.g.visible = k > .004; if (k <= .004) return; for (const q of SHOW.g.children) { const i = q.userData.i, s = q.position.x > SHOW.x.value ? 1 : -1; q.rotation.set(sin(S.t * .7 + i * 1.3) * .26, 0, s * .12 + sin(S.t * .9 + i * 2.1) * .28); } }
function showLamps() { // le stesse luci girano sulla carrozzeria
  const k = SHOW.k.value; tubeL.forEach((l, i) => { if (k <= .01) return l.color.set(0xffd6a0); const a = S.t * .9 + i * 2.094, p = car.position; l.color.setHSL((S.t * .11 + i * .33) % 1, 1, .55); l.position.set(p.x + cos(a) * 5.5, 4.6, p.z + sin(a) * 6); l.intensity = 130 * k; });
}

// ===================== Bruges: sosta alle patatine fritte sotto il Belfort =====================
const FRD = B.bruges + 185, SO = { walk: 1.5, eat: 4.6, end: 10.6 }, cones = []; let fryG = [];
function fryCone(s = 1) { // cono di carta con patatine e maionese
  const G = new THREE.Group(), pm = new THREE.MeshStandardMaterial({ color: 0xf6f1e4, roughness: .9, side: THREE.DoubleSide }), rm = new THREE.MeshStandardMaterial({ color: 0xc4232c, roughness: .8 }), fm = new THREE.MeshStandardMaterial({ color: 0xf0b429, roughness: .7, emissive: 0x7a4800, emissiveIntensity: .25 }), mm = new THREE.MeshStandardMaterial({ color: 0xfff3c4, roughness: .35 });
  add(G, new THREE.CylinderGeometry(.062, .008, .20, 24, 1, true), pm, 0, 0, 0); add(G, new THREE.CylinderGeometry(.0535, .0405, .04, 24, 1, true), rm, 0, .045, 0); const h = i => { const q = Math.sin(i * 91.7) * 4375.85; return q - floor(q); };
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .046 * sqrt(i / 26), q = add(G, new THREE.BoxGeometry(.0125, .095 + h(i) * .035, .0125), fm, cos(a) * r, .105 + h(i + 40) * .018 - r * .25, sin(a) * r); q.rotation.set(sin(a) * (.15 + r * 7), a, -cos(a) * (.15 + r * 7)); } add(G, new THREE.SphereGeometry(.03, 14, 10), mm, .006, .148, -.012, 0, 0, 0, 1.15, .62, 1.05); bake(G); G.scale.setScalar(s); return G;
}
function makeSnack() { const sd = seed; for (const [p, s] of [[duo.m, 1.3], [duo.w, 1.25]]) { const c = fryCone(s), k = p.arms[0][1], f = add(p.arms[1][1], new THREE.BoxGeometry(.015, .10, .015), new THREE.MeshStandardMaterial({ color: 0xf0b429, roughness: .7, emissive: 0x7a4800, emissiveIntensity: .25 }), 0, -.345, -.02); c.position.set(0, -.30, -.05); k.add(c); cones.push(c); fryG.push(f); c.visible = f.visible = false; } seed = sd; }
function chiosco(K) { // baracchino delle patatine, fronte verso +z
  const R = 0xb8232c, Y = 0xf2b52a, C = 0xf6efdd; K.box('dark', 5.5, .3, 2.7, 0, 0, 0); K.box('plain', 5.4, .95, .12, 0, .3, 1.25, { c: R }); for (let i = 0; i < 9; i++) K.box('plain', .3, .95, .04, -2.4 + i * .6, .3, 1.32, { c: C }); K.box('plain', 5.4, 2.5, .12, 0, .3, -1.25, { c: C }); for (const s of [-1, 1]) { K.box('plain', .12, 2.5, 2.5, s * 2.65, .3, 0, { c: R }); K.box('plain', .16, 1.5, 2.52, s * 2.65, 1.2, 0, { c: C }); K.box('plain', .22, 1.55, .16, s * 2.6, 1.25, 1.25, { c: R }); }
  K.box('steel', 5.5, .07, .62, 0, 1.25, 1.42); K.box('plain', 5.7, .16, 3.0, 0, 2.8, 0, { c: R }); K.box('plain', 5.4, .02, 2.4, 0, .32, 0, { c: 0x8a8f94 }); K.box('warm', 4.6, .05, .16, 0, 2.7, .85); K.box('warm', 4.6, .05, .16, 0, 2.7, -.5);
  K.box('steel', 4.6, .85, .7, 0, .32, -.75); for (let i = 0; i < 3; i++) { const x = -1.3 + i * .95; K.box('dark', .7, .05, .5, x, 1.17, -.75); K.box('plain', .56, .1, .38, x, 1.17, -.75, { c: Y }); K.box('steel', .62, .16, .03, x, 1.2, -.53); K.box('steel', .04, .04, .42, x, 1.36, -.32, { rx: .3 }); }
  for (let i = 0; i < 7; i++) { K.cyl('plain', .045, .04, .2, 1.0 + i * .17, 1.32, 1.35, 10, { c: [0xfff2c0, 0xb8232c, 0xe0a020, 0xc96a2a, 0xf6efdd, 0x7a8f3a, 0x8a3a22][i] }); K.cyl('plain', .02, .008, .07, 1.0 + i * .17, 1.52, 1.35, 8, { c: 0xffffff }); } K.box('plain', .5, .16, .3, -2.1, 1.32, 1.4, { c: 0xffffff });
  for (let i = 0; i < 11; i++) K.ext('plain', [[0, 0], [1.15, -.42], [1.15, -.62], [0, -.06]], .5, -2.5 + i * .5, 2.86, 1.4, { ry: -PI / 2, c: i % 2 ? C : R }); // tenda a righe
  K.push(-.35, 0, -.05); K.lathe('plain', [[0, .3], [.17, .3], [.17, 1.05], [.2, 1.5], [.17, 1.66], [.06, 1.74], [.05, 1.82]], 0, 0, 0, 16, { sz: .68, c: 0xf4f4f0 }); K.box('plain', .3, .75, .03, 0, .8, .135, { c: R }); K.sph('plain', .11, 0, 1.92, 0, { sy: 1.2, c: 0xd9a07c }, 16, 12); K.box('plain', .24, .08, .28, 0, 2.02, .01, { c: 0xffffff }); K.box('plain', .22, .09, .12, 0, 2.06, -.03, { c: 0xffffff }); for (const s of [-1, 1]) { K.cyl('plain', .06, .05, .32, s * .25, 1.32, .08, 10, { rx: .35, rz: s * .18, c: 0xf4f4f0 }); K.cyl('plain', .042, .036, .34, s * .24, 1.28, .27, 10, { rx: 1.35, c: 0xd9a07c }); } K.pop();
  K.push(1.75, 2.96, -.1); K.lathe('plain', [[.04, 0], [.62, 1.35]], 0, 0, 0, 28, { c: C }); K.lathe('plain', [[.395, .78], [.535, 1.1]], 0, .02, 0, 28, { sx: 1.03, sz: 1.03, c: R }); for (let i = 0; i < 24; i++) { const a = i * 2.4, r = .5 * sqrt(i / 24); K.box('plain', .13, .85 + h2(i, 3, 5) * .35, .13, cos(a) * r, 1.0 - r * .2, sin(a) * r, { rx: sin(a) * r * .55, rz: -cos(a) * r * .55, ry: a * .3, c: i % 3 ? Y : 0xe09a1c }); } K.sph('plain', .27, .04, 1.98, .05, { sy: .6, c: 0xfff3c4 }, 16, 10); K.pop();
  for (let i = 0; i <= 14; i++) { const t = i / 14; K.sph('warm', .055, -2.75 + t * 5.5, 2.72 - sin((t * 3 % 1) * PI) * .16, 2.62, {}, 8, 6); }
  for (const x of [-3.9]) { K.cyl('steel', .32, .32, .05, x, 0, 1.9, 18); K.cyl('steel', .04, .04, 1.05, x, 0, 1.9, 8); K.cyl('wood', .38, .38, .05, x, 1.05, 1.9, 20); K.cyl('steel', .03, .03, 1.6, x, 1.05, 1.9, 8); for (let i = 0; i < 8; i++) K.add('plain', new THREE.ConeGeometry(1.35, .5, 1, 1, true, i * PI / 4, PI / 4), x, 2.72, 1.9, { c: i % 2 ? Y : R }); }
}
function makeFrites() { const b = B.bruges, U = 17.2; region(FRD - 6, FRD + 6, 700, function* () { const K = new Kit(), d = FRD + 1.2; K.push(roadX(d) + OFF + U, .14, -d, -PI / 2); chiosco(K); K.pop(); yield; const G = yield* K.gen(), X = roadX(d) + OFF; panel(signTex([['FRIETEN · FRITES', .62]], '#f2b52a', '#8a1219', 1024, 190), 3.4, .62, X + U - 1.52, 3.42, -d + -.75 + .1, -PI / 2, G); panel(signTex([['frieten  3,50', .17], ['met mayonaise  4,20', .17], ['stoofvlees  7,50', .17], ['bitterballen  5,00', .17]], '#1c2420', '#f6efdd', 512, 400), 1.35, 1.0, X + U + 1.16, 2.24, -d + 1.55, -PI / 2, G); addChunk(G, FRD - 6, FRD + 6, 700); });
  LAMPS.push([FRD + .4, OFF + 13.6]); people([[FRD + 3.4, OFF + 14.2, PI / 2 + .2], [FRD + 4.3, OFF + 13.7, PI / 2 - .3], [FRD + 5.4, OFF + 14.6, -.6]]); }
const soOn = () => S.so >= SO.walk && S.so < SO.end - .9;
function sosTick(dt) {
  if (!(S.so >= 0)) return; const o = S.so, T = S.so += dt, m = duo.m, w = duo.w, X = roadX(FRD) + OFF, on = T >= SO.walk && T < SO.end - .9; if (T >= SO.end) return sosStop(true);
  if (on !== m.G.visible) { seatG.visible = !on; m.G.visible = w.G.visible = on; m.G.rotation.set(0, 0, 0); w.G.rotation.set(0, 0, 0); m.C.rotation.y = w.C.rotation.y = 0; } const eat = T >= SO.eat; cones.forEach(c => { c.visible = eat; }); fryG.forEach(f => { f.visible = false; }); if (!on) return;
  if (!eat) { const q = (T - SO.walk) / (SO.eat - SO.walk), u = lerp(7.6, 12.2, q), ph = (T - SO.walk) * 1.85 * PI; [[m, -.36], [w, .36]].forEach(([p, s]) => { p.G.position.set(X + u, .14 + abs(cos(ph)) * .02, -(FRD + .2) + s); p.G.rotation.set(0, -PI / 2, 0); }); pose(m, ph, 1, {}); pose(w, ph + .3, .92, {}); m.H.rotation.set(0, -.2, 0); w.H.rotation.set(0, .3, 0); m.C.rotation.y = sin(ph) * .05; w.C.rotation.y = -sin(ph) * .06; return; }
  const s = T - SO.eat; [[m, 12.88, .02, .36, .0], [w, 12.28, -.60, -.36, 1.15]].forEach(([p, u, dd, ry, off], i) => { p.G.position.set(X + u, .14, -(FRD - .3 + dd)); p.G.rotation.set(0, PI / 4 + ry, 0);
    const c = ((s + off + .5) % 2.3) / 2.3, up = ss(.16, .36, c) * (1 - ss(.52, .74, c)), nib = c > .36 && c < .56 ? sin((c - .36) * 90) * .03 : 0; // la mano va dal cono alla bocca
    pose(p, 0, 0, { ax: [.42, lerp(.55, 1.02, up) + nib], az: [.10, -.10], kx: [1.36, lerp(1.45, 2.16, up)], kz: [.42, lerp(-.72, -.62, up)] }); cones[i].rotation.set(-(.42 + 1.36 - .04), 0, -.35); fryG[i].visible = c > .15 && c < .5;
    p.H.rotation.set(up * .10 - .04, (i ? -.42 : .42) * (1 - up * .55) + sin(s * 1.1 + i) * .06, i ? .05 : -.04); });
}
function sosStop(done) { if (S.so >= 0 || done) { seatG.visible = true; duo.m.G.visible = duo.w.G.visible = false; cones.forEach(c => { c.visible = false; }); fryG.forEach(f => { f.visible = false; }); } S.so = -1; S.fried = done || S.d > FRD - .5; }
