// ===================== tergicristalli =====================
const wipeG = new THREE.Group(); let glassP = null, wipeT = 0; const wipers = [];
function makeWipers() { // la spazzola scorre sulla curva vera del parabrezza
  const n = [0, .847, -.532], m = mm(0x08090a, .5, 0, { side: THREE.DoubleSide });
  for (const [px, r0, r1] of [[-.50, .10, .56], [.05, .10, .56]]) for (const [a0, a1, w] of [[.0, r1, .006], [r0, r1, .014]]) {
    const g = new THREE.BufferGeometry(), N = 10, idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: (N + 1) * 2 }, () => n).flat(), 3)); for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
    const q = add(wipeG, g, m); q.frustumCulled = false; q.castShadow = false; wipers.push([g, px, a0, a1, w, w > .01 ? .016 : .030]); }
  const T = Array.from({ length: 49 }, (_, i) => [glassP(i / 24 - 1, 0), glassP(i / 24 - 1, 1)]), at = (u, k, c) => { const i = clamp((u + 1) * 24, 0, 47.999), a = floor(i); return lerp(T[a][k][c], T[a + 1][k][c], i - a); }; // forma del vetro calcolata una volta sola
  glassP = (u, v) => [0, 1, 2].map(c => lerp(at(u, 0, c), at(u, 1, c), v) + (c === 1 ? sin(v * PI) * .018 : 0));
  chassis.add(wipeG); setWipe(0);
}
function setWipe(t) { // t = giro della spazzola: 0 a riposo, .5 tutta su
  const a = .05 + 1.42 * (.5 - .5 * cos(t * 2 * PI)), ca = cos(a), sa = sin(a);
  for (const [g, px, r0, r1, w, h] of wipers) { const p = g.attributes.position; for (let i = 0; i <= 10; i++) { const r = lerp(r0, r1, i / 10); for (const s of [0, 1]) { const o = (s ? w : -w), x = px + ca * r - sa * o, v = (sa * r + ca * o) / .667 + .015, q = glassP(clamp(x / lerp(.735, .615, v), -1, 1), clamp(v, 0, 1)); p.setXYZ(i * 2 + s, q[0], q[1] + .847 * h, q[2] - .532 * h); } } p.needsUpdate = true; }
}
function wipeTick(dt) { const on = RAIN.value > .06 && S.on; if (!on && wipeT === 0) return; const o = wipeT; wipeT += dt / 1.15; if (floor(wipeT) > floor(o)) wipeT = on ? wipeT % 1 : 0; setWipe(wipeT); }

// ===================== gocce sull'obiettivo =====================
let dropPass = null;
const dropU = () => ({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, k: { value: 0 }, asp: { value: 1.6 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform float t,k,asp;
  vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
  vec3 drop(vec2 p,float n,float sd,float den){vec2 g=p*n,i=floor(g),f=fract(g)-.5;vec3 h=h3(i+sd);float L=t*(.10+.12*h.z)+h.x*7.,q=fract(L);h=h3(i+sd+floor(L)*3.7);if(h.z>den*k)return vec3(0.);
    vec2 c=(h.xy-.5)*vec2(.5,.36);c.y+=.10-.30*smoothstep(.55,1.,q)*smoothstep(.4,.6,h.x);float r=(.10+.15*h.y)*smoothstep(0.,.03,q)*(1.-smoothstep(.72,1.,q));vec2 d=(f-c)*vec2(1.,.86);d.x+=sin(d.y*9.+h.x*6.)*.012;float l=length(d)/max(r,.001);return vec3(d/n,smoothstep(1.,.62,l)*(.5+.5*l));}
  void main(){vec2 p=u*vec2(asp,1.);vec3 a=drop(p,6.5,11.,.20),b=drop(p+.37,12.,47.,.26),c=drop(p+.71,24.,83.,.26);vec3 s=a.z>.0?a:b.z>.0?b:c;vec2 o=-s.xy*3.4/vec2(asp,1.)*step(.001,s.z);vec4 q=texture2D(tDiffuse,clamp(u+o,.002,.998));
    float m=s.z;vec2 n=s.xy*(a.z>.0?6.5:b.z>.0?12.:24.);q.rgb*=1.-m*.22*smoothstep(-.02,.2,n.y)*1.2;q.rgb+=m*.10*smoothstep(.02,.16,-n.y);vec4 z=texture2D(tDiffuse,u);gl_FragColor=mix(z,q,.88*smoothstep(0.,.45,m));}` });

// ===================== riflessi sulla strada bagnata =====================
let wetTail = null;
function makeWetTail() { // la scia rossa dei fanali sull'asfalto lucido
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: RAIN, nz: skyU.nz, br: { value: 0 } }, vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: 'varying vec2 u;varying vec3 w;uniform float k,br;uniform sampler2D nz;void main(){float x=abs(u.x-.5)*2.,n=texture2D(nz,w.xz*vec2(.9,.22)).r;float a=smoothstep(1.,.35,x)*pow(u.y,1.6)*(.35+.9*n)*(.6+.4*smoothstep(.2,.7,x)*smoothstep(1.,.7,x)*2.);gl_FragColor=vec4(vec3(1.,.05,.03)*a*k*(.34+br*.5),1.);}' });
  wetTail = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.6).rotateX(-PI / 2), m); wetTail.position.set(0, .035, 4.45); wetTail.renderOrder = 3; wetTail.visible = false; car.add(wetTail);
}
function wetStreet(d0, d1, g1, g2) { // vetrine, finestre e lampioni che si specchiano nel pavé; g1, g2 = tratti senza case a sinistra e a destra
  region(d0, d1, 600, function* () { const g = new THREE.Group(), geo = new THREE.PlaneGeometry(HALF * 2 - .1, d1 - d0).rotateX(-PI / 2);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, blending: THREE.AdditiveBlending, uniforms: { nz: skyU.nz, t: skyU.t, k: RAIN, X: { value: roadX((d0 + d1) / 2) + OFF }, W: { value: HALF + WALK }, ph: { value: d0 + 19 }, gl: { value: new THREE.Vector4(...g1) }, gr: { value: new THREE.Vector4(...g2) } },
      vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `varying vec3 w;uniform sampler2D nz;uniform float t,k,X,W,ph;uniform vec4 gl,gr;float n(vec2 p){return texture2D(nz,p).r-.5;}
      vec3 fac(vec2 q,float s){if(q.y<0.)return vec3(0.);vec3 c=vec3(0.);float d=-q.x;vec4 G=s<0.?gl:gr;float in1=step(G.x,d)*step(d,G.y)+step(G.z,d)*step(d,G.w);
        if(in1<.5&&q.y<11.){vec2 g=vec2(q.x/4.,q.y/3.8),i=floor(g),f=fract(g);float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453);float v=smoothstep(.12,.25,f.x)*smoothstep(.9,.75,f.x)*smoothstep(.05,.2,f.y)*smoothstep(.95,.75,f.y);c+=mix(vec3(1.,.42,.12),vec3(1.,.62,.28),fract(h*7.3))*v*(i.y<1.?1.5:step(h,.42)*.8);}
        float z=(fract((q.x+ph)/22.)-.5)*22.;c+=vec3(1.,.52,.18)*4.*exp(-z*z*1.4)*exp(-pow(q.y-4.7,2.)*.3);return c;}
      void main(){vec3 v=normalize(w-cameraPosition),s=vec3(0.);float F=.05+.95*pow(1.-abs(v.y),4.);for(int i=0;i<9;i++){float a=float(i);vec2 p=w.xz*(.9+.11*a);vec3 N=normalize(vec3(n(p*vec2(1.,.4)+a*.37)*.20,1.,n(p*1.3+a*.21)*.34));vec3 r=reflect(v,N);float sd=r.x<0.?-1.:1.;float h=(X+sd*W-w.x)/r.x;s+=fac(vec2(w.z+r.z*h,w.y+r.y*h),sd);}
        float pud=smoothstep(-.12,.12,n(w.xz*.021)+.4*n(w.xz*.09));gl_FragColor=vec4(s/9.*F*1.15*k*(.45+.75*pud),1.);}` });
    const q = new THREE.Mesh(geo, m); q.position.set(roadX((d0 + d1) / 2) + OFF, .045, -(d0 + d1) / 2); q.renderOrder = 2; g.add(q); yield; addChunk(g, d0, d1, 600); });
}

// ===================== fuochi d'artificio sui canali di Bruges =====================
const FW = { col: { value: new THREE.Color(0, 0, 0) }, k: { value: 0 }, t: { value: 0 }, L: [], TP: 3.5, UP: .75, n: -1, g: null };
const fwK = d => ss(B.bruges2 - 70, B.bruges2 + 10, d) * (1 - ss(Q.bruges2.c - 10, Q.bruges2.c + 60, d));
function makeFireworks() {
  const sd = seed; seed = 4242; const b = B.bruges2, COL = [0xffb040, 0xff3a30, 0x4a8cff, 0x40e070, 0xff50c0, 0xfff0d0, 0xa060ff], sp = [[300, 120, 72], [620, 22, 80], [420, 140, 56], [450, 80, 70], [340, 150, 60], [560, -26, 66], [380, 100, 64], [700, -8, 92], [270, 172, 80], [520, 52, 60], [235, 110, 86], [480, -60, 72]];
  const P = [], V = [], Cc = [], Bq = [], E = []; sp.forEach(([d, u, y], i) => { const ph = ((i * 5) % 12) / 12, cA = new THREE.Color(COL[i % 7]), cB = new THREE.Color(COL[(i + 2) % 7]), R = rr(17, 25), x = roadX(d + b) + OFF + u, z = -(b + d); FW.L.push({ ph, c: cA, x, z });
    for (let j = 0; j < 150; j++) { const a = rr(0, 2 * PI), h = rr(-1, 1), q = sqrt(1 - h * h), s = R * (j % 3 ? rr(.92, 1.05) : rr(.45, .6)), c = j % 3 ? cA : cB, r = rnd(); for (const e of [0, 1]) { P.push(x, y, z); V.push(cos(a) * q * s, h * s, sin(a) * q * s); Cc.push(c.r, c.g, c.b); Bq.push(ph, r); E.push(e); } } });
  seed = sd; const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['v', V, 3], ['c', Cc, 3], ['q', Bq, 2], ['e', E, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  const vs = `attribute vec3 v,c;attribute vec2 q;attribute float e;uniform float t,k,px;varying vec4 C;void main(){float s=(fract(t/${FW.TP}+q.x)*${FW.TP.toFixed(2)})-${FW.UP};vec3 p=position;float a=0.;
    if(s<0.){float w=s+${FW.UP}-e*.05-q.y*.10;float u=clamp(w/${FW.UP},0.,1.);p.y=mix(6.,position.y,1.-(1.-u)*(1.-u));p.x+=sin(w*30.)*.12;a=step(q.y,.16)*step(.02,u)*.8;}
    else{float w=max(0.,s-e*.13*smoothstep(0.,.3,s));p+=v*(1.-exp(-2.6*w))*.98;p.y-=2.6*w*w;a=pow(max(0.,1.-s/(1.9+q.y*.7)),1.3)*(1.-e*.85)*(s>1.1?.55+.45*sin(t*40.+q.y*90.):1.);}
    C=vec4(mix(vec3(1.,.9,.7),c,s<0.?0.:smoothstep(0.,.18,s))*(s<0.?1.6:3.6),a*k);vec4 m=viewMatrix*vec4(p,1.);gl_PointSize=clamp(px*.85/max(1.,-m.z),2.2,12.);gl_Position=projectionMatrix*m;if(a<=.004)gl_Position=vec4(2.,2.,2.,1.);}`;
  const U = { t: FW.t, k: FW.k, px: { value: 900 } }, mk = f => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: vs, fragmentShader: f }); FW.px = U.px;
  const L = new THREE.LineSegments(g, mk('varying vec4 C;void main(){gl_FragColor=vec4(C.rgb*C.a*.9,1.);}')), D = new THREE.Points(g, mk('varying vec4 C;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(C.rgb*C.a*smoothstep(.5,.1,d),1.);}')); FW.g = new THREE.Group(); FW.g.add(L, D); FW.g.traverse(o => { o.frustumCulled = false; o.renderOrder = 4; }); FW.g.visible = false; scene.add(FW.g);
}
function fireworks(dt) { // lampi colorati su cielo e acqua, e un botto per ogni scoppio
  const k = FW.k.value = fwK(S.d); FW.g.visible = k > .004; FW.col.value.setRGB(0, 0, 0); if (k <= .004) return; const o = FW.t.value; if (!S.pause) FW.t.value += dt; const t = FW.t.value; FW.px.value = innerHeight * renderer.getPixelRatio();
  for (const b of FW.L) { const c = ((t / FW.TP + b.ph) % 1) * FW.TP - FW.UP, was = ((o / FW.TP + b.ph) % 1) * FW.TP - FW.UP; if (c >= 0) FW.col.value.add(c1.copy(b.c).multiplyScalar(exp(-c * 3.2) * k * .55)); if (was < 0 && c >= 0 && k > .3) boom(hypot(b.x - camera.position.x, b.z - camera.position.z)); }
  scene.environmentIntensity *= 1 + min(.55, (FW.col.value.r + FW.col.value.g + FW.col.value.b) * .22);
}
function boom(dist) { if (!ac || !A.nb || S.pause || !S.snd) return; const t = ac.currentTime + min(.6, dist / 340), v = .5 * clamp(90 / dist, .15, 1), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = A.nb; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(90, t + .5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + .8); s.connect(f).connect(g).connect(A.mast); s.start(t, Math.random()); s.stop(t + .85); }

// ===================== finale a Gent: scendono, guardano l'alba, titoli di coda =====================
const seatG = new THREE.Group(); let duo = null; // seatG = i due seduti in auto
function walker(f) { // la stessa persona dell'auto, in piedi e con le gambe che camminano; guarda verso -z
  const G = new THREE.Group(), T = new THREE.Group(), kM = manHead, kL = ladyHead, top = f ? CM.topF : CM.topM, skin = f ? CM.skinF : CM.skinM, leg = f ? CM.legF : CM.legM, shoe = f ? CM.white : CM.leather2; person(T, 0, 0, f); const H = f ? ladyHead : manHead; manHead = kM; ladyHead = kL; H.parent.remove(H); H.position.set(0, 1.575, -.012); G.add(H); bake(H, H.children.filter(o => o.material === CM.strand));
  const C = new THREE.Group(); G.add(C); const prof = f ? [[0, 0], [.150, 0], [.148, .08], [.120, .20], [.132, .32], [.148, .40], [.128, .47], [.06, .505], [.045, .52]] : [[0, 0], [.158, 0], [.160, .12], [.168, .26], [.185, .38], [.18, .46], [.12, .505], [.06, .525]];
  add(C, new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(...q)), 28), top, 0, .885, 0, 0, 0, 0, f ? 1.04 : 1.12, 1, .70); if (f) add(C, new THREE.SphereGeometry(.1, 24, 16), top, 0, 1.235, -.028, 0, 0, 0, 1.26, .8, .60); add(C, new THREE.SphereGeometry(1, 24, 16), leg, 0, .868, 0, 0, 0, 0, f ? .158 : .160, .088, .108); add(C, new THREE.CylinderGeometry(f ? .040 : .053, f ? .05 : .062, .16, 16), skin, 0, 1.43, -.002); bake(C);
  const legs = [-1, 1].map(s => { const h = new THREE.Group(), k = new THREE.Group(); h.position.set(s * .082, .885, 0); G.add(h); limb(h, leg, [0, 0, 0], [0, -.43, 0], f ? .082 : .084, .058); k.position.y = -.43; limb(k, leg, [0, 0, 0], [0, -.38, .005], .058, .042); add(k, rbx(f ? .075 : .088, .07, .245, .03), shoe, 0, -.418, -.055); bake(k); h.add(k); bake(h, [k]); return [h, k]; });
  const arms = [-1, 1].map(s => { const h = new THREE.Group(), k = new THREE.Group(); h.position.set(s * (f ? .146 : .180), 1.335, 0); G.add(h); add(h, new THREE.SphereGeometry(f ? .041 : .060, 16, 12), f ? skin : top, 0, 0, 0); if (f) limb(h, skin, [0, 0, 0], [s * .02, -.27, 0], .039, .034); else { limb(h, top, [0, 0, 0], [s * .02, -.17, 0], .058, .056); limb(h, skin, [s * .02, -.17, 0], [s * .025, -.28, 0], .045, .042); } k.position.set(s * .024, -.275, 0); limb(k, skin, [0, 0, 0], [0, -.235, -.01], f ? .035 : .041, f ? .026 : .031); add(k, rbx(f ? .032 : .042, .10, .06, .015), skin, 0, -.285, -.012); bake(k); h.add(k); bake(h, [k]); return [h, k]; });
  G.scale.setScalar(f ? .965 : 1.03); G.rotation.order = 'YXZ'; return { G, H, C, legs, arms, f };
}
function makeDuo() { const sd = seed; duo = { m: walker(false), w: walker(true) }; seed = sd; for (const p of [duo.m, duo.w]) { p.G.visible = false; scene.add(p.G); } }
const FT = { out: 3.0, dawn: 8.4, cred: 9.6, end: 31 }; // secondi: scendono, guardano l'alba, titoli, fine
const finOn = () => S.fin >= FT.out;
function pose(p, ph, w, o) { // ph = passo, w = quanto cammina
  p.legs.forEach(([h, k], i) => { const a = ph + i * PI; h.rotation.x = sin(a) * .46 * w; k.rotation.x = -max(0, cos(a)) * .75 * w - .04; }); p.arms.forEach(([h, k], i) => { const a = ph + i * PI; h.rotation.set(-sin(a) * .34 * w + (o.ax?.[i] || 0), 0, o.az?.[i] || 0); k.rotation.set((o.kx?.[i] || 0) + .30 * w, 0, o.kz?.[i] || 0); });
}
function finTick(dt) {
  if (S.fin < 0) return; const o = S.fin; S.fin += dt; const T = S.fin, X = roadX(STOPD) + OFF, m = duo.m, w = duo.w;
  if (o < FT.out && T >= FT.out) { seatG.visible = false; m.G.visible = w.G.visible = true; S.brake = 0; CM.led.emissiveIntensity = .25; $('card').classList.remove('on'); $('road').classList.remove('on'); panels(false); shot = ''; }
  if (o < FT.dawn && T >= FT.dawn) envAt = -1e9;
  if (T >= FT.out) { const q = clamp((T - FT.out) / (FT.dawn - FT.out), 0, 1), walk = T < FT.dawn, u = walk ? lerp(-3.7, -10.0, q) : -10.35, d = STOPD + (walk ? lerp(.6, 3.3, q) : 3.5), sp = hypot(6.3, 2.7), dir = walk ? Math.atan2(6.3, 2.7) : PI * .86 , ph = (T - FT.out) * 1.72 * PI, fx = -sin(dir), fz = -cos(dir);
    // affiancati: lei alla destra di lui, come in auto
    [[m, -.23], [w, .25]].forEach(([p, s]) => { const x = X + u - fz * s, z = -d + fx * s, uu = x - X; p.G.position.set(x, .03 + .12 * ss(-HALF + .25, -HALF - .1, uu) + (walk ? abs(cos(ph)) * .022 : 0), z); p.G.rotation.set(0, dir, 0); });
    if (walk) { pose(m, ph, 1, { ax: [0, -.05], az: [0, .16] }); pose(w, ph + .25, .92, { ax: [-.05, 0], az: [-.16, 0] }); m.H.rotation.set(0, -.25 * ss(.25, .6, q), 0); w.H.rotation.set(0, .35 * ss(.15, .5, q), 0); m.C.rotation.y = sin(ph) * .05; w.C.rotation.y = -sin(ph) * .06; m.G.rotation.z = w.G.rotation.z = 0; }
    else { const s = T - FT.dawn, e = ss(.8, 3.2, s), br = sin(S.t * 1.5) * .008; // lui le passa un braccio intorno alle spalle, lei appoggia la testa
      pose(m, 0, 0, { ax: [.06, lerp(0, .32, e)], az: [-.08, lerp(.12, .62, e)], kx: [.12, lerp(.1, .15, e)], kz: [0, lerp(0, .75, e)] }); pose(w, 0, 0, { ax: [lerp(.05, .25, e), .55], az: [-.05, .12], kx: [.2, .5] }); w.G.rotation.z = lerp(0, .075, e); w.H.rotation.set(-.02, .12 * e, lerp(0, .30, e)); m.H.rotation.set(br, -.10 * e, lerp(0, -.10, e)); w.G.position.x += -fz * -.07 * e; w.G.position.z += fx * -.07 * e; m.C.rotation.y = w.C.rotation.y = 0; }
  }
  credits(T);
}
function finStop() { if (S.fin < 0) return; S.fin = -1; seatG.visible = true; duo.m.G.visible = duo.w.G.visible = false; CM.led.emissiveIntensity = 1.9; $('cred').hidden = true; $('again').hidden = true; $('skip').textContent = 'Salta'; envAt = -1e9; panels(true); }
const num = n => String(Math.round(n)).replace(/\B(?=\d{3}$)/, '.');
{ const e = $('credR'), row = (a, b) => { const p = document.createElement('p'), i = document.createElement('span'), j = document.createElement('b'); i.textContent = a; j.textContent = b; p.append(i, j); e.append(p); }, hd = t => { const h = document.createElement('h3'); h.textContent = t; e.append(h); };
  hd('Le tappe'); row('Torino', 'partenza'); for (const [, n, k] of LEGS) { row(k === 'bruges2' ? 'Bruges, i canali' : n, num(MARK[k]) + ' km'); }
  hd('Di passaggio'); for (const t of ['Tunnel del Monte Bianco', 'Vigneti di Borgogna', 'Lussemburgo']) { const p = document.createElement('p'); p.textContent = t; e.append(p); }
  hd('Il viaggio'); row('Strada', 'circa ' + num(KM) + ' km'); row('Paesi', '5'); { const p = document.createElement('p'); p.textContent = 'Italia, Francia, Lussemburgo, Belgio, Paesi Bassi'; e.append(p); } }
function credits(T) {
  const C = $('cred'), on = T >= FT.cred, end = T >= FT.end; if (C.hidden === on) C.hidden = !on; if (!on) return;
  C.style.opacity = ss(FT.cred, FT.cred + 1.2, T); const R = $('credR'), h = $('credW').clientHeight, q = clamp((T - FT.cred - 3) / (FT.end - FT.cred - 4), 0, 1); C.classList.toggle('end', end);
  if (reduced) { R.style.transform = 'none'; } else R.style.transform = `translateY(${h - q * (h + R.offsetHeight)}px)`;
  if (end && $('again').hidden) { $('again').hidden = false; panels(true); $('card').classList.remove('on'); }
}
