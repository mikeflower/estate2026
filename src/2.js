
// ===================== natura =====================
const GEO = {};
function leafTex(N, draw) { const c = mkC(N, N), g = c.getContext('2d'); draw(g, N); // i pixel trasparenti prendono il colore delle foglie, così i bordi non diventano neri
  const im = g.getImageData(0, 0, N, N), D = im.data; let r = 0, gg = 0, b = 0, n = 0; for (let i = 0; i < D.length; i += 4) if (D[i + 3] > 200) { r += D[i]; gg += D[i + 1]; b += D[i + 2]; n++; } for (let i = 0; i < D.length; i += 4) if (D[i + 3] < 30) { D[i] = r / n; D[i + 1] = gg / n; D[i + 2] = b / n; D[i + 3] = 1; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const softFoliage = m => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float wv = sin(uT*1.7+instanceMatrix[3].x*.4+instanceMatrix[3].z*.3+position.y*.6); transformed.x += wv*.012*max(position.y-1.,0.); \n#endif').replace('#include <common>', '#include <common>\nuniform float uT;'); s.uniforms.uT = skyU.t; }; return m; };
function makeNature() {
  const G = surf(512, 7, 2.2, (u, v) => { const n = fbm(u * 40, v * 40, 40, 4, 81), b = fbm(u * 150, v * 60, 150, 2, 82), c = .32 + n * .22 + b * .28; return [c * .98, c, c * .86, .95, b * .7 + n * .3]; });
  const RK = surf(512, 1, 3, (u, v) => { const n = fbm(u * 6, v * 10, 6 * 4096, 6, 83), w = fbm(u * 8, v * 8, 8, 6, 84), cr = abs(2 * fbm(u * 7, v * 7, 7, 5, 85) - 1), c = .30 + w * .3 + ss(0, .16, cr) * .12; return [c, c * .97, c * .92, .9, w + cr * .5]; });
  RK.map.repeat.set(1, 1);
  MAT.rock = STD({}, { map: RK.map, normalMap: RK.normalMap, roughness: .95 });
  MAT.terrain = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .97, map: G.map, normalMap: G.normalMap });
  MAT.terrain.onBeforeCompile = s => {
    s.uniforms.rockT = { value: RK.map };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float field;attribute vec2 ud;varying float vF;varying vec2 vU;varying vec3 vW,vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=field;vU=ud;vW=(modelMatrix*vec4(position,1.)).xyz;vN2=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vF;varying vec2 vU;varying vec3 vW,vN2;uniform sampler2D rockT;\nfloat hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}')
      .replace('#include <map_fragment>', '')
      .replace('#include <color_fragment>', `
      vec3 g1=texture2D(map,vW.xz/6.3).rgb,g2=texture2D(map,vW.zx/47.).rgb,g3=texture2D(map,vW.xz/310.).rgb;
      vec3 base=vColor*(g1*.55+g2*.45)*2.1*(.72+g3.g*.62);
      if(vF>.02){ vec2 q=vec2(vU.x+18.*sin(vU.y*.006),vU.y+vU.x*.18)/vec2(150.,215.);vec2 c=floor(q),f=fract(q);float k=hh(c);vec3 col;float per=1.4;
        if(k<.30)col=vec3(.62,.45,.17);else if(k<.45)col=vec3(.50,.40,.20);else if(k<.62)col=vec3(.10,.19,.045);else if(k<.74){col=vec3(.52,.38,.035);per=2.2;}else if(k<.84)col=vec3(.25,.17,.11);else col=vec3(.16,.25,.06);
        float fw=fwidth(vU.x)/per;float row=mix(sin((k<.5?vU.x:vU.x+vU.y*.3)*6.2832/per)*.5+.5,.5,clamp(fw*2.5,0.,1.));
        col*=(.72+.5*row)*(.55+g1.g*.9)*(.75+g3.g*.55);float ed=smoothstep(0.,.022,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));base=mix(base,mix(vec3(.10,.17,.05),col,ed),vF);}
      vec3 an=abs(vN2);vec3 r1=texture2D(rockT,vW.xy/38.).rgb*an.z+texture2D(rockT,vW.zy/38.).rgb*an.x+texture2D(rockT,vW.xz/38.).rgb*an.y;vec3 r2=texture2D(rockT,vW.xy/7.).rgb*an.z+texture2D(rockT,vW.zy/7.).rgb*an.x+texture2D(rockT,vW.xz/7.).rgb*an.y;
      vec3 rock=(r1*.6+r2*.4)*vec3(.92,.88,.82);float st=smoothstep(.20,.36,1.-vN2.y+(r1.g-.42)*.35+smoothstep(190.,330.,vW.y)*.18);
      base=mix(base,rock,st);float sn=smoothstep(395.,450.,vW.y+(r1.g-.4)*190.)*smoothstep(.62,.3,1.-vN2.y);base=mix(base,vec3(.86,.9,.95),sn);
      diffuseColor.rgb*=base;`);
  };
  const blob = (g, x, y, r, n, cols, s) => { for (let i = 0; i < n; i++) { const a = rnd() * 7, q = sqrt(rnd()) * r; g.save(); g.translate(x + cos(a) * q, y + sin(a) * q); g.rotate(rnd() * 7); g.fillStyle = pick(cols); g.beginPath(); g.ellipse(0, 0, s, s * .48, 0, 0, 7); g.fill(); g.restore(); } };
  const LEAF = leafTex(256, (g, N) => blob(g, N / 2, N / 2, N * .44, 330, ['#4f7330', '#5b8238', '#3f6127', '#6b9242', '#486b2c', '#365522'], 10));
  const SPR = leafTex(256, (g, N) => { for (let k = 0; k < 9; k++) { const y0 = N * .06 + k * N * .1; for (const s of [-1, 1]) { const L = N * (.16 + k * .036); g.strokeStyle = '#4a3a28'; g.lineWidth = 2; g.beginPath(); g.moveTo(N / 2, y0); g.quadraticCurveTo(N / 2 + s * L * .6, y0 + 8, N / 2 + s * L, y0 + 24); g.stroke(); for (let i = 0; i < 95; i++) { const t = rnd(), x = N / 2 + s * L * t, y = y0 + 24 * t * t; g.strokeStyle = pick(['#2c4a2c', '#365836', '#24402a', '#41683d', '#1f3723']); g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 7 + rr(-5, 5), y + rr(3, 17)); g.stroke(); } } } });
  const FAR = leafTex(256, (g, N) => { for (let y = 8; y < 250; y += 2.2) { const w = (y / 250) * 62 * (.7 + .3 * sin(y * .55)) + 3; for (let i = 0; i < 12; i++) { g.fillStyle = pick(['#24402a', '#2f4f30', '#1d3523', '#3a5d38']); g.fillRect(N / 2 + rr(-w, w), y + rr(-2, 5), 7, 3.4); } } });
  const fol = (map, c = 0xffffff) => softFoliage(new THREE.MeshStandardMaterial({ map, color: c, alphaTest: .42, side: THREE.DoubleSide, roughness: .88 }));
  MAT.leaf = fol(LEAF); MAT.spruce = fol(SPR); MAT.farTree = fol(FAR); MAT.bark = new THREE.MeshStandardMaterial({ color: 0x5b4a3a, roughness: .95 });
  // chioma: tanti rametti piatti con le normali rivolte verso l'esterno, per una luce morbida
  const cards = list => { const pos = [], nor = [], uv = [], idx = []; const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
    list.forEach(([px, py, pz, nx, ny, nz, w, h, dir, up], i) => { Z.set(...dir).normalize(); Y.set(...(up || [rr(-1, 1), rr(-1, 1), rr(-1, 1)])); X.crossVectors(Y, Z).normalize(); Y.crossVectors(Z, X).normalize(); const l = hypot(nx, ny, nz) || 1;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(px + X.x * a * w / 2 + Y.x * b * h / 2, py + X.y * a * w / 2 + Y.y * b * h / 2, pz + X.z * a * w / 2 + Y.z * b * h / 2); nor.push(nx / l, ny / l, nz / l); uv.push((a + 1) / 2, (b + 1) / 2); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; };
  const crown = (n, blobs, w) => { const L = []; for (let i = 0; i < n; i++) { const [bx, by, bz, r, ry] = blobs[i % blobs.length], a = rnd() * 2 * PI, c = rr(-.75, 1), s = sqrt(1 - c * c), q = r * rr(.62, 1); const nx = cos(a) * s, nz = sin(a) * s, W = w * rr(.8, 1.25); L.push([bx + nx * q, by + c * q * ry, bz + nz * q, bx * .3 + nx, c * .8 + .45, bz * .3 + nz, W, W, [nx + rr(-.8, .8), c + rr(-.8, .8), nz + rr(-.8, .8)]]); } return cards(L); };
  const trunk = (r, h, br) => { const L = [new THREE.CylinderGeometry(r * .55, r, h, 8).translate(0, h / 2, 0)]; for (let i = 0; i < br; i++) { const a = i * 2.4, g = new THREE.CylinderGeometry(r * .15, r * .42, h * .7, 5).translate(0, h * .35, 0); g.rotateZ(.75); g.rotateY(a); g.translate(0, h * (.72 + i * .05), 0); L.push(g); } return mergeGeometries(L); };
  GEO.oak = [crown(120, [[0, 6.6, 0, 2.7, .85], [1.7, 5.4, .7, 2, .8], [-1.6, 5.7, -.7, 2.1, .8], [.3, 5.3, -1.8, 1.9, .8], [-.4, 5.2, 1.8, 1.9, .8], [.2, 8.1, .2, 1.7, .8]], 1.75), trunk(.26, 4.6, 5)];
  GEO.plane = [crown(120, [[0, 8.4, 0, 2.5, 1], [1.2, 7, .8, 2, 1], [-1.3, 7.2, -.6, 2, 1], [0, 10.4, 0, 1.9, 1]], 1.7), trunk(.24, 6.4, 5)];
  GEO.poplar = [crown(110, [[0, 4, 0, 1.2, 1.5], [0, 7, 0, 1.45, 1.5], [0, 10, 0, 1.35, 1.5], [0, 13, 0, 1, 1.6]], 1.35), trunk(.2, 4, 0)];
  GEO.bush = [crown(34, [[0, .8, 0, .9, .8], [.8, .7, .2, .7, .8], [-.7, .6, .1, .7, .8]], 1.05), null];
  { const L = []; for (let k = 0; k < 13; k++) { const y = 1.4 + k * 1.0, R = (15 - y) * .235, n = k < 9 ? 7 : 5; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + k * .7, cx = cos(a), cz = sin(a); L.push([cx * R * .52, y, cz * R * .52, cx, .75, cz, R * 1.0, R * 1.35, [cx * .42, 1, cz * .42], [-cx, .5, -cz]]); } } L.push([0, 14.2, 0, 0, 1, .3, .9, 2.4, [0, 0, 1], [0, 1, 0]], [0, 14.2, 0, .3, 1, 0, .9, 2.4, [1, 0, 0], [0, 1, 0]]); GEO.spruce = [cards(L), new THREE.CylinderGeometry(.05, .24, 14, 7).translate(0, 7, 0)]; }
  GEO.far = [cards([0, 1, 2].map(i => { const a = i * PI / 3; return [0, 6.6, 0, cos(a) * .2, 1, sin(a) * .2, 9, 13.4, [cos(a), 0, sin(a)], [0, 1, 0]]; })), null];
  { const L = []; for (let i = 0; i < 10; i++) L.push([(i - 4.5) * .42, .95 + rr(-.12, .15), rr(-.15, .15), rr(-.3, .3), .9, rr(-.6, .6), .85, .8, [rr(-.5, .5), .2, i % 2 ? 1 : -1]]); GEO.vine = [cards(L), null]; }
  const TUFT = leafTex(128, (g, N) => { for (let i = 0; i < 46; i++) { const x = rr(14, 114); g.strokeStyle = pick(['#4f6a2c', '#5b7533', '#456026', '#6d7a3a', '#83803f']); g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, N); g.quadraticCurveTo(x + rr(-6, 6), N * .5, x + rr(-24, 24), rr(6, 70)); g.stroke(); } });
  MAT.tuft = fol(TUFT); GEO.tuft = [cards([[0, .26, 0, 0, 1, 0, .9, .55, [0, 0, 1], [0, 1, 0]], [0, .26, 0, 0, 1, 0, .9, .55, [1, 0, .3], [0, 1, 0]]]), null];
}
const FOL = { spruce: 'spruce', far: 'farTree', tuft: 'tuft' };

// ===================== mondo a pezzi: si accende solo ciò che sta vicino =====================
const chunks = [];
// ogni regione sa costruirsi da sola: si prepara quando l'auto si avvicina e si libera quando è lontana
const REG = []; let curR = null, job = null, workMs = 0;
const CART = []; // cartelli stradali: metro e pannelli, per mostrarli anche in grande
const region = (d0, d1, near, gen) => { REG.push({ d0, d1, near, gen, st: 0, ch: [] }); };
const addChunk = (g, d0, d1, near) => { const c = { g, d0, d1, near }; chunks.push(c); if (curR) { curR.ch.push(c); g.visible = false; } if (!g.parent) scene.add(g); return g; };
function cull(d) { for (const c of chunks) c.g.visible = c.d1 > d - 420 && c.d0 < d + c.near; }
function nextReg(d, k, m) { let best = null, bv = 1e9; for (const r of REG) if (!r.st && r.d1 > d - 460 && r.d0 < d + r.near * k + m) { const v = max(r.d0 - d, 0) / r.near; if (v < bv) { bv = v; best = r; } } return best; }
function work(d, ms, k = 1, m = 420) { // lavora per qualche millisecondo; vero = tutto pronto
  const t0 = performance.now(); for (;;) {
    if (!job) { const r = nextReg(d, k, m); if (!r) { workMs = performance.now() - t0; return true; } seed = (r.d0 * 31 + REG.indexOf(r) * 977) | 0; r.st = 1; job = { r, it: r.gen() }; }
    curR = job.r; let q; try { q = job.it.next(); } catch (e) { console.error(e.stack || e); q = { done: true }; } curR = null; if (q.done) { job.r.st = 2; job = null; }
    if (performance.now() - t0 > ms) { workMs = performance.now() - t0; return false; } }
}
const freeG = g => g.traverse(o => { if (o.isInstancedMesh) o.dispose(); else if (o.geometry && !g.userData.shared) o.geometry.dispose(); if (o.material && o.material.userData.own) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
function release(d) { for (const r of REG) if (r.st === 2 && !kept(r) && (r.d1 < d - 1100 || r.d0 > d + r.near + 1600)) { for (const c of r.ch) { scene.remove(c.g); freeG(c.g); c.dead = 1; } r.ch = []; r.st = 0; for (let i = chunks.length - 1; i >= 0; i--) if (chunks[i].dead) chunks.splice(i, 1); } }
async function ensure(d, msg) { const tot = () => REG.reduce((n, r) => n + (r.st < 2 && r.d1 > d - 460 && r.d0 < d + r.near * .6 ? 1 : 0), 0), n0 = tot() || 1; while (!work(d, 45, .6, 0)) { msg && msg(1 - tot() / n0); await new Promise(r => setTimeout(r, 0)); } }
const SPIN = [];                                                // pale che girano: mulini
function scatter(kind, list, parent, cast = true) { // list: [x, y, z, scala, tinta]
  if (!list.length) return; const [leaf, trunk] = GEO[kind];
  for (const [g, m] of [[leaf, MAT[FOL[kind] || 'leaf']], [trunk, MAT.bark]]) { if (!g) continue; const im = new THREE.InstancedMesh(g, m, list.length); list.forEach(([x, y, z, s, t], i) => { im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, x * 7.13 + z, 0)), _s.set(s, s * (.9 + h2(i, 3, 5) * .25), s))); if (m !== MAT.bark) im.setColorAt(i, c1.setHSL(.24 + (h2(i, 7, 2) - .5) * .06, .16, t || .8)); }); im.castShadow = cast; im.receiveShadow = kind !== 'far'; parent.add(im); }
}
const freeSpot = (u, d) => { if (abs(u) < 21 || u > 0 && (abs(d - LXD) < 215 && u < 36 || abs(d - LXD) < 60 && u < 66)) return false; if (inNL(d) && (d > HW0 && d < HW0 + 500 || d > HW1 - 500 && d < HW1) && abs(u - veer(d)) < 44) return false; if (abs(u - RAILU) < 11 && d > 4540 && d < 7420) return false; if (u < -20 && u > (nearSt(d) ? -112 : -64) && RAILB.some(([a, b]) => d > a - 30 && d < b + 30)) return false; if (viaK(d) > .1 && abs(u) < 60) return false; if (hypot(u - 185, d - 1950) < 46) return false; if (hasR(d) && abs(u - uR(d)) < 45) return false; if (u > 262 && seaK(d) > .02) return false; if (d > TUN[0] - 25 && d < TUN[1] + 25 && abs(u) < 60) return false; const q = detAt(d); if (!q) return true; if (inCity(d)) return u < 105 || u > 390; return abs(u - offAt(d)) > 15 && !(u > 0 && u < offAt(d) && offAt(d) < 40); };

const COLS = [0, 5, 10, 17, 21, 26, 32, 40, 50, 62, 76, 92, 110, 132, 156, 182, 210, 240, 275, 312, 352, 395, 440, 490, 545, 605, 670, 740, 820, 910, 1010, 1130, 1300, 1550, 1900];
const US = [...COLS.slice(1).reverse().map(v => -v), ...COLS];
const XC = [[B.dinant - 220, Q.dinant.c + 200, [158, 160.8, 162.7, 227.3, 229.2, 284, 291, 298, 305, 316, 328, 340]], [B.cadzand - 330, Q.cadzand.c + 330, [253, 256, 259, 262, 265, 268, 271, 274, 278, 282, 286, 290, 296, 306, 314, 320, 326, 335, 350]], [B.breskens - 330, Q.breskens.c + 330, [262, 268, 286, 296, 306, 320, 335, 350]], ...CUTS.map(c => [c[0] - 1, c[1] + 1, [c[2] - .5, c[2], c[3], c[3] + .5]])];
function* terrainChunk(d0, d1) {
  const R = [], ex = [], us = US.slice(); for (let i = 0; i <= Math.round((d1 - d0) / 10); i++) R.push(d0 + i * 10); for (const c of CUTS) for (const v of [c[0] - .5, c[0], c[1], c[1] + .5]) if (v > d0 && v < d1) ex.push(v); for (const [a, b, l] of XC) if (a < d1 && b > d0) us.push(...l);
  const RW = [...new Set([...R, ...ex])].sort((a, b) => a - b), UU = [...new Set(us)].sort((a, b) => a - b), nr = RW.length - 1, nu = UU.length, pos = [], col = [], fld = [], ud = [], uv = [], idx = [];
  for (let i = 0; i <= nr; i++) { if (i % 5 === 4) yield; let d = RW[i]; if (i === 0) d += .01; if (i === nr) d -= .01;
    const k = alpK(d), dry = ss(7700, 8400, d);
    const sk = seaK(d); for (const u of UU) { const y = terrain(u, d), x = roadX(d) + u; pos.push(x, y, -d); ud.push(u, d); uv.push(x, d);
      const n = fbm(x / 45, d / 45, BIG, 3, 61); c1.setRGB(.105 + n * .07 + dry * .05, .175 + n * .06 + dry * .015, .045 + n * .02).lerp(c2.setRGB(.10, .19, .05), k * .6); if (sk && u > 0) c1.lerp(c2.setRGB(.50, .42, .29), ss(274, 292, u) * sk); if (u > 250 && sk) { const cz = seaAt('cadzand', d); if (cz) { const wet = ss(312, 321, u) * (1 - ss(324, 340, u)); c1.lerp(c2.setRGB(.98, .80, .54), ss(251, 257, u) * cz).multiplyScalar(1 - .42 * wet * cz); } } if (hasR(d) && y < roadY(d) - 1) c1.setRGB(.16, .14, .10); col.push(c1.r, c1.g, c1.b);
      const q = detAt(d), away = q ? (u > 0 ? 440 : 46) : 44; fld.push(inCity(d) && u > 0 && u < 440 ? 0 : ss(away, away + 6, abs(u)) * (1 - ss(.02, .2, k)) * (d > 4850 && u < 0 && abs(u) > 200 && d < 7400 ? .0 : 1) * (d > 10300 && d < Q.dinant.e + 200 ? .25 : 1) * (sk && u > 250 ? 0 : 1)); } }
  for (let i = 0; i < nr; i++) for (let j = 0; j < nu - 1; j++) { const a = i * nu + j; idx.push(a, a + 1, a + nu, a + 1, a + nu + 1, a + nu); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('field', new THREE.Float32BufferAttribute(fld, 1)); g.setAttribute('ud', new THREE.Float32BufferAttribute(ud, 2)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, MAT.terrain); m.receiveShadow = true; addChunk(new THREE.Group().add(m), d0, d1, 2600);
}
function* vegetation(d0, d1) {
  const L = { oak: [], poplar: [], spruce: [], far: [], bush: [], vine: [], tuft: [] }, mid = (d0 + d1) / 2, k = alpK(mid), city = inCity(mid);
  const put = (kind, u, d, s, t) => { if (!freeSpot(u, d) || kind !== 'tuft' && d > 4930 && d < 5920 && u > -180 && u < 96) return; const y = terrain(u, d); if (abs(terrain(u + 3, d) - y) > 4.2) return; L[kind].push([roadX(d) + u, y - .12, -d, s, t]); };
  const side = () => rnd() < .5 ? -1 : 1, dd = () => rr(d0, d1);
  if (k > .1) { for (let i = 0; i < 80 * k; i++) put('spruce', side() * (24 + rnd() * rnd() * 150), dd(), rr(.7, 1.35), rr(.62, .9)); for (let i = 0; i < 420 * k; i++) put('far', side() * rr(120, 620), dd(), rr(.7, 1.3), rr(.5, .8)); for (let i = 0; i < 26 * k; i++) put('oak', side() * rr(24, 80), dd(), rr(.6, 1.1), rr(.7, .95)); }
  yield; const wd = ss(10300, 10600, mid) * (1 - ss(Q.dinant.e, Q.dinant.e + 500, mid)); if (wd) { for (let i = 0; i < 46 * wd; i++) put(rnd() < .5 ? 'spruce' : 'oak', side() * (24 + rnd() * rnd() * 150), dd(), rr(.7, 1.2), rr(.6, .88)); for (let i = 0; i < 150 * wd; i++) put('far', side() * rr(130, 640), dd(), rr(.7, 1.2), rr(.52, .8)); } yield;
  if (k < .8) { const q = 1 - k;
    for (let i = 0; i < 16 * q; i++) put('oak', side() * (24 + rnd() * rnd() * 230), dd(), rr(.7, 1.35), rr(.62, .92));
    if (rnd() < .6 * q) { const u = side() * rr(60, 210), kind = pick(['poplar', 'oak']); for (let d = d0; d < d1; d += kind === 'oak' ? 9 : 6.5) put(kind, u + rr(-1, 1), d, rr(.85, 1.2), rr(.68, .85)); }
    if (rnd() < .7 * q) { const u = side() * rr(240, 480), c = dd(); for (let i = 0; i < 42; i++) put('oak', u + rr(-50, 50), clamp(c + rr(-60, 60), d0, d1), rr(.9, 1.5), rr(.5, .7)); }
    if (city) for (let i = 0; i < 40; i++) put('oak', rr(30, 104), dd(), rr(.7, 1.2), rr(.65, .9)); }
  for (let i = 0; i < 34; i++) { const s = side(); put('bush', s * rr(21.5, 34), dd(), rr(.6, 1.4), rr(.62, .9)); }
  yield; for (let i = 0; i < 900; i++) { if (i % 300 === 299) yield; put('tuft', side() * (21 + rnd() * rnd() * 26), dd(), rr(.6, 1.25), rr(.55, .8)); }
  if (mid > 4900 && mid < 7600) { // vigneti: filari ai due lati dell'autostrada, a riquadri con orientamento diverso
    const V = (u, d, r) => { if (abs(u - RAILU) < 7.5 && d < 7420) return; const y = terrain(u, d); L.vine.push([roadX(d) + u, y, -d, 1.22, r]); }, B0 = 118, near = mid < 5920;
    for (const [s, a, b] of near ? [[-1, 25, 122], [1, 24, 84]] : [[-1, 52, 122]]) for (let k = floor(d0 / B0); k * B0 < d1; k++) { const e0 = max(d0, k * B0 + 5), e1 = min(d1, (k + 1) * B0 - 3), cross = (k + (s > 0 ? 1 : 0)) % 2;
      if (cross) { for (let d = Math.ceil(e0 / 2.9) * 2.9; d < e1; d += 2.9) for (let u = a; u < b; u += 4.3) if (u % 62 > 5) V(s * u, d, 0); } else for (let u = a; u < b; u += 2.9) if (u % 62 > 5) for (let d = e0; d < e1; d += 4.3) V(s * u, d, 1); } }
  yield; const nearG = new THREE.Group(), farG = new THREE.Group();
  scatter('oak', L.oak, farG); scatter('poplar', L.poplar, farG); scatter('far', L.far, farG, false); scatter('spruce', L.spruce, farG); scatter('bush', L.bush, nearG); scatter('tuft', L.tuft, nearG, false);
  if (L.vine.length) { const im = new THREE.InstancedMesh(GEO.vine[0], MAT.leaf, L.vine.length); L.vine.forEach(([x, y, z, s, r], i) => { im.setMatrixAt(i, _m.compose(_p.set(x, y - .1, z), _q.setFromEuler(_e.set(0, r ? PI / 2 : 0, 0)), _s.set(1, s, 1))); im.setColorAt(i, c1.setHSL(.235, .42, .68 + h2(i, 3, 9) * .14)); }); im.receiveShadow = true; addChunk(new THREE.Group().add(im), d0, d1, 850); }
  addChunk(nearG, d0, d1, 240); addChunk(farG, d0, d1, 1500);
}

// nastro lungo il percorso: profilo = [spostamento laterale, altezza, u]
function ribbon(d0, d1, step, prof, off, vLen, mat, near = 1600, dir = 1) {
  const n = max(1, Math.round((d1 - d0) / step)), pos = [], uv = [], idx = [], np = prof.length; let v = 0;
  for (let i = 0; i <= n; i++) { const d = d0 + (d1 - d0) * i / n, p = pathAt(d, off); if (i) v += p.L * (d1 - d0) / n; for (const [u, y, tu] of prof) { pos.push(p.x + p.rx * u, p.y + y, p.z + p.rz * u); uv.push(tu, v / vLen); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < np - 1; j++) { const a = i * np + j; idx.push(a, a + 1, a + np, a + 1, a + np + 1, a + np); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pos.length).fill(1), 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; addChunk(new THREE.Group().add(m), d0, d1, near); return m;
}
const zero = () => 0;
function signCv(lines, bg, fg, w, h, border) {
  const c = mkC(w, h), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = border || fg; g.lineWidth = h * .035; g.beginPath(); g.roundRect(h * .04, h * .04, w - h * .08, h * .92, h * .07); g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length; lines.forEach(([t, s], i) => { let f = h * s; g.font = `800 ${f}px Overpass,Arial`; while (g.measureText(t).width > w * .88) { f *= .94; g.font = `800 ${f}px Overpass,Arial`; } g.fillText(t, w / 2, h * ((i + .5) / n * .84 + .125)); });
  return c;
}
function signTex(...a) { const t = new THREE.CanvasTexture(signCv(...a)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; const m = new THREE.MeshStandardMaterial({ map: t, roughness: .5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .1 }); m.userData.own = 1; return m; }
function panel(mat, w, h, x, y, z, ry, parent) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry || 0; m.castShadow = true; parent.add(m); return m; }
function gantry(d, a, b, it) { // portale sopra la carreggiata
  const K = new Kit(), G = new THREE.Group(), bg = it ? '#08703a' : '#0a4a9c', x = roadX(d), y = roadY(d); K.push(x, y, -d); for (const u of [1.0, 16.4]) K.box('steel', .32, 7.6, .32, u, 0, 0); for (const yy of [6.9, 7.5]) K.box('steel', 15.6, .14, .14, 8.7, yy, 0); for (let i = 0; i < 15; i++) K.box('steel', .07, .72, .07, 1.5 + i, 6.9, 0, { rz: i % 2 ? .6 : -.6 });
  K.box('steel', 6.1, 2.5, .08, 5.2, 5.75, .14); K.box('steel', 6.1, 2.5, .08, 12, 5.75, .14); K.build(G); panel(signTex(a, bg, '#fff', 1024, 420), 6, 2.4, x + 5.2, y + 7, -d + .25, 0, G); panel(signTex(b, bg, '#fff', 1024, 420), 6, 2.4, x + 12, y + 7, -d + .25, 0, G); addChunk(G, d, d, 700);
}
function roadSign(d, u, lines, bg, fg, w, h, border, off = zero, yb = 1.5) { const p = pathAt(d, off), K = new Kit(), G = new THREE.Group(), ry = Math.atan2(-p.fx, -p.fz), x = p.x + p.rx * u, z = p.z + p.rz * u; K.push(x, p.y, z, ry); for (const s of [-.36, .36]) K.cyl('steel', .05, .05, yb + h, s * w, 0, -.05, 8); K.box('steel', w, h, .04, 0, yb, -.04); K.build(G); panel(signTex(lines, bg, fg, 1024, Math.round(1024 * h / w), border), w, h, x + sin(ry) * .02, p.y + yb + h / 2, z + cos(ry) * .02, ry, G); addChunk(G, d, d, 500); }

function buildWorld() {
  MAT.terrain.envMapIntensity = .7;
  for (let d = 0; d < END; d += 200) { region(d, d + 200, 2600, () => terrainChunk(d, d + 200)); region(d, d + 200, 1500, () => vegetation(d, d + 200)); }
  const RP = s => [[0, .42, 0], [s * .09, .48, .1], [s * .09, .56, .2], [s * .02, .61, .3], [s * .09, .66, .4], [s * .09, .74, .5], [0, .8, .6]];
  MAT.rail = MAT.steel.clone(); MAT.rail.side = THREE.DoubleSide; MAT.rail.metalness = .45; MAT.rail.color.set(0xc4c6c6); MAT.rail.roughness = .5;
  const railOff = d => abs(d - LXD) < 215 || DET.some(q => (d > q.a - 40 && d < q.b) || (d > q.c && d < q.e + 60)), pg = new THREE.BoxGeometry(.1, .8, .06).translate(0, .4, 0), pm = new THREE.MeshStandardMaterial({ color: 0x9ba1a7, metalness: .8, roughness: .45 });
  // autostrada: due carreggiate di 13 m, spartitraffico e guardrail
  for (let d0 = 0; d0 < END; d0 += 200) region(d0, d0 + 200, 2200, function* () {
    const postL = []; for (const d of [d0, d0 + 100]) { if (d >= HW0 && d < HW1) continue; const inT = d >= TUN[0] - 1 && d < TUN[1] - 50, near = DET.some(q => (d + 100 > q.a - 180 && d < q.a + 130) || (d + 100 > q.c + 200 && d < q.e + 60));
      ribbon(d, d + 100, 5, [[2.4, 0, 0], [15.4, 0, 1]], zero, 12, inT ? MAT.roadT : near ? MAT.roadExit : MAT.road, 2200); ribbon(d, d + 100, 5, [[-15.4, 0, 1], [-2.4, 0, 0]], zero, 12, inT ? MAT.roadT : MAT.road, 2200);
      if (d >= TUN[0] - 1 && d < TUN[1]) continue; ribbon(d, d + 100, 10, [[-2.4, .02, 0], [2.4, .02, 4.8]], zero, 1, MAT.concrete, 900); yield;
      for (const [u, s] of [[1.7, 1], [-1.7, -1], [15.9, -1], [-15.9, 1]]) { if (u > 10 && (railOff(d) || railOff(d + 100) || railOff(d + 50))) continue; ribbon(d, d + 100, 10, RP(s).map(p => [p[0] + u, p[1], p[2]]), zero, 1, MAT.rail, 600).castShadow = true; for (let k = 0; k < 25; k++) postL.push([roadX(d + k * 4) + u - s * .05, roadY(d + k * 4), -(d + k * 4)]); } yield; }
    if (postL.length) { const im = new THREE.InstancedMesh(pg, pm, postL.length); postL.forEach((p, i) => im.setMatrixAt(i, _m.makeTranslation(...p))); addChunk(new THREE.Group().add(im), d0, d0 + 200, 260); }
  });
  // svincoli e rientri
  const rampP = [[-4, 0, 0], [4, 0, 1]];
  for (const q of DET) for (const [a, b] of [[q.a, q.b], [q.c, q.e]]) { if (a < 0 || a > END || a >= NL0 - 1 && b <= NL1 + 1) continue; region(a, b, 1500, function* () { for (let d = a; d < b - 1; d += 75) { ribbon(d, min(b, d + 75), 3, rampP.map(p => [p[0], -.03, p[2]]), offAt, 8, MAT.ramp, 900); yield; } }); }
  // viadotti: impalcato, parapetti, pile e fiume
  for (const [a, b] of VIA) region(a, b, 1600, function* () {
    for (const s of [-1, 1]) { ribbon(a, b, 10, s > 0 ? [[15.4, 0, 0], [16.6, 0, 1.2], [16.6, -1.1, 2.3], [12.5, -1.6, 6.5], [11, -3.4, 8.5], [4, -3.4, 15.5], [2.4, -1.4, 18]] : [[-2.4, -1.4, 0], [-4, -3.4, 2.5], [-11, -3.4, 9.5], [-12.5, -1.6, 11.5], [-16.6, -1.1, 15.7], [-16.6, 0, 16.8], [-15.4, 0, 18]], zero, 1, MAT.concrete, 1600).castShadow = true; yield; }
    const K = new Kit(); for (let d = a + 55; d < b - 40; d += 46) for (const s of [-1, 1]) { K.push(roadX(d) + s * 7.5, 0, -d); const t = terrain(s * 7.5, d), y = roadY(d) - 3.4; K.box('concrete', 4.6, y - t + 3, 2.4, 0, t - 3, 0); K.box('concrete', 7.4, 1.6, 2.8, 0, y - 1.6, 0); K.pop(); } addChunk(yield* K.gen(), a, b, 1600);
    const m = (a + b) / 2, wg = new THREE.PlaneGeometry(1500, 46, 1, 1).rotateX(-PI / 2), uv = wg.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * 1500, uv.getY(i) * 46); const w = new THREE.Mesh(wg, MAT.water); w.position.set(roadX(m), terrain(0, m) + 1.4, -m); w.rotation.y = .12; w.receiveShadow = true; addChunk(new THREE.Group().add(w), a, b, 1500);
  });
  roadsNL(); tunnel(); signs();
}

// ===================== galleria del Monte Bianco =====================
const lampsD = [];
function tunnel() {
  const [a, b] = TUN, CX = 8.9, R = 7.3, arc = c => { const p = [[c - 6.9, 0, 0], [c - 6.9, 1.1, 1.1]]; for (let i = 0; i <= 18; i++) { const t = PI - i / 18 * PI; p.push([c + cos(t) * R, 1.1 + sin(t) * (R - .9), 1.1 + i / 18 * 21]); } p.push([c + 6.9, 0, 23]); return p; };
  MAT.liner = noSun(MAT.concrete.clone()); MAT.liner.side = THREE.DoubleSide; MAT.liner.color.set(0xd8d4c8); MAT.tiles = noSun(new THREE.MeshStandardMaterial({ color: 0xe9e6da, roughness: .32, side: THREE.DoubleSide })); MAT.stripL = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd9a0, emissiveIntensity: 6 }); MAT.stripW = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeaf4ff, emissiveIntensity: 4 });
  MAT.fan = noSun(MAT.steel.clone()); MAT.fan.color.set(0x8a8f94); MAT.fan.metalness = .2;
  region(a, b, 1000, function* () {
  for (const c of [CX, -CX]) for (let d = a; d < b; d += 70) {
    ribbon(d, d + 70, 7, arc(c), zero, 1, MAT.liner, 900); if (c < 0) continue;
    for (const s of [-1, 1]) { ribbon(d, d + 70, 7, s < 0 ? [[c - 7.13, .9, 0], [c - 7.12, 3.1, 1]] : [[c + 7.12, 3.1, 0], [c + 7.13, .9, 1]], zero, 1, MAT.tiles, 900); ribbon(d, d + 70, 7, s < 0 ? [[c - 6.9, .25, 0], [c - 6.1, .25, 1], [c - 6.1, 0, 1.2]] : [[c + 6.1, 0, 0], [c + 6.1, .25, .2], [c + 6.9, .25, 1]], zero, 1, MAT.concreteT, 900); } yield;
  }
  const K = new Kit(), G = new THREE.Group(); 
  for (let d = a + 6; d < b; d += 12) { lampsD.push(d); K.push(roadX(d) + CX, roadY(d), -d); for (const s of [-1, 1]) K.box('stripL', .34, .09, 2.6, s * 2.6, 6.75, 0); if (floor(d / 12) % 2) { K.box('stripW', .1, .14, .5, -6.75, 1.0, 0); K.box('stripW', .1, .14, .5, 6.75, 1.0, 0); } if (floor(d / 12) % 7 === 3) { for (const s of [-1, 1]) K.add('fan', new THREE.CylinderGeometry(.6, .6, 3.6, 20), s * .95, 6.35, 3, { rx: PI / 2 }); K.box('lampOn', .06, .9, .9, 6.7, 2.4, 0); } K.pop(); }
  yield* K.gen(G, { cast: false }); addChunk(G, a, b, 900);
  });
  // portali
  for (const [d, s] of [[a, 1], [b, -1]]) region(d, d, 1500, function* () {
    const K = new Kit(), G = new THREE.Group(), y = roadY(d), W = 50, H = 21, hs = []; K.push(0, y, -d + s * .2, s > 0 ? 0 : PI);
    for (const c of [-CX, CX]) { const p = new THREE.Path(); p.moveTo(c - 6.9, -.4); p.lineTo(c - 6.9, 1.1); p.absellipse(c, 1.1, R, R - .9, PI, 0, true, 0); p.lineTo(c + 6.9, -.4); p.closePath(); hs.push(p); }
    K.ext('ashlar', [[-W, -1.4], [W, -1.4], [W, 15], [38, H], [-38, H], [-W, 15]], 1.4, 0, 0, 0, {}, hs); K.box('concrete', 78, 1.1, 2.2, 0, H - .4, .1);
    for (const c of [-CX, CX]) { const p = new THREE.Shape(); p.absellipse(0, 1.1, R + 1.1, R + .2, 0, PI, false, 0); p.lineTo(-R - 1.1, -.4); p.lineTo(-R, -.4); p.lineTo(-R, 1.1); p.absellipse(0, 1.1, R, R - .9, PI, 0, true, 0); p.lineTo(R, -.4); p.lineTo(R + 1.1, -.4); p.closePath(); K.ext('concrete', p, 2.4, c, 0, .8); }
    for (let i = -5; i <= 5; i++) if (abs(i) !== 1 || 1) K.box('concrete', 1.3, H - 1, 1.2, i * 8.6 + (i ? 0 : 0), i % 2 === 0 ? 0 : 10, .5);
    K.build(G); const it = s > 0; panel(signTex(it ? [['TRAFORO DEL MONTE BIANCO', .3], ['Italia – Francia  ·  11,6 km', .2]] : [['TUNNEL DU MONT-BLANC', .32], ['France – Italie  ·  11,6 km', .2]], '#0a4a9c', '#fff', 2048, 380), 21, 3.9, 0, y + 14, -d + s * 1.9, s > 0 ? 0 : PI, G); addChunk(G, d, d, 1500);
  });
  // il Monte Bianco: un massiccio innevato che riempie la valle all'uscita
  region(b, 4400, 560, function* () {
    const p0 = pathAt(b + 60, zero), nx = 150, nz = 60, W = 5600, D = 2300, pos = [], idx = [], col = [], hz = [];
    const top = x => 1330 * exp(-(((x + 60) / 560) ** 2)) + 1010 * exp(-(((x + 900) / 520) ** 2)) + 930 * exp(-(((x - 820) / 330) ** 2)) + 760 * exp(-(((x - 1500) / 480) ** 2)) + 640 * exp(-(((x + 1750) / 520) ** 2));
    const H = (x, z) => { const v = clamp(1 - abs(z) / (D * .5), 0, 1), rg = 1 - abs(2 * fbm(x / 420 + 30, z / 420 + 30, BIG, 5, 141) - 1), r2 = 1 - abs(2 * fbm(x / 130 + 9, z / 130 + 9, BIG, 4, 147) - 1); return top(x) * v ** 1.05 * (.70 + .30 * rg) * (1 - .10 * (1 - r2) * (1 - v * .6)) + (r2 - .5) * 90 * v + (rg - .5) * 150 * v * (1 - v) * 2 - 60; };
    for (let j = 0; j <= nz; j++) { for (let i = 0; i <= nx; i++) { const x = (i / nx - .5) * W, z = (j / nz - .62) * D, y = H(x, z); pos.push(x, y, z); } if (j % 6 === 5) yield; }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const N = g.attributes.normal; yield;
    for (let i = 0; i < N.count; i++) { const y = pos[i * 3 + 1], x = pos[i * 3], z = pos[i * 3 + 2], n = fbm(x / 70 + 3, z / 70 + 3, BIG, 3, 151), rock = (1 - ss(.50, .68, N.getY(i) + (n - .5) * .25)) * (1 - ss(900, 1150, y) * .75), low = 1 - ss(220, 420, y + (n - .5) * 160); c1.setRGB(.88, .92, .98).lerp(c2.setRGB(.27, .26, .29), rock).lerp(c2.setRGB(.10, .16, .12), low); col.push(c1.r, c1.g, c1.b); hz.push(.20 + .42 * (1 - ss(0, 1100, y))); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('hz', new THREE.Float32BufferAttribute(hz, 1));
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, fog: false, transparent: true, envMapIntensity: .7 }); m.onBeforeCompile = s => { s.uniforms.air = { value: scene.fog.color }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float hz;varying float vHz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHz=hz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 air;varying float vHz;').replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,air,vHz);\n#include <opaque_fragment>'); };
    const M = new THREE.Mesh(g, m); M.position.set(p0.x + p0.fx * 3300, roadY(b) - 40, p0.z + p0.fz * 3300); M.rotation.y = Math.atan2(-p0.fx, -p0.fz); M.frustumCulled = false; M.renderOrder = -.5; M.onBeforeRender = () => { m.opacity = 1 - ss(4250, 4780, S.d); }; addChunk(new THREE.Group().add(M), b, 4400, 560);
  });
  // confine a metà galleria
  region((a + b) / 2, (a + b) / 2, 600, function* () {
  const m = (a + b) / 2, G2 = new THREE.Group(), y = roadY(m); const fl = (cols, u) => { const c = mkC(300, 200), g = c.getContext('2d'); cols.forEach((q, i) => { g.fillStyle = q; g.fillRect(i * 100, 0, 100, 200); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; panel(new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .7 }), 1.8, 1.2, CX + u, y + 6, -m, 0, G2); };
  fl(['#008C45', '#F4F5F0', '#CD212A'], -4); fl(['#002395', '#ffffff', '#ED2939'], 4); const sM = signTex([['ITALIA  |  FRANCE', .5]], '#0a4a9c', '#fff', 1024, 200); sM.emissiveIntensity = .8; panel(sM, 5.6, 1.1, CX, y + 6, -m, 0, G2); addChunk(G2, m, m, 500);
  });
}
function signs() {
  const G = (...a) => { const bg = a[3] ? '#08703a' : '#0a4a9c'; CART.push({ d: a[0], p: [[a[1], bg, '#fff', 1024, 420], [a[2], bg, '#fff', 1024, 420]] }); region(a[0], a[0], 900, function* () { gantry(...a); }); }, R = (...a) => { CART.push({ d: a[0], p: [[a[2], a[3], a[4], 1024, Math.round(1024 * a[6] / a[5]), a[7]]] }); region(a[0], a[0], 700, function* () { roadSign(...a); }); };
  G(1330, [['A5  AOSTA', .3], ['M. BIANCO', .3]], [['IVREA', .3], ['PONT-ST-MARTIN', .24]], 1); G(2700, [['TRAFORO DEL', .24], ['M. BIANCO', .32]], [['COURMAYEUR', .28], ['ENTRÈVES', .26]], 1);
  R(3640, 18.6, [['FRANCE', .42]], '#0a3a8c', '#fff', 3.4, 2.2, '#ffd23f'); G(3820, [['GENÈVE', .3], ['MÂCON', .3]], [['CHAMONIX', .3], ['MONT-BLANC', .26]]);
  R(4900, 18.8, [['Bourgogne', .3], ['terre de grands vins', .19]], '#6b3a1c', '#fff', 4.6, 2.7); G(5250, [['DIJON', .34], ['NANCY', .34]], [['BEAUNE', .32], ['Hospices', .24]]);
  G(5560, [['NANCY', .32], ['METZ', .32]], [['DIJON', .34], ['centre  ·  1 km', .24]]); G(5960, [['NANCY  ↑', .36]], [['DIJON', .34], ['centre  ↗', .28]]);
  R(7780, 18.8, [['NANCY  215', .3], ['METZ  265', .3]], '#0a4a9c', '#fff', 4.4, 2.6); R(8020, 18.8, [['Lorraine', .32], ['pays de la mirabelle', .19]], '#6b3a1c', '#fff', 4.6, 2.7);
  G(8450, [['METZ', .32], ['LUXEMBOURG', .28]], [['NANCY', .34], ['centre  ·  1 km', .24]]); G(8860, [['METZ  ↑', .36]], [['NANCY', .34], ['centre  ↗', .28]]);
  R(690, 6.6, [['A5  AOSTA', .34], ['M. BIANCO', .3]], '#08703a', '#fff', 3.6, 1.9, 0, offAt); R(6410, 5.6, [['DIJON', .5]], '#fff', '#111', 2.6, 1, '#c8102e', offAt, 1.7); R(7230, 6.6, [['A31  NANCY', .34], ['METZ', .3]], '#0a4a9c', '#fff', 3.6, 1.9, 0, offAt); R(9310, 5.6, [['NANCY', .5]], '#fff', '#111', 2.6, 1, '#c8102e', offAt, 1.7);
}
