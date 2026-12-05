// Mobilier et objets réutilisables (dimensions réelles, en mètres)
import { THREE, MAT, std, glow, box, cyl, sph, group, mesh, tube, panel, text, rnd, rr, pick, departures } from "./core.js";

export function bistroTable(par, x, z, o = {}) { const g = group(par, x, 0, z);
  cyl(g, .3, .3, .025, o.top || MAT.marble, 0, .72, 0, { seg: 32 }); cyl(g, .31, .31, .012, MAT.chrome, 0, .712, 0, { seg: 32 });
  cyl(g, .03, .035, .7, MAT.iron, 0, .02, 0, { seg: 12 }); cyl(g, .22, .24, .03, MAT.iron, 0, 0, 0, { seg: 24 }); return g; }
export function rattanChair(par, x, z, ry = 0) { const g = group(par, x, 0, z, ry);
  cyl(g, .21, .21, .04, MAT.rattan, 0, .44, 0, { seg: 20 });
  [[-.16, -.15], [.16, -.15], [-.16, .15], [.16, .15]].forEach(([a, b]) => tube(g, [[a, 0, b], [a * 1.05, .22, b * 1.02], [a, .44, b]], .014, MAT.walnut, { seg: 6, rs: 6 }));
  tube(g, [[-.2, .46, -.12], [-.22, .7, -.2], [0, .86, -.26], [.22, .7, -.2], [.2, .46, -.12]], .016, MAT.walnut, { seg: 20, rs: 6 });
  const back = mesh(g, new THREE.CylinderGeometry(.22, .21, .26, 20, 1, true, Math.PI * .7, Math.PI * .6), MAT.rattan, 0, .64, -.02, { nouv: true }); back.material = MAT.rattan; back.geometry.scale(1, 1, .9); return g; }
export function stool(par, x, z) { const g = group(par, x, 0, z); cyl(g, .18, .18, .05, MAT.leatherRed, 0, .74, 0); cyl(g, .025, .025, .74, MAT.chrome, 0, 0, 0, { seg: 10 }); cyl(g, .2, .2, .02, MAT.chrome, 0, .25, 0, { open: true }); cyl(g, .2, .22, .02, MAT.chrome, 0, 0, 0); return g; }
export function pendant(par, x, y, z, col = 0xffb35c, kind = "dome", light = true) { const g = group(par, x, y, z);
  cyl(g, .004, .004, 0.9, MAT.iron, 0, 0, 0, { seg: 6, cs: false });
  if (kind === "dome") { const shade = new THREE.Mesh(new THREE.SphereGeometry(.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std(0xc98a3a, { roughness: .3, metalness: .1, emissive: 0xff9a3c, emissiveIntensity: .9, side: THREE.DoubleSide, transparent: true, opacity: .95 })); g.add(shade);
    sph(g, .07, glow(col, 6), 0, -.02, 0, { cs: false }); }
  if (kind === "globe") sph(g, .15, glow(col, 3, 0xffffff), 0, -.12, 0, { cs: false });
  if (kind === "linear") { box(g, 1.6, .05, .08, MAT.greyDark, 0, -.05, 0, { cs: false }); box(g, 1.56, .01, .06, glow(0xfff4e0, 4), 0, -.06, 0, { cs: false }); }
  if (light) { const L = new THREE.PointLight(col, kind === "linear" ? 5 : 3.2, 6, 1.6); L.position.set(0, -.25, 0); g.add(L); }
  return g; }
export function bottles(par, x0, y, z, w, n = 18) { for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * w / n + rr(-.01, .01), h = rr(.24, .34), c = pick([0x2f4a1d, 0x5b2a12, 0x6a1a2a, 0xd9c48a, 0x1d3550, 0x7a5a20, 0xcfd8d0]);
  const g = group(par, x, y, z); cyl(g, .035, .035, h * .68, std(c, { roughness: .08, metalness: .1, transparent: true, opacity: .88 }), 0, 0, 0, { seg: 12 }); cyl(g, .012, .03, h * .32, std(c, { roughness: .08, transparent: true, opacity: .88 }), 0, h * .68, 0, { seg: 10 }); if (rnd() < .6) box(g, .05, .06, .002, std(0xefe6d2), 0, h * .25, .036, { cs: false }); } }
export function cups(par, x0, y, z, n) { for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) cyl(par, .04, .032, .06, MAT.whiteGloss, x0 + i * .1, y + k * .062, z, { seg: 14 }); }
export function espresso(par, x, y, z, ry = 0) { const g = group(par, x, y, z, ry); box(g, .82, .44, .52, MAT.chrome, 0, .02, 0, { r: .04 }); box(g, .8, .03, .5, MAT.steel, 0, 0, 0); box(g, .7, .04, .2, MAT.greyDark, 0, .2, .3);
  [-.2, .05, .28].forEach((gx) => { cyl(g, .03, .03, .08, MAT.chrome, gx, .3, .28, { seg: 12 }); tube(g, [[gx, .38, .25], [gx, .42, .38]], .012, MAT.blackGlossy, { seg: 4 }); });
  cups(g, -.3, .46, -.1, 6); box(g, .82, .02, .52, std(0xb33a1e, { roughness: .4 }), 0, .44, 0); return g; }
export function cakeDome(par, x, y, z) { const g = group(par, x, y, z); cyl(g, .16, .16, .015, MAT.chrome, 0, 0, 0, { seg: 24 }); cyl(g, .015, .015, .15, MAT.chrome, 0, .015, 0);
  cyl(g, .18, .18, .01, MAT.whiteGloss, 0, .16, 0, { seg: 24 }); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; sph(g, .045, std(0xc98a43, { roughness: .6 }), Math.cos(a) * .1, .2, Math.sin(a) * .1, { s: [1.3, .7, 1] }); }
  sph(g, .19, MAT.glass, 0, .17, 0, { theta: Math.PI / 2 }); return g; }
export function pastryCase(par, x, y, z, w = 1.1) { const g = group(par, x, y, z); box(g, w, .5, .55, MAT.glass, 0, .02, 0, { cs: false }); box(g, w, .02, .55, MAT.steel, 0, 0, 0);
  [.06, .28].forEach((sy) => { box(g, w - .06, .01, .5, MAT.glass, 0, sy, 0, { cs: false }); for (let i = 0; i < 9; i++) sph(g, .045, std(pick([0xd09a52, 0xb57a3a, 0xe3c088, 0x7a3b22]), { roughness: .55 }), -w / 2 + .08 + i * (w - .16) / 8, sy + .04, rr(-.12, .12), { s: [1.4, .65, 1] }); });
  box(g, w - .04, .015, .05, glow(0xfff2d6, 3), 0, .49, 0, { cs: false }); const L = new THREE.PointLight(0xfff0d0, .6, 1.4); L.position.set(0, .4, 0); g.add(L); return g; }
export function frame(par, x, y, z, w, h, ry = 0, draw) { const g = group(par, x, y, z, ry); box(g, w + .06, h + .06, .03, MAT.walnut, 0, 0, 0); panel(g, w, h, draw || ((c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#c9b48c"); gr.addColorStop(.5, "#7d8a7a"); gr.addColorStop(1, "#4f5b6b"); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(W * .1, H * .55, W * .8, H * .08); }), 0, .03, .017, { ppm: 128 }); return g; }
export function plant(par, x, z, o = {}) { const g = group(par, x, o.y || 0, z), h = o.h || 1.6, ph = o.pot || .5;
  cyl(g, o.pr || .26, (o.pr || .26) * .8, ph, o.potMat || std(0x2c2f33, { roughness: .6 }), 0, 0, 0, { seg: 24 }); cyl(g, (o.pr || .26) * .95, (o.pr || .26) * .95, .02, MAT.soil, 0, ph - .03, 0);
  const n = o.leaves || 26; for (let i = 0; i < n; i++) { const a = rnd() * 6.28, el = rr(.25, 1.1), len = rr(.45, .8) * h / 1.6;
    const lf = new THREE.Mesh(new THREE.PlaneGeometry(.16, len, 1, 4), rnd() < .5 ? MAT.leaf : MAT.leafDark); const p = lf.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const yy = p.getY(k) / len + .5; p.setZ(k, -yy * yy * .25); p.setX(k, p.getX(k) * Math.sin(Math.PI * Math.min(1, yy * 1.1 + .05))); } lf.geometry.translate(0, len / 2, 0); lf.geometry.computeVertexNormals();
    lf.position.set(0, ph + rr(.05, h * .5), 0); lf.rotation.set(0, a, 0); lf.rotateX(-el); lf.castShadow = true; g.add(lf); } return g; }
export function tree(par, x, z, o = {}) { const g = group(par, x, 0, z), h = o.h || 6; cyl(g, .12, .2, h * .45, MAT.bark, 0, 0, 0, { seg: 10 });
  const br = (p, dir, len, r, d) => { const e = p.clone().add(dir.clone().multiplyScalar(len)); tube(g, [[p.x, p.y, p.z], [(p.x + e.x) / 2 + rr(-.1, .1), (p.y + e.y) / 2, (p.z + e.z) / 2 + rr(-.1, .1)], [e.x, e.y, e.z]], r, MAT.bark, { seg: 4, rs: 5 });
    if (d > 0) for (let i = 0; i < (d > 2 ? 3 : 2); i++) { const nd = dir.clone().add(new THREE.Vector3(rr(-.7, .7), rr(.1, .6), rr(-.7, .7))).normalize(); br(e, nd, len * .72, r * .62, d - 1); }
    else if (o.leaves) sph(g, rr(.5, .8), pick([MAT.leaf, MAT.leafDark]), e.x, e.y, e.z, { seg: 8, seg2: 6 }); };
  for (let i = 0; i < 4; i++) br(new THREE.Vector3(0, h * .42, 0), new THREE.Vector3(rr(-.6, .6), 1, rr(-.6, .6)).normalize(), h * .28, .09, o.depth ?? 3);
  if (o.grate) box(g, 1.2, .02, 1.2, MAT.iron, 0, 0, 0); return g; }
export function streetLight(par, x, z, ry = 0, col = 0xffc98a, style = "classic") { const g = group(par, x, 0, z, ry);
  if (style === "classic") { cyl(g, .06, .1, 4.2, std(0x2a2f2c, { metalness: .5, roughness: .5 }), 0, 0, 0, { seg: 12 }); tube(g, [[0, 4.1, 0], [0, 4.5, .3], [0, 4.4, .8]], .04, std(0x2a2f2c, { metalness: .5, roughness: .5 }), { seg: 10 });
    cyl(g, .12, .2, .3, std(0x2a2f2c, { metalness: .5 }), 0, 4.05, .85); sph(g, .1, glow(col, 8, 0xffffff), 0, 4.12, .85, { cs: false }); }
  else { cyl(g, .07, .09, 6, MAT.aluLight, 0, 0, 0, { seg: 12 }); box(g, .2, .06, .9, MAT.aluLight, 0, 6, .4); box(g, .16, .01, .7, glow(col, 6), 0, 5.99, .45, { cs: false }); }
  const S = new THREE.SpotLight(col, style === "classic" ? 40 : 60, 16, .95, .6, 1.6); S.position.set(0, style === "classic" ? 4.1 : 5.95, style === "classic" ? .85 : .45); S.target.position.set(0, 0, 1.2); g.add(S, S.target); return g; }
export function busShelter(par, x, z, ry, o = {}) { const g = group(par, x, 0, z, ry), w = o.w || 3.6;
  [-w / 2, w / 2].forEach((px) => box(g, .08, 2.5, .08, MAT.alu, px, 0, -.6)); box(g, w + .3, .1, 1.5, MAT.alu, 0, 2.5, -.1); box(g, w + .2, .02, 1.4, MAT.glassFrosted, 0, 2.48, -.1, { cs: false });
  box(g, w, 2.2, .02, MAT.glass, 0, .2, -.65, { cs: false }); box(g, .02, 2.2, 1.1, MAT.glass, -w / 2, .2, -.1, { cs: false });
  box(g, 2, .06, .4, MAT.oak, -.2, .48, -.42); [-1, .6].forEach((px) => box(g, .06, .46, .3, MAT.alu, px, 0, -.42));
  const ad = group(g, w / 2 - .02, 0, -.1, -Math.PI / 2); box(ad, 1.3, 2, .12, MAT.alu, 0, .2, 0); panel(ad, 1.18, 1.8, o.ad || ((c, W, H) => { c.fillStyle = "#14294B"; c.fillRect(0, 0, W, H); text(c, "Horaires", W * .08, H * .1, H * .05, "#fff", 700);
    for (let i = 0; i < 12; i++) { c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(W * .08, H * .15 + i * H * .055, W * .84, H * .03); } }), 0, .3, .065, { emissive: 1.1, ppm: 160 });
  if (o.sign) { const pole = group(g, -w / 2 - .6, 0, .5); cyl(pole, .04, .04, 3, MAT.alu, 0, 0, 0, { seg: 10 }); const s = group(pole, 0, 2.5, 0, -ry); panel(s, .5, .5, (c, W, H) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H); c.fillStyle = "#14294B"; c.fillRect(W * .04, H * .04, W * .92, H * .92); text(c, "ARRÊT", W / 2, H * .38, H * .17, "#fff", 800, "center"); c.fillStyle = "#16A3A3"; c.fillRect(W * .2, H * .5, W * .6, H * .3); text(c, o.sign, W / 2, H * .72, H * .2, "#fff", 800, "center"); }, 0, 0, .03, { ppm: 256 }); }
  return g; }
export function bus(par, x, z, ry, o = {}) { const g = group(par, x, 0, z, ry), L = o.len || 12;
  const bodyM = std(o.col || 0xf2f3f5, { roughness: .3, metalness: .1 }); box(g, 2.5, 2.6, L, bodyM, 0, .35, 0, { r: .18 });
  box(g, 2.52, 1.05, L - 1, MAT.glassDark, 0, 1.5, .2, { cs: false }); box(g, 2.3, 1.4, .05, MAT.glassDark, 0, 1.25, L / 2 - .02, { cs: false });
  box(g, 2.54, .22, L - .4, std(o.stripe || 0x16A3A3, { roughness: .35 }), 0, .55, 0); box(g, 2.2, .3, .04, glow(0xffb020, 2.5), 0, 2.55, L / 2 + .01, { cs: false });
  panel(g, 2, .26, (c, W, H) => { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); text(c, o.dest || "59  Carros", W / 2, H * .78, H * .7, "#ffb020", 700, "center"); }, 0, 2.43, L / 2 + .03, { emissive: 2.2 });
  [[-1.0, L / 2 - 2.5], [1.0, L / 2 - 2.5], [-1.0, -L / 2 + 2.6], [1.0, -L / 2 + 2.6]].forEach(([wx, wz]) => cyl(g, .5, .5, .3, MAT.rubber, wx * 1.16, .5, wz, { rz: Math.PI / 2, seg: 20 }).position.y = .5);
  [-.8, .8].forEach((hx) => box(g, .35, .15, .04, glow(0xfff6e0, 4), hx, .7, L / 2 + .01, { cs: false })); [-.95, .95].forEach((hx) => box(g, .2, .3, .04, glow(0xff2a2a, 3), hx, .8, -L / 2 - .01, { cs: false }));
  box(g, .02, 2.1, 1.2, MAT.glassDark, 1.26, .4, L / 2 - 1.6, { cs: false }); box(g, .02, 2.1, 1.2, MAT.glassDark, 1.26, .4, -.5, { cs: false }); return g; }
export function tram(par, x, z, ry, o = {}) { const g = group(par, x, 0, z, ry), n = o.n || 3, seg = 9.5;
  for (let i = 0; i < n; i++) { const s = group(g, 0, 0, (i - (n - 1) / 2) * (seg + .4)); box(s, 2.65, 3.1, seg, std(0xf4f5f6, { roughness: .25, metalness: .1 }), 0, .35, 0, { r: .25 });
    box(s, 2.67, 1.3, seg - .8, MAT.glassDark, 0, 1.45, 0, { cs: false }); box(s, 2.68, .12, seg - .2, std(0x16A3A3, { roughness: .3 }), 0, 1.25, 0); box(s, 2.68, .4, seg - .2, std(0x14294B, { roughness: .3 }), 0, .4, 0);
    [-2.2, 2.2].forEach((dz) => box(s, 2.7, 2.2, 1.3, MAT.glassDark, 0, .45, dz, { cs: false }));
    const win = group(s, 0, 2.2, 0); for (let k = -3; k <= 3; k++) { const L = new THREE.Mesh(new THREE.BoxGeometry(2.4, .02, .8), glow(0xfff1d8, 1.2)); L.position.set(0, .4, k * 1.25); win.add(L); } }
  const nose = (n - 1) / 2 * (seg + .4) + seg / 2; box(g, 2.2, .28, .05, glow(0xffffff, 3), 0, 3.05, nose + .01, { cs: false }); panel(g, 1.9, .28, (c, W, H) => { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); text(c, o.dest || "L2  Aéroport", W / 2, H * .78, H * .68, "#ffb020", 700, "center"); }, 0, 2.75, nose + .03, { emissive: 2.2 });
  [-.8, .8].forEach((hx) => box(g, .3, .12, .04, glow(0xfff6e0, 4), hx, .8, nose + .01, { cs: false })); box(g, .8, .5, 1.5, MAT.greyDark, 0, 3.45, 0); return g; }
export function car(par, x, z, ry, col = 0x5a6470, snow = false) { const g = group(par, x, 0, z, ry); const b = std(col, { roughness: .25, metalness: .4 });
  box(g, 1.8, .75, 4.3, b, 0, .3, 0, { r: .2 }); box(g, 1.6, .6, 2.3, b, 0, .95, -.25, { r: .2 }); box(g, 1.62, .45, 2.1, MAT.glassDark, 0, 1.02, -.25, { r: .15, cs: false });
  [[-.85, 1.35], [.85, 1.35], [-.85, -1.35], [.85, -1.35]].forEach(([wx, wz]) => cyl(g, .33, .33, .22, MAT.rubber, wx, .33, wz, { rz: Math.PI / 2, seg: 18 }).position.y = .33);
  [-.6, .6].forEach((hx) => box(g, .3, .1, .03, glow(0xff2020, 1.5), hx, .85, -2.16, { cs: false }));
  if (snow) box(g, 1.5, .08, 2.1, MAT.snow, 0, 1.55, -.25, { r: .04 }); return g; }
export function beamSeats(par, x, z, ry, n = 4, mat = MAT.fabricGrey) { const g = group(par, x, 0, z, ry); box(g, n * .56, .05, .08, MAT.alu, 0, .38, -.05); [-(n * .56) / 2 + .1, (n * .56) / 2 - .1].forEach((lx) => { box(g, .06, .38, .5, MAT.alu, lx, 0, 0); });
  for (let i = 0; i < n; i++) { const sx = (i - (n - 1) / 2) * .56; box(g, .5, .07, .46, mat, sx, .42, .02, { r: .03 }); box(g, .5, .45, .06, mat, sx, .5, -.24, { r: .03, rx: -.12 }); if (i < n - 1) box(g, .05, .03, .4, MAT.alu, sx + .28, .62, 0); } return g; }
export function vending(par, x, z, ry) { const g = group(par, x, 0, z, ry); box(g, .95, 1.85, .85, MAT.greyDark, 0, 0, 0, { r: .03 });
  panel(g, .64, 1.3, (c, W, H) => { c.fillStyle = "#1b1d22"; c.fillRect(0, 0, W, H); for (let r = 0; r < 6; r++) for (let k = 0; k < 5; k++) { c.fillStyle = pick(["#e8b21c", "#d93b2b", "#2f6fd8", "#24a148", "#f07c1a", "#7b3fbf", "#e2e2e2"]); c.fillRect(8 + k * W / 5, 14 + r * H / 6, W / 5 - 16, H / 6 - 36); c.fillStyle = "#555"; c.fillRect(0, (r + 1) * H / 6 - 14, W, 4); } }, -.1, .45, .432, { emissive: 1.3, ppm: 200 });
  box(g, .66, 1.32, .01, MAT.glass, -.1, .44, .435, { cs: false }); box(g, .18, .4, .02, MAT.blackGlossy, .33, 1.1, .43); box(g, .5, .16, .02, MAT.blackGlossy, -.1, .15, .43); return g; }
export function fountain(par, x, z, ry) { const g = group(par, x, 0, z, ry); box(g, .32, 1.1, .32, MAT.whiteGloss, 0, 0, 0, { r: .03 }); cyl(g, .13, .13, .4, std(0xbfe3f5, { transparent: true, opacity: .55, roughness: .05 }), 0, 1.1, 0); box(g, .2, .04, .1, MAT.steel, 0, .8, .18); return g; }
export function screen(par, x, y, z, w, h, rows, ry = 0, title) { const g = group(par, x, y, z, ry); box(g, w + .05, h + .05, .05, MAT.blackGlossy, 0, 0, 0); panel(g, w, h, departures(rows, title), 0, .025, .027, { emissive: 1.25, ppm: Math.round(300 / h) }); const L = new THREE.RectAreaLight ? null : null; return g; }
export function lockers(par, x, z, ry, cols = 8, rows = 4, mat = MAT.oakLight) { const g = group(par, x, 0, z, ry), cw = .5, rh = .52; box(g, cols * cw + .04, rows * rh + .14, .55, MAT.greyDark, 0, 0, -.02);
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { const dx = (c - (cols - 1) / 2) * cw; box(g, cw - .02, rh - .02, .02, mat, dx, .1 + r * rh, .26); box(g, .06, .09, .015, r === 2 && c % 3 === 0 ? glow(0x22c55e, 1.5) : MAT.blackGlossy, dx + cw * .32, .1 + r * rh + rh * .45, .275, { cs: false }); }
  return g; }
export function laptop(par, x, y, z, ry = 0) { const g = group(par, x, y, z, ry); box(g, .32, .015, .22, MAT.aluLight, 0, 0, 0); const sc = group(g, 0, .015, -.11); sc.rotation.x = -.25; box(sc, .32, .21, .01, MAT.aluLight, 0, 0, 0); panel(sc, .3, .19, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#dfe9ff"); gr.addColorStop(1, "#8fb0ea"); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.fillRect(W * .1, H * .15, W * .5, H * .1); }, 0, .01, .006, { emissive: .9, ppm: 400 }); return g; }
export function deskLamp(par, x, y, z) { const g = group(par, x, y, z); cyl(g, .07, .08, .02, MAT.greyDark, 0, 0, 0); tube(g, [[0, 0, 0], [.05, .3, 0], [.18, .42, 0]], .008, MAT.greyDark, { seg: 8 }); cyl(g, .06, .03, .08, MAT.greyDark, .2, .36, 0, { open: true }); sph(g, .02, glow(0xfff1d6, 6), .2, .37, 0, { cs: false }); return g; }
export function bollard(par, x, z) { cyl(par, .07, .08, .9, std(0x2a2d31, { metalness: .5, roughness: .5 }), x, 0, z, { seg: 12 }); }
export function domeCam(par, x, y, z) { cyl(par, .08, .08, .03, MAT.white, x, y - .03, z); sph(par, .07, MAT.glassDark, x, y - .03, z, { theta: Math.PI / 2, rx: Math.PI }); }
export function ceilPanel(par, x, y, z, w = .6) { box(par, w, .02, w, glow(0xf4f7ff, 1.6, 0xffffff), x, y - .02, z, { cs: false }); }
export function radiator(par, x, y, z, ry, w = 1) { const g = group(par, x, y, z, ry); for (let i = 0; i < w / .06; i++) box(g, .04, .6, .08, MAT.white, -w / 2 + i * .06, 0, 0); return g; }
export function snowfall(par, area, n = 2500) { const geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = rr(area[0], area[2]); p[i * 3 + 1] = rr(0, 14); p[i * 3 + 2] = rr(area[1], area[3]); } geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const sp = canvas2(); const m = new THREE.PointsMaterial({ size: .06, map: sp, transparent: true, depthWrite: false, color: 0xffffff, opacity: .85 }); const pts = new THREE.Points(geo, m); par.add(pts);
  return (dt, t) => { for (let i = 0; i < n; i++) { p[i * 3 + 1] -= dt * (.55 + (i % 7) * .06); p[i * 3] += Math.sin(t * .6 + i) * dt * .12; if (p[i * 3 + 1] < 0) p[i * 3 + 1] = 14; } geo.attributes.position.needsUpdate = true; }; }
function canvas2() { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); }
// façade d'immeuble générique (fond de décor) : fenêtres, certaines allumées
export function backdropBuilding(par, x, z, w, h, d, ry = 0, o = {}) { const g = group(par, x, 0, z, ry); box(g, w, h, d, o.mat || MAT.limestone, 0, 0, 0);
  const cols = Math.floor(w / 1.6), floors = Math.floor((h - 1) / 3); for (let f = o.skip ?? 1; f < floors; f++) for (let c = 0; c < cols; c++) { const wx = -w / 2 + (c + .5) * w / cols, y = f * 3 + .9;
    const lit = rnd() < (o.lit ?? .3); box(g, .9, 1.6, .05, lit ? glow(pick([0xffcf8a, 0xffe2b0, 0xffd59a]), rr(.8, 1.6), 0x2a2018) : MAT.glassDark, wx, y, d / 2 + .01, { cs: false });
    if (o.shutters !== false) [-.62, .62].forEach((sx) => box(g, .32, 1.62, .04, MAT.shutterBlue, wx + sx, y, d / 2 + .03)); }
  if (o.roof !== false) mesh(g, new THREE.CylinderGeometry(.01, w * .75, 2, 4, 1).rotateY(Math.PI / 4).scale(1, 1, d / w), MAT.zincRoof, 0, h + 1, 0, { nouv: true });
  return g; }
