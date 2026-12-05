// Outils communs de la maquette 3D Eskale : textures procédurales, matériaux PBR, primitives, panneaux texte.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export { THREE };

let seed = 7;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const reseed = (s) => { seed = s; };
export const rr = (a, b) => a + (b - a) * rnd();
export const pick = (a) => a[Math.floor(rnd() * a.length)];

/* ---------- textures procédurales (une image = S mètres, UV en coordonnées monde) ---------- */
export function canvas(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); return c; }
export function ctex(c, srgb = true) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rgb = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
function jit([r, g, b], k) { const f = 1 + (rnd() - .5) * k; return rgb(r * f, g * f, b * f); }
function noise(g, w, h, n, a, sz = 2) { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? `rgba(0,0,0,${a * rnd()})` : `rgba(255,255,255,${a * rnd()})`; const s = sz * (0.5 + rnd()); g.fillRect(rnd() * w, rnd() * h, s, s); } }
function blotch(g, w, h, n, col, a, r0, r1) { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, r = rr(r0, r1); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }
function grain(g, x, y, w, h, base, k = .18, dir = "v") { // veinage de bois
  g.fillStyle = jit(base, .12); g.fillRect(x, y, w, h);
  const n = dir === "v" ? w / 2 : h / 2;
  for (let i = 0; i < n; i++) { g.strokeStyle = `rgba(${rnd() < .6 ? "40,20,5" : "255,235,200"},${rr(.03, k)})`; g.lineWidth = rr(.5, 2); g.beginPath();
    if (dir === "v") { let px = x + rnd() * w; g.moveTo(px, y); for (let yy = y; yy <= y + h; yy += 12) { px += rr(-1.2, 1.2); g.lineTo(px, yy); } }
    else { let py = y + rnd() * h; g.moveTo(x, py); for (let xx = x; xx <= x + w; xx += 12) { py += rr(-1.2, 1.2); g.lineTo(xx, py); } }
    g.stroke(); } }
const TX = {
  planks: (base) => [canvas(1024, 1024, (g, w, h) => { const pw = 92; for (let x = 0; x < w; x += pw) { let y = -rnd() * 400; while (y < h) { const L = rr(300, 700); grain(g, x, y, pw, L, base, .16, "v"); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x, y, pw, 2); y += L; } g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(x, 0, 2, h); } }), 2],
  tomettes: () => [canvas(1024, 1024, (g, w, h) => { g.fillStyle = "#6b4a3a"; g.fillRect(0, 0, w, h); const r = 46, dx = r * Math.sqrt(3), dy = r * 1.5;
    for (let row = -1; row * dy < h + r; row++) for (let col = -1; col * dx < w + r; col++) { const cx = col * dx + (row % 2 ? dx / 2 : 0), cy = row * dy; g.fillStyle = jit([168, 86, 58], .28); g.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; g.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3)); } g.fill(); }
    noise(g, w, h, 9000, .08, 3); blotch(g, w, h, 30, "60,30,20", .12, 30, 120); }), 2],
  terrazzo: () => [canvas(1024, 1024, (g, w, h) => { g.fillStyle = "#d9d8d3"; g.fillRect(0, 0, w, h); blotch(g, w, h, 40, "255,255,255", .25, 40, 160);
    for (let i = 0; i < 9000; i++) { g.fillStyle = pick(["#9b9a96", "#7d7b77", "#b9b3a8", "#4c4b49", "#c8c2b5", "#a7a19a"]); g.beginPath(); g.ellipse(rnd() * w, rnd() * h, rr(1, 5), rr(1, 4), rnd() * 3, 0, 7); g.fill(); }
    g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 2; for (let x = 0; x <= w; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }), 2],
  concrete: () => [canvas(1024, 1024, (g, w, h) => { g.fillStyle = "#c9c6c0"; g.fillRect(0, 0, w, h); blotch(g, w, h, 80, "120,115,105", .07, 40, 200); blotch(g, w, h, 60, "255,255,255", .1, 30, 160); noise(g, w, h, 20000, .05, 2);
    g.strokeStyle = "rgba(0,0,0,.12)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 1); g.lineTo(w, 1); g.moveTo(1, 0); g.lineTo(1, h); g.stroke(); }), 6],
  asphalt: () => [canvas(1024, 1024, (g, w, h) => { g.fillStyle = "#3b3c3e"; g.fillRect(0, 0, w, h); noise(g, w, h, 60000, .25, 2); blotch(g, w, h, 30, "20,20,22", .25, 50, 220); blotch(g, w, h, 20, "120,120,120", .08, 50, 200); }), 6],
  pavers: () => [canvas(1024, 1024, (g, w, h) => { g.fillStyle = "#57585a"; g.fillRect(0, 0, w, h); const bh = 102; for (let y = 0; y < h; y += bh) { let x = -rnd() * 150; while (x < w) { const bw = rr(120, 190); g.fillStyle = jit([150, 148, 143], .14); g.fillRect(x + 3, y + 3, bw - 6, bh - 6); x += bw; } } noise(g, w, h, 30000, .12, 2); }), 2],
  limestone: () => [canvas(1024, 1024, (g, w, h) => { g.fillStyle = "#b9ad97"; g.fillRect(0, 0, w, h); const ch = 115; for (let y = 0; y < h; y += ch) { let x = -rnd() * 200; while (x < w) { const bw = rr(200, 330); g.fillStyle = jit([226, 216, 196], .06); g.fillRect(x + 2, y + 2, bw - 3, ch - 3); x += bw; } } blotch(g, w, h, 60, "120,105,80", .06, 30, 140); noise(g, w, h, 30000, .05, 2); }), 4],
  plaster: (base) => [canvas(512, 512, (g, w, h) => { g.fillStyle = rgb(...base); g.fillRect(0, 0, w, h); blotch(g, w, h, 40, "0,0,0", .025, 30, 120); noise(g, w, h, 12000, .035, 2); }), 2],
  wood: (base) => [canvas(512, 512, (g, w, h) => grain(g, 0, 0, w, h, base, .2, "h")), 1],
  rattan: () => [canvas(256, 256, (g, w, h) => { g.fillStyle = "#5a3a1c"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { const o = ((x + y) / 16) % 2; g.fillStyle = o ? "#d8b77c" : "#c79f5e"; g.fillRect(x + 2, y + 2, 12, 12); } }), .3],
  fabric: (base) => [canvas(256, 256, (g, w, h) => { g.fillStyle = rgb(...base); g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(0,0,0,${rr(.02, .08)})`; g.fillRect(0, y, w, 1); } for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(255,255,255,${rr(.01, .05)})`; g.fillRect(x, 0, 1, h); } }), .4],
  shutter: () => [canvas(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 16) { const gr = g.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, "#c6c9cc"); gr.addColorStop(.5, "#9ea2a6"); gr.addColorStop(1, "#6d7176"); g.fillStyle = gr; g.fillRect(0, y, w, 16); } noise(g, w, h, 3000, .08, 2); }), .5],
  snow: () => [canvas(512, 512, (g, w, h) => { g.fillStyle = "#e9eef4"; g.fillRect(0, 0, w, h); blotch(g, w, h, 50, "170,185,205", .18, 20, 90); noise(g, w, h, 8000, .06, 2); }), 2],
};
const texCache = {};
function T(name, ...args) { const k = name + args.join(); if (!texCache[k]) { const [c, S] = TX[name](...args); const t = ctex(c); texCache[k] = [t, S]; } return texCache[k]; }

/* ---------- matériaux ---------- */
export const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .8, metalness: 0 }, o));
function texmat(name, args, o = {}) { const [t, S] = T(name, ...args); const m = new THREE.MeshStandardMaterial(Object.assign({ map: t, roughness: .8, metalness: 0, bumpMap: t, bumpScale: 1.2 }, o)); m.userData.S = S; return m; }
export const MAT = {};
export function initMats() {
  Object.assign(MAT, {
    oakFloor: texmat("planks", [[176, 128, 84]], { roughness: .5 }),
    darkFloor: texmat("planks", [[110, 72, 44]], { roughness: .55 }),
    tomettes: texmat("tomettes", [], { roughness: .62 }),
    terrazzo: texmat("terrazzo", [], { roughness: .32, bumpScale: .3 }),
    concrete: texmat("concrete", [], { roughness: .38, bumpScale: .3 }),
    asphalt: texmat("asphalt", [], { roughness: .92, bumpScale: 2 }),
    pavers: texmat("pavers", [], { roughness: .85, bumpScale: 2 }),
    limestone: texmat("limestone", [], { roughness: .9, bumpScale: 2 }),
    plasterCream: texmat("plaster", [[232, 220, 196]], { roughness: .95, bumpScale: .4 }),
    plasterWhite: texmat("plaster", [[236, 236, 232]], { roughness: .92, bumpScale: .3 }),
    plasterGrey: texmat("plaster", [[196, 192, 184]], { roughness: .95, bumpScale: .4 }),
    render: texmat("plaster", [[214, 204, 186]], { roughness: .95, bumpScale: .6 }),
    walnut: texmat("wood", [[92, 52, 28]], { roughness: .45 }),
    mahogany: texmat("wood", [[74, 34, 22]], { roughness: .4 }),
    oak: texmat("wood", [[190, 146, 98]], { roughness: .5 }),
    oakLight: texmat("wood", [[206, 170, 122]], { roughness: .55 }),
    rattan: texmat("rattan", [], { roughness: .7, bumpScale: 2 }),
    fabricGrey: texmat("fabric", [[86, 90, 98]], { roughness: .95 }),
    fabricDark: texmat("fabric", [[52, 56, 64]], { roughness: .95 }),
    leatherRed: std(0x6b1f22, { roughness: .45 }),
    shutter: texmat("shutter", [], { metalness: .6, roughness: .45, bumpScale: 3 }),
    snow: texmat("snow", [], { roughness: .9, bumpScale: 1.5 }),
    zinc: std(0x8f979e, { metalness: .85, roughness: .32 }),
    chrome: std(0xe8eaec, { metalness: 1, roughness: .12 }),
    steel: std(0x9ba1a7, { metalness: .9, roughness: .35 }),
    alu: std(0x3c4046, { metalness: .7, roughness: .4 }),
    aluLight: std(0xb8bcc0, { metalness: .8, roughness: .35 }),
    iron: std(0x1c1d1f, { metalness: .6, roughness: .55 }),
    marble: std(0xeeeae2, { roughness: .2 }),
    blackGlossy: std(0x101114, { roughness: .2 }),
    white: std(0xf3f3f1, { roughness: .5 }),
    whiteGloss: std(0xf6f6f4, { roughness: .25 }),
    greyDark: std(0x2b2e33, { roughness: .6 }),
    zincRoof: std(0x6d7a86, { metalness: .6, roughness: .5 }),
    shutterBlue: std(0x8e9aa3, { roughness: .7 }),
    burgundy: std(0x5e1b22, { roughness: .85 }),
    rubber: std(0x18191b, { roughness: .9 }),
    soil: std(0x3a2a1e, { roughness: 1 }),
    leaf: std(0x3f6b34, { roughness: .7, side: THREE.DoubleSide }),
    leafDark: std(0x2d5229, { roughness: .7, side: THREE.DoubleSide }),
    bark: std(0x4a3d33, { roughness: .95 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xcfe2e8, metalness: 0, roughness: .03, transparent: true, opacity: .1, envMapIntensity: 1.3, side: THREE.DoubleSide, depthWrite: false }),
    glassDark: new THREE.MeshPhysicalMaterial({ color: 0x1b2430, metalness: .2, roughness: .05, transparent: true, opacity: .75, envMapIntensity: 2 }),
    glassFrosted: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .6, transparent: true, opacity: .55, depthWrite: false }),
    mirror: std(0xb9c2c8, { metalness: 1, roughness: .06 }),
  });
}
export const glow = (color, intensity = 2, base = 0x111111) => new THREE.MeshStandardMaterial({ color: base, emissive: color, emissiveIntensity: intensity, roughness: .6 });

/* ---------- primitives (y = base de l'objet) ---------- */
export function wuv(geo, s = 1) { const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv; if (!uv) return geo;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v;
    if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); } uv.setXY(i, u / s, v / s); }
  uv.needsUpdate = true; return geo; }
export function mesh(par, geo, mat, x = 0, y = 0, z = 0, o = {}) {
  if (mat && mat.userData && mat.userData.S && !o.nouv) { geo.translate(o.ox || 0, 0, o.oz || 0); wuv(geo, mat.userData.S); geo.translate(-(o.ox || 0), 0, -(o.oz || 0)); }
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz;
  m.castShadow = o.cs ?? !(mat && mat.transparent); m.receiveShadow = o.rs ?? true; par.add(m); return m; }
export function box(par, w, h, d, mat, x = 0, y = 0, z = 0, o = {}) { const g = o.r ? new RoundedBoxGeometry(w, h, d, o.seg || 3, o.r) : new THREE.BoxGeometry(w, h, d); return mesh(par, g, mat, x, y + h / 2, z, o); }
export function cyl(par, rt, rb, h, mat, x = 0, y = 0, z = 0, o = {}) { return mesh(par, new THREE.CylinderGeometry(rt, rb, h, o.seg || 24, 1, !!o.open), mat, x, y + h / 2, z, o); }
export function sph(par, r, mat, x = 0, y = 0, z = 0, o = {}) { const m = mesh(par, new THREE.SphereGeometry(r, o.seg || 24, o.seg2 || 16, 0, Math.PI * 2, 0, o.theta || Math.PI), mat, x, y, z, o); if (o.s) m.scale.set(...o.s); return m; }
export function group(par, x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; par.add(g); return g; }
export function tube(par, pts, r, mat, o = {}) { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", o.t ?? .5); return mesh(par, new THREE.TubeGeometry(c, o.seg || 24, r, o.rs || 8, false), mat, 0, 0, 0, { nouv: true }); }

/* ---------- panneaux texte / écrans ---------- */
export function panel(par, w, h, draw, x, y, z, o = {}) { // plan dessiné par canvas ; y = base
  const ppm = o.ppm || 256, c = canvas(Math.round(w * ppm), Math.round(h * ppm), (g, W, H) => draw(g, W, H)); const t = ctex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const mat = o.emissive ? new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: o.emissive, roughness: .3, map: t })
    : new THREE.MeshStandardMaterial({ map: t, roughness: o.rough ?? .7, transparent: !!o.alpha, alphaTest: o.alpha ? .05 : 0 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y + h / 2, z); m.rotation.y = o.ry || 0; m.receiveShadow = !o.emissive; par.add(m); return m; }
export const FONT = "Inter, 'Plus Jakarta Sans', system-ui, sans-serif";
export function text(g, s, x, y, px, col, w = 600, align = "left", ls = 0) { g.font = `${w} ${px}px ${FONT}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = "alphabetic"; if ("letterSpacing" in g) g.letterSpacing = ls + "px"; g.fillText(s, x, y); if ("letterSpacing" in g) g.letterSpacing = "0px"; }
export function wordmark(g, cx, y, px, col = "#fff", dot = "#16A3A3") { g.font = `800 ${px}px ${FONT}`; if ("letterSpacing" in g) g.letterSpacing = (-px * .035) + "px"; const w = g.measureText("eskale").width, x = cx - (w + px * .26) / 2; g.textAlign = "left"; g.fillStyle = col; g.fillText("eskale", x, y); if ("letterSpacing" in g) g.letterSpacing = "0px"; g.beginPath(); g.arc(x + w + px * .14, y - px * .085, px * .1, 0, 7); g.fillStyle = dot; g.fill(); }
export function departures(rows, title = "Prochains départs") { return (g, W, H) => { const s = H / 300; g.fillStyle = "#06122b"; g.fillRect(0, 0, W, H); g.fillStyle = "#0c2350"; g.fillRect(0, 0, W, 54 * s);
  text(g, title, 18 * s, 37 * s, 26 * s, "#ffffff", 700); text(g, "21:47", W - 18 * s, 37 * s, 24 * s, "#9fc3ff", 600, "right");
  rows.forEach((r, i) => { const y = 92 * s + i * 48 * s; g.fillStyle = r[3] || "#16A3A3"; g.fillRect(18 * s, y - 26 * s, 64 * s, 34 * s); text(g, r[0], 50 * s, y - 2 * s, 20 * s, "#fff", 800, "center"); text(g, r[1], 96 * s, y - 2 * s, 23 * s, "#e8eefc", 600); text(g, r[2], W - 18 * s, y - 2 * s, 24 * s, r[4] || "#ffd166", 800, "right"); g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(18 * s, y + 14 * s, W - 36 * s, 1.5 * s); }); }; }
