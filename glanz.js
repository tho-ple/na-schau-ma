// Zeichnet Karten mit Metallglanz. Ein WebGL-Kontext fuer alle; ohne WebGL flache Farben.
const FARBE = { haupt: [16, 14, 13], creme: [244, 234, 214], metall: [222, 164, 62] };
const VS = "attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}";
const FS = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec3 haupt,metal,creme;uniform vec2 tilt;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+7.)*.28+n(p*4.3+3.)*.17;}
vec3 foil(vec3 b,vec2 p){vec2 w=vec2(fbm(p*3.2),fbm(p*3.2+19.))-.5;float r=p.x*.55+p.y*.85+dot(tilt,vec2(1.1,.9))+w.x*.55+w.y*.3;
 float band=.5+.5*sin(r*9.5),spitze=pow(.5+.5*sin(r*9.5+.5),22.),korn=(h(floor(p*520.))-.5)*.10;
 vec3 c=mix(mix(b*b,b,.5)*.78,b*1.12,smoothstep(.05,.75,band));c=mix(c,mix(b,vec3(1.),.55)*1.12,smoothstep(.7,1.,band)*.6);return c*(1.+korn)+spitze*mix(b,vec3(1.),.7)*.65;}
void main(){vec3 k=texture2D(t,v).rgb,me=foil(metal,vec2(v.x*.686,v.y));gl_FragColor=vec4(k.r*haupt+k.g*(v.y>.89?me:creme)+k.b*me,1.);}`;
const B = 708, H = 1032, L = document.createElement("canvas"); L.width = B; L.height = H;
const g2 = L.getContext("webgl2", { antialias: false }), g = g2 || L.getContext("webgl", { antialias: false }), U = {}, bilder = new Map();
if (g) {
  const P = g.createProgram(); for (const [y, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(y); g.shaderSource(o, s); g.compileShader(o); g.attachShader(P, o); }
  g.linkProgram(P); g.useProgram(P); for (const x of ["haupt", "metal", "creme", "tilt"]) U[x] = g.getUniformLocation(P, x);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); const a = g.getAttribLocation(P, "a"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const f = q => q.map(x => x / 255); g.uniform3fv(U.haupt, f(FARBE.haupt)); g.uniform3fv(U.creme, f(FARBE.creme)); g.uniform3fv(U.metal, f(FARBE.metall));
}
// Kartenname in der Titelschrift der App; Gruen ist im Bild der Anteil Creme, Rot der Anteil Schwarz.
let NAMEN = {}; export const namen = n => { NAMEN = n; }, name = id => NAMEN[id] || "";
async function beschriften(m, t) {
  const c = document.createElement("canvas"), s = c.getContext("2d"); c.width = B; c.height = H; s.drawImage(m, 0, 0, B, H); s.fillStyle = "#f00"; s.fillRect(0, H * .9, B, H * .1);
  await document.fonts.load("84px Titel", t).catch(() => {}); s.fillStyle = "#0f0"; s.textAlign = "center"; s.textBaseline = "alphabetic"; s.font = "84px Titel, sans-serif"; s.fillText(t, B / 2, H * .962, B * .88); return c;
}
export function lade(id) {
  if (!bilder.has(id)) bilder.set(id, new Promise((ok, nein) => { const m = new Image(); m.onerror = () => { bilder.delete(id); nein(new Error("Bild fehlt")); }; m.onload = async () => {
    const o = { m: await beschriften(m, name(id)) }; if (g) { o.t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, o.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, o.m); for (const x of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, x, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g2 ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); if (g2) g.generateMipmap(g.TEXTURE_2D); }
    ok(o); }; m.src = `karten/${id}.png`; }));
  return bilder.get(id);
}
function male(o, x, y) {
  const c = o.cv, s = o.stift ||= c.getContext("2d"), w = c.width, h = c.height;
  if (g && !g.isContextLost()) { g.viewport(0, 0, w, h); g.bindTexture(g.TEXTURE_2D, o.b.t); g.uniform2f(U.tilt, x * .75, y * .75); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); s.drawImage(L, 0, H - h, w, h, 0, 0, w, h); return; }
  if (o.flach) return; o.flach = true; s.drawImage(o.b.m, 0, 0, w, h); const d = s.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const r = p[i] / 255, q = p[i + 1] / 255, z = p[i + 2] / 255; for (let j = 0; j < 3; j++) p[i + j] = r * FARBE.haupt[j] + q * FARBE.creme[j] + z * FARBE.metall[j]; } s.putImageData(d, 0, 0);
}
const aktiv = new Set(), ruhig = matchMedia("(prefers-reduced-motion:reduce)").matches, kl = v => Math.max(-1, Math.min(1, v)); let lage = null, mitte = null;
export async function karte(id, name, breite = 360) {
  const cv = document.createElement("canvas"); cv.className = "karte"; cv.width = Math.min(B, breite); cv.height = Math.round(cv.width * 86 / 59); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", name);
  const o = { cv, b: await lade(id), x: 0, y: 0, n: aktiv.size }; male(o, 0, 0); aktiv.add(o); return cv;
}
export function finger(cv) { const o = [...aktiv].find(q => q.cv === cv); cv.onpointerdown = cv.onpointermove = e => { const r = cv.getBoundingClientRect(); o.hand = [kl(((e.clientX - r.left) / r.width - .5) * 2), kl(((e.clientY - r.top) / r.height - .5) * 2)]; }; cv.onpointerup = cv.onpointerleave = cv.onpointercancel = () => { o.hand = null; }; o.kippt = true; }
export async function kippen() { // iPhone fragt einmal nach, darum nur aus einem Fingertipp aufrufen
  try { const D = self.DeviceOrientationEvent; if (!D || lage) return; if (D.requestPermission && await D.requestPermission() !== "granted") return; addEventListener("deviceorientation", e => { if (e.beta == null) return; mitte ||= [e.gamma, e.beta]; mitte[0] += (e.gamma - mitte[0]) * .004; mitte[1] += (e.beta - mitte[1]) * .004; lage = [kl((e.gamma - mitte[0]) / 28), kl((e.beta - mitte[1]) / 28)]; }); } catch {}
}
(function bild(z) { for (const o of aktiv) { if (!o.cv.isConnected) { if (o.da) aktiv.delete(o); continue; } o.da = true; const [tx, ty] = o.hand || lage || (ruhig ? [0, 0] : [Math.sin(z / 2600 + o.n * .7) * .45, Math.cos(z / 3300 + o.n) * .3]); if (ruhig && !o.hand && !lage && Math.abs(o.x) + Math.abs(o.y) < .001) continue; o.x += (tx - o.x) * .1; o.y += (ty - o.y) * .1; male(o, o.x, o.y); if (o.kippt) o.cv.style.transform = `rotateY(${o.x * 13}deg) rotateX(${-o.y * 13}deg)`; } requestAnimationFrame(bild); })(0);
