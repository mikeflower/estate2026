
// ===================== stato del viaggio =====================
const S = { film: -1, fin: -1, so: -1, sz: 0, sk: 0, pre: -1, hy: -1, hop: -1, home: false, d: START, hold: false, v: 0, lane: 0, laneV: 0, on: false, pause: false, rate: 6, eff: 1, view: 0, end: false, t: 0, brake: 0, roll: 0, pitch: 0, inT: 0, snd: true, low: false, yaw: .6, tilt: .22, dist: 7 };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const envMats = [];                                              // materiali dell'auto: riflessi regolabili a parte in galleria

function vMax(d) { // velocità consigliata in ogni punto (m/s)
  if (LEGR.some(([a, , b]) => d > a && d < b)) return 40; const hi = inNL(d) ? 22 : 36; let v = hi; const q = detAt(d); // tra le due stazioni va il treno
  if (q) { if (d < q.b) v = lerp(hi, 13, ss(q.a + 60, q.b - 60, d)); else if (d < q.c) v = 12.5; else v = lerp(12.5, hi, ss(q.c + 40, q.e - 20, d)); }
  if (d > TUN[0] - 40 && d < TUN[1]) v = min(v, 25);
  for (const s of SIGHTS) if (!s.road) { const k = 1 - ss(s.gate ? 12 : 20, s.gate ? 34 : 48, abs(d - s.d + (s.gate ? 0 : 6))); v = lerp(v, s.gate ? 7.5 : 5, k); }
  return v;
}
// ===================== inquadrature =====================
const VIEWS = ['regia', 'dietro', 'davanti', 'fianco', 'drone', 'libera'];
const VOLO = [['digione', -230, 40], ['nancy', -230, 60], ['dinant', -370, -140], ['ieper', -230, 30], ['leuven', -230, 20], ['bruges', -230, 70], ['sluis', -230, 60], ['cadzand', -230, 60], ['breskens', -230, 60], ['bruges2', -230, 0]]; // arrivo dall'alto: tappa, inizio e fine rispetto alla città
const PLAN = [ // [metro, inquadratura] della regia automatica
  [-1e9, 'hero'], [START + 45, 'chase'], [700, 'drone'], [1010, 'chase'], [1210, 'side'], [1400, 'chase'], [1590, 'hero'], [1665, 'bard'], [1885, 'chase'], [2150, 'via'], [2420, 'chase'], [2660, 'front'], [2800, 'chase'],
  [3190, 'side'], [3290, 'low'], [3400, 'front'], [3480, 'chase'], [3535, 'blanc'], [4000, 'hero'], [4030, 'via'], [4290, 'chase'], [4560, 'side'], [4720, 'chase'], [4990, 'vines'], [5335, 'vinesR'], [5490, 'chase'], [5900, 'drone'], [6360, 'chase'], [6500, 'low'], [6562, 'front'], [6610, 'chase'], [6745, 'front'], [6775, 'chase'], [6985, 'low'], [7060, 'chase'], [7160, 'front'], [7215, 'chase'], [7290, 'drone'], [7600, 'chase'],
  [7800, 'hero'], [7960, 'chase'], [8160, 'side'], [8330, 'low'], [8520, 'chase'], [8800, 'drone'], [9260, 'chase'], [9420, 'low'], [9490, 'front'], [9530, 'chase'], [9640, 'low'], [9688, 'chase'], [9724, 'orbit'], [9808, 'chase'], [9996, 'drone'], [10200, 'chase'], [10440, 'hero'], [10600, 'chase'], [LXD - 150, 'chase'], [LXD + 8, 'chase'], [LXD + 60, 'front'], [LXD + 150, 'chase'], [11300, 'side'], [11480, 'chase']
];
for (const q of DET.slice(3)) { PLAN.push([q.a - 100, 'drone'], [q.b - 90, 'chase']); if (q.c < END) { const nx = DET[DET.indexOf(q) + 1]?.a ?? HY0, L = nx - q.e; PLAN.push([q.c + 40, 'chase'], [q.e + L * .16, DET.indexOf(q) % 2 ? 'front' : 'hero'], [q.e + L * .34, 'chase'], [q.e + L * .52, 'side'], [q.e + L * .72, 'chase']); } }
for (const s of SIGHTS) if (s.gate && s.d > 9900) PLAN.push([s.d - 48, 'low'], [s.d + 22, 'front'], [s.d + 58, 'chase']);
PLAN.push([B.dinant - 180, 'chase'], [B.breskens + 60, 'sea'], [B.breskens + 200, 'chase'], [B.breskens + 300, 'sea'], [B.breskens + 380, 'chase'], [STOPD - 90, 'chase'], [STOPD - 34, 'fin'], [STOPD + 10, 'chase'], [DJD - 14, 'dij'], [DJD + 9, 'chase'], [NAD - 12, 'nan'], [NAD + 8, 'orbit'], [BSD - 14, 'self'], [BSD + 9, 'chase'], [FRD - 13, 'sosta'], [FRD + 8, 'chase'], [CZD - 15, 'mare'], [CZD + 9, 'chase']); for (const q of VOLI.map(v => Q[v[3].toLowerCase()])) PLAN.push([q.a - 99, 'chase']); for (const [k, a, z] of VOLO) { if (['nancy', 'ieper', 'bruges'].includes(k)) continue; const d0 = B[k] + a, d1 = B[k] + z; for (let i = PLAN.length - 1; i >= 0; i--) if (PLAN[i][0] >= d0 && PLAN[i][0] < d1) PLAN.splice(i, 1); PLAN.push([d0, 'volo:' + k], [d1, 'chase']); }
PLAN.push([B.dinant + 596, 'nebbia'], [Q.dinant.c + 40, 'nebbia'], [Q.dinant.c + 260, 'chase'], [B.leuven + 196, 'front'], [B.leuven + 286, 'chase']); PLAN.sort((a, b) => a[0] - b[0]);
function shotName(d) {
  if (VL.t >= 0) return VL.t < VL.A ? 'sali' : 'scendi'; if (S.pre >= 0) return S.pre < PT.cut ? 'val1' : 'val2'; if (S.film >= 0) return 'film'; if (S.so >= 0) return SOS[S.sk].shot(S.so); if (S.hy >= 0) return 'hy'; if (S.fin >= 0 && !(S.fin > FT.end && S.view === 5)) return S.fin < FT.un ? 'casa1' : S.fin < FT.pose ? 'casa2' : S.fin < FT.wide ? 'casa3' : 'casa4'; if (!S.on) return 'intro'; if (railOn()) return railShot(d); const v = VIEWS[S.view]; if (v === 'regia' && roofMv > 0 && (RAIN.value > .3 || roofK < 1 && !roofTo())) return 'capote';
  if (v === 'dietro') return 'chase'; if (v === 'davanti') return 'front'; if (v === 'fianco') return 'side'; if (v === 'drone') return d > TUN[0] - 20 && d < TUN[1] + 12 ? 'chase' : 'drone'; if (v === 'libera') return 'free';
  for (const s of SIGHTS) if (s.side && !s.road && d > s.d - 34 && d < s.d + 20) return 'sight:' + SIGHTS.indexOf(s);
  let r = 'chase'; for (const p of PLAN) if (d >= p[0]) r = p[1]; return r;
}
let roofMv = 0, roofSnap = false; const FILM = 8.6; let filmA = 2.55; const _w = new THREE.Vector3(), camP = new THREE.Vector3(), camT = new THREE.Vector3(), wantP = new THREE.Vector3(), wantT = new THREE.Vector3(); let shot = '', shotT = 0, wantF = 50;
const V3 = (o, p, f, r, u) => o.set(p.x + p.fx * f + p.rx * r, p.y + u, p.z + p.fz * f + p.rz * r);
const along = (o, d, r, u) => { const p = way(d); return V3(o, p, 0, S.lane + r, u); };
function frame(name, p, t) { // p = posizione dell'auto; riempie wantP / wantT / wantF
  wantF = 50; const asp = camera.aspect < 1 ? 1.3 : 1;
  if (name.startsWith('sight')) { const s = SIGHTS[+name.slice(6)], b = -s.side, k = ss(s.d - 34, s.d + 20, S.d); V3(wantP, p, lerp(-6.5, 2.5, k), b * 6.1, lerp(1.15, 2.6, k) + (s.up || 0)); const m = pathAt(s.d); wantT.set(m.x + s.u * .8, m.y + s.h * .5, m.z); const cT = V3(new THREE.Vector3(), p, 1.5, 0, 1.0), dir = wantT.clone().sub(wantP).normalize(), dc = cT.sub(wantP).normalize(); dir.lerp(dc, s.h > 60 ? .33 : .42).normalize(); wantT.copy(wantP).addScaledVector(dir, 20); wantF = s.h > 60 ? 74 : 62; }
  else if (name.startsWith('volo')) { const v = VOLO.find(q => q[0] === name.slice(5)), k = clamp((S.d - B[v[0]] - v[1]) / (v[2] - v[1]), 0, 1), e = k * k * (3 - 2 * k), f = 1 - (1 - k) ** 3 * (1 - e); // dal cielo sopra i tetti fin dietro l'auto
    along(wantP, S.d - lerp(46, 7.0 * asp, e), lerp(-15, .25, e), lerp(60, 2.2, e)); along(_w, max(S.d + 60, B[v[0]] + v[2] + 90), 0, 6); along(wantT, S.d + 10, 0, .95); wantT.lerp(_w, (1 - f) * .9); wantF = lerp(58, 52, e); }
  else if (SHOTS[name]) SHOTS[name](p, t);
  else switch (name) {
    case 'arco': along(wantP, S.d - 6.6 * asp, -.7, 1.45); along(wantT, S.d + 30, 1.2, 7.4); wantF = 66; break;
    case 'val1': { const q = S.pre / PT.cut; wantP.set(pX(3.5 - q * .3), 1.35, pZ(3.5)); wantT.set(pX(1.85), 1.12, pZ(lerp(-3.2, -.9, q))); wantF = 46; if (camera.aspect < 1) wantT.x = pX(2.1); break; }
    case 'val2': { const q = (S.pre - PT.cut) / (PT.end - PT.cut), e = camera.aspect < 1 ? 1.25 : 1; wantP.set(pX(-3.7 * e - q * .3), 1.75 + q * .15, pZ(1.4 + 3.9 * e)); wantT.set(pX(.35), .92, pZ(1.55)); wantF = 46; break; }
    case 'mare': { const X = czX(); wantP.set(X - 6.4, 2.7, -(CZD - 9.5)); wantT.set(X + 9, 2.1, -(CZD + 4)); wantF = 54; if (camera.aspect < 1) { wantP.set(X - 11, 3.4, -(CZD - 5)); wantT.set(X + 6, 1.9, -(CZD + 1.4)); } break; }
    case 'mare2': { const X = czX(), q = clamp((S.so - SM.walk) / (SM.shore - SM.walk), 0, 1), u = lerp(19.5, 25.2, q); wantP.set(X + u - 5.2, bwY(u - 5.2) + 2.05, -(BWD + .75)); wantT.set(X + u + 6, bwY(u) + 1.05, -(BWD - .3)); wantF = 52; break; }
    case 'mare3': { const X = czX(), q = S.so - SM.shore; wantP.set(X + SHU - 9.2 + q * .22, terrain(OFF + SHU - 9, BWD + 11) + 1.75, -(BWD + 11.4 - q * .10)); wantT.set(X + SHU + 6, -1.0, -(BWD + 7.6)); wantF = 46; break; }
    case 'mare4': { const X = czX(), q = S.so - SM.back; wantP.set(X + SHU + 4.3 + q * .12, -1.05, -(BWD + 10.9 + q * .12)); wantT.set(X + SHU - .5, -1.05, -(BWD + 9.0)); wantF = 40 * (camera.aspect < 1 ? 1.1 : 1); break; }
    case 'sosta': { const X = roadX(FRD) + OFF; wantP.set(X - 5.4, 2.15, -(FRD + 7.4)); wantT.set(X + 4.6, 1.35, -(FRD - .6)); wantF = 50; if (camera.aspect < 1) { wantP.set(X - 10.5, 2.5, -(FRD + 3.0)); wantT.set(X + 5, 1.6, -(FRD + .2)); } break; }
    case 'sosta2': { const X = roadX(FRD) + OFF, q = clamp((S.so - SO.walk) / (SO.eat - SO.walk), 0, 1); wantP.set(X + 15.1, 1.62, -(FRD - 3.6)); wantT.set(X + lerp(8.2, 11.6, q), 1.12, -(FRD + .1)); wantF = 42; break; }
    case 'sosta3': { const X = roadX(FRD) + OFF, q = S.so - SO.eat; wantP.set(X + 10.35 - q * .02, 1.62 - q * .012, -(FRD + 1.95 - q * .05)); wantT.set(X + 12.75, 1.40 + q * .012, -(FRD - .35)); wantF = 40; if (camera.aspect < 1) { wantP.set(X + 9.0, 1.72, -(FRD + 3.3)); wantT.set(X + 12.58, 1.25, -(FRD - .29)); } break; }
    case 'passeggio': { const X = roadX(STOPD) + OFF, q = clamp((S.so - GT.out) / (GT.dawn - GT.out), 0, 1); wantP.set(X - 13.6 - q * .5, 1.55 + q * .15, -(STOPD + lerp(6.4, 7.6, q))); wantT.set(X + lerp(-3.6, -9.2, q), lerp(1.0, 1.15, q), -(STOPD + lerp(.8, 3.0, q))); wantF = lerp(40, 38, q) * asp; break; }
    case 'alba': { const X = roadX(STOPD) + OFF, s = min(S.so - GT.dawn, 40), e = 1 - exp(-s / 5); wantP.set(X - 9.2 + e * .5, 1.62 + e * 1.5, -(STOPD + 6.6 + e * 3.4)); wantT.set(X - 11.0 + (camera.aspect < 1 ? 0 : 1.2) , 1.75 + e * .75, -(STOPD - 6)); wantF = 44; break; }
    case 'low': along(wantP, S.d - 5.4, -.5, 1.0); along(wantT, S.d + 14, 0, 2.2); wantF = 58; break;
    case 'front': along(wantP, S.d + 4.3 * asp, -.6 + sin(t * .25) * .35, 1.62); V3(wantT, p, .1, 0, .96); wantF = 33; break;
    case 'hero': along(wantP, S.d + 5.6 * asp, 2.7, .92); V3(wantT, p, .2, -.2, .82); wantF = 44; break;
    case 'side': V3(wantP, p, .9 - t * .12, -4.5, 1.25); V3(wantT, p, .1, 0, .86); wantF = 46; break;
    case 'drone': { const dd = S.d - 26; along(wantP, dd, -10, 17); along(wantT, S.d + 26, 3, 0); wantF = 52; break; }
    case 'via': V3(wantP, p, 26, 34, 5 + t * .5); V3(wantT, p, 3, -3, .5); wantF = 40; break;
    case 'sea': V3(wantP, p, -9, -5.5, 3.6 + t * .12); camera.aspect < 1 ? V3(wantT, p, 6.5, 9.5, 1.2) : V3(wantT, p, 12, 9, .8); wantF = 58; break;
    case 'bard': { const s = SIGHTS.find(q => q.key === 'bard'); along(wantP, S.d - 8, -1.6, 1.9); const a = pathAt(s.d, zero); wantT.set(a.x + s.u, a.y + 118, a.z); const dir = wantT.clone().sub(wantP).normalize(), dc = V3(new THREE.Vector3(), p, 4, 0, 1).sub(wantP).normalize(); dir.lerp(dc, .45); wantT.copy(wantP).addScaledVector(dir.normalize(), 20); wantF = 56; break; }
    case 'vines': V3(wantP, p, -5.2, 5.2, 2.9); V3(wantT, p, 5.4, -8, 1.75); wantF = 58; break;
    case 'vinesR': V3(wantP, p, -5.5, -3.6, 3.1); V3(wantT, p, 7, 6, .9); wantF = 58; break;
    case 'fin': { const q = min(t, 40), a = 2.15 + q * .016; wantP.set(p.x + sin(a) * 5.6, p.y + 3.1 + q * .10, p.z - cos(a) * (6.6 + q * .05)); V3(wantT, p, 4.5, -7.5, .2 + q * .035); wantF = 60; break; }
    case 'orbit': { const a = -2.5 + t * .10, R = 7.4 + min(t, 26) * .10; wantP.set(p.x + sin(a) * R, p.y + 1.5 + min(t, 26) * .06, p.z - cos(a) * R); V3(wantT, p, 1, 0, 1.6); wantF = 52; break; }
    case 'intro': { const a = 2.55 + sin(S.t * .12) * .42; wantP.set(p.x + sin(a) * 5.6 * asp, p.y + 1.35, p.z + cos(a) * 5.6 * asp); V3(wantT, p, 0, camera.aspect < 1 ? 0 : .75, .62); wantF = 42; break; }
    case 'film': { // la telecamera gira attorno all'auto mentre la capote si apre, poi si mette dietro
      const k = clamp(S.film / FILM, 0, 1), e = k * k * (3 - 2 * k), a = lerp(filmA, 2 * PI, reduced ? ss(.8, 1, k) : e), z = lerp(5.6 * asp, 6.6 * asp, e), x = lerp(5.6 * asp, 4.5, ss(0, .3, k)), h = 1.35 + sin(PI * e) * 1.35;
      along(_w, S.d - 7.0 * asp, .25, 2.2); wantP.set(p.x + sin(a) * x, p.y + h, p.z + cos(a) * z).lerp(_w, ss(.72, 1, k)); along(_w, S.d + 10, 0, .95); V3(wantT, p, 0, camera.aspect < 1 ? 0 : lerp(.75, 0, ss(0, .2, k)), lerp(.62, .92, ss(0, .3, k))); wantT.lerp(_w, ss(.72, 1, k)); wantF = lerp(42, 52, e); break; }
    case 'capote': V3(wantP, p, -4.9 * asp, -3.7 * asp, 2.75); V3(wantT, p, .2, .1, .95); wantF = 46; break;
    case 'blanc': along(wantP, S.d - 7.4 * asp, 1.1, 1.05); along(wantT, S.d + 40, -2, 9.5); wantF = 60; break;
    case 'free': { const a = Math.atan2(-p.fx, -p.fz) + S.yaw, c = cos(S.tilt); wantP.set(p.x + sin(a) * S.dist * c, p.y + .9 + sin(S.tilt) * S.dist, p.z + cos(a) * S.dist * c); V3(wantT, p, 0, 0, 1); break; }
    default: along(wantP, S.d - 7.0 * asp, .25, 2.2); along(wantT, S.d + 10, 0, .95); wantF = 52;
  }
}
function moveCamera(p, dt) {
  if (vlScena() || fermoCam()) return;
  const n = regia(shotName(S.d), dt);
  const cut = n !== shot; if (cut) { shot = n; shotT = 0; } shotT += dt;
  frame(n, p, shotT); const gy = S.d > TUN[0] - 40 && S.d < TUN[1] + 40 ? p.y : terrain(wantP.x - roadX(-wantP.z), -wantP.z); if (wantP.y < gy + .5) wantP.y = gy + .5;
  const k = cut ? 1 : 1 - exp(-dt * (['chase', 'low', 'ruota', 'muso', 'sorvolo'].includes(n) ? 14 : 9));
  // la posizione segue l'auto rigidamente, si ammorbidisce solo lo scarto
  if (cut) { camP.copy(wantP).sub(car.position); camT.copy(wantT).sub(car.position); } else { camP.lerp(_p.copy(wantP).sub(car.position), k); camT.lerp(_p.copy(wantT).sub(car.position), k); }
  camera.position.copy(camP).add(car.position); const sh = reduced ? 0 : S.v / 36 * .006; camera.position.y += sin(S.t * 31) * sh * .5; camera.position.x += sin(S.t * 23) * sh * .5;
  camera.lookAt(_p.copy(camT).add(car.position)); const f = wantF * (camera.aspect < 1 ? 1.22 : 1); camera.fov = cut ? f : lerp(camera.fov, f, 1 - exp(-dt * 3)); camera.updateProjectionMatrix();
}

// ===================== traffico =====================
const BADW = [[0, 1230], ...DET.slice(1).flatMap(q => [[q.a - 520, q.a + 200], [q.c + 50, q.e + 150]])];
function moveTraffic(dt) {
  const near = DET.some((q, i) => i ? S.d > q.a - 330 && S.d < q.e + 150 : S.d < 1230); // vicino agli svincoli chi è davanti accelera e chi è dietro resta dietro
  const nlT = inNL(S.d);
  for (const t of traffic) {
    const gap = t.d - S.d;
    if (t.nl) { t.d -= 20 * dt; if (!t.on || !nlT || gap < -110 || t.d < t.nl[0] + 24) { t.nl = null; t.on = false; t.g.visible = false; continue; } const q = pathAt(t.d, rcAt); t.g.position.set(q.x - q.rx * 1.75, q.y, q.z - q.rz * 1.75); t.g.rotation.set(0, Math.atan2(q.fx, q.fz), 0); continue; } // sulla provinciale: qualche auto in senso opposto
    if (nlT) { if (t.on && abs(gap) < 1500 && t.d < NL0 + 60) { t.d += t.dir * 26 * dt; if (gap < -170) t.on = t.g.visible = false; continue; } t.on = false; t.g.visible = false; if (t.dir > 0 || t.T || S.so >= 0) continue; const d = S.d + rr(280, 560), m = (S.d + d) / 2, s = NLS.find(q => d < q[1] - 40 && S.d > q[0] && m > q[0] + 170); if (s && !traffic.some(o => o.nl && abs(o.d - d) < 150)) { t.nl = s; t.d = d; t.on = true; t.g.visible = true; } continue; }
    if (!t.on || gap < -170 || gap > 1500) { // riparte più avanti, dove l'auto lo incontrerà lontano dagli svincoli
      t.on = false; t.g.visible = false; const g = t.dir > 0 ? rr(260, 700) : rr(420, 1400), d = S.d + g, meet = S.d + g * 36 / 10;
      if (d > END - 500 || d < 0 || d > HW0 - 30 && d < HW1) continue; if (t.dir > 0 && (S.v < 20 || BADW.some(w => meet > w[0] && meet < w[1] || d > w[0] && d < w[1]) || BADW.some(w => S.d < w[0] && meet > w[0]))) continue;
      if (traffic.some(o => o !== t && o.on && o.dir === t.dir && o.u === t.u && abs(o.d - d) < 70)) continue; t.d = d; t.on = true; t.g.visible = true;
    }
    let tv = t.dir > 0 ? 26 : -(t.u < -7 ? 28 : 35); if (t.dir > 0) { if (near && gap > t.len / 2 + 8) tv = max(26, S.v + 6); else if (near && gap < -t.len / 2 - 5) tv = min(26, max(0, S.v - 3)); else if (S.v < 26) tv *= S.v / 26 * .9 + .1; }
    t.d += tv * dt; if (t.d > HW0 - 10 && t.d < HW1) { t.on = false; t.g.visible = false; continue; }
    const x1 = roadX(t.d + 1), x0 = roadX(t.d), a = Math.atan2(-(x1 - x0), 1); const pt = pathAt(t.d, zero); t.g.position.set(pt.x + pt.rx * t.u, pt.y + .003, pt.z + pt.rz * t.u); t.g.rotation.set(0, t.dir > 0 ? a : a + PI, 0); t.g.rotation.order = 'YXZ'; t.g.rotation.x = Math.atan(roadY(t.d + 1) - roadY(t.d)) * t.dir;
  }
  // corsia di sorpasso
  let want = 0; if (!detAt(S.d + 60) && !railOn() && !(S.d > LXD - 420 && S.d < LXD + 200)) for (const t of traffic) if (t.on && t.dir > 0) { const g = t.d - S.d; if (g > -(t.len + 9) && g < 62) want = -3.75; }
  const a = clamp((want - S.lane) * 1.1, -1.55, 1.55); S.laneV += (a - S.laneV) * (1 - exp(-dt * 2.2)); S.lane += S.laneV * dt;
}

// ===================== luce, galleria =====================
const tubeL = [], flM = reduced ? .3 : .94; let roofCaster, flT = 9, flD = 0;
function tunnelLights() {
  for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffd6a0, 0, 26, 1.6); scene.add(l); tubeL.push(l); }
  const g = new THREE.BoxGeometry(44, 20, TUN[1] - TUN[0] - 2); roofCaster = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); roofCaster.position.set(0, roadY(3200) + 9, -(TUN[0] + TUN[1]) / 2); roofCaster.castShadow = true; scene.add(roofCaster);
}
function light(dt) {
  if (sosK() === 'gent' && S.so >= GT.dawn && S.so < GT.end) { SUNF[0] = 1; SUNF[1] = lerp(8.5, 4.6, ss(0, 6, S.so - GT.dawn)); SUNF[2] = -10; } else if (S.d > B.dinant && S.d < Q.dinant.e && !vlB() && nebK() > 0 && !(sosK() === 'hn2' && S.so < NT.hn2.dawn)) { SUNF[0] = 1; SUNF[1] = 25; SUNF[2] = 98; } else SUNF[0] = 0; setDay(S.day ?? S.d); fireworks(dt); const cd = -camera.position.z, inside = ss(TUN[0], TUN[0] + 26, S.d) * (1 - ss(TUN[1] - 16, TUN[1] + 4, S.d)); S.inT = inside;
  sun.intensity = sun.userData.base; const p = car.position, R = sun.userData.R; // l'ombra segue l'auto a passi, così non sfarfalla
  const st = R * 2 / sun.shadow.mapSize.x * 8, f = railOn() ? 4 : shot === 'orbit' || shot === 'fin' || S.fin >= 0 || S.so >= 0 || shot.startsWith('sight') ? 10 : 34, sp = way(S.d + f); sun.target.position.set(Math.round(sp.x / st) * st, Math.round(sp.y / st) * st, Math.round(sp.z / st) * st); sun.position.copy(sun.target.position).addScaledVector(sunDir, 330); sun.target.updateMatrixWorld();
  if (flD < TUN[1] - 10 && S.d >= TUN[1] - 10 && S.d - flD < 80) { flT = 0; renderer.toneMappingExposure = 1.9; } flD = S.d; // uscita dalla galleria: la luce abbaglia per un attimo
  if (flT < 2) { flT += dt; const e = $('flash'); e.style.opacity = flT < .14 ? flT / .14 * flM : flM * (1 - ss(.24, 1.7, flT)); if (flT >= 2) e.style.opacity = 0; }
  roofCaster.visible = S.d > TUN[0] - 200 && S.d < TUN[1] + 100;
  const i0 = floor((S.d - TUN[0] - 6) / 12); tubeL.forEach((l, k) => { const q = TUN[0] + 6 + (i0 + k) * 12, ok = q > TUN[0] && q < TUN[1]; l.position.set(roadX(q) + 8.9, roadY(q) + 6.2, -q); l.intensity = ok ? 95 * (1 - ss(7, 24, abs(q - S.d))) : 0; });
  if (EVE.value > .01 && !inside) { const N = LAMPS.map(q => [abs(q[0] - S.d - 3), q]).sort((a, b) => a[0] - b[0]); tubeL.forEach((l, k) => { const [w, q] = N[k]; l.position.set(roadX(q[0]) + q[1], 4.5, -q[0]); l.intensity = EVE.value * 85 * (1 - ss(9, 21, w)); }); }
  showLamps(); rainUpdate();
  headSpot.intensity = S.fin >= FT.un ? 0 : max(inside, EVE.value * .55 + NIGHT.value * .35, RAIN.value * .25) * 160; bodyMat.userData.brake.value = lerp(bodyMat.userData.brake.value, S.brake, .15);
  if (carOut()) headSpot.intensity = 0; railLight(); boatLight(); const inCam = cd > TUN[0] + 2 && cd < TUN[1] - 2; const e = inCam ? 1.35 : .86; renderer.toneMappingExposure = lerp(renderer.toneMappingExposure, e, 1 - exp(-dt * (inCam ? 1.6 : 1.1)));
  for (const m of envMats) {  if (m.envMap !== envRT.texture) { m.envMap = envRT.texture; } m.envMapIntensity = lerp(1.15, .07, inside); }
  sky.position.copy(camera.position); skyU.t.value = S.t;
}
function gatherEnv(root) { root.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial && !envMats.includes(o.material)) { envMats.push(o.material); o.material.envMap = envRT.texture; o.material.needsUpdate = true; } }); }

// ===================== pioggia =====================
let rainL, rainP, rainD; const rainU = { t: skyU.t, k: RAIN, fz: { value: 0 }, cam: { value: new THREE.Vector3() }, gy: { value: 0 } };
function makeRain() { // strisce che cadono attorno alla camera e schizzi sulla strada
  const pos = [], e = [], N = 1500; for (let i = 0; i < N; i++) { const p = [rnd() * 30, rnd() * 16, rnd() * 30]; pos.push(...p, ...p); e.push(0, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 1));
  rainL = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: rainU, vertexShader: 'attribute float e;uniform float t,k,fz;uniform vec3 cam;varying float a;void main(){vec3 B=vec3(30.,16.,30.);vec3 p=position+vec3(t*1.1,-t*10.5,t*.4);vec3 q=mod(p-cam,B)-B*.5;float r=length(q.xz);a=(1.-e*.75)*k*smoothstep(1.2,3.,r)*(1.-smoothstep(11.,15.,r))*.6;vec3 w=cam+q+e*vec3(-.045,.42,-.016)*(1.-.93*fz);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(vec3(.80,.85,.90),a);}' })); rainL.frustumCulled = false; rainL.renderOrder = 6; scene.add(rainL);
  const dg = new THREE.BufferGeometry(), dp = []; for (let i = 0; i < 1500; i++) dp.push(pos[i * 6], pos[i * 6 + 1], pos[i * 6 + 2]); for (let i = 0; i < 4200; i++) dp.push(h2(i, 1, 51) * 30, h2(i, 2, 51) * 16, h2(i, 3, 51) * 30); dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); // le gocce ferme a mezz'aria quando il tempo si ferma
  rainD = new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: rainU, vertexShader: 'uniform float t,k,fz;uniform vec3 cam;varying float a;void main(){vec3 B=vec3(30.,16.,30.);vec3 p=position+vec3(t*1.1,-t*10.5,t*.4);vec3 q=mod(p-cam,B)-B*.5;vec4 m=viewMatrix*vec4(cam+q,1.);a=fz*k*smoothstep(.5,1.1,-m.z)*(1.-smoothstep(9.,14.,length(q.xz)));gl_PointSize=clamp(projectionMatrix[1][1]*16./max(.3,-m.z),1.6,26.);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;float e=smoothstep(.45,1.,r);vec3 c=mix(vec3(.74,.80,.88),vec3(.20,.25,.32),e*smoothstep(.5,-.7,p.y));c+=vec3(1.3)*smoothstep(.34,.1,length(p-vec2(-.32,-.38)));gl_FragColor=vec4(c,a*mix(.42,.95,e)*smoothstep(1.,.86,r));}' })); rainD.frustumCulled = false; rainD.renderOrder = 6; rainD.visible = false; scene.add(rainD);
  const s = [], h = []; for (let i = 0; i < 420; i++) { s.push(rnd() * 24, 0, rnd() * 24); h.push(rnd()); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(s, 3)); G.setAttribute('h', new THREE.Float32BufferAttribute(h, 1));
  rainP = new THREE.Points(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: rainU, vertexShader: 'attribute float h;uniform float t,k,gy;uniform vec3 cam;varying float a;void main(){float c=t*2.6+h*9.,f=fract(c),n=floor(c);vec2 o=fract(sin(vec2(n*12.9+h*78.2,n*39.3+h*11.1))*4375.5)*24.;vec2 q=mod(position.xz+o-cam.xz,24.)-12.;vec4 m=viewMatrix*vec4(cam.x+q.x,gy+.05,cam.z+q.y,1.);a=(1.-f)*k*.55;gl_PointSize=min(14.,(.03+.09*f)*900./max(1.,-m.z));gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){vec2 p=(gl_PointCoord-.5)*vec2(2.,3.4);float d=length(p);gl_FragColor=vec4(vec3(.85,.9,.95),a*smoothstep(1.,.85,d)*smoothstep(.45,.8,d));}' })); rainP.frustumCulled = false; rainP.renderOrder = 5; scene.add(rainP);
}
function rainUpdate() { const on = RAIN.value > .01; wetTail.visible = on; wetTail.material.uniforms.br.value = S.brake; if (dropPass) { dropPass.enabled = RAIN.value > .03 && !reduced; dropPass.uniforms.t.value = S.t; dropPass.uniforms.k.value = RAIN.value; dropPass.uniforms.asp.value = camera.aspect; } rainL.visible = rainP.visible = on; rainD.visible = on && rainU.fz.value > .02; if (on) { rainU.cam.value.copy(camera.position); rainU.gy.value = car.position.y; } }

// ===================== suono =====================
let ac = null, A = {};
function initAudio() {
  if (ac) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const mast = ac.createGain(); mast.gain.value = .9; mast.connect(ac.destination); A.mast = mast;
  const N = ac.sampleRate * 2, b = ac.createBuffer(1, N, ac.sampleRate), q = b.getChannelData(0); let l = 0; for (let i = 0; i < N; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; q[i] = l * 6; }
  const ns = ac.createBufferSource(); ns.buffer = A.nb = b; ns.loop = true; A.wf = ac.createBiquadFilter(); A.wf.type = 'bandpass'; A.wf.Q.value = .4; A.wg = ac.createGain(); A.wg.gain.value = 0; ns.connect(A.wf).connect(A.wg).connect(mast); { const h = A.rh = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 1400; A.rg = ac.createGain(); A.rg.gain.value = 0; ns.connect(h).connect(A.rg).connect(mast); const w = ac.createBiquadFilter(); w.type = 'lowpass'; w.frequency.value = 520; A.tg = ac.createGain(); A.tg.gain.value = 0; ns.connect(w).connect(A.tg).connect(mast); const s = ac.createBiquadFilter(), z = ac.createBiquadFilter(); s.type = 'lowpass'; s.frequency.value = 900; A.sf = s; A.sg = ac.createGain(); A.sg.gain.value = 0; ns.connect(s).connect(A.sg).connect(mast); z.type = 'highpass'; z.frequency.value = 3600; A.fg = ac.createGain(); A.fg.gain.value = 0; ns.connect(z).connect(A.fg).connect(mast); } ns.start(); placeInit();
  A.eg = ac.createGain(); A.eg.gain.value = 0; A.ef = ac.createBiquadFilter(); A.ef.type = 'lowpass'; A.ef.frequency.value = 300; A.ef.connect(A.eg).connect(mast); A.os = [1, 2, 3, .5].map((m, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = i === 0 ? 'sawtooth' : 'triangle'; g.gain.value = [.3, .22, .1, .32][i]; o.connect(g).connect(A.ef); o.start(); o._m = m; return o; });
  const ir = ac.createBuffer(2, ac.sampleRate * 2.6, ac.sampleRate); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 2.6; } A.rev = ac.createConvolver(); A.rev.buffer = ir; A.mg = ac.createGain(); A.mg.gain.value = .5; const w = ac.createGain(); w.gain.value = .4; A.mg.connect(mast); A.mg.connect(A.rev); A.rev.connect(w).connect(mast); A.next = ac.currentTime + .2; A.step = 0;
}
// cinque temi originali: notte elettrica da Torino a Digione, poi uno per zona: mandolino in Italia, fisarmonica in Francia, chitarra nelle Ardenne, carillon nelle Fiandre
const TUNES = {
  nt: { n: 8, s8: .3, ch: [[40, 59, 62, 67], [36, 59, 64, 67], [43, 59, 62, 69], [38, 57, 62, 66]],
    mel: [76, 0, 0, 74, 0, 71, 0, 0, 72, 0, 71, 0, 67, 0, 0, 0, 74, 0, 0, 71, 0, 67, 0, 69, 0, 0, 66, 0, 62, 0, 0, 0, 76, 0, 0, 79, 0, 78, 0, 74, 72, 0, 0, 0, 74, 0, 76, 0, 74, 0, 0, 0, 71, 0, 0, 0, 69, 0, 0, 66, 0, 0, 0, 0] },
  it: { n: 6, s8: .205, ch: [[43, 59, 62, 67], [43, 59, 62, 67], [38, 60, 62, 66], [43, 59, 62, 67], [48, 60, 64, 67], [43, 59, 62, 67], [38, 60, 62, 66], [43, 59, 62, 67], [40, 59, 64, 67], [47, 59, 63, 66], [40, 59, 64, 67], [48, 60, 64, 67], [43, 59, 62, 67], [48, 60, 64, 67], [38, 60, 62, 66], [43, 59, 62, 67]],
    mel: [71, 0, 74, 79, 0, 78, 76, 0, 74, 71, 0, 0, 72, 0, 74, 78, 0, 76, 74, 0, 72, 71, 0, 0, 72, 0, 76, 79, 0, 81, 79, 0, 76, 74, 0, 0, 69, 71, 72, 74, 0, 78, 79, 0, 0, 0, 0, 0, 76, 75, 76, 79, 0, 76, 75, 0, 78, 71, 0, 0, 76, 0, 78, 79, 0, 81, 81, 0, 79, 76, 0, 0, 74, 0, 79, 83, 0, 81, 79, 0, 76, 72, 0, 0, 74, 72, 71, 69, 0, 66, 67, 0, 0, 0, 0, 0] },
  fr: { n: 6, s8: .172, ch: [[45, 60, 64, 69], [45, 60, 64, 69], [38, 62, 65, 69], [38, 62, 65, 69], [40, 59, 62, 68], [40, 59, 62, 68], [45, 60, 64, 69], [45, 60, 64, 69], [45, 61, 64, 67], [45, 61, 64, 67], [38, 62, 65, 69], [38, 62, 65, 69], [45, 60, 64, 69], [40, 59, 62, 68], [45, 60, 64, 69], [45, 60, 64, 69]],
    mel: [76, 0, 0, 75, 76, 0, 81, 0, 79, 0, 76, 0, 77, 0, 0, 76, 77, 0, 81, 0, 77, 0, 74, 0, 71, 0, 74, 0, 76, 0, 80, 0, 76, 0, 74, 0, 72, 0, 76, 0, 81, 0, 76, 0, 0, 0, 0, 0, 79, 0, 76, 0, 73, 0, 79, 0, 0, 81, 79, 0, 77, 0, 74, 0, 69, 0, 77, 0, 0, 79, 77, 0, 76, 0, 72, 0, 69, 0, 71, 0, 72, 0, 74, 0, 72, 0, 71, 0, 69, 0, 69, 0, 0, 0, 0, 0] },
  ar: { n: 8, s8: .26, ch: [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 59, 62, 67], [45, 52, 61, 64, 69]], mel: [78, 0, 76, 74, 0, 73, 74, 0, 71, 0, 74, 76, 0, 78, 0, 0, 79, 0, 78, 76, 0, 74, 71, 0, 73, 0, 76, 74, 0, 69, 0, 0] },
  be: { n: 8, s8: .25, ch: [[50, 57, 62, 66], [43, 59, 62, 67], [45, 57, 61, 64], [50, 57, 62, 66], [47, 59, 62, 66], [43, 59, 62, 67], [45, 57, 61, 64], [50, 57, 62, 66]],
    mel: [86, 0, 81, 0, 78, 0, 81, 0, 83, 0, 79, 0, 86, 0, 83, 0, 85, 0, 81, 0, 88, 0, 85, 0, 86, 0, 0, 81, 78, 0, 74, 0, 83, 0, 86, 0, 90, 0, 86, 0, 91, 0, 90, 0, 86, 0, 83, 0, 88, 0, 85, 81, 83, 0, 85, 0, 86, 0, 0, 0, 0, 0, 0, 0] }
};
const zone = d => d < B.digione ? 'nt' : d < LUX[0] ? 'fr' : d < Q.ieper.a ? 'ar' : 'be'; let tune = '';
function note(m, t, dur, vol, type = 'triangle', cut = 2400) { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12); f.type = 'lowpass'; f.frequency.value = cut; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0004, t + dur); o.connect(f).connect(g).connect(A.mg); o.start(t); o.stop(t + dur + .05); }
function reed(m, t, dur, vol) { // ancia di fisarmonica: due voci appena scordate, tenute col mantice
  const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2100; f.Q.value = .8; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .035); g.gain.setValueAtTime(vol, t + max(.04, dur - .05)); g.gain.linearRampToValueAtTime(0, t + dur + .03); f.connect(g).connect(A.mg);
  for (const c of [-7, 6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.detune.value = c; o.frequency.value = 440 * 2 ** ((m - 69) / 12); o.connect(f); o.start(t); o.stop(t + dur + .06); }
}
function bell(m, t, vol, long = 1) { // campana di carillon: i suoi armonici non sono quelli di una corda
  const F = 440 * 2 ** ((m - 69) / 12); for (const [r, v, l] of [[.5, .30, 2.6], [1, 1, 1.9], [1.19, .34, 1.2], [1.5, .2, .9], [2, .45, .8], [2.67, .14, .4]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = F * r; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .004); g.gain.exponentialRampToValueAtTime(.0002, t + l * long); o.connect(g).connect(A.mg); o.start(t); o.stop(t + l * long + .05); }
}
function mandolin(m, t, dur, vol) { const n = dur > .5 ? floor(dur / .078) : 1; for (let i = 0; i < n; i++) { const q = t + i * .078, v = vol * (n > 1 ? .62 + .38 * sin(PI * (i + .5) / n) : 1); note(m, q, n > 1 ? .22 : .42, v, 'sawtooth', 3200); note(m + .07, q + .004, n > 1 ? .2 : .38, v * .6, 'triangle', 4200); } }
function crank() { // motorino d'avviamento
  if (!ac) return; const t = ac.currentTime; for (let i = 0; i < 6; i++) { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), q = t + i * .135; o.type = 'sawtooth'; o.frequency.setValueAtTime(105 + i * 5, q); o.frequency.linearRampToValueAtTime(150 + i * 6, q + .11); f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .7; g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(.16, q + .03); g.gain.linearRampToValueAtTime(.01, q + .13); o.connect(f).connect(g).connect(A.mast); o.start(q); o.stop(q + .15); }
}
function pad(m, t, dur, vol, cut) { // tappeto di sintetizzatore: sale e scende piano
  const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(cut * .55, t); f.frequency.linearRampToValueAtTime(cut, t + dur * .5); f.frequency.linearRampToValueAtTime(cut * .55, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .5); g.gain.setValueAtTime(vol, t + dur - .5); g.gain.linearRampToValueAtTime(0, t + dur + .3); f.connect(g).connect(A.mg);
  for (const c of [-9, 8]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.detune.value = c; o.frequency.value = 440 * 2 ** ((m - 69) / 12); o.connect(f); o.start(t); o.stop(t + dur + .35); }
}
function drum(f0, f1, t, dur, vol, nz = 0, cut = 1800, gate = 0) { // tamburo: un tono che scende più un soffio; con gate la coda si tronca di colpo
  const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * .6); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); o.connect(g).connect(A.mg); o.start(t); o.stop(t + dur + .02);
  if (nz) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = A.nb; f.type = 'bandpass'; f.frequency.value = cut; f.Q.value = .5; q.gain.setValueAtTime(vol * nz, t); if (gate) { q.gain.linearRampToValueAtTime(vol * nz * .55, t + gate); q.gain.linearRampToValueAtTime(0, t + gate + .02); } else q.gain.exponentialRampToValueAtTime(.0005, t + dur * .7); s.connect(f).connect(q).connect(A.mg); s.start(t, (t * 7.3) % 1.4); s.stop(t + max(dur, gate) + .05); }
}
const tom = (m, t, v) => { const f = 440 * 2 ** ((m - 69) / 12); drum(f * 1.7, f, t, .5, v, 1.6, 900, .16); };
function rullata(t) { for (let i = 0; i < 8; i++) tom([57, 57, 52, 52, 48, 48, 43, 43][i], t + i * .15, .20 + i * .02); drum(140, 46, t + 1.2, .5, .36); drum(300, 200, t + 1.2, .05, .1, 9, 5200); return 1.2; } // i tamburi entrano all'uscita dal tunnel
function beat(tn, s, t, night = 0) { // suona l'ottavo numero s del tema
  const T = TUNES[tn], n = T.n, k = s % n, bar = floor(s / n), c = T.ch[bar % T.ch.length], L = T.mel.length, m = T.mel[s % L], s8 = T.s8 * (night ? 1.3 : 1); let len = 1; while (len < 6 && !T.mel[(s + len) % L]) len++;
  if (tn === 'nt') { const big = A.big, bl = 8 * s8; // notte: tappeto cupo e batteria elettronica sommessa; dopo il tunnel basso, tamburi e tema
    if (k === 0) { for (const x of c.slice(1)) pad(x, t, bl, big ? .017 : .021, big ? 1500 : 780); pad(c[0], t, bl, .030, 420); }
    if (!big) { if (k === 0 || k === 5) drum(110, 48, t, .3, .26); if (k === 2 || k === 7) drum(820, 760, t, .05, .05, 2.5, 2600); drum(400, 390, t, .03, .008, k % 2 ? 12 : 7, 6000); if (k === 3 && bar % 2) for (let i = 0; i < 3; i++) note(c[2 + (bar >> 1) % 2] + 12, t + i * .45, .8, .045 / (1 + i), 'triangle', 2600); }
    else { if (k === 0 || k === 3 || k === 6) note(c[0], t, k ? .5 : .8, .17, 'triangle', 620); if (k === 0 || k === 5) drum(140, 46, t, .42, .30); if (k === 2 || k === 6) drum(230, 165, t, .2, .17, 4.2, 1500, .2); drum(400, 390, t, .03, .008, k % 2 ? 10 : 16, 6000); if (bar % 4 === 3 && k > 4) tom([52, 48, 43][k - 5], t, .20); if (m) { note(m, t, len * s8 * 1.3, .060, 'sawtooth', 1900); note(m, t + .45, len * s8, .018, 'sawtooth', 1400); } } }
  else if (tn === 'it') { if (k === 0) note(c[0], t, .9, .20, 'triangle', 700); if (k === 3) note(c[0] + (c[0] < 43 ? 7 : -5), t, .7, .13, 'triangle', 700); if (k % 3) for (const x of c.slice(1)) note(x, t, .28, .032, 'triangle', 1800); if (m && bar > 1) mandolin(m, t, len * s8, .034); }
  else if (tn === 'fr') { if (k === 0) note(c[0], t, .55, .20, 'triangle', 600); if (k === 2 || k === 4) for (const x of c.slice(1)) reed(x, t, .13, .011); if (m) reed(m, t, len * s8 * .94, .030); }
  else if (tn === 'be') { if (k === 0) { note(c[0] - 12, t, 2.2, .13, 'triangle', 420); for (const x of c.slice(1)) note(x, t, 2.4, .026, 'sine'); } if (s % L === 0) bell(62, t, .075, 1.6); if (m && !(night && k % 2)) bell(m - (night ? 12 : 0), t, night ? .042 : .036); }
  else { if (k === 0) { note(c[0] - 12, t, 1.9, .20, 'triangle', 500); for (const x of c.slice(1, 4)) note(x, t, 2.3, .035, 'sine'); } note(c[1 + [0, 2, 1, 3, 2, 3, 1, 2][k]] + 12, t, .5, .045 + (k % 2 ? 0 : .02)); if (m && floor(bar / 4) % 2) note(m, t, .9, .055, 'triangle', 3000); }
  return s8;
}
let gear = 0;
function sound() {
  if (!ac) return; const t = ac.currentTime, live = S.on && !S.pause && S.snd; A.mast.gain.setTargetAtTime(S.snd ? .9 : 0, t, .08);
  const v = min(S.v, 52), G = [0, 9, 15, 22, 29, 60]; gear = 0; while (v > G[gear + 1]) gear++; const r = .32 + .62 * (v - G[gear]) / (G[gear + 1] - G[gear]), f = 48 + (r + (S.film >= 0 ? revs(S.film) : 0)) * 92; A.os.forEach(o => o.frequency.setTargetAtTime(f * o._m, t, .12)); A.ef.frequency.setTargetAtTime(240 + r * 520 + S.inT * 500, t, .15); A.eg.gain.setTargetAtTime(live && !(S.film >= 0 && S.film < 5.95) && S.fin < FT.arr + .3 && !carOut() ? .05 + r * .035 + S.inT * .05 : 0, t, .2); A.wf.frequency.setTargetAtTime(260 + v * 22, t, .3);
  A.rh.frequency.setTargetAtTime(lerp(520, 1400, roofK), t, .3); A.wg.gain.setTargetAtTime(live ? (.02 + (v / 36) ** 2 * .30) * lerp(.45, 1, S.film >= 0 ? 1 : roofK) * (railOn() ? .25 : 1) + S.inT * .12 : 0, t, .3); // con la capote chiusa meno vento e pioggia che batte sulla tela
  A.tg.gain.setTargetAtTime(live ? railOn() ? .04 + .20 * min(1, S.v / 40) : tgvNear() * .55 : 0, t, .12); // il TGV che passa
  { const k = live ? seaNear(S.d) : 0, w = .5 + .5 * sin(S.t * .75) * (.7 + .3 * sin(S.t * .31)); A.sg.gain.setTargetAtTime(k * (.10 + .34 * w * w), t, .25); A.sf.frequency.setTargetAtTime(420 + 1100 * w, t, .3); A.fg.gain.setTargetAtTime(live && sosK() === 'waf' ? .28 : 0, t, .3); } // onde sulla spiaggia; le piastre dei waffle
  A.rg.gain.setTargetAtTime(live ? RAIN.value * .5 : 0, t, .4);
  A.mg.gain.setTargetAtTime(live || S.end && S.snd ? .5 * (SN.duck || 1) : 0, t, .4); placeSnd(t, live); if (A.next < t - .3) A.next = t + .1;
  if (S.d < TUN[1] - 700) A.big = 0; else if (!A.big && tune === 'nt' && live && S.d > TUN[1] - S.v * S.eff * 1.5) { A.big = 1; A.next = max(A.next, t + .05); A.next += rullata(A.next); A.step = 0; }
  while (A.next < t + .35) { // si cambia tema solo a fine battuta, con un respiro in mezzo
    const z = S.hy >= 0 || S.home ? 'it' : zone(S.d); if (z !== tune && (!tune || A.step % TUNES[tune].n === 0)) { A.next += tune ? .7 : 0; tune = z; A.step = 0; }
    if (live || S.end) battere(tune, A.step, A.next); if (live || S.end) A.next += beat(tune, A.step, A.next, S.d > Q.bruges2.a && S.d < ST1 + 1); else A.next += .2; if (live || S.end) A.step++;
  }
}

// ===================== pannelli =====================
const PLACES = [[-1e9, 'Torino', 'Partenza', 'town it'], [710, 'A5', 'Torino–Aosta', 'it'], [2300, 'Verso il Monte Bianco', 'Valle d’Aosta', 'it'], [TUN[0], 'Tunnel del Monte Bianco', '11,6 km sotto le Alpi', 'it'], [3280, 'Tunnel del Monte Bianco', 'Benvenuti in Francia', ''], [TUN[1], 'Francia', 'Valle di Chamonix', ''], [4750, 'Borgogna', 'verso Digione', ''], [6000, 'Uscita Digione', 'si lascia l’autostrada', ''], [6450, 'Digione', 'Dijon', 'town'], [7250, 'A31', 'rientro in autostrada', ''], [7760, 'Lorena', 'verso Nancy', ''], [8900, 'Uscita Nancy', 'si lascia l’autostrada', ''], [9350, 'Nancy', 'Lorena', 'town'], [9960, 'A31', 'verso il Lussemburgo', ''], [LUX[0], 'Lussemburgo', 'una sosta per il pieno', ''], [LUX[1], 'Belgio', 'Ardenne, verso Dinant', '']];
{ const N = { dinant: ['Dinant', 'Vallonia', 'verso Ieper'], ieper: ['Ieper', 'Ypres, Fiandre', 'verso Leuven'], leuven: ['Leuven', 'Lovanio'], bruxelles: ['Bruxelles', 'Brussel'], leuven2: ['Leuven', 'Lovanio', 'verso Bruges'], bruges: ['Bruges', 'Brugge', 'verso Sluis, Olanda'], sluis: ['Sluis', 'Olanda', 'verso Cadzand'], cadzand: ['Cadzand', 'Olanda, la spiaggia', 'verso Breskens'], breskens: ['Breskens', 'Olanda, sul mare', 'di nuovo verso Bruges'], bruges2: ['Bruges', 'Brugge, i canali'], gent: ['Gent', 'Gand'], bruges3: ['Bruges', 'Brugge, i mulini', 'si torna a casa'] };
  for (const k in N) { const q = Q[k], n = N[k], nl = k === 'sluis' || k === 'breskens' || k === 'cadzand'; if (!['bruxelles', 'leuven2', 'gent', 'bruges3'].includes(k)) PLACES.push(q.a > NL0 && q.a < NL1 ? [q.a, n[0], 'quasi arrivati', nl ? 'nl' : ''] : [q.a, 'Uscita ' + n[0], 'si lascia l’autostrada', '']); PLACES.push([q.b, n[0], n[1], nl ? 'town nl' : 'town be']); if (n[2]) PLACES.push([q.c, NLK.includes(k) ? 'Strade di campagna' : 'In viaggio', n[2], '']); }
  PLACES.push([Q.bruges.e + 130, 'Olanda', 'per la campagna, verso Sluis', ''], [Q.breskens.e + 130, 'Belgio', 'per la campagna, verso Bruges', '']);
  for (const [, a, z, nx, cl, n] of GG) PLACES.push([a + .5, n, 'visita a piedi', cl], [z + .5, n, nx, cl]);
  PLACES.push([LA + .5, 'Leuven', 'visita a piedi', 'town be'], [BA + .5, 'Bruges', 'la sera a piedi sui canali', 'town be']);
  PLACES.push([LV1 + 90, 'In treno', 'da Leuven a Bruxelles', ''], [BXD + 90, 'In treno', 'da Bruxelles a Leuven', ''], [ST1 + 90, 'In treno', 'da Bruges a Gent', ''], [STOPD + 90, 'In treno', 'da Gent a Bruges', '']); PLACES.sort((a, b) => a[0] - b[0]);
  PLACES.push([HY0, 'Rientro lampo', 'direzione Torino', '']); HOPS.forEach((h, i) => PLACES.push([HY0 + (HE - HY0 - 1) * (HT0 + i * HTD) / HT, h[0], h[1], i > 3 ? 'it' : ''])); PLACES.push([HE, 'Torino', 'Bentornati a casa', 'town it']); }
// linea del viaggio: tappe a distanza regolare, con più spazio dove si attraversano le Alpi e il Lussemburgo
const STOPS = [['Torino', START, START, 'torino'], ['Digione', 6800, 5820, 'digione'], ['Nancy', 9600, 8700, 'nancy'], ...[['Dinant', 'dinant'], ['Ieper', 'ieper'], ['Leuven', 'leuven'], ['Bruxelles', 'bruxelles'], ['Leuven', 'leuven2'], ['Bruges', 'bruges'], ['Sluis', 'sluis'], ['Cadzand', 'cadzand'], ['Breskens', 'breskens'], ['Bruges', 'bruges2']].map(([n, k]) => [n, (Q[k].b + Q[k].c) / 2, Q[k].a - 200, k]), ['Gent', STOPD, Q.gent.a - 200, 'gent'], ['Bruges', (B.bruges3 + Q.bruges3.c) / 2, Q.bruges3.a - 200, 'bruges3'], ['Torino', HE, HE, 'torino2']];
const LW = STOPS.map((_, i) => i === 1 ? 2.1 : i === 3 || i === STOPS.length - 1 ? 2 : i ? 1 : 0), LT = LW.reduce((a, b) => a + b, 0); let lacc = 0; const LP = STOPS.map((s, i) => [s[1], (lacc += LW[i]) / LT * 100]);
const lineF = d => { if (d <= LP[0][0]) return 0; for (let i = 1; i < LP.length; i++) if (d <= LP[i][0]) return lerp(LP[i - 1][1], LP[i][1], (d - LP[i - 1][0]) / (LP[i][0] - LP[i - 1][0])); return 100; };
let lineX = -1;
let plI = -1, cdI = -2;
// schede e cartelli restano a schermo un tempo minimo reale, qualunque sia la velocità del viaggio
let cdT = 0, sgQ = [], sgI = -1, sgT = 0, sgD = -1e9;
function cards() { if (finOn() || S.hy >= 0) return; if (vlB()) { $('card').classList.remove('on'); cdI = -2; return; } if (railOn() || ntOn() || S.so > (SOS[S.sk].g >= 0 || ['cena', 'bd', 'bb', 'wa', 'lux'].includes(sosK()) ? .3 : 2) && !(sosK() === 'gent' && S.so < GT.dawn && !ride.k || sosK() === 'bru' || SOS[S.sk].w)) { $('card').classList.remove('on'); return; } // scesi dall'auto: niente scritte sopra di loro
  const now = performance.now() / 1000, ah = S.pause ? 0 : S.v * (S.eff - 1) * .7; let c = -1; const ho = SOS.find(s => s.g >= 0 && !s.done && s.d > S.d - 3), lim = ho ? ho.d : 1e9; if (S.on) SIGHTS.forEach((s, k) => { if (s.d < lim && S.d > s.d - s.r - ah && S.d < cardEnd(s)) c = k; });
  const wk = S.so >= 0 && SOS[S.sk].w; if (wk) c = wk.sn ? -1 : SIGHTS.findIndex(s => abs(s.d - S.d) < 26); // a piedi la scheda cambia insieme alla scena
  if (c === cdI) return; const far = wk || cdI >= 0 && abs(S.d - SIGHTS[cdI].d) > 700; if (cdI >= 0 && !far && now - cdT < (c < 0 ? 4.5 : 2.8)) return;
  cdI = c; cdT = now; const e = $('card'); if (c >= 0) { e.children[0].textContent = SIGHTS[c].t; e.children[1].textContent = SIGHTS[c].x; e.classList.add('on'); } else e.classList.remove('on');
}
function bigSigns() { if (vlB()) { $('road').classList.remove('on'); sgI = -1; return; } if (finOn() || S.hy >= 0) return; // il cartello che sta arrivando compare in grande in alto e ci resta il tempo di leggerlo
  if (!S.on || S.pause) return; const now = performance.now() / 1000, look = d => max(60, S.v * S.eff * 1.6), e = $('road');
  if (S.so > .6 || S.so >= 0 && SOS[S.sk].ft) { e.classList.remove('on'); sgI = -1; return; } const ns = nextSos(), f = min(S.d + look(S.d), ns ? ns.d - 1 : 1e9); if (abs(f - sgD) > 600) { sgQ = []; sgI = -1; sgD = f - 1; e.classList.remove('on'); }
  CART.forEach((c, k) => { if (c.d > sgD && c.d <= f && !LEGR.some(([a, , b]) => c.d > a - 60 && c.d < b)) sgQ.push(k); }); sgD = max(sgD, f);
  while (sgQ.length > 1 && CART[sgQ[0]].d < S.d - S.v * S.eff * 2) sgQ.shift(); const age = now - sgT;
  if (sgQ.length && (sgI < 0 || age > 2.3)) {
    sgI = sgQ.shift(); sgT = now; const c = CART[sgI]; if (!c.cv) c.cv = c.p.map(a => signCv(...a)); e.replaceChildren(...c.cv); e.className = c.p.length > 1 ? 'two' : ''; void e.offsetWidth; e.classList.add('on');
    e.setAttribute('aria-label', 'Cartello: ' + c.p.map(a => a[0].map(l => l[0]).join(' ')).join(', '));
  } else if (sgI >= 0 && age > 3.2 && S.d > CART[sgI].d) { sgI = -1; e.classList.remove('on'); }
}
function hud() {
  const D = vd(); mapTick(D);
  let i = 0; PLACES.forEach((p, k) => { if (D >= p[0]) i = k; }); const pl = S.cap || PLACES[i]; if (pl !== plI) { plI = pl; const [, a, b, c] = pl, s = $('sign'); s.className = c; s.textContent = a; const m = document.createElement('small'); m.textContent = b; s.append(m); }
  $('speed').style.visibility = S.so >= 0 && !railOn() ? 'hidden' : ''; $('speed').firstChild.nodeValue = Math.round(S.v * 3.6) + ' '; const f = lineF(D); if (abs(f - lineX) > .4) { lineX = f; const w = $('lw'); if (w.scrollWidth > w.clientWidth + 4) w.scrollLeft = f / 100 * $('line').clientWidth + 34 - w.clientWidth / 2; } $('done').style.width = f + '%'; $('dot').style.left = f + '%';
  cards(); bigSigns();
}
function jump(d, name) { // si cambia zona a schermo scuro, mentre il paesaggio nuovo si prepara
  if (S.hold) return; S.hold = true; const F = $('fade'), say = p => { F.textContent = 'Preparo ' + (name || 'la strada') + '… ' + Math.round(p * 100) + '%'; }; F.textContent = ''; F.style.opacity = 1;
  setTimeout(async () => { const H = d === HE; await ensure(H ? START : d, say); if (H) d = START - 34; S.d = d; S.v = vMax(d) * .9; S.lane = S.laneV = 0; S.end = false; S.pause = false; roofSnap = true; vlStop(); FR.t = -1; finStop(); sosStop(); if (!H) S.v = vArr(S.v); if (H) { if (S.film >= 0) endFilm(); homeStart(); } else if (d === START) startFilm(); else if (S.film >= 0) endFilm(); labels(); for (const t of traffic) { t.on = false; t.g.visible = false; } shot = ''; envAt = -1e9; S.hold = false; setTimeout(() => { F.style.opacity = 0; }, 120); }, 380);
}
function labels() { $('pause').textContent = S.end ? 'Rivedi il viaggio' : S.pause ? 'Riprendi' : 'Pausa'; $('rate').textContent = 'Velocità ' + S.rate + '×'; $('cam').textContent = 'Vista: ' + VIEWS[S.view]; $('snd').textContent = 'Audio: ' + (S.snd ? 'sì' : 'no'); $('qual').textContent = 'Grafica: ' + (S.low ? 'leggera' : 'alta'); }
{ const L = $('line'); STOPS.forEach(([n, d, to, k], i) => { const b = document.createElement('button'); b.id = 'stop-' + k; b.textContent = n; b.style.left = LP[i][1] + '%'; b.setAttribute('aria-label', 'Vai a ' + n + ({ leuven2: ', ritorno', bruges2: ', secondo passaggio', bruges3: ', terzo passaggio', torino2: ', ritorno a casa' }[k] || '')); b.onclick = () => jump(to, n); L.append(b); const u = document.createElement('u'); u.style.left = LP[i][1] + '%'; L.append(u); });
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
$('rate').onclick = () => { S.rate = { 4: 6, 6: 1, 1: 2, 2: 4 }[S.rate]; labels(); };
$('cam').onclick = () => { S.view = (S.view + 1) % VIEWS.length; labels(); };
$('snd').onclick = () => { S.snd = !S.snd; initAudio(); labels(); };
$('color').onclick = () => { colI = (colI + 1) % PAINT.length; bodyMat.color.set(PAINT[colI][1]); CM.mir.color.set(PAINT[colI][1]); };
$('qual').onclick = () => { quality(!S.low); labels(); };
addEventListener('keydown', e => { if (!S.on || S.fin >= 0 && S.fin < FT.end || $('mapD').open || e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return; if (e.key === ' ') { e.preventDefault(); $('pause').click(); } if (e.key === 'v' || e.key === 'c') $('cam').click(); if (e.key === 'm') $('snd').click(); });
{ let dr = null; const v = $('view'); v.addEventListener('pointerdown', e => { if (!S.on || S.fin >= 0 && S.fin < FT.end) return; dr = [e.clientX, e.clientY]; v.setPointerCapture(e.pointerId); }); v.addEventListener('pointermove', e => { if (!dr) return; const dx = e.clientX - dr[0], dy = e.clientY - dr[1]; if (S.view !== 5) { if (hypot(dx, dy) < 8) return; S.view = 5; S.yaw = 0; S.tilt = .2; labels(); } S.yaw -= dx * .006; S.tilt = clamp(S.tilt + dy * .004, .02, 1.3); dr = [e.clientX, e.clientY]; }); v.addEventListener('pointerup', () => { dr = null; }); v.addEventListener('wheel', e => { S.dist = clamp(S.dist * (1 + e.deltaY * .001), 4, 22); }, { passive: true }); }

// ===================== immagine finale =====================
let composer, bloom, hyPass = null, prK = 1;
function quality(low) { S.low = low; prK = low ? .8 : 1; setShadow(low ? 1536 : 2560, low ? 50 : 72); size(); }
function size() {
  const w = innerWidth, h = innerHeight, pr = min(devicePixelRatio || 1, S.low ? 1 : 1.75) * prK; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (composer) composer.dispose(); composer = dropPass = hyPass = null; if (S.low) return; const rt = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: 4 }); composer = new EffectComposer(renderer, rt); composer.setPixelRatio(pr); composer.setSize(w, h); composer.addPass(new RenderPass(scene, camera)); bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), .12, .5, 2.4); composer.addPass(bloom); composer.addPass(new OutputPass()); dropPass = new ShaderPass(dropU()); dropPass.enabled = false; composer.addPass(dropPass); hyPass = new ShaderPass(hyU()); hyPass.enabled = false; composer.addPass(hyPass);
}
addEventListener('resize', size);

// ===================== ciclo =====================
const cardEnd = s => s.d + (s.end ? 1e9 : s.road ? s.r * .5 : s.slow ? 50 : s.gate ? 14 : 24);
function advance(dt) { // manda avanti il viaggio alla velocità scelta, a passi piccoli
  S.eff = S.on ? lerp(S.eff, S.rate, 1 - exp(-dt * 7)) : 1; // sempre la velocità scelta
  const n = max(1, Math.ceil(S.eff * max(1, dt / .05) - .01)); let p; for (let i = 0; i < n; i++) p = step(dt * S.eff / n, dt / n); return p;
}
function step(dt, rt = dt) { // dt = tempo del viaggio, rt = tempo vero (vento, vibrazioni)
  S.t += rt; const run = S.on && !S.pause && !S.hold && S.film < 0 && S.hy < 0 && !S.home && !vlB(); if (run) {
    let t = min(vMax(S.d), vMax(S.d + S.v * 1.1), vMax(S.d + S.v * 2)); const sn = nextSos(); if (sn) { const l2 = sn.d - S.d; t = min(t, sqrt(max(0, 2 * 1.6 * (l2 - .1)))); if (l2 < .4) { t = 0; if (S.so < 0) { S.so = 0; S.sk = SOS.indexOf(sn); } } } if (S.d >= HY0) { hyStart(); return step(0, 0); }
    const a = clamp((t - S.v) * 1.4, -4.5, 3.2); S.v = max(0, S.v + a * dt); if (S.end || S.so >= 0) S.v = 0; S.brake = a < -.6 || S.end || S.so >= 0 ? 1 : 0; S.pitch = lerp(S.pitch, clamp(a * .006, -.022, .016), 1 - exp(-dt * 4));
    S.d += S.v * dt / pathAt(S.d).L; if (S.so < 0) salti(); moveTraffic(dt);
  }
  car.visible = !carOut(); const p = way(S.d), q = way(S.d + 3); if (S.lane) { p.x += p.rx * S.lane; p.z += p.rz * S.lane; }
  const beccheggio = car.visible ? posa(p) : (car.position.set(p.x, p.y + .003, p.z), p.pitch), latH = S.v > 1 ? Math.atan(S.laneV / max(S.v, 6)) : 0, yaw = Math.atan2(-p.fx, -p.fz) - latH; car.rotation.order = 'YXZ'; car.rotation.set(beccheggio, yaw, 0);
  let turn = Math.atan2(-q.fx, -q.fz) - Math.atan2(-p.fx, -p.fz); const curv = turn / 3; S.roll = lerp(S.roll, clamp(curv * S.v * S.v * .0045 - S.laneV * .008, -.035, .035), 1 - exp(-dt * 3));
  const mv = run ? S.v / 36 : 0; chassis.rotation.set(S.pitch + sin(S.t * 9) * .0011 * mv, 0, -S.roll); chassis.position.x = S.film > 5.1 && S.film < 6.6 ? sin(S.t * 62) * .0028 * (1 - ss(6, 6.6, S.film)) : 0; chassis.position.y = (sin(S.t * 13) * .0022 + sin(S.t * 7.3) * .003) * mv;
  if (run) for (const w of wheels) w.rotation.x -= S.v * dt / RWH; const st = clamp(curv * 2.6 * 1.6 - latH * .8, -.4, .4); for (const h of steerW) h.rotation.y = lerp(h.rotation.y, st, .2); wheelRim.rotation.z = lerp(wheelRim.rotation.z, st * 7, .15);
  hairU.value = S.t; hairW.value = railOn() ? 0 : lerp(hairW.value, S.on ? max(['mare', 'self', 'bd'].includes(sosK()) ? .20 : 0, clamp(S.v / 30, .06, 1) * lerp(.08, 1, roofK)) : .05, .04); const look = SIGHTS.find(s => s.side && S.on && abs(S.d - s.d + 8) < 30 && !s.road); const hy = look ? -look.side * .62 : sin(S.t * .31) * .13; ladyHead.rotation.y = lerp(ladyHead.rotation.y, hy + (S.on ? 0 : .22), 1 - exp(-dt * 2)); ladyHead.rotation.x = lerp(ladyHead.rotation.x, look ? .13 : 0, .03); manHead.rotation.y = lerp(manHead.rotation.y, look && S.v < 7 ? -look.side * .4 : st * .7 - (S.on ? 0 : .12), 1 - exp(-dt * 2));
  return p;
}
// ===================== partenza da film =====================
function startFilm() { ALB.forEach(e => { e.hit = false; e.cv = null; }); S.film = 0; S.pre = 0; S.v = 0; filmA = 2.55 + sin(S.t * .12) * .42; setRoof(0); CM.led.emissiveIntensity = .25; A.crank = 0; panels(false); }
function endFilm() { preStop(); S.film = -1; setRoof(1); CM.led.emissiveIntensity = 1.9; panels(true); labels(); if (!ceF && S.on) { ceF = true; cenno('Un tocco sullo schermo per andare avanti'); } }
const roofTo = () => RAIN.value > .3 || S.d > Q.leuven.a - 330 && S.d < LV3 + 9 ? 0 : 1; // resta chiusa finché l'auto è parcheggiata a Leuven
function roofTick(dt) { // quando comincia a piovere la capote si chiude, quando smette si riapre
  if (roofSnap) { roofSnap = false; setDay(S.d); roofMv = 0; return setRoof(roofTo()); }
  const to = roofTo(); if (roofK !== to) { roofMv = .6; setRoof(clamp(roofK + (to ? dt : -dt) / 2.8, 0, 1)); } else roofMv = max(0, roofMv - dt);
}
function panels(on) { $('bar').hidden = $('top').hidden = $('mini').hidden = !on; $('skip').hidden = on; }
function film(dt) {
  if (S.pre >= 0) return preTick(dt);
  const T = S.film += dt; setRoof(ss(0, 1, clamp((T - .5) / 4.6, 0, 1)) * .4 + clamp((T - .5) / 4.6, 0, 1) * .6); if (T > 5.95) CM.led.emissiveIntensity = 1.9;
  if (T > 5.1 && !A.crank) { A.crank = 1; crank(); } if (T >= FILM) endFilm();
}
const revs = T => T < 5.95 ? 0 : .75 * exp(-(((T - 6.2) / .28) ** 2)) + .5 * exp(-(((T - 7.4) / .3) ** 2)); // due colpi di gas
// tiene acceso lo schermo del telefono mentre il viaggio va; in pausa e alla fine lo lascia spegnere
let wl = null, wlBusy = false, wlNext = 0;
function keepAwake() {
  const want = S.on && !S.pause && !(S.fin >= FT.end) && !document.hidden; if (wl && wl.released) wl = null;
  if (want === !!wl || wlBusy || !navigator.wakeLock) return; if (!want) { wl.release().catch(() => {}); wl = null; return; }
  const n = performance.now(); if (n < wlNext) return; wlBusy = true; navigator.wakeLock.request('screen').then(q => { wl = q; }, () => { wlNext = performance.now() + 10000; }).finally(() => { wlBusy = false; });
}
setInterval(keepAwake, 1000); document.addEventListener('visibilitychange', keepAwake);
let last = 0, slow = 0, seen = 0, shF = 0, wk = 0;
function loop(ts) { // in marcia l'ombra si ridisegna a ogni fotogramma, se no resta indietro
  requestAnimationFrame(loop); const raw = (ts - last) / 1000; last = ts; if (S.hold) { sound(); return; } const rd = clamp(raw, .001, .15), dt = rd * fermoTick(rd), w0 = wk; { const u = nextReg(S.d, .42, 0); wk = 0; if (!work(S.d, u ? 26 : S.on ? 2 + S.rate * 2.5 : 10) || workMs > 1) wk = workMs; else if (!preSalto(S.so >= 0 ? 20 : 11)) preload(S.so >= 0 || S.hy >= 0 ? 20 : 11); } if (shF % 90 === 0) release(S.d); for (const q of SPIN) q.o.rotation.z += dt * q.v; if (!S.pause) { if (S.film >= 0) film(dt); else if (S.on) roofTick(dt); beatTick(dt); if (FR.t >= 0) BEAT.hit = false; vlTick(rd); hyTick(dt); finTick(dt); sosTick(dt); wipeTick(dt); swanTick(); ferryTick(); bikesTick(); } const p = advance(dt);
  railTick(); extraTick(); battTick(); boatTick(); tgvTick(); gullTick(); showTick(); moveCamera(p, dt); cull(S.d); light(dt); vlLuce(); temporale(rd); nebbia(); realismo(); shF++; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = S.v > .5 || shF % (S.low ? 3 : 2) === 0 || shotT < .1; hud(); sound(); if (hyPass) { hyPass.enabled = HYF.k.value > .01; hyPass.uniforms.k.value = HYF.k.value; hyPass.uniforms.t.value = HYF.t.value; hyPass.uniforms.asp.value = camera.aspect; } composer ? composer.render(dt) : renderer.render(scene, camera); if (snapQ) polaroid(); albSnap();
  // la grafica resta quella scelta; se il computer fatica davvero la risoluzione cala una volta sola, di poco
  if (raw < .4 && !document.hidden && w0 < 1.5 && wk < 1.5) { seen++; slow = lerp(slow, raw, .03); if (seen > 160 && slow > .048 && prK > .95) { seen = 60; prK *= .88; size(); } }
}
const noSun = m => { // materiali dentro la galleria: niente sole né cielo, solo le lampade
  const old = m.onBeforeCompile; m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vZw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZw=(modelMatrix*vec4(position,1.)).z;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vZw;').replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('NUM_DIR_LIGHTS > 0', '0 > 0')).replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\niblIrradiance*=.03;radiance*=.05;').replace('#include <emissivemap_fragment>', `float lk=cos((-vZw-${TUN[0]}.-6.)*.5236)*.5+.5;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.80,.55)*(.12+.22*lk*lk);`); }; m.customProgramCacheKey = () => 'nosun'; return m; };

(async () => {
  try {
    await document.fonts.load('800 40px Overpass').catch(() => {}); setShadow(2048, 72); setDay(S.d, true);
    await tick('Preparo l’asfalto…'); await makeMaterials(); for (const k of ['road', 'concrete']) MAT[k + 'T'] = noSun(MAT[k].clone());
    await tick('Lucido la cabrio…'); makeCar(); makeTraffic(); makeAppoggio(); buildWorld(); signsNorth(); buildCities(); tunnelLights(); makeRain(); makeFireworks(); makeTgv(); makeTrain(); makeSwans(); makeGulls(); makeFerry(); makeFrites(); showMats(); makeSnack(); makeCadzand(); makePolder(); makeCena(); makeBoats(); makeLastPost(); makeAire(); makeChoco(); makeGesti(); makeSpecchio(); makeFari(); makeFulmini(); makeNebbia(); for (const _ of makePlastico()) await tick('Disegno l’Europa dall’alto…'); makeAlbum(); preIdle();
    await ensure(START, p => { goBtn.textContent = 'Costruisco Torino e la strada… ' + Math.round(p * 100) + '%'; });
    gatherEnv(car); traffic.forEach(t => gatherEnv(t.g)); envMats.filter(m => m.userData.brake || m === CM.mir).forEach(riflessi); envMats.splice(0, envMats.length, ...envMats.filter(m => m !== CM.plate));
    for (const t of traffic) t.g.visible = false; quality(false); labels(); cull(S.d); step(.016); await tick('Accendo il motore…');
    requestAnimationFrame(t => { last = t; loop(t); goBtn.textContent = 'Parti'; goBtn.disabled = false; goBtn.focus(); });
    window.claude?.hot?.snapshot?.(() => ({ d: S.d }));
  } catch (e) { console.error(e.stack || e); fatal('Qualcosa non si è caricato: ricarica la pagina'); }
})();
goBtn.onclick = () => { window.__partito = true; initAudio(); S.on = true; $('start').style.opacity = 0; setTimeout(() => { $('start').hidden = true; }, 700); startFilm(); labels(); };
$('skip').onclick = () => { if (S.film >= 0) { shot = ''; endFilm(); } else if (S.fin >= 0 && S.fin < FT.end) { S.fin = max(S.fin < FT.pose ? FT.pose - .01 : FT.end, S.fin); shot = ''; } };
tocchi(); $('again').onclick = () => jump(START, 'Torino');
if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') window.__v = { loop, VL, FR, FERMI, NEB, BOLT, LAMPI, TMP0, vlStart, vlB, realismo, RF, SPE: () => SPE, FARI, EVE, NIGHT, RAIN, WETK, car, T3: THREE, vComp: () => composer, SALTI, BEAT, TAGLI, stacco, avanti, pronto, regia, nextSos, sosStop, moveCamera, light, hud, SHOTS, VICINO, gy: () => gy, LPO, LPD, LX, LXD, CHD, BT, PR, bagT: () => bagT, squillo, TOUR, TBOAT, RB, BD, ride, horn, ALB, CND, CN, SN, albOpen, placeSnd, footfall, toll, dring, moo, puff, rullata, BIKES, NLS, DBR, WK, LA, BA, SLD, GG, LV1, BXD, LV3, STOPD, ST1, ST3, railOn, TR, GT, HOPS, KEEP, HY0, HE, END, DJD, NAD, BSD, BATT, FT2: FT, ready, homeStart, hyStart, finTick, hyTick, vd, KM, VALS: () => [VAL, VAL2], HUG, PT, SM, SOS, CZD, BWD, duoG: () => duo, hood: setHood, FRD, SO, sosTick, GULL, FERRY, SHOW, showK, seaNear, TG, SWANS, tgvNose, tgvNear, awake: () => [!!wl, wlBusy, !!navigator.wakeLock], FT, FW, duo: () => duo, RAIN, setWipe, tune: () => [tune, A.step, ac && ac.state], TUNES, beat, initAudio, setAC: x => { const o = ac; ac = x; return o; }, A, film: () => S.film, setRoof: t => setRoof(t), startFilm, endFilm, nextReg, sg: () => [sgI, cdI], B, Q, REG, renderInfo: () => renderer.info, go: async (d, v = 0, t = 0) => { if (S.film >= 0) endFilm(); vlStop(); FR.t = -1; finStop(); preStop(); S.end = false; S.d = d; sosStop(); setDay(d); roofMv = 0; setRoof(RAIN.value > .3 ? 0 : 1); S.hold = true; await ensure(d); S.hold = false; S.on = true; S.pause = true; S.view = v; S.d = d; S.v = vMax(d); shot = ''; envAt = -1e9; cull(d); $('start').hidden = true; $('bar').hidden = $('top').hidden = $('mini').hidden = false; release(d); }, S, STOPD, camera_: camera, jump, scene, renderer, camera, SIGHTS, CART, step, advance, traffic, shot: () => shot };
</script></body></html>
