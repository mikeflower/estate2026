// ===================== ritmo: tagli a tempo di musica, strade vuote saltate con uno stacco, un tocco per andare avanti =====================
const BEAT = { q: [], hit: false, t: 0, seen: 0 }; // gli accenti del tema, segnati da sound() quando li mette in coda
const battere = (tn, s, t) => { const n = TUNES[tn].n; if (n === 6 && tn === 'it' ? s % 3 === 0 : s % 2 === 0) BEAT.q.push(t); };
function beatTick(dt) { // vero nel fotogramma in cui cade l'accento; senza audio batte un metronomo
  let h = false; BEAT.t += dt; BEAT.seen += dt; if (ac && ac.state === 'running') while (BEAT.q.length && BEAT.q[0] <= ac.currentTime) { h = ac.currentTime - BEAT.q.shift() < .12 || h; } else BEAT.q.length = 0;
  if (h) BEAT.seen = 0; else if (BEAT.seen > 1.1 && BEAT.t > .55) h = true; if (h) BEAT.t = 0; BEAT.hit = h;
}

// ---- le scene più lunghe: [da quando si può tagliare, dove si riprende]. Il taglio cade sul primo accento della musica
const TAGLI = {
  ha0: [[4.2, HAE]], dij: [[5.5, 7.6]], nan: [[3.0, 3.9]], hn0: [[6.5, 8.1]], lux: [[2.0, 3.0], [8.9, LX.end]], bd: [[3.3, BD.go], [6.7, BD.far], [10.6, BD.near], [13.4, BD.end]], cena: [[2.5, CN.near], [6.5, CN.end]],
  lv1: [[4.0, 5.6]], tr1: [[2.8, 4.3]], lv3: [[2.0, HB.cut]], tr3: [[2.0, HB.cut]], bru: [[2.0, BT.st], [5.7, BT.at], [8.7, BT.ch], [14.2, BT.mp], [19.4, BT.gp]], waf: [[3.7, SO.eat], [7.6, SO.end - .9]], slu: [[5.4, 7.4]],
  mare: [[4.3, SM.shore], [7.9, SM.back], [11.9, SM.end]], self: [[3.2, BK.cam], [6.9, BK.end]], bb: [[2.4, RB.a], [5.7, RB.b], [8.8, RB.end]],
  gent: [[2.0, GT.st], [5.4, GT.gr], [8.4, GT.bo], [GT.bo + 2.3, GT.bo + RB.a], [GT.bo + 5.6, GT.bo + RB.b], [GT.bo + 9.1, GT.out], [GT.out + 2.4, GT.dawn], [GT.dawn + 3.3, GT.end]]
}, PASSI = { bru: [BT.st, BT.at, BT.ch, BT.mp], gent: [GT.st, GT.gr, GT.bo, GT.out], lv1: [NT.lv1.end], tr1: [NT.tr1.end], lv3: [HB.cut], tr3: [HB.cut] }; // le scene dentro la stessa sosta, per il tocco
for (const s of SOS) { s.tr = TAGLI[s.k] || (s.k[0] === 'w' && s.w ? [[{ w9: 3.9, wg: 4.1 }[s.k] || 3.45, s.end]] : null); s.st = PASSI[s.k] || []; }
function montaggio(s, o, dt) { // l'istante della scena, con i tagli
  if (S.sz) { const t = S.sz; S.sz = 0; return t; } const T = o + dt; if (s.k === 'wa') return T; // il Last Post non si taglia
  const c = s.tr && s.tr.find(q => T >= q[0] && T < q[1]); if (c) return BEAT.hit || T >= c[0] + .62 ? c[1] : T; if (!BEAT.hit) return T;
  const n = s.shot(T); for (let t = T; t < T + .3; t += .02) if (t >= s.end || s.shot(t) !== n) return t; return T; // un cambio d'inquadratura vicino si anticipa sull'accento
}
// nelle passeggiate la seconda metà si guarda da vicino: il monumento, o i loro visi se vengono verso di noi
const VICINO = ['w2', 'w3', 'w4', 'w5', 'w8', 'wd', 'wf'];
for (const s of SOS) if (VICINO.includes(s.k)) { const w = s.w; w.pt = 1; w.p = 0; SHOTS[w.k + 'b'] = () => { const x = w.mix, y = w.f; w.mix = w.fr ? .10 : lerp(x, 1, .72); w.f = y * (w.fr ? .52 : .64); wkShot(); w.mix = x; w.f = y; }; s.shot = () => w.p ? w.k + 'b' : w.k; }
function wkVicino(T) { const w = SOS[S.sk].w; if (!w.pt) return; if (T < .6) w.p = 0; else if (!w.p && T > 1.7 && T < 3.1 && BEAT.hit) w.p = 1; }

// ---- il buio sotto le auto: le tiene attaccate all'asfalto anche in galleria e quando l'ombra del sole cade lontano
function makeAppoggio() {
  const W = 128, H = 240, c = mkC(W, H), x = c.getContext('2d'), I = x.createImageData(W, H), bx = (X, Y, a, b, r) => { const p = max(abs(X) - a + r, 0), q = max(abs(Y) - b + r, 0); return hypot(p, q) - r; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const X = (i + .5) / W * 3.2 - 1.6, Y = (j + .5) / H * 6 - 3, q = bx(X, Y, .90, 2.12, .4), w = max(...[-1.32, 1.3].map(z => 1 - ss(.06, .40, hypot(max(abs(abs(X) - .82) - .12, 0), max(abs(Y - z) - .08, 0))))); I.data[(j * W + i) * 4 + 3] = 255 * (1 - (1 - .92 * (1 - ss(-.02, .58, q))) * (1 - .6 * w)); }
  x.putImageData(I, 0, 0); const t = new THREE.CanvasTexture(c), g = new THREE.PlaneGeometry(3.2, 6).rotateX(-PI / 2), m = new THREE.MeshBasicMaterial({ map: t, color: 0x000000, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const metti = (G, sx, sz, z = 0) => { const q = new THREE.Mesh(g, m); q.scale.set(sx, 1, sz); q.position.set(0, .012, z); q.renderOrder = 2; q.castShadow = q.receiveShadow = false; G.add(q); return q; };
  metti(car, 1, 1); for (const t of traffic) { const b = new THREE.Box3().setFromObject(t.g), s = b.getSize(new THREE.Vector3()); metti(t.g, s.x / 2.05, s.z / 4.6, (b.min.z + b.max.z) / 2 - t.g.position.z); }
}

// ---- le ruote sull'asfalto vero: si misura il piano sotto i due assi (strada, rampa, piazza)
const TERRA = { o: [0, 0], ok: [false, false], d: -1e9, R: new THREE.Raycaster(), giu: new THREE.Vector3(0, -1, 0), v: new THREE.Vector3() };
function piani(d) { const L = [], M = [MAT.road, MAT.roadT, MAT.roadExit, MAT.ramp, MAT.lane, MAT.pave, MAT.slab, MAT.concrete]; for (const c of chunks) if (c.g.visible && c.d1 > d - 12 && c.d0 < d + 12 + (c.d1 === c.d0 ? 60 : 0)) c.g.traverse(m => { if (m.isMesh && M.includes(m.material)) L.push(m); }); return L; }
function posa(p) {
  const T = TERRA, dd = abs(S.d - T.d); T.d = S.d; let L = null; if (dd > 0 || !T.ok[0] || !T.ok[1]) { L = piani(S.d); T.R.near = 0; T.R.far = 1.1; }
  if (L) [1.32, -1.3].forEach((a, i) => { const y0 = p.y + a * Math.tan(p.pitch); T.R.set(T.v.set(p.x + p.fx * a, y0 + .6, p.z + p.fz * a), T.giu); const h = T.R.intersectObjects(L, false)[0], o = h ? h.point.y - y0 : 0; T.o[i] = !T.ok[i] || dd > 12 ? o : lerp(T.o[i], o, 1 - exp(-dd / .7)); T.ok[i] = !!h; });
  car.position.set(p.x, p.y + (T.o[0] + T.o[1]) / 2 + .003, p.z); return p.pitch + Math.atan((T.o[0] - T.o[1]) / 2.62);
}

// ---- strade vuote: arrivati a un punto si stacca e si riprende più avanti. Velocità e strada restano le stesse
const SALTI = [[900, 1540], [2440, 2660], [4310, 4640], [5580, 5960], [7520, 8390], [10060, 10320], [11300, 11720], [12062, 12190], [Q.dinant.c + 250, Q.ieper.a - 230], [Q.ieper.c + 250, Q.leuven.a - 230], [LV1 + 240, BXD - 620], [BXD + 400, LV3 - 620], [Q.leuven2.c + 250, Q.bruges.a - 230],
  [Q.bruges.c + 70, DBR - 210], [DBR + 110, B.sluis - 290], [Q.sluis.c + 70, Q.cadzand.a - 70], [Q.cadzand.c + 70, Q.breskens.a - 70], [Q.breskens.c + 70, Q.bruges2.a - 70], [ST1 + 240, B.gent - 430], [STOPD + 290, ST3 - 370], [Q.bruges3.c + 90, HY0 - 70]];
const pronto = d => !nextReg(d, .6, 0) && !(job && job.r.d1 > d - 460 && job.r.d0 < d + 2600), saltoAt = d => SALTI.find(q => d < q[0] + 40 && q[1] - d < 1500);
const preSalto = ms => { const q = S.on && !S.home && S.hy < 0 && saltoAt(S.d); return !!q && !work(q[1], ms, .6, 0); }; // prepara il paesaggio oltre il taglio; vero = ha ancora da fare
let staccoG = false;
function stacco(d) { // ci si ritrova più avanti, con un'altra inquadratura
  const o = S.d; S.d = d; envAt = -1e9; shot = ''; staccoG = true; sgQ = []; sgD = d - 1; for (const t of traffic) if (t.on && t.d < d + 90) { t.on = false; t.g.visible = false; t.nl = null; } if (!railOn()) for (const s of SOS) if (!s.done && s.d > o && s.d < d) s.done = true; S.v = vArr(max(S.v, vMax(d) * .9));
}
function vArr(v) { const n = nextSos(); return n ? min(v, sqrt(3 * max(.05, n.d - S.d - .3))) : v; } // mai così forte da mancare la prossima sosta
function salti() { if (VL.t >= 0) return; const q = SALTI.find(c => S.d >= c[0] && S.d < c[1] - 110); if (q && !(q.volo && S.d > q[0] + 700) && (BEAT.hit || S.d > q[0] + S.v * S.eff * .62) && pronto(q[1])) q.volo && !S.view && !reduced ? vlStart(q) : stacco(q[1]); }

// ---- un tocco: la scena dopo, come nelle storie
const METE = [1640, 2960, 3500, 4940, LXD - 170];
function avanti() {
  if (!S.on || S.pause || S.hold || mapOn) return; if (S.film >= 0 || S.fin >= 0 && S.fin < FT.end) { $('skip').onclick(); return cenno(); } if (S.fin >= 0 || S.home) return;
  cenno(); if (VL.t >= 0) { const f = VL.A + VL.B - .34; VL.t = VL.t < VL.A ? VL.A - .001 : VL.t < f ? f : VL.t; return; } if (S.hy >= 0) { S.hy = max(S.hy, HT); return; } if (S.so >= 0) { const s = SOS[S.sk]; S.sz = s.st.find(t => t > S.so + .15) || s.end; return; }
  const n = nextSos(), lim = n ? n.d : HY0; let t = lim - (railOn() ? 60 : 15); if (!railOn()) for (const m of [...METE, ...VOLO.map(([k, a]) => B[k] + a)]) if (m > S.d + 60 && m < t) t = m; else continue;
  if (t < S.d + 10) { if (lim - S.d < 1.6) return; t = lim - .9; } pronto(t) ? stacco(t) : jump(t, 'la prossima tappa');
}
let ceT = 0, ceF = false;
function cenno(txt) { const e = $('tocco'); e.textContent = txt || 'Avanti'; e.classList.toggle('sug', !!txt); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(ceT); ceT = setTimeout(() => e.classList.remove('on'), txt ? 5200 : 650); }
function tocchi() {
  const v = $('view'); let p = null; v.addEventListener('pointerdown', e => { p = e.isPrimary && e.button === 0 && $('ctl').hidden ? [e.clientX, e.clientY, performance.now()] : null; });
  v.addEventListener('pointerup', e => { if (p && e.isPrimary && hypot(e.clientX - p[0], e.clientY - p[1]) < 8 && performance.now() - p[2] < 450) avanti(); p = null; }); v.addEventListener('pointercancel', () => { p = null; });
  addEventListener('keydown', e => { if (e.key === 'ArrowRight' && !$('mapD').open && $('alb').hidden) avanti(); });
}

// ---- la regia in strada: sull'accento si cambia, e nessuna inquadratura si ferma a lungo
const LIBERE = ['chase', 'front', 'side', 'hero'], STRADA = new Set([...LIBERE, 'ruota', 'muso', 'sorvolo', 'sorpasso', 'drone', 'via', 'vines', 'vinesR', 'bard', 'blanc', 'low']);
const GIRO = ['ruota', 'sorvolo', 'chase', 'muso', 'side', 'front', 'chase', 'hero'], GIROC = ['chase', 'muso', 'ruota', 'front']; let gi = 0, gy = '', attesa = 0;
const sfila = () => { const k = (S.v - 26) * S.eff; return S.lane < -1.6 && k > 4 && traffic.some(t => { const s = (t.d - S.d) / k; return t.on && t.dir > 0 && !t.nl && s > .5 && s < 1.15; }); }; // stiamo per affiancare qualcuno
function regia(n, dt) {
  if (S.view || S.so >= 0 || S.film >= 0 || S.fin >= 0 || S.hy >= 0 || !S.on || railOn() || n === 'capote') { gy = ''; attesa = 0; staccoG = false; return n; }
  const min = S.eff > 2.5 ? 2.3 : S.eff > 1.5 ? 3.4 : 6, vicinoS = SALTI.some(q => q[0] > S.d && q[0] < S.d + S.v * S.eff * 1.1), chiuso = !!inCity(S.d) || S.d > TUN[0] - 80 && S.d < TUN[1] + 20, L = chiuso ? GIROC : GIRO, altro = () => { let q; do q = L[gi++ % L.length]; while (q === gy || q === shot); return q; };
  if (LIBERE.includes(n)) {
    if (staccoG) gy = altro(); else if (!gy) gy = shot && STRADA.has(shot) && !LIBERE.includes(shot) ? altro() : n; else if (chiuso && !GIROC.includes(gy) && !LIBERE.includes(gy)) gy = altro(); else if (gy !== 'sorpasso' && shotT > .9 && !chiuso && !vicinoS && sfila()) { gy = 'sorpasso'; attesa = 9; }
    else if (BEAT.hit && shotT > (gy === 'sorpasso' ? 1.2 : min) && LIBERE.includes(shotName(S.d + S.v * S.eff * 1.1)) && !vicinoS) gy = altro(); n = gy;
  } else gy = '';
  staccoG = false; if (n === shot) attesa = 0; else if (STRADA.has(n) && STRADA.has(shot) && !(BEAT.hit && shotT > .9) && (attesa += dt) < .7) return shot; return n;
}
Object.assign(SHOTS, {
  ruota(p) { const P = camera.aspect < 1; V3(wantP, p, P ? -7.4 : -5.1, P ? 1.7 : 2.05, P ? 1.55 : 1.15); V3(wantT, p, P ? 3 : 4, P ? -.75 : -.3, P ? .55 : .5); wantF = P ? 54 : 58; }, // bassa, accanto alla ruota posteriore
  muso(p, t) { const P = camera.aspect < 1; V3(wantP, p, P ? 8.4 : 5.6, (P ? 2.1 : 2.2) - t * .06, P ? 1.6 : 1.1); V3(wantT, p, -.2, 0, P ? .45 : .5); wantF = P ? 48 : 46; },
  sorvolo(p, t) { const k = clamp(t / 2.3, 0, 1), e = k * k * (3 - 2 * k); V3(wantP, p, lerp(-21, 7.2, e), lerp(-5.5, -2.5, e) - 2.4 * sin(PI * e), lerp(9.5, 1.55, ss(.08, 1, k))); V3(wantT, p, lerp(5, 0, e), 0, .85); wantF = lerp(56, 46, e); }, // il drone scende, sorpassa la cabrio e si gira a guardarla
  sorpasso(p, t) { const P = camera.aspect < 1; V3(wantP, p, (P ? -8.6 : -6.8) + t * .5, P ? .95 : 1.35, P ? 2.1 : 1.75); V3(wantT, p, 9, P ? .95 : 1.9, .6); wantF = 60; } // l'altra auto si avvicina e sfila sulla destra
});
