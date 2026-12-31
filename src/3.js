
// ===================== automobili =====================
// carrozzeria: sezioni trasversali lungo z (muso verso -z). Colonne: z, fondo, mezza larghezza, y larghezza max, y spalla, mezza larghezza cofano, y cofano, y centro
function loftBody(keys, nz, nose, tail) {
  const f = [1, 2, 3, 4, 5, 6, 7].map(i => pchip(keys.map(k => [k[0], k[i]]))), M = 22, z0 = keys[0][0], z1 = keys[keys.length - 1][0], rows = [];
  const sec = z => { const [yb, w, ym, ys, wd, yd, yc] = f.map(q => q(z)); const c = new THREE.CatmullRomCurve3([[0, yb], [w * .55, yb], [w * .90, yb + .015], [w * .985, yb + .12], [w, ym], [w * .965, ys], [wd, yd], [wd * .52, yd * .3 + yc * .7], [0, yc]].map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal'); const h = []; for (let i = 0; i <= M; i++) { const p = c.getPoint(i / M); h.push([max(0, p.x), p.y]); } const r = h.map(p => [p[0], p[1]]); for (let i = M - 1; i > 0; i--) r.push([-h[i][0], h[i][1]]); return r; };
  const cap = (z, s, D) => [.02, .2, .5, .8, 1].map((t, i) => { const r = sec(z), cy = (f[0](z) + f[6](z)) / 2, k = [.965, .84, .6, .3, 0][i]; return { z: z + s * D * [.35, .72, .92, .99, 1][i], r: r.map(p => [p[0] * k, cy + (p[1] - cy) * k]) }; });
  cap(z0, -1, nose).reverse().forEach(q => rows.push(q)); for (let i = 0; i <= nz; i++) { const z = lerp(z0, z1, i / nz); rows.push({ z, r: sec(z) }); } cap(z1, 1, tail).forEach(q => rows.push(q));
  const pos = [], idx = [], n = 2 * M; rows.forEach(q => q.r.forEach(p => pos.push(p[0], p[1], q.z)));
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const ZF = -1.32, ZR = 1.30, RWH = .345;
// i dettagli (fari, prese d'aria, portiere, passaruota, abitacolo) sono ritagliati nella vernice, così seguono la forma
function bodyMaterial(color, o = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, metalness: o.metal ?? .12, roughness: .5, specularIntensity: .5, clearcoat: 1, clearcoatRoughness: .03, side: THREE.DoubleSide, envMapIntensity: 1.15 });
  m.userData.brake = { value: .55 }; m.userData.glow = { value: 1 };
  m.onBeforeCompile = s => {
    s.uniforms.uBrake = m.userData.brake; s.uniforms.uGlow = m.userData.glow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO;uniform float uBrake,uGlow;float gBlack=0.;vec3 gEm=vec3(0.);float gMat=0.;
      float box2(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
      float ln(float d,float w){return 1.-smoothstep(w*.5,w,abs(d));}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 p=vO;float ax=abs(p.x);
      if(ax>.56){if(length(vec2(p.z-(${ZF}),p.y-.345))<.398||length(vec2(p.z-(${ZR}),p.y-.345))<.402)discard;}
      ${o.open ? 'if(p.y>.70&&box2(vec2(p.x,p.z),vec2(0.,.17),vec2(.70,.80),.26)<0.)discard;' : ''}
      float seam=0.;
      if(ax>.62&&p.y<.93&&p.y>.27){vec2 q=vec2(p.z+.10*(p.y-.6),p.y);seam=max(seam,ln(box2(q,vec2(.05,.68),vec2(.60,.36),.09),.0075));}
      if(p.y>.55&&p.z<-.70)seam=max(seam,ln(box2(vec2(p.x,p.z),vec2(0.,-1.40),vec2(.56-.12*smoothstep(-1.2,-2.,p.z),.56),.14),.0075));
      if(p.y>.80&&p.z>1.12)seam=max(seam,ln(box2(vec2(p.x,p.z),vec2(0.,1.70),vec2(.50,.25),.08),.0075));
      gBlack=max(gBlack,seam*.93);
      float hs=box2(vec2(p.z+.35*(p.y-.6),p.y),vec2(.63,.80),vec2(.055,.012),.012); if(ax>.7&&hs<0.)gBlack=.55;
      if(p.y<.245)gMat=1.;
      if(p.y>.80&&abs(p.z-1.70)<.15&&ax<.40&&fract(p.x*21.+.5)<.56)gMat=1.;
      if(p.z<-1.5){
        float gr=box2(vec2(p.x,p.y),vec2(0.,.300),vec2(.36,.045),.03);if(gr<0.){gMat=1.;}
        float si=box2(vec2(ax,p.y-.12*(ax-.6)),vec2(.640,.325),vec2(.165,.058),.035);if(si<0.&&p.z<-1.75)gMat=1.;
        float dl=box2(vec2(ax,p.y-.12*(ax-.6)),vec2(.640,.408),vec2(.135,.007),.006);if(dl<0.&&p.z<-1.75)gEm=vec3(1.,.97,.9)*4.*uGlow;
      }
      if(p.z>2.02){
        float tl=box2(vec2(ax,p.y),vec2(.0,.668),vec2(.86,.027),.025);if(tl<0.){gBlack=.9;float t2=box2(vec2(ax,p.y),vec2(.0,.668),vec2(.845,.009),.009);float cl=box2(vec2(ax,p.y),vec2(.70,.668),vec2(.125,.019),.015);if(t2<0.||cl<0.)gEm=vec3(1.,.006,.004)*(1.1+uBrake*2.2);}
        if(p.y<.455&&ax<.80-.6*(p.y-.38))gMat=1.;
      }
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006),max(gBlack,gMat));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,gBlack);roughnessFactor=mix(roughnessFactor,.72,gMat);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-max(gBlack,gMat);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gEm;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=1.-gMat;');
  };
  return m;
}
const KEYS = [ // linea da granturismo a motore posteriore: parafanghi alti, cofano basso, fianchi larghi dietro, coda che scende
  [-2.16, .22, .68, .42, .55, .50, .595, .575], [-2.04, .19, .835, .45, .635, .62, .69, .635], [-1.78, .175, .905, .50, .735, .68, .795, .705], [-1.32, .17, .945, .555, .815, .70, .868, .785], [-.80, .165, .925, .565, .835, .74, .868, .875],
  [-.2, .16, .91, .565, .84, .76, .872, .90], [.5, .16, .928, .58, .865, .78, .892, .91], [.95, .165, .978, .61, .90, .78, .93, .94], [1.30, .175, 1.01, .64, .90, .75, .945, .958], [1.75, .21, .99, .64, .855, .70, .90, .925], [2.08, .27, .935, .61, .785, .67, .825, .85], [2.20, .30, .895, .59, .745, .64, .78, .80]
];
const PAINT = [['Rosso', 0xb00a12], ['Blu', 0x0b2f7a], ['Bianco', 0xe9e8e3], ['Giallo', 0xe0a800], ['Verde', 0x0c3a26], ['Argento', 0x8f979e]];
// fonde i pezzi fermi che hanno lo stesso materiale: molte meno chiamate di disegno
function bake(root, skip = []) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map(), del = [];
  (function walk(o) { if (skip.includes(o)) return; if (o.isMesh) { const m = o.material, g = indexed(o.geometry.clone()), keep = ['position', 'normal']; if (m.map || m.normalMap) keep.push('uv'); if (m.vertexColors) keep.push('color'); for (const k in g.attributes) if (!keep.includes(k)) g.deleteAttribute(k); g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); if (!by.has(m)) by.set(m, []); by.get(m).push([g, o.castShadow, o.renderOrder]); del.push(o); } o.children.forEach(walk); })(root);
  del.forEach(o => o.parent.remove(o)); for (const [m, L] of by) { const q = new THREE.Mesh(mergeGeometries(L.map(l => l[0])), m); q.castShadow = L[0][1]; q.receiveShadow = true; q.renderOrder = L[0][2]; root.add(q); } return root;
}
const car = new THREE.Group(), chassis = new THREE.Group(), wheels = [], steerW = []; car.add(chassis); let bodyMat, hairU = { value: 0 }, hairW = { value: 0 }, wheelRim, headSpot, manHead, ladyHead;
const mm = (c, r, m = 0, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, o));
const CM = {};
function add(p, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.scale.set(sx, sy, sz); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; }
const rbx = (w, h, d, r = .04) => new RoundedBoxGeometry(w, h, d, 4, r);
const tube = (pts, r, seg = 40, closed = false, rs = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), seg, r, rs, closed);
function limb(p, m, a, b, r0, r1) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), g = new THREE.CylinderGeometry(r1, r0, L, 14), q = add(p, g, m); q.position.copy(A).add(B).multiplyScalar(.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); add(p, new THREE.SphereGeometry(r1 * 1.01, 14, 10), m, ...b); add(p, new THREE.SphereGeometry(r0 * 1.01, 14, 10), m, ...a); return q; }

function makeWheel(simple) {
  const g = new THREE.Group(), T = [[.235, -.115], [.30, -.122], [.332, -.105], [.345, -.075], [.345, .075], [.332, .105], [.30, .122], [.235, .115]].map(p => new THREE.Vector2(...p));
  add(g, new THREE.LatheGeometry(T, 40).rotateZ(PI / 2), CM.tyre);
  if (simple) { add(g, new THREE.CylinderGeometry(.236, .236, .2, 18).rotateZ(PI / 2), CM.rimS); return g; }
  for (const x of [-.09, 0, .09]) add(g, new THREE.TorusGeometry(.332, .015, 4, 40).rotateY(PI / 2), CM.tread, x, 0, 0);
  add(g, new THREE.CylinderGeometry(.238, .238, .2, 40, 1, true).rotateZ(PI / 2), CM.rimIn); add(g, new THREE.TorusGeometry(.236, .011, 10, 48).rotateY(PI / 2), CM.rim, .108, 0, 0);
  add(g, new THREE.CylinderGeometry(.165, .165, .024, 36).rotateZ(PI / 2), CM.disc, .02, 0, 0);
  const sh = new THREE.Shape(); sh.moveTo(-.02, .03); sh.lineTo(-.036, .238); sh.lineTo(-.012, .238); sh.lineTo(-.003, .08); sh.lineTo(.003, .08); sh.lineTo(.012, .238); sh.lineTo(.036, .238); sh.lineTo(.02, .03); sh.closePath();
  const sp = new THREE.ExtrudeGeometry(sh, { depth: .022, bevelEnabled: true, bevelSize: .004, bevelThickness: .005, bevelSegments: 2 }); for (let i = 0; i < 7; i++) { const q = sp.clone(); q.rotateZ(i / 7 * 2 * PI); q.rotateY(PI / 2); add(g, q, CM.rim, .082, 0, 0); }
  add(g, new THREE.CylinderGeometry(.05, .055, .04, 24).rotateZ(PI / 2), CM.rim, .1, 0, 0); add(g, new THREE.CylinderGeometry(.027, .027, .045, 20).rotateZ(PI / 2), CM.black, .102, 0, 0);
  return g;
}
function headGeo(f) { // testa scolpita da una sfera: mento, naso, orbite
  const g = new THREE.SphereGeometry(1, 48, 36), p = g.attributes.position, col = [], skin = c1.set(f ? 0xd9a07c : 0xc98f6a).clone(), lip = c2.set(f ? 0xb04a48 : 0xb0705a).clone();
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const fr = max(0, -z), lo = max(0, -y);
    const G = (cx, cy, sx, sy) => exp(-(((x - cx) / sx) ** 2) - (((y - cy) / sy) ** 2)) * (z < 0 ? 1 : 0);
    let X = x * (.078 - lo * lo * (f ? .026 : .017)), Y = y * .118 - lo * fr * .008, Z = z * .098 + (z > 0 ? 0 : lo * .004);
    Z -= G(0, -.12, .10, .13) * .017 + G(0, .12, .08, .22) * .008 + G(0, -.44, .20, .09) * .006 + G(0, -.78, .24, .14) * .010 - (G(.36, .14, .18, .13) + G(-.36, .14, .18, .13)) * .008; Z -= (G(.52, -.14, .2, .2) + G(-.52, -.14, .2, .2)) * .004;
    p.setXYZ(i, X, Y, Z); const L = clamp(G(0, -.46, .22, .062) * 1.5, 0, 1), c = skin.clone().lerp(lip, L), blush = (G(.5, -.2, .2, .18) + G(-.5, -.2, .2, .18)) * .22; c.r += blush * .07; col.push(c.r, c.g * (1 - blush * .2), c.b * (1 - blush * .2)); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
function cappello(H, c1q, c2q, z) { // berretto con visiera: blu per lui, rosa e un po' piu' largo sui capelli per lei
    const Q = new THREE.Group(); Q.scale.set(z, z > 1 ? 1.12 : 1, z > 1 ? 1.11 : 1); H.add(Q); const cap = new THREE.SphereGeometry(1, 36, 18, 0, 2 * PI, 0, PI * .5); add(Q, cap, c1q, 0, .044, .006, .06, 0, 0, .0885, .088, .110); add(Q, new THREE.TorusGeometry(1, .035, 8, 40).rotateX(PI / 2), c2q, 0, .046, .006, .06, 0, 0, .088, .12, .109);
    const v = new THREE.Shape(); v.moveTo(-.074, 0); v.quadraticCurveTo(-.076, .095, 0, .1); v.quadraticCurveTo(.076, .095, .074, 0); v.quadraticCurveTo(0, .036, -.074, 0); const vg = new THREE.ExtrudeGeometry(v, { depth: .006, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, curveSegments: 20 }); const vp = vg.attributes.position; for (let i = 0; i < vp.count; i++) vp.setZ(i, vp.getZ(i) - vp.getX(i) ** 2 * 3.2); vg.computeVertexNormals(); add(Q, vg, c2q, 0, .046, -.076, -PI / 2 - .13);
    add(Q, new THREE.SphereGeometry(.008, 10, 8), c2q, 0, .134, .008); for (let i = 0; i < 6; i++) add(Q, tube([0, 1, 2, 3, 4].map(k => { const a = i / 6 * 2 * PI, e = k / 4 * PI / 2; return [cos(a) * sin(e) * .0895, cos(e) * .089, sin(a) * sin(e) * .111]; }), .0012, 10, false, 4), c2q, 0, .044, .006, .06); add(Q, rbx(.036, .024, .006, .003), CM.white, 0, .088, -.0945, .52);
}
function person(p, x, z, f) {
  const G = new THREE.Group(); G.position.set(x, 0, z); p.add(G);
  const skin = f ? CM.skinF : CM.skinM, top = f ? CM.topF : CM.topM;
  // busto
  const prof = f ? [[0, 0], [.155, 0], [.15, .1], [.122, .2], [.135, .32], [.15, .40], [.13, .47], [.06, .505], [.045, .52]] : [[0, 0], [.165, 0], [.165, .12], [.17, .26], [.185, .38], [.18, .46], [.12, .505], [.06, .525]];
  const t = add(G, new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(...q)), 28), top, 0, .455, .04, .17, 0, 0, f ? 1.06 : 1.13, 1, .72);
  if (f) add(G, new THREE.SphereGeometry(.1, 24, 16), top, 0, .80, .012, .15, 0, 0, 1.28, .82, .62);
  const sy = .915, sz = .115; for (const s of [-1, 1]) { add(G, new THREE.SphereGeometry(f ? .05 : .066, 16, 12), f ? skin : top, s * (f ? .158 : .185), sy - .012, sz); limb(G, f ? CM.legF : CM.legM, [s * .09, .50, -.02], [s * .13, .60, -.44], .085, .065); limb(G, f ? CM.legF : CM.legM, [s * .13, .60, -.44], [s * .11, .30, -.74], .06, .045); }
  add(G, new THREE.CylinderGeometry(f ? .042 : .055, f ? .05 : .064, .14, 16), skin, 0, .985, .105, .12);
  if (!f) { for (const s of [-1, 1]) { const e = [s * .27, .72, -.07], w = [s * .165 , .815, -.33]; limb(G, top, [s * .195, sy - .02, sz], [s * .245, .80, .0], .062, .056); limb(G, skin, [s * .245, .80, .0], e, .046, .043); limb(G, skin, e, w, .042, .031); add(G, rbx(.07, .085, .085, .03), skin, w[0], w[1] + .012, w[2] - .03); } add(G, new THREE.TorusGeometry(.036, .009, 8, 20), CM.steel, -.180, .805, -.295, .3, .5, 0); }
  else { limb(G, skin, [.165, sy - .015, sz], [.29, .90, -.10], .043, .037); limb(G, skin, [.29, .90, -.10], [.33, .955, -.32], .036, .026); add(G, rbx(.055, .035, .10, .017), skin, .333, .962, -.37); limb(G, skin, [-.165, sy - .015, sz], [-.215, .70, -.02], .043, .037); limb(G, skin, [-.215, .70, -.02], [-.10, .645, -.22], .035, .026); add(G, rbx(.06, .035, .09, .017), skin, -.08, .645, -.255); }
  // testa
  const H = new THREE.Group(); H.position.set(0, 1.135, .085); G.add(H); add(H, headGeo(f), CM.face); for (const s of [-1, 1]) add(H, new THREE.SphereGeometry(.02, 10, 8), skin, s * .077, -.005, .008, 0, 0, 0, .5, 1.3, .9);
  // occhiali da sole
  for (const s of [-1, 1]) { const w = f ? .034 : .030; add(H, new THREE.SphereGeometry(1, 20, 12, 0, 2 * PI, 0, PI / 2).rotateX(-PI / 2), CM.lens, s * .034, .016, -.084, 0, -s * .20, 0, w, w * (f ? .92 : .74), .012); add(H, new THREE.TorusGeometry(w, .0028, 6, 24), CM.black, s * .034, .016, -.085, 0, -s * .20, 0, 1, f ? .92 : .74, 1); add(H, tube([[s * .064, .02, -.078], [s * .080, .022, -.03], [s * .081, .012, .03]], .003, 8), CM.black); } add(H, tube([[-.008, .02, -.098], [.008, .02, -.098]], .003, 3), CM.black);
  if (!f) { // cappellino con visiera e capelli corti
    add(H, new THREE.SphereGeometry(1, 30, 18, PI * .10, PI * .80, PI * .30, PI * .34), CM.hairM, 0, -.012, .014, .25, 0, 0, .083, .115, .098);
    cappello(H, CM.cap, CM.cap2, 1); manHead = H; }
  else { // capelli lunghi castani, mossi dal vento
    const sc = new THREE.SphereGeometry(1, 40, 28), q = sc.attributes.position; for (let i = 0; i < q.count; i++) { const X = q.getX(i), Y = q.getY(i), Z = q.getZ(i); const face = Z < -.15 && Y < .62 - abs(X) * .55 ? 1 : 0, n = 1 + .012 * sin(Math.atan2(Z, X) * 26); q.setXYZ(i, X * (face ? .066 : .0885 * n), Y * (face ? .1 : .131 * n), Z * (face ? .06 : .109 * n)); } sc.computeVertexNormals(); add(H, sc, CM.hairF, 0, .006, .008);
    const pos = [], nor = [], col = [], hp = [], idx = [], N = 420, S = 12; const a0 = c1.set(0x3a2012).clone(), a1 = c2.set(0x7a4a28).clone();
    for (let i = 0; i < N; i++) { const a = rr(-.42, PI + .42), up = rr(-.25, .95), rad = sqrt(max(.05, 1 - up * up)), ox = cos(a) * rad * .087, oz = sin(a) * rad * .106 + .008, oy = up * .125 + .008, L = rr(.34, .50), w = rr(.005, .011), ph = rr(0, 6.3), nx = cos(a), nz = sin(a), cc = a0.clone().lerp(a1, rnd() * .9), ex = rr(-.03, .03);
      for (let k = 0; k <= S; k++) { const t = k / S, out = sin(min(t * 2.4, PI / 2)) * .022; const X = ox + nx * out + ex * t * t, Y = oy - L * t * (1 - .12 * t) + sin(min(t * 4, PI)) * .012 * (up > .3 ? 1 : 0), Z = oz + nz * out + .035 * t; const wd = w * (1 - .75 * t * t); for (const s of [-1, 1]) { pos.push(X - nz * wd * s, Y, Z + nx * wd * s); nor.push(nx, .25, nz); col.push(cc.r, cc.g, cc.b); hp.push(t, ph, L); } if (k < S) { const b = pos.length / 3 - 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('hp', new THREE.Float32BufferAttribute(hp, 3)); g.setIndex(idx); const h = add(H, g, CM.strand); h.frustumCulled = false; cappello(H, CM.capF, CM.capF2, 1.13); ladyHead = H; }
  return G;
}
function carMaterials() {
  const tr = 'uT', wind = s => { s.uniforms.uT = hairU; s.uniforms.uW = hairW; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 hp;uniform float uT,uW;').replace('#include <begin_vertex>', `#include <begin_vertex>
    {float t=hp.x,q=t*t,l=hp.z;float g=.75+.25*sin(uT*2.3+hp.y);transformed.z+=uW*q*l*(.62*g);transformed.y+=uW*q*l*(.44*g+.07*sin(uT*11.+hp.y*3.+t*5.));transformed.x+=uW*q*l*.16*sin(uT*8.+hp.y*2.+t*4.)+(1.-uW)*q*.008*sin(uT*1.6+hp.y);}`); };
  Object.assign(CM, { tyre: mm(0x131314, .88), tread: mm(0x050505, 1), rim: mm(0xb9bec4, .24, 1), rimS: mm(0x9a9fa5, .35, .9), rimIn: mm(0x2a2c30, .5, .8, { side: THREE.DoubleSide }), disc: mm(0x8c9095, .35, 1), black: mm(0x0b0c0e, .35), steel: mm(0xd2d6da, .18, 1), cal: mm(0xc8a010, .4, .2), trim: mm(0x17181a, .6), tub: mm(0x1a1816, .92, 0, { side: THREE.DoubleSide }), leather: mm(0xa86a3c, .55), leather2: mm(0x7a4626, .6), stitch: mm(0xe8d6b8, .8), dash: mm(0x1c1b1b, .7), white: mm(0xf1efe9, .7),
    skinM: mm(0xc98f6a, .62), skinF: mm(0xd9a07c, .58), face: mm(0xffffff, .58, 0, { vertexColors: true }), topM: mm(0xa9c6df, .85), topF: mm(0xf3e3ae, .8), legM: mm(0x2c3a52, .9), legF: mm(0xb9c8d6, .85), cap: mm(0x1f3a66, .85, 0, { side: THREE.DoubleSide }), capF: mm(0xf29abf, .85, 0, { side: THREE.DoubleSide }), capF2: mm(0xdb6a9b, .85), cap2: mm(0x182c4e, .85), hairM: mm(0x2e1d12, .8), hairF: mm(0x4c2b18, .7), strand: mm(0xffffff, .68, 0, { vertexColors: true, side: THREE.DoubleSide }), lens: new THREE.MeshPhysicalMaterial({ color: 0x120d0a, roughness: .06, clearcoat: 1, side: THREE.DoubleSide }), screen: mm(0x05070a, .2, 0, { emissive: 0x3f86c8, emissiveIntensity: .7 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xdcebf0, roughness: .02, metalness: 0, transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1, specularIntensity: .45 }), plate: null, tglass: mm(0x0d1216, .05, .3) });
  CM.strand.onBeforeCompile = wind; CM.plate = signTex([['MIED', .72]], '#f4f4f0', '#15181c', 512, 116);
}
// ---------- capote in tela: tre archi snodati che si ripiegano dietro i sedili ----------
let setRoof = () => {}, roofK = 1; const rollB = new THREE.Group(); // roll bar: escono quando la capote è aperta
function makeRoof(Y) {
  const NU = 12, NS = 5, NV = NS * 3 + 1, geo = new THREE.BufferGeometry(), pos = new Float32Array(NV * (NU + 1) * 3), idx = [];
  for (let j = 0; j < NV - 1; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i; idx.push(a, a + NU + 1, a + 1, a + 1, a + NU + 1, a + NU + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  CM.cloth = mm(0x15171c, .96, 0, { side: THREE.DoubleSide }); const R = add(chassis, geo, CM.cloth); R.frustumCulled = false;
  const pt = (o, z, y) => [o[0] + z, o[1] + y], P0 = [1.10, .945], M2 = [.70, 1.325], M1 = [.24, 1.378], H0 = [-.225, 1.268];
  const L = (a, b) => hypot(b[0] - a[0], b[1] - a[1]), an = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), lC = L(P0, M2), lB = L(M2, M1), lA = L(M1, H0), aC = an(P0, M2), aB = an(M2, M1), aA = (an(M1, H0) + 2 * PI) % (2 * PI);
  const W = [.70, .635, .655, .605], DR = [.02, .105, .085, .030]; // mezza larghezza e caduta laterale: base, arco dietro, arco in mezzo, bordo del parabrezza
  // lunotto
  const wg = new THREE.PlaneGeometry(1, 1, 8, 4), rw = add(chassis, wg, CM.lens2 || (CM.lens2 = new THREE.MeshPhysicalMaterial({ color: 0x0a0d10, roughness: .06, clearcoat: 1, side: THREE.DoubleSide }))); rw.frustumCulled = false;
  // vetri laterali
  const side = [-1, 1].map(s => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(7 * 2 * 3), 3)); const ix = []; for (let i = 0; i < 6; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix); const m = add(chassis, g, CM.glass); m.castShadow = false; m.frustumCulled = false; m.renderOrder = 5; return [s, g, m]; });
  // sportello dietro i sedili, nel colore della carrozzeria
  const patch = (z0, z1, w, dy) => { const p = [], ix = [], n = 12, m = 10; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = lerp(-w, w, i / n), z = lerp(z0, z1, j / m); p.push(x, Y(x, z, dy), z); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const LZ = 1.70, LY = Y(0, LZ), hole = add(chassis, patch(1.0, 1.66, .66, .004), CM.tub), LG = new THREE.Group(); LG.position.set(0, LY, LZ); chassis.add(LG); const lid = add(LG, patch(1.0, LZ, .70, .010).translate(0, -LY, -LZ), CM.mir); CM.mir.side = THREE.DoubleSide;
  const bu = [], by = []; for (let i = 0; i <= NU; i++) { const u = i / NU * 2 - 1, x = u * .70, z = 1.10 - .32 * u ** 4; bu.push(z - 1.10); by.push(Y(x, z, -.004) - .945); }
  const xy = (j, u, t) => { // punto della tela: j stazione (0 = base dietro, NV-1 = parabrezza), u da -1 a 1
    const f = j / NS, k = min(2, floor(f)), q = f - k, a = lerp(aC, .02, ss(.22, .80, t)), b = lerp(aB, PI, ss(.10, .55, t)), sink = ss(.70, .92, t);
    const o0 = [P0[0], P0[1] - sink * .16], o1 = pt(o0, cos(a) * lC, sin(a) * lC), o2 = pt(o1, cos(b) * lB, sin(b) * lB); const cc = lerp(aA, .06, ss(.02, .52, t)), o3 = pt(o2, cos(cc) * lA, sin(cc) * lA), Q = [o0, o1, o2, o3], A = Q[k], B = Q[k + 1];
    const op = 1 - ss(.05, .6, t), bow = sin(PI * q) * .012 * op, dr = lerp(DR[k], DR[k + 1], q) * lerp(.35, 1, op) * abs(u) ** 2.8, base = max(0, 1 - f), hd = max(0, f - 2);
    return [u * lerp(W[k], W[k + 1], q), lerp(A[1], B[1], q) + bow - dr + (base ? by[Math.round((u + 1) / 2 * NU)] * base * (1 - sink) : 0), lerp(A[0], B[0], q) + (base ? bu[Math.round((u + 1) / 2 * NU)] * base * op : 0) + hd * .125 * u * u * op]; };
  const sideBase = z => [.715 - max(0, z - .55) * .10, Y(.70, min(z, .80), -.01), z];
  setRoof = t => {
    roofK = t; rollB.position.y = -.17 * (1 - ss(.72, .98, t)); const on = t < .999; R.visible = rw.visible = on && t < .93; hole.visible = lid.visible = on && t > .001; if (!on) { for (const q of side) q[2].visible = false; return; }
    for (let j = 0, n = 0; j < NV; j++) for (let i = 0; i <= NU; i++) { const p = xy(j, i / NU * 2 - 1, t); pos[n++] = p[0]; pos[n++] = p[1]; pos[n++] = p[2]; } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    const wp = wg.attributes.position; for (let j = 0, n = 0; j <= 4; j++) for (let i = 0; i <= 8; i++, n++) { const u = (i / 8 * 2 - 1) * .56, f = lerp(4.0, 1.6, j / 4), i0 = (u + 1) / 2 * NU, a = xy(floor(f), floor(i0) / NU * 2 - 1, t), b = xy(floor(f), Math.ceil(i0) / NU * 2 - 1, t), a1 = xy(floor(f) + 1, floor(i0) / NU * 2 - 1, t), b1 = xy(floor(f) + 1, Math.ceil(i0) / NU * 2 - 1, t), h = i0 % 1, v = f % 1; const p = [0, 1, 2].map(q => lerp(lerp(a[q], b[q], h), lerp(a1[q], b1[q], h), v)); wp.setXYZ(n, p[0], p[1] + .006 * cos(aC) * -1, p[2] + .006); } wp.needsUpdate = true; wg.computeVertexNormals();
    const dn = ss(0, .16, t); for (const [s, g, m] of side) { m.visible = dn < .98; if (!m.visible) continue; const p = g.attributes.position; for (let i = 0; i < 7; i++) { const q = i / 6, zb = lerp(-.56, .78, q), B = sideBase(zb), T = i === 0 ? [.62, 1.225, -.11] : (() => { const f = lerp(15, 5, q), a = xy(floor(f), 1, 0), b = xy(min(NV - 1, floor(f) + 1), 1, 0), h = f % 1; return [lerp(a[0], b[0], h), lerp(a[1], b[1], h) + .004, lerp(a[2], b[2], h)]; })(); p.setXYZ(i * 2, s * B[0], B[1], B[2]); p.setXYZ(i * 2 + 1, s * lerp(T[0], B[0], dn), lerp(T[1], B[1], dn), lerp(T[2], B[2], dn)); } p.needsUpdate = true; g.computeVertexNormals(); }
    LG.rotation.x = -1.05 * ss(.0, .16, t) * (1 - ss(.86, .995, t));
  };
  setRoof(0);
}
function makeCar() {
  carMaterials(); const g = loftBody(KEYS, 150, .10, .055); bodyMat = bodyMaterial(PAINT[0][1], { open: 1 }); const B = add(chassis, g, bodyMat);
  const ray = new THREE.Raycaster(), Y = (x, z, dy = 0) => { ray.set(new THREE.Vector3(x, 3, z), new THREE.Vector3(0, -1, 0)); const h = ray.intersectObject(B, false)[0]; return (h ? h.point.y : .9) + dy; }; B.updateMatrixWorld();
  // bordo dell'abitacolo
  const O = []; for (let i = 0; i < 72; i++) { const a = i / 72 * 2 * PI, c = cos(a), s = sin(a), n = 4.2, x = Math.sign(c) * abs(c) ** (2 / n) * .70, z = .17 + Math.sign(s) * abs(s) ** (2 / n) * .80; O.push([x, Y(x, z), z]); }
  add(chassis, tube(O.map(p => [p[0], p[1] + .002, p[2]]), .017, 200, true, 10), CM.trim);
  { const pos = [], idx = []; O.concat([O[0]]).forEach(p => pos.push(p[0], p[1], p[2], p[0] * .96, p[1] - .12, .17 + (p[2] - .17) * .97, p[0] * .93, .30, .17 + (p[2] - .17) * .95)); for (let i = 0; i < 72; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); t.setIndex(idx); t.computeVertexNormals(); add(chassis, t, CM.tub); } add(chassis, new THREE.BoxGeometry(1.32, .04, 1.55), CM.tub, 0, .30, .17);
  // passaruota, sottoscocca, dischi e pinze
  for (const z of [ZF, ZR]) for (const s of [-1, 1]) { add(chassis, new THREE.CylinderGeometry(.415, .415, .42, 40, 1, true, -.35, PI + .7).rotateZ(PI / 2), CM.tub, s * .72, RWH, z); add(chassis, new THREE.CircleGeometry(.415, 32, -.35, PI + .7).rotateY(s * PI / 2), CM.tub, s * .53, RWH, z); add(chassis, rbx(.07, .15, .1, .02), CM.cal, s * .80, RWH + .02, z + (z < 0 ? .15 : -.15)); }
  // cruscotto e volante
  add(chassis, rbx(1.36, .16, .34, .07), CM.dash, 0, .815, -.50); add(chassis, rbx(1.30, .05, .06, .02), CM.leather, 0, .765, -.335); add(chassis, rbx(.36, .10, .16, .05), CM.dash, -.36, .885, -.44); add(chassis, rbx(.27, .075, .012, .005), CM.screen, -.36, .865, -.353, -.25); add(chassis, rbx(.24, .13, .014, .006), CM.screen, .02, .865, -.352, -.2);
  const SW = new THREE.Group(); SW.position.set(-.36, .815, -.10); SW.rotation.x = -.42; chassis.add(SW); wheelRim = new THREE.Group(); SW.add(wheelRim); add(wheelRim, new THREE.TorusGeometry(.172, .0155, 12, 48), CM.black); add(wheelRim, new THREE.CylinderGeometry(.045, .05, .04, 20).rotateX(PI / 2), CM.dash); for (const a of [0, PI, -PI / 2]) add(wheelRim, rbx(.125, .026, .014, .006), CM.steel, cos(a) * .10, sin(a) * .10, 0, 0, 0, a); limb(chassis, CM.dash, [-.36, .80, -.12], [-.36, .72, -.42], .03, .035);
  // tunnel centrale e sedili
  add(chassis, rbx(.20, .26, 1.15, .06), CM.dash, 0, .46, .25); add(chassis, rbx(.17, .05, .34, .02), CM.leather, 0, .60, .42); limb(chassis, CM.steel, [0, .59, .02], [0, .70, .0], .009, .009); add(chassis, new THREE.SphereGeometry(.026, 14, 10), CM.black, 0, .71, 0);
  for (const s of [-1, 1]) { const S = new THREE.Group(); S.position.set(s * .36, 0, .30); chassis.add(S); add(S, rbx(.46, .15, .54, .06), CM.leather, 0, .415, .02); for (const q of [-1, 1]) { add(S, rbx(.08, .17, .50, .04), CM.leather2, q * .215, .44, .02); add(S, rbx(.085, .50, .13, .04), CM.leather2, q * .205, .72, .285, .2); } add(S, rbx(.42, .60, .13, .06), CM.leather, 0, .72, .325, .2); for (let i = 0; i < 4; i++) add(S, rbx(.27, .10, .03, .014), CM.leather2, 0, .54 + i * .115, .235 + i * .023, .2); add(S, rbx(.25, .19, .10, .045), CM.leather, 0, 1.085, .405, .14);
    add(rollB, tube([[s * .36 - .17, .90, .80], [s * .36 - .165, 1.06, .815], [s * .36 - .10, 1.15, .825], [s * .36 + .10, 1.15, .825], [s * .36 + .165, 1.06, .815], [s * .36 + .17, .90, .80]], .021, 40), CM.steel); }
  // parabrezza curvo con cornice
  { const pos = [], idx = [], nu = 24, nv = 8, P = (u, v) => { const x0 = u * .735, z0 = -.80 + .20 * u * u, y0 = Y(x0, z0, -.005), x1 = u * .615, z1 = -.235 + .13 * u * u, y1 = 1.255 - .028 * u * u; return [lerp(x0, x1, v), lerp(y0, y1, v) + sin(v * PI) * .018, lerp(z0, z1, v)]; }; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...P(i / nu * 2 - 1, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); }
    const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); w.setIndex(idx); w.computeVertexNormals(); const W = add(chassis, w, CM.glass); W.castShadow = false; W.renderOrder = 5;
    const F = []; for (let v = 0; v <= 6; v++) F.push(P(-1, v / 6)); for (let u = 1; u < 12; u++) F.push(P(-1 + u / 6, 1)); for (let v = 6; v >= 0; v--) F.push(P(1, v / 6)); add(chassis, tube(F, .0165, 90), CM.black); const Bm = []; for (let u = 0; u <= 12; u++) Bm.push(P(-1 + u / 6, 0)); add(chassis, tube(Bm, .012, 50), CM.trim);
    add(chassis, rbx(.22, .06, .03, .014), CM.black, 0, 1.185, -.235, .1); glassP = P; }
  // specchietti
  for (const s of [-1, 1]) { add(chassis, new THREE.SphereGeometry(1, 24, 16), CM.mir || (CM.mir = new THREE.MeshPhysicalMaterial({ color: PAINT[0][1], roughness: .42, metalness: .12, clearcoat: 1, clearcoatRoughness: .04 })), s * 1.0, .985, -.50, 0, s * .12, 0, .115, .068, .07); add(chassis, new THREE.CircleGeometry(1, 24), CM.steel, s * 1.0, .985, -.437, 0, s * .1, 0, .092, .052, 1); limb(chassis, CM.black, [s * .86, .90, -.50], [s * .95, .96, -.50], .016, .014); }
  // coda: targa, scarichi, estrattore, spoiler
  add(chassis, rbx(.54, .125, .02, .006), CM.black, 0, .505, 2.262); add(chassis, new THREE.PlaneGeometry(.51, .108), CM.plate, 0, .505, 2.274); add(chassis, new THREE.PlaneGeometry(.44, .095), CM.plate, 0, .47, -2.268, 0, PI);
  for (const s of [-1, 1]) for (const k of [0, 1]) { add(chassis, new THREE.CylinderGeometry(.046, .046, .16, 28, 1, true).rotateX(PI / 2), CM.exh || (CM.exh = mm(0xc9ccd0, .16, 1, { side: THREE.DoubleSide })), s * (.44 + k * .115), .345, 2.215); add(chassis, new THREE.CircleGeometry(.042, 20), CM.black, s * (.44 + k * .115), .345, 2.24); }
  for (let i = -3; i <= 3; i++) add(chassis, rbx(.012, .12, .26, .005), CM.trim, i * .10, .29, 2.12); add(chassis, rbx(1.1, .02, .20, .008), CM.trim, 0, .20, -2.12); { const sp = []; for (let i = 0; i <= 16; i++) { const x = -.72 + i * .09; sp.push([x, Y(x, 2.12, .012), 2.12 + .02 - x * x * .10]); } add(chassis, tube(sp, .014, 50), CM.trim); }
  // fari tondi sui parafanghi: guscio in tinta, cornice, vetro scuro, quattro punti luce
  CM.led = mm(0xffffff, .3, 0, { emissive: 0xfff6e6, emissiveIntensity: 1.9 }); CM.lampG = new THREE.MeshPhysicalMaterial({ color: 0x8d979f, metalness: .85, roughness: .16, clearcoat: 1, clearcoatRoughness: .02 });
  for (const s of [-1, 1]) { const H = new THREE.Group(); H.position.set(s * .672, .655, -1.935); H.rotation.order = 'YXZ'; H.rotation.set(.60, -s * .22, 0); chassis.add(H); // guarda verso -z e in alto
    add(H, new THREE.SphereGeometry(1, 32, 20), CM.mir, 0, 0, .06, 0, 0, 0, .134, .136, .125); add(H, new THREE.TorusGeometry(.112, .008, 10, 40), CM.steel, 0, 0, -.092); add(H, new THREE.SphereGeometry(1, 32, 20), CM.lampG, 0, 0, -.085, 0, 0, 0, .111, .111, .026);
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) add(H, new THREE.SphereGeometry(1, 16, 10), CM.led, x * .043, y * .043, -.103, 0, 0, 0, .021, .021, .01); }
  // ruote
  for (const z of [ZF, ZR]) for (const s of [-1, 1]) { const h = new THREE.Group(), w = makeWheel(); h.position.set(s * (z < 0 ? .805 : .85), RWH, z); w.scale.x = s; h.add(w); car.add(h); wheels.push(w); if (z < 0) steerW.push(h); }
  chassis.add(seatG); person(seatG, -.36, .22, false); person(seatG, .36, .22, true);
  headSpot = new THREE.SpotLight(0xfff0d8, 0, 90, .5, .6, 1.2); headSpot.position.set(0, .62, -2.2); headSpot.target.position.set(0, -.6, -26); chassis.add(headSpot, headSpot.target);
  bake(ladyHead, ladyHead.children.filter(o => o.material === CM.strand)); bake(manHead); bake(wheelRim); wheels.forEach(w => bake(w)); chassis.add(rollB); bake(seatG, [ladyHead, manHead]); bake(chassis, [wheelRim, rollB, seatG]);
  makeRoof(Y); makeHood(Y); makeWipers(); makeWetTail(); makeDuo(); VAL = makeVal(0x1f8a8c); VAL2 = makeVal(0xe0563c); VAL2.scale.setScalar(.84); makeProps(); makeStickers(); scene.add(car);
}
// ---------- traffico ----------
const traffic = [];
const TK = [[-2.15, .24, .68, .45, .58, .48, .63, .66], [-1.95, .2, .82, .5, .68, .6, .73, .77], [-1.3, .19, .88, .56, .83, .68, .88, .91], [-.7, .18, .89, .6, .92, .7, .97, 1.0], [.4, .18, .895, .62, .95, .7, 1.0, 1.02], [1.3, .19, .895, .64, .97, .69, 1.02, 1.04], [1.95, .23, .87, .66, .96, .66, 1.02, 1.05], [2.15, .29, .83, .66, .93, .62, .99, 1.02]];
function makeTraffic() {
  const bg = loftBody(TK, 60, .1, .06), R = [[-.95, .90, .80], [-.55, 1.12, .73], [-.15, 1.36, .64], [.15, 1.44, .615], [.8, 1.44, .605], [1.3, 1.37, .60], [1.75, 1.18, .64], [2.0, 1.0, .70]];
  const cab = (dy, dw) => { const pos = [], idx = []; const fy = pchip(R.map(r => [r[0], r[1]])), fw = pchip(R.map(r => [r[0], r[2]])); for (let i = 0; i <= 30; i++) { const z = lerp(-.95, 2, i / 30), y = fy(z) + dy, w = fw(z) + dw; [[-.79, .9], [-lerp(.79, w, .5), lerp(.9, y, .55)], [-w, y - .06], [-w * .82, y - .012], [0, y + .012], [w * .82, y - .012], [w, y - .06], [lerp(.79, w, .5), lerp(.9, y, .55)], [.79, .9]].forEach(p => pos.push(p[0], p[1], z)); } for (let i = 0; i < 30; i++) for (let j = 0; j < 8; j++) { const a = i * 9 + j; idx.push(a, a + 9, a + 1, a + 1, a + 9, a + 10); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const cg = cab(0, 0), roof = new THREE.BufferGeometry(); { const pos = [], idx = []; const fy = pchip(R.map(r => [r[0], r[1]])), fw = pchip(R.map(r => [r[0], r[2]])); for (let i = 0; i <= 12; i++) { const z = lerp(-.12, 1.38, i / 12), y = fy(z) + .008, w = fw(z) + .012; [[-w, y - .075], [-w * .84, y - .008], [0, y + .018], [w * .84, y - .008], [w, y - .075]].forEach(p => pos.push(p[0], p[1], z)); } for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; idx.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } roof.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); roof.setIndex(idx); roof.computeVertexNormals(); }
  const cols = [0x9aa0a6, 0x15181c, 0xe6e6e2, 0x1f3a63, 0x6a1418, 0x4b5257, 0xc9ccce]; CM.tglass.side = THREE.DoubleSide;
  const wh = makeWheel(true), whg = []; const mk = c => { const g = new THREE.Group(), m = bodyMaterial(c, { metal: .5 }); m.side = THREE.DoubleSide; add(g, bg, m); add(g, cg, CM.tglass); add(g, roof, m); add(g, new THREE.BoxGeometry(1.2, .4, 3.9), CM.trim, 0, .42, 0); for (const z of [ZF, ZR]) for (const s of [-1, 1]) { const w = wh.clone(); w.position.set(s * .77, RWH, z); g.add(w); } return bake(g); };
  const truck = () => { const g = new THREE.Group(), W = mm(pick([0xe8e8e4, 0x2d5a8c, 0xc94a2a]), .5), T = mm(0xf0f0ec, .55); add(g, rbx(2.5, 2.75, 11.4, .06), T, 0, 2.45, 2.2); add(g, rbx(2.45, 2.9, 2.1, .22), W, 0, 1.95, -4.9); add(g, rbx(2.2, .95, .1, .04), CM.tglass, 0, 2.5, -5.93); add(g, new THREE.BoxGeometry(1.1, .4, 13), CM.trim, 0, .75, 1.2); for (const z of [-4.9, -2.2, 4.6, 5.8, 7]) for (const s of [-1, 1]) add(g, new THREE.CylinderGeometry(.5, .5, .36, 24).rotateZ(PI / 2), CM.tyre, s * 1.02, .5, z); for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(.36, .14, .04), mm(0x660000, .4, 0, { emissive: 0xff1a10, emissiveIntensity: 1.6 }), s * .95, .95, 7.92); for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(.3, .16, .04), mm(0xffffff, .3, 0, { emissive: 0xfff4e0, emissiveIntensity: 3 }), s * .85, .95, -5.97); return bake(g); };
  for (let i = 0; i < 13; i++) { const same = i < 5, T = i % 4 === 3, g = T ? truck() : mk(cols[i % cols.length]); scene.add(g); traffic.push({ g, dir: same ? 1 : -1, u: same ? LANE : (i % 3 ? -LANE : -5.3), v: T ? 23 : same ? rr(26, 29) : rr(32, 38), d: 0, len: T ? 14 : 4.5, on: false, T }); }
}
// auto parcheggiate in città
function parked(spots) { const L = traffic.filter(t => !t.T); spots.forEach(([d, u, ry], i) => { const g = L[i % L.length].g.clone(); g.position.set(roadX(d) + u, roadY(d) + .02, -d); g.rotation.y = ry; g.userData.shared = 1; addChunk(g, d, d, 260); }); }
