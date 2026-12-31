// ===================== il TGV in Borgogna =====================
const TG = { len: 200, cars: [], a: 4960, g: null, y: .74 }; // il muso raggiunge l'auto al metro TG.a, poi la sorpassa
const trackU = () => RAILU;
function tgvGeo(power) { // sezione arrotondata della cassa; la motrice ha il muso affusolato. Il muso guarda verso -z
  const HL = power ? 11 : 9.2, P = [[.92, .32], [1.34, .42], [1.44, .80], [1.455, 1.30], [1.455, 1.78], [1.44, 2.20], [1.40, 2.62], [1.30, 2.98], [1.12, 3.32], [.82, 3.60], [.44, 3.74], [0, 3.78]], n = P.length, sec = [...P, ...P.slice(0, -1).reverse().map(p => [-p[0], p[1]])];
  const rows = []; if (power) for (let i = 0; i <= 26; i++) { const s = i / 26, q = sqrt(max(0, 1 - (1 - s) ** 2)); rows.push([-HL + s * s * 7.2, .10 + .90 * min(1, q * 1.02) ** .8, .10 + .90 * ss(-.12, 1, s) ** .82]); } else rows.push([-HL, 1, 1]); for (const z of power ? [-2.2, 3.4, 5.2, HL] : [-HL + 1.1, HL - 1.1, HL]) rows.push([z, 1, 1]);
  const pt = (r, p) => [p[0] * r[1], .32 + (p[1] - .32) * r[2], r[0]], pos = [], col = [], SIL = [.60, .63, .67], BLU = [.018, .055, .20], DRK = [.012, .014, .018], GRY = [.20, .21, .23], WHT = [.80, .82, .84];
  const colour = (j, z) => { const k = j < n - 1 ? j : 2 * n - 3 - j, y = (P[k][1] + P[k + 1][1]) / 2; if (k < 1) return GRY; if (power) { if (z > -8.7 && z < -6.5 && k >= 6) return DRK; if (z > 3.4 && z < 5.2 && k >= 4 && k < 6) return DRK; if (z < -9.9 && k < 3) return DRK; return y < 1.3 ? SIL : y < 1.9 ? WHT : BLU; } if (k === 4 || k === 5) return abs(z) < HL - 1.1 ? DRK : BLU; return y < 1.0 ? SIL : y < 1.8 ? WHT : BLU; };
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < sec.length - 1; j++) { const a = pt(rows[i], sec[j]), b = pt(rows[i], sec[j + 1]), c = pt(rows[i + 1], sec[j]), d = pt(rows[i + 1], sec[j + 1]), q = colour(j, (rows[i][0] + rows[i + 1][0]) / 2); for (const v of [a, b, c, b, d, c]) { pos.push(...v); col.push(...q); } }
  for (const r of [rows[0], rows[rows.length - 1]]) for (let j = 0; j < sec.length - 1; j++) { const f = r[0] < 0, a = pt(r, sec[j]), b = pt(r, sec[j + 1]), c = [0, .32 + 1.6 * r[2], r[0]]; for (const v of f ? [a, c, b] : [a, b, c]) { pos.push(...v); col.push(...(f && power ? SIL : DRK)); } }
  const sm = new THREE.BufferGeometry(); sm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sm.computeVertexNormals(); const N = sm.attributes.normal, M = new Map(), key = i => Math.round(pos[i * 3] * 500) + ',' + Math.round(pos[i * 3 + 1] * 500) + ',' + Math.round(pos[i * 3 + 2] * 500);
  for (let i = 0; i < N.count; i++) { const k = key(i); if (!M.has(k)) M.set(k, []); M.get(k).push(i); } const nor = new Float32Array(N.count * 3); for (const L of M.values()) for (const i of L) { let x = 0, y = 0, z = 0; for (const j of L) { const d = N.getX(i) * N.getX(j) + N.getY(i) * N.getY(j) + N.getZ(i) * N.getZ(j); if (d > .55) { x += N.getX(j); y += N.getY(j); z += N.getZ(j); } } const l = hypot(x, y, z) || 1; nor.set([x / l, y / l, z / l], i * 3); }
  sm.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); sm.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const bx = (w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.deleteAttribute('uv'); g.translate(x, y, z); g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c).flat(), 3)); return g; }, L = [sm];
  for (const z of power ? [-5.2, 6.8] : [HL]) L.push(bx(2.1, .62, 3.0, 0, .30, z, DRK)); L.push(bx(2.3, 2.9, .7, 0, 2.0, HL + .15, DRK)); if (power) { for (const s of [-1, 1]) L.push(bx(.34, .13, .10, s * .62, 1.02, -HL + .86, [3, 2.8, 2.4])); L.push(bx(.07, .07, 2.0, 0, 4.25, 6.2, DRK), bx(1.5, .06, .16, 0, 4.72, 5.3, DRK), bx(.07, 1.0, .07, 0, 4.25, 5.35, DRK)); }
  return mergeGeometries(L);
}
function trackX(d) { return roadX(d) + RAILU; }
function makeTgv() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .15, side: THREE.DoubleSide }), gp = tgvGeo(true), gc = tgvGeo(false); TG.g = new THREE.Group(); TG.g.visible = false; scene.add(TG.g); let s = 0;
  for (let i = 0; i < 11; i++) { const p = i === 0 || i === 10, L = p ? 22 : 18.7, q = new THREE.Mesh(p ? gp : gc, m); q.castShadow = true; q.receiveShadow = true; q.rotation.order = 'YXZ'; TG.g.add(q); TG.cars.push([q, s + L / 2, i === 10 ? PI : 0]); s += L; } TG.len = s;
  const [R0, R1] = RAILD; binario(R0, R1, -1);
  region(R0 - 20, R0, 900, function* () { const K = new Kit(), d = R0 - 2; K.push(trackX(d), roadY(d), -d, PI); K.box('ashlar', 17, 10.4, 3, 0, -1, 0); K.box('stone', 18, .7, 3.6, 0, 9.4, 0); K.ext('plain', new THREE.Shape(archHole(0, 0, 6.4, 7.2).getPoints(16)), .12, 0, .3, 1.46, { c: 0x050506 }); K.pop(); yield; addChunk(yield* K.gen(), R0 - 20, R0, 900); });
}
function binario(R0, R1, sd) { // rilevato, binario, pali (sd = da che parte) e linea elettrica
  const bal = MAT.concrete.clone(); bal.color.set(0x8d8478); bal.roughness = 1; bal.side = THREE.DoubleSide;
  for (let d0 = R0; d0 < R1; d0 += 400) { const d1 = min(R1, d0 + 400); region(d0, d1, 1500, function* () {
    ribbon(d0, d1, 10, [[-6.2, -1.5, 0], [-2.5, .56, .3], [2.5, .56, .7], [6.2, -1.5, 1]], trackU, 5, bal, 1500); yield;
    for (const s of [-.72, .72]) ribbon(d0, d1, 10, [[s - .045, .56, 0], [s - .04, .74, .3], [s + .04, .74, .6], [s + .045, .56, 1]], trackU, 4, MAT.rail, 700); ribbon(d0, d1, 10, [[-.02, 5.55, 0], [.02, 5.55, 1]], trackU, 4, MAT.rail, 500); ribbon(d0, d1, 10, [[-.02, 6.5, 0], [.02, 6.5, 1]], trackU, 4, MAT.rail, 500); yield;
    const K = new Kit(); for (let d = d0 + 20; d < d1; d += 50) { K.push(trackX(d), roadY(d), -d); K.cyl('steel', .16, .12, 7.4, sd * 3.1, 0, 0, 8); K.box('steel', 3.3, .09, .09, sd * 1.5, 6.55, 0); K.box('steel', 3.0, .06, .06, sd * 1.6, 5.95, 0, { rz: -sd * .22 }); K.pop(); } for (let d = d0 + 3; d < d1; d += 1.6) K.box('concrete', 2.5, .10, .30, trackX(d), roadY(d) + .53, -d); yield; addChunk(yield* K.gen(), d0, d1, 700); }); }
}
const tgvNose = d => TG.a + (d - TG.a) * 1.62;
function tgvTick() {
  const n = tgvNose(S.d), on = S.on && n > RAILD[0] && n < RAILD[1] - 5; TG.g.visible = on; if (!on) return;
  for (const [q, s, r] of TG.cars) { const d = n - s; q.visible = d > RAILD[0] - 6; if (!q.visible) continue; const x0 = trackX(d - 5), x1 = trackX(d + 5), y0 = roadY(d - 5), y1 = roadY(d + 5); q.position.set((x0 + x1) / 2, (y0 + y1) / 2 + TG.y - .02, -d); q.rotation.set((r ? -1 : 1) * Math.atan((y1 - y0) / 10), Math.atan2(-(x1 - x0), 10) + r, 0); }
}
function tgvNear() { const n = tgvNose(S.d); if (!S.on || n < RAILD[0] || n > RAILD[1]) return 0; const g = max(0, S.d - n, n - TG.len - S.d); return exp(-g / 70); } // quanto è vicino, per il suono

// ===================== cigni sui canali di Bruges =====================
const SWANS = [];
function swanGeo() {
  const W = [.92, .92, .90], O = [.85, .28, .03], N = [.02, .02, .02], L = [], put = (g, c) => { g = indexed(g).toNonIndexed(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c).flat(), 3)); L.push(g); };
  const sp = (rx, ry, rz, x, y, z, a = 0, b = 0) => new THREE.SphereGeometry(1, 20, 14).scale(rx, ry, rz).rotateX(a).rotateY(b).translate(x, y, z);
  put(sp(.25, .20, .50, 0, .10, .06), W); put(sp(.10, .09, .26, 0, .22, .52, .55), W); for (const s of [-1, 1]) { put(sp(.09, .19, .44, s * .19, .22, .14, .20, s * .10), W); put(sp(.05, .10, .30, s * .13, .34, .38, .42, s * -.12), W); }
  put(tube([[0, .12, -.34], [0, .24, -.50], [0, .44, -.50], [0, .64, -.42], [0, .80, -.42], [0, .87, -.50], [0, .85, -.58]], .048, 28), W); put(sp(.058, .058, .095, 0, .855, -.60, -.15), W); put(new THREE.ConeGeometry(.032, .15, 10).rotateX(-PI / 2 - .25).translate(0, .825, -.73), O); put(sp(.03, .026, .035, 0, .875, -.675), N); return mergeGeometries(L);
}
function makeSwans() {
  const b = B.bruges2; region(b + 120, b + 220, 420, function* () { const g = swanGeo(), G = new THREE.Group(), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, emissive: 0xffe6c8, emissiveIntensity: .05 }); SWANS.length = 0;
    const rg = new THREE.RingGeometry(.55, 1.15, 40).rotateX(-PI / 2), rm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: skyU.t }, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;uniform float t;void main(){float r=length(p*vec2(1.25,.8));float a=pow(.5+.5*sin(r*26.-t*3.),3.)*smoothstep(1.1,.5,r)*(.35+.65*smoothstep(-.4,.7,p.y));gl_FragColor=vec4(vec3(.30,.30,.36)*a*.5,1.);}' });
    for (const [d, u, a, ph, dir, s] of [[139, 22.2, 2.6, 0, 1, 1.4], [139, 22.2, 2.6, -.75, 1, 1.32], [150, 28.8, 2.2, 2, -1, 1.38], [172, 20.8, 2.4, 1, -1, 1.4], [172, 20.8, 2.4, 1.8, -1, 1.3], [188, 24.5, 3.0, 4, 1, 1.4], [188, 24.5, 3.0, 3.35, 1, 1.32]]) { const w = new THREE.Group(), q = new THREE.Mesh(g, m); q.scale.setScalar(s); q.castShadow = true; const r = new THREE.Mesh(rg, rm); r.scale.setScalar(s); r.position.y = .04; r.renderOrder = 3; w.add(q, r); G.add(w); SWANS.push([w, roadX(b + d) + OFF + u, -(b + d), a, ph, dir, q]); }
    yield; swanTick(); addChunk(G, b + 120, b + 220, 420); });
}
function swanTick() { for (const [w, x, z, a, ph, dir, q] of SWANS) { const k = ph * dir + S.t * .16 * dir, vx = -sin(k) * a * .55 * dir, vz = cos(k) * a * 1.5 * dir; w.position.set(x + cos(k) * a * .55, -1.69 + sin(S.t * 1.3 + ph * 3) * .012, z + sin(k) * a * 1.5); w.rotation.y = Math.atan2(-vx, -vz); q.rotation.x = sin(S.t * 1.1 + ph * 5) * .018; } }
