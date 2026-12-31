// ===================== partenza: arrivano con la valigia e la caricano nel cofano davanti =====================
const PT = { cut: 3.1, end: 7.6 }; let hoodG = null, hoodHole = null, VAL = null;
function makeHood(Y) { // cofano anteriore apribile: un coperchio sopra la carrozzeria, incernierato verso il parabrezza
  const patch = dy => { const p = [], ix = [], n = 14, m = 14; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const z = lerp(-1.945, -.86, j / m), w = .552 - .12 * ss(-1.2, -2, z), x = lerp(-w, w, i / n); p.push(x, Y(x, z, dy), z); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const HZ = -.86, HY = Y(0, HZ); hoodHole = add(chassis, patch(.005), new THREE.MeshBasicMaterial({ color: 0x050506 })); hoodG = new THREE.Group(); hoodG.position.set(0, HY, HZ); chassis.add(hoodG); add(hoodG, patch(.011).translate(0, -HY, -HZ), CM.mir); setHood(0);
}
function setHood(t) { const on = t > .002; hoodG.visible = hoodHole.visible = on; hoodG.rotation.x = 1.0 * t; }
function makeVal() { // valigia rigida con manico e rotelle; origine a terra, manico verso l'alto
  const G = VAL = new THREE.Group(), M = mm(0x1f8a8c, .42), D = mm(0x17181a, .5); for (const s of [-1, 1]) add(G, rbx(.44, .64, .115, .05), M, 0, .39, s * .062); add(G, rbx(.445, .645, .016, .006), D, 0, .39, 0); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) add(G, rbx(.022, .50, .012, .005), M, -.14 + i * .07, .39, s * .122);
  for (const x of [-.16, .16]) for (const s of [-1, 1]) add(G, new THREE.CylinderGeometry(.032, .032, .03, 14).rotateZ(PI / 2), D, x, .034, s * .07); add(G, rbx(.16, .03, .03, .012), D, 0, .735, 0); add(G, rbx(.09, .13, .004, .002), mm(0xe8c84a, .7), .10, .50, .130);
  bake(G); const H = new THREE.Group(); for (const s of [-1, 1]) add(H, new THREE.CylinderGeometry(.008, .008, .36, 8), CM.steel, s * .09, .87, 0); add(H, rbx(.22, .03, .032, .013), D, 0, 1.05, 0); bake(H); G.add(H); G.userData.h = H; G.rotation.order = 'YXZ'; G.visible = false; scene.add(G);
}
const pX = u => roadX(START) + offAt(START) + u, pZ = d => -(START + d);
function preSet(on) { seatG.visible = !on; duo.m.G.visible = duo.w.G.visible = VAL.visible = on; for (const p of [duo.m, duo.w]) { p.G.rotation.set(0, 0, 0); p.H.rotation.set(0, 0, 0); p.C.rotation.set(0, 0, 0); } }
function preWalk(d, ph, k, lean) { // lui a sinistra con la valigia al seguito, lei alla sua destra
  const Y = roadY(START); duo.m.G.position.set(pX(1.95), Y + .015 + abs(cos(ph)) * .02 * k, pZ(d)); duo.w.G.position.set(pX(2.72), Y + .015 + abs(cos(ph + .3)) * .02 * k, pZ(d + .12)); pose(duo.m, ph, k, { ax: [-.34 * lean - .05, 0], az: [-.10, .05], kx: [-.10, 0] }); if (lean > .5) duo.m.arms[0][0].rotation.set(-.42, 0, -.10); pose(duo.w, ph + .3, k * .92, {});
  duo.m.C.rotation.y = sin(ph) * .05 * k; duo.w.C.rotation.y = -sin(ph) * .06 * k; VAL.position.set(pX(1.68), Y + .01, pZ(d - .88 * lean - .05)); VAL.rotation.set(-.66 * lean, 0, 0); VAL.userData.h.visible = true;
}
function preIdle() { preSet(true); preWalk(-5.9, 0, 0, .0); duo.m.H.rotation.y = -.25; duo.w.H.rotation.y = .30; } // prima di partire aspettano dietro l'auto
function preStop() { if (!(S.pre >= 0) && !VAL.visible) return; S.pre = -1; preSet(false); setHood(0); }
function preTick(dt) {
  const o = S.pre, T = S.pre += dt, m = duo.m, w = duo.w, Y = roadY(START); if (o === 0) preSet(true);
  if (T < PT.cut) { const q = T / PT.cut; preWalk(lerp(-5.6, -.7, q), T * 1.85 * PI, ss(0, .12, q), ss(0, .1, q)); m.H.rotation.y = -.15; w.H.rotation.y = .25 * sin(T * 1.2); return; }
  const s = T - PT.cut; if (T >= PT.end) { preStop(); shot = ''; return; } // davanti all'auto: apre, solleva, posa, chiude
  const op = ss(.25, 1.0, s) * (1 - ss(3.35, 3.95, s)); setHood(op); if (s > 3.9 && s - dt <= 3.9) boom(260);
  m.G.position.set(pX(.02), Y + .015, pZ(2.66)); m.G.rotation.set(0, PI, 0); w.G.position.set(pX(1.42), Y + .015, pZ(2.25)); w.G.rotation.set(0, PI * .62, 0);
  const up = ss(1.0, 1.9, s), inn = ss(1.8, 2.6, s), dn = ss(2.55, 3.05, s), hold = up * (1 - ss(2.85, 3.15, s)), lid = ss(3.05, 3.4, s) * (1 - ss(3.95, 4.3, s)), first = ss(.1, .4, s) * (1 - ss(.75, 1.0, s));
  VAL.userData.h.visible = s < .9; const u = lerp(-.42, .0, up), y = lerp(.01, .86, up) + .16 * sin(PI * inn) - .62 * dn - .34 * ss(3.2, 3.75, s), d = lerp(2.52, 2.18, up) - .58 * inn; // appoggiata di piatto dentro il vano
  VAL.position.set(pX(u), Y + y, pZ(d)); VAL.rotation.set(lerp(0, 1.45, ss(1.3, 2.4, s)), 0, 0); VAL.visible = s < 3.85;
  const reach = max(hold, lid), a = lerp(lerp(.12, 1.22, hold + lid * (1 - hold)), .9, first), hi = lid * lerp(.95, .15, ss(3.35, 3.95, s)) + first * lerp(0, .75, ss(.25, 1.0, s)); pose(m, 0, 0, { ax: [a + hi, a + hi], az: [.10 * hold, -.10 * hold], kx: [lerp(.2, .32, reach), lerp(.2, .32, reach)] }); m.G.rotation.x = -.10 * max(hold, lid); m.H.rotation.set(-.22 * max(hold, lid, first), 0, 0); m.C.rotation.y = 0;
  pose(w, 0, 0, { ax: [.06, .25], az: [-.05, .05], kx: [.15, 1.5], kz: [0, -.9] }); w.H.rotation.set(-.08, .10 + sin(s * 1.3) * .06, 0); w.C.rotation.y = 0;
}

// ===================== soste: waffle a Bruges, passeggiata sulla spiaggia a Cadzand =====================
const BWD = Math.round((B.cadzand + 176) / 10) * 10, CZD = BWD - 5, SM = { walk: 1.6, shore: 5.2, back: 9.4, end: 13.6 };
const SOS = [{ d: FRD, end: SO.end, done: false }, { d: CZD, end: SM.end, done: false }];
const nextSos = () => SOS.find(s => !s.done && S.d < s.d);
function sosTick(dt) { if (!(S.so >= 0)) return; if (S.sk === 1) mareTick(dt); else waffleTick(dt); }
function sosStop(done) {
  if (S.so >= 0) { seatG.visible = true; for (const p of [duo.m, duo.w]) { p.G.visible = false; p.G.rotation.set(0, 0, 0); } cones.forEach(c => { c.visible = false; }); fryG.forEach(f => { f.visible = false; }); if (done) SOS[S.sk].done = true; }
  S.so = -1; if (!done) SOS.forEach(s => { s.done = S.d > s.d - .5; });
}
const czX = () => roadX(BWD) + OFF, WALKU = 52, bwY = u => { let h = -9; for (let i = -2; i <= 2; i++) h = max(h, terrain(OFF + u + i * .8, BWD)); return max(h, -.2) + .22; }; // altezza della passerella sopra la sabbia
const sandY = (u, d) => u < WALKU && abs(d - BWD) < 1.3 ? bwY(u) + .03 : terrain(OFF + u, d);
const HUG = [-.62, .62, .55, .35], SHU = 78; // dove si fermano, a due passi dall'acqua
function mareTick(dt) {
  const T = S.so += dt, m = duo.m, w = duo.w, X = czX(), on = T >= SM.walk && T < SM.end - .9; if (T >= SM.end) return sosStop(true);
  if (on !== m.G.visible) { seatG.visible = !on; m.G.visible = w.G.visible = on; } if (!on) return;
  const put = (p, u, d, ry, bob = 0) => { p.G.position.set(X + u, sandY(u, d) + bob, -d); p.G.rotation.set(0, ry, 0); };
  if (T < SM.shore) { const q = (T - SM.walk) / (SM.shore - SM.walk), u = lerp(19.5, 25.2, q), ph = (T - SM.walk) * 1.75 * PI; put(m, u, BWD + .36, -PI / 2, abs(cos(ph)) * .02); put(w, u + .05, BWD - .36, -PI / 2, abs(cos(ph + .25)) * .02); pose(m, ph, 1, { ax: [0, -.05], az: [0, .16] }); pose(w, ph + .25, .92, { ax: [-.05, 0], az: [-.16, 0] }); m.H.rotation.set(0, -.3 * ss(.3, .6, q), 0); w.H.rotation.set(0, .4 * ss(.4, .7, q), 0); m.C.rotation.y = sin(ph) * .05; w.C.rotation.y = -sin(ph) * .06; return; }
  const s = T - SM.shore, q = clamp(s / 3.0, 0, 1), k = 1 - ss(.86, 1, q), ph = s * 1.6 * PI * (q < 1 ? 1 : 0), u = lerp(SHU - 4.1, SHU, 1 - (1 - q) ** 1.25), e = ss(3.9, 5.4, s), D = BWD + 9; // mano nella mano sul bagnasciuga, poi abbracciati
  put(m, u, D + lerp(.34, .235, e), -PI / 2, abs(cos(ph)) * .018 * k); put(w, u + .02, D - lerp(.34, .235, e), -PI / 2, abs(cos(ph + .25)) * .018 * k);
  pose(m, ph, k, { ax: [.02, lerp(-.03, HUG[0], e)], az: [-.06, lerp(.15, HUG[1], e)], kx: [.10, lerp(.12, HUG[2], e)], kz: [0, HUG[3] * e] }); pose(w, ph + .25, k * .92, { ax: [lerp(-.03, .22, e), .04], az: [lerp(-.15, -.05, e), .06], kx: [.12, .12] });
  w.G.rotation.z = .07 * e; m.H.rotation.set(0, lerp(-.10, -.12, e), -.08 * e); w.H.rotation.set(-.02, .16 * e, .28 * e); m.C.rotation.y = w.C.rotation.y = 0;
}

// ===================== Cadzand: dune, passerella, frangiflutti di pali, onde sulla sabbia =====================
function makeFoam(b, c, u0) { // schiuma che va e viene seguendo la pendenza vera della spiaggia
  region(b - 40, c + 40, 700, function* () { const L = c - b + 80, W = 62, g = new THREE.PlaneGeometry(W, L).rotateX(-PI / 2), X = roadX((b + c) / 2);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: skyU.t, nz: skyU.nz, X: { value: X }, lit: { value: new THREE.Color() } }, vertexShader: 'uniform float t;varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=.055*sin(t*.75);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `varying vec3 w;uniform float t,X;uniform sampler2D nz;uniform vec3 lit;void main(){float u=w.x-X,s=clamp((u-286.)/59.,0.,1.);s=s*s*(3.-2.*s);float dep=w.y+.15+3.9*s,n=texture2D(nz,w.xz*.021).r,n2=texture2D(nz,w.xz*.16+vec2(t*.012,0.)).r;
      float edge=smoothstep(.13+n*.10,.0,dep)*smoothstep(-.02,.012,dep),br=0.;for(int i=0;i<3;i++){float c=fract(t*.085+float(i)/3.+n*.42),x=mix(30.,1.5,c);float d=(u-321.-x);br+=smoothstep(1.7,0.,abs(d-.7))*smoothstep(0.,.25,c)*smoothstep(1.,.82,c)*(.5+.5*step(0.,d));}
      float a=clamp(edge*.75+br*.8,0.,1.)*smoothstep(.36,.60,n2+.12*edge);gl_FragColor=vec4(lit*(.85+.3*n2),a*.85);}` });
    const q = new THREE.Mesh(g, m); q.position.set(X + 316 + W / 2, -2.70, -(b + c) / 2); q.renderOrder = 3; q.onBeforeRender = () => { m.uniforms.lit.value.copy(skyU.hor.value).lerp(c1.set(0xffffff), .35).multiplyScalar(lerp(1.0, .12, NIGHT.value)); }; yield; addChunk(new THREE.Group().add(q), b - 40, c + 40, 700); });
}
function makeCadzand() {
  const b = B.cadzand, c = Q.cadzand.c, W = 0xf6f4ee;
  region(b - 20, c + 20, 1400, function* () { for (let d = b - 20; d < c + 20; d += 80) { ribbon(d, min(c + 20, d + 80), 8, [[-4, -.02, 0], [4, -.02, 1]], offAt, 8, MAT.ramp, 1200); for (const s of [-1, 1]) ribbon(d, min(c + 20, d + 80), 8, s > 0 ? [[7, 0, 0], [10.4, 0, 3.4]] : [[-10.4, 0, 0], [-7, 0, 3.4]], offAt, 1, MAT.slab, 900); yield; } });
  one(b - 10, c + 10, 1000, function* (K) { let i = 0; for (let d = b - 4; d < c; d += 13.4) { if (d > b + 122 && d < b + 206) continue; K.push(OFF - 14.5, 0, -(d + 6), PI / 2); house(K, ST.sluis, i % 3 ? 12 : 8, i % 4 === 1 ? 2 : 1, { step: i % 3 === 0, brick: i % 2, fac: i % 2 ? 'fBr' : 'fPl', tint: 0xffffff, awn: pick([0x28486b, 0xe8dfcb, 0]) }); K.pop(); i++; yield; } });
  one(b + 120, b + 208, 1100, function* (K) { // grand hotel bianco sul mare
    K.push(OFF - 17, 0, -(b + 164), PI / 2); K.box('shopNl', 60, 4.2, 15, 0, 0, -7.5, { c: W }); K.box('fPl', 60, 14, 14, 0, 4.2, -7.5, { c: 0xffffff }); K.box('stone', 61, .5, 16, 0, 4, -7.5, { c: W }); K.box('stone', 61, .6, 15.4, 0, 18.2, -7.5, { c: W }); for (const x of [-25, 25]) { K.box('fPl', 10, 17.5, 11, x, 4.2, -5, { c: 0xffffff }); K.ext('slate', [[-6, 0], [6, 0], [0, 5]], 11.6, x, 21.7, -5, { c: 0x9ab0c0 }); } yield;
    for (let f = 0; f < 4; f++) for (let k = 0; k < 9; k++) { const x = -18 + k * 4.5, y = 4.3 + f * 3.5; K.box('plain', 3.2, .12, 1.4, x, y, .1, { c: W }); K.box('steel', 3.2, .05, .05, x, y + 1.0, .75); for (let q = 0; q < 7; q++) K.box('plain', .035, .95, .035, x - 1.5 + q * .5, y + .08, .75, { c: 0x2a5a86 }); } for (let k = 0; k < 6; k++) { const x = -22 + k * 8.8; K.cyl('steel', .06, .05, 6, x, 18.7, -1, 8); K.box('plain', 1.9, .37, .03, x + .97, 24.2, -1, { c: 0xb8232c }); K.box('plain', 1.9, .37, .03, x + .97, 23.83, -1, { c: 0xffffff }); K.box('plain', 1.9, .37, .03, x + .97, 23.46, -1, { c: 0x21468b }); } K.pop(); });
  region(b + 120, b + 208, 700, function* () { const G = new THREE.Group(); panel(signTex([['STRANDHOTEL', .62]], '#f6f4ee', '#1f4a72', 1024, 150), 11, 1.6, OFF + roadX(b + 164) - 16.85 + .15, 19.6, -(b + 164), PI / 2, G); yield; addChunk(G, b + 120, b + 208, 700); });
  region(BWD - 4, BWD + 4, 900, function* () { const K = new Kit(), X = czX(); for (let u = 10.2; u < WALKU; u += .34) { const y = bwY(u), a = Math.atan2(bwY(u + .34) - y, .34); K.box('plain', .30, .06, 2.1, X + u, y - .03, -BWD, { rz: a, c: h2(floor(u * 9), 1, 2) > .5 ? 0xb99c78 : 0xa3866a }); if (floor(u / .34) % 60 === 0) yield; } // assi, pali e corda
    for (const s of [-1, 1]) for (let u = 11; u < WALKU; u += 2.4) { const y = bwY(u), y2 = bwY(u + 2.4), L = hypot(2.4, y2 - y); K.cyl('plain', .055, .05, 1.35, X + u, y - .35, -BWD + s * 1.0, 8, { c: 0x9c8264 }); if (u + 2.4 < WALKU) for (const h of [.92, .5]) K.add('plain', new THREE.CylinderGeometry(.018, .018, L, 6), X + u + 1.2, (y + y2) / 2 + h, -BWD + s * 1.0, { rz: PI / 2 + Math.atan2(y2 - y, 2.4), c: 0xd9cba8 }); } yield; addChunk(yield* K.gen(), BWD - 4, BWD + 4, 900); });
  one(b + 60, c, 900, function* (K) { for (const d0 of [b + 96, BWD - 24, BWD + 34, b + 284]) { for (let i = 0; i < 62; i++) for (const s of [-1, 1]) { const u = 63 + i * 1.02, h = 2.7 - i * .012 + h2(i, s + 3, 7) * .18, y = max(-3.6, terrain(OFF + u, d0) - .4); K.cyl('wood', .15, .13, max(.4, -1.55 + (i < 20 ? .5 : 0) - i * .006 + h2(i, s, 9) * .2 - y + .35), OFF + u, y, -(d0 + s * .8), 7, { c: h2(i, s, 4) > .5 ? 0x9a8c7c : 0x7c7062 }); } yield; } // paalhoofden: le doppie file di pali che entrano in mare
    K.push(OFF + 41, terrain(OFF + 41, b + 226) + 1.0, -(b + 226), -PI / 2); K.box('wood', 15, .25, 11, 0, 0, 0, { c: 0xd8c4aa }); for (const x of [-7, -2.4, 2.4, 7]) for (const z of [-5, 0, 5]) K.cyl('wood', .14, .14, 3.4, x, -3.2, z, 8); K.box('plain', 11, 3.1, 6.4, 0, .25, 1.6, { c: W }); K.box('warm', 9.6, 1.5, .1, 0, 1.2, -1.63); for (let i = -4; i <= 4; i++) K.box('plain', .1, 1.6, .16, i * 1.15, 1.15, -1.66, { c: 0x2a5a86 }); K.box('plain', 12.6, .25, 9, 0, 3.35, .6, { c: 0x2a5a86 }); for (let i = 0; i < 7; i++) K.sph('warm', .07, -5.4 + i * 1.8, 3.2, -3.7, {}, 8, 6); K.pop(); yield; // padiglione sulla duna, con la vetrata verso il mare
    for (const [u, d, q] of [[57, -21, 0xc4483c], [60, -15, 0xf2b52a], [58, 27, 0x2f6a9a], [62, 48, 0xc4483c], [59, 57, 0x3f8a7a]]) { const y = terrain(OFF + u, BWD + d); K.cyl('steel', .035, .03, 2.3, OFF + u, y - .2, -(BWD + d), 8); for (let i = 0; i < 8; i++) K.add('plain', new THREE.ConeGeometry(1.35, .5, 1, 1, true, i * PI / 4, PI / 4), OFF + u, y + 2.05, -(BWD + d), { c: i % 2 ? q : 0xf6efdd }); for (const s of [-1, 1]) { K.box('sail', .62, .05, 1.1, OFF + u + .1, y + .32, -(BWD + d) + s * .8, { c: q }); K.box('sail', .05, .72, 1.1, OFF + u - .28, y + .35, -(BWD + d) + s * .8, { rz: .35, c: q }); } } });
  trees(b - 60, c + 60, 'tuft', Array.from({ length: 640 }, (_, i) => { const u = 14.5 + h2(i, 1, 3) * 31, d = b - 55 + h2(i, 2, 3) * (c - b + 110); return [abs(d - BWD) < 1.7 || abs(d - b - 226) < 9 && u > 32 ? 13.5 : u, d, 1.5 + h2(i, 3, 3) * 1.1, .85, terrain(OFF + (abs(d - BWD) < 1.7 ? 13.5 : u), d) - .05]; }), 340);
  const ps = [[BWD - 38, 66], [BWD - 37, 66.7], [BWD + 24, 70], [BWD + 52, 73], [BWD + 53, 73.4], [BWD - 62, 71], [BWD - 13, 59]]; people(ps.map(([d, u], i) => [d, OFF + u, i * 1.9, terrain(OFF + u, d)])); people(crowd(b + 90, 8.8, 7, 70, .8)); people(crowd(b + 250, 8.8, 6, 60, .8)); people(crowd(b + 165, -8.8, 6, 34, .8));
  makeFoam(b, c); makeFoam(B.breskens, Q.breskens.c); LAMPS.push([CZD + 1, OFF + 8]);
}
