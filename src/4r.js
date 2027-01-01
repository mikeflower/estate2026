
// ===================== il temporale prima di Leuven =====================
const TMP0 = Q.leuven.a - 660, tempK = d => d < N0 ? ss(Q.ieper.e + 20, TMP0 + 60, d) * (1 - ss(Q.leuven.a - 40, Q.leuven.a + 160, d)) : 0; // quanto è vicino il fronte nero
const LAMPI = { next: .35, t: 9, m: null, L: new THREE.Vector3(), att: [], i: 0 };
function makeFulmini() {
  const m = LAMPI.m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: BOLT.k }, vertexShader: 'attribute vec2 s;varying vec2 v;void main(){v=s;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float k;void main(){float x=abs(v.x),c=smoothstep(.15,.07,x),g=pow(1.-x,3.)*.22,K=sqrt(k);gl_FragColor=vec4((vec3(9.,10.,13.)*c+vec3(.7,1.,2.6)*g)*v.y*K,1.);}' })); m.frustumCulled = false; m.visible = false; m.renderOrder = 3; scene.add(m);
  m.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(900 * 3), 3)); m.geometry.setAttribute('s', new THREE.BufferAttribute(new Float32Array(900 * 2), 2));
}
function fulmine() { // una saetta nuova: linea spezzata dalla nuvola a terra, con qualche ramo
  const F = LAMPI, D = S.d + rr2(620, 980), u = (F.i++ % 2 ? 1 : -1) * rr2(60, 190), x0 = roadX(min(D, END - 50)) + u, z0 = -D, y0 = -4, g = F.m.geometry, P = g.attributes.position, s = g.attributes.s; let n = 0;
  const r = camera.position, nx = -(z0 - r.z), nz = x0 - r.x, l = hypot(nx, nz) || 1, ex = nx / l, ez = nz / l; // largo verso chi guarda
  const ramo = (x, y, z, dx, yb, w, b, lv) => { let px = x, py = y, pz = z; const N = lv ? 8 : 22; for (let i = 0; i < N && n < 890; i++) { const k = (i + 1) / N, qx = x + dx * k + rr2(-1, 1) * (lv ? 9 : 17) * (i < N - 1 ? 1 : .3), qy = lerp(y, yb, k) + rr2(-3, 3), W0 = w * (1 - i / N * .5), W1 = w * (1 - k * .5); const V = (a, c, d, e, W) => { P.setXYZ(n, a + ex * W * e, c, d + ez * W * e); s.setXY(n, e, b); n++; }; V(px, py, pz, -1, W0); V(px, py, pz, 1, W0); V(qx, qy, pz, -1, W1); V(px, py, pz, 1, W0); V(qx, qy, pz, 1, W1); V(qx, qy, pz, -1, W1); if (lv < 2 && Math.random() < (lv ? .16 : .24) && i > 2 && i < N - 3) ramo(qx, qy, pz, rr2(-1, 1) * 90, qy - rr2(40, 110), w * .55, b * .5, lv + 1); px = qx; py = qy; } };
  const top = 250; ramo(x0 + rr2(-50, 50), top, z0, rr2(-60, 60), y0, 13, 1, 0); g.setDrawRange(0, n); P.needsUpdate = s.needsUpdate = true; F.L.set(x0 - r.x, top * .8, z0 - r.z).normalize(); BOLT.dir.value.copy(F.L); F.t = 0; tuono(rr2(.45, .8), hypot(x0 - r.x, z0 - r.z));
}
function tuono(at, dist) { // schiocco e poi il brontolio che rotola via
  if (!ac || !A.nb || S.pause || !S.snd) return; const t = ac.currentTime + at, v = .95 * clamp(700 / dist, .5, 1);
  for (const [f0, f1, d, k, w] of [[2600, 300, .5, .55, 0], [420, 70, 2.9, 1.5, .05], [190, 55, 3.6, 1.7, .5]]) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = A.nb; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t + w); f.frequency.exponentialRampToValueAtTime(f1, t + w + d * .8); g.gain.setValueAtTime(0, t + w); g.gain.linearRampToValueAtTime(v * k, t + w + .025); for (let q = .2; q < d - .2; q += .24) g.gain.linearRampToValueAtTime(v * k * (1 - q / d) ** 1.6 * rr2(.45, 1), t + w + q); g.gain.linearRampToValueAtTime(0, t + w + d); s.connect(f).connect(g).connect(A.mast); s.start(t + w, Math.random()); s.stop(t + w + d + .05); }
}
function temporale(dt) { // il fronte nero davanti, i lampi e la luce che salta. Mai più di un lampo ogni secondo e mezzo
  const k = S.hy < 0 && !S.home ? vlB() ? VL.tem ? ss(.35, .8, vlQ()) : 0 : S.so >= 0 || railOn() ? 0 : tempK(S.d) : 0, F = LAMPI; BOLT.st.value = vlB() ? 0 : k; if (S.pause) return; F.t += dt;
  if (k > .55 && S.on) { F.next -= dt; if (F.next < 0) { F.next = rr2(1.5, 2.1); if (vlB()) { F.t = 0; tuono(.5, 900); } else fulmine(); } } else F.next = min(F.next, .5);
  const q = F.t, a = (q < .07 ? 1 : exp(-(q - .07) * 9)) + (q > .17 && q < .6 ? .7 * exp(-(q - .17) * 8) : 0); BOLT.k.value = q < 1.2 ? a * (reduced ? .25 : 1) : 0; F.m.visible = !vlB() && BOLT.k.value > .01 && k > .05;
  if (k > .01 && !vlB()) { const n = skyU.cl.value; n.lerp(c1.setRGB(.40, .44, .50), k * .7); scene.fog.color.lerp(c1.setRGB(.13, .17, .22), k * .55); scene.environmentIntensity *= lerp(1, .55, k) + BOLT.k.value * .7; sun.intensity *= lerp(1, .22, k); }
}

// ===================== momenti sospesi: il tempo quasi si ferma e la telecamera gira intorno =====================
const FR = { t: -1, k: 1, L: 2.1, c: null, fatti: new Set(), a0: 0, r0: 0, h0: 0, T0: new THREE.Vector3(), f0: 50, lp: null };
// quando: la condizione; perno: intorno a cosa si gira; giro in radianti, raggio e altezza d'arrivo
const FERMI = [
  { k: 'tgv', on: () => S.so < 0 && S.d > TG.a + 62 && S.d < TG.a + 190, p: o => V3(o, way(S.d), 1, S.lane - 1.5, 1.1), g: 1.9, r: 8.6, h: 2.3, f: 58 },
  { k: 'ombrello', on: () => S.so > 1.5 && sosK() === 'wd', p: o => o.copy(duo.m.G.position).lerp(duo.w.G.position, .5).add(c3.set(0, 1.45, 0)), g: 1.5, r: 3.6, h: .15, f: 46 },
  { k: 'gabbiani', on: () => sosK() === 'self' && S.so > BK.cam + .5, p: o => o.copy(duo.m.G.position).lerp(duo.w.G.position, .5).add(c3.set(0, 1.5, 0)), l: o => o.set(roadX(GULL.d) + OFF + 30, 8.2, -GULL.d), g: .62, r: 2.9, h: -.35, f: 66 },
  { k: 'fuochi', on: () => sosK() === 'bb' && S.so > RB.b + 1.1, p: o => boatPt(o, tourAt(TOUR.bruges, ride.T), 0, 1.5, TBS), l: o => boatPt(o, tourAt(TOUR.bruges, ride.T), -.4, 3.9, TBS - 15), g: -.2, r: 3.7, h: .55, f: 44 }
];
const c3 = new THREE.Vector3(), _fp = new THREE.Vector3(), _ft = new THREE.Vector3();
function fermoTick(dt) { // quanto scorre il tempo del mondo in questo fotogramma
  rainU.fz.value = FR.t >= 0 ? ss(.05, .3, FR.t) * (1 - ss(FR.L - .15, FR.L, FR.t)) : 0;
  if (S.pause || S.hold || !S.on) return FR.t >= 0 ? 0 : 1; if (S.d < START + 400) FR.fatti.clear();
  if (FR.t < 0) { if (S.view || reduced || VL.t >= 0 || S.home) return 1; const c = FERMI.find(q => !FR.fatti.has(q.k) && q.on()); if (!c) return 1; FR.fatti.add(c.k); FR.c = c; FR.t = 0; c.p(_fp); const P = camera.position; FR.a0 = Math.atan2(P.x - _fp.x, P.z - _fp.z); FR.r0 = hypot(P.x - _fp.x, P.z - _fp.z); FR.h0 = P.y - _fp.y; camera.getWorldDirection(c3); FR.T0.copy(P).addScaledVector(c3, hypot(FR.r0, FR.h0)).sub(_fp); FR.f0 = camera.fov; sospeso(FR.L); }
  FR.t += dt; BEAT.hit = false; if (FR.t >= FR.L) { FR.t = -1; envAt = -1e9; shot = ''; return 1; }
  return lerp(1, .012, ss(0, .22, FR.t) * (1 - ss(FR.L - .2, FR.L, FR.t)));
}
function fermoCam() { // gira a mezz'aria intorno al perno e poi riparte
  if (FR.t < 0) return false; const c = FR.c, q = clamp(FR.t / FR.L, 0, 1), e = ss(0, 1, q), b = ss(0, .42, q), a = FR.a0 + c.g * e, r = lerp(FR.r0, c.r * (camera.aspect < 1 ? 1.25 : 1), b), h = lerp(FR.h0, c.h, b); c.p(_fp); camera.position.set(_fp.x + sin(a) * r, _fp.y + h, _fp.z + cos(a) * r);
  const g = terrain(camera.position.x - roadX(-camera.position.z), -camera.position.z) + .4; if (camera.position.y < g) camera.position.y = g; _ft.copy(FR.T0).add(_fp); if (c.l) c.l(c3); else c3.copy(_fp); camera.lookAt(_ft.lerp(c3, ss(0, .34, q))); camera.fov = lerp(FR.f0, c.f * (camera.aspect < 1 ? 1.15 : 1), b); camera.updateProjectionMatrix(); return true;
}
function sospeso(L) { // il suono si svuota e poi torna di colpo
  if (!ac || !A.nb || !S.snd) return; const t = ac.currentTime; for (const [f0, f1, a, d, v] of [[2400, 90, 0, .7, .30], [160, 3000, L - .55, .6, .26]]) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = A.nb; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(f0, t + a); f.frequency.exponentialRampToValueAtTime(f1, t + a + d); g.gain.setValueAtTime(.0005, t + a); g.gain.linearRampToValueAtTime(v, t + a + d * (a ? .85 : .12)); g.gain.linearRampToValueAtTime(0, t + a + d); s.connect(f).connect(g).connect(A.mast); s.start(t + a); s.stop(t + a + d + .05); }
  const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(38, t + 1.3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34, t + .04); g.gain.exponentialRampToValueAtTime(.0005, t + 1.6); o.connect(g).connect(A.mast); o.start(t); o.stop(t + 1.7);
}

// ===================== alba nella nebbia a Dinant =====================
const NEB = { g: null, u: { k: { value: 0 }, t: skyU.t, nz: skyU.nz, col: { value: new THREE.Color() }, lu: { value: new THREE.Color() } } };
const nebK = () => { const n = sosK() === 'hn2'; if (n) return ss(NT.hn2.dawn - .5, NT.hn2.dawn, S.so); return S.so < 0 && SOS.find(s => s.k === 'hn2').done ? 1 - ss(Q.dinant.c + 250, Q.dinant.c + 400, S.d) : 0; };
function makeNebbia() { // strati sottili sopra la Mosa e raggi di sole che li attraversano
  const b = B.dinant, L = 980, W = 150, X = roadX(b + 300) + 196, G = NEB.g = new THREE.Group(); G.visible = false; scene.add(G);
  const mt = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: NEB.u, vertexShader: 'varying vec3 w;varying float r,z;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;r=uv.x;vec4 m=viewMatrix*p;z=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec3 w;varying float r,z;uniform sampler2D nz;uniform float k,t;uniform vec3 col,lu;void main(){float n=texture2D(nz,w.xz*.0022+vec2(t*.0016,w.y*.031)).r,n2=texture2D(nz,w.xz*.0095+vec2(-t*.0042,w.y*.07)).r,f=smoothstep(.42,.70,n*.62+n2*.42);float a=f*smoothstep(0.,.22,r)*smoothstep(1.,.78,r)*smoothstep(1.5,16.,z)*(1.-smoothstep(3.,13.,w.y)*.7);gl_FragColor=vec4(mix(col,lu,smoothstep(.35,.7,n2)*.55),a*k*.42);}' });
  for (let i = 0; i < 11; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(W + i * 3, L).rotateX(-PI / 2), mt); q.position.set(X + sin(i * 2.1) * 4, -2.3 + i * .95 + i * i * .045, -(b + 330)); q.renderOrder = 4 + i * .01; q.frustumCulled = false; G.add(q); }
  const rp = [], ru = []; for (let i = 0; i < 15; i++) { const z = -(b + 90 + i * 37 + h2(i, 3, 4) * 20), x = X + 126, w = 3 + h2(i, 5, 2) * 8, l = 120 + h2(i, 6, 1) * 46; const A0 = [x, 84, z], A1 = [x, 84, z - w], E0 = [x - l, -4, z + 34 - w * .8], E1 = [x - l, -4, z + 34 - w * 2.6]; for (const [p, u, v] of [[A0, 0, 0], [A1, 1, 0], [E0, 0, 1], [A1, 1, 0], [E1, 1, 1], [E0, 0, 1]]) { rp.push(...p); ru.push(u, v, h2(i, 9, 9)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(ru, 3));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: NEB.u, vertexShader: 'attribute vec3 q;varying vec3 v;varying float z;void main(){v=q;vec4 m=modelViewMatrix*vec4(position,1.);z=-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 v;varying float z;uniform vec3 lu;uniform float k,t;void main(){float e=v.x*(1.-v.x)*4.,a=e*e*smoothstep(.04,.42,v.y)*smoothstep(1.,.62,v.y)*(.65+.35*sin(t*.5+v.z*40.))*smoothstep(4.,40.,z);gl_FragColor=vec4(lu*a*k*.20,1.);}' })); m.frustumCulled = false; m.renderOrder = 5; G.add(m); NEB.r = m;
}
function nebbia() {
  const k = NEB.u.k.value = S.d > B.dinant - 20 && S.d < Q.dinant.e && !vlB() ? nebK() : 0; NEB.g.visible = k > .01; if (k <= .01) return; const lu = (1 - NIGHT.value * .9) * (1 - EVE.value * .45);
  sun.intensity *= lerp(1, .22, k); // la rupe copre il sole
  NEB.u.col.value.copy(skyU.hor.value).lerp(c1.set(0xfff4e6), .35).multiplyScalar(lerp(.20, 1.02, lu)); NEB.u.lu.value.copy(skyU.glow.value).lerp(c1.set(0xffd9a0), .5).multiplyScalar(lerp(.12, 1.25, lu)); scene.fog.density = lerp(scene.fog.density, .00125, k); scene.fog.color.lerp(NEB.u.col.value, k * .4);
}
Object.assign(SHOTS, { nebbia(p, t) { const P = camera.aspect < 1; V3(wantP, p, P ? 10 : 8.4, P ? -3.2 : -5.2, 1.7 + t * .4); V3(wantT, p, -12, P ? .6 : 1.2, P ? 1.6 : 1.3); wantF = 56; } }); // si riparte con il fiume nella nebbia alle spalle
NT.hn2.end += 1.2; SOS.find(s => s.k === 'hn2').end = NT.hn2.end;
