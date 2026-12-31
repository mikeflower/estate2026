// ===================== la gita in Olanda: strade di campagna tra Bruges, Sluis, Cadzand e Breskens =====================
const BIKES = [];
function roadsNL() {
  for (const [a, b] of NLS) {
    region(a, b, 1500, function* () { for (let d = a; d < b - 1; d += 75) { const e = min(b, d + 75); ribbon(d, e, 3, [[-3.3, -.02, 0], [3.3, -.02, 1]], rcAt, 8, MAT.lane, 1100); if (d > a + 20 && e < b - 20) ribbon(d, e, 4, [[4.9, -.04, 0], [6.9, -.04, 1]], rcAt, 8, MAT.fiets, 700); yield; } });
  }
  // l'autostrada finisce a Bruges: la carreggiata piega via verso sinistra
  for (const [a, b] of [[HW0, HW0 + 500], [HW1 - 500, HW1]]) region(a, b, 1500, function* () { for (let d = a; d < b - 1; d += 50) { ribbon(d, d + 50, 5, [[2.4, 0, 0], [15.4, 0, 1]], veer, 12, MAT.road, 1500); ribbon(d, d + 50, 5, [[-15.4, 0, 1], [-2.4, 0, 0]], veer, 12, MAT.road, 1500); yield; } });
}
function cowK(K, x, y, z, ry, s) { // frisona al pascolo
  const W = 0xf1efe8, N = 0x1c1a1a; K.push(x, y, z, ry, s); K.sph('plain', .5, 0, 1.0, 0, { sx: .78, sy: .84, sz: 1.75, c: W }, 14, 10); for (const [px, py, pz, r] of [[.2, 1.12, -.35, .36], [-.22, 1.1, .3, .4], [.16, 1.2, .55, .3], [-.18, 1.25, -.5, .28]]) K.sph('plain', r, px, py, pz, { sx: .72, sy: .8, sz: 1.1, c: N }, 10, 8);
  for (const lx of [-.24, .24]) for (const lz of [-.6, .62]) K.cyl('plain', .07, .06, .75, lx, 0, lz, 7, { c: W }); K.cyl('plain', .2, .15, .55, 0, .82, -.72, 8, { rx: -.95, c: N }); K.sph('plain', .19, 0, .82, -1.28, { sz: 1.6, sy: .9, c: N }, 10, 8); K.sph('plain', .11, 0, .72, -1.52, { c: 0xd9b0a4 }, 8, 6); for (const e of [-1, 1]) K.box('plain', .2, .04, .1, e * .22, .98, -1.12, { c: N }); K.cyl('plain', .025, .02, .7, 0, .5, .92, 6, { c: W }); K.pop();
}
function bikeG(c1x, c2x, hair) { // ciclista: va verso -z
  const K = new Kit(), I = 0x20242a, SK = 0xe2b08c; for (const z of [-.54, .52]) { K.add('plain', new THREE.TorusGeometry(.33, .022, 6, 22), 0, .35, z, { ry: PI / 2, c: I }); for (let i = 0; i < 4; i++) K.box('plain', .008, .62, .008, 0, .35 - .31 * cos(i * PI / 4), z - .31 * sin(i * PI / 4), { rx: i * PI / 4, c: 0x9aa0a6 }); }
  const bar = (y0, z0, y1, z1, r, c, x = 0, x1 = x) => { const a = new THREE.Vector3(x, y0, z0), b = new THREE.Vector3(x1, y1, z1), g = new THREE.CylinderGeometry(r, r, a.distanceTo(b), 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); g.translate((x + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); K.add('plain', g, 0, 0, 0, { c }); };
  bar(.35, -.54, 1.0, -.38, .018, I); bar(.33, .05, .82, -.42, .02, I); bar(.33, .05, .9, .22, .02, I); bar(.35, .52, .33, .05, .015, I); bar(.35, .52, .82, .2, .013, I); bar(1.02, -.36, 1.05, -.2, .014, I, -.27); bar(1.02, -.36, 1.05, -.2, .014, I, .27); K.box('plain', .54, .025, .025, 0, 1.01, -.36, { c: I }); K.box('plain', .16, .05, .26, 0, .9, .24, { c: I });
  K.cyl('plain', .17, .14, .56, 0, .95, .2, 12, { rx: -.12, c: c1x }); K.sph('plain', .17, 0, 1.48, .13, { sy: .6, c: c1x }, 10, 8); K.cyl('plain', .05, .05, .14, 0, 1.5, .12, 8, { c: SK }); K.sph('plain', .115, 0, 1.73, .09, { sy: 1.15, c: SK }, 14, 10); K.sph('plain', .125, 0, 1.76, .115, { sy: 1.05, c: hair }, 14, 10);
  for (const s of [-1, 1]) { bar(1.45, .13, 1.06, -.2, .04, c1x, s * .19, s * .25); const up = s > 0 ? .16 : 0; bar(.95, .2, .72 + up, -.2, .068, c2x, s * .09); bar(.72 + up, -.2, .2 + up * 1.4, .02, .05, c2x, s * .09); K.box('plain', .08, .06, .24, s * .09, .16 + up * 1.4, -.05, { c: 0xf0f0ec }); }
  return K;
}
function makePolder() {
  const W = 0xf4f2ea, free = (d, p) => !NLSIGN.some(q => d > q - 26 && d < q + 4) && abs(d - DBR) > (p < 0 ? 9 : 0);
  // la Damse Vaart: il canale diritto accanto alla strada, tra due file di pioppi
  const [c0, c1] = CUTS[CUTS.length - 1]; region(c0, c1, 1500, function* () { for (let d = c0; d < c1 - 1; d += 60) { ribbon(d, min(c1, d + 60), 6, [[-15.95, -1.15, 0], [-1.05, -1.15, 14.9]], zero, 1, MAT.water, 1500); yield; } });
  NLS.forEach(([a, b], n) => { const P = [], L = [], T = [], canal = d => n === 0 && d > c0 - 6 && d < c1 + 6;
    for (let d = a + 60; d < b - 40; d += 9) { const r = rcAt(d) - OFF, j = h2(floor(d), n, 3); if ((n === 0 || n === 3) && free(d, 1)) P.push([r + 9.6, d, .95 + j * .3, .72 + j * .1]); if (canal(d)) P.push([-18.6 - OFF, d + 4, .95 + j * .3, .72 + j * .1]); if (free(d, -1) && (floor(d / 9) % 2 || n === 0)) L.push([canal(d) ? 1.6 - OFF : r - 5.6 - (n ? 1.6 : 0), d, .36 + j * .1, .78 + j * .1]); }
    for (let i = 0; i < 700; i++) { const d = lerp(a + 40, b - 40, h2(i, n, 11)), r = rcAt(d) - OFF, s = h2(i, n, 13), u = s < .3 ? r + lerp(3.6, 4.6, s / .3) : s < .72 || canal(d) ? r + 7.3 + (s < .72 ? (s - .3) / .42 : s) * 9 : r - 3.7 - (s - .72) / .28 * 7; T.push([u, d, .6 + h2(i, n, 17) * .5, .7]); }
    trees(a, b, 'poplar', P, 900); trees(a, b, 'oak', L, 800); trees(a, b, 'tuft', T, 300);
    // pascoli con le mucche e una fattoria
    const m = (a + b) / 2, F = [[m - 190, 1], [m + 40, n === 0 ? 1 : -1], [m + 250, 1]]; F.forEach(([d, s], i) => one(d - 30, d + 30, 520, function* (K) { for (let k = 0; k < 8; k++) { const dd = d + (h2(k, i, n + 5) - .5) * 52, u = rcAt(dd) + s * (s > 0 ? 15 + h2(k, i, n + 9) * 26 : 13 + h2(k, i, n + 9) * 24); if (seaK(dd) > .02 && u > 250) continue; cowK(K, roadX(dd) + u, terrain(u, dd), -dd, h2(k, i, 21) * 6.28, .95 + h2(k, i, 23) * .15); if (k % 3 === 2) yield; }
      for (let k = -29; k < 29; k += 3.2) { const dd = d + k, u = rcAt(dd) + s * (s > 0 ? 12.6 : 10.4); K.cyl('wood', .06, .06, 1.15, roadX(dd) + u, terrain(u, dd), -dd, 6); } }));
    for (const [dd, u, ry] of [[m + 130, 74, .3], [m - 70, -78, 1.2]]) one(dd - 14, dd + 14, 1300, function* (K) { if (seaK(dd) > .02 && u > 0) return; K.push(roadX(dd) + u, terrain(u, dd) - .1, -dd, ry); K.box('fBr', 11, 4.2, 9, 0, 0, 6, { c: 0xffffff }); gable(K, 'tile', 11, 5.2, 9, 0, 4.2, 6, true); K.box('fBr', 14, 4.4, 24, 0, 0, -11, { c: 0xe8d8cc }); gable(K, 'tile', 14, 7.5, 24, 0, 4.4, -11, false); K.box('plain', 4.2, 3.6, .12, 0, 0, 1.08, { c: 0x2c5a3c }); K.pop(); yield; });
  });
  // ponte levatoio bianco sul canale
  one(DBR - 8, DBR + 8, 1000, function* (K) { const u0 = -17.5, u1 = 4.0, x = roadX(DBR); K.box('wood', u1 - u0, .24, 4.4, x + (u0 + u1) / 2, -.12, -DBR, { c: 0xb8a080 }); for (const s of [-1, 1]) { K.box('plain', u1 - u0, .1, .1, x + (u0 + u1) / 2, 1.05, -DBR + s * 2.2, { c: W }); for (let u = u0; u <= u1; u += 1.8) K.box('plain', .1, 1.1, .1, x + u, .05, -DBR + s * 2.2, { c: W }); K.box('plain', .42, 6.2, .42, x - 14.2, 0, -DBR + s * 2.5, { c: W }); K.box('plain', 13.5, .3, .3, x - 12.2, 6.2, -DBR + s * 2.0, { c: W, rz: .12 }); K.cyl('steel', .03, .03, 6.2, x - 6.2, .1, -DBR + s * 2.0, 6); for (const u of [-14, -3]) K.box('brick', 1.6, 3.4, 1.2, x + u, -3.6, -DBR + s * 1.5); } K.box('plain', .4, .4, 5.4, x - 14.2, 6.1, -DBR, { c: W }); K.box('plain', .8, .7, 4.4, x - 18.4, 5.0, -DBR, { c: 0x2a3a46 }); yield; });
  // ciclisti sulla pista rossa
  const C = [[0xe2572b, 0x2b3a55, 0x6a4a2c], [0x2f7d8c, 0x3a3a3c, 0xd9c08a], [0xf0c23c, 0x35507a, 0x2a1c14], [0xf2f0ea, 0x7a2230, 0x9a9a98]].map(c => { const g = bikeG(...c).build(new THREE.Group()); return g; });
  NLS.forEach(([a, b], n) => { for (let i = 0; i < 5; i++) { const g = C[(i + n) % 4].clone(); g.visible = false; scene.add(g); BIKES.push({ g, a: a + 60, L: b - a - 150, p: h2(i, n, 41) * (b - a), dir: i % 2 ? 1 : -1, v: 4.4 + i * .3 }); } });
}
function bikesTick() { for (const k of BIKES) { const q = ((k.p + k.dir * k.v * S.t) % k.L + k.L) % k.L, d = k.a + q; k.g.visible = d > S.d - 60 && d < S.d + 420; if (!k.g.visible) continue; const p = pathAt(d, rcAt), u = 5.9 + k.dir * .5; k.g.position.set(p.x + p.rx * u, p.y, p.z + p.rz * u); k.g.rotation.y = Math.atan2(-p.fx * k.dir, -p.fz * k.dir); k.g.scale.setScalar(ss(0, 12, q) * (1 - ss(k.L - 12, k.L, q)) + .001); } }
