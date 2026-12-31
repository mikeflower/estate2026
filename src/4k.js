// ===================== Dinant, la sera: una birra d'abbazia a un tavolino sulla Mosa =====================
const CND = B.dinant + 440, CNU = -9.0, CN = { near: 3.6, end: 7.6 }, DUSK = N0 + 300;
const beers = [], CENA = CAP('Dinant', 'birra d’abbazia sulla Mosa');
function makeCena() {
  const gm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .03, transparent: true, opacity: .26, side: THREE.DoubleSide, depthWrite: false }), bm = mm(0xc06a12, .16, 0, { emissive: 0x9a4a06, emissiveIntensity: .55 }), fm = mm(0xfff6e2, .9, 0, { emissive: 0xfff0d0, emissiveIntensity: .12 }), L = (P, m) => new THREE.Mesh(new THREE.LatheGeometry(P.map(q => new THREE.Vector2(...q)), 22), m);
  for (const p of [duo.m, duo.w]) { const G = new THREE.Group(); G.add(L([[0, -.055], [.036, -.053], [.008, -.044], [.007, -.002], [.030, .006], [.050, .036], [.054, .072], [.049, .112]], gm), L([[0, .008], [.028, .011], [.047, .038], [.051, .072], [0, .072]], bm), L([[0, .072], [.051, .072], [.048, .104], [.030, .114], [0, .116]], fm)); G.traverse(o => { o.castShadow = false; }); G.scale.setScalar(1.12); G.position.set(0, -.315, -.035); G.visible = false; p.arms[1][1].add(G); beers.push(G); }
  one(CND - 12, CND + 8, 700, function* (K) { const y = .15, W = 0xf4efe2;
    for (const [d, u, a] of [[0, CNU, 0], [-3.1, -9.2, .5], [-6.0, -8.8, .2]]) { K.push(OFF + u, y, -(CND + d), a); // tavolini in ferro col piano di legno
      K.cyl('wood', .40, .40, .035, 0, .72, 0, 26, { c: 0xe0bd90 }); K.cyl('iron', .028, .028, .72, 0, 0, 0, 10); K.cyl('iron', .24, .05, .04, 0, 0, 0, 16); K.cyl('iron', .055, .065, .015, .02, .757, -.16, 16); K.cyl('plain', .024, .024, .12, .02, .77, -.16, 12, { c: W }); K.cyl('iron', .003, .003, .015, .02, .89, -.16, 6); K.sph('warm', .013, .02, .922, -.16, { sy: 2.1 }, 10, 8);
      for (const s of [-1, 1]) { K.push(s * .72, 0, 0, 0); K.box('wood', .42, .04, .42, 0, .43, 0, { c: 0xb07c4a }); for (const h of [.62, .76, .90]) K.box('wood', .035, .08, .42, s * .20, h, 0, { c: 0xb07c4a }); for (const x of [-.18, .18]) for (const z of [-.18, .18]) K.cyl('iron', .014, .014, x * s > 0 ? .97 : .43, x, 0, z, 6); K.pop(); }
      if (!d) { K.cyl('plain', .13, .12, .012, 0, .757, .15, 22, { c: 0xffffff }); for (let i = 0; i < 6; i++) K.box('plain', .05, .035, .035, -.05 + (i % 3) * .05, .769, .12 + floor(i / 3) * .06, { ry: i, c: 0xf0c860 }); } K.pop(); yield; }
    const P = [[-8.4, -10.45], [-8.4, -6.9], [6.0, -10.45], [6.0, -6.7]]; for (const [d, u] of P) { K.cyl('iron', .05, .04, 3.3, OFF + u, y, -(CND + d), 8); K.cyl('iron', .16, .16, .05, OFF + u, y, -(CND + d), 14); }
    for (const [a, b] of [[0, 2], [1, 3], [0, 3]]) for (let i = 1; i < 18; i++) { const q = i / 18, d = lerp(P[a][0], P[b][0], q), u = lerp(P[a][1], P[b][1], q), h = y + 3.25 - sin(q * PI) * .5, r = (i - 1) / 18, v = [lerp(P[a][1], P[b][1], r) - u, .5 * (sin(q * PI) - sin(r * PI)), d - lerp(P[a][0], P[b][0], r)], ln = hypot(...v); for (const z of i === 17 ? [0, 1] : [0]) { const f = z ? [-v[0], v[1], -v[2]] : v, g = new THREE.BoxGeometry(.012, .012, ln).lookAt(_tv.set(...f)); K.add('iron', g, OFF + u + f[0] / 2, h + .06 + f[1] / 2, -(CND + d) + f[2] / 2); } K.sph('warm', .045, OFF + u, h, -(CND + d), { sy: 1.25 }, 8, 7); } // le lampadine appese
    K.push(OFF - 6.85, y, -(CND - 7.6), PI + .25); K.box('wood', .62, 1.05, .05, 0, .05, 0, { c: 0x8a5c34, rx: -.12 }); K.box('plain', .52, .86, .03, 0, .15, .03, { c: 0x1c2420, rx: -.12 }); for (let i = 0; i < 5; i++) K.box('plain', .34 - (i % 2) * .1, .02, .01, 0, .32 + i * .13, .028 - i * .016, { c: W }); K.pop(); });
  LAMPS.push([CND, OFF + CNU + .4]);
}
function cenaTick(T) {
  const m = duo.m, w = duo.w, X = sX(CND), Y = .15; S.day = DUSK; S.cap = CENA; showDuo(true); beers.forEach(b => { b.visible = true; });
  const s = T - .5, rise = ss(.3, .95, s) * (1 - ss(1.65, 2.1, s)), clink = ss(.95, 1.15, s) * (1 - ss(1.35, 1.6, s)), sip = ss(2.5, 3.1, s) * (1 - ss(4.3, 4.9, s)), laugh = ss(5.1, 5.5, s); if (s > 1.15 && s < 1.6 && !cenaTick.k) { cenaTick.k = 1; ting(); } if (s < 1) cenaTick.k = 0;
  [[m, -.70, -PI / 2], [w, .70, PI / 2]].forEach(([p, u, ry], i) => { still(p); p.G.position.set(X + CNU + u, Y - .37, -CND); p.G.rotation.set(0, ry, 0); const ax = lerp(i ? .70 : .60, .98, rise) + clink * .14 + .50 * sip, kx = lerp(1.05, .60, rise) + 1.0 * sip;
    pose(p, 0, 0, { ax: [i ? .84 : .66, ax], az: [-.06, .10 - .12 * rise], kx: [.80 + sin(S.t * 2.1 + i) * .05, kx], kz: [.25, -.28 * sip] }); p.legs.forEach(([h, k]) => { h.rotation.x = 1.46; k.rotation.x = -1.42; }); beers[i].rotation.set(-(ax + kx) + .55 * sip, 0, 0);
    p.H.rotation.set(-.12 * sip + .03 + laugh * sin(S.t * 7 + i) * .025 - .05 * laugh * i, (i ? .28 : -.28) * ss(1.7, 2.3, s) * (1 - sip) * (1 - laugh), i ? .05 * laugh : 0); p.C.rotation.x = .04 + .05 * rise; });
}
SOS.push({ k: 'cena', d: CND, ft: 1, ch: 1, end: CN.end, tick: cenaTick, shot: T => T < CN.near ? 'cena' : 'cena2', done: false }); SOS.sort((a, b) => a.d - b.d);
Object.assign(SHOTS, {
  cena() { const X = sX(CND), P = camera.aspect < 1, q = S.so * .10; wantP.set(X + (P ? -9.5 : -7.3), 1.62, -(CND + (P ? 5.4 : 4.5) - q)); wantT.set(X + (P ? -7.4 : -8.6), P ? 3.6 : 3.3, -(CND - 15.5)); wantF = 50; },
  cena2() { const X = sX(CND), P = camera.aspect < 1, q = S.so - CN.near; wantP.set(X - (P ? 5.6 : 6.7) - q * .06, 1.42, -(CND + (P ? 2.5 : 1.9))); wantT.set(X - 9.05, P ? 1.22 : 1.12, -(CND - .15)); wantF = 44; }
});

// ===================== i suoni dei luoghi =====================
const SN = { drop: 0, bike: 0, moo: 0, key: '', cut: 0 };
function puff(t, f, q, vol, dur, type = 'bandpass') { const s = ac.createBufferSource(), F = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = A.nb; F.type = type; F.frequency.value = f; F.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0004, t + dur); s.connect(F).connect(g).connect(A.mast); s.start(t, Math.random() * 1.7); s.stop(t + dur + .02); }
function footfall(she) { // un passo: tacco e suola sul selciato; attutito sulla sabbia, con lo schizzo se piove
  if (!ac || !A.nb || !S.snd || S.pause) return; const t = ac.currentTime, v = .8 + Math.random() * .4; if (sosK() === 'mare') return puff(t, 700, .6, .16 * v, .16, 'lowpass');
  puff(t, she ? 2300 : 1500, 1.6, (she ? .34 : .42) * v, .045); puff(t + .012, 210, .8, .30 * v, .07); puff(t + .085, she ? 1500 : 950, 1.2, .16 * v, .05); if (RAIN.value > .3) puff(t + .02, 3400, .6, .5 * v, .11);
}
function stepsOf(p, ph, w) { if (w < .5 || !p.G.visible) return; const n = floor(ph / PI); if (p.sn !== undefined && n === p.sn + 1) footfall(p.f); p.sn = n; }
const toll = (m, n, gap, vol, wait = .3) => { for (let i = 0; i < n; i++) bell(m, ac.currentTime + wait + i * gap, vol, 1.9); }; // rintocchi
function dring(t) { for (let i = 0; i < 9; i++) for (const f of [2480, 3730]) { const o = ac.createOscillator(), g = ac.createGain(), q = t + i * .045 + (i > 4 ? .10 : 0); o.frequency.value = f; g.gain.setValueAtTime(.030, q); g.gain.exponentialRampToValueAtTime(.0003, q + .16); o.connect(g).connect(A.mast); o.start(q); o.stop(q + .18); } } // campanello di bici
function moo(t) { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), k = .9 + Math.random() * .25; o.type = 'sawtooth'; o.frequency.setValueAtTime(118 * k, t); o.frequency.linearRampToValueAtTime(158 * k, t + .35); o.frequency.linearRampToValueAtTime(104 * k, t + 1.5); f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(620, t + .5); f.frequency.linearRampToValueAtTime(300, t + 1.5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.11, t + .25); g.gain.setValueAtTime(.11, t + 1.0); g.gain.linearRampToValueAtTime(0, t + 1.55); o.connect(f).connect(g).connect(A.mast); o.start(t); o.stop(t + 1.6); }
function placeInit() { // brusio della gente e sciabordio
  const s = ac.createBufferSource(), a = ac.createBiquadFilter(), b = ac.createBiquadFilter(); s.buffer = A.nb; s.loop = true; a.type = 'bandpass'; a.frequency.value = 520; a.Q.value = .9; b.type = 'peaking'; b.frequency.value = 1150; b.gain.value = 7; A.cg = ac.createGain(); A.cg.gain.value = 0; s.connect(a).connect(b).connect(A.cg).connect(A.mast); s.start(); boatInit();
}
const TOLLS = { w2: [62, 2, 1.5, .10], w5: [64, 2, 1.4, .08], w8: [55, 2, 1.7, .12], w9: [57, 2, 1.6, .10], wb: [50, 2, 1.9, .13], wc: [62, 2, 1.3, .08], we: [59, 2, 1.5, .09], wh: [53, 2, 1.8, .10] };
function placeSnd(t, live) {
  const k = sosK(), s = S.so >= 0 ? SOS[S.sk] : null, foot = live && s && (s.ft || ['mare', 'slu', 'bru', 'gent'].includes(k)), town = foot && !['mare', 'slu'].includes(k), v = .5 + .5 * sin(t * 5.3) * sin(t * 2.1 + 1) * sin(t * 8.7);
  boatSnd(t, live); A.cg.gain.setTargetAtTime(town && !ride.k && k !== 'bd' && k !== 'wa' ? (k === 'cena' ? .16 : .10) * (.55 + .75 * v) * (RAIN.value > .3 ? .5 : 1) : 0, t, .07); SN.duck = k === 'wa' ? .0001 : foot ? .62 : 1; // a piedi la musica si fa un po' indietro
  if (!live) return; if (k !== SN.key) { SN.key = k; if (TOLLS[k]) toll(...TOLLS[k]); if (k === 'bru') SN.bru = 0; }
  if (k === 'bru' && S.so > BT.mp + .4 && !SN.bru) { SN.bru = 1; toll(52, 3, 1.5, .11); }
  if (umbr && umbr.visible && RAIN.value > .2) while (SN.drop < t + .12) { SN.drop = max(SN.drop, t) + Math.random() * .034; puff(SN.drop, 900 + Math.random() * 1500, 2.4, (.10 + Math.random() * .22) * RAIN.value, .035); } // gocce sull'ombrello
  if (k === 'cena' && t > SN.cut) { SN.cut = t + .35 + Math.random() * .9; const f = 3100 + Math.random() * 1700; for (const [r, w] of [[1, .012], [1.52, .007]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * r; g.gain.setValueAtTime(w, t); g.gain.exponentialRampToValueAtTime(.0002, t + .22); o.connect(g).connect(A.mast); o.start(t); o.stop(t + .24); } } // posate
  if (inNL(S.d) && S.so < 0) { if (t > SN.bike && BIKES.some(b => b.g.visible && abs(-b.g.position.z - S.d - 14) < 16)) { SN.bike = t + 3.2; dring(t); } if (t > SN.moo && NLS.some(([a, b]) => [-190, 40, 250].some(q => abs((a + b) / 2 + q - S.d - 20) < 45))) { SN.moo = t + 4.5; moo(t + .1); } }
}

// ===================== l'album: a fine viaggio gli scatti presi lungo la strada si posano accanto alla cartina =====================
const snapT = (k, t) => () => sosK() === k && S.so >= t, ALB = [ // nome, longitudine, latitudine, didascalia, quando scattare, colori di riserva, centro dell'inquadratura
  ['Torino', 7.687, 45.07, 'la partenza', () => S.pre > PT.cut + 1.4, '#0b3a86', '#ffd23f', .5], ['Digione', 5.04, 47.32, 'giorno 1', snapT('dij', DJ.on + 1.25), '#7a1230', '#ffe9b8', .5], ['Nancy', 6.18, 48.69, 'giorno 2', snapT('nan', NY.spin + 1.6), '#1a2a5e', '#e8c24a', .5], ['Dinant', 4.91, 50.26, 'giorno 3', snapT('cena', 5.0), '#f0b020', '#17181c', .5],
  ['Ieper', 2.89, 50.85, 'giorno 4', () => sosK() === 'wa' && S.so >= LPO.face + 2.2, '#f4efe2', '#c4161c', .58], ['Leuven', 4.70, 50.88, 'giorno 5', snapT('we', 2.6), '#0f6a46', '#fff3d0', .58], ['Bruxelles', 4.35, 50.85, 'giorno 6', snapT('bru', BT.mp + 3), '#17181c', '#f4c81e', .5], ['Bruges', 3.22, 51.21, 'giorno 7', snapT('wb', 2.4), '#8a2a1a', '#ffefd0', .58],
  ['Sluis', 3.39, 51.31, 'giorno 8', snapT('slu', 4), '#e8772a', '#ffffff', .58], ['Cadzand', 3.41, 51.367, 'giorno 8', snapT('mare', SM.back + 1.6), '#2f86a8', '#fff6dc', .5], ['Breskens', 3.55, 51.40, 'giorno 8', snapT('self', BK.snap + .1), '#2a3a46', '#ffffff', .5], ['Gent', 3.72, 51.05, 'giorno 9', snapT('gent', GT.dawn + 2.6), '#1f3f8a', '#ffffff', .5]
].map(([n, lon, lat, g, when, bg, fg, cx]) => ({ n, lon, lat, g, when, bg, fg, cx, cv: null }));
let albOn = false, albSeen = false;
function albSnap() { // subito dopo il disegno del fotogramma, quando l'immagine è ancora lì
  if (S.pause) return; const e = ALB.find(q => !q.hit && q.when()); if (!e) return; e.hit = true; const v = renderer.domElement, P = v.height > v.width, n = min(v.width, v.height) * (P ? .99 : .9), c = mkC(480, 480); try { c.getContext('2d').drawImage(v, clamp(v.width * e.cx - n / 2, 0, v.width - n), clamp((v.height - n) * (P ? .6 : .6), 0, v.height - n), n, n, 0, 0, 480, 480); e.cv = c; } catch (x) { /* si usa la cartolina disegnata */ }
}
function albCard(e) { // tappa saltata: al posto dello scatto una cartolina col nome
  const c = mkC(480, 480), x = c.getContext('2d'); x.fillStyle = e.bg; x.fillRect(0, 0, 480, 480); x.strokeStyle = e.fg; x.lineWidth = 6; x.strokeRect(26, 26, 428, 428); x.fillStyle = e.fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 110; do { x.font = `800 ${f}px Overpass, Arial, sans-serif`; f -= 4; } while (x.measureText(e.n).width > 380); x.fillText(e.n, 240, 236); x.font = '600 34px Overpass, Arial, sans-serif'; x.fillText('Estate 2026', 240, 330); return c;
}
function makeAlbum() {
  const put = (box, e, i) => { const b = document.createElement('button'), s = document.createElement('span'); b.className = 'foto1'; b.style.setProperty('--r', [-3, 2.2, 1.6, -2.4, -1.4, 3][i % 6] + 'deg'); s.textContent = e.n; const g = document.createElement('small'); g.textContent = e.g; s.append(g); b.append(document.createElement('canvas'), s); b.onclick = () => albZoom(e); e.b = b; box.append(b); };
  ['Breskens', 'Cadzand', 'Sluis', 'Bruges', 'Gent', 'Ieper'].forEach((n, i) => put($('albS'), ALB.find(e => e.n === n), i)); ['Leuven', 'Bruxelles', 'Dinant', 'Nancy', 'Digione', 'Torino'].forEach((n, i) => put($('albD'), ALB.find(e => e.n === n), i + 1));
  $('albT').textContent = `10 giorni, 9 notti in hotel, 5 Paesi, circa\u00a0${nf(KM)}\u00a0km`; $('albX').onclick = () => { albClose(); $('albO').focus(); }; $('albO').onclick = albOpen; $('albR').onclick = () => { albClose(); $('again').click(); }; $('albZ').onclick = () => { $('albZ').hidden = true; };
  addEventListener('keydown', e => { if (!albOn || e.key !== 'Escape') return; if (!$('albZ').hidden) $('albZ').hidden = true; else albClose(); });
}
function albZoom(e) { const z = $('albZ'), c = z.querySelector('canvas'); c.width = c.height = 480; c.getContext('2d').drawImage(e.cv || albCard(e), 0, 0); z.querySelector('span').textContent = e.n + ', ' + e.g; z.hidden = false; z.focus(); }
function albOpen() {
  albOn = albSeen = true; $('alb').hidden = false; $('alb').scrollTop = 0; const M = maps.find(m => m.svg.id === 'albB'), M2 = maps.find(m => m.svg.id === 'albA'), pin = e => { const m = e.lat > 50.1 ? M : M2, r = m.svg.getBoundingClientRect(), vb = m.svg.viewBox.baseVal, [x, y] = m.XY(e.lon, e.lat); return [r.left + x / vb.width * r.width, r.top + y / vb.height * r.height]; };
  ALB.forEach((e, i) => { const c = e.b.querySelector('canvas'); c.width = c.height = 480; c.getContext('2d').drawImage(e.cv || albCard(e), 0, 0); if (reduced || !e.b.animate) return; const r = e.b.getBoundingClientRect(), [x, y] = pin(e), d = 250 + i * 320; // ogni foto parte dal suo punto sulla cartina
    e.b.animate([{ transform: `translate(${x - r.left - r.width / 2}px,${y - r.top - r.height / 2}px) scale(.04)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'rotate(var(--r))', opacity: 1 }], { duration: 850, delay: d, easing: 'cubic-bezier(.2,.8,.25,1.08)', fill: 'backwards' }); if (ac && S.snd) setTimeout(() => { if (albOn) click(); }, d + 700); });
  $('albR').focus({ preventScroll: true });
}
function albClose() { albOn = false; $('alb').hidden = true; $('albZ').hidden = true; }
function albReset() { albClose(); albSeen = false; $('albO').hidden = true; }
