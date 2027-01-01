
// ===================== riflessi veri, specchio sul bagnato, fari =====================
// il paesaggio che scorre sulla vernice: alberi, monti, facciate e lampade del tunnel, calcolati dove passa l'auto
const RF = { on: { value: 1 }, c: { value: new THREE.Vector4(0, 0, 24, 9) }, k: { value: new THREE.Vector4() }, col: { value: new THREE.Color() }, tun: { value: new THREE.Vector2() } };
function riflessi(m) {
  const old = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey.call(m) : ''; m.onBeforeCompile = (s, r) => {
    if (old) old.call(m, s, r); Object.assign(s.uniforms, { rfN: skyU.nz, rfO: RF.on, rfA: RF.c, rfK: RF.k, rfC: RF.col, rfT: RF.tun });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRf=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRf;uniform sampler2D rfN;uniform vec4 rfA,rfK;uniform vec3 rfC;uniform vec2 rfT;uniform float rfO; // rfA: centro strada, terra, distanza, altezza; rfK: città, galleria, sera
      float rfn(vec2 p){return texture2D(rfN,p).r;}
      vec3 rfPaes(vec3 P,vec3 r,vec3 sky){
        vec3 o=sky;float sd=r.x<0.?-1.:1.,h=(rfA.x+sd*rfA.z-P.x)/(abs(r.x)<1e-3?1e-3*sd:r.x),y=P.y+r.y*h-rfA.y,z=P.z+r.z*h;
        float ct=fract(sin(floor(z/8.5)*12.99+sd*3.1)*43758.5),tr=rfA.w*(.35+1.15*rfn(vec2(z*.0032+sd*.3,.31))+.30*rfn(vec2(z*.019,.7))),top=mix(tr,11.+4.*ct,rfK.x);
        float so=.25+h*.02,m=smoothstep(top+so,top-so,y)*step(-.4,r.y);
        vec3 lc=rfC*(.55+.9*rfn(vec2(z*.03,y*.05)));
        if(rfK.x>.01){vec2 g=vec2(z/3.4,y/3.6),f=fract(g);float w=smoothstep(.2,.3,f.x)*smoothstep(.8,.7,f.x)*smoothstep(.15,.25,f.y)*smoothstep(.85,.75,f.y),q=fract(sin(dot(floor(g),vec2(127.1,311.7)))*43758.5);lc=mix(lc,rfC*(.8+.5*ct)*(1.-.75*w)+vec3(1.,.50,.18)*w*step(.55,q)*rfK.z*.55,rfK.x);}
        o=mix(o,mix(lc,sky,clamp(h/190.,0.,.7)),m);
        if(rfK.y>.01){vec3 w=vec3(.30,.20,.11)*(.5+.5*rfn(vec2(P.z*.05,r.y)));if(r.y>.03){float e=(rfT.y+6.75-P.y)/r.y;vec2 q=P.xz+r.xz*e;float dz=abs(fract((-q.y-rfT.x-6.)/12.+.5)-.5)*12.;w+=vec3(1.,.80,.52)*7.*smoothstep(1.9,.9,dz)*smoothstep(.62,.20,abs(abs(q.x-rfA.x)-2.6));}o=mix(o,w,rfK.y);}
        return mix(sky,o,rfO);}`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoatF0=vec3(.065);\n#endif')
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatRadiance=rfPaes(vRf,inverseTransformDirection(reflect(-geometryViewDir,geometryClearcoatNormal),viewMatrix),clearcoatRadiance);\n#endif');
  }; m.customProgramCacheKey = () => key + 'riflessi'; m.needsUpdate = true;
}

// lo specchio di Leuven: case, lampioni, ombrelli e auto riflessi nel pavé bagnato
let SPE = null; const WETK = { value: 0 };
function makeSpecchio() {
  const a = B.leuven - 20, c = Q.leuven.c + 20, sh = { name: 'bagnato', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, nz: { value: null }, k: { value: 0 } },
    vertexShader: 'uniform mat4 textureMatrix;varying vec4 q;varying vec3 w;void main(){q=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse,nz;uniform float k;varying vec4 q;varying vec3 w;float n(vec2 p){return texture2D(nz,p).r-.5;}
      void main(){vec3 v=normalize(w-cameraPosition);float pud=smoothstep(-.16,.10,n(w.xz*.021)+.4*n(w.xz*.09)),ro=mix(.060,.012,pud);vec2 d=vec2(n(w.xz*vec2(1.7,.8)),n(w.xz*vec2(1.3,1.1)+.4))*mix(.05,.014,pud),u=q.xy/q.w+d;vec3 c=vec3(0.);
      for(int i=0;i<7;i++){float t=(float(i)-3.)/3.;c+=min(texture2D(tDiffuse,clamp(u+vec2(t*ro*.10,t*ro),.002,.998)).rgb,vec3(4.));}
      float F=.05+.95*pow(1.-abs(v.y),3.2);gl_FragColor=vec4(c/7.,k*clamp(F*mix(.62,1.25,pud),0.,.86));}` };
  SPE = new Reflector(new THREE.PlaneGeometry(HALF * 2 - .06, c - a), { textureWidth: 768, textureHeight: 576, multisample: 0, clipBias: .003, shader: sh });
  const m = SPE.material; m.uniforms.nz = skyU.nz; m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4; SPE.rotation.x = -PI / 2; SPE.position.set(roadX((a + c) / 2) + OFF, .04, -(a + c) / 2); SPE.renderOrder = 1; SPE.visible = false; scene.add(SPE); SPE.userData.r = [a, c];
  const dis = SPE.onBeforeRender; let n = 0; SPE.onBeforeRender = function (...q) { if (n++ % 2 === 0 || shotT < .1) dis.apply(this, q); }; // metà dei fotogrammi basta: il riflesso resta agganciato alla strada
}

// i fari: due fasci che schiariscono davvero l'asfalto davanti all'auto, seguendone le pendenze
const FARI = { k: { value: 0 }, g: null, m: null, al: [], N: 16, L: 44 };
function makeFari() {
  const F = FARI, pos = [], xs = [], idx = []; for (let i = 0; i <= F.N; i++) { const s = F.L * (i / F.N) ** 1.5, W = 1.7 + s * .24; for (const e of [-1, 1]) { pos.push(0, 0, 0); xs.push(e * W, s); } if (i < F.N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  F.g = new THREE.BufferGeometry(); F.g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); F.g.setAttribute('xs', new THREE.Float32BufferAttribute(xs, 2)); F.g.setIndex(idx);
  const mt = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, uniforms: { k: F.k }, vertexShader: 'attribute vec2 xs;varying vec2 q;void main(){q=xs;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 q;uniform float k;float b(float x,float w){return exp(-x*x/(w*w));}void main(){float s=q.y,w=.55+s*.085,f=smoothstep(0.,3.2,s)/(1.+pow(s/13.,2.))*smoothstep(44.,24.,s);float i=(b(q.x+.67+s*.012,w)+b(q.x-.67-s*.035,w)*1.1+.22*b(q.x,1.+s*.16))*f;gl_FragColor=vec4(vec3(1.,.93,.80)*i*k,1.);}' });
  F.m = new THREE.Mesh(F.g, mt); F.m.frustumCulled = false; F.m.renderOrder = 3; F.m.visible = false; scene.add(F.m);
  const c = mkC(128, 128), x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,250,236,1)'); q.addColorStop(.10, 'rgba(255,240,210,.55)'); q.addColorStop(.35, 'rgba(255,226,180,.13)'); q.addColorStop(1, 'rgba(255,220,170,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  for (const s of [-1, 1]) { const a = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); a.position.set(s * .672, .70, -2.06); a.visible = false; car.add(a); F.al.push(a); }
}
const _fw = new THREE.Vector3(), _fc = new THREE.Vector3();
function realismo() { // ogni fotogramma, dopo la luce
  const d = S.d, q = inCity(d), ct = q ? ss(q.b - 30, q.b + 10, d) * (1 - ss(q.c - 10, q.c + 30, d)) : 0, al = alpK(d), e = max(EVE.value * .8, NIGHT.value), lum = (1 - e * .93) * (1 - RAIN.value * .45);
  RF.c.value.set(car.position.x - LANE * (1 - ct) - S.lane, car.position.y, lerp(lerp(24, 46, al), HALF + WALK, ct), lerp(9, 40, al)); RF.k.value.set(ct, S.inT, e, 0); RF.tun.value.set(TUN[0], car.position.y); if (S.inT > 0) RF.c.value.x = lerp(RF.c.value.x, roadX(d) + 8.9, S.inT);
  RF.col.value.setRGB(.085, .115, .050).lerp(c1.setRGB(.15, .16, .15), al).lerp(c1.setRGB(.52, .47, .39), ct).multiplyScalar(lum);
  const sp = SPE.userData.r, on = !S.low && prK > .95 && RAIN.value > .03 && camera.position.y > .1 && -camera.position.z > sp[0] - 90 && -camera.position.z < sp[1] + 30; SPE.visible = on; SPE.material.uniforms.k.value = RAIN.value; WETK.value = RAIN.value * (on ? .28 : 1);
  const acc = ss(.4, 1.9, CM.led.emissiveIntensity), F = FARI, k = car.visible && !(S.fin >= FT.un) && !(S.so >= 0 && S.v < .1 && ntOn()) ? acc * max(e, S.inT * .35, RAIN.value * .5) : 0; F.m.visible = k > .02; F.k.value = k * (S.low ? 1.3 : lerp(3.0, 1.15, max(ct, RAIN.value))); headSpot.intensity *= lerp(.5, .20, max(ct, RAIN.value)); // sul selciato chiaro basta meno
  if (F.m.visible) { const A = F.g.attributes.position, yw = car.rotation.y, fx = -sin(yw), fz = -cos(yw), y0 = car.position.y - roadY(d), X = F.g.attributes.xs; for (let i = 0; i <= F.N; i++) { const s = X.getY(i * 2), w = X.getX(i * 2 + 1), cx = car.position.x + fx * (s + 2.05), cz = car.position.z + fz * (s + 2.05), y = roadY(-cz) + y0 + .035 + s * .0016; A.setXYZ(i * 2, cx + fz * w, y, cz - fx * w); A.setXYZ(i * 2 + 1, cx - fz * w, y, cz + fx * w); } A.needsUpdate = true; }
  car.updateMatrixWorld(true); _fw.set(0, 0, -1).transformDirection(car.matrixWorld); _fc.copy(camera.position).sub(car.position); const dist = _fc.length(), fr = max(0, _fc.normalize().dot(_fw)), g = k * ss(.12, .75, fr); for (const a of F.al) { a.visible = g > .02; a.material.opacity = g * .8; a.scale.setScalar(.55 + min(1.5, dist * .05)); }
}
