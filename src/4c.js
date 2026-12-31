// ===================== il percorso vero: strade, chilometri e cartina =====================
// Ogni tratto: [da, a, chiave della tappa d'arrivo, km su strada (stima), punti lon/lat; un terzo valore segna i punti notevoli]
const LEGS = [
  ['Torino', 'Digione', 'digione', 470, [[7.687, 45.07], [7.87, 45.45], [7.80, 45.60], [7.70, 45.62], [7.62, 45.745], [7.32, 45.735], [7.04, 45.76], [6.953, 45.818, 'tunA'], [6.861, 45.90, 'tunB'], [6.70, 45.91], [6.58, 46.06], [6.24, 46.17], [5.83, 46.11], [5.61, 46.15], [5.27, 46.20], [5.42, 46.66], [5.43, 47.05], [5.04, 47.32]]],
  ['Digione', 'Nancy', 'nancy', 215, [[5.04, 47.32], [5.17, 47.52], [5.40, 47.86], [5.83, 48.20], [5.89, 48.68], [6.18, 48.69]]],
  ['Nancy', 'Dinant', 'dinant', 245, [[6.18, 48.69], [6.17, 49.12], [6.14, 49.36], [6.10, 49.468, 'luxA'], [6.13, 49.61], [5.90, 49.66, 'luxB'], [5.81, 49.68], [5.43, 49.84], [5.12, 50.12], [4.91, 50.26]]],
  ['Dinant', 'Ieper', 'ieper', 190, [[4.91, 50.26], [4.87, 50.47], [4.44, 50.43], [3.95, 50.46], [3.39, 50.61], [3.26, 50.82], [2.89, 50.85]]],
  ['Ieper', 'Leuven', 'leuven', 145, [[2.89, 50.85], [3.26, 50.83], [3.70, 51.01], [4.30, 50.91], [4.70, 50.88]]],
  ['Leuven', 'Bruxelles', 'bruxelles', 30, [[4.70, 50.88], [4.35, 50.85]], 1],
  ['Bruxelles', 'Leuven', 'leuven2', 30, [[4.35, 50.85], [4.70, 50.88]], 1],
  ['Leuven', 'Bruges', 'bruges', 125, [[4.70, 50.88], [4.36, 50.92], [4.02, 50.96], [3.70, 51.01], [3.22, 51.21]]],
  ['Bruges', 'Sluis', 'sluis', 20, [[3.22, 51.21], [3.39, 51.31]]],
  ['Sluis', 'Cadzand', 'cadzand', 10, [[3.39, 51.31], [3.41, 51.367]]],
  ['Cadzand', 'Breskens', 'breskens', 15, [[3.41, 51.367], [3.55, 51.40]]],
  ['Breskens', 'Bruges', 'bruges2', 35, [[3.55, 51.40], [3.39, 51.31], [3.22, 51.21]]],
  ['Bruges', 'Gent', 'gent', 40, [[3.22, 51.21], [3.72, 51.05]], 1],
  ['Gent', 'Bruges', 'bruges3', 40, [[3.72, 51.05], [3.22, 51.21]], 1],
  ['Bruges', 'Torino', 'torino2', 1105, [[3.22, 51.21], [3.70, 51.01], [4.30, 50.80], [4.87, 50.47], [5.12, 50.12], [5.43, 49.84], [5.81, 49.68], [6.13, 49.61], [6.10, 49.468], [6.14, 49.36], [6.17, 49.12], [6.18, 48.69], [5.89, 48.68], [5.83, 48.20], [5.40, 47.86], [5.17, 47.52], [5.04, 47.32], [5.43, 47.05], [5.42, 46.66], [5.27, 46.20], [5.61, 46.15], [5.83, 46.11], [6.24, 46.17], [6.58, 46.06], [6.70, 45.91], [6.861, 45.90], [6.953, 45.818], [7.04, 45.76], [7.32, 45.735], [7.62, 45.745], [7.70, 45.62], [7.80, 45.60], [7.87, 45.45], [7.687, 45.07]]]
];
const KM = LEGS.reduce((a, l) => a + l[3], 0), WAY = [], MARK = {}; // WAY = [lon, lat, km dalla partenza]
{ let k0 = 0; for (const [, , key, km, P] of LEGS) { const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + hypot((P[i][0] - P[i - 1][0]) * cos(P[i][1] * PI / 180), P[i][1] - P[i - 1][1])); P.forEach((p, i) => { const k = k0 + km * D[i] / D[D.length - 1]; if (i || !k0) WAY.push([p[0], p[1], k]); if (p[2]) MARK[p[2]] = k; }); k0 += km; MARK[key] = k0; } }
// metri del gioco -> chilometri veri: in città il conto si ferma
const KA = [[START, 0], [TUN[0], MARK.tunA], [TUN[1], MARK.tunB]]; for (const [, , key] of LEGS) { if (key === 'torino2') { KA.push([HY0, MARK.bruges3], [HE, KM]); continue; } if (key === 'dinant') KA.push([LUX[0], MARK.luxA], [LUX[1], MARK.luxB]); KA.push([Q[key].b, MARK[key]]); KA.push([Q[key].c, MARK[key]]); }
const kmAt = d => { if (d <= KA[0][0]) return 0; for (let i = 1; i < KA.length; i++) if (d <= KA[i][0]) return lerp(KA[i - 1][1], KA[i][1], (d - KA[i - 1][0]) / (KA[i][0] - KA[i - 1][0])); return KM; };
const wayAt = k => { for (let i = 1; i < WAY.length; i++) if (k <= WAY[i][2]) { const A = WAY[i - 1], b = WAY[i], t = (k - A[2]) / (b[2] - A[2] || 1); return [lerp(A[0], b[0], t), lerp(A[1], b[1], t), i]; } const w = WAY[WAY.length - 1]; return [w[0], w[1], WAY.length]; };

// contorni semplificati (lon, lat)
const COAST = [[1.08, 49.93], [1.38, 50.07], [1.55, 50.22], [1.58, 50.40], [1.57, 50.73], [1.58, 50.87], [1.85, 50.97], [2.10, 51.01], [2.37, 51.06], [2.55, 51.09], [2.75, 51.16], [2.92, 51.24], [3.20, 51.34], [3.36, 51.37], [3.51, 51.41], [3.57, 51.405], [3.70, 51.36], [3.83, 51.345], [4.02, 51.375], [4.22, 51.36], [4.24, 51.385], [4.10, 51.425], [4.00, 51.445], [3.82, 51.39], [3.60, 51.44], [3.44, 51.53], [3.50, 51.59], [3.68, 51.61], [3.72, 51.70], [3.85, 51.82], [4.05, 51.98], [4.28, 52.11]];
const BORDERS = [
  [[2.55, 51.09], [2.62, 50.82], [2.90, 50.70], [3.15, 50.79], [3.28, 50.53], [3.65, 50.46], [3.70, 50.31], [4.03, 50.35], [4.22, 50.26], [4.14, 50.13], [4.16, 49.98], [4.45, 49.94], [4.69, 50.00], [4.80, 50.16], [4.89, 50.14], [4.86, 49.80], [5.15, 49.70], [5.42, 49.61], [5.47, 49.50], [5.81, 49.55]],
  [[5.81, 49.55], [5.90, 49.66], [5.74, 49.84], [5.76, 49.96], [5.97, 50.17], [6.14, 50.13], [6.14, 49.99], [6.24, 49.90], [6.52, 49.81], [6.51, 49.71], [6.36, 49.58], [6.37, 49.47], [5.99, 49.45], [5.81, 49.55]],
  [[6.14, 50.13], [6.40, 50.33], [6.19, 50.52], [6.27, 50.62], [6.02, 50.75], [5.69, 50.76], [5.72, 50.91], [5.84, 51.15], [5.57, 51.22], [5.24, 51.27], [5.04, 51.48], [4.85, 51.42], [4.54, 51.48], [4.39, 51.45], [4.24, 51.37], [4.24, 51.35], [3.97, 51.22], [3.80, 51.21], [3.59, 51.30], [3.52, 51.29], [3.52, 51.245], [3.43, 51.245], [3.37, 51.28], [3.36, 51.37]],
  [[6.02, 50.75], [6.09, 50.92], [5.90, 51.05], [6.17, 51.16], [6.22, 51.36], [6.05, 51.72], [6.1, 52.1]],
  [[6.37, 49.47], [6.55, 49.42], [6.73, 49.17], [7.05, 49.11], [7.37, 49.17], [7.64, 49.05], [8.23, 48.97], [7.97, 48.76], [7.80, 48.59], [7.74, 48.33], [7.58, 48.11], [7.58, 47.83], [7.59, 47.59], [7.90, 47.55], [8.22, 47.61], [8.56, 47.62], [8.60, 47.80], [9.1, 47.66]],
  [[7.59, 47.59], [7.42, 47.45], [7.13, 47.50], [6.88, 47.35], [7.05, 47.33], [6.70, 47.07], [6.43, 46.76], [6.11, 46.58], [6.06, 46.42], [6.17, 46.36], [5.97, 46.21], [5.96, 46.13], [6.14, 46.14], [6.30, 46.25], [6.24, 46.31], [6.52, 46.46], [6.80, 46.43], [6.80, 46.39], [6.86, 46.28], [6.77, 46.16], [6.88, 46.12], [7.04, 45.92], [7.39, 45.92], [7.66, 45.98], [7.87, 45.92], [8.15, 46.18], [8.10, 46.27], [8.44, 46.46], [8.44, 46.30], [8.61, 46.12], [8.80, 46.10], [8.86, 45.99], [9.1, 45.85]],
  [[7.04, 45.92], [6.86, 45.83], [6.80, 45.72], [6.99, 45.64], [7.18, 45.41], [7.11, 45.25], [6.77, 45.16], [6.63, 45.11], [6.66, 45.02], [6.75, 44.91], [7.01, 44.83], [7.07, 44.69], [6.86, 44.53], [6.90, 44.2]]
];
const LAKE = [[6.15, 46.20], [6.18, 46.32], [6.32, 46.46], [6.60, 46.52], [6.85, 46.46], [6.90, 46.39], [6.80, 46.385], [6.50, 46.40], [6.30, 46.36], [6.25, 46.28]];
const maps = [];
function drawMap(svg, [l0, l1, b0, b1], sc, o) {
  const kx = cos(48.5 * PI / 180) * sc, W = (l1 - l0) * kx, H = (b1 - b0) * sc, XY = (l, b) => [(l - l0) * kx, (b1 - b) * sc].map(v => +v.toFixed(1)), pth = P => 'M' + P.map(p => XY(p[0], p[1]).join(' ')).join('L');
  const land = pth(COAST) + 'L' + [[4.6, 54], [14, 54], [14, 40], [-6, 40], [-6, 48.7], [-1.5, 48.7], [-1.1, 49.7], [0.1, 49.6]].map(p => XY(...p).join(' ')).join('L') + 'Z';
  let h = `<rect x="-3000" y="-3000" width="9000" height="9000" fill="#a9cde0"/><path d="${land}" fill="#edeadb" stroke="#7fa9bf" stroke-width="1.5"/><path d="${pth(LAKE)}Z" fill="#a9cde0"/>` + BORDERS.map(p => `<path d="${pth(p)}" fill="none" stroke="#8d8499" stroke-width="${o.mini ? 4 : 1.6}" stroke-dasharray="${o.mini ? '' : '7 4'}" stroke-linejoin="round"/>`).join('');
  for (const [t, l, b, c] of o.names || []) { const [x, y] = XY(l, b); h += `<text x="${x}" y="${y}" class="${c || 'nat'}">${t}</text>`; }
  if (o.frame) { const [x, y] = XY(o.frame[0], o.frame[3]), [x2, y2] = XY(o.frame[1], o.frame[2]); h += `<rect x="${x}" y="${y}" width="${x2 - x}" height="${y2 - y}" fill="none" stroke="#10161d" stroke-width="1.5"/>`; }
  const R = pth(WAY), w = o.mini ? 20 : 6; h += `<path d="${R}" class="rt" stroke="#fff" stroke-width="${w + (o.mini ? 12 : 4)}"/><path d="${R}" class="rt" stroke="#dc9a96" stroke-width="${w}"/><path class="rt go" stroke="#d3121f" stroke-width="${w}"/>`;
  for (const [t, l, b, dx, dy, a, sm] of o.towns || []) { const [x, y] = XY(l, b); h += (sm ? `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" rx="2" fill="#10161d" stroke="#fff" stroke-width="2"/>` : `<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="#10161d" stroke-width="2.5"/>`) + `<text x="${x + dx}" y="${y + dy}" text-anchor="${a}" class="${sm ? 'pas' : 'cit'}">${t}</text>`; }
  h += `<circle class="me" r="${o.mini ? 30 : 10}" fill="#d3121f" stroke="#fff" stroke-width="${o.mini ? 12 : 4}"/>`;
  svg.setAttribute('viewBox', `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`); svg.innerHTML = h; maps.push({ XY, go: svg.querySelector('.go'), me: svg.querySelector('.me'), svg });
}
const nf = n => Math.round(n).toLocaleString('it-IT', { useGrouping: 'always' });
let mapK = -1;
function mapTick(d) { // sposta l'auto sulle cartine e aggiorna i chilometri
  const k = kmAt(d); if (abs(k - mapK) < .4) return; mapK = k; const [l, b, i] = wayAt(k), P = [...WAY.slice(0, i), [l, b]];
  for (const m of maps) { m.go.setAttribute('d', 'M' + P.map(p => m.XY(p[0], p[1]).join(' ')).join('L')); const [x, y] = m.XY(l, b); m.me.setAttribute('cx', x); m.me.setAttribute('cy', y); }
  for (const e of document.querySelectorAll('.kmNow')) e.textContent = nf(k); let s = 0; LEGS.forEach((g, j) => { const r = $('legs').children[j], a = s; s += g[3]; r.className = k >= s - .4 ? 'fatto' : k > a + .4 || !j && k < .5 ? 'ora' : ''; });
}
function buildMap(goTo) {
  const BE = [2.45, 5.25, 50.08, 51.62];
  for (const id of ['mapA', 'albA']) drawMap($(id), [1.3, 8.9, 44.65, 51.85], 100, { frame: BE, names: [['FRANCIA', 3.3, 47.9], ['ITALIA', 8.35, 44.8], ['SVIZZERA', 7.75, 46.8], ['GERMANIA', 7.75, 50.1], ['OLANDA', 5.25, 51.68], ['Mare del Nord', 2.05, 51.3, 'sea']],
    towns: [['Torino', 7.687, 45.07, -13, 6, 'end'], ['Monte Bianco', 6.907, 45.859, -13, 17, 'end', 1], ['Digione', 5.04, 47.32, -13, 6, 'end'], ['Nancy', 6.18, 48.69, 13, 6, 'start'], ['Lussemburgo', 6.13, 49.61, 13, 6, 'start', 1], ['Dinant', 4.91, 50.26, 12, 17, 'start'], ['Bruxelles', 4.35, 50.85, 12, 17, 'start'], ['Bruges', 3.22, 51.21, 4, 22, 'end']] });
  for (const id of ['mapB', 'albB']) drawMap($(id), BE, 285, { names: [['BELGIO', 4.45, 50.62], ['FRANCIA', 3.35, 50.2], ['OLANDA', 4.7, 51.54], ['Mare del Nord', 2.82, 51.45, 'sea']],
    towns: [['Dinant', 4.91, 50.26, -13, 6, 'end'], ['Ieper', 2.89, 50.85, 2, 25, 'middle'], ['Leuven', 4.70, 50.88, 0, -13, 'middle'], ['Bruxelles', 4.35, 50.85, 0, 24, 'middle'], ['Bruges', 3.22, 51.21, -12, 14, 'end'], ['Sluis', 3.39, 51.31, 13, 9, 'start'], ['Cadzand', 3.41, 51.367, -12, -4, 'end'], ['Breskens', 3.55, 51.40, 13, -3, 'start'], ['Gent', 3.72, 51.05, 11, -8, 'start']] });
  drawMap($('mapC'), [1.3, 8.9, 44.65, 51.85], 100, { mini: 1 });
  LEGS.forEach(([a, b, k, km, , tr], i) => { const e = document.createElement('button'); e.innerHTML = '<span></span><b></b>'; e.children[0].textContent = a + ' → ' + b + (tr ? ', in treno' : ''); e.children[1].textContent = km + ' km'; e.setAttribute('aria-label', `Da ${a} a ${b}${tr ? ' in treno' : ''}, circa ${km} chilometri. Vai a ${b}`); e.onclick = () => goTo(k, b); $('legs').append(e); });
  for (const e of document.querySelectorAll('.kmTot')) e.textContent = nf(KM);
}
