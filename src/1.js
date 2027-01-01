import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const $ = id => document.getElementById(id);
const goBtn = $('go');
const tick = t => { goBtn.textContent = t; return new Promise(r => setTimeout(r, 0)); };
const fatal = t => { goBtn.textContent = t; goBtn.disabled = true; };
window.addEventListener('error', e => { console.error(e.message); });

// ===================== numeri, rumore, curve =====================
const { PI, sin, cos, abs, min, max, floor, sqrt, hypot, exp } = Math;
const clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let seed = 7; const rnd = () => { seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ (seed >>> 13), 3266489917); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
const rr = (a, b) => a + rnd() * (b - a), pick = a => a[floor(rnd() * a.length)];
const h2 = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function vn(x, y, per, s) {
  const xi = floor(x), yi = floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = a => ((a % per) + per) % per;
  const x0 = w(xi), x1 = w(xi + 1), y0 = w(yi), y1 = w(yi + 1);
  return lerp(lerp(h2(x0, y0, s), h2(x1, y0, s), u), lerp(h2(x0, y1, s), h2(x1, y1, s), u), v);
}
function fbm(x, y, per, o, s) { let a = .5, r = 0, n = 0; for (let i = 0; i < o; i++) { r += a * vn(x, y, per, s + i); n += a; x *= 2; y *= 2; per *= 2; a *= .5; } return r / n; }
const BIG = 65536;
// curva monotona a tratti: passa dai punti senza oscillare
function pchip(pts) {
  const n = pts.length, m = new Array(n).fill(0), sl = i => (pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]);
  for (let i = 1; i < n - 1; i++) { const a = sl(i - 1), b = sl(i); m[i] = a * b <= 0 ? 0 : 2 * a * b / (a + b); }
  return d => {
    if (d <= pts[0][0]) return pts[0][1]; if (d >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0; while (d > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (d - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}

// ===================== tracciato: d = metri lungo il viaggio, il mondo avanza verso -z =====================
const TUN = [3000, 3560], OFF = 240, LANE = 9.1, START = 600;
// deviazioni: a = inizio uscita, b = inizio città, c = fine città, e = rientro completato; w = spostamento dentro la città
const DET = [
  { key: 'torino', a: -900, b: -400, c: 700, e: 1150 },
  { key: 'digione', a: 6000, b: 6450, c: 7250, e: 7700 },
  { key: 'nancy', a: 8900, b: 9350, c: 9960, e: 10300, w: d => -49.5 * ss(9722, 9822, d) }
];
// tappe nuove: [chiave, metri di autostrada prima dell'uscita, metri di città]
for (const [key, gap, len] of [['dinant', 1500, 640], ['ieper', 800, 480], ['leuven', 780, 500], ['bruxelles', 780, 700], ['leuven2', 780, 240], ['bruges', 780, 480], ['sluis', 660, 360], ['cadzand', 660, 330], ['breskens', 640, 440], ['bruges2', 660, 540], ['gent', 780, 840], ['bruges3', 700, 550]]) { const a = DET[DET.length - 1].e + gap; DET.push({ key, a, b: a + 400, c: a + 400 + len, e: a + 820 + len }); }
const B = Object.fromEntries(DET.map(q => [q.key, q.b])), Q = Object.fromEntries(DET.map(q => [q.key, q]));
const LV1 = B.leuven + 424, BXD = B.bruxelles + 340, LV3 = B.leuven2 + 42, ST1 = B.bruges2 + 444, ST3 = B.bruges3 + 42, STOPD = B.gent + 500, HY0 = Q.bruges3.e + 160, HE = HY0 + 1000, END = Math.ceil((HY0 + 2400) / 200) * 200, LUX = [10460, 11160];
const NLK = ['bruges', 'sluis', 'cadzand', 'breskens'], NL0 = Q.bruges.c, NL1 = B.bruges2; // la gita in Olanda: niente autostrada, solo strade di campagna
const PX = [[0, 0], [1150, 0], [1500, 60], [1900, -40], [2300, 40], [2700, -10], [3000, 0], [3560, 0], [3900, -70], [4300, 50], [4700, -30], [5200, 40], [5700, 0], [6000, 0], [7700, 0], [8100, 70], [8500, -20], [8900, 0], [10300, 0], [10700, 60], [11200, -40], [Q.dinant.a, 0]];
const PY = [[0, 0], [1150, 0], [1500, 6], [2000, 22], [2600, 40], [3000, 46], [3560, 46], [4000, 34], [4700, 10], [5300, 4], [5600, 12], [6000, 0], [7700, 0], [8000, 8], [8400, 0], [8700, 5], [8900, 0], [10300, 0], [10650, 15], [10950, 7], [11250, 13], [Q.dinant.a - 100, 0]];
for (let i = 3; i < DET.length; i++) { const e = DET[i].e, a = i + 1 < DET.length ? DET[i + 1].a : END; if (e > END) break; const m = (e + a) / 2; const w = i % 2 ? 36 : -36; if (NLK.includes(DET[i].key)) { PX.push([e, 0], [lerp(e, a, .3), w], [lerp(e, a, .7), -w], [a, 0]); PY.push([e, 0], [a, 0]); continue; } PX.push([e, 0], [m, i % 2 ? 46 : -46], [a, 0]); PY.push([e, 0], [m, 4], [a, 0]); }
const roadX = pchip(PX), roadY = pchip(PY);
const detAt = d => DET.find(q => d > q.a && d < q.e);
const LXD = 10960, AIRE = 17, aireK = d => ss(LXD - 190, LXD - 48, d) * (1 - ss(LXD + 48, LXD + 190, d)); // l'area di servizio in Lussemburgo
const offAt = d => { const q = detAt(d); if (!q) return LANE + AIRE * aireK(d); const o = OFF + (q.w ? q.w(d) : 0); return LANE + (o - LANE) * (d < q.b ? ss(q.a, q.b, d) : d > q.c ? 1 - ss(q.c, q.e, d) : 1); };
const VIA = [[2130, 2450], [4010, 4290]];                       // viadotti
const viaK = d => { let k = 0; for (const [a, b] of VIA) k = max(k, ss(a, a + 60, d) * (1 - ss(b - 60, b, d))); return k; };
const alpK = d => ss(1050, 1900, d) * (1 - ss(4300, 5000, d));   // quanto siamo in montagna
const inCity = d => { const q = detAt(d); return q && d > q.b - 30 && d < q.c + 30 ? q : null; };
const plain = d => 1 - alpK(d);

function pathAt(d, off = offAt) {                                 // posizione e direzione sul percorso
  const x = roadX(d) + off(d), x1 = roadX(d + .5) + off(d + .5), y = roadY(d), sl = (x1 - x) / .5, L = hypot(1, sl);
  return { x, y, z: -d, fx: sl / L, fz: -1 / L, rx: 1 / L, rz: sl / L, L, pitch: Math.atan((roadY(d + 1) - y)) };
}
const motor = () => 0;
const inNL = d => d > NL0 && d < NL1, NLS = NLK.map((k, i) => [Q[k].c, B[NLK[i + 1] || 'bruges2']]); // i quattro tratti di campagna
const rcAt = d => { let k = 0; for (const [a, b] of NLS) k = max(k, ss(a + 10, a + 70, d) * (1 - ss(b - 70, b - 10, d))); return offAt(d) - 1.75 * k; }; // mezzeria della provinciale: l'auto tiene la destra
const HW0 = Math.ceil((NL0 + 60) / 100) * 100, HW1 = floor((NL1 - 100) / 100) * 100, veer = d => d < (HW0 + HW1) / 2 ? -600 * max(0, (d - HW0) / 500) ** 2 : -600 * max(0, (HW1 - d) / 500) ** 2; // dove l'autostrada piega via
const NLSIGN = [], DBR = Math.round((Q.bruges.e + Q.sluis.a) / 20) * 10; // cartelli lungo la provinciale; ponte levatoio

// acqua: la Mosa a Dinant, i canali di Bruges e Gent, il mare a Breskens
const uR = d => 195 + 700 * ss(Q.dinant.c + 200, Q.dinant.c + 950, d) + 700 * (1 - ss(B.dinant - 1000, B.dinant - 220, d)), hasR = d => d > B.dinant - 1000 && d < Q.dinant.c + 950;
const seaAt = (k, d) => ss(B[k] - 330, B[k] - 130, d) * (1 - ss(Q[k].c + 130, Q[k].c + 330, d)), seaK = d => max(seaAt('breskens', d), seaAt('cadzand', d));
const duneY = (u, d) => { const k = seaAt('cadzand', d); return k ? k * ss(OFF + 13, OFF + 23, u) * (1 - ss(OFF + 33, OFF + 50, u)) * (1.5 + 3.1 * fbm((roadX(d) + u) / 17, d / 46, BIG, 3, 37)) : 0; }; // le dune di Cadzand
const CUTS = [ // d0, d1, u0, u1
  [B.gent + 80, B.gent + 200, OFF - 27, OFF - 13.5], [B.gent + 380, B.gent + 620, OFF - 40, OFF - 11.5], [B.bruges3 + 270, B.bruges3 + 466, OFF - 27, OFF - 13.5], [B.bruges2 + 80, B.bruges2 + 250, OFF + 11.5, OFF + 34],
  [Q.bruges.e + 20, Q.sluis.a - 20, -16, -1] // la Damse Vaart (sempre per ultima)
];
const RAILU = -44, RAILD = [4560, 7400]; // la ferrovia del TGV: distanza dall'autostrada, inizio e fine
// un giorno per tappa: [città, arrivo in hotel, ritorno in hotel la sera, prossima meta, classe del cartello, nome]
const GG = [['digione', 6496, 7200, 'si riparte per Nancy', 'town', 'Digione'], ['nancy', 9416, 9931, 'si riparte per Dinant', 'town', 'Nancy'], ['dinant', B.dinant + 160, B.dinant + 600, 'si riparte per Ieper', 'town be', 'Dinant'], ['ieper', B.ieper + 150, B.ieper + 440, 'si riparte per Leuven', 'town be', 'Ieper'], ['bruges', B.bruges + 76, B.bruges + 430, 'gita in Olanda', 'town be', 'Bruges']];
const LA = B.leuven + 58, BA = B.bruges2 + 38;                    // a Leuven e per la sera a Bruges: si lascia l'auto in hotel, poi solo a piedi
const HOTS = k => GG.filter(g => g[0] === k).flatMap(g => [g[1], g[2]]).map(h => [1, h - 14, h + 14, 40]);
const HOTD = [LA, BA, LV1, LV3, ST1, ST3, ...GG.flatMap(g => [g[1], g[2]])], LEGR = [[LV1, BXD, LV3], [ST1, STOPD, ST3]]; // hotel; gite in treno: partenza, meta, ritorno
const RAILB = [[B.leuven - 60, Q.leuven2.e], [B.bruges2 - 100, END - 200]], nearSt = d => max(...LEGR.flat().map(s => 1 - ss(74, 96, abs(d - s)))), railK = d => max(...RAILB.map(([a, b]) => ss(a - 100, a, d) * (1 - ss(b, b + 100, d))));
const inCut = (u, d) => CUTS.some(c => d >= c[0] - .01 && d <= c[1] + .01 && u >= c[2] - .01 && u <= c[3] + .01);
const rollA = d => d < 10300 ? lerp(12, 34, ss(4900, 5300, d) * (1 - ss(7000, 9000, d))) : lerp(lerp(12, 62, ss(10300, 10700, d)), 2.6, ss(Q.dinant.e - 100, Q.dinant.e + 500, d));

// altezza del terreno, u = distanza laterale dall'asse dell'autostrada
function terrain(u, d) {
  const y0 = roadY(d), au = abs(u), k = alpK(d), q = detAt(d), via = viaK(d);
  let h = y0 - .15;
  const wx = roadX(d) + u;
  // pianura e colline dolci
  const flat = q ? (u > 0 ? 430 : 40) : u > 0 ? 30 + 70 * ss(LXD - 230, LXD - 90, d) * (1 - ss(LXD + 90, LXD + 230, d)) : 30;
  const roll = ss(flat, flat + 260, au) * (fbm(wx / 260, d / 260, BIG, 3, 5) - .28) * rollA(d) * plain(d) * (1 - ss(NL0 - 100, NL0, d) * (1 - ss(NL1, NL1 + 100, d)));
  h += roll;
  if (d > 4900 && d < 7600 && u < 0) h += ss(130, 640, au) * 62 * ss(4900, 5400, d) * (1 - ss(7100, 7600, d));     // la Côte d'Or
  if (d < 1500 && u < 0) h += ss(420, 1100, au) * 120 * (1 - ss(1100, 1500, d));                                    // collina torinese
  if (k > 0) {
    const rg = 1 - abs(2 * fbm(wx / 330, d / 330, BIG, 5, 11) - 1), n2 = fbm(wx / 60, d / 60, BIG, 4, 17);
    const wall = ss(24, 560, au) * (150 + 330 * rg) + ss(20, 90, au) * 20 * n2 + ss(500, 1100, au) * 140 * rg;
    h += k * (wall + ss(40, 300, au) * (n2 - .5) * 60);
  }
  const prox = d < TUN[0] ? ss(TUN[0] - 130, TUN[0], d) : d > TUN[1] ? 1 - ss(TUN[1], TUN[1] + 130, d) : 1;
  h += prox * ss(18, 46, au) * 24;
  if (d > TUN[0] && d < TUN[1]) h = max(h, y0 + 17 + 110 * ss(TUN[0], TUN[0] + 170, d) * (1 - ss(TUN[1] - 170, TUN[1], d)));
  if (via) h = lerp(h, min(h, y0 - 46 + ss(26, 200, au) * 26 * fbm(wx / 50, d / 50, BIG, 3, 3)), via * (1 - ss(60, 330, au)));
  if (d > 1700 && d < 2130) { const r = hypot((u - 185) * 1.05, d - 1950); h = max(h, y0 + 108 * exp(-((r / 78) ** 2)) + (fbm(wx / 22, d / 22, BIG, 4, 23) - .5) * 26 * exp(-((r / 95) ** 2)) - 2); }   // lo sperone del Forte di Bard
  if (hasR(d)) { const cl = ss(B.dinant + 20, B.dinant + 130, d) * (1 - ss(Q.dinant.c - 60, Q.dinant.c + 110, d)); if (u > 0 && cl) h += cl * (ss(288, 320, u) * (76 + 16 * fbm(wx / 40, d / 40, BIG, 3, 29)) + ss(286, 300, u) * 10 * fbm(wx / 12, d / 12, BIG, 3, 31)); // la rupe di Dinant
    const r = abs(u - uR(d)); h = y0 - .15 + (h - y0 + .15) * (u > uR(d) && cl > .01 ? lerp(ss(40, 150, r), 1, cl) : ss(40, 150, r)); h = lerp(y0 - 6, h, ss(32.2, 34, r)); }
  if (u > 0) { const k2 = seaK(d); if (k2) h = lerp(h, y0 - .15 - ss(286, 345, u) * 3.9 + ss(262, 274, u) * (1 - ss(280, 296, u)) * 1.1 * fbm(wx / 9, d / 9, BIG, 3, 33), k2) + duneY(u, d); }
  if (u < -10 && d > 4400 && d < 7520) { const q = abs(u - RAILU); h = lerp(h, y0 - .7, (1 - ss(8, 18, q)) * ss(RAILD[0] - 8, RAILD[0], d) * (1 - ss(RAILD[1], 7500, d))); h = max(h, h + (y0 + 12 - h) * (1 - ss(9, 23, q)) * ss(4420, 4490, d) * (1 - ss(RAILD[0] - 10, RAILD[0], d))); }
  if (u < -10 && d > RAILB[0][0] - 120 && railK(d)) { const q = abs(u - RAILU), n = nearSt(d), k = n && u < RAILU ? 60 : 8; h = lerp(h, y0 - .7, (1 - ss(k, k + 12, q)) * railK(d)); }
  if (inCut(u, d)) h = y0 - 3.6;
  return h;
}

// ===================== motore grafico =====================
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fatal('Questo browser non riesce ad avviare la grafica 3D'); throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .9;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const ANISO = min(16, renderer.capabilities.getMaxAnisotropy());
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1.6, .25, 5200);
scene.fog = new THREE.FogExp2(0xbcd0e4, .0008);
const sun = new THREE.DirectionalLight(0xffffff, 3.4); sun.castShadow = true;
sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; scene.add(sun, sun.target);
const setShadow = (N, R) => { const c = sun.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.near = 10; c.far = 700; c.updateProjectionMatrix(); sun.shadow.mapSize.set(N, N); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.userData.R = R; };

// cielo: sfumatura, sole e nuvole calcolate
const EVE = { value: 0 }, RAIN = { value: 0 }, NIGHT = { value: 0 }; // quanto è sera, quanto piove e quanto è notte, da 0 a 1
const BOLT = { k: { value: 0 }, st: { value: 0 }, dir: { value: new THREE.Vector3(0, .2, -1) } }; // temporale: lampo, quanto è nero il fronte, da dove viene il lampo
const skyU = { bk: BOLT.k, storm: BOLT.st, bd: BOLT.dir, cl: { value: new THREE.Color(1.12, 1.12, 1.12) }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, cover: { value: .5 }, t: { value: 0 }, disc: { value: 1 }, nz: { value: null }, night: NIGHT, bow: { value: 0 } };
{ // rumore delle nuvole precalcolato, molto più leggero che calcolarlo a ogni fotogramma
  const N = 512, a = new Uint16Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) a[y * N + x] = THREE.DataUtils.toHalfFloat(fbm(x / N * 8, y / N * 8, 8, 6, 101));
  const t = new THREE.DataTexture(a, N, N, THREE.RedFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; skyU.nz.value = t;
}
const skyMat = new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: `varying vec3 vD;uniform vec3 sunDir,top,hor,glow,cl,bd;uniform float cover,t,disc,night,bow,storm,bk;uniform sampler2D nz;
  float fb(vec2 p){return texture2D(nz,p/8.).r*.82+texture2D(nz,p/1.7+.37).r*.18;}
  void main(){vec3 d=normalize(vD);float y=max(d.y,0.);float s=max(dot(d,sunDir),0.);
  vec3 c=mix(hor,top,pow(smoothstep(0.,.75,y),.62));c+=glow*(pow(s,6.)*.16+pow(s,48.)*.35);
  if(night>.02&&d.y>.02){vec3 q=d*170.,i=floor(q);float h=fract(sin(dot(i,vec3(127.1,311.7,74.7)))*43758.5453);vec3 o=vec3(fract(h*17.3),fract(h*41.7),fract(h*93.1))*.6+.2;float r=length(q-i-o);c+=vec3(.85,.9,1.)*step(.972,h)*smoothstep(.22,.03,r)*(.35+.65*fract(h*311.))*(.75+.25*sin(t*3.+h*400.))*night*smoothstep(.02,.25,d.y);}
  if(d.y>.015){vec2 p=d.xz/(d.y+.13)*1.15+vec2(t*.004,0.);float f=fb(p+fb(p*.7)*.6);float f2=fb(p+sunDir.xz*.13+fb((p+sunDir.xz*.13)*.7)*.6);
    float m=smoothstep(1.-cover,1.-cover+.28,f)*smoothstep(.015,.16,d.y);float lit=clamp(.62+(f-f2)*3.2,.25,1.15);
    vec3 cc=mix(mix(top,hor,.6)*.82,cl*(1.+glow*.31),lit);c=mix(c,cc,m*.92);}
  if(bow>.004){float a=degrees(acos(clamp(-dot(d,sunDir),-1.,1.))),q=(a-39.6)/3.4,q2=(54.5-a)/4.6;vec3 r=vec3(0.);if(q>-.3&&q<1.3)r+=clamp(vec3(1.5-abs(q-1.)*3.6,1.35-abs(q-.52)*3.6,1.4-abs(q-.12)*3.8),0.,1.)*smoothstep(-.3,.1,q)*smoothstep(1.3,.95,q);if(q2>0.&&q2<1.)r+=clamp(vec3(1.4-abs(q2-1.)*3.6,1.2-abs(q2-.5)*3.6,1.3-abs(q2-.05)*3.6),0.,1.)*.22*smoothstep(0.,.1,q2)*smoothstep(1.,.9,q2);c=mix(c,c*.86,bow*step(41.,a));c+=r*bow*.8*smoothstep(-.02,.06,d.y);c+=vec3(.07)*bow*smoothstep(39.8,37.,a);}
  if(storm>.01){float w=storm*smoothstep(.75,-.45,d.z),e=max(d.y,0.);vec2 p=d.xz/(e+.16)*.9+vec2(t*.010,t*.014);float f=fb(p+fb(p*.8+3.)*.9),f2=fb(p*2.3+7.);float orlo=smoothstep(.015,.085+f*.06,d.y);
    vec3 dk=mix(vec3(.16,.19,.23),vec3(.030,.040,.058),smoothstep(.30,.72,f*.8+f2*.3));dk=mix(vec3(.13,.16,.20),dk,smoothstep(0.,.25,e));c=mix(c,mix(vec3(.50,.50,.46),dk,orlo),w*.95);
    c+=bk*w*vec3(.62,.74,1.15)*(pow(max(dot(d,bd),0.),30.)*.85*(.1+f*1.3)+pow(max(dot(d,bd),0.),5.)*.20*f*f+.035*f);}
  c+=glow*disc*(1.-storm)*smoothstep(.99955,.9998,s)*24.;
  gl_FragColor=vec4(c,1.);}`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 32), skyMat); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
const envScene = new THREE.Scene(), envSky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 24), skyMat); envScene.add(envSky);
const envGround = new THREE.Mesh(new THREE.CircleGeometry(99, 32).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x55564e })); envGround.position.y = -3; envScene.add(envGround);
const pmrem = new THREE.PMREMGenerator(renderer); let envRT = null, envAt = -1e9;
// luce del viaggio: mattina a Torino, mezzogiorno sulle Alpi, tramonto a Nancy
const C = h => new THREE.Color(h);
const N0 = 1e6; // da qui in poi le righe della notte in hotel: notte, alba, mattina
const giornata = (i, az) => { const [, a, z] = GG[i], L = z - a; return [ // arrivo di mattina, visita fino al tramonto, notte in hotel, di nuovo mattina
  [a + 1, 32, i ? -36 : 30, 0x2d6cbf, 0xc9dbe8, 0xffeccc, .46, .00062, 3.6, 0, 0], [a + 1.01, 48, az, 0x2866bd, 0xc4d8ea, 0xfff2dc, .46, .00060, 3.7, 0, 0], [a + L * .42, 42, az, 0x2b69be, 0xc8dae8, 0xffeed4, .46, .00060, 3.7, 0, 0],
  [a + L * .68, 22, az - 10, 0x3270bb, 0xe0d6c4, 0xffd8a2, .48, .00064, 3.3, 0, 0], [a + L * .86, 11, -56, 0x31568f, 0xf0b88c, 0xffac68, .50, .00074, 2.5, .4, 0], [z + 1, 5, -66, 0x24396e, 0xe08e6c, 0xff8a50, .52, .00080, 1.1, .85, .05], [z + 1.01, 14, -40, 0x3570b8, 0xd8dcd8, 0xffe2b4, .46, .00062, 3.2, 0, 0]]; };
const DAY = [   // d, altezza sole, azimut (0 = dietro l'auto, + = da destra), cielo alto, orizzonte, luce, copertura nuvole, foschia, forza, sera, notte
  // si parte da Torino di notte, sole di mezzogiorno in Borgogna, pioggia a Leuven, tramonto sul mare, notte sui canali; a Leuven e Bruges si dorme e la mattina dopo si va in treno
  [0, 34, -52, 0x070f26, 0x1e2846, 0xa9bfe8, .36, .00070, .6, 1, 1],
  [START + 60, 34, -52, 0x070f26, 0x1e2846, 0xa9bfe8, .36, .00070, .6, 1, 1],
  [980, 34, -52, 0x101c42, 0x4a4664, 0x0a0a0c, .38, .00070, 0, .8, .7],
  [981, .5, -50, 0x101c42, 0x4a4664, 0x0a0a0c, .38, .00070, 0, .8, .7],                     // tramonta la luna, sta per sorgere il sole
  [1400, 4, -50, 0x2c447c, 0xe8a088, 0xff8c5a, .42, .00066, 1.3, .25, .1],
  [1950, 13, -46, 0x35609c, 0xf2c8a4, 0xffbe84, .42, .00055, 3.0, 0, 0],                    // primo sole sul Forte di Bard
  [2700, 28, -42, 0x1f5fb8, 0xb8d2ea, 0xfff0da, .36, .00040, 3.7, 0, 0],
  [TUN[1], 27, 38, 0x1c5cb8, 0xb2d0ec, 0xfff0d8, .30, .00036, 3.7, 0, 0],                    // si arriva a Digione in mattinata
  [4400, 31, 42, 0x2263bd, 0xb8d3ea, 0xfff0d8, .42, .00042, 3.7, 0, 0],
  [5400, 34, 46, 0x2766bf, 0xc0d8ea, 0xfff0d8, .46, .00058, 3.7, 0, 0],
  ...giornata(0, 26), ...giornata(1, 20), ...giornata(2, -38), ...giornata(3, -34),
  [Q.leuven.a - 860, 21, -20, 0x35649f, 0xe2d2ba, 0xffd49c, .62, .00066, 3.2, 0, 0],
  [Q.leuven.a - 520, 18, -20, 0x3a4c66, 0xa09c94, 0xd8cdb4, .88, .00085, 1.7, .25, 0],         // il fronte nero che arriva
  [Q.leuven.a + 120, 14, -20, 0x42526a, 0x7f8a98, 0xc8d0dc, .97, .00130, .7, .7, 0],         // pioggia la sera a Leuven
  [LV1 + 1, 8, -20, 0x26324a, 0x56607a, 0x9aa6bc, .97, .00130, .4, 1, .35],
  [LV1 + 1.01, 11, -8, 0x3a6aa8, 0xe6d6c0, 0xffdcae, .55, .00060, 2.9, 0, 0],                // la mattina dopo: sole basso alle spalle e arcobaleno davanti al treno
  [LV1 + 500, 17, -4, 0x3570b8, 0xd6dcda, 0xffe4bc, .50, .00062, 3.3, 0, 0],
  [Q.bruxelles.a, 26, 12, 0x2d6cbf, 0xc9dbe8, 0xffeccc, .48, .00060, 3.5, 0, 0],
  [BXD + 1, 44, 34, 0x2866bd, 0xc4d8ea, 0xfff2dc, .46, .00060, 3.7, 0, 0],                   // la giornata a Bruxelles
  [BXD + 1.01, 4, -70, 0x2c4884, 0xf0a070, 0xff9458, .50, .00075, 1.6, .7, .1],              // la sera si torna
  [Q.bruxelles.c, .8, -78, 0x1c2c60, 0x9c6a7c, 0x0a0a0c, .50, .00070, 0, .95, .4],
  [Q.bruxelles.c + 1, 34, -52, 0x1c2c60, 0x9c6a7c, 0x0a0a0c, .50, .00070, 0, .95, .4],
  [Q.leuven2.a, 34, -52, 0x0b1636, 0x2e3458, 0xa9bfe8, .42, .00080, .5, 1, .9],
  [LV3 + 1, 34, -52, 0x0b1636, 0x2e3458, 0xa9bfe8, .42, .00080, .5, 1, .9],
  [LV3 + 1.01, 14, -40, 0x3570b8, 0xd8dcd8, 0xffe2b4, .46, .00062, 3.2, 0, 0],               // mattina, si riprende la cabrio
  [Q.leuven2.e, 34, -14, 0x2d6cbf, 0xc9dbe8, 0xffeccc, .46, .00062, 3.6, 0, 0],
  ...giornata(4, -44),
  [Q.bruges.e, 32, 16, 0x2d6cbf, 0xc9dbe8, 0xffeccc, .46, .00062, 3.6, 0, 0],                // gita in Olanda: mattina, mezzogiorno a Sluis, pomeriggio al mare
  [B.sluis + 160, 48, 30, 0x2866bd, 0xc4d8ea, 0xfff2dc, .46, .00060, 3.7, 0, 0],
  [B.cadzand - 60, 22, 72, 0x2f69b4, 0xdcd4c4, 0xffd8a0, .48, .00056, 3.3, 0, 0],
  [Q.cadzand.c, 14, 84, 0x33609f, 0xf0c49a, 0xffb876, .50, .00056, 2.8, .1, 0],
  [B.breskens + 200, 3.6, 96, 0x2a4078, 0xf6985e, 0xff7c3c, .55, .00050, 1.7, .7, 0],       // il sole tocca il mare
  [Q.breskens.e + 60, .5, 104, 0x18285a, 0x8c6480, 0x0a0a0c, .50, .00070, 0, .9, .4],
  [Q.breskens.e + 61, 34, -52, 0x18285a, 0x8c6480, 0x0a0a0c, .50, .00070, 0, .9, .4],
  [B.bruges2 - 60, 34, -52, 0x0b1636, 0x2e3458, 0xa9bfe8, .42, .00080, .5, 1, .9],           // notte sui canali di Bruges
  [ST1 + 1, 34, -52, 0x0b1636, 0x2e3458, 0xa9bfe8, .42, .00080, .5, 1, .9],
  [ST1 + 1.01, 9, 40, 0x3a66a4, 0xf2c4a0, 0xffb47c, .44, .00070, 2.6, .2, 0],                // la mattina dopo, in treno verso Gent
  [Q.gent.a, 17, 36, 0x316dba, 0xdcd8d0, 0xffdcae, .46, .00062, 3.3, 0, 0],
  [B.gent + 200, 28, 30, 0x2d6cbf, 0xc9dbe8, 0xffeccc, .46, .00060, 3.6, 0, 0],
  [B.gent + 310, 46, -40, 0x2866bd, 0xc4d8ea, 0xfff2dc, .46, .00060, 3.7, 0, 0],
  [STOPD + 1, 46, -40, 0x2866bd, 0xc4d8ea, 0xfff2dc, .46, .00060, 3.7, 0, 0],
  [STOPD + 1.01, 6, -60, 0x2c4682, 0xf4a26e, 0xff8c4c, .48, .00070, 2.0, .55, 0],            // tramonto sul canale di Gent
  [Q.gent.c, 2.5, -78, 0x263c78, 0xf09260, 0xff7a40, .50, .00070, 1.5, .8, .1],
  [Q.gent.e, .5, -84, 0x18285a, 0x8c6480, 0x0a0a0c, .50, .00070, 0, .95, .45],
  [Q.gent.e + 1, 34, -52, 0x18285a, 0x8c6480, 0x0a0a0c, .50, .00070, 0, .95, .45],
  [B.bruges3 - 150, 34, -52, 0x0b1636, 0x2e3458, 0xa9bfe8, .42, .00080, .5, 1, .9],
  [ST3 + 1, 34, -52, 0x0b1636, 0x2e3458, 0xa9bfe8, .42, .00080, .5, 1, .9],
  [ST3 + 1.01, 14, -40, 0x3570b8, 0xd8dcd8, 0xffe2b4, .46, .00062, 3.2, 0, 0],               // mattina sui mulini di Bruges
  [HY0, 34, 20, 0x2d6cbf, 0xc9dbe8, 0xffeccc, .46, .00062, 3.6, 0, 0],
  [END, 34, 20, 0x2d6cbf, 0xc9dbe8, 0xffeccc, .46, .00062, 3.6, 0, 0],
  // la sera che scende in un attimo: tramonto, poi la luna
  [N0 - 200, 5, -66, 0x24396e, 0xe08e6c, 0xff8a50, .52, .00080, 1.1, .85, .05], [N0 - 90, .5, -72, 0x18285a, 0x8c6480, 0x0a0a0c, .48, .00080, 0, .95, .45], [N0 - 89, 34, -52, 0x18285a, 0x8c6480, 0x0a0a0c, .48, .00080, 0, .95, .45],
  [N0, 34, -52, 0x0b1636, 0x2e3458, 0xa9bfe8, .42, .00080, .5, 1, .9],
  [N0 + 100, 34, -52, 0x0b1636, 0x2e3458, 0xa9bfe8, .42, .00080, .5, 1, .9],
  [N0 + 300, 34, -52, 0x15224c, 0x6a5670, 0x0a0a0c, .42, .00080, 0, .9, .55],
  [N0 + 301, .5, -46, 0x15224c, 0x6a5670, 0x0a0a0c, .42, .00080, 0, .9, .55],
  [N0 + 520, 5, -44, 0x2e4680, 0xf0a48c, 0xff9468, .44, .00080, 1.6, .5, .1],
  [N0 + 800, 14, -40, 0x3570b8, 0xd8dcd8, 0xffe2b4, .46, .00062, 3.2, 0, 0],
  // la stessa sera a Leuven: smette di piovere e si apre il cielo
  [N0 + 1000, 8, -20, 0x26324a, 0x56607a, 0x9aa6bc, .97, .00130, .4, 1, .35], [N0 + 1070, 8, -20, 0x1c2742, 0x46506c, 0x0a0a0c, .90, .00115, 0, 1, .6], [N0 + 1071, 34, -52, 0x1c2742, 0x46506c, 0x0a0a0c, .90, .00115, 0, 1, .6], [N0 + 1200, 34, -52, 0x0b1636, 0x2e3458, 0xa9bfe8, .42, .00080, .5, 1, .9]
];
const NRAIN = { v: 0 }; // la pioggia nella notte in hotel
const c1 = new THREE.Color(), c2 = new THREE.Color();
const mixC = (out, a, b, t) => out.copy(c1.set(a)).lerp(c2.set(b), t);
const sunDir = new THREE.Vector3(), SUNF = [0, 0, 0]; // SUNF = sole del finale: quanto vale, altezza, azimut
const bowK = d => ss(LV1 + 4, LV1 + 60, d) * (1 - ss(LV1 + 620, LV1 + 900, d)); // l'arcobaleno della mattina dopo, dal treno
function wetAndLit() { // lampioni e vetri accesi di sera, asfalto e pavé lucidi quando piove
  MAT.warm.emissiveIntensity = 1.6 + EVE.value * 7; MAT.water.specularIntensity = 1 - EVE.value * .5; MAT.glass.emissiveIntensity = EVE.value * .42; const wet = RAIN.value;
  for (const k of ['road', 'roadExit', 'ramp', 'pave', 'slab']) { MAT[k].roughness = 1 - wet * .74; MAT[k].color.setScalar(1 - wet * .56); MAT[k].normalScale.setScalar(1 - wet * .55); }
}
function setDay(d, force) {
  let i = 0; while (i < DAY.length - 2 && d > DAY[i + 1][0]) i++;
  const A = DAY[i], B = DAY[i + 1], t = ss(A[0], B[0], d), el = (SUNF[0] ? SUNF[1] : lerp(A[1], B[1], t)) * PI / 180, az = (SUNF[0] ? SUNF[2] : lerp(A[2], B[2], t)) * PI / 180; skyU.bow.value = bowK(d);
  sunDir.set(sin(az) * cos(el), sin(el), cos(az) * cos(el));
  skyU.sunDir.value.copy(sunDir); mixC(skyU.top.value, A[3], B[3], t); skyU.top.value.lerp(c1.set(0xa9c8ea), .16); mixC(skyU.hor.value, A[4], B[4], t); mixC(skyU.glow.value, A[5], B[5], t); skyU.cover.value = lerp(A[6], B[6], t);
  sun.color.copy(skyU.glow.value); sun.userData.base = lerp(A[8], B[8], t);
  EVE.value = lerp(A[9], B[9], t); NIGHT.value = lerp(A[10], B[10], t);
  scene.environmentIntensity = 1.75;
  RAIN.value = d >= N0 ? NRAIN.v : d < LV1 + 1 ? ss(Q.leuven.a - 120, Q.leuven.a + 120, d) : 0;
  skyU.cl.value.setRGB(1.12, 1.12, 1.12).lerp(c1.setRGB(.50, .36, .40), EVE.value).lerp(c1.setRGB(.055, .07, .12), NIGHT.value).lerp(c1.setRGB(.56, .60, .65), RAIN.value); scene.environmentIntensity *= 1 - RAIN.value * .3; if (MAT.shopNl) wetAndLit();
  scene.fog.color.copy(skyU.hor.value).lerp(skyU.top.value, .12); scene.fog.density = lerp(A[7], B[7], t);
  const sk = showK(d); if (sk) { // la Grand-Place: cala il buio e si accendono i fari colorati
    EVE.value = lerp(EVE.value, .95, sk); NIGHT.value = lerp(NIGHT.value, .30, sk); skyU.top.value.lerp(c1.set(0x0e1840), sk); skyU.hor.value.lerp(c1.set(0x40406c), sk); skyU.glow.value.lerp(c1.set(0x7a5a6a), sk * .9); skyU.cl.value.lerp(c1.setRGB(.10, .10, .17), sk); sun.userData.base *= 1 - sk * .93; scene.environmentIntensity *= 1 - sk * .45; scene.fog.color.copy(skyU.hor.value).lerp(skyU.top.value, .12); if (MAT.shopNl) wetAndLit(); }
  if (force || abs(d - envAt) > 260 || (sk > .5) !== (showK(envAt) > .5)) {
    envAt = d; skyU.disc.value = .15; const old = envRT; envRT = pmrem.fromScene(envScene, 0, .1, 200); scene.environment = envRT.texture; skyU.disc.value = 1; if (old) old.dispose();
  }
}

// ===================== texture generate =====================
const texOf = (c, srgb, sx, sy) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / sx, 1 / sy); return t; };
const mkC = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function normalFrom(H, w, h, k) {
  const c = mkC(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H[y * w + (x + 1) % w] - H[y * w + (x + w - 1) % w]) * k, dy = (H[((y + 1) % h) * w + x] - H[((y + h - 1) % h) * w + x]) * k, l = 1 / sqrt(dx * dx + dy * dy + 1), i = (y * w + x) * 4;
    D[i] = (-dx * l * .5 + .5) * 255; D[i + 1] = (dy * l * .5 + .5) * 255; D[i + 2] = (l * .5 + .5) * 255; D[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}
// superficie calcolata pixel per pixel: fn(u, v) → [r, g, b, ruvidità, altezza] con valori 0..1
function surf(N, size, k, fn) {
  const a = mkC(N, N), b = mkC(N, N), ga = a.getContext('2d'), gb = b.getContext('2d'), A = ga.createImageData(N, N), B = gb.createImageData(N, N), H = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = fn(x / N, y / N), i = (y * N + x) * 4; for (let q = 0; q < 3; q++) A.data[i + q] = clamp(o[q], 0, 1) * 255; A.data[i + 3] = 255;
    B.data[i] = 0; B.data[i + 1] = clamp(o[3], 0, 1) * 255; B.data[i + 2] = 0; B.data[i + 3] = 255; H[y * N + x] = o[4];
  }
  ga.putImageData(A, 0, 0); gb.putImageData(B, 0, 0);
  return { map: texOf(a, 1, size, size), roughnessMap: texOf(b, 0, size, size), normalMap: texOf(normalFrom(H, N, N, k), 0, size, size) };
}
// superficie disegnata: R(x, y, w, h, colore, altezza, ruvidità) in pixel
function drawn(w, h, sx, sy, k, draw) {
  const cs = [mkC(w, h), mkC(w, h), mkC(w, h)], g = cs.map(c => c.getContext('2d', { willReadFrequently: true }));
  const gray = v => { const q = floor(clamp(v, 0, 1) * 255); return `rgb(${q},${q},${q})`; };
  const S = (col, hg, ro) => { g[0].fillStyle = g[0].strokeStyle = col; g[1].fillStyle = g[1].strokeStyle = gray(hg); g[2].fillStyle = g[2].strokeStyle = `rgb(0,${floor(ro * 255)},0)`; };
  const R = (x, y, ww, hh, col, hg = .5, ro = .85) => { S(col, hg, ro); g.forEach(q => q.fillRect(x, y, ww, hh)); };
  const P = (fn, col, hg = .5, ro = .85, stroke) => { S(col, hg, ro); g.forEach(q => { q.beginPath(); fn(q); if (stroke) { q.lineWidth = stroke; q.stroke(); } else q.fill(); }); };
  draw(R, P, g[0], g);
  const hd = g[1].getImageData(0, 0, w, h).data, H = new Float32Array(w * h); for (let i = 0; i < H.length; i++) H[i] = hd[i * 4] / 255;
  return { map: texOf(cs[0], 1, sx, sy), roughnessMap: texOf(cs[2], 0, sx, sy), normalMap: texOf(normalFrom(H, w, h, k), 0, sx, sy) };
}
function grime(g, w, h, a, s) { // sporco e variazioni leggere sopra un disegno
  const im = g.getImageData(0, 0, w, h), D = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = 1 + (fbm(x / w * 6, y / h * 6, 6, 4, s) - .5) * a + (h2(x, y, s) - .5) * a * .35, i = (y * w + x) * 4; D[i] *= n; D[i + 1] *= n; D[i + 2] *= n; }
  g.putImageData(im, 0, 0);
}
const STD = (o, t) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, metalness: 0, roughness: 1 }, t || {}, o));
const MAT = {};

async function makeMaterials() {
  // asfalto con righe: una carreggiata intera, 13 m x 12 m
  const road = (exit) => drawn(1024, 1024, 1, 1, 1.4, (R, P, g, all) => {
    const px = 1024 / 13;
    R(0, 0, 1024, 1024, '#4b4c4e', .5, .88);
    for (let i = 0; i < 26000; i++) { const v = 52 + rnd() * 62; R(rnd() * 1024, rnd() * 1024, 1.6, 1.6, `rgb(${v},${v},${v * 1.01})`, .42 + rnd() * .16, .8 + rnd() * .18); }
    for (const c of [2.0, 3.8, 5.7, 7.5]) { const q = g.createLinearGradient((c - .4) * px, 0, (c + .4) * px, 0); q.addColorStop(0, 'rgba(22,22,24,0)'); q.addColorStop(.5, 'rgba(22,22,24,.34)'); q.addColorStop(1, 'rgba(22,22,24,0)'); g.fillStyle = q; g.fillRect((c - .4) * px, 0, .8 * px, 1024); }
    const W = '#e6e5df';
    R(.92 * px, 0, .16 * px, 1024, W, .56, .6); if (!exit) R(8.42 * px, 0, .25 * px, 1024, W, .56, .6); else for (let k = 0; k < 4; k++) R(8.42 * px, k * 256, .3 * px, 128, W, .56, .6);
    R(4.67 * px, 0, .16 * px, 1024 * .375, W, .56, .6);
    grime(g, 1024, 1024, .22, 91);
  });
  MAT.road = STD({ vertexColors: false }, road(false)); MAT.roadExit = STD({ vertexColors: false }, road(true));
  for (const k of ['road', 'roadExit']) Object.assign(MAT[k], { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
  MAT.ramp = STD({ vertexColors: false }, drawn(512, 512, 1, 1, 1.4, (R, P, g) => {
    const px = 64; R(0, 0, 512, 512, '#505153', .5, .88);
    for (let i = 0; i < 9000; i++) { const v = 56 + rnd() * 60; R(rnd() * 512, rnd() * 512, 1.6, 1.6, `rgb(${v},${v},${v})`, .42 + rnd() * .16, .86); }
    R(.9 * px, 0, .15 * px, 512, '#e6e5df', .56, .6); R(6.4 * px, 0, .15 * px, 512, '#e6e5df', .56, .6); grime(g, 512, 512, .22, 33);
  }));
  MAT.lane = STD({ vertexColors: false }, drawn(512, 512, 1, 1, 1.4, (R, P, g) => { // provinciale a due corsie
    R(0, 0, 512, 512, '#58585a', .5, .88); for (let i = 0; i < 9000; i++) { const v = 62 + rnd() * 60; R(rnd() * 512, rnd() * 512, 1.6, 1.6, `rgb(${v},${v},${v})`, .42 + rnd() * .16, .86); }
    R(14, 0, 9, 512, '#e6e5df', .56, .6); R(489, 0, 9, 512, '#e6e5df', .56, .6); R(251, 0, 10, 190, '#e6e5df', .56, .6); grime(g, 512, 512, .26, 35); }));
  MAT.fiets = STD({ vertexColors: false }, drawn(256, 512, 1, 1, 1.2, (R, P, g) => { // pista ciclabile rossa
    R(0, 0, 256, 512, '#8a4238', .5, .9); for (let i = 0; i < 5000; i++) { const v = rnd(); R(rnd() * 256, rnd() * 512, 2, 2, `rgb(${110 + v * 60 | 0},${50 + v * 34 | 0},${44 + v * 26 | 0})`, .42 + rnd() * .16, .9); } R(123, 0, 9, 90, '#e6e2d8', .56, .7); grime(g, 256, 512, .2, 37); }));
  // pietra da pavimentazione a corsi sfalsati
  const pave = (tone, bw, bh, s) => surf(512, 4, 3.2, (u, v) => {
    const ny = round4(1 / bh), row = floor(v * ny), nx = round4(1 / bw), uu = u * nx + (row % 2) * .5, col = floor(uu) % nx, fx = uu - floor(uu), fy = v * ny - row, e = min(min(fx, 1 - fx) / bh * bw, min(fy, 1 - fy));
    const j = ss(.02, .11, e), t = .82 + h2(col, row, s) * .3, n = fbm(u * 24, v * 24, 24, 3, s), c = lerp(.42, t * (.86 + n * .24), j);
    return [tone[0] * c, tone[1] * c, tone[2] * c, .74 + n * .2, j * .5 + n * .14];
  });
  const round4 = x => Math.round(x * 4) || 1;
  MAT.pave = STD({}, pave([.62, .59, .55], .25, .125, 3)); MAT.slab = STD({}, pave([.80, .76, .69], 1.3, .66, 9));
  await tick('Preparo i materiali…');
  // pietra da taglio e intonaci
  MAT.ashlar = STD({}, surf(512, 4, 1.5, (u, v) => {
    const row = floor(v * 8), uu = u * 4 + (row % 2) * .5, fx = uu - floor(uu), fy = v * 8 - row, e = min(min(fx, 1 - fx) * 2, min(fy, 1 - fy)), j = ss(.0, .05, e), n = fbm(u * 16, v * 16, 16, 4, 21), b = .93 + h2(floor(uu) % 4, row, 4) * .1, st = .9 + fbm(u * 4, v * 2, 4, 3, 8) * .2;
    const c = lerp(.66, 1, j) * b * st * (.9 + n * .16); return [.88 * c, .82 * c, .70 * c, .86, j * .4 + n * .18];
  }));
  MAT.stone = STD({}, surf(256, 3, 1, (u, v) => { const n = fbm(u * 12, v * 12, 12, 4, 31), s = fbm(u * 5, v * 2, 5, 3, 32), c = .86 + n * .16 + (s - .5) * .16; return [.86 * c, .82 * c, .74 * c, .8, n * .4]; }));
  MAT.brick = STD({}, surf(512, 2.4, 2, (u, v) => { const row = floor(v * 32), uu = u * 10 + (row % 2) * .5, fx = uu - floor(uu), fy = v * 32 - row, j = ss(.0, .1, min(min(fx, 1 - fx) * 2.6, min(fy, 1 - fy))), n = fbm(u * 20, v * 20, 20, 3, 41), t = .75 + h2(floor(uu) % 10, row, 5) * .42; return [lerp(.62, .56 * t, j) + n * .05, lerp(.57, .30 * t, j) + n * .04, lerp(.5, .21 * t, j), .9, j * .5 + n * .1]; }));
  MAT.concrete = STD({}, surf(512, 6, 1.2, (u, v) => { const n = fbm(u * 20, v * 20, 20, 5, 51), s = fbm(u * 8, v * 1.0 + .3, 8, 4, 52), c = .60 + n * .12 - ss(.55, .8, s) * .12, l = min(abs(v * 3 % 1 - .5) < .49 ? 1 : .8, 1); return [c * l, c * l * .985, c * l * .95, .9, n * .3 + l * .2]; }));
  await tick('Preparo i tetti…');
  const tiles = (N, size, nx, ny, colf) => surf(N, size, 3, (u, v) => { const row = floor(v * ny), uu = u * nx + (row % 2) * .5, fx = uu - floor(uu), fy = v * ny - row, c = colf(floor(uu) % nx, row), n = fbm(u * 18, v * 18, 18, 3, 61), sh = (.62 + .38 * ss(0, .22, fy)) * (.72 + .28 * sin(fx * PI)); return [c[0] * sh * (.85 + n * .3), c[1] * sh * (.85 + n * .3), c[2] * sh * (.85 + n * .3), c[3], (1 - fy) * .5 + sin(fx * PI) * .4]; });
  MAT.tile = STD({}, tiles(512, 4, 18, 12, (x, y) => { const t = .72 + h2(x, y, 6) * .4; return [.68 * t, .37 * t, .25 * t, .9]; }));
  MAT.slate = STD({}, tiles(512, 4, 16, 16, (x, y) => { const t = .75 + h2(x, y, 7) * .4; return [.36 * t, .375 * t, .40 * t, .6]; }));
  const PC = [[.72, .50, .12, .25], [.12, .30, .16, .25], [.42, .12, .07, .25], [.08, .08, .08, .25]];
  MAT.poly = STD({}, tiles(1024, 8, 48, 48, (x, y) => { const a = ((x + y) % 24 + 24) % 24, b = ((x - y) % 24 + 24) % 24, A = min(a, 24 - a), B = min(b, 24 - b), m = min(A, B); return PC[m < 2 ? 3 : m < 4 ? 0 : m < 7 ? 2 : m < 9 ? 0 : 1]; }));   // tetti smaltati di Borgogna
  // materiali semplici
  const pl = (k, c, r, m = 0, o = {}) => { MAT[k] = STD(Object.assign({ color: c, roughness: r, metalness: m }, o)); };
  pl('plain', 0xffffff, .8); pl('gold', 0xe0a83a, .28, 1); pl('bronze', 0x4d5a48, .5, .75); pl('copper', 0x6fa393, .65, .3); pl('iron', 0x16181b, .42, .8); pl('steel', 0xaeb4ba, .38, .9); pl('glass', 0x223040, .06, .2); pl('wood', 0x5a3c26, .7); pl('dark', 0x121315, .8);
  pl('chrome', 0xe9edf1, .13, 1); pl('gem', 0x1d8a55, .22, .85); pl('sail', 0xf2ead8, .9, 0, { side: THREE.DoubleSide });
  pl('lampOn', 0xffffff, .5, 0, { emissive: 0xffe9c4, emissiveIntensity: 5 }); pl('warm', 0xffe0a0, .5, 0, { emissive: 0xffb858, emissiveIntensity: 1.6 });
  MAT.water = new THREE.MeshPhysicalMaterial({ color: 0x2c5a5c, roughness: .08, metalness: 0, normalMap: surf(256, 9, 1, (u, v) => { const n = fbm(u * 7, v * 7, 7, 4, 71); return [1, 1, 1, 1, n * 2]; }).normalMap });
  MAT.jet = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .5, roughness: .2, depthWrite: false });
  for (const k of ['ashlar', 'stone']) { const m = MAT[k]; m.onBeforeCompile = q => { q.uniforms.uNt = NIGHT; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp=(modelMatrix*vec4(position,1.)).y;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNt;varying float vUp;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.28)*uNt*smoothstep(-.5,1.5,vUp)*(.10+.62*exp(-vUp/16.));'); }; m.customProgramCacheKey = () => 'uplight'; } // di notte i monumenti sono illuminati dal basso
  MAT.glass.emissive.set(0xff9c40); MAT.glass.emissiveIntensity = 0;
  await tick('Disegno le facciate…');
  makeFacades(); await tick('Semino i prati…'); makeNature();
}

// facciate: 4 finestre x 4 piani, 16 m x 14 m
const litWin = (m, ny, on, tx = 0) => { // di sera si accendono le finestre: il vetro si riconosce perché è la parte lucida della facciata
  m.onBeforeCompile = s => { s.uniforms.uEve = EVE; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uEve;').replace('#include <emissivemap_fragment>', `
    if(uEve>.01){float gl=1.-smoothstep(.16,.52,roughnessFactor);vec2 c=floor(vMapUv*vec2(4.,${ny.toFixed(1)}));float h=fract(sin(dot(c+vColor.rg*9.7,vec2(127.1,311.7)))*43758.5453);
    totalEmissiveRadiance+=gl*step(h,${on.toFixed(2)})*mix(vec3(1.,.50,.17),vec3(1.,.72,.38),fract(h*7.3))*(.55+.5*fract(h*13.7))*${tx ? '(diffuseColor.rgb*3.2+.05)*1.1' : '1.35'}*uEve;}`); };
  m.customProgramCacheKey = () => 'lit' + ny + on + tx; return m; };
function makeFacades() {
  const F = (key, base, win, opt = {}) => {
    const px = 64, W = 1024, HH = 896;
    const t = drawn(W, HH, 16, 14, 3.4, (R, P, g) => {
      R(0, 0, W, HH, base, .5, .9);
      if (opt.ashlar) for (let y = 0; y < HH; y += 28) { R(0, y, W, 2, opt.ashlar, .42); for (let x = (y / 28 % 2) * 32; x < W; x += 64) R(x, y, 2, 28, opt.ashlar, .42); }
      if (opt.wash) for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(90,70,50,${rnd() * .05})`; g.fillRect(rnd() * W, rnd() * HH, 10 + rnd() * 50, 60 + rnd() * 200); }
      if (opt.pre) opt.pre(g); if (opt.beams) opt.beams(R, P);
      for (let f = 0; f < 4; f++) { const y0 = f * 224; if (opt.band) { R(0, y0 + 212, W, 12, opt.band, .8); R(0, y0 + 224 - 3, W, 3, 'rgba(0,0,0,.25)', .5); } for (let b = 0; b < 4; b++) win(R, P, g, b * 256 + 128, y0 + 28, f, b); }
      grime(g, W, HH, .16, 77 + key.length);
    });
    MAT[key] = litWin(STD({}, t), 4, .62);
  };
  const glass = (R, P, g, x, y, w, h, nx, ny, frame) => {
    R(x - w / 2, y, w, h, '#1b242c', .22, .12);
    const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(150,175,195,.55)'); q.addColorStop(.5, 'rgba(60,75,90,.25)'); q.addColorStop(1, 'rgba(20,25,30,.1)'); g.fillStyle = q; g.fillRect(x - w / 2, y, w, h);
    if (rnd() < .5) { g.fillStyle = 'rgba(235,228,212,.55)'; g.fillRect(x - w / 2, y, w * .24, h); g.fillRect(x + w * .26, y, w * .24, h); }
    R(x - w / 2, y, 5, h, frame, .32, .6); R(x + w / 2 - 5, y, 5, h, frame, .32, .6); R(x - w / 2, y, w, 5, frame, .32, .6);
    for (let i = 1; i < nx; i++) R(x - w / 2 + w * i / nx - 3, y, 6, h, frame, .32, .6); for (let i = 1; i < ny; i++) R(x - w / 2, y + h * i / ny - 2, w, 4, frame, .32, .6);
  };
  const shut = (R, x, y, w, h, col, dk) => { R(x, y, w, h, col, .68, .7); for (let i = 6; i < h - 6; i += 7) R(x + 5, y + i, w - 10, 3, dk, .6, .7); };
  F('fTo', '#efe6d4', (R, P, g, x, y, f, b) => {
    R(x - 50, y - 14, 100, 10, '#e2d8c2', .95); R(x - 42, y - 6, 84, 160, '#e6dcc8', .74); glass(R, P, g, x, y, 68, 148, 2, 4, '#e9e4d8');
    if (h2(f, b, 3) < .8) { shut(R, x - 80, y, 36, 148, '#5f7362', '#465648'); shut(R, x + 44, y, 36, 148, '#5f7362', '#465648'); }
    if (f === 3 || (f + b) % 3 === 0) { R(x - 62, y + 148, 124, 9, '#cfc4b0', 1); for (let i = 0; i <= 14; i++) R(x - 60 + i * 8.4, y + 104, 3, 44, '#26282b', .95, .5); R(x - 62, y + 100, 124, 5, '#26282b', 1, .5); } else R(x - 46, y + 148, 92, 9, '#dcd2be', .95);
  }, { wash: 1, band: '#e6dbc6' });
  F('fDi', '#e3d8bf', (R, P, g, x, y, f, b) => {
    R(x - 44, y - 12, 88, 172, '#eadfc8', .76); P(q => q.rect(x - 12, y - 20, 24, 22), '#efe5d0', .9); glass(R, P, g, x, y, 66, 150, 2, 5, '#f2efe6');
    if (h2(f, b, 8) < .55) { shut(R, x - 82, y, 38, 150, '#b9c0bf', '#98a09f'); shut(R, x + 44, y, 38, 150, '#b9c0bf', '#98a09f'); } R(x - 48, y + 150, 96, 9, '#efe5d0', .95);
  }, { ashlar: '#c6b99c', band: '#eadfc8' });
  F('fTi', '#eadfca', (R, P, g, x, y, f, b) => { R(x - 42, y + 6, 84, 126, '#4f3423', .8, .8); glass(R, P, g, x, y + 14, 68, 110, 4, 4, '#6a4a34'); }, {
    beams(R, P) { const c = () => pick(['#5b3b28', '#543624', '#634230']); for (let f = 0; f < 4; f++) { const y = f * 224; R(0, y, 1024, 22, c(), .78, .8); R(0, y + 200, 1024, 24, c(), .84, .8); R(0, y + 164, 1024, 14, c(), .74, .8); for (let b = 0; b < 8; b++) R(b * 128 - 8, y, 16, 224, c(), .74, .8); for (let b = 0; b < 4; b++) { const x = b * 256; P(q => { q.moveTo(x + 6, y + 24); q.lineTo(x + 58, y + 196); }, c(), .72, .8, 13); P(q => { q.moveTo(x + 250, y + 24); q.lineTo(x + 198, y + 196); }, c(), .72, .8, 13); } } }
  });
  F('fNa', '#efe3c6', (R, P, g, x, y, f, b) => {
    P(q => { q.moveTo(x - 44, y + 160); q.lineTo(x - 44, y + 26); q.arc(x, y + 26, 44, PI, 0); q.lineTo(x + 44, y + 160); }, '#f5ebd2', .82); glass(R, P, g, x, y + 24, 64, 128, 2, 5, '#f7f4ec');
    P(q => { q.moveTo(x - 32, y + 26); q.arc(x, y + 26, 32, PI, 0); }, '#26313a', .22, .12); R(x - 3, y - 4, 6, 30, '#f7f4ec', .32); P(q => q.rect(x - 11, y - 24, 22, 28), '#f8efd8', 1);
    R(x - 52, y + 152, 104, 10, '#f5ebd2', 1); if (f % 2) { for (let i = 0; i <= 12; i++) R(x - 48 + i * 7.8, y + 112, 3, 40, i % 3 ? '#1d1f22' : '#b98c2e', .95, .4); R(x - 50, y + 108, 100, 5, '#1d1f22', 1, .4); }
    R(x + 112, y - 28, 32, 224, '#f3e8cd', .8); R(x + 116, y - 28, 3, 224, '#d8caa6', .6);
  }, { ashlar: '#d9cba9', band: '#f6ecd4' });
  const bricks = g => { for (let y = 0; y < 896; y += 7) { g.fillStyle = 'rgba(214,196,176,.30)'; g.fillRect(0, y, 1024, 1.4); for (let x = (y / 7 % 2) * 9; x < 1024; x += 18) { g.fillRect(x, y, 1.3, 7); if (rnd() < .3) { g.fillStyle = `rgba(${rnd() < .5 ? '60,24,16' : '236,170,130'},.16)`; g.fillRect(x, y, 18, 7); g.fillStyle = 'rgba(214,196,176,.30)'; } } } };
  const cross = (stone, frame) => (R, P, g, x, y, f, b) => { R(x - 42, y - 12, 84, 14, stone, .8); R(x - 42, y + 138, 84, 10, stone, .95); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) R(s < 0 ? x - 46 : x + 32, y + 4 + i * 36, 14, 16, stone, .7); glass(R, P, g, x, y + 2, 64, 136, 2, 4, frame); R(x - 32, y + 44, 64, 6, frame, .4, .6); };
  F('fBr', '#97523c', cross('#e3d9c4', '#f2efe6'), { beams: (R, P) => {}, pre: bricks });
  F('fPl', '#f1ede4', (R, P, g, x, y, f, b) => { R(x - 42, y - 8, 84, 156, '#fbf8f0', .72); glass(R, P, g, x, y, 66, 140, 2, 4, '#fdfcf8'); R(x - 46, y + 142, 92, 9, '#dcd6c8', .95); }, { band: '#e2dccf' });
  // piano terra con negozi
  const shops = (N, K) => litWin(STD({}, drawn(1024, 256, 16, 4.2, 3, (R, P, g) => {
    R(0, 0, 1024, 256, '#d9ceb8', .6, .88); R(0, 0, 1024, 16, '#e8dec9', .95);
    for (let b = 0; b < 4; b++) { const x = b * 256 + 18; R(x, 30, 220, 226, K[b], .7, .6); R(x + 12, 74, 130, 160, '#1c2329', .3, .1); g.fillStyle = 'rgba(255,214,140,.5)'; g.fillRect(x + 12, 104, 130, 130); for (let i = 0; i < 14; i++) { g.fillStyle = pick(['#e9d3a4', '#c96b4a', '#8fae7a', '#f2efe6', '#5a3f2c']); g.fillRect(x + 16 + rnd() * 112, 168 + rnd() * 40, 14, 22 + rnd() * 20); } R(x + 154, 74, 54, 182, '#20272d', .3, .12); g.fillStyle = '#f5ecd6'; g.font = '700 30px Overpass,Arial'; g.textAlign = 'center'; g.fillText(N[b], x + 110, 62); }
    grime(g, 1024, 256, .14, 12);
  })), 1, 1, 1);
  MAT.shop = shops(['CAFÉ', 'LIBRAIRIE', 'BOULANGERIE', 'FLEURS'], ['#7a1f24', '#1f4a3c', '#b07a2a', '#28486b']); MAT.shopNl = shops(['CAFÉ', 'CHOCOLADE', 'BAKKERIJ', 'BLOEMEN'], ['#1f3d33', '#4a2a1c', '#8a3a22', '#2b4a6e']);
}

// ===================== costruttore: raccoglie i pezzi per materiale e li fonde =====================
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
const indexed = g => { if (!g.index) { const n = g.attributes.position.count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); } return g; };
class Kit {
  constructor() { this.b = {}; this.st = [new THREE.Matrix4()]; }
  get top() { return this.st[this.st.length - 1]; }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1) { this.st.push(this.top.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s)))); return this; }
  pop() { this.st.pop(); return this; }
  add(mat, geo, x = 0, y = 0, z = 0, o = {}) {
    const m = new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), _s.set(o.sx || 1, o.sy || 1, o.sz || 1)).premultiply(this.top);
    (this.b[mat] || (this.b[mat] = [])).push([geo, m, o.c === undefined ? 0xffffff : o.c]); return this;
  }
  box(mat, w, h, d, x, y, z, o) { // y = base
    const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const s = S[i >> 2]; u.setXY(i, u.getX(i) * s[0], u.getY(i) * s[1]); }
    return this.add(mat, g, x, y + h / 2, z, o);
  }
  cyl(mat, r0, r1, h, x, y, z, seg = 20, o) { const g = new THREE.CylinderGeometry(r1, r0, h, seg, 1), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2 * PI * max(r0, r1), u.getY(i) * h); return this.add(mat, g, x, y + h / 2, z, o); }
  sph(mat, r, x, y, z, o, a = 20, b = 14) { return this.add(mat, new THREE.SphereGeometry(r, a, b), x, y, z, o); }
  lathe(mat, pts, x, y, z, seg = 24, o) { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 6, u.getY(i) * 6); return this.add(mat, g, x, y, z, o); }
  ext(mat, pts, depth, x, y, z, o, holes = []) { // profilo xy estruso in profondità, centrato su z
    const sh = Array.isArray(pts) ? new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))) : pts; for (const h of holes) sh.holes.push(h);
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: o && o.seg || 14 }); g.translate(0, 0, -depth / 2); return this.add(mat, g, x, y, z, o);
  }
  *gen(parent, o = {}) { // fonde i pezzi in un solo oggetto per materiale, a piccoli passi per non bloccare l'immagine
    const G = new THREE.Group(), all = this.b; this.b = {}; const nm = new THREE.Matrix3();
    for (const k in all) { let nv = 0, ni = 0, done = 0; for (const [g] of all[k]) { const n = g.attributes.position.count; nv += n; ni += g.index ? g.index.count : n; }
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), C = new Float32Array(nv * 3), I = new Uint32Array(ni); let v = 0, q = 0;
      for (const [g, m, col] of all[k]) { const p = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv && g.attributes.uv.array, c = g.attributes.position.count, e = m.elements, ne = nm.getNormalMatrix(m).elements; c1.set(col); const r = c1.r, gg = c1.g, b = c1.b;
        for (let i = 0; i < c; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], j = (v + i) * 3; P[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
          const a = n[i * 3], d = n[i * 3 + 1], f = n[i * 3 + 2]; const X = ne[0] * a + ne[3] * d + ne[6] * f, Y = ne[1] * a + ne[4] * d + ne[7] * f, Z = ne[2] * a + ne[5] * d + ne[8] * f, l = 1 / (sqrt(X * X + Y * Y + Z * Z) || 1); N[j] = X * l; N[j + 1] = Y * l; N[j + 2] = Z * l; C[j] = r; C[j + 1] = gg; C[j + 2] = b; if (u) { U[(v + i) * 2] = u[i * 2]; U[(v + i) * 2 + 1] = u[i * 2 + 1]; } }
        if (g.index) { const s = g.index.array; for (let i = 0; i < s.length; i++) I[q++] = s[i] + v; } else for (let i = 0; i < c; i++) I[q++] = v + i; v += c; done += c; if (done > 9000) { done = 0; yield; } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere();
      const ms = new THREE.Mesh(g, MAT[k]); ms.castShadow = o.cast !== false && k !== 'water'; ms.receiveShadow = true; G.add(ms); yield; }
    if (parent) parent.add(G); return G;
  }
  build(parent, o) { const it = this.gen(parent, o); let r; do r = it.next(); while (!r.done); return r.value; }
}
const archHole = (cx, y0, w, spring) => { const p = new THREE.Path(), r = w / 2; p.moveTo(cx - r, y0); p.lineTo(cx - r, y0 + spring); p.absarc(cx, y0 + spring, r, PI, 0, true); p.lineTo(cx + r, y0); p.closePath(); return p; };
// parete ad archi aperti
Kit.prototype.arcade = function (mat, n, bay, H, ow, spring, depth, x, y, z, o) { const W = n * bay, hs = []; for (let i = 0; i < n; i++) hs.push(archHole(-W / 2 + bay * (i + .5), .02, ow, spring)); return this.ext(mat, [[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]], depth, x, y, z, o, hs); };
const COL = [[0, 0], [1.35, 0], [1.35, .025], [1.15, .04], [1.2, .055], [1, .07], [1, .3], [.86, .9], [1, .905], [.9, .915], [1.05, .94], [1.35, .975], [1.4, .98], [1.4, 1], [0, 1]];
Kit.prototype.column = function (mat, r, h, x, y, z, o, seg = 14) { return this.lathe(mat, COL.map(p => [p[0] * r, p[1] * h]), x, y, z, seg, o); };
Kit.prototype.statue = function (mat, s, x, y, z, ry = 0, o) { // figura panneggiata
  this.push(x, y, z, ry, s); this.lathe(mat, [[0, 0], [.34, 0], [.3, .3], [.24, .8], [.21, 1.05], [.27, 1.3], [.25, 1.45], [.09, 1.53], [.08, 1.6]], 0, 0, 0, 12, o); this.sph(mat, .13, 0, 1.7, .01, o, 12, 10);
  this.cyl(mat, .06, .05, .55, .3, 1.02, .08, 8, Object.assign({ rz: .55, rx: -.4 }, o)); this.cyl(mat, .06, .05, .5, -.26, .95, .12, 8, Object.assign({ rz: -.25, rx: -.7 }, o)); this.ext(mat, [[-.3, .1], [.32, .1], [.24, 1.4], [-.24, 1.4]], .16, 0, 0, -.16, o); return this.pop();
};
Kit.prototype.balustrade = function (mat, w, x, y, z, ry = 0) { this.push(x, y, z, ry); this.box(mat, w, .14, .34, 0, 0, 0); this.box(mat, w, .14, .36, 0, .86, 0); const n = max(2, floor(w / .42)); for (let i = 0; i < n; i++) this.lathe(mat, [[.05, 0], [.1, .12], [.12, .28], [.05, .5], [.08, .72]], -w / 2 + (i + .5) * w / n, .14, 0, 6); return this.pop(); };
Kit.prototype.pediment = function (mat, w, h, d, x, y, z) { this.ext(mat, [[-w / 2, 0], [w / 2, 0], [0, h]], d, x, y, z); const a = Math.atan2(h, w / 2), L = hypot(h, w / 2); for (const s of [-1, 1]) this.box(mat, L + .3, .4, d + .6, x + s * w / 4, y + h / 2 - .05, z, { rz: -s * a }); return this.box(mat, w + .6, .4, d + .6, x, y - .2, z); };
