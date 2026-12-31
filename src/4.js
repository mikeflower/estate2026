
// ===================== città =====================
const HALF = 6.4, WALK = 4.2;                                   // mezza strada e marciapiede
function gable(K, mat, w, h, d, x, y, z, along) { // tetto a due falde, colmo lungo x (along) o z
  const a = Math.atan2(h, d / 2), L = hypot(h, d / 2) + .5; K.push(x, y, z, along ? 0 : PI / 2); const W = along ? w : d, D = along ? d : w, a2 = Math.atan2(h, D / 2), L2 = hypot(h, D / 2) + .5;
  for (const s of [-1, 1]) K.box(mat, W + .7, .2, L2, 0, h / 2 - .16, s * D / 4 * 1.03, { rx: s * a2 }); K.ext('plain', [[-D / 2, 0], [D / 2, 0], [0, h - .1]], W, 0, 0, 0, { ry: PI / 2, c: 0xd8ccb4 }); K.pop();
}
function house(K, st, w, floors, o = {}) { // facciata verso +z, base a y 0, davanti a z = 0
  const FH = 3.5, G = 4.2, dep = o.dep || 12, H = G + floors * FH, tint = o.tint || 0xffffff, fac = o.fac || st.fac;
  K.box(fac, w, floors * FH, dep, 0, G, -dep / 2, { c: tint });
  if (st.portico) { // portici torinesi veri, con il passaggio coperto dietro gli archi
    const n = max(2, Math.round(w / 4)), b = w / n; K.arcade('stone', n, b, G, b - 1.1, 2.0, .7, 0, 0, -.35, { c: 0xe6dcc8 }); K.box('shop', w, G, .4, 0, 0, -4.4); K.box('plain', w, .3, 4.4, 0, G - .3, -2.4, { c: 0xe8dfcb }); K.box('slab', w, .06, 4.4, 0, .1, -2.2); for (const s of [-1, 1]) K.box('plain', .3, G, dep - 4.6, s * (w / 2 - .15), 0, -(dep + 4.6) / 2, { c: 0xd9cfba });
    for (let i = 0; i < n; i += 2) K.sph('warm', .16, -w / 2 + b * (i + .5), 3.3, -2.3, {}, 8, 6);
  } else { K.box(st.shop || 'shop', w, G, dep, 0, 0, -dep / 2, { c: tint }); if (o.awn) for (let i = 0; i < w / 4 - .5; i += 2) K.box('plain', 3.2, .08, 1.5, -w / 2 + 2 + i * 4, 3.1, .6, { rx: .35, c: o.awn }); }
  K.box('stone', w + .3, .35, dep + .5, 0, G - .1, -dep / 2 + .05, { c: 0xe9dfca }); K.box('stone', w + .6, .5, dep + 1.1, 0, H - .1, -dep / 2 + .1, { c: 0xe9dfca });
  if (o.step) { // casa fiamminga: frontone a gradoni sulla strada
    const rh = w * .62, n = 5, C = o.brick ? 'brick' : 'plain', cc = o.brick ? tint : new THREE.Color(0xf1ede4).multiply(new THREE.Color(tint)).getHex(), p = [[-w / 2, 0], [w / 2, 0]]; gable(K, 'tile', w - .4, rh - .5, dep, 0, H + .1, -dep / 2 - .2, false);
    for (let i = 0; i < n; i++) { const x = w / 2 * (1 - i / n), y = (i + 1) * rh / n + .25; p.push([x, y], [w / 2 * (1 - (i + 1) / n) + (i === n - 1 ? .45 : 0), y]); } const m = p.slice(2).reverse().map(q => [-q[0], q[1]]); K.ext(C, [...p, ...m], .5, 0, H + .1, -.2, { c: cc });
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) K.box('stone', w / 2 / n + .16, .16, .72, s * w / 2 * (1 - (i + .5) / n), H + (i + 1) * rh / n + .35, -.2); K.box('stone', 1.1, .9, .7, 0, H + rh + .4, -.2); K.box('stone', 1.5, 2, .1, 0, H + .9, .06); K.box('glass', 1.1, 1.6, .1, 0, H + 1.1, .1); K.box('plain', 1.1, .08, .06, 0, H + 1.9, .17); return; }
  if (st.mans) { // tetto alla francese in ardesia con abbaini
    K.ext('slate', [[-dep / 2, 0], [dep / 2, 0], [dep / 2 - 1.2, 3.2], [dep / 2 - 5, 4.6], [-dep / 2 + 5, 4.6], [-dep / 2 + 1.2, 3.2]], w, 0, H + .35, -dep / 2, { ry: PI / 2 });
    const n = floor(w / 4); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * w / n; K.box('stone', 1.5, 2.2, 1.8, x, H + .5, -1.1); K.box('glass', 1.0, 1.5, .06, x, H + .8, -.18); K.ext('slate', [[-.95, 0], [.95, 0], [0, .7]], 2, x, H + 2.7, -1.1); }
  } else gable(K, o.roof || st.roof, w, st.rh, dep, 0, H + .35, -dep / 2, true);
  for (const s of [-.3, .34]) { K.box('brick', 1.1, 2.6, .7, s * w, H + 1.6, -dep / 2 + s * 4); for (const q of [-.3, .3]) K.cyl('tile', .13, .11, .5, s * w + q, H + 4.2, -dep / 2 + s * 4, 8); }
}
const ST = {
  torino: { fac: 'fTo', portico: 1, roof: 'tile', rh: 3, fl: [4, 5], tint: [0xffffff, 0xf4e2bd, 0xf0cfa0, 0xf6e9d2, 0xe9d3b4] },
  digione: { fac: 'fDi', roof: 'tile', rh: 4.6, fl: [2, 3], tint: [0xffffff, 0xf6ecd8, 0xf2e6d0] },
  dinant: { fac: 'fPl', roof: 'slate', rh: 4.4, fl: [2, 3], tint: [0xffffff, 0xf2d9b4, 0xd9b8a4, 0xc9d4da, 0xe8cf9a], alt: 'fBr' },
  ieper: { fac: 'fBr', roof: 'tile', rh: 5, fl: [2, 2], tint: [0xffffff, 0xf4d8b8, 0xf0c8a4, 0xe8d0b8], alt: 'fBr', step: .6, shop: 'shopNl' },
  leuven: { fac: 'fPl', roof: 'slate', rh: 5, fl: [2, 3], tint: [0xffffff, 0xf4e8cc, 0xe6dcc8, 0xdfe2e0], alt: 'fBr', step: .4, shop: 'shopNl' },
  bruxelles: { fac: 'fPl', roof: 'slate', rh: 5, fl: [3, 4], tint: [0xffffff, 0xf6ecd4, 0xece4d2, 0xe2ddd0], alt: 'fBr', step: .25 },
  bruges: { fac: 'fPl', roof: 'tile', rh: 5, fl: [2, 2], tint: [0xffffff, 0xf0c890, 0xd98a68, 0xc9d8cc, 0xf2e4b8, 0xb8524a], alt: 'fBr', step: .8, shop: 'shopNl' },
  sluis: { fac: 'fBr', roof: 'tile', rh: 5, fl: [1, 2], tint: [0xffffff, 0xf0d0b0, 0xe0c8b8], alt: 'fPl', step: .3, shop: 'shopNl' },
  gent: { fac: 'fBr', roof: 'tile', rh: 5, fl: [2, 3], tint: [0xffffff, 0xf0d4b4, 0xe4d8c8, 0xf2e4c4], alt: 'fPl', step: .65, shop: 'shopNl', trees: 0 },
  nancy: { fac: 'fNa', mans: 1, trees: 1, roof: 'slate', rh: 4, fl: [2, 3], tint: [0xffffff, 0xfaf0dc, 0xf3e6cc] }
};
const LAMPS = []; // lampioni delle città che si attraversano all'alba, di sera e di notte
function waterGlow(d0, d1, u0, u1, face, mode = 0) { // luci riflesse sull'acqua: il raggio riflesso incontra le facciate e i lampioni della riva
  region(d0, d1, 700, function* () { const g = new THREE.Group(), geo = new THREE.PlaneGeometry(abs(u1 - u0) - .8, d1 - d0 - .8).rotateX(-PI / 2);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { fw: FW.col, nz: skyU.nz, t: skyU.t, k: EVE, nt: NIGHT, X: { value: roadX((d0 + d1) / 2) + OFF + face }, md: { value: mode } },
      vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `varying vec3 w;uniform sampler2D nz;uniform float t,k,nt,X,md;uniform vec3 fw;float n(vec2 p){return texture2D(nz,p).r-.5;}
      vec3 facade(vec2 q){ if(q.y<0.)return vec3(0.); vec3 c=vec3(0.); if(md>.5){c=vec3(1.,.55,.22)*.42*nt*smoothstep(24.,4.,q.y);} else if(q.y<13.){vec2 g=vec2(q.x/3.,q.y/3.4),i=floor(g),f=fract(g);float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453);float w=smoothstep(.22,.34,f.x)*smoothstep(.8,.68,f.x)*smoothstep(.12,.3,f.y)*smoothstep(.95,.8,f.y);c+=mix(vec3(1.,.36,.09),vec3(1.,.52,.18),fract(h*7.3))*w*(i.y<1.?1.:step(h,.55))*1.1;}
        float z=abs(fract(q.x/22.)-.5)*22.;c+=vec3(1.,.45,.13)*4.5*exp(-z*z*1.6)*exp(-pow(q.y-4.6,2.)*.16);return c;}
      void main(){vec3 v=normalize(w-cameraPosition),s=vec3(0.);float F=.06+.94*pow(1.-abs(v.y),4.);for(int i=0;i<9;i++){float a=float(i);vec2 p=w.xz*(.05+.013*a);vec3 N=normalize(vec3(n(p+vec2(t*.013,a*.37))*.36,1.,n(p*1.7+vec2(a*.21,-t*.017))*.07));vec3 r=reflect(v,N);float h=(X-w.x)/r.x;if(h>0.)s+=facade(vec2(w.z+r.z*h,w.y+r.y*h));s+=fw*2.2*smoothstep(.16,.42,r.y);}gl_FragColor=vec4(s/9.*F*2.1*k,1.);}` });
    const q = new THREE.Mesh(geo, m); q.position.set(roadX((d0 + d1) / 2) + OFF + (u0 + u1) / 2, -1.58, -(d0 + d1) / 2); q.renderOrder = 2; q.onBeforeRender = () => {}; g.add(q); yield; addChunk(g, d0, d1, 700); });
}
function street(d0, d1, st, gaps, o) { if (['torino', 'leuven', 'bruges', 'sluis', 'gent'].includes(st)) bruggeLights(d0, d1, gaps); region(d0, d1, 1250, () => streetG(d0, d1, st, gaps, o)); }
function* streetG(d0, d1, st, gaps, { near = 900, back = {}, lawn } = {}) {
  const S = ST[st], X = d => roadX(d) + OFF;
  for (let d = d0; d < d1; d += 50) { const e = min(d1, d + 50);
    ribbon(d, e, 25, [[-HALF, .0, 0], [HALF, .0, HALF * 2]], () => OFF, 1, MAT.pave, 1000);
    for (const s of [-1, 1]) ribbon(d, e, 25, s < 0 ? [[-HALF - WALK - .3, .15, 0], [-HALF - .25, .15, 4.2], [-HALF, .15, 4.5], [-HALF, 0, 4.7]] : [[HALF, 0, 0], [HALF, .15, .2], [HALF + .25, .15, .5], [HALF + WALK + .3, .15, 4.7]], () => OFF, 1, MAT.slab, 1000); }
  yield; let K = new Kit(), dA = d0; const flush = function* (d, f) { if (d - dA > 90 || f) { if (Object.keys(K.b).length) addChunk(yield* K.gen(), dA, d, near); K = new Kit(); dA = d; } };
  const spots = [], blocked = (s, a, b) => gaps.some(g => (g[0] === 0 || g[0] === s) && b > g[1] && a < g[2]);
  for (const s of [-1, 1]) { K = new Kit(); dA = d0; let d = d0; while (d < d1 - 8) { const fz = rnd() < (S.step || 0); let w = fz ? pick([8, 8, 12]) : 4 * floor(rr(3, 6)); if (blocked(s, d, d + w) && !(HOTD.some(h => abs(h - d) < 40) && [12, 8, 4].some(q => !blocked(s, d, d + q) && (w = q)))) { d += 2; yield* flush(d); dA = min(dA, d); continue; }
      K.push(X(d) + s * (HALF + WALK), 0, -(d + w / 2), -s * PI / 2); const o = { tint: pick(S.tint) }; if (st !== 'torino') o.awn = pick([0x7a1f24, 0x1f4a3c, 0xe8dfcb, 0x28486b, 0]); if (st === 'digione') { const q = rnd(); if (q < .34) { o.fac = 'fTi'; o.tint = pick([0xffffff, 0xf4dcc0, 0xe8e6d6]); } else if (q < .5) o.roof = 'poly'; else if (q < .65) o.roof = 'slate'; } if (S.alt && rnd() < .42) o.fac = S.alt; if ((o.fac || S.fac) === 'fBr') o.tint = pick([0xffffff, 0xf4d8b8, 0xf0c8a4, 0xe4cfc4]); if (fz) { o.step = 1; o.brick = (o.fac || S.fac) === 'fBr'; } house(K, S, w, floor(rr(S.fl[0], S.fl[1] + 1)), o); K.pop(); d += w; yield* flush(d); } yield* flush(d1, 1); }
  // isolati retrostanti
  K = new Kit(); dA = d0; for (let d = d0 - 20; d < d1 + 20; d += 26) { for (const s of [-1, 1]) for (const u of [34, 58, 84, 112]) { if (rnd() < .16 || (s < 0 && u > 90) || u > (back[s] ?? 999)) continue; if (gaps.some(g => (g[0] === 0 || g[0] === s) && d + 13 > g[1] - 4 && d - 13 < g[2] + 4 && u < (g[3] || 0))) continue; const w = rr(16, 24), fl = floor(rr(S.fl[0], S.fl[1] + 1.4)), H = fl * 3.5 + 3.5; K.push(X(d) + s * (u + rr(-3, 3)), 0, -d, pick([0, PI / 2])); K.box(S.fac, w, H, 13, 0, 0, 0, { c: S.fac === 'fBr' ? 0xffffff : pick(S.tint) }); gable(K, st === 'digione' && rnd() < .2 ? 'poly' : S.roof, w, S.rh + .6, 13, 0, H, 0, true); K.box('brick', 1, 3.2, .8, w * .3, H + 1.6, 1.5); K.pop(); } yield* flush(d + 26); } yield* flush(d1 + 20, 1);
  // lampioni, alberi, auto in sosta, fioriere
  K = new Kit(); dA = d0; const T = []; for (let d = d0 + 8; d < d1; d += 22) { for (const s of [-1, 1]) { if (blocked(s, d - 1, d + 1)) continue; K.push(X(d) + s * (HALF + .75), .15, -d, -s * PI / 2); K.cyl('iron', .11, .07, .9, 0, 0, 0, 10); K.cyl('iron', .05, .04, 3.4, 0, .9, 0, 10); K.sph('warm', .2, 0, 4.62, 0, { sy: 1.2 }, 12, 10); K.cyl('iron', .24, .05, .22, 0, 4.82, 0, 10); K.cyl('iron', .08, .2, .16, 0, 4.26, 0, 10); K.pop(); } yield* flush(d); } yield* flush(d1, 1);
  for (let d = d0 + 14; d < d1 - 10; d += 6.4) for (const s of [-1, 1]) if (!blocked(s, d - 12, d + 12) && !gaps.some(g => g[0] === 0 && d > g[1] - 22 && d < g[2] + 22) && !SIGHTS.some(q => q.side === -s && !q.road && abs(q.d - d) < 42) && !HOTD.some(h => abs(h - d) < 17) && rnd() < .55) spots.push([d, OFF + s * (HALF - 1.05), s > 0 ? 0 : PI]);
  parked(spots); if (st !== 'digione') { for (let d = d0 + 19; d < d1; d += 22) for (const s of [-1, 1]) if (!blocked(s, d - 3, d + 3) && S.trees) T.push([X(d) + s * (HALF + 1), .1, -d, .62, .85]); const g = new THREE.Group(); scatter('plane', T, g); addChunk(g, d0, d1, 700); }
}
function bruggeLights(d0, d1, gaps) { // aloni e chiazze di luce sotto i lampioni
  const L = []; for (let d = d0 + 8; d < d1; d += 22) for (const s of [-1, 1]) if (!gaps.some(g => (g[0] === 0 || g[0] === s) && d + 1 > g[1] && d - 1 < g[2]) || s > 0 && d0 > Q.bruges2.a && d > B.bruges2 + 72 && d < B.bruges2 + 260) L.push([d, OFF + s * (HALF + .75)]);
  LAMPS.push(...L); region(d0, d1, 900, function* () { const g = new THREE.Group(), c = mkC(128, 128), x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.25, '#8a8a8a'); q.addColorStop(.6, '#262626'); q.addColorStop(1, '#000'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c);
    const pm = new THREE.MeshBasicMaterial({ map: t, color: 0xff9a45, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(13, 13).rotateX(-PI / 2), pm, L.length); L.forEach(([d, u], i) => im.setMatrixAt(i, _m.makeTranslation(roadX(d) + u, .19, -d))); im.frustumCulled = false; im.renderOrder = 3; im.onBeforeRender = () => { pm.opacity = EVE.value * .62; }; g.add(im);
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap(([d, u]) => [roadX(d) + u, 4.75, -d]), 3)); const hm = new THREE.PointsMaterial({ map: t, color: 0xffa050, size: 3.8, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }), P = new THREE.Points(G, hm); P.frustumCulled = false; P.renderOrder = 4; P.onBeforeRender = () => { hm.opacity = EVE.value * .75; }; g.add(P); yield; addChunk(g, d0, d1, 900); });
}
// passanti
function people(list) { const D = list.map(p => p[0]); region(min(...D), max(...D), 420, () => peopleG(list)); }
function* peopleG(list) { const K = new Kit(), sk = [0xd9a07c, 0xc98f6a, 0x8a5a3c, 0xe6b896], cl = [0xc4483c, 0x2f5f8a, 0xe8e2d2, 0x3c4a3a, 0xd9a13c, 0x23262c, 0x8a9fb4, 0xb86a8a], lg = [0x2a3448, 0x4a4a4c, 0xc9b896, 0x1d1f24];
  list.forEach(([d, u, ry, gy]) => { const c = pick(cl), l = pick(lg), s = pick(sk), h = rr(.92, 1.06), st = rr(.1, .3); K.push(roadX(d) + u, gy ?? .03 + (abs(u - OFF) > HALF ? .12 : 0), -d, ry, h);
    for (const q of [-1, 1]) { K.cyl('plain', .055, .085, .86, q * .09, .04, q * st * .35, 8, { rx: -q * st, c: l }); K.box('plain', .1, .08, .26, q * .09, 0, q * st * .9 + .05, { c: 0x2b2420 }); K.cyl('plain', .038, .05, .58, q * .235, .84, -q * st * .3, 8, { rx: q * st * 1.2, rz: q * .08, c }); K.sph('plain', .045, q * .26, .82, -q * st * .6, { c: s }, 8, 6); }
    K.lathe('plain', [[0, .84], [.15, .85], [.15, 1], [.185, 1.3], [.17, 1.42], [.06, 1.48], [.05, 1.54]], 0, 0, 0, 14, { sz: .66, c }); K.sph('plain', .105, 0, 1.63, 0, { sy: 1.2, c: s }, 12, 10); K.sph('plain', .112, 0, 1.665, -.018, { sy: 1.1, c: pick([0x2a1a10, 0x6a4424, 0x15110e, 0xb08a50, 0x999590]) }, 12, 10); K.pop(); });
  yield; const ds = list.map(p => p[0]); addChunk(yield* K.gen(), min(...ds), max(...ds), 260); }
const crowd = (d, u, n, rd, ru) => Array.from({ length: n }, () => [d + rr(-rd, rd), OFF + u + rr(-ru, ru), rr(0, 6.28)]);
function plaza(K, d0, d1, u0, u1, mat = 'slab') { K.box(mat, u1 - u0, .5, d1 - d0, (u0 + u1) / 2, -.36, -(d0 + d1) / 2); }
function fountain(K, x, z, r) { K.lathe('stone', [[r, 0], [r, .55], [r - .1, .62], [r - .35, .62], [r - .4, .3], [0, .3]], x, .1, z, 40); K.lathe('stone', [[.5, 0], [.3, .5], [.25, 1.3], [r * .4, 1.6], [r * .42, 1.72], [r * .36, 1.72], [.15, 1.55], [.12, 2.3]], x, .3, z, 28); jets.push([K.top.clone().multiply(new THREE.Matrix4().makeTranslation(x, 0, z)), r]); }
const jets = [];
function finishJets(d0, d1) { // zampilli: goccioline mosse nello shader
  const pos = [], ph = [], v = new THREE.Vector3(); jets.forEach(([m, r]) => { for (let i = 0; i < 420; i++) { v.set(0, 2.4, 0).applyMatrix4(m); pos.push(v.x, v.y, v.z); ph.push(rnd() * 6.283, rnd(), r * rr(.25, .62), i % 3 ? 1 : 1.9); } });
  jets.length = 0; if (!pos.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 4));
  const jetPts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: skyU.t }, vertexShader: 'attribute vec4 ph;uniform float t;varying float a;void main(){float k=fract(t*.62+ph.y);vec3 p=position;p.xz+=vec2(cos(ph.x),sin(ph.x))*ph.z*k;p.y+=ph.w*2.6*k*(1.-k)*2.-k*k*1.9;a=.75*(1.-k*.6);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=min(26.,46./-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.05),a*smoothstep(.5,.1,d));}' })); jetPts.frustumCulled = false; addChunk(new THREE.Group().add(jetPts), d0, d1, 400);
}

// ===================== monumenti (facciata verso +z del gruppo) =====================
function mole(K) { // Mole Antonelliana: base, cupola quadrata, tempietto, guglia
  K.box('stone', 38, 1.6, 38, 0, 0, 0); K.box('ashlar', 30, 15, 30, 0, 1.6, 0); K.box('stone', 31.6, 1, 31.6, 0, 16.6, 0);
  for (let i = 0; i < 8; i++) K.column('stone', .72, 11.4, -11.2 + i * 3.2, 1.6, 18.4); K.box('stone', 26, 1.9, 5, 0, 13, 17); K.pediment('stone', 26, 4.4, 5, 0, 14.9, 17); for (let i = 0; i < 5; i++) K.box('stone', 28 + i * 1.2, .32, 4 + i * 1.1, 0, 1.3 - i * .32, 20 + i * .3);
  for (let i = 0; i < 6; i++) for (const r of [0, 1, 2, 3]) { K.push(0, 0, 0, r * PI / 2); K.ext('stone', new THREE.Shape(archHole(0, 0, 2.2, 3.2).getPoints(10)), .2, -10 + i * 4, 4, 15.02, { c: 0x5a5650 }); K.ext('glass', new THREE.Shape(archHole(0, 0, 1.8, 3).getPoints(10)), .3, -10 + i * 4, 4.1, 15.02); K.pop(); }
  K.box('ashlar', 25, 6, 25, 0, 17.6, 0); for (const r of [0, 1, 2, 3]) { K.push(0, 0, 0, r * PI / 2); for (let i = 0; i < 13; i++) K.column('stone', .36, 6.2, -12.6 + i * 2.1, 17.6, 13.6, {}, 10); K.box('stone', 28.6, 1, 2.6, 0, 23.8, 13.1); K.balustrade('stone', 27, 0, 24.8, 13.9); K.pop(); }
  // cupola a pianta quadrata con le costole
  const hw = t => 12.4 * max(0, 1 - t) ** .56 + 2.7, N = 26, pos = [], uv = [], idx = [], H = 30, y0 = 24.8; for (let f = 0; f < 4; f++) for (let i = 0; i <= N; i++) for (const s of [-1, 1]) { const t = i / N, w = hw(t), a = f * PI / 2, x = s * w, z = w; pos.push(x * cos(a) + z * sin(a), y0 + t * H, -x * sin(a) + z * cos(a)); uv.push(x, t * H); }
  for (let f = 0; f < 4; f++) for (let i = 0; i < N; i++) { const a = f * (N + 1) * 2 + i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); K.add('slate', g, 0, 0, 0, { c: 0xc2c8c6 });
  for (let f = 0; f < 4; f++) { K.push(0, 0, 0, f * PI / 2); for (const u of [-1, -.6, -.2, .2, .6, 1]) for (let i = 0; i < 14; i++) { const t = (i + .5) / 14, w = hw(t), w2 = hw(t + .036), w0 = hw(t - .036), dx = u * (w2 - w0), dz = w2 - w0, dy = H / 14; K.box('stone', abs(u) === 1 ? .55 : .26, hypot(dy, dz) * 1.06, .4, u * w, y0 + t * H - dy / 2, w + .02, { rx: Math.atan2(dz, dy), rz: -Math.atan2(dx, dy) }); } for (const t of [.12, .32, .52]) for (const u of [-.4, 0, .4]) { K.cyl('stone', .85, .85, .3, u * hw(t), y0 + t * H - .1, hw(t) + .1, 18, { rx: PI / 2 - .3 }); K.cyl('glass', .6, .6, .4, u * hw(t), y0 + t * H - .1, hw(t) + .14, 18, { rx: PI / 2 - .3 }); } K.pop(); }
  for (const [y, w, h] of [[54.8, 3.6, 6], [62, 2.9, 5.2]]) { K.box('stone', w * 2 + 1.2, .7, w * 2 + 1.2, 0, y, 0); K.box('ashlar', w * 1.2, h, w * 1.2, 0, y + .6, 0); for (const r of [0, 1, 2, 3]) { K.push(0, 0, 0, r * PI / 2); for (let i = 0; i < 5; i++) K.column('stone', .24, h, -w + i * w / 2, y + .7, w, {}, 8); K.pop(); } K.box('stone', w * 2 + 1, .6, w * 2 + 1, 0, y + h + .6, 0); }
  const sp = [[3, 0], [2.7, .6], [2.0, .9]]; for (let i = 0; i < 11; i++) { const t = i / 11, r = 1.9 * (1 - t) ** 1.1 + .16, y = 1 + i * 3.0; sp.push([r, y], [r * .86, y + 2.5], [r * 1.35, y + 2.7], [r * 1.35, y + 2.9]); } sp.push([.14, 34], [.06, 41]); K.lathe('stone', sp, 0, 67.6, 0, 16); K.sph('gold', .5, 0, 104.4, 0); for (let i = 0; i < 6; i++) K.box('gold', .12, 2.6, .12, 0, 107.6, 0, { rz: i * PI / 6 }); K.cyl('gold', .06, .06, 5, 0, 104, 0, 8);
}
function madama(K) { // Palazzo Madama: facciata barocca di Juvarra, dietro il castello medievale in mattoni
  K.box('brick', 40, 20, 26, 0, 0, -20); for (const s of [-1, 1]) { K.cyl('brick', 5.2, 5.2, 27, s * 19, 0, -31, 16); K.cyl('brick', 5.7, 5.7, 1.6, s * 19, 27, -31, 16); for (let i = 0; i < 12; i++) K.box('brick', 1.2, 1.4, .7, s * 19 + cos(i * PI / 6) * 5.3, 28.6, -31 + sin(i * PI / 6) * 5.3, { ry: -i * PI / 6 + PI / 2 }); } gable(K, 'tile', 40, 4, 26, 0, 20, -20, true);
  K.box('ashlar', 42, 20, 7, 0, 0, -3.5); K.box('stone', 42.6, 5.4, 7.4, 0, 0, -3.5); K.box('stone', 43.4, .7, 8, 0, 5.4, -3.4); K.box('stone', 43.6, 1.6, 8.2, 0, 17, -3.4); K.box('stone', 44.4, .6, 9, 0, 18.6, -3.2); K.balustrade('stone', 42, 0, 20, .4);
  K.box('ashlar', 17, 19, 2, 0, 0, .8); K.box('stone', 18.4, .7, 3.4, 0, 18.6, 1);
  for (let i = 0; i < 9; i++) { const x = -18 + i * 4.5, c = abs(i - 4) < 2; const z = c ? 1.8 : 0; const ow = 2.5; K.ext('stone', new THREE.Shape(archHole(0, 0, ow + .8, 6.9).getPoints(12)), .5, x, 7, z + .05); K.ext('glass', new THREE.Shape(archHole(0, 0, ow, 6.6).getPoints(12)), .4, x, 7.1, z + .2); for (let k = 1; k < 5; k++) K.box('plain', ow, .09, .08, x, 7 + k * 1.5, z + .44); for (const q of [-.42, .42]) K.box('plain', .09, 7.4, .08, x + q, 7.1, z + .44); K.box('stone', 3.4, .4, .8, x, 15.6, z + .3); K.ext('stone', [[-1.7, 0], [1.7, 0], [0, .9]], .6, x, 16, z + .3); if (c || i % 2 === 0) { K.ext('dark', new THREE.Shape(archHole(0, 0, 2, 2.6).getPoints(12)), .3, x, .4, z + .16); } else K.box('glass', 1.8, 2.4, .2, x, 1.6, .2); }
  for (const x of [-6.9, -2.3, 2.3, 6.9]) K.column('stone', .62, 11, x, 6.1, 2.6); for (const x of [-20.4, -15.8, -11.3, 11.3, 15.8, 20.4]) { K.box('stone', 1.1, 10.4, .5, x, 6.1, .2); K.box('stone', 1.4, .8, .7, x, 16.2, .25); }
  for (const x of [-20, -13.4, -6.9, -2.3, 2.3, 6.9, 13.4, 20]) { K.box('stone', 1.1, 1.1, 1.1, x, 20, .4 + (abs(x) < 8 ? 1.2 : 0)); if (x % 2 && abs(x) !== 13.4) K.statue('stone', 1.6, x, 21.1, .4 + (abs(x) < 8 ? 1.2 : 0)); else K.lathe('stone', [[.2, 0], [.5, .5], [.55, 1], [.25, 1.4], [.35, 1.6], [0, 2]], x, 21.1, .4, 12); }
}
function granMadre(K) { // Gran Madre di Dio: tempio con pronao e cupola
  for (let i = 0; i < 14; i++) K.box('stone', 19 + (i > 11 ? 0 : 0), .32, 13 - i * .62, 0, i * .32, 21.5 - i * .31); K.cyl('ashlar', 16.4, 16.4, 4.6, 0, 0, 0, 48); K.box('ashlar', 20, 4.5, 14, 0, 0, 11);
  K.cyl('ashlar', 14, 14, 13, 0, 4.5, 0, 48); K.cyl('stone', 14.7, 14.7, 1, 0, 17.5, 0, 48); K.cyl('stone', 14.4, 14.4, .5, 0, 11, 0, 48); for (let i = 0; i < 4; i++) K.cyl('stone', 14 - i * 1.0, 13.5 - i * 1.0, .75, 0, 18.5 + i * .75, 0, 48);
  K.add('copper', new THREE.SphereGeometry(10.4, 48, 20, 0, PI * 2, 0, PI / 2), 0, 21, 0, { sy: .78, c: 0xb8c4bc }); K.cyl('stone', 2.2, 2.2, 2.6, 0, 28.6, 0, 20); K.add('copper', new THREE.SphereGeometry(2.3, 20, 10, 0, PI * 2, 0, PI / 2), 0, 31.2, 0); K.cyl('gold', .07, .07, 2, 0, 33, 0, 8); K.box('gold', .9, .13, .13, 0, 34.2, 0);
  K.box('ashlar', 17, 11, 8, 0, 4.5, 11); for (let i = 0; i < 6; i++) K.column('stone', .82, 10.6, -7.6 + i * 3.04, 4.5, 17.6); for (const x of [-7.6, 7.6]) K.column('stone', .82, 10.6, x, 4.5, 14.6); K.box('stone', 18, 2, 11, 0, 15.1, 13.4); K.pediment('stone', 18, 4, 11, 0, 17.1, 13.4); K.box('dark', 3, 6, .3, 0, 4.6, 15.1);
  for (const s of [-1, 1]) { K.box('stone', 3.2, 4.4, 3.6, s * 11.8, 0, 20.5); K.statue('stone', 3, s * 11.8, 4.4, 20.4); } K.statue('stone', 3.4, 0, 0, 28); K.box('stone', 2, .01, 2, 0, 0, 28);
}
function bard(K) { // Forte di Bard: corpi di fortezza a gradoni sulla rocca
  const t = 0xc9c0ae, blk = (w, h, d, x, y, z) => { K.box('ashlar', w, h + 14, d, x, y - 14, z, { c: t }); K.box('stone', w + .6, .5, d + .6, x, y + h - .8, z); K.ext('slate', [[-d / 2 - .4, 0], [d / 2 + .4, 0], [0, 3.6]], w + .8, x, y + h - .3, z, { ry: PI / 2 }); for (let i = 0; i < w / 4 - .5; i++) for (let k = 0; k < floor(h / 4); k++) K.box('dark', 1.1, 1.7, .3, x - w / 2 + 2 + i * 4, y + 1.2 + k * 4, z + d / 2 + .02); };
  blk(58, 13, 13, 4, 14, -8); blk(40, 10, 11, -14, 3, 8); blk(30, 9, 10, 20, -6, 18); blk(26, 9, 10, -30, -14, 24); K.cyl('ashlar', 6, 5.4, 34, 34, -6, -2, 18, { c: t }); K.cyl('stone', 6, 6, 1, 34, 27, -2, 18); K.box('ashlar', 74, 16, 2, 0, -16, 26, { c: t, rx: -.08 }); K.box('iron', .14, 9, .14, 4, 30, -8); K.box('plain', 3, 1.8, .06, 5.6, 36.6, -8, { c: 0x2f8f4a });
}
function guillaume(K) { // Porte Guillaume: arco neoclassico a un fornice
  const hole = archHole(0, -.2, 6, 5.6); K.ext('ashlar', [[-6.6, -.2], [6.6, -.2], [6.6, 12], [-6.6, 12]], 5, 0, 0, 0, {}, [hole]); K.box('stone', 14.6, .7, 6.2, 0, 11.4, 0); K.box('stone', 14, .5, 5.7, 0, 9.7, 0); K.box('ashlar', 12, 2.4, 4.6, 0, 12.1, 0); K.box('stone', 13, .5, 5.3, 0, 14.4, 0);
  for (const f of [0, PI]) { K.push(0, 0, 0, f); for (const s of [-1, 1]) { for (const x of [3.9, 5.9]) K.box('stone', .95, 9.6, .5, s * x, 0, 2.6); K.box('stone', 1.2, 1, .4, s * 4.9, 7.6, 2.55); } for (let i = 0; i < 9; i++) { const a = PI * (i + .5) / 9; K.box('stone', .95, 1.1, .5, cos(a) * 3.5, 5.6 - .55 + sin(a) * 3.5, 2.55, { rz: a - PI / 2 }); } K.box('stone', 5.6, 1.4, .25, 0, 12.6, 2.4); K.pop(); }
}
function notreDame(K) { // Notre-Dame di Digione: tre portali, due file di colonnine e i doccioni
  const W = 27, D = 5; K.arcade('ashlar', 3, 9, 13, 6, 5.4, D, 0, 0, 0); K.box('dark', W, 13, .4, 0, 0, -D / 2 - 2); for (const x of [-9, 0, 9]) { K.box('wood', 4.4, 6.2, .3, x, 0, -D / 2 - 1.6); for (let i = 1; i < 4; i++) K.ext('stone', (() => { const s = new THREE.Shape(archHole(0, 0, 6 + .7 - i * .75, 5.4).getPoints(14)); s.holes.push(archHole(0, .01, 6 - .1 - i * .75, 5.4)); return s; })(), .5, x, 0, D / 2 - .2 - i * 1.1); }
  for (const [y, h] of [[14.2, 5.6], [21.4, 5.6]]) { K.box('stone', W + .6, 1.2, D + .8, 0, y - 1.2, 0); K.box('ashlar', W, h + .9, D - 2.4, 0, y, -1, { c: 0xb5ac9a }); K.arcade('stone', 19, W / 19, 1.6, .95, .5, 1.1, 0, y + h - 1.1, D / 2 - .7); for (let i = 0; i <= 19; i++) K.column('stone', .13, h - 1.1, -W / 2 + i * W / 19, y, D / 2 - .7, {}, 8); K.box('stone', W + .4, 1.1, D, 0, y + h + .4, 0); }
  K.box('stone', W + .7, 1.1, D + .8, 0, 28, 0); for (const y of [13.6, 20.8, 27.9]) for (let i = 0; i < 17; i++) { const x = -W / 2 + .8 + i * (W - 1.6) / 16; K.push(x, y, D / 2 + .3); K.box('stone', .32, .4, 1.5, 0, 0, .6, { rx: -.1 }); K.sph('stone', .27, 0, .34, 1.4, { sz: 1.4 }, 8, 6); for (const s of [-1, 1]) K.box('stone', .07, .28, .1, s * .16, .5, 1.25); K.pop(); }
  for (const s of [-1, 1]) { K.cyl('ashlar', 1.7, 1.7, 31, s * 13.9, 0, 0, 12); K.cyl('slate', 2.1, .05, 6, s * 13.9, 31, 0, 12); }
  K.push(13.9, 0, 1); K.box('iron', .16, 5.5, .16, -1.2, 29, 2); K.box('iron', .16, 5.5, .16, 1.2, 29, 2); K.box('iron', 2.6, .16, .16, 0, 34.4, 2); K.sph('bronze', .95, 0, 32.9, 2, { sy: .9 }); K.cyl('bronze', 1.15, .7, .9, 0, 31.5, 2, 18); K.statue('bronze', 1.35, -1.9, 31, 2, 1.2); K.statue('bronze', 1.35, 1.9, 31, 2, -1.2); K.cyl('plain', 1.5, 1.5, .2, 0, 26.6, 2, 32, { rx: PI / 2 }); K.cyl('gold', 1.6, 1.6, .12, 0, 26.6, 1.9, 32, { rx: PI / 2 }); K.box('iron', .1, 1.1, .1, 0, 26.7, 2.15); K.box('iron', .8, .1, .1, .35, 26.65, 2.15); K.pop();
  K.box('ashlar', 13, 18, 40, 0, 0, -24); gable(K, 'poly', 13, 8, 40, 0, 18, -24, false); K.box('ashlar', 25, 9, 38, 0, 0, -24); K.box('ashlar', 9, 32, 9, 0, 0, -36); K.cyl('slate', 6.4, .1, 17, 0, 32, -36, 4, { ry: PI / 4 }); for (const s of [-1, 1]) for (const r of [-1, 1]) K.cyl('slate', 1, .05, 6, s * 4.3, 32, -36 + r * 4.3, 8);
}
function ducs(K) { // Palazzo dei Duchi di Borgogna con la torre di Filippo il Buono
  const wing = (x, z, w, dep, ry, fl) => { K.push(x, 0, z, ry); const H = fl * 5.6; K.box('ashlar', w, H, dep, 0, 0, -dep / 2); const n = Math.round(w / 4.4), b = w / n; for (let f = 0; f < fl; f++) for (let i = 0; i < n; i++) { const X = -w / 2 + (i + .5) * b, y = 1.0 + f * 5.6; K.box('stone', 2.5, 4.3, .3, X, y - .2, .1); K.box('glass', 1.8, 3.7, .2, X, y, .2); for (let k = 1; k < 5; k++) K.box('plain', 1.8, .07, .06, X, y + k * .74, .32); K.box('plain', .08, 3.7, .06, X, y, .32); if (f) K.box('stone', 2.8, .35, .7, X, y + 4.1, .25); }
    for (let i = 0; i <= n; i++) K.box('stone', .7, H, .35, -w / 2 + i * b, 0, .12); for (let f = 1; f <= fl; f++) K.box('stone', w + .5, .55, dep + .7, 0, f * 5.6 - .3, -dep / 2 + .1); K.balustrade('stone', w, 0, H + .2, .1); K.ext('slate', [[-dep / 2, 0], [dep / 2, 0], [dep / 2 - 2, 4.4], [0, 6.4], [-dep / 2 + 2, 4.4]], w, 0, H + .2, -dep / 2, { ry: PI / 2 }); for (let i = 1; i < n; i += 2) { const X = -w / 2 + (i + .5) * b; K.box('stone', 1.7, 2.4, 2, X, H + .9, -1.4); K.box('glass', 1.1, 1.6, .1, X, H + 1.2, -.38); K.ext('stone', [[-1.1, 0], [1.1, 0], [0, .8]], 2.1, X, H + 3.3, -1.4); } K.pop(); };
  wing(0, 0, 54, 13, 0, 2); wing(-27, 24, 24, 11, PI / 2, 2); wing(27, 24, 24, 11, -PI / 2, 2); for (const s of [-1, 1]) K.box('stone', 4, .01, 4, s * 20, 0, 20);
  K.box('ashlar', 14, 12.4, 1.8, 0, 0, .6); for (const x of [-5.6, -1.9, 1.9, 5.6]) K.column('stone', .52, 5.6, x, 5.6, 2, {}, 12); K.box('stone', 14.4, .8, 3.4, 0, 11.4, 1.2); K.pediment('stone', 14.4, 3.4, 3.2, 0, 12.4, 1.2); K.ext('dark', new THREE.Shape(archHole(0, 0, 3, 2.8).getPoints(12)), .3, 0, 0, 1.6); K.statue('stone', 1.5, -5.6, 12.8, 2.6); K.statue('stone', 1.5, 5.6, 12.8, 2.6);
  // torre
  K.push(6, 0, -19); K.box('ashlar', 10.5, 43, 10.5, 0, 0, 0, { c: 0xeae0ca }); for (const y of [17, 25, 33, 42.4]) K.box('stone', 11.3, .7, 11.3, 0, y, 0); for (const r of [0, 1, 2, 3]) { K.push(0, 0, 0, r * PI / 2); for (const y of [19, 27, 35]) for (const x of [-2.3, 2.3]) { K.ext('stone', new THREE.Shape(archHole(0, 0, 2.3, 3.4).getPoints(12)), .3, x, y - .2, 5.2); K.ext('glass', new THREE.Shape(archHole(0, 0, 1.6, 3.3).getPoints(12)), .3, x, y, 5.3); K.box('stone', .16, 4, .14, x, y, 5.5); } for (let i = 0; i < 8; i++) K.box('stone', .7, 1.3, .5, -5 + i * 1.43, 43.1, 5.3); K.pop(); } for (const s of [-1, 1]) for (const r of [-1, 1]) { K.box('stone', 1.5, 43.6, 1.5, s * 5.1, 0, r * 5.1); K.cyl('stone', .7, .05, 2.6, s * 5.1, 43.6, r * 5.1, 6); } K.cyl('ashlar', 2.2, 2.2, 47, -5.6, 0, -3, 12); K.cyl('slate', 2.6, .05, 4.6, -5.6, 47, -3, 12); K.box('iron', .1, 6, .1, 0, 43, 0); K.pop();
}
function vogue(K) { // palazzo col tetto smaltato di Borgogna
  K.box('ashlar', 30, 11, 14, 0, 0, -7); for (let f = 0; f < 2; f++) for (let i = 0; i < 7; i++) { const x = -12.6 + i * 4.2; K.box('stone', 2.4, 3.9, .3, x, .8 + f * 5.2, .1); K.box('glass', 1.7, 3.2, .2, x, 1.1 + f * 5.2, .2); K.box('plain', 1.7, .1, .1, x, 2.8 + f * 5.2, .32); K.box('plain', .12, 3.2, .1, x, 1.1 + f * 5.2, .32); if (!f) K.ext('stone', [[-1.5, 0], [1.5, 0], [0, .7]], .6, x, 4.8, .25); } K.box('stone', 31, .7, 15, 0, 11, -7); gable(K, 'poly', 30, 9.5, 14, 0, 11.6, -7, true); for (const x of [-9, 0, 9]) { K.box('stone', 2, 3, 2.6, x, 12.6, -1.6); K.box('glass', 1.2, 1.8, .1, x, 13.2, -.26); K.ext('stone', [[-1.3, 0], [1.3, 0], [0, 1.2]], 2.7, x, 15.6, -1.6); } for (const x of [-12, 12]) K.box('brick', 1.8, 6, 1.2, x, 18, -8);
}
function craffe(K) { // Porte de la Craffe: due torrioni gemelli
  for (const s of [-1, 1]) { K.cyl('ashlar', 5.4, 5.0, 17, s * 8.6, 0, 0, 36, { c: 0xe6dcc6 }); K.cyl('stone', 5.7, 5.7, 1.5, s * 8.6, 16.6, 0, 36); for (let i = 0; i < 20; i++) K.box('stone', .5, 1, .8, s * 8.6 + cos(i * PI / 10) * 5.4, 15.6, sin(i * PI / 10) * 5.4, { ry: -i * PI / 10 + PI / 2 }); K.cyl('slate', 6.2, .1, 10.5, s * 8.6, 18.1, 0, 36); K.sph('gold', .3, s * 8.6, 28.8, 0); for (const y of [4, 9.4]) for (const a of [-.5, .5]) K.box('dark', .28, 1.8, .4, s * 8.6 + sin(a) * 5.15, y, cos(a) * 5.15, { ry: a }); }
  K.ext('ashlar', [[-4.6, -.2], [4.6, -.2], [4.6, 19], [-4.6, 19]], 6, 0, 0, -.5, { c: 0xe6dcc6 }, [archHole(0, -.2, 5.6, 4.8)]); K.box('stone', 9.4, .7, 6.8, 0, 18.6, -.5); K.box('stone', 9, .5, 6.5, 0, 9.4, -.5);
  for (const f of [0, 1]) { K.push(0, 0, f ? -1 : 0, f * PI); K.ext('stone', (() => { const s = new THREE.Shape(archHole(0, 0, 6.6, 4.8).getPoints(16)); s.holes.push(archHole(0, .01, 5.6, 4.8)); return s; })(), .5, 0, 0, 2.6); K.cyl('stone', 1.4, 1.4, .3, 0, 12.6, 2.6, 24, { rx: PI / 2 }); K.box('gold', .24, 1.7, .2, 0, 11.9, 2.85); K.box('gold', 1.3, .22, .2, 0, 12.9, 2.85); K.box('gold', .9, .2, .2, 0, 12.3, 2.85); for (const x of [-2.9, 2.9]) K.statue('stone', 1.3, x, 10, 2.8); K.pop(); }
  gable(K, 'slate', 9, 3.4, 6, 0, 19.2, -.5, true); K.cyl('stone', 1.6, 1.6, 4.6, 0, 21.4, -.5, 8); for (let i = 0; i < 8; i++) K.box('dark', .5, 2, .1, cos((i + .5) * PI / 4) * 1.5, 23, -.5 + sin((i + .5) * PI / 4) * 1.5, { ry: -(i + .5) * PI / 4 + PI / 2 }); K.cyl('slate', 2.1, .05, 5.4, 0, 26, -.5, 8);
}
function hereArc(K) { // Arc Héré
  const hs = [archHole(0, -.2, 6, 6), archHole(-7.4, -.2, 3.4, 4), archHole(7.4, -.2, 3.4, 4)]; K.ext('ashlar', [[-11, -.2], [11, -.2], [11, 12.4], [-11, 12.4]], 6, 0, 0, 0, {}, hs); K.box('stone', 23.4, .9, 7.4, 0, 11.6, 0); K.box('ashlar', 9.5, 5, 5, 0, 12.4, 0); K.box('stone', 10.4, .6, 5.8, 0, 17.2, 0);
  for (const f of [0, PI]) { K.push(0, 0, 0, f); for (const x of [-10, -4.6, 4.6, 10]) { K.box('stone', 1.8, 1.8, 1.6, x, 0, 3.5); K.column('stone', .55, 9.2, x, 1.8, 3.6); } for (const x of [-7.4, 7.4]) { K.cyl('stone', 1.1, 1.1, .3, x, 9.0, 3, 24, { rx: PI / 2 }); K.sph('gold', .42, x, 9.0, 3.2, { sz: .4 }); } K.box('gold', 7, 2.4, .12, 0, 13.6, 2.5); K.box('stone', 6.6, 2.0, .16, 0, 13.8, 2.52); K.balustrade('stone', 5.6, -8, 12.5, 2.8); K.balustrade('stone', 5.6, 8, 12.5, 2.8); K.pop(); }
  for (const x of [-10, -5.6, 5.6, 10]) K.statue('stone', 1.6, x, 12.5, 2.6); K.statue('gold', 2.1, 0, 17.8, 0); for (const s of [-1, 1]) K.statue('gold', 1.4, s * 3.2, 17.8, 0, s * .5);
}
function pavilion(K, w, x, z, ry, main) { // palazzi di Place Stanislas
  K.push(x, 0, z, ry); const H = main ? 19 : 16.5, n = Math.round(w / 4.9), b = w / n, D = 15; K.box('ashlar', w, H, D, 0, 0, -D / 2);
  const zz = i => main && abs(i - (n - 1) / 2) < 2 ? 1.3 : 0; if (main) K.box('ashlar', b * 4 - .4, H, 3, b / 2 * (n % 2 ? 0 : 0), 0, -.2);
  for (let i = 0; i < n; i++) { const X = -w / 2 + (i + .5) * b, Z = zz(i); K.ext('stone', new THREE.Shape(archHole(0, 0, 3.3, 3.2).getPoints(12)), .3, X, 0, Z + .08); K.ext('glass', new THREE.Shape(archHole(0, 0, 2.5, 3).getPoints(12)), .3, X, .1, Z + .16); K.box('plain', .1, 4, .08, X, .2, Z + .36); K.box('plain', 2.4, .1, .08, X, 3, Z + .36);
    K.ext('stone', new THREE.Shape(archHole(0, 0, 2.7, 3.8).getPoints(12)), .3, X, 6.4, Z + .08); K.ext('glass', new THREE.Shape(archHole(0, 0, 2, 3.6).getPoints(12)), .3, X, 6.5, Z + .16); for (let k = 1; k < 5; k++) K.box('plain', 2, .07, .06, X, 6.5 + k * .86, Z + .34); K.box('plain', .09, 4.4, .06, X, 6.5, Z + .34); K.box('stone', .7, .8, .4, X, 10.9, Z + .2);
    K.box('stone', 2.4, .2, .8, X, 6.0, Z + .5); for (let k = 0; k < 9; k++) K.box(k % 4 === 0 ? 'gold' : 'iron', .05, .95, .05, X - 1.1 + k * .275, 6.2, Z + .85); K.box('iron', 2.3, .07, .07, X, 7.15, Z + .85); K.box('gold', .7, .4, .05, X, 6.5, Z + .88);
    K.box('stone', 2.2, 2.4, .3, X, 12.4, Z + .06); K.box('glass', 1.5, 1.8, .2, X, 12.7, Z + .16); }
  for (let i = 0; i <= n; i++) { const X = -w / 2 + i * b, Z = max(zz(i), zz(i - 1)); K.box('stone', .95, 9.4, .5, X, 5.8, Z + .15); K.box('stone', 1.3, .9, .8, X, 14.6, Z + .2); }
  K.box('stone', w + .5, .5, D + .7, 0, 5.4, -D / 2 + .1); K.box('stone', w + 1, .9, D + 1.4, 0, 15.5, -D / 2 + .2); if (main) K.box('stone', w + .8, .7, D + 1, 0, H - .4, -D / 2 + .1); K.balustrade('stone', w, 0, H + .2, .1); for (let i = 0; i <= n; i += main ? 2 : 1) { const X = -w / 2 + i * b; K.box('stone', .9, 1.2, .9, X, H + .1, .1); i % 2 ? K.statue('stone', 1.3, X, H + 1.3, .1) : K.lathe('stone', [[.2, 0], [.55, .5], [.6, 1], [.25, 1.5], [.4, 1.7], [0, 2.3]], X, H + 1.3, .1, 12); }
  if (main) { K.pediment('stone', b * 4, 3.8, 2.6, 0, H, .8); K.cyl('plain', 1.15, 1.15, .2, 0, H + 1.3, 2.15, 28, { rx: PI / 2 }); K.cyl('gold', 1.3, 1.3, .14, 0, H + 1.3, 2.1, 28, { rx: PI / 2 }); K.box('iron', .1, .9, .06, 0, H + 1.4, 2.3); K.box('iron', .7, .1, .06, .3, H + 1.38, 2.3); K.statue('stone', 1.5, 0, H + 3.8, .8); }
  K.box('slate', w - 2, 1.2, D - 3, 0, H, -D / 2 - .5); K.pop();
}
function grille(K, x, z, ry) { // cancellate dorate di Jean Lamour con la fontana
  K.push(x, 0, z, ry); for (const s of [-1, 0, 1]) { const w = s ? 5 : 7, X = s * 6.6, h = s ? 7 : 9.4; for (const q of [-1, 1]) { K.box('iron', .34, h, .34, X + q * w / 2, 0, 0); K.sph('gold', .32, X + q * w / 2, h + .25, 0); K.box('gold', .4, .5, .4, X + q * w / 2, h - 1, 0); K.box('gold', .42, .3, .42, X + q * w / 2, h * .5, 0); }
    const n = s ? 9 : 0; for (let i = 0; i < n; i++) { const xx = X - w / 2 + (i + .5) * w / n; K.box('iron', .06, h - 1.6, .06, xx, 0, 0); K.cyl('gold', .07, .01, .4, xx, h - 1.6, 0, 6); } K.box('iron', w, .12, .12, X, h - 1.7, 0); if (s) K.box('iron', w, .12, .12, X, 1, 0); for (let i = -3; i <= 3; i++) { K.add('gold', new THREE.TorusGeometry(.42, .055, 6, 20), X + i * w / 8, h - 1.15 + (3 - abs(i)) * .22, 0); if (abs(i) < 3) K.add('gold', new THREE.TorusGeometry(.26, .045, 6, 16), X + (i + .5) * w / 8, h - .5 + (3 - abs(i)) * .25, 0); } K.sph('gold', .34, X, h + 1.2, 0); K.cyl('gold', .24, .02, .9, X, h + 1.4, 0, 8); }
  K.box('stone', 7, 1.4, 1.2, 0, 0, -1.4); fountain(K, 0, .6, 2.9); K.statue('bronze', 1.7, 0, 1.4, -1.3); K.pop();
}
function stanislas(K) { // statua al centro della piazza
  for (let i = 0; i < 3; i++) K.box('stone', 7.4 - i * 1.1, .34, 7.4 - i * 1.1, 0, i * .34, 0); K.box('stone', 3.4, 4.4, 3.4, 0, 1, 0); K.box('stone', 4.1, .5, 4.1, 0, 1, 0); K.box('stone', 4.2, .5, 4.2, 0, 5.2, 0); K.box('gold', 2.2, 1.1, .06, 0, 2.7, 1.73); K.statue('bronze', 2.7, 0, 5.7, 0); K.cyl('bronze', .05, .05, 2.4, 1.15, 6.6, .75, 8);
  for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; K.cyl('iron', .11, .09, .9, cos(a) * 7.4, 0, sin(a) * 7.4, 8); K.sph('gold', .12, cos(a) * 7.4, .98, sin(a) * 7.4, {}, 8, 6); }
}

// ===================== elenco delle cose da vedere =====================
const SIGHTS = [
  { d: 1950, side: 1, u: 185, h: 40, r: 300, key: 'bard', t: 'Forte di Bard', x: 'La fortezza che chiude la Valle d’Aosta, lungo l’autostrada Torino–Aosta.', road: 1 },
  { d: 3850, side: 1, u: 0, h: 60, r: 215, t: 'Monte Bianco', x: 'Oltre 4.800 metri di neve: la montagna più alta delle Alpi, appena usciti dal tunnel.', road: 1 },
  { d: 5260, side: -1, u: -120, h: 8, r: 230, t: 'Vigneti di Borgogna', x: 'La Côte d’Or, i filari dei grandi vini a sud di Digione. Accanto sfila il TGV.', road: 1 },
  { d: 6545, side: 0, u: 0, h: 13, r: 55, t: 'Porte Guillaume', x: 'Digione: l’arco del Settecento all’ingresso del centro storico.', gate: 1 },
  { d: 6705, side: -1, u: -42, h: 31, r: 58, t: 'Notre-Dame di Digione', x: 'Tre file di doccioni, l’orologio del Jacquemart e, su un fianco, la civetta portafortuna da toccare con la mano sinistra.' },
  { d: 6930, side: 1, u: 68, h: 34, r: 75, t: 'Palazzo dei Duchi di Borgogna', x: 'Digione, Place de la Libération, con la torre di Filippo il Buono alta 46 metri.' },
  { d: 7130, side: -1, u: -25, h: 18, r: 48, t: 'Tetti smaltati di Borgogna', x: 'Tegole colorate a rombi, come all’Hôtel de Vogüé.' },
  { d: 9465, side: 0, u: 0, h: 20, r: 60, t: 'Porte de la Craffe', x: 'Nancy: la porta medievale con le due torri gemelle.', gate: 1 },
  { d: 9670, side: 0, u: 0, h: 15, r: 55, t: 'Arc Héré', x: 'L’arco di trionfo che apre su Place Stanislas.', gate: 1 },
  { d: 9765, side: 0, u: 0, h: 14, r: 62, t: 'Place Stanislas', x: 'Nancy, la piazza patrimonio UNESCO, con i cancelli dorati di Jean Lamour.', slow: 1 }
];
const at = (K, d, u, ry, fn, s = 1) => { K.push(roadX(d) + OFF + u, 0, -d, ry, s); fn(K); K.pop(); };
const one = (d0, d1, near, fn) => region(d0, d1, near, function* () { const K = new Kit(), it = fn(K); if (it && it.next) yield* it; yield; addChunk(yield* K.gen(), d0, d1, near); if (jets.length) finishJets(d0, d1); });
const trees = (d0, d1, kind, T, near = 500) => region(d0, d1, near, function* () { const g = new THREE.Group(); scatter(kind, T.map(([u, d, s, t, y]) => [roadX(d) + OFF + u, y || 0, -d, s, t || .85]), g); addChunk(g, d0, d1, near); });
const sq = (K, d0, d1, u0, u1, mat) => { K.push(OFF, 0, 0); plaza(K, d0, d1, u0, u1, mat); K.pop(); };
function buildCities() {
  // Torino: solo la partenza, con la Mole in lontananza
  street(500, 700, 'torino', [[-1, 480, 720, 200]]);
  one(200, 420, 900, K => at(K, 290, -196, .55, mole));
  trees(480, 720, 'plane', Array.from({ length: 12 }, (_, i) => [-13 - (i % 2) * 9, 512 + i * 16 + (i > 1 ? 42 : 0), .8]));
  one(1900, 2000, 1500, K => { const d = 1950, u = 185; K.push(roadX(d) + u, terrain(u, d) + 1, -d, -.45, .85); bard(K); K.pop(); });
  // Digione
  street(6430, 7256, 'digione', [[0, 6534, 6556, 0], [-1, 6676, 6734, 104], [1, 6880, 6980, 100], [-1, 7112, 7148, 46]]);
  one(6530, 6560, 900, K => { sq(K, 6533, 6557, -34, -HALF - WALK); sq(K, 6533, 6557, HALF + WALK, 34); at(K, 6545, 0, 0, guillaume); });
  one(6670, 6740, 900, K => { sq(K, 6676, 6734, -96, -HALF - WALK); at(K, 6705, -41, PI / 2, notreDame); });
  one(6875, 6985, 1000, K => { sq(K, 6880, 6980, HALF + WALK, 104); at(K, 6930, 62, -PI / 2, ducs); K.push(OFF, 0, 0); for (const d of [6908, 6930, 6952]) fountain(K, 24, -d, 3.1); K.pop(); });
  one(7110, 7150, 800, K => { sq(K, 7112, 7148, -45, -HALF - WALK); at(K, 7130, -15, PI / 2, vogue); });
  for (const c of [crowd(6705, -22, 16, 24, 9), crowd(6930, 18, 22, 44, 6).filter(p => abs(p[0] - 6922) > 8 || p[1] > OFF + 21), crowd(7130, -9, 7, 18, 1), crowd(6620, 8.6, 8, 40, .8), crowd(6500, -8.6, 6, 30, .8), crowd(7040, 8.6, 7, 40, .8)]) people(c);
  // Nancy: la strada gira attorno alla statua ed esce dall'angolo della piazza
  street(9330, 9676, 'nancy', [[0, 9446, 9484, 0], [0, 9656, 9690, 0]]);
  one(9440, 9490, 900, K => { sq(K, 9446, 9484, -36, -HALF - WALK); sq(K, 9446, 9484, HALF + WALK, 36); at(K, 9465, 0, 0, craffe); });
  one(9655, 9870, 900, function* (K) { sq(K, 9656, 9690, -40, -HALF - WALK); sq(K, 9656, 9690, HALF + WALK, 40); K.push(OFF, 0, 0); K.box('pave', 130, .5, 150, 0, -.36, -9768); K.box('slab', 5, .52, 28, -HALF - 5, -.36, -9704); K.box('slab', 5, .52, 122, HALF + 5, -.36, -9760); for (const d of [9724, 9826]) K.box('slab', 106, .53, 4, 0, -.36, -d); K.pop(); at(K, 9670, 0, 0, hereArc); at(K, 9775, 0, 0, stanislas, 1.15); yield;
    K.push(OFF, 0, 0); pavilion(K, 88, 0, -9836, 0, 1); yield; for (const s of [-1, 1]) { pavilion(K, 44, s * 55, -9746, -s * PI / 2); yield; pavilion(K, 44, s * 55, -9804, -s * PI / 2); yield; pavilion(K, 34, s * 30.5, -9698, PI); grille(K, s * 47, -9712, -s * PI * .75); yield; } K.pop(); });
  one(9690, 9900, 900, K => { for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * rr(84, 150), d = rr(9690, 9880), H = rr(10, 15); K.push(OFF + x, 0, -d, pick([0, PI / 2])); K.box('fNa', 20, H, 13, 0, 0, 0, { c: 0xfaf0dc }); gable(K, 'slate', 20, 5, 13, 0, H, 0, true); K.pop(); } for (let i = 0; i < 14; i++) { const x = -130 + i * 20; if (abs(x + 49.5) < 19) continue; K.push(OFF + x, 0, -9880 - (i % 3) * 14, 0); K.box('fNa', 19, 14, 13, 0, 0, 0); gable(K, 'slate', 19, 5, 13, 0, 14, 0, true); K.pop(); } });
  region(9840, 9880, 1000, function* () { ribbon(9840, 9882, 6, [[-6.4, .02, 0], [6.4, .02, 12.8]], offAt, 1, MAT.pave, 900); });
  for (const c of [crowd(9775, 26, 20, 36, 12), crowd(9752, -40, 10, 24, 6), crowd(9590, 8.6, 9, 50, .8), crowd(9400, -8.6, 7, 40, .8)]) people(c);
  buildNorth(); makeBruges3(); makeDij(); makeBatt();
}
