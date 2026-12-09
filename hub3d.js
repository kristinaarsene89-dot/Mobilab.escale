// =====================================================================================
//  Keolis Mobility Hub · moteur 3D interactif (three.js r160)
//  - 3 prototypes reconstruits en 3D : S café-tabac partenaire, M agence Keolis, L nouveau bâtiment
//  - personnages articulés (marche, assis, discussion, consultation d'écran, utilisation d'équipements)
//  - navigation sur grille (A* + lissage) : les trajectoires évitent murs, vitrages et mobilier
//  - zones numérotées, halos par catégorie, badges de destination, parcours, suivi caméra
//  Les visuels fournis sont des images 2D : les volumes sont reconstruits ici, ils ne sont pas extraits des images.
// =====================================================================================
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const CATS = { v: { name: "Voyageurs", color: 0x2f6bff, css: "#2f6bff" }, p: { name: "Conducteurs", color: 0x14c38e, css: "#14c38e" }, a: { name: "Agents d'escale", color: 0xf5a524, css: "#f5a524" } };

/* ---------------- matériaux et textures ---------------- */
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .8, metalness: 0 }, o));
function tex(w, h, draw, rep) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
let S0 = 11; const R = () => (S0 = (S0 * 16807) % 2147483647) / 2147483647;
function makeMats() {
  S0 = 11;
  const wood = tex(1024, 1024, (g, w, h) => { const rows = 10; for (let r = 0; r < rows; r++) { let x = -R() * 300; while (x < w) { const L = 180 + R() * 260, v = 192 + R() * 24;
    g.fillStyle = `rgb(${v + 26},${v - 4},${v - 52})`; g.fillRect(x, r * h / rows, L, h / rows); for (let k = 0; k < 7; k++) { g.strokeStyle = `rgba(140,96,56,${.05 + R() * .07})`; g.lineWidth = 1.5; g.beginPath(); const yy = r * h / rows + R() * h / rows; g.moveTo(x, yy); g.bezierCurveTo(x + L / 3, yy + 3, x + L * 2 / 3, yy - 3, x + L, yy); g.stroke(); }
    g.strokeStyle = "rgba(100,70,40,.25)"; g.lineWidth = 2; g.strokeRect(x, r * h / rows, L, h / rows); x += L; } } });
  const pave = tex(512, 512, (g, w, h) => { g.fillStyle = "#d9d6d0"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? -32 : 0; x < w; x += 128) { const v = 206 + R() * 18; g.fillStyle = `rgb(${v},${v - 2},${v - 6})`; g.fillRect(x + 2, y + 2, 124, 60); } });
  const green = tex(512, 512, (g, w, h) => { g.fillStyle = "#24572f"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = R(); g.fillStyle = v < .3 ? "#3c8a4a" : v < .6 ? "#5aa860" : v < .85 ? "#2f7040" : "#86c46d"; g.save(); g.translate(R() * w, R() * h); g.rotate(R() * 6.3); g.beginPath(); g.ellipse(0, 0, 9 + R() * 10, 4 + R() * 4, 0, 0, 7); g.fill(); g.restore(); } });
  const tiles = tex(512, 512, (g, w, h) => { g.fillStyle = "#7d5a3f"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -24 : 0; x < w; x += 48) { const v = R() * 26; g.fillStyle = `rgb(${132 + v},${96 + v},${70 + v})`; g.fillRect(x + 1, y + 1, 46, 28); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x + 1, y + 25, 46, 4); } });
  const board = tex(640, 360, (g, w, h) => { g.fillStyle = "#0b1b4d"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "bold 34px Arial"; g.fillText("Départs · Eskale", 22, 50);
    [["17:58", "TER  Nice-Ville", "#14c38e", "garanti"], ["18:03", "BUS 20  Promenade", "#14c38e", "garanti"], ["18:06", "TRAM  Aéroport", "#6ea8ff", "à l'heure"], ["18:10", "CAR 59  Carros", "#f5a524", "+5 min"]].forEach((r, i) => {
      const y = 112 + i * 62; g.fillStyle = "#ffcc33"; g.font = "bold 30px Arial"; g.fillText(r[0], 22, y); g.fillStyle = "#e8eeff"; g.font = "28px Arial"; g.fillText(r[1], 132, y); g.fillStyle = r[2]; g.fillRect(470, y - 26, 148, 36); g.fillStyle = "#fff"; g.font = "bold 22px Arial"; g.fillText(r[3], 484, y - 1); }); g.fillStyle = "#18c6b5"; g.fillRect(0, 318, w, 42); g.fillStyle = "#0b1b4d"; g.font = "bold 26px Arial"; g.fillText("Votre bus arrive dans 15 minutes", 22, 348); });
  const stone = tex(512, 512, (g, w, h) => { g.fillStyle = "#b9bbbd"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) { const v = 214 + R() * 14; g.fillStyle = `rgb(${v},${v},${v - 3})`; g.fillRect(x + 2, y + 2, 124, 124); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(150,150,150,${R() * .12})`; g.fillRect(x + R() * 124, y + R() * 124, 2 + R() * 3, 2 + R() * 3); } } });
  const clad = tex(1024, 256, (g, w, h) => { for (let x = 0; x < w; x += 16) { const v = 170 + R() * 30; g.fillStyle = `rgb(${v + 30},${v - 2},${v - 50})`; g.fillRect(x, 0, 13, h); g.fillStyle = "rgba(60,40,20,.55)"; g.fillRect(x + 13, 0, 3, h); } });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xcfe2e6, roughness: .04, metalness: 0, transparent: true, opacity: .22, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide });
  return { wood: mat(0xffffff, { map: wood, roughness: .55 }), woodTex: wood, pave: mat(0xffffff, { map: pave, roughness: .95 }), paveTex: pave, green: mat(0xffffff, { map: green, roughness: 1 }), greenTex: green, tiles: mat(0xffffff, { map: tiles, roughness: .9 }), tilesTex: tiles,
    board: new THREE.MeshBasicMaterial({ map: board, toneMapped: false }), glass, stone: mat(0xffffff, { map: stone, roughness: .45 }), clad: mat(0xffffff, { map: clad, roughness: .7 }),
    darkwood: mat(0x4a2e1f, { roughness: .5 }), zinc: mat(0xb8bcc0, { roughness: .25, metalness: .85 }), marble: mat(0xf2efe8, { roughness: .2 }), rattan: mat(0xb8874c, { roughness: .8 }), burgundy: mat(0x5e1b22, { roughness: .85 }),
    navy: mat(0x14294b, { roughness: .5 }), tealB: mat(0x22a99c, { roughness: .55 }), redTabac: mat(0xc8202b, { roughness: .5 }),
    wall: mat(0xf3f2ee, { roughness: .92 }), rim: mat(0xfbfbf9, { roughness: .8 }), base: mat(0xbdbab3, { roughness: 1 }), sage: mat(0x7f9f93, { roughness: .9 }), sageL: mat(0xa9c1b7, { roughness: .9 }), teal: mat(0x5d8a84, { roughness: .7 }),
    frame: mat(0x1d2126, { roughness: .4, metalness: .6 }), fabric: mat(0x6f978c, { roughness: 1 }), fabric2: mat(0x8fb0a5, { roughness: 1 }), white: mat(0xfafaf8, { roughness: .45 }), oak: mat(0xc9a06e, { roughness: .55 }),
    black: mat(0x15181d, { roughness: .4, metalness: .2 }), steel: mat(0xaab1bb, { roughness: .3, metalness: .8 }), grey: mat(0xe4e6e9, { roughness: .6 }), pot: mat(0xd9d4cc, { roughness: .85 }), potDark: mat(0x3a3d42, { roughness: .7 }),
    leaf: mat(0x3e8a4c, { roughness: .8 }), leaf2: mat(0x5aa865, { roughness: .8 }), leaf3: mat(0x2c6b3b, { roughness: .8 }), concrete: mat(0xc9c6bf, { roughness: 1 }), soil: mat(0x4b3a2c, { roughness: 1 }), trunk: mat(0x6b4e36, { roughness: .9 }),
    screenOff: mat(0x101418, { roughness: .2, metalness: .3 }), boothBlue: mat(0x4f7fa8, { roughness: .5 }), rug: mat(0xd8d2c6, { roughness: 1 }), cream: mat(0xefe9df, { roughness: .9 }) };
}

/* ---------------- grille de navigation ---------------- */
class NavGrid {
  constructor(x0, z0, x1, z1, cell = .2) { this.x0 = x0; this.z0 = z0; this.c = cell; this.W = Math.ceil((x1 - x0) / cell); this.H = Math.ceil((z1 - z0) / cell); this.b = new Uint8Array(this.W * this.H); }
  ix(x) { return Math.floor((x - this.x0) / this.c); } iz(z) { return Math.floor((z - this.z0) / this.c); }
  blocked(i, j) { return i < 0 || j < 0 || i >= this.W || j >= this.H || this.b[j * this.W + i] === 1; }
  free(x, z) { return !this.blocked(this.ix(x), this.iz(z)); }
  markSeg(ax, az, bx, bz, r) { const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.ceil(L / (this.c / 2))); for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; this.markDisc(x, z, r); } }
  markDisc(x, z, r) { const i0 = this.ix(x - r), i1 = this.ix(x + r), j0 = this.iz(z - r), j1 = this.iz(z + r); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (i < 0 || j < 0 || i >= this.W || j >= this.H) continue; const cx = this.x0 + (i + .5) * this.c, cz = this.z0 + (j + .5) * this.c; if ((cx - x) ** 2 + (cz - z) ** 2 <= r * r) this.b[j * this.W + i] = 1; } }
  markRect(x, z, w, d, ry, pad) { const c = Math.cos(ry), s = Math.sin(ry), hw = w / 2 + pad, hd = d / 2 + pad, R2 = Math.hypot(hw, hd);
    const i0 = this.ix(x - R2), i1 = this.ix(x + R2), j0 = this.iz(z - R2), j1 = this.iz(z + R2);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (i < 0 || j < 0 || i >= this.W || j >= this.H) continue; const dx = this.x0 + (i + .5) * this.c - x, dz = this.z0 + (j + .5) * this.c - z; const lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) <= hw && Math.abs(lz) <= hd) this.b[j * this.W + i] = 1; } }
  nearestFree(x, z) { let i = this.ix(x), j = this.iz(z); if (!this.blocked(i, j)) return [i, j]; for (let r = 1; r < 30; r++) { let best = null, bd = 1e9; for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; if (!this.blocked(i + di, j + dj)) { const d = di * di + dj * dj; if (d < bd) { bd = d; best = [i + di, j + dj]; } } } if (best) return best; } return [i, j]; }
  los(ax, az, bx, bz) { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / (this.c * .5)); for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (!this.free(x, z)) return false; } return true; }
  path(ax, az, bx, bz) { const [si, sj] = this.nearestFree(ax, az), [ti, tj] = this.nearestFree(bx, bz), W = this.W, N = W * this.H;
    const g = new Float32Array(N).fill(1e9), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N), open = [], s = sj * W + si, t = tj * W + ti;
    const hfn = (i, j) => { const dx = Math.abs(i - ti), dz = Math.abs(j - tj); return (dx + dz) + (1.4142 - 2) * Math.min(dx, dz); };
    g[s] = 0; open.push([hfn(si, sj), s]); let best = s, bestH = 1e9;
    const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
    while (open.length) { let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k; const [, u] = open[bi]; open[bi] = open[open.length - 1]; open.pop();
      if (u === t) break; if (closed[u]) continue; closed[u] = 1; const ui = u % W, uj = (u - ui) / W; const hh = hfn(ui, uj); if (hh < bestH) { bestH = hh; best = u; }
      for (const [di, dj, w] of D) { const vi = ui + di, vj = uj + dj; if (this.blocked(vi, vj)) continue; if (di && dj && (this.blocked(ui + di, uj) || this.blocked(ui, uj + dj))) continue; const v = vj * W + vi, ng = g[u] + w; if (ng < g[v]) { g[v] = ng; came[v] = u; open.push([ng + hfn(vi, vj), v]); } } }
    const end = came[t] === -1 && t !== s ? best : t;
    const cells = []; for (let u = end; u !== -1; u = came[u]) { const ui = u % W, uj = (u - ui) / W; cells.push([this.x0 + (ui + .5) * this.c, this.z0 + (uj + .5) * this.c]); if (u === s) break; } cells.reverse();
    const pts = [[ax, az], ...cells, [bx, bz]], out = [pts[0]]; let k = 0;
    while (k < pts.length - 1) { let j = pts.length - 1; while (j > k + 1 && !this.los(pts[k][0], pts[k][1], pts[j][0], pts[j][1])) j--; out.push(pts[j]); k = j; }
    return out; }
}

/* ---------------- personnages articulés ---------------- */
const SKIN = [0xf1c8a5, 0xe0b08a, 0xc68b62, 0x8e5b3c, 0x5b3a26], HAIR = [0x1b1410, 0x3b2617, 0x6b4325, 0x9a7b55, 0xc7c2b8, 0x111111];
const COATS = [0x2d3a4f, 0x7a2e2e, 0x355e4a, 0xc9b79c, 0x3f4f6b, 0x8a8f96, 0xa6533c, 0x1f2a44, 0x5c4a7a, 0xd8d3c8];
const PANTS = [0x1f2633, 0x2d3540, 0x3b3f46, 0x564b3e, 0x23324a];
const geoCache = {}; const G = (k, f) => geoCache[k] || (geoCache[k] = f());
function buildPerson(cat, k) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const own = []; const M = (c, r = .85) => { const m = mat(c, { roughness: r }); own.push(m); return m; };
  const skin = M(SKIN[k % SKIN.length], .6), hair = M(HAIR[(k * 3) % HAIR.length], .7), shoes = M(0x1a1a1c, .45);
  let coat, pants, shirt; if (cat === "p") { coat = M(0x172447); pants = M(0x141b30); shirt = M(0xd9e4f2); } else if (cat === "a") { coat = M(0x1d2d5c); pants = M(0x202a40); shirt = M(0xffffff); } else { coat = M(COATS[k % COATS.length]); pants = M(PANTS[(k * 7) % PANTS.length]); shirt = M([0xeeeeee, 0xdfe6ef, 0xf2e4d8][k % 3]); }
  const mesh = (geo, m, x, y, z, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = false; parent.add(o); return o; };
  const pelvis = new THREE.Group(); pelvis.position.y = .93; body.add(pelvis);
  mesh(G("hip", () => new THREE.CapsuleGeometry(.13, .1, 4, 12)), pants, 0, 0, 0, pelvis).scale.set(1.15, 1, .8);
  const spine = new THREE.Group(); spine.position.y = .06; pelvis.add(spine);
  const torso = mesh(G("torso", () => new THREE.CapsuleGeometry(.155, .34, 6, 16)), coat, 0, .26, 0, spine); torso.scale.set(1.18, 1, .72);
  mesh(G("collar", () => new THREE.CylinderGeometry(.06, .07, .05, 12)), shirt, 0, .5, .01, spine);
  const neck = new THREE.Group(); neck.position.y = .53; spine.add(neck); mesh(G("neck", () => new THREE.CylinderGeometry(.045, .05, .08, 10)), skin, 0, .03, 0, neck);
  const head = new THREE.Group(); head.position.y = .16; neck.add(head);
  mesh(G("head", () => new THREE.SphereGeometry(.105, 20, 16)), skin, 0, 0, 0, head).scale.set(.92, 1.12, 1);
  mesh(G("nose", () => new THREE.ConeGeometry(.018, .04, 6)), skin, 0, -.01, .1, head).rotation.x = Math.PI / 2;
  const hs = k % 4; const hairGeo = G("hair" + hs, () => new THREE.SphereGeometry(.112, 20, 14, 0, Math.PI * 2, 0, hs === 3 ? Math.PI * .62 : Math.PI * .5));
  mesh(hairGeo, hair, 0, .02, -.008, head).scale.set(.95, 1.1, 1.04);
  if (hs === 3 && cat === "v") mesh(G("bun", () => new THREE.SphereGeometry(.05, 10, 8)), hair, 0, .06, -.1, head);
  if (cat === "p" && k % 2 === 0) { mesh(G("cap", () => new THREE.CylinderGeometry(.11, .115, .06, 18)), M(0x14204a), 0, .1, 0, head); mesh(G("visor", () => new THREE.BoxGeometry(.16, .012, .08)), M(0x0f1836), 0, .075, .1, head); }
  const limb = (r1, r2, L, key) => G(key, () => { const g = new THREE.CylinderGeometry(r1, r2, L, 12); g.translate(0, -L / 2, 0); return g; });
  const arm = (side) => { const sh = new THREE.Group(); sh.position.set(side * .2, .44, 0); spine.add(sh); mesh(G("shoulder", () => new THREE.SphereGeometry(.055, 12, 10)), coat, 0, 0, 0, sh);
    mesh(limb(.048, .042, .29, "uarm"), coat, 0, 0, 0, sh); const el = new THREE.Group(); el.position.y = -.29; sh.add(el); mesh(limb(.04, .033, .26, "farm"), coat, 0, 0, 0, el);
    mesh(G("hand", () => new THREE.SphereGeometry(.038, 10, 8)), skin, 0, -.29, 0, el).scale.set(.8, 1.1, .55); return { sh, el }; };
  const leg = (side) => { const hip = new THREE.Group(); hip.position.set(side * .09, -.02, 0); pelvis.add(hip); mesh(limb(.068, .052, .44, "thigh"), pants, 0, 0, 0, hip);
    const kn = new THREE.Group(); kn.position.y = -.44; hip.add(kn); mesh(limb(.05, .04, .43, "shin"), pants, 0, 0, 0, kn);
    const ft = mesh(G("foot", () => new RoundedBoxGeometry(.09, .06, .24, 2, .025)), shoes, 0, -.45, .05, kn); return { hip, kn, ft }; };
  const L = arm(-1), Rr = arm(1), LL = leg(-1), RL = leg(1);
  if (cat === "v" && k % 5 === 1) mesh(G("pack", () => new RoundedBoxGeometry(.28, .36, .14, 2, .05)), M([0x22303f, 0x6a2c2c, 0x2f5b4a][k % 3]), 0, .27, -.17, spine);
  let bag = null; if (cat === "v" && k % 5 === 3) { bag = new THREE.Group(); mesh(G("case", () => new RoundedBoxGeometry(.36, .5, .2, 2, .04)), M([0x1f2a44, 0x8b2f2f, 0x2b2b2b][k % 3], .5), 0, .3, 0, bag); mesh(G("handle", () => new THREE.BoxGeometry(.02, .55, .02)), M(0x888888, .3), 0, .8, -.06, bag); root.add(bag); }
  if (cat === "a") mesh(G("lanyard", () => new THREE.BoxGeometry(.05, .07, .01)), M(0xf5a524, .5), .06, .2, .12, spine);
  const sc = .94 + ((k * 37) % 13) / 100; root.scale.setScalar(sc);
  root.userData = { pelvis, spine, neck, head, L, R: Rr, LL, RL, bag, own };
  return root;
}
function pose(p, mode, ph, t, extra = 0) { const u = p.userData, sL = u.L, sR = u.R, l = u.LL, r = u.RL;
  const reset = () => { for (const a of [sL, sR]) { a.sh.rotation.set(0, 0, 0); a.el.rotation.set(0, 0, 0); } for (const g of [l, r]) { g.hip.rotation.set(0, 0, 0); g.kn.rotation.set(0, 0, 0); g.ft.rotation.set(0, 0, 0); } u.spine.rotation.set(0, 0, 0); u.head.rotation.set(0, 0, 0); u.pelvis.position.y = .93; u.pelvis.rotation.set(0, 0, 0); };
  reset(); const breathe = Math.sin(t * 1.7 + extra) * .012;
  if (mode === "walk") { const s = Math.sin(ph), c = Math.cos(ph);
    l.hip.rotation.x = s * .42; r.hip.rotation.x = -s * .42; l.kn.rotation.x = Math.max(0, -Math.sin(ph - .9)) * .95 + .05; r.kn.rotation.x = Math.max(0, Math.sin(ph - .9)) * .95 + .05;
    l.ft.rotation.x = -Math.max(0, s) * .25; r.ft.rotation.x = -Math.max(0, -s) * .25;
    sL.sh.rotation.x = -s * .38; sR.sh.rotation.x = s * .38; sL.el.rotation.x = -.25 - Math.max(0, s) * .25; sR.el.rotation.x = -.25 - Math.max(0, -s) * .25; sL.sh.rotation.z = .06; sR.sh.rotation.z = -.06;
    u.pelvis.position.y = .93 + Math.abs(c) * .022 - .012; u.pelvis.rotation.y = s * .08; u.spine.rotation.y = -s * .12; u.spine.rotation.x = .04; return; }
  if (mode === "sit" || mode === "work" || mode === "phone_s") { l.hip.rotation.x = r.hip.rotation.x = -1.52; l.kn.rotation.x = r.kn.rotation.x = 1.5; l.hip.rotation.z = .06; r.hip.rotation.z = -.06; u.pelvis.position.y = .5; u.spine.rotation.x = -.06 + breathe;
    sL.sh.rotation.x = sR.sh.rotation.x = -.5; sL.el.rotation.x = sR.el.rotation.x = -.7; sL.sh.rotation.z = .12; sR.sh.rotation.z = -.12;
    if (mode === "work") { u.spine.rotation.x = .12; sL.sh.rotation.x = -.85 + Math.sin(t * 13) * .04; sR.sh.rotation.x = -.85 + Math.sin(t * 11 + 1) * .04; sL.el.rotation.x = sR.el.rotation.x = -.85; u.head.rotation.x = .25; }
    if (mode === "phone_s") { sR.sh.rotation.x = -.9; sR.el.rotation.x = -1.6; sR.sh.rotation.z = -.35; u.head.rotation.x = .35; }
    if (mode === "sit") u.head.rotation.y = Math.sin(t * .4 + extra) * .35; return; }
  // debout
  u.spine.rotation.x = breathe; sL.sh.rotation.z = .08; sR.sh.rotation.z = -.08; sL.el.rotation.x = sR.el.rotation.x = -.12; const sway = Math.sin(t * .7 + extra) * .03; u.pelvis.rotation.z = sway; l.hip.rotation.z = -sway; r.hip.rotation.z = -sway;
  if (mode === "look") { u.head.rotation.x = -.28; u.head.rotation.y = Math.sin(t * .6 + extra) * .25; if (Math.sin(t * .35 + extra) > .4) { sR.sh.rotation.x = -1.9; sR.el.rotation.x = -.2; } }
  else if (mode === "talk") { sR.sh.rotation.x = -.45 + Math.sin(t * 2.3 + extra) * .3; sR.el.rotation.x = -1.0 + Math.sin(t * 3.1 + extra) * .3; sL.sh.rotation.x = -.2 + Math.sin(t * 1.7 + extra + 1) * .2; sL.el.rotation.x = -.6; u.head.rotation.y = Math.sin(t * .9 + extra) * .2; u.head.rotation.x = Math.sin(t * 2.5 + extra) * .05; }
  else if (mode === "use") { const c = (Math.sin(t * 1.4 + extra) + 1) / 2; sR.sh.rotation.x = -1.1 - c * .3; sR.el.rotation.x = -.5; u.spine.rotation.x = .08; u.head.rotation.x = .12; }
  else if (mode === "drink") { const c = Math.max(0, Math.sin(t * .8 + extra)); sR.sh.rotation.x = -.5 - c * .9; sR.el.rotation.x = -1.3 - c * .5; sR.sh.rotation.z = -.25; }
  else if (mode === "phone") { sR.sh.rotation.x = -.9; sR.el.rotation.x = -1.6; sR.sh.rotation.z = -.3; u.head.rotation.x = .35; }
  else if (mode === "desk") { sL.sh.rotation.x = sR.sh.rotation.x = -.6 + Math.sin(t * 1.6 + extra) * .12; sL.el.rotation.x = sR.el.rotation.x = -.9; u.head.rotation.y = Math.sin(t * .5) * .3; sR.sh.rotation.x += Math.max(0, Math.sin(t * 2.2)) * -.4; }
}

/* ---------------- construction d'un hub ---------------- */
export function buildHub(key) {
  const D = LAYOUTS[key](); const M = makeMats(); const TH = D.theme || {};
  if (TH.wall) M.wall.color.setHex(TH.wall); if (TH.rim) M.rim.color.setHex(TH.rim); if (TH.accent) M.teal.color.setHex(TH.accent); if (TH.wallMat) M.wall = M[TH.wallMat]; const scene = new THREE.Scene(); const root = new THREE.Group(); scene.add(root);
  const nav = new NavGrid(D.bounds[0], D.bounds[1], D.bounds[2], D.bounds[3]); const spots = [], zones = [], pick = [];
  const add = (geo, m, x, y, z, o = {}) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = o.cast !== false; me.receiveShadow = o.recv !== false; if (o.ry) me.rotation.y = o.ry; if (o.rx) me.rotation.x = o.rx; (o.parent || root).add(me); return me; };
  const box = (w, h, d, m, x, y, z, o = {}) => add(o.r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(o.r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z, o);
  const cyl = (r, h, m, x, y, z, o = {}) => add(new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg || 24, 1, !!o.open, o.ts || 0, o.tl || Math.PI * 2), m, x, y + h / 2, z, o);
  const grp = (x, z, ryDeg = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ryDeg * Math.PI / 180; root.add(g); return g; };
  const toW = (g, lx, lz) => { const a = g.rotation.y, c = Math.cos(a), s = Math.sin(a); return [g.position.x + lx * c + lz * s, g.position.z - lx * s + lz * c]; };
  const spot = (o) => { spots.push(Object.assign({ busy: null, dur: [8, 16], who: "v" }, o)); };
  const shapeFrom = (pts) => { const sh = new THREE.Shape(); pts.forEach(([x, z], i) => i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)); return sh; };
  const flat = (pts, m, y, h, recv = true) => { const g = new THREE.ExtrudeGeometry(shapeFrom(pts), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); const me = new THREE.Mesh(g, m); me.position.y = y; me.receiveShadow = recv; me.castShadow = false; root.add(me); return me; };
  const uvWorld = (geo, s) => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / s, p.getZ(i) / s); uv.needsUpdate = true; };
  // sol, parvis, socle
  { const g = new THREE.ExtrudeGeometry(shapeFrom(D.site), { depth: .35, bevelEnabled: true, bevelSize: .12, bevelThickness: .08, bevelSegments: 3 }); g.rotateX(-Math.PI / 2); const me = new THREE.Mesh(g, M.base); me.position.y = -.43; me.receiveShadow = true; root.add(me); }
  { const g = new THREE.ShapeGeometry(shapeFrom(D.site)); g.rotateX(-Math.PI / 2); uvWorld(g, 4); M.paveTex.repeat.set(1, 1); const me = new THREE.Mesh(g, M.pave); me.position.y = .012; me.receiveShadow = true; root.add(me); }
  { const g = new THREE.ShapeGeometry(shapeFrom(D.floor)); g.rotateX(-Math.PI / 2); uvWorld(g, 5); const me = new THREE.Mesh(g, M[TH.floor] || M.wood); me.position.y = .05; me.receiveShadow = true; root.add(me); flat(D.floor, M.rim, .0, .045); }
  // murs (pleins et vitrés), avec la corniche blanche arrondie des visuels
  const T = .22, cut = []; const fc = D.floor.reduce((o, p) => [o[0] + p[0] / D.floor.length, o[1] + p[1] / D.floor.length], [0, 0]);
  for (const w of D.walls) { const pts = w.pts, H = w.h || 3.0, glass = w.type === "glass", low = w.type === "low"; let acc = 99;
    for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < .01) continue; const a = Math.atan2(bx - ax, bz - az) - Math.PI / 2, mx = (ax + bx) / 2, mz = (az + bz) / 2;
      nav.markSeg(ax, az, bx, bz, .34); const sg = new THREE.Group(); root.add(sg); const o = (x) => Object.assign({ ry: a, parent: sg }, x || {});
      let nx = (bz - az) / L, nz = -(bx - ax) / L; if ((mx - fc[0]) * nx + (mz - fc[1]) * nz < 0) { nx = -nx; nz = -nz; }
      if (!low) cut.push({ g: sg, nx, nz, mx, mz, H, s: 1 });
      if (glass) { box(L + .02, .12, .12, M.frame, mx, 0, mz, o()); box(L + .02, .1, .1, M.frame, mx, H - .1, mz, o()); add(new THREE.BoxGeometry(L, H - .2, .02), M.glass, mx, H / 2, mz, o({ cast: false }));
        const n = Math.max(1, Math.round(L / 1.15)); for (let k = 0; k <= n; k++) { const step = k === 0 ? 0 : L / n; acc += step; if (acc < .85 && !(i === pts.length - 2 && k === n)) continue; acc = 0; const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; box(.06, H, .08, M.frame, x, 0, z, o()); }
        box(L + .1, .26, .42, M.rim, mx, H, mz, o({ r: .05 }));
        if (i === 0) cyl(.11, H + .26, M.rim, ax, 0, az, { seg: 16, parent: sg }); if (i === pts.length - 2) cyl(.11, H + .26, M.rim, bx, 0, bz, { seg: 16, parent: sg }); }
      else { const hh = low ? 1.25 : H; box(L + T, hh, T, w.m === "sage" ? M.sageL : M.wall, mx, 0, mz, o()); box(L + T + .04, low ? .05 : .24, (low ? T : .36) + .02, w.accent ? M.teal : M.rim, mx, hh, mz, o({ r: low ? 0 : .04 })); } } }
  // ---- mobilier ----
  const F = {
    plant: (x, z, s = 1, y = 0) => { cyl(.24 * s, .55 * s, M.pot, x, y, z, { r2: .3 * s }); cyl(.27 * s, .04, M.soil, x, y + .52 * s, z); nav.markDisc(x, z, .5 * s);
      for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .08 + (i % 4) * .05, h = .7 + (i % 5) * .16; const lf = add(G("leafg", () => new THREE.SphereGeometry(.14, 8, 6)), [M.leaf, M.leaf2, M.leaf3][i % 3], x + Math.cos(a) * r * s, y + (h + .3) * s, z + Math.sin(a) * r * s); lf.scale.set(.55 * s, 1.5 * s, .28 * s); lf.rotation.set(Math.cos(a) * .7, a, Math.sin(a) * .7); } },
    tree: (x, z, s = 1) => { cyl(.09 * s, 2 * s, M.trunk, x, 0, z); [[0, 2.5, 0, .9], [.5, 2.9, .2, .7], [-.45, 2.8, -.2, .65], [.1, 3.3, 0, .6], [-.1, 2.3, .45, .55]].forEach(([dx, dy, dz, r], i) => add(G("ico", () => new THREE.IcosahedronGeometry(1, 2)), [M.leaf, M.leaf2, M.leaf3][i % 3], x + dx * s, dy * s, z + dz * s).scale.setScalar(r * s)); nav.markDisc(x, z, .4); },
    greenWall: (x0, z0, x1, z1, h = 2.6, y = .1) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2, t2 = M.greenTex.clone(); t2.needsUpdate = true; t2.repeat.set(L / 2, h / 2); t2.wrapS = t2.wrapT = THREE.RepeatWrapping;
      const m = mat(0xffffff, { map: t2, roughness: 1 }); box(L, h, .16, m, (x0 + x1) / 2, y, (z0 + z1) / 2, { ry: a });
      for (let i = 0; i < L * h * 22; i++) { const k = R(), x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, yy = y + .1 + R() * (h - .2), nx = Math.cos(a), nz = -Math.sin(a), side = R() < .5 ? 1 : -1;
        const lf = add(G("blob", () => new THREE.IcosahedronGeometry(.07, 0)), [M.leaf, M.leaf2, M.leaf3][i % 3], x + nz * .1 * side, yy, z - nx * .1 * side, { cast: false }); lf.scale.set(.8 + R() * .9, .5 + R() * .6, .5); lf.rotation.set(R() * 3, R() * 3, R() * 3); }
      box(L + .05, .12, .28, M.potDark, (x0 + x1) / 2, 0, (z0 + z1) / 2, { ry: a }); nav.markSeg(x0, z0, x1, z1, .38); },
    armchair: (x, z, ry, sp) => { const g = grp(x, z, ry); box(.78, .4, .78, M.fabric, 0, .05, 0, { parent: g, r: .1 }); box(.78, .5, .2, M.fabric, 0, .4, -.3, { parent: g, r: .09 }); box(.16, .26, .7, M.fabric, -.33, .4, .02, { parent: g, r: .07 }); box(.16, .26, .7, M.fabric, .33, .4, .02, { parent: g, r: .07 });
      for (const [a, b] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) cyl(.02, .06, M.black, a, 0, b, { parent: g }); nav.markRect(x, z, .8, .8, ry * Math.PI / 180, .1); if (sp) spot(Object.assign({ x, z, face: ry, kind: "sit", seat: true }, sp)); },
    sofa: (x, z, ry, w, sp, m = M.fabric2) => { const g = grp(x, z, ry); box(w, .38, .85, m, 0, .05, 0, { parent: g, r: .1 }); box(w, .5, .22, m, 0, .38, -.32, { parent: g, r: .1 }); box(.2, .26, .82, m, -w / 2 + .1, .38, 0, { parent: g, r: .08 }); box(.2, .26, .82, m, w / 2 - .1, .38, 0, { parent: g, r: .08 });
      for (let i = 0; i < Math.floor(w / .75); i++) box(.4, .26, .12, M.cream, -w / 2 + .55 + i * .72, .48, -.18, { parent: g, r: .05 }); nav.markRect(x, z, w, .85, ry * Math.PI / 180, .25);
      if (sp) { const n = Math.max(1, Math.floor((w - .3) / .75)); for (let i = 0; i < n; i++) { const [sx, sz] = toW(g, -w / 2 + .5 + i * ((w - 1) / Math.max(1, n - 1 || 1)), .05); spot(Object.assign({ x: sx, z: sz, face: ry, kind: "sit", seat: true }, sp)); } } },
    coffeeTable: (x, z, r = .45) => { cyl(r, .04, M.oak, x, .38, z, { seg: 32 }); cyl(.03, .38, M.black, x, 0, z); cyl(.2, .02, M.black, x, 0, z); nav.markDisc(x, z, r + .1); },
    table: (x, z, w, d, ry = 0, h = .74, m = M.oak) => { const g = grp(x, z, ry); box(w, .04, d, m, 0, h, 0, { parent: g, r: .01 }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(.04, h, .04, M.black, a * (w / 2 - .08), 0, b * (d / 2 - .08), { parent: g }); nav.markRect(x, z, w, d, ry * Math.PI / 180, .22); return g; },
    chair: (x, z, ry, sp) => { const g = grp(x, z, ry); box(.44, .05, .44, M.white, 0, .44, 0, { parent: g, r: .02 }); box(.44, .42, .04, M.white, 0, .48, -.2, { parent: g, r: .02 }); for (const [a, b] of [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]]) box(.025, .44, .025, M.black, a, 0, b, { parent: g });
      nav.markRect(x, z, .44, .44, ry * Math.PI / 180, .08); if (sp) spot(Object.assign({ x, z, face: ry, kind: "sit", seat: true }, sp)); },
    tableChairs: (x, z, w, d, ry, sp, sides = 2) => { F.table(x, z, w, d, ry); const g = grp(x, z, ry); const n = Math.max(1, Math.floor(w / .8)); for (let i = 0; i < n; i++) { const lx = -w / 2 + (w / n) * (i + .5);
      const [ax, az] = toW(g, lx, d / 2 + .38); F.chair(ax, az, ry + 180, sp); if (sides === 2) { const [bx, bz] = toW(g, lx, -d / 2 - .38); F.chair(bx, bz, ry, sp); } } },
    desk: (x, z, ry, zone) => { const g = grp(x, z, ry); const r = 1.05; add(new THREE.CylinderGeometry(r, r, 1.05, 40, 1, true, -Math.PI / 2 - .9, Math.PI + 1.8), M.white, 0, .525, 0, { parent: g });
      add(new THREE.CylinderGeometry(r + .06, r + .06, .05, 40, 1, false, -Math.PI / 2 - .9, Math.PI + 1.8), M.white, 0, 1.07, 0, { parent: g }); add(new THREE.CylinderGeometry(r - .1, r - .1, .03, 40, 1, false, -Math.PI / 2 - .9, Math.PI + 1.8), M.oak, 0, .78, 0, { parent: g });
      box(.5, .32, .03, M.black, 0, 1.1, -.35, { parent: g, rx: -.2 }); nav.markDisc(x, z, r + .3);
      const [ax, az] = toW(g, 0, -.45), [cx, cz] = toW(g, 0, r + .55), [dx, dz] = toW(g, .75, r + .45);
      spot({ zone, x: ax, z: az, face: ry, kind: "desk", who: "a", role: "desk" }); spot({ zone, x: cx, z: cz, face: ry + 180, kind: "talk", who: "v", dur: [6, 10] }); spot({ zone, x: dx, z: dz, face: ry + 200, kind: "wait", who: "v", dur: [5, 9] }); },
    tv: (x, y, z, ry, w, h, sp) => { const g = grp(x, z, ry); box(w + .08, h + .08, .06, M.black, 0, y - .04, 0, { parent: g }); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.board); p.position.set(0, y + h / 2, .035); g.add(p);
      if (sp) for (const [lx, lz] of sp.at) { const [sx, sz] = toW(g, lx, lz); spot({ zone: sp.zone, x: sx, z: sz, face: ry + 180, kind: "look", who: sp.who || "v", dur: [6, 12] }); } },
    lockers: (x, z, ry, n, sp, m = M.white) => { const g = grp(x, z, ry); for (let c = 0; c < n; c++) for (let r = 0; r < 4; r++) { box(.48, .46, .5, m, -n * .25 + .25 + c * .5, .05 + r * .48, 0, { parent: g, r: .015 }); box(.03, .12, .015, M.steel, -n * .25 + .42 + c * .5, .05 + r * .48 + .17, .255, { parent: g }); }
      nav.markRect(x, z, n * .5, .5, ry * Math.PI / 180, .2); if (sp) { const [sx, sz] = toW(g, 0, .75); spot(Object.assign({ x: sx, z: sz, face: ry + 180, kind: "use", dur: [4, 7] }, sp)); } },
    vending: (x, z, ry, sp) => { const g = grp(x, z, ry); box(.9, 1.9, .75, M.black, 0, 0, 0, { parent: g, r: .03 }); const p = new THREE.Mesh(new THREE.PlaneGeometry(.55, 1.15), mat(0xd6e4f0, { emissive: 0x6c8fb8, emissiveIntensity: .35, roughness: .2 })); p.position.set(-.1, 1.15, .38); g.add(p);
      nav.markRect(x, z, .9, .75, ry * Math.PI / 180, .2); if (sp) { const [sx, sz] = toW(g, 0, .9); spot(Object.assign({ x: sx, z: sz, face: ry + 180, kind: "use", dur: [4, 6] }, sp)); } },
    counter: (x, z, ry, w, sp) => { const g = grp(x, z, ry); box(w, .9, .6, M.white, 0, 0, 0, { parent: g, r: .02 }); box(w + .04, .04, .64, M.oak, 0, .9, 0, { parent: g }); box(.32, .42, .32, M.black, -w / 2 + .4, .94, -.05, { parent: g, r: .03 }); cyl(.04, .1, M.white, -w / 2 + .9, .94, .05, { parent: g });
      nav.markRect(x, z, w, .6, ry * Math.PI / 180, .2); if (sp) { const [sx, sz] = toW(g, -w / 2 + .4, .75); spot(Object.assign({ x: sx, z: sz, face: ry + 180, kind: "drink", dur: [6, 10] }, sp)); } },
    booth: (x, z, ry, sp) => { const g = grp(x, z, ry); box(1.3, 2.3, .1, M.boothBlue, 0, 0, -1.15, { parent: g, r: .03 }); box(.1, 2.3, 1.3, M.boothBlue, -.6, 0, -.55, { parent: g, r: .03 }); box(.1, 2.3, 1.3, M.boothBlue, .6, 0, -.55, { parent: g, r: .03 }); box(1.3, .12, 1.3, M.boothBlue, 0, 2.2, -.55, { parent: g, r: .03 }); box(1.1, .05, 1.1, M.cream, 0, 0, -.55, { parent: g }); add(new THREE.BoxGeometry(1.1, 2.0, .02), M.glass, 0, 1.1, .1, { parent: g, cast: false });
      box(.6, .04, .35, M.oak, 0, .95, -.65, { parent: g }); cyl(.2, .5, M.fabric, 0, 0, -.25, { parent: g }); nav.markRect(x, z - 0, 1.3, 1.3, ry * Math.PI / 180, .15); if (sp) { const [sx, sz] = toW(g, 0, -.25); spot(Object.assign({ x: sx, z: sz, face: ry + 180, kind: "phone", dur: [10, 16], inside: true }, sp)); } },
    cubicle: (x, z, ry, sp) => { const g = grp(x, z, ry); box(1.4, .04, .7, M.white, 0, .74, -.15, { parent: g }); box(1.4, 1.25, .05, M.sageL, 0, 0, -.52, { parent: g }); box(.05, 1.25, 1.1, M.sageL, -.72, 0, -.05, { parent: g }); box(.45, .3, .03, M.black, 0, .8, -.4, { parent: g });
      for (const a of [-1, 1]) box(.04, .74, .6, M.black, a * .65, 0, -.15, { parent: g }); nav.markRect(x, z - .15, 1.5, 1.0, ry * Math.PI / 180, .15); const [cx, cz] = toW(g, 0, .45); F.chair(cx, cz, ry + 180, null);
      if (sp) spot(Object.assign({ x: cx, z: cz, face: ry + 180, kind: "work", seat: true, dur: [14, 24] }, sp)); },
    bench: (x, z, ry, w = 1.8) => { const g = grp(x, z, ry); for (let i = 0; i < 4; i++) box(w, .04, .1, M.oak, 0, .44, -.17 + i * .12, { parent: g }); for (const a of [-1, 1]) box(.06, .44, .42, M.black, a * (w / 2 - .15), 0, 0, { parent: g }); nav.markRect(x, z, w, .5, ry * Math.PI / 180, .2); },
    planter: (x, z, w, d, ry = 0) => { const g = grp(x, z, ry); box(w, .45, d, M.concrete, 0, 0, 0, { parent: g, r: .03 }); box(w - .1, .03, d - .1, M.soil, 0, .43, 0, { parent: g });
      for (let i = 0; i < w * d * 9; i++) { const lf = add(G("ico1", () => new THREE.IcosahedronGeometry(1, 1)), [M.leaf, M.leaf2, M.leaf3][i % 3], (R() - .5) * (w - .2), .55 + R() * .25, (R() - .5) * (d - .2), { parent: g }); lf.scale.setScalar(.12 + R() * .1); }
      nav.markRect(x, z, w, d, ry * Math.PI / 180, .2); },
    bollard: (x, z) => { cyl(.07, .8, M.potDark, x, 0, z, { seg: 14 }); cyl(.075, .05, M.steel, x, .72, z); nav.markDisc(x, z, .25); },
    bike: (x, z, ry, col) => { const g = grp(x, z, ry); for (const dx of [-.52, .52]) { const w = add(G("tire", () => new THREE.TorusGeometry(.33, .035, 10, 32)), M.black, dx, .35, 0, { parent: g }); add(G("rim", () => new THREE.TorusGeometry(.29, .01, 6, 24)), M.steel, dx, .35, 0, { parent: g }); }
      const cm = mat(col, { roughness: .4, metalness: .3 }); const bar = (ax, ay, bx, by) => { const L = Math.hypot(bx - ax, by - ay), c = add(G("bar" + L.toFixed(2), () => new THREE.CylinderGeometry(.022, .022, L, 8)), cm, (ax + bx) / 2, (ay + by) / 2, 0, { parent: g }); c.rotation.z = Math.atan2(by - ay, bx - ax) - Math.PI / 2; };
      bar(-.52, .35, -.08, .78); bar(-.08, .78, .42, .8); bar(.52, .35, .42, .9); bar(-.52, .35, .05, .35); bar(.05, .35, -.08, .78); bar(.05, .35, .42, .8); box(.24, .05, .1, M.black, -.12, .8, 0, { parent: g }); box(.04, .04, .5, M.black, .42, .92, 0, { parent: g }); nav.markRect(x, z, 1.2, .4, ry * Math.PI / 180, .15); },
    shelter: (x0, z0, x1, z1) => { const w = x1 - x0, d = z1 - z0; const ey0 = 3.1 - (w / 2 - .1) * Math.tan(.32); for (const [x, z] of [[x0 + .1, z0 + .1], [x1 - .1, z0 + .1], [x0 + .1, z1 - .1], [x1 - .1, z1 - .1]]) { box(.12, ey0, .12, M.frame, x, 0, z); nav.markDisc(x, z, .25); }
      // toiture à deux pans en lames de bois ajourées : les vélos restent visibles depuis la vue isométrique
      const cx = (x0 + x1) / 2, slope = .32, half = w / 2 + .25, rl = half / Math.cos(slope);
      for (const sgn of [-1, 1]) { const g = new THREE.Group(); g.position.set(cx, 3.15, 0); g.rotation.z = -sgn * slope; root.add(g);
        for (let zz = z0 - .2; zz <= z1 + .2; zz += .28) box(rl, .05, .16, M.oak, sgn * rl / 2, 0, zz, { parent: g });
        box(.1, .1, d + .5, M.frame, sgn * rl, -.05, (z0 + z1) / 2, { parent: g }); }
      const ey = 3.1 - (w / 2 - .1) * Math.tan(slope); box(.14, .14, d + .5, M.frame, cx, 3.02, (z0 + z1) / 2); box(.1, .1, d + .4, M.frame, x0 + .1, ey - .1, (z0 + z1) / 2); box(.1, .1, d + .4, M.frame, x1 - .1, ey - .1, (z0 + z1) / 2);
      cyl(.06, 3.05, M.frame, cx, 0, z0 + .1); cyl(.06, 3.05, M.frame, cx, 0, z1 - .1); },
    rug: (x, z, w, d) => box(w, .012, d, M.rug, x, .052, z, { cast: false, r: .005 }),
    lamp: (x, z) => { cyl(.025, 1.55, M.black, x, 0, z); cyl(.2, .26, M.cream, x, 1.5, z, { r2: .12, open: false }); cyl(.18, .02, M.black, x, 0, z); nav.markDisc(x, z, .25); },
    partition: (pts, h = 1.3) => D.walls.push({ type: "low", pts, h }),
    // toilettes : cabine ouverte sur le dessus, cuvette, lavabo, porte et pictogrammes
    wc: (x, z, ry, w, d, sp) => { const g = grp(x, z, ry), t = .08, H2 = 2.3; box(w, H2, t, M.white, 0, 0, -d / 2, { parent: g }); for (const sx of [-1, 1]) box(t, H2, d, M.white, sx * w / 2, 0, 0, { parent: g });
      const dw = .8, side = (w - dw) / 2; for (const sx of [-1, 1]) box(side, H2, t, M.white, sx * (dw / 2 + side / 2), 0, d / 2, { parent: g }); box(dw, H2 - 2.05, t, M.white, 0, 2.05, d / 2, { parent: g }); box(dw - .04, 2.0, .04, M.oak, 0, 0, d / 2, { parent: g });
      box(.38, .42, .55, M.white, -w / 4, 0, -d / 2 + .35, { parent: g, r: .08 }); box(.42, .12, .32, M.white, w / 4, .8, -d / 2 + .2, { parent: g, r: .04 }); box(.3, .5, .02, M.steel, w / 4, 1.2, -d / 2 + .05, { parent: g });
      const [sx, sz] = toW(g, .62, d / 2 + .06); F.sign(sx, 1.35, sz, ry, .42, .42, (c, W, H) => { c.fillStyle = "#14294b"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; const f = (cx) => { c.beginPath(); c.arc(cx, H * .2, W * .07, 0, 7); c.fill(); c.fillRect(cx - W * .07, H * .32, W * .14, H * .38); }; f(W * .3); f(W * .7); c.fillRect(W * .495, H * .12, W * .01, H * .66); c.font = `800 ${H * .17}px Arial`; c.textAlign = "center"; c.fillText("WC", W / 2, H * .95); }, { ppm: 300 });
      nav.markRect(x, z, w, d, ry * Math.PI / 180, .15); if (sp) { const [px, pz] = toW(g, 0, d / 2 + .55); spot(Object.assign({ x: px, z: pz, face: ry + 180, kind: "use", dur: [4, 7] }, sp)); } },
    // caméra de vidéoprotection murale
    cam: (x, y, z, ry) => { const g = grp(x, z, ry); box(.12, .12, .05, M.white, 0, y, 0, { parent: g }); const b = add(new THREE.CylinderGeometry(.05, .06, .2, 12), M.white, 0, y + .02, .14, { parent: g }); b.rotation.x = Math.PI / 2 - .4; add(new THREE.SphereGeometry(.035, 10, 8), M.black, 0, y - .02, .24, { parent: g }); },
    floorPatch: (pts, m) => { const g = new THREE.ShapeGeometry(shapeFrom(pts)); g.rotateX(-Math.PI / 2); uvWorld(g, 5); const me = new THREE.Mesh(g, m); me.position.y = .056; me.receiveShadow = true; root.add(me); },
    // enseigne, affiche ou écran : texture dessinée, posée face à +z local
    sign: (x, y, z, ry, w, h, draw, o = {}) => { const g = grp(x, z, ry), ppm = o.ppm || 180, t = tex(Math.round(w * ppm), Math.round(h * ppm), draw);
      const m = o.basic ? new THREE.MeshBasicMaterial({ map: t, transparent: !!o.alpha, toneMapped: false, side: o.both ? THREE.DoubleSide : THREE.FrontSide }) : mat(0xffffff, { map: t, roughness: .55, transparent: !!o.alpha, side: o.both ? THREE.DoubleSide : THREE.FrontSide });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(0, y + h / 2, o.back ? .036 : .005); p.receiveShadow = true; g.add(p);
      if (o.back) box(w + .05, h + .05, .06, o.back, 0, y - .025, 0, { parent: g }); return g; },
    // store banne rayé avec lambrequin
    awning: (x0, x1, z, depth, y, draw) => { const w = x1 - x0, drop = .5, L = Math.hypot(depth, drop), g = new THREE.Group(); g.position.set((x0 + x1) / 2, y, z); g.rotation.x = Math.atan2(drop, depth); root.add(g);
      const t = tex(1024, 128, (c, W, H) => { for (let i = 0; i < 32; i++) { c.fillStyle = i % 2 ? "#efe3cc" : "#6b1d26"; c.fillRect(i * W / 32, 0, W / 32 + 1, H); } });
      add(new THREE.BoxGeometry(w, .03, L), mat(0xffffff, { map: t, roughness: .9 }), 0, 0, L / 2, { parent: g });
      for (const s of [-1, 1]) { const a = add(new THREE.CylinderGeometry(.02, .02, L, 8), M.black, s * (w / 2 - .2), -.05, L / 2, { parent: g }); a.rotation.x = Math.PI / 2; }
      F.sign((x0 + x1) / 2, y - drop - .34, z + depth + .02, 0, w, .34, draw, { ppm: 150 }); },
    // comptoir de bar : zinc, machine à expresso, pompes à bière, tabourets
    bar: (x, z, ry, w, sp) => { const g = grp(x, z, ry); box(w, 1.02, .6, M.darkwood, 0, 0, 0, { parent: g, r: .02 }); box(w + .1, .05, .72, M.zinc, 0, 1.02, .04, { parent: g, r: .01 });
      for (let i = 0; i < Math.floor(w / .3); i++) box(.02, .8, .02, M.oak, -w / 2 + .15 + i * .3, .1, .305, { parent: g });
      box(.62, .42, .45, M.zinc, -w / 2 + .55, 1.07, -.05, { parent: g, r: .03 }); box(.5, .12, .02, M.black, -w / 2 + .55, 1.3, .18, { parent: g }); for (const d of [-.15, .15]) cyl(.025, .12, M.black, -w / 2 + .55 + d, 1.12, .2, { parent: g });
      for (let i = 0; i < 3; i++) { cyl(.025, .42, M.zinc, .2 + i * .18, 1.07, -.05, { parent: g }); cyl(.045, .1, M.black, .2 + i * .18, 1.46, -.05, { parent: g }); }
      for (let i = 0; i < 4; i++) cyl(.06, .13, M.white, w / 2 - .3 - i * .14, 1.07, .12, { parent: g, r2: .045 });
      nav.markRect(x, z, w, .6, ry * Math.PI / 180, .2);
      const n = Math.max(1, Math.floor(w / .75)); for (let i = 0; i < n; i++) { const lx = -w / 2 + (w / n) * (i + .5); cyl(.17, .05, M.burgundy, lx, .74, .62, { parent: g }); cyl(.025, .74, M.black, lx, 0, .62, { parent: g }); cyl(.16, .02, M.black, lx, 0, .62, { parent: g });
        if (sp) { const [sx, sz] = toW(g, lx, .78); spot(Object.assign({ x: sx, z: sz, face: ry + 180, kind: "drink", dur: [7, 12] }, sp)); } } },
    // arrière-bar : meuble, étagères de bouteilles, miroir
    backBar: (x, z, ry, w) => { const g = grp(x, z, ry); box(w, .9, .45, M.darkwood, 0, 0, 0, { parent: g }); box(w + .04, .04, .48, M.marble, 0, .9, 0, { parent: g });
      box(w, 1.0, .03, M.steel, 0, 1.25, -.2, { parent: g }); const cols = [0x2f5d3a, 0x7a3b1e, 0xd9c27a, 0x3a1f14, 0x9fc3c9, 0x8a1e2b];
      for (const yy of [1.3, 1.75]) { box(w, .03, .26, M.oak, 0, yy, -.08, { parent: g }); for (let i = 0; i < Math.floor(w / .13); i++) { const c = mat(cols[(i * 7 + (yy > 1.5 ? 3 : 0)) % 6], { roughness: .15 }); cyl(.035, .24 + (i % 3) * .04, c, -w / 2 + .1 + i * .13, yy + .03, -.08, { parent: g, seg: 10 }); } }
      box(w, .06, .3, M.darkwood, 0, 2.25, -.07, { parent: g }); nav.markRect(x, z, w, .45, ry * Math.PI / 180, .2); },
    // table bistrot ronde en marbre + chaises en rotin
    bistro: (x, z, ry, sp) => { cyl(.32, .03, M.marble, x, .73, z, { seg: 28 }); cyl(.03, .72, M.black, x, 0, z, { seg: 10 }); cyl(.2, .02, M.black, x, 0, z);
      const g = grp(x, z, ry); for (const s of [-1, 1]) { const c = grp(...toW(g, s * .58, 0), ry - s * 90); box(.42, .05, .42, M.rattan, 0, .44, 0, { parent: c, r: .02 }); box(.42, .42, .05, M.rattan, 0, .48, -.2, { parent: c, r: .02 }); for (const [a, b] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) cyl(.015, .44, M.rattan, a, 0, b, { parent: c, seg: 6 });
        nav.markRect(c.position.x, c.position.z, .42, .42, 0, .06); if (sp) spot(Object.assign({ x: c.position.x, z: c.position.z, face: ry - s * 90, kind: "sit", seat: true, dur: [12, 20] }, sp)); }
      nav.markDisc(x, z, .45); },
    // présentoir presse / jeux
    press: (x, z, ry, w) => { const g = grp(x, z, ry); box(w, 1.5, .35, M.darkwood, 0, 0, 0, { parent: g }); const cs = [0xd23a3a, 0x2f6bff, 0xf5c542, 0x14c38e, 0xffffff, 0x222222, 0xe07a2f];
      for (let r = 0; r < 4; r++) for (let i = 0; i < Math.floor(w / .26); i++) { const b = box(.22, .3, .02, mat(cs[(r * 3 + i) % 7], { roughness: .6 }), -w / 2 + .15 + i * .26, .2 + r * .33, .19, { parent: g }); b.rotation.x = -.15; }
      nav.markRect(x, z, w, .35, ry * Math.PI / 180, .2); },
    // borne visio : écran sur pied, un conseiller répond à distance
    visio: (x, z, ry, sp) => { const g = grp(x, z, ry); cyl(.05, 1.1, M.frame, 0, 0, 0, { parent: g }); cyl(.25, .03, M.frame, 0, 0, 0, { parent: g }); box(.62, .95, .07, M.black, 0, 1.0, 0, { parent: g, r: .02 });
      const t = tex(256, 384, (c, W, H) => { c.fillStyle = "#0b1b4d"; c.fillRect(0, 0, W, H); c.fillStyle = "#c9d6ff"; c.fillRect(20, 20, W - 40, 220); c.fillStyle = "#e0b08a"; c.beginPath(); c.arc(W / 2, 110, 42, 0, 7); c.fill(); c.fillStyle = "#f5a524"; c.fillRect(W / 2 - 70, 160, 140, 80); c.fillStyle = "#fff"; c.font = "bold 26px Arial"; c.textAlign = "center"; c.fillText("Conseiller", W / 2, 290); c.font = "20px Arial"; c.fillText("en visio · 7j/7", W / 2, 325); c.fillStyle = "#14c38e"; c.fillRect(W / 2 - 60, 345, 120, 26); });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(.55, .86), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); p.position.set(0, 1.475, .04); g.add(p); nav.markDisc(x, z, .4);
      if (sp) { const [sx, sz] = toW(g, 0, .7); spot(Object.assign({ x: sx, z: sz, face: ry + 180, kind: "talk", dur: [7, 12] }, sp)); } },
    // guichet d'agence : comptoir, vitres, enseigne et cloison de marque derrière l'agent
    guichet: (x, z, ry, w, zone) => { const g = grp(x, z, ry); box(w, 1.05, .7, M.white, 0, 0, 0, { parent: g, r: .02 }); box(w + .06, .05, .78, M.oak, 0, 1.05, 0, { parent: g }); box(w, .12, .02, M.navy, 0, .8, .36, { parent: g });
      add(new THREE.BoxGeometry(w - .3, .55, .02), M.glass, 0, 1.4, .1, { parent: g, cast: false }); box(.45, .3, .03, M.black, -.3, 1.12, -.2, { parent: g, rx: -.2 }); box(.45, .3, .03, M.black, .6, 1.12, -.2, { parent: g, rx: -.2 });
      nav.markRect(x, z, w, .7, ry * Math.PI / 180, .2);
      const [px, pz] = toW(g, 0, -1.3); F.sign(px, 0, pz, ry, w + .3, 2.7, (c, W, H) => { c.fillStyle = "#14294b"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; c.font = `800 ${H * .2}px Arial`; c.textAlign = "center"; c.fillText("Keolis", W / 2, H * .38); c.font = `500 ${H * .055}px Arial`; c.fillText("Agence commerciale · Point Eskale", W / 2, H * .5); c.fillStyle = "#18c6b5"; c.fillRect(W * .3, H * .56, W * .4, H * .012); c.fillStyle = "#c9d6ff"; c.font = `500 ${H * .045}px Arial`; c.fillText("Abonnements · Titres · Information · Objets trouvés", W / 2, H * .66); }, { back: M.white });
      nav.markRect(px, pz, w + .3, .1, ry * Math.PI / 180, .15);
      const [ax, az] = toW(g, 0, -.6), [cx, cz] = toW(g, 0, .9), [dx, dz] = toW(g, w / 2 - .3, 1.5);
      spot({ zone, x: ax, z: az, face: ry, kind: "desk", who: "a", role: "desk" }); spot({ zone, x: cx, z: cz, face: ry + 180, kind: "talk", who: "v", dur: [6, 10] }); spot({ zone, x: dx, z: dz, face: ry + 180, kind: "wait", who: "v", dur: [5, 9] }); },
    // rangée de sièges sur poutre (salle d'attente d'agence)
    beam: (x, z, ry, n, sp, sm) => { const g = grp(x, z, ry), w = n * .56; sm = sm || M.navy; box(w, .06, .08, M.steel, 0, .32, 0, { parent: g }); for (const s of [-1, 1]) { box(.06, .32, .5, M.steel, s * (w / 2 - .25), 0, 0, { parent: g }); }
      for (let i = 0; i < n; i++) { const lx = -w / 2 + .28 + i * .56; box(.5, .05, .46, sm, lx, .42, .03, { parent: g, r: .02 }); const b = box(.5, .5, .04, sm, lx, .47, -.22, { parent: g, r: .02 }); b.rotation.x = -.12;
        if (sp) { const [sx, sz] = toW(g, lx, .05); spot(Object.assign({ x: sx, z: sz, face: ry, kind: "sit", seat: true }, sp)); } }
      nav.markRect(x, z, w, .55, ry * Math.PI / 180, .12); },
    // distributeur de titres
    tvm: (x, z, ry, sp) => { const g = grp(x, z, ry); box(.75, 1.8, .55, M.navy, 0, 0, 0, { parent: g, r: .04 }); const t = tex(200, 300, (c, W, H) => { c.fillStyle = "#e8eeff"; c.fillRect(0, 0, W, H); c.fillStyle = "#14294b"; c.fillRect(0, 0, W, 60); c.fillStyle = "#fff"; c.font = "bold 26px Arial"; c.textAlign = "center"; c.fillText("Titres", W / 2, 40); c.fillStyle = "#18c6b5"; for (let i = 0; i < 4; i++) c.fillRect(30, 90 + i * 48, W - 60, 34); });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(.42, .6), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); p.position.set(0, 1.2, .28); g.add(p); box(.3, .08, .05, M.black, 0, .7, .28, { parent: g });
      nav.markRect(x, z, .75, .55, ry * Math.PI / 180, .2); if (sp) { const [sx, sz] = toW(g, 0, .8); spot(Object.assign({ x: sx, z: sz, face: ry + 180, kind: "use", dur: [5, 8] }, sp)); } },
    // présentoir de fiches horaires
    rack: (x, z, ry) => { const g = grp(x, z, ry); box(.7, 1.5, .25, M.white, 0, 0, 0, { parent: g }); const cs = [0x14294b, 0x18c6b5, 0xf5a524, 0xd04a3a, 0x2f6bff];
      for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) box(.18, .26, .02, mat(cs[(r + i) % 5], { roughness: .6 }), -.22 + i * .22, .3 + r * .3, .14, { parent: g }); nav.markRect(x, z, .7, .25, ry * Math.PI / 180, .2); },
    // marquise d'entrée avec bandeau d'enseigne
    marquise: (x0, x1, z, depth, y, draw) => { const w = x1 - x0; box(w, .16, depth, M.white, (x0 + x1) / 2, y, z + depth / 2, { r: .03 }); F.sign((x0 + x1) / 2, y - .02, z + depth + .01, 0, w, .2, draw, { ppm: 200 }); },
    // totem signalétique double face
    totem: (x, z, ry, h, draw, m) => { const g = grp(x, z, ry); box(.8, h, .2, m || M.navy, 0, 0, 0, { parent: g, r: .03 }); for (const s of [1, -1]) { const t = tex(160, Math.round(160 * h / .7), draw); const p = new THREE.Mesh(new THREE.PlaneGeometry(.7, h - .1), mat(0xffffff, { map: t, roughness: .5 })); p.position.set(0, h / 2, s * .105); p.rotation.y = s > 0 ? 0 : Math.PI; g.add(p); }
      nav.markRect(x, z, .8, .2, ry * Math.PI / 180, .2); },
    // auvent en lames de chêne sur poteaux bois
    pergola: (x0, z0, x1, z1, y) => { const cols = []; for (let x = x0; x <= x1 + .01; x += (x1 - x0) / Math.max(1, Math.round((x1 - x0) / 3))) cols.push(x);
      for (const x of cols) { box(.2, y, .2, M.oak, x, 0, z1, {}); nav.markDisc(x, z1, .25); } box(x1 - x0 + .3, .28, .24, M.oak, (x0 + x1) / 2, y - .1, z1); box(x1 - x0 + .3, .28, .24, M.oak, (x0 + x1) / 2, y - .1, z0);
      for (let x = x0; x <= x1; x += .32) box(.08, .22, z1 - z0 + .3, M.oak, x, y + .18, (z0 + z1) / 2); box(x1 - x0 + .3, .06, z1 - z0 + .3, M.glass, (x0 + x1) / 2, y + .42, (z0 + z1) / 2, { cast: false }); }
  };
  F.M0 = M; F.box = box; F.cyl = cyl; F.nav = nav; D.build(F, spot, M);
  // zones : sol coloré (sélection) + numéro
  for (const zd of D.zones) { const [x0, z0, x1, z1] = zd.rect, w = x1 - x0, d = z1 - z0;
    const m = new THREE.MeshBasicMaterial({ color: CATS[zd.cat === "p" ? "p" : "v"].color, transparent: true, opacity: 0, depthWrite: false });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); pl.rotation.x = -Math.PI / 2; pl.position.set((x0 + x1) / 2, (zd.y || 0) + .072, (z0 + z1) / 2); pl.renderOrder = 1; pl.userData.zone = zd; root.add(pl); pick.push(pl);
    zones.push(Object.assign({ mesh: pl, mat: m, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, size: Math.max(w, d) }, zd)); }
  // second passage pour les cloisons basses ajoutées par le mobilier
  for (const w of D.walls.filter((q) => q.type === "low" && !q.done)) { w.done = true; const pts = w.pts; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), a = Math.atan2(bx - ax, bz - az) - Math.PI / 2;
    nav.markSeg(ax, az, bx, bz, .3); box(L + .06, w.h, .06, M.sageL, (ax + bx) / 2, 0, (az + bz) / 2, { ry: a }); } }
  // fusion du décor statique par matériau : quelques dizaines d'appels de rendu au lieu de plusieurs milliers
  { root.updateMatrixWorld(true); const skip = new Set(); cut.forEach((c) => c.g.traverse((o) => skip.add(o))); pick.forEach((o) => skip.add(o));
    const bins = new Map(), dead = [];
    root.traverse((o) => { if (!o.isMesh || skip.has(o) || o.material.transparent || o.material.isMeshBasicMaterial) return; const key = o.material.uuid + (o.castShadow ? "c" : "n") + (o.receiveShadow ? "r" : "");
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld); for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
      if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (!g.attributes.normal) g.computeVertexNormals(); g.clearGroups();
      if (!bins.has(key)) bins.set(key, { m: o.material, c: o.castShadow, r: o.receiveShadow, gs: [] }); bins.get(key).gs.push(g); dead.push(o); });
    for (const o of dead) o.parent.remove(o);
    for (const b of bins.values()) { const g = mergeGeometries(b.gs, false); if (!g) continue; const me = new THREE.Mesh(g, b.m); me.castShadow = b.c; me.receiveShadow = b.r; me.matrixAutoUpdate = false; root.add(me); b.gs.forEach((q) => q.dispose()); }
    root.children.filter((c) => c.isGroup && !c.children.length).forEach((c) => root.remove(c)); }
  const navV = Object.assign(Object.create(NavGrid.prototype), nav, { b: nav.b.slice() }); for (const [x0, z0, x1, z1] of D.staff || []) navV.markSeg(x0, z0, x1, z1, .45);
  return { D, scene, root, nav, navV, spots, zones, pick, M, cut };
}

/* ---------------- simulation des personnes ---------------- */
export class HubApp {
  constructor(canvas, opts = {}) {
    this.canvas = canvas; this.opts = opts;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!opts.capture });
    this.mob = matchMedia("(pointer:coarse)").matches || innerWidth < 820; this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.capture ? 1 : this.mob ? 1.5 : 2)); this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.02; this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.camera = new THREE.PerspectiveCamera(30, 1, .3, 400); this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: .07, minPolarAngle: .18, maxPolarAngle: 1.38, rotateSpeed: .6, zoomSpeed: .9, panSpeed: .8, screenSpacePanning: false });
    this.ray = new THREE.Raycaster(); this.mouse = new THREE.Vector2(); this.speed = 1; this.paused = false; this.time = 0; this.show = { v: true, p: true, a: true }; this.showNums = true; this.showFlows = false; this.focus = "all";
    this.listeners = {}; this.sel = null; this.selZone = null; this.follow = false; this.tween = null;
    canvas.addEventListener("pointerdown", (e) => { this._down = [e.clientX, e.clientY]; });
    canvas.addEventListener("pointerup", (e) => { if (this._down && Math.hypot(e.clientX - this._down[0], e.clientY - this._down[1]) < 5) this.click(e); });
    this.controls.addEventListener("start", () => { this.tween = null; this.shot = null; });
  }
  on(ev, f) { (this.listeners[ev] = this.listeners[ev] || []).push(f); } emit(ev, d) { (this.listeners[ev] || []).forEach((f) => f(d)); }
  load(key) {
    if (this.H) { this.H.scene.traverse((o) => { if (o.geometry && !Object.values(geoCache).includes(o.geometry)) o.geometry.dispose(); }); }
    S0 = 7; this.key = key; const H = this.H = buildHub(key); const sc = H.scene;
    if (!this.env) { const pm = new THREE.PMREMGenerator(this.renderer); this.env = pm.fromScene(new RoomEnvironment(), .04).texture; }
    sc.environment = this.env; sc.background = new THREE.Color(0xf4f4f2);
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd8d2c8, .55); sc.add(hemi);
    const [b0, b1, b2, b3] = H.D.bounds, cx = (b0 + b2) / 2, cz = (b1 + b3) / 2, ext = Math.max(b2 - b0, b3 - b1);
    const sun = new THREE.DirectionalLight(0xfff4e6, 2.4); sun.position.set(cx - ext * .45, ext * .9, cz + ext * .55); sun.target.position.set(cx, 0, cz); sc.add(sun, sun.target);
    sun.castShadow = true; const sz = this.opts.capture ? 4096 : this.mob ? 1024 : 2048; sun.shadow.mapSize.set(sz, sz); const s = sun.shadow.camera; s.left = -ext * .7; s.right = ext * .7; s.top = ext * .7; s.bottom = -ext * .7; s.near = 1; s.far = ext * 3; sun.shadow.bias = -.00025; sun.shadow.normalBias = .03; sun.shadow.radius = 4;
    const fill = new THREE.DirectionalLight(0xe8f0ff, .35); fill.position.set(cx + ext, ext * .4, cz - ext * .3); sc.add(fill);
    // portes automatiques : elles s'ouvrent quand quelqu'un approche ; la borne passe au vert (« je scanne mon titre, la porte s'ouvre »)
    { const fl = H.D.floor, fc = fl.reduce((o, q) => [o[0] + q[0] / fl.length, o[1] + q[1] / fl.length], [0, 0]);
      this.doors = (H.D.doors || []).map((d) => { const [x0, z0] = d.a, [x1, z1] = d.b, L = Math.hypot(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, g = new THREE.Group(); g.position.set(mx, 0, mz); g.rotation.y = Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2; sc.add(g);
        const leaves = [-1, 1].map((sg) => { const l = new THREE.Group(); const pn = new THREE.Mesh(new THREE.BoxGeometry(L / 2, 2.55, .03), H.M.glass); pn.position.y = 1.33; l.add(pn);
          for (const y of [.05, 2.6]) { const f = new THREE.Mesh(new THREE.BoxGeometry(L / 2, .06, .05), H.M.frame); f.position.y = y; l.add(f); } const f = new THREE.Mesh(new THREE.BoxGeometry(.05, 2.6, .05), H.M.frame); f.position.set(-sg * L / 4, 1.3, 0); l.add(f); l.position.x = sg * L / 4; g.add(l); return l; });
        let led = null; if (d.gate) { const [gx, gz] = d.gate, post = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1.1, 12), H.M.steel); post.position.set(gx, .55, gz); sc.add(post);
          const hd = new THREE.Mesh(new THREE.BoxGeometry(.22, .3, .14), H.M.navy); hd.position.set(gx, 1.22, gz); sc.add(hd); led = new THREE.Mesh(new THREE.BoxGeometry(.24, .07, .16), new THREE.MeshBasicMaterial({ color: 0x18c6b5, toneMapped: false })); led.position.set(gx, 1.41, gz); sc.add(led);
          for (const nv of [H.nav, H.navV]) nv.markDisc(gx, gz, .22); }
        let nx = (z1 - z0) / L, nz = -(x1 - x0) / L; if ((mx - fc[0]) * nx + (mz - fc[1]) * nz < 0) { nx = -nx; nz = -nz; }
        return { g, leaves, L, open: 0, led, mx, mz, nx, nz, s: 1 }; }); }
    // mode soir (HUB M) : rideaux baissés côté agence, éclairage chaud côté Hub
    this.lit = { hemi, sun, fill }; this.night = false; this.nightG = new THREE.Group(); this.nightG.visible = false; sc.add(this.nightG); this.renderer.toneMappingExposure = 1.02;
    const N = H.D.night; if (N) { const st = tex(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 16) { g.fillStyle = "#9aa1a8"; g.fillRect(0, y, w, 10); g.fillStyle = "#6f767d"; g.fillRect(0, y + 10, w, 6); } }, [1, 1]);
      for (const [x0, z0, x1, z1, y0, y1, label] of N.shutters) { const L = Math.hypot(x1 - x0, z1 - z0), t2 = st.clone(); t2.needsUpdate = true; t2.wrapS = t2.wrapT = THREE.RepeatWrapping; t2.repeat.set(L, (y1 - y0) * 1.2);
        const m = new THREE.Mesh(new THREE.BoxGeometry(L, y1 - y0, .04), mat(0xffffff, { map: t2, roughness: .5, metalness: .5 })); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.rotation.y = Math.atan2(x1 - x0, z1 - z0) - Math.PI / 2; m.castShadow = true; this.nightG.add(m);
        if (label) { const lt = tex(512, 160, (g, w, h) => { g.fillStyle = "#14294b"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.font = "800 52px Arial"; g.textAlign = "center"; g.fillText("Agence fermée", w / 2, 68); g.fillStyle = "#7fe0d6"; g.font = "600 36px Arial"; g.fillText(label, w / 2, 128); });
          const pl = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(L * .9, 1.6), .5), new THREE.MeshBasicMaterial({ map: lt, toneMapped: false })); pl.position.copy(m.position); pl.position.y = 1.7; pl.rotation.y = m.rotation.y; pl.translateZ(.03); this.nightG.add(pl); } }
      for (const [x, y, z, i] of N.lights) { const L = new THREE.PointLight(0xffc68a, i || 14, 11, 1.4); L.position.set(x, y, z); this.nightG.add(L); } }
    const catcher = new THREE.Mesh(new THREE.PlaneGeometry(ext * 6, ext * 6), new THREE.ShadowMaterial({ opacity: .12 })); catcher.rotation.x = -Math.PI / 2; catcher.position.set(cx, -.44, cz); catcher.receiveShadow = true; sc.add(catcher);
    this.home = { target: new THREE.Vector3(cx, .5, cz), dist: ext * 1.55, az: Math.PI * .23, el: .62 }; this.resetCamera(true);
    this.controls.minDistance = 3; this.controls.maxDistance = ext * 5;
    // personnes
    this.agents = []; this.flowGroup = new THREE.Group(); sc.add(this.flowGroup); this.labels = new THREE.Group(); sc.add(this.labels);
    this.zoneLabels = H.zones.map((z) => { const sp = this.badge(String(z.n), z.cat === "p" ? CATS.p.css : "#0b1b4d", 1); sp.position.set(z.label ? z.label[0] : z.cx, (z.y || 0) + 2.3, z.label ? z.label[1] : z.cz); sp.userData.zone = z; sc.add(sp); return sp; });
    const pop = H.D.population; let k = 0; for (const [cat, n] of Object.entries(pop)) for (let i = 0; i < n; i++) this.spawn(cat, k++, true);
    this.sel = null; this.selZone = null; this.follow = false; this.applyVisibility(); this.emit("load", this);
    for (let i = 0; i < 400; i++) this.step(.1, true);   // préchauffe : la scène démarre « vivante »
  }
  badge(text, color, scale = 1, arrow = false) { const c = document.createElement("canvas"), W = arrow ? (text.length > 4 ? 200 : 150) : 96; c.width = W; c.height = 96; const g = c.getContext("2d");
    g.fillStyle = color; g.strokeStyle = "#fff"; g.lineWidth = 8; if (arrow) { g.beginPath(); g.roundRect(6, 14, W - 12, 68, 34); g.fill(); g.stroke(); } else { g.beginPath(); g.arc(48, 48, 40, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = "#fff"; g.font = arrow ? "bold 40px Arial" : "bold 46px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, W / 2, 50);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true, sizeAttenuation: false }));
    if (this.mob) scale *= .62; sp.scale.set(.034 * scale * W / 96, .034 * scale, 1); sp.renderOrder = 10; return sp; }
  spawn(cat, k, initial) {
    const H = this.H, D = H.D; const p = buildPerson(cat, k); H.scene.add(p);
    const halo = new THREE.Mesh(G("halo", () => new THREE.RingGeometry(.3, .4, 40)), new THREE.MeshBasicMaterial({ color: CATS[cat].color, transparent: true, opacity: .85, depthWrite: false })); halo.rotation.x = -Math.PI / 2; halo.position.y = .07; halo.renderOrder = 2;
    const disc = new THREE.Mesh(G("disc", () => new THREE.CircleGeometry(.3, 32)), new THREE.MeshBasicMaterial({ color: CATS[cat].color, transparent: true, opacity: .18, depthWrite: false })); disc.rotation.x = -Math.PI / 2; disc.position.y = .068;
    const hg = new THREE.Group(); hg.add(halo, disc); H.scene.add(hg);
    const names = { v: ["Camille", "Paul", "Jeannine", "Sofia", "Malik", "Léa", "Hugo", "Inès", "Yanis", "Chloé", "Nora", "Théo", "Amel", "Louis", "Zoé", "Karim", "Emma", "Rayan", "Julie", "Arthur"], p: ["Karim, conducteur bus 20", "Nadia, conductrice tram", "Marc, conducteur car 59", "Sami, conducteur bus 9", "Élodie, conductrice TER", "Bruno, conducteur navette"], a: ["Inès, agente d'escale", "Thomas, agent d'escale", "Sarah, agente d'escale"] };
    const a = { cat, k, p, hg, halo, name: names[cat][k % names[cat].length], state: "idle", path: [], pi: 0, pos: new THREE.Vector3(), yaw: 0, ph: R() * 6, t: 0, plan: [], cur: null, from: "Extérieur", to: null, lane: (R() < .5 ? -1 : 1) * (.12 + R() * .1), alpha: 0, wait: initial ? R() * 18 : 2 + R() * 6, extra: R() * 6, speed: .95 + R() * .35 };
    if (cat === "a") { const desk = H.spots.filter((s) => s.who === "a" && !s.busy); const sp = desk[0]; if (sp) { sp.busy = a; a.pos.set(sp.x, 0, sp.z); a.yaw = sp.face * Math.PI / 180; a.cur = sp; a.state = "act"; a.mode = sp.kind; a.alpha = 1; a.wait = 1e9; a.fixed = true; a.to = sp.zone; a.from = sp.zone; } else a.roam = true; }
    if (a.state === "idle") { const sp = this.spawnPoint(cat); a.pos.set(sp[0], 0, sp[1]); a.state = "offstage"; a.p.visible = a.hg.visible = false; }
    const badge = this.badge("→", CATS[cat].css, .8, true); badge.visible = false; H.scene.add(badge); a.badge = badge; a.badgeText = "";
    p.traverse((o) => { if (o.isMesh) o.userData.agent = a; }); this.agents.push(a); return a;
  }
  spawnPoint(cat) { const D = this.H.D, list = cat === "p" ? D.spawn.p : D.spawn.v; const s = list[Math.floor(R() * list.length)]; return [s[0] + (R() - .5) * (s[2] || 0), s[1] + (R() - .5) * (s[3] || 0)]; }
  zoneOf(n) { return this.H.zones.find((z) => z.n === n); }
  makePlan(a) { const S = this.H.spots, D = this.H.D, shut = this.night && D.night ? D.night.closed : [], pickFrom = (f) => { const c = S.filter((s) => !s.busy && !shut.includes(s.zone) && f(s)); return c.length ? c[Math.floor(R() * c.length)] : null; }; const plan = [];
    if (a.cat === "v") { const want = []; const r = R();
      if (r < .4) want.push((s) => s.kind === "look" && s.who === "v"); if (R() < .35) want.push((s) => s.kind === "talk" && s.who === "v"); if (R() < .3) want.push((s) => s.kind === "use" && s.who === "v");
      want.push((s) => s.who === "v" && (s.kind === "sit" || s.kind === "work" || s.kind === "phone" || s.kind === "drink" || s.kind === "wait")); if (R() < .3) want.push((s) => s.kind === "look" && s.who === "v");
      for (const f of want) { const sp = pickFrom(f); if (sp && !plan.includes(sp)) plan.push(sp); } }
    else if (a.cat === "p") { for (const f of [(s) => s.who === "p" && (s.kind === "use"), (s) => s.who === "p" && (s.kind === "drink" || s.kind === "sit"), (s) => s.kind === "look" && R() < .6]) { const sp = pickFrom(f); if (sp && !plan.includes(sp)) plan.push(sp); } }
    else { const sp = pickFrom((s) => s.kind === "look" || s.kind === "wait"); if (sp) plan.push(sp); }
    return plan; }
  go(a, x, z, dest) { a.path = (a.cat === "v" ? this.H.navV : this.H.nav).path(a.pos.x, a.pos.z, x, z); a.pi = 1; a.state = "walk"; a.dest = dest; a.t = 0;
    a.to = dest ? dest.zone : null; a.badgeText = ""; this.refreshFlow(a); this.emit("agent", a); }
  next(a) { if (a.cur) { a.cur.busy = null; a.from = a.cur.zone; a.cur = null; }
    if (a.plan.length) { const sp = a.plan.shift(); if (sp.busy) return this.next(a); sp.busy = a; this.go(a, sp.x, sp.z, sp); }
    else { const ex = this.spawnPoint(a.cat); this.go(a, ex[0], ex[1], null); a.leaving = true; a.to = "sortie"; } }
  step(dt, quiet) { if (!this.H) return; if (!quiet && this.paused) dt = 0; dt *= this.speed; this.time += dt; const t = this.time;
    for (const a of this.agents) {
      if (a.nightOff) { a.p.visible = a.hg.visible = a.badge.visible = false; continue; }
      if (a.state === "offstage") { a.wait -= dt; if (a.wait <= 0) { const sp = this.spawnPoint(a.cat); a.pos.set(sp[0], 0, sp[1]); a.plan = this.makePlan(a); a.from = a.cat === "p" ? "Accès conducteurs" : "Extérieur"; a.leaving = false; a.p.visible = true; a.hg.visible = true; a.alpha = 0; a.bus = this.time + (4 + R() * 12) * 20; this.next(a); } continue; }
      if (a.state === "walk") { const tgt = a.path[a.pi]; if (!tgt) { this.arrive(a); continue; }
        let tx = tgt[0], tz = tgt[1]; const last = a.pi === a.path.length - 1; const prev = a.path[a.pi - 1] || [a.pos.x, a.pos.z];
        if (!last) { const dx = tx - prev[0], dz = tz - prev[1], L = Math.hypot(dx, dz) || 1; tx += (-dz / L) * a.lane * .0; tz += (dx / L) * a.lane * .0; }
        const dx = tx - a.pos.x, dz = tz - a.pos.z, dist = Math.hypot(dx, dz), ux = dx / (dist || 1), uz = dz / (dist || 1); let v = 1.25 * a.speed, sx = 0, sz = 0;
        // évitement local : on s'écarte de la personne qui est devant (de préférence par la droite) et on ralentit si elle est très proche
        const near = last ? Math.min(1, dist / .9) : 1;
        for (const b of this.agents) { if (b === a || b.state === "offstage") continue; const ox = b.pos.x - a.pos.x, oz = b.pos.z - a.pos.z, od = Math.hypot(ox, oz); if (od > 1.2 || od < .001) continue;
          const ahead = (ox * ux + oz * uz) / od; if (ahead < .1) continue; const lat = (ox * -uz + oz * ux) / od, side = Math.abs(lat) < .08 ? -1 : -Math.sign(lat), w = (1.2 - od) / 1.2 * ahead;
          sx += -uz * side * w * 1.6 * near; sz += ux * side * w * 1.6 * near; if (od < .55 && ahead > .5 && b.state === "walk") v *= Math.max(.45, (od - .2) / .35); }
        let mx = (ux * v + sx) * dt, mz = (uz * v + sz) * dt; const ml = Math.hypot(mx, mz), cap = 1.35 * a.speed * dt; if (ml > cap) { mx *= cap / ml; mz *= cap / ml; } if (ml > dist + .05 && !sx && !sz) { mx = dx; mz = dz; }
        const nav = a.cat === "v" ? this.H.navV : this.H.nav, inFree = nav.free(a.pos.x, a.pos.z); const ox0 = a.pos.x, oz0 = a.pos.z;
        if (!inFree || (last && dist < 1.6) || nav.free(a.pos.x + mx, a.pos.z + mz)) { a.pos.x += mx; a.pos.z += mz; } else { const f = Math.min(dist, v * dt); if (nav.free(a.pos.x + ux * f, a.pos.z + uz * f)) { a.pos.x += ux * f; a.pos.z += uz * f; } else if (nav.free(a.pos.x + ux * f, a.pos.z)) a.pos.x += ux * f; else if (nav.free(a.pos.x, a.pos.z + uz * f)) a.pos.z += uz * f; }
        // séparation douce : personne ne se traverse
        for (const b of this.agents) { if (b === a || b.state === "offstage") continue; const ox = a.pos.x - b.pos.x, oz = a.pos.z - b.pos.z, od = Math.hypot(ox, oz), rr = b.state === "walk" ? .46 : .34;
          if (od < rr && od > .001 && !(last && dist < .3)) { let px = ox / od * (rr - od) * .5, pz = oz / od * (rr - od) * .5; const fwd = px * ux + pz * uz; if (fwd < 0) { px -= fwd * ux; pz -= fwd * uz; } // on glisse sur le côté, on ne recule pas
            const lim = .6 * dt, pl = Math.hypot(px, pz); if (pl > lim) { px *= lim / pl; pz *= lim / pl; } if (!inFree || nav.free(a.pos.x + px, a.pos.z + pz)) { a.pos.x += px; a.pos.z += pz; } } }
        const step = Math.hypot(a.pos.x - ox0, a.pos.z - oz0); const hd = step > 1e-4 ? Math.atan2(a.pos.x - ox0, a.pos.z - oz0) : Math.atan2(ux, uz);
        let dy = hd - a.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; a.yaw += dy * Math.min(1, dt * 6);
        a.slow = step / Math.max(1e-4, dt); a.dbg = [mx / dt, mz / dt, inFree, sx, sz, v, ux, uz];
        a.ph += step / 1.32 * Math.PI * 2; a.mode = "walk";
        a.stuck = step < .15 * dt ? (a.stuck || 0) + dt : 0; if (a.stuck > 1.2 && dt > 0) { a.stuck = 0; const e = a.path[a.path.length - 1]; a.path = nav.path(a.pos.x, a.pos.z, e[0], e[1]); a.pi = 1; a.flowDirty = true; continue; }
        const dn = Math.hypot(tx - a.pos.x, tz - a.pos.z), nx2 = a.path[a.pi + 1];
        if (dn < (last ? .08 : .12) || (!last && dn < .5 && nx2 && nav.los(a.pos.x, a.pos.z, nx2[0], nx2[1]))) { a.pi++; if (a.pi >= a.path.length) this.arrive(a); }
        if (a.leaving) { const rem = a.path.length - a.pi; if (rem <= 1 && dist < 1.4) a.alpha = Math.max(0, Math.min(a.alpha, dist / 1.4)); } else a.alpha = Math.min(1, a.alpha + dt * 1.5);
      } else if (a.state === "act") { a.t += dt; if (a.cur) { let dy = a.cur.face * Math.PI / 180 - a.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; a.yaw += dy * Math.min(1, dt * 5); }
        a.alpha = Math.min(1, a.alpha + dt * 1.5); if (a.t > a.wait) { a.t = 0; this.next(a); } }
      // rendu
      const mode = a.state === "walk" ? "walk" : a.mode || "wait"; pose(a.p, mode === "wait" ? (a.k % 3 === 0 ? "phone" : "wait") : mode, a.ph, t, a.extra);
      a.p.position.set(a.pos.x, a.cur && a.cur.y ? a.cur.y : 0, a.pos.z); a.p.rotation.y = a.yaw; a.hg.position.set(a.pos.x, a.p.position.y, a.pos.z);
      if (a.p.userData.bag) { const b = a.p.userData.bag; b.visible = mode !== "sit" && mode !== "work"; b.position.set(mode === "walk" ? .32 : .38, 0, mode === "walk" ? -.45 : .1); b.rotation.x = mode === "walk" ? -.35 : 0; }
      const op = a.alpha * (this.focus === "all" || this.focus === a.cat ? 1 : .18); for (const m of a.p.userData.own) { m.transparent = op < .99; m.opacity = op; m.depthWrite = op > .5; }
      a.halo.material.opacity = .85 * op * (this.sel === a ? 1 : .85); a.halo.scale.setScalar(this.sel === a ? 1 + .15 * Math.sin(t * 5) : 1); a.hg.children[1].material.opacity = .18 * op;
      const vis = this.show[a.cat] && a.state !== "offstage"; a.p.visible = vis; a.hg.visible = vis;
      const dzn = a.to != null && a.to !== "sortie" ? String(a.to) : a.to === "sortie" ? "sortie" : ""; if (dzn !== a.badgeText) { a.badgeText = dzn; const nb = this.badge(dzn === "sortie" ? "sortie" : "→ " + dzn, CATS[a.cat].css, .8, true); a.badge.material.map.dispose(); a.badge.material = nb.material; a.badge.scale.copy(nb.scale); }
      a.badge.visible = vis && this.showNums && a.state === "walk" && !!dzn && (dzn !== "sortie" || this.sel === a); a.badge.position.set(a.pos.x, 2.25, a.pos.z); a.badge.material.opacity = op;
    }
    for (const d of this.doors || []) { let near = false; for (const a of this.agents) if (a.state === "walk" && !a.nightOff && Math.hypot(a.pos.x - d.mx, a.pos.z - d.mz) < 1.25) { near = true; break; }
      d.open += ((near ? 1 : 0) - d.open) * Math.min(1, (dt || .016) * 5); d.leaves.forEach((l, i) => { l.position.x = (i ? 1 : -1) * (d.L / 4 + d.open * d.L * .44); }); if (d.led) d.led.material.color.setHex(d.open > .3 ? 0x2ee59d : 0x18c6b5); }
    if (this.showFlows || this.sel) this.updateFlows();
    if (this.sel && this.follow) { const a = this.sel; this.controls.target.lerp(new THREE.Vector3(a.pos.x, 1, a.pos.z), .08); }
    for (const z of this.H.zones) { const on = this.selZone === z; z.mat.opacity += ((on ? .3 + .1 * Math.sin(this.time * 3) : 0) - z.mat.opacity) * .2; }
    for (const sp of this.zoneLabels) sp.visible = this.showNums;
    if (!quiet) this.emit("tick", this);
  }
  arrive(a) { if (a.leaving) { a.state = "offstage"; a.wait = 3 + R() * 10; a.p.visible = a.hg.visible = false; a.to = null; this.clearFlow(a); if (this.sel === a) this.emit("agent", a); return; }
    const sp = a.dest; if (!sp) { this.next(a); return; } a.cur = sp; a.state = "act"; a.mode = sp.kind; a.t = 0; a.wait = sp.dur[0] + R() * (sp.dur[1] - sp.dur[0]); a.pos.set(sp.x, 0, sp.z); this.clearFlow(a); this.emit("agent", a); }
  refreshFlow(a) { a.flowDirty = true; }
  clearFlow(a) { if (a.flow) { this.flowGroup.remove(a.flow); a.flow.geometry.dispose(); a.flow = null; } }
  updateFlows() { for (const a of this.agents) { const want = a.state === "walk" && this.show[a.cat] && (this.sel === a || (this.showFlows && (this.focus === "all" || this.focus === a.cat)));
      if (!want) { if (a.flow) this.clearFlow(a); continue; }
      if (!a.flow || a.flowDirty) { this.clearFlow(a); const pts = a.path.map((q) => new THREE.Vector3(q[0], .09, q[1])); if (pts.length < 2) continue;
        const curve = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) curve.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
        const geo = new THREE.TubeGeometry(curve, Math.max(8, pts.length * 12), this.sel === a ? .06 : .035, 6, false);
        a.flow = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: CATS[a.cat].color, transparent: true, opacity: this.sel === a ? .9 : .5, depthWrite: false })); a.flow.renderOrder = 3; this.flowGroup.add(a.flow); a.flowDirty = false;
        if (this.sel === a) { if (!this.destMark) { this.destMark = new THREE.Mesh(new THREE.RingGeometry(.35, .5, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); this.destMark.rotation.x = -Math.PI / 2; this.H.scene.add(this.destMark); }
          const e = a.path[a.path.length - 1]; this.destMark.position.set(e[0], .07, e[1]); this.destMark.material.color.set(CATS[a.cat].color); } } }
    if (this.destMark) { this.destMark.visible = !!(this.sel && this.sel.state === "walk"); this.destMark.scale.setScalar(1 + .2 * Math.sin(this.time * 4)); } }
  setNight(on) { const H = this.H, N = H && H.D.night; on = !!on && !!N; this.night = on; const L = this.lit; if (!L) return;
    L.hemi.intensity = on ? .1 : .55; L.hemi.color.setHex(on ? 0x8a9ccc : 0xffffff); L.sun.intensity = on ? .45 : 2.4; L.sun.color.setHex(on ? 0x8fa6e8 : 0xfff4e6); L.fill.intensity = on ? .04 : .35;
    H.scene.background.setHex(on ? 0x161c2b : 0xf4f4f2); H.scene.environment = on ? null : this.env; this.nightG.visible = on;
    for (const a of this.agents) { if (a.cat === "a" && a.fixed) a.nightOff = on && !!N && N.closed.includes(a.cur && a.cur.zone);
      if (on && !a.fixed && a.state !== "offstage") { a.plan = a.plan.filter((sp) => !N.closed.includes(sp.zone)); const d = a.state === "walk" ? a.dest : a.cur; if (d && N.closed.includes(d.zone)) { if (a.dest && a.dest !== a.cur) a.dest.busy = null; this.next(a); } } }
    this.emit("night", on); }
  applyVisibility() { if (!this.H) return; for (const a of this.agents) { const v = !a.nightOff && this.show[a.cat] && a.state !== "offstage"; a.p.visible = a.hg.visible = v; } }
  click(e) { const r = this.canvas.getBoundingClientRect(); this.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); this.ray.setFromCamera(this.mouse, this.camera);
    const people = []; for (const a of this.agents) if (a.p.visible) a.p.traverse((o) => { if (o.isMesh) people.push(o); });
    let hit = this.ray.intersectObjects(people, false)[0]; if (!hit) { // tolérance : personne la plus proche du rayon
      let best = null, bd = .5; for (const a of this.agents) { if (!a.p.visible) continue; const c = new THREE.Vector3(a.pos.x, 1, a.pos.z), d = this.ray.ray.distanceToPoint(c); if (d < bd) { bd = d; best = a; } } if (best) { this.selectAgent(best); return; } }
    if (hit) { this.selectAgent(hit.object.userData.agent); return; }
    const zs = this.ray.intersectObjects([...this.H.pick, ...this.zoneLabels], false)[0]; if (zs) { this.selectZone(zs.object.userData.zone); return; }
    this.selectAgent(null); this.selectZone(null, true); }
  selectAgent(a) { if (this.sel && this.sel !== a) this.clearFlow(this.sel); this.sel = a; if (a) { this.selZone = null; a.flowDirty = true; } else this.follow = false; this.emit("agent", a); }
  selectZone(z, silent) { if (this.sel) this.clearFlow(this.sel); this.selZone = z; this.sel = null; this.follow = false; if (z && !silent) this.flyTo(new THREE.Vector3(z.cx, (z.y || 0) + .5, z.cz), Math.max(9.5, z.size * 2.6)); this.emit("zone", z); }
  flyTo(target, dist) { const dir = this.camera.position.clone().sub(this.controls.target).normalize(); this.tween = { t: 0, ft: this.controls.target.clone(), tt: target.clone(), fp: this.camera.position.clone(), tp: target.clone().add(dir.multiplyScalar(dist)) }; }
  // en portrait (téléphone), on recule la caméra pour que tout le Hub tienne dans la largeur
  homeDist() { const a = this.camera.aspect || 1; return this.home.dist * (a < 1.1 ? Math.min(2.1, 1.0 / a) : 1); }
  resetCamera(instant) { const h = this.home, D = this.homeDist(), p = new THREE.Vector3(h.target.x + D * Math.cos(h.el) * Math.sin(h.az), h.target.y + D * Math.sin(h.el), h.target.z + D * Math.cos(h.el) * Math.cos(h.az));
    this.follow = false; if (instant) { this.camera.position.copy(p); this.controls.target.copy(h.target); this.controls.update(); this.tween = null; } else this.tween = { t: 0, ft: this.controls.target.clone(), tt: h.target.clone(), fp: this.camera.position.clone(), tp: p }; }
  setFollow(on) { this.follow = !!on && !!this.sel; if (this.follow) { const a = this.sel; this.flyTo(new THREE.Vector3(a.pos.x, 1, a.pos.z), this.mob ? 12 : 9); } }
  // plan de caméra de la visite : on rejoint le point de départ, puis balayage lent autour de l'espace (azimut et hauteur)
  sph(t, d, az, el) { return new THREE.Vector3(t.x + d * Math.cos(el) * Math.sin(az), t.y + d * Math.sin(el), t.z + d * Math.cos(el) * Math.cos(az)); }
  shotTo(target, dist, az0, az1, el0, el1, dur) { this.tween = { t: 0, dur: 1.6, ft: this.controls.target.clone(), tt: target.clone(), fp: this.camera.position.clone(), tp: this.sph(target, dist, az0, el0) };
    this.shot = { target: target.clone(), dist, az0, az1, el0, el1, t: 0, dur }; }
  // meilleur angle pour regarder un espace : là où le sol est dégagé devant lui, de préférence proche de l'orientation habituelle de la maquette
  bestView(z) { const nav = this.H.nav, ha = this.home.az; let best = 0, bs = -9;
    for (let k = 0; k < 36; k++) { const az = k * Math.PI / 18, sx = Math.sin(az), sz = Math.cos(az); let free = 0, n = 0; for (let r = .8; r <= 6; r += .25) { n++; if (nav.free(z.cx + sx * r, z.cz + sz * r)) free++; }
      const d = Math.atan2(Math.sin(az - ha), Math.cos(az - ha)), sc = free / n + .45 * Math.cos(d); if (sc > bs) { bs = sc; best = az; } } return best; }
  // vol vers un point de vue choisi (azimut, élévation), plus lent et plus doux que flyTo
  flyView(target, dist, az, el, dur = 1.6) { const p = new THREE.Vector3(target.x + dist * Math.cos(el) * Math.sin(az), target.y + dist * Math.sin(el), target.z + dist * Math.cos(el) * Math.cos(az));
    this.tween = { t: 0, dur, ft: this.controls.target.clone(), tt: target.clone(), fp: this.camera.position.clone(), tp: p }; }
  resize(w, h) { const a0 = this.camera.aspect; this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); if (this.H && Math.abs(a0 - w / h) > .3 && !this.sel) this.resetCamera(true); }
  render(dt) { if (this.tween) { const tw = this.tween; tw.t = Math.min(1, tw.t + dt / (tw.dur || .9)); const e = tw.t < .5 ? 4 * tw.t ** 3 : 1 - (-2 * tw.t + 2) ** 3 / 2; this.controls.target.lerpVectors(tw.ft, tw.tt, e); this.camera.position.lerpVectors(tw.fp, tw.tp, e); if (tw.t >= 1) this.tween = null; }
    else if (this.shot) { const s = this.shot; s.t = Math.min(1, s.t + dt / s.dur); const e = s.t < .5 ? 2 * s.t * s.t : 1 - (-2 * s.t + 2) ** 2 / 2;
      this.camera.position.copy(this.sph(s.target, s.dist, s.az0 + (s.az1 - s.az0) * e, s.el0 + (s.el1 - s.el0) * e)); this.controls.target.copy(s.target); if (s.t >= 1) this.shot = null; }
    this.controls.update(); this.cutaway(dt); this.renderer.render(this.H.scene, this.camera); }
  cutaway(dt) { const cp = this.camera.position, el = Math.atan2(cp.y - this.controls.target.y, Math.hypot(cp.x - this.controls.target.x, cp.z - this.controls.target.z));
    for (const c of this.H.cut) { const dx = cp.x - c.mx, dz = cp.z - c.mz, d = Math.hypot(dx, dz) || 1, f = (dx * c.nx + dz * c.nz) / d;
      const want = this.cutOn === false || el > 1.25 ? 1 : f > .25 ? .34 : 1; c.s += (want - c.s) * Math.min(1, (dt || .016) * 8); c.g.scale.y = c.s; c.g.visible = true; }
    for (const c of this.doors || []) { const dx = cp.x - c.mx, dz = cp.z - c.mz, d = Math.hypot(dx, dz) || 1, f = (dx * c.nx + dz * c.nz) / d; const want = this.cutOn === false || el > 1.25 ? 1 : f > .25 ? .34 : 1; c.s += (want - c.s) * Math.min(1, (dt || .016) * 8); c.g.scale.y = c.s; } }
}

/* =====================================================================================
   PLANS DES TROIS PROTOTYPES (mètres) — reconstruits d'après les visuels de référence
   ===================================================================================== */
const arc = (cx, cz, r, a0, a1, n = 10) => { const o = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; o.push([+(cx + r * Math.cos(a)).toFixed(3), +(cz + r * Math.sin(a)).toFixed(3)]); } return o; };
const T_ = (c, s, x, y, px, col, wt = 700, al = "center") => { c.font = `${wt} ${px}px Arial`; c.fillStyle = col; c.textAlign = al; c.fillText(s, x, y); };
const LAYOUTS = {
  /* ---------- HUB S : le café-tabac du village qui accueille le Point Eskale (≈ 80 m²) ---------- */
  S: () => {
    const floor = [[0, 0], [10, 0], [10, 6.5], ...arc(8.5, 6.5, 1.5, 0, 90, 6), [2.5, 8], ...arc(2.5, 5.5, 2.5, 90, 180, 8), [0, 0]];
    return { theme: { floor: "tiles", wall: 0xe9dcc4, rim: 0xf4ece0 }, bounds: [-4, -3, 14.5, 13.5], floor, site: [[-3.4, -1.2], [12.8, -1.2], [12.8, 8.5], [8.5, 12.4], [-3.4, 12.4]],
      walls: [ { type: "solid", pts: [[0, 0], [10, 0]] }, { type: "solid", pts: [[0, 0], [0, 3]] },
        { type: "glass", pts: [[0, 3], ...arc(2.5, 5.5, 2.5, 180, 90, 8).slice(0), [3.3, 8]].filter((p, i, A) => i === 0 || p[0] !== A[i - 1][0] || p[1] !== A[i - 1][1]).reduce((o, p, i) => (i === 0 ? [[0, 3], [0, 5.5]] : o.concat([p])), []) },
        { type: "glass", pts: [[4.9, 8], [8.5, 8], ...arc(8.5, 6.5, 1.5, 90, 0, 6), [10, 5.2]] },
        { type: "solid", pts: [[10, 5.2], [10, 2.6]] }, { type: "solid", pts: [[10, 1.2], [10, 0]] },
        { type: "solid", pts: [[6.6, 0], [6.6, 3.4], [8.0, 3.4]], accent: true }, { type: "solid", pts: [[9.3, 3.4], [10, 3.4]], accent: true } ], staff: [[8.0, 3.4, 9.3, 3.4], [10, 1.2, 10, 2.6]],
      zones: [ { n: 1, view: [20, 1.05], name: "Entrée", cat: "v", rect: [3.3, 7.0, 4.9, 8.8], fn: "Porte vitrée automatique depuis le parvis ; l'accès au Hub est libre." },
        { n: 2, name: "Comptoir du café · borne visio", cat: "v", rect: [.3, .3, 4.4, 3.9], fn: "Le bar du café-tabac et ses toilettes, avec l'écran d'horaires détaillés, le bouton d'alerte et la borne Eskale : un conseiller répond en visio, aide les personnes à mobilité réduite et prend en charge les correspondances menacées." },
        { n: 3, view: [70, 1.0], name: "Salle du café", cat: "v", rect: [3.6, 3.9, 7.2, 7.0], fn: "Tables bistrot pour attendre au chaud avec un café ; prises et Wi-Fi." },
        { n: 4, name: "Écran temps réel", cat: "v", rect: [8.1, 3.7, 9.9, 5.1], fn: "Prochains départs train, tram, bus et car, avec le statut « garanti »." },
        { n: 5, name: "Colis, casiers et distributeur", cat: "v", rect: [6.6, 3.5, 8.1, 5.0], fn: "Retrait de colis, consigne à bagages, boissons." },
        { n: 6, name: "Espace conducteurs", cat: "p", rect: [6.7, .1, 9.9, 3.3], fn: "Arrière-salle réservée au personnel : pause, café, casiers. Accès direct depuis l'extérieur par la porte de service." },
        { n: 7, name: "Terrasse", cat: "v", rect: [5.6, 8.8, 9.4, 10.6], fn: "Terrasse du café sous le store, face à l'arrêt de car." } ],
      spawn: { v: [[2.0, 11.8, 6, .6], [-3, 9.5, 0, 2]], p: [[12.3, 1.9, 0, 1.2]] },
      population: { v: 9, p: 3, a: 0 }, doors: [{ a: [3.3, 8], b: [4.9, 8], gate: [5.25, 7.45] }],
      build: (F, spot, M0) => {
        // le bar : arrière-bar et bouteilles, comptoir en zinc, tabourets, borne visio Eskale, presse et jeux
        F.backBar(2.95, .34, 0, 2.5); F.bar(3.0, 1.75, 0, 2.4, { zone: 2, who: "v" }); F.wc(.78, .82, 0, 1.3, 1.4, { zone: 2, who: "v" }); F.visio(.75, 3.05, 90, { zone: 2, who: "v" }); F.press(5.4, .3, 0, 1.9); F.plant(.8, 4.2, .9);
        F.sign(5.4, 1.75, .14, 0, 1.9, .5, (c, W, H) => { c.fillStyle = "#6b1d26"; c.fillRect(0, 0, W, H); T_(c, "PRESSE · JEUX · TABAC", W / 2, H * .64, H * .4, "#efe3cc"); });
        F.sign(2.95, 2.32, .1, 0, 2.4, .34, (c, W, H) => { c.fillStyle = "#2a1a12"; c.fillRect(0, 0, W, H); T_(c, "Café de la Gare", W / 2, H * .72, H * .62, "#e9c98f", 700); });
        F.sign(.13, .95, 2.3, 90, .4, .4, (c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = "#d63a3f"; c.beginPath(); c.arc(W / 2, H * .42, W * .3, 0, 7); c.fill(); T_(c, "SOS", W / 2, H * .48, W * .17, "#fff", 800); T_(c, "alerte", W / 2, H * .92, W * .13, "#0b1b4d", 600); }, { back: M0.white }); F.cam(6.3, 2.6, .12, 0); F.cam(9.85, 2.6, 4.9, -90); F.sign(7.3, 2.05, 3.53, 0, 1.6, .26, (c, W, H) => { c.fillStyle = "#18c6b5"; c.fillRect(0, 0, W, H); T_(c, "Retrait de colis · casiers", W / 2, H * .68, H * .5, "#0b1b4d", 700); });
        F.bistro(4.35, 4.9, 0, { zone: 3, who: "v" }); F.bistro(6.0, 6.2, 0, { zone: 3, who: "v" });
        F.tv(9.88, 1.25, 4.4, -90, 1.3, .75, { zone: 4, at: [[-.3, 1.3], [.4, 1.35]] });
        F.lockers(7.05, 3.85, 0, 2, { zone: 5, who: "v" }); F.vending(7.95, 3.9, 0, { zone: 5, who: "v" });
        F.sofa(7.08, 2.05, 90, 1.7, { zone: 6, who: "p", dur: [10, 18] }, M0.fabric); F.counter(9.15, .4, 0, 1.3, { zone: 6, who: "p" }); F.lockers(7.55, .35, 0, 2, { zone: 6, who: "p" });
        spot({ zone: 3, x: 3.0, z: 4.6, face: 90, kind: "wait", who: "v", dur: [5, 9] }); spot({ zone: 1, x: 4.2, z: 6.9, face: 180, kind: "wait", who: "v", dur: [4, 7] });
        // parvis
        F.bench(.4, 10.4, 0, 1.8); F.planter(-2.2, 9.0, 1.2, 1.2); F.planter(-2.2, 11.4, 1.2, .8); for (let i = 0; i < 4; i++) F.bollard(1.6 + i * 1.1, 9.2); F.tree(11.9, -.5, .8); F.plant(11.9, 4.2, .9);
        // façade : store banne bordeaux, carotte « TABAC », terrasse
        F.awning(2.6, 8.6, 8.12, 1.3, 2.85, (c, W, H) => { c.fillStyle = "#5e1b22"; c.fillRect(0, 0, W, H); T_(c, "CAFÉ – TABAC", W / 2, H * .72, H * .6, "#efe3cc", 700); T_(c, "Point Eskale", W * .88, H * .68, H * .42, "#7fe0d6", 700); T_(c, "Brasserie", W * .12, H * .68, H * .42, "#e2d2b4", 500); });
        F.sign(10.45, 2.0, 4.6, 0, .42, .75, (c, W, H) => { c.fillStyle = "#c8202b"; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W, H * .5); c.lineTo(W / 2, H); c.lineTo(0, H * .5); c.closePath(); c.fill(); c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); T_(c, "TABAC", 0, W * .15, W * .38, "#fff", 800); c.restore(); }, { alpha: true, both: true, ppm: 300 });
        F.bistro(6.4, 9.75, 0, { zone: 7, who: "v" }); F.bistro(8.3, 9.6, 0, { zone: 7, who: "v" });
      } };
  },
  /* ---------- HUB M : l'agence commerciale Keolis devenue Hub (≈ 240 m²) ---------- */
  M: () => {
    const floor = [[0, 0], [20, 0], [20, 9], ...arc(17, 9, 3, 0, 90, 8), [3, 12], ...arc(3, 9, 3, 90, 180, 8), [0, 0]];
    return { theme: { floor: "stone", wall: 0xf6f6f4, accent: 0x14294b }, bounds: [-4, -3, 27, 17], floor, site: [[-3.4, -1.4], [25.6, -1.4], [25.6, 12.6], [22.5, 15.6], [-3.4, 15.6]],
      walls: [ { type: "solid", pts: [[0, 0], [20, 0]] }, { type: "solid", pts: [[0, 0], [0, 1]] }, { type: "glass", pts: [[0, 1], [0, 9], ...arc(3, 9, 3, 180, 90, 8).slice(1), [4.4, 12]] },
        { type: "glass", pts: [[5.8, 12], [11.0, 12]] }, { type: "glass", pts: [[12.8, 12], [17, 12], ...arc(17, 9, 3, 90, 0, 8).slice(1)] }, { type: "solid", pts: [[20, 9], [20, 3.4]] }, { type: "solid", pts: [[20, 2.0], [20, 0]] },
        { type: "glass", pts: [[9.4, 0], [9.4, 12]] },
        { type: "solid", pts: [[17.4, 0], [17.4, 4.4]], accent: true }, { type: "solid", pts: [[17.4, 5.7], [17.4, 6], [20, 6]], accent: true } ], staff: [[17.4, 4.4, 17.4, 5.7], [20, 2.0, 20, 3.4]],
      zones: [ { n: 1, name: "Entrée de l'agence", cat: "v", rect: [4.4, 10.8, 5.8, 12.8], fn: "Partie agence : ouverte aux horaires de l'agence Keolis, fermée le soir." },
        { n: 2, name: "Guichet Keolis", cat: "v", rect: [2.6, 1.2, 6.8, 4.0], label: [7.4, 3.4], fn: "Le guichet de l'agence, avec l'équipe actuelle : titres, abonnements, information." },
        { n: 3, name: "Espace agence", cat: "v", rect: [.4, 4.4, 9.0, 11.4], label: [6.6, 9.4], fn: "Attente de l'agence en journée, distributeur de titres et fiches horaires." },
        { n: 4, name: "Entrée du Hub Eskale", cat: "v", rect: [11.0, 10.4, 13.6, 12.8], fn: "Je scanne mon titre, la porte s'ouvre ; sans titre, on reste dehors. Ouvert tard le soir, même quand l'agence est fermée." },
        { n: 5, name: "Salle d'attente Eskale", cat: "v", rect: [9.6, 5.4, 12.8, 10.3], fn: "Au chaud et assis, écran des départs, Wi-Fi, prises et toilettes ; caméras avec IA et bouton d'alerte." },
        { n: 6, name: "Espace de travail", cat: "v", rect: [12.9, .7, 17.2, 9.4], fn: "Postes individuels et table partagée pour travailler pendant l'attente." },
        { n: 7, name: "Colis et distributeurs", cat: "v", rect: [9.6, .1, 12.4, 1.6], fn: "Retrait de colis, casiers, café et snacks." },
        { n: 8, name: "Espace conducteurs", cat: "p", rect: [17.5, .1, 19.9, 5.9], fn: "Salle de pause et coin repas, toilettes et casiers, relève à l'abri ; porte de service." },
        { n: 9, view: [50, .42], name: "Parking vélos", cat: "v", rect: [20.8, 6.8, 24.8, 11.6], fn: "Abri couvert avec arceaux." } ],
      spawn: { v: [[8.5, 15.0, 12, .6], [-2.8, 8, 0, 4], [24.8, 13.8, 1, 1]], p: [[24.6, 2.7, 0, 1.2]] },
      population: { v: 20, p: 5, a: 1 }, doors: [{ a: [4.4, 12], b: [5.8, 12] }, { a: [11.0, 12], b: [12.8, 12], gate: [13.35, 11.0] }],
      night: { closed: [1, 2, 3], shutters: [[4.4, 12.16, 5.8, 12.16, 0, 3.0, "Hub Eskale à côté →"], [2.9, 2.64, 6.5, 2.64, 1.08, 2.7]],
        lights: [[11.4, 2.8, 8.2, 16], [14.6, 2.8, 7.4, 14], [14.4, 2.8, 2.6, 12], [18.7, 2.6, 3.0, 10], [11.9, 2.9, 12.9, 10], [10.3, 2.4, 3.3, 6]] },
      build: (F, spot, M0) => {
        // ===== partie AGENCE KEOLIS (gauche) : sol pierre, guichet, distributeur, fiches horaires =====
        F.guichet(4.7, 2.4, 0, 3.6, 2);
        F.sign(8.15, .55, .14, 0, 1.9, 1.5, (c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = "#14294b"; c.fillRect(0, 0, W, H * .16); T_(c, "Plan du réseau", W * .04, H * .11, H * .08, "#fff", 700, "left");
          const L = [["#d04a3a", [[.08, .3], [.4, .45], [.7, .4], [.94, .62]]], ["#2f6bff", [[.1, .85], [.35, .6], [.4, .45], [.6, .25], [.9, .2]]], ["#14c38e", [[.2, .2], [.4, .45], [.55, .75], [.85, .9]]], ["#f5a524", [[.05, .55], [.4, .45], [.75, .78]]]];
          for (const [col, pts] of L) { c.strokeStyle = col; c.lineWidth = H * .025; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo : c.moveTo).call(c, x * W, y * H)); c.stroke(); for (const [x, y] of pts) { c.fillStyle = "#fff"; c.strokeStyle = "#14294b"; c.lineWidth = 3; c.beginPath(); c.arc(x * W, y * H, H * .022, 0, 7); c.fill(); c.stroke(); } } }, { back: M0.white });
        F.beam(4.7, 6.2, 180, 5, { zone: 3 }); F.beam(4.7, 7.8, 180, 5, { zone: 3 }); F.tvm(1.0, 6.0, 90, { zone: 3, who: "v" }); F.rack(1.0, 8.2, 90); F.plant(8.6, 10.9, .9); F.plant(.7, 1.6, .9);
        F.sign(9.25, 1.0, 8.0, -90, 2.2, 1.1, (c, W, H) => { c.fillStyle = "#14294b"; c.fillRect(0, 0, W, H); T_(c, "Agence Keolis", W / 2, H * .3, H * .2, "#fff", 800); T_(c, "Lun – Sam · 8h30 – 18h30", W / 2, H * .55, H * .13, "#c9d6ff", 500); c.fillStyle = "#18c6b5"; c.fillRect(W * .12, H * .68, W * .76, H * .2); T_(c, "Le soir : Hub Eskale à côté →", W / 2, H * .82, H * .12, "#0b1b4d", 700); }, { back: M0.white });
        // ===== partie HUB ESKALE (droite) : sol bois, salle d'attente, travail, casiers, conducteurs =====
        F.floorPatch([[9.45, 0], [20, 0], [20, 9], ...arc(17, 9, 3, 0, 90, 8), [9.45, 12]], M0.wood);
        F.beam(10.9, 8.2, -90, 4, { zone: 5 }, M0.tealB); F.beam(12.4, 8.2, -90, 4, { zone: 5 }, M0.tealB);
        F.tv(9.56, 1.25, 6.2, 90, 1.5, .85, { zone: 5, at: [[-.4, 1.0], [.4, 1.0]] });
        F.sign(9.56, .9, 10.0, 90, 1.7, 1.2, (c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); T_(c, "eskale", W * .44, H * .34, H * .26, "#14294b", 800); c.fillStyle = "#18c6b5"; c.beginPath(); c.arc(W * .74, H * .3, H * .035, 0, 7); c.fill(); T_(c, "Hub d'attente · ouvert le soir", W / 2, H * .56, H * .1, "#4a5670", 600); c.fillStyle = "#14294b"; c.fillRect(W * .1, H * .68, W * .8, H * .2); T_(c, "Entrée avec votre titre", W / 2, H * .82, H * .11, "#fff", 700); }, { back: M0.white });
        F.sign(9.56, 1.1, 11.4, 90, .45, .45, (c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = "#d63a3f"; c.beginPath(); c.arc(W / 2, H * .42, W * .3, 0, 7); c.fill(); T_(c, "SOS", W / 2, H * .48, W * .17, "#fff", 800); T_(c, "alerte", W / 2, H * .92, W * .13, "#0b1b4d", 600); }, { back: M0.white });
        spot({ zone: 4, x: 12.75, z: 11.0, face: 90, kind: "use", who: "v", dur: [2, 4] });
        F.lockers(10.4, .32, 0, 2, { zone: 7, who: "v" }); F.vending(11.75, .4, 0, { zone: 7, who: "v" }); F.sign(10.4, 2.05, .12, 0, 1.5, .26, (c, W, H) => { c.fillStyle = "#18c6b5"; c.fillRect(0, 0, W, H); T_(c, "Retrait de colis · casiers", W / 2, H * .68, H * .5, "#0b1b4d", 700); });
        F.wc(10.25, 3.3, 90, 2.0, 1.4, { zone: 5, who: "v" }); F.cam(14.2, 2.6, .12, 0); F.cam(16.9, 2.6, .12, 0); F.cam(9.5, 2.6, 7.0, 90);
        F.cubicle(13.6, 1.2, 0, { zone: 6, who: "v" }); F.cubicle(15.2, 1.2, 0, { zone: 6, who: "v" }); F.cubicle(13.6, 3.9, 0, { zone: 6, who: "v" }); F.cubicle(15.2, 3.9, 0, { zone: 6, who: "v" });
        F.tableChairs(15.4, 7.6, 2.4, 1.0, 0, { zone: 6, who: "v", kind: "work", dur: [14, 24] }); F.sofa(15.8, 10.6, 180, 2.4, { zone: 5, who: "v" }); F.plant(16.9, 6.2, .9);
        F.tableChairs(18.7, 3.0, .9, .8, 0, { zone: 8, who: "p", dur: [10, 18] }); F.counter(18.3, .4, 0, 1.4, { zone: 8, who: "p" }); F.lockers(19.6, 1.5, -90, 3, { zone: 8, who: "p" }); F.tv(18.7, 1.4, 5.86, 180, 1.1, .62, { zone: 8, who: "p", at: [[0, 1.2]] });
        // façade : deux entrées, deux enseignes
        F.marquise(3.9, 6.3, 12.1, 1.3, 3.05, (c, W, H) => { c.fillStyle = "#14294b"; c.fillRect(0, 0, W, H); T_(c, "Keolis · Agence", W / 2, H * .76, H * .66, "#fff", 800); });
        F.marquise(10.5, 13.4, 12.1, 1.3, 3.05, (c, W, H) => { c.fillStyle = "#18c6b5"; c.fillRect(0, 0, W, H); T_(c, "eskale · Hub d'attente", W / 2, H * .76, H * .62, "#0b1b4d", 800); });
        F.totem(1.8, 14.0, 0, 2.6, (c, W, H) => { c.fillStyle = "#14294b"; c.fillRect(0, 0, W, H); T_(c, "Keolis", W / 2, H * .14, W * .26, "#fff", 800); c.fillStyle = "#18c6b5"; c.fillRect(W * .2, H * .18, W * .6, 4); T_(c, "Agence", W / 2, H * .27, W * .15, "#c9d6ff", 500); T_(c, "+ Hub Eskale", W / 2, H * .33, W * .14, "#7fe0d6", 600);
          [["Bus", "#d04a3a"], ["Car", "#f5a524"], ["Tram", "#2f6bff"], ["Vélo", "#14c38e"]].forEach(([s, col], i) => { c.fillStyle = col; c.fillRect(W * .18, H * (.44 + i * .12), W * .64, H * .085); T_(c, s, W / 2, H * (.5 + i * .12), W * .15, "#fff", 700); }); });
        F.shelter(20.8, 6.8, 24.8, 11.6); for (let i = 0; i < 5; i++) F.bike(22.8, 7.6 + i * .85, 0, [0x2f6bff, 0x14c38e, 0x22252c, 0xd04a3a, 0xe6e6e6][i]);
        F.planter(-2.0, 13.6, 2.4, 1.0); F.planter(16.2, 14.4, 2.6, .9); F.bench(5.5, 14.4, 0, 2); for (let i = 0; i < 3; i++) F.bollard(7.0 + i * 1.0, 13.4); F.tree(-2.2, 2.0, .9); F.tree(25.2, -.6, .8);
        spot({ zone: 1, x: 5.1, z: 10.5, face: 180, kind: "wait", who: "v", dur: [4, 7] }); spot({ zone: 9, x: 21.9, z: 9.2, face: 90, kind: "use", who: "v", dur: [5, 8] });
      } };
  },
  /* ---------- HUB L : le nouveau bâtiment Eskale, pavillon bois et verre (≈ 420 m²) ---------- */
  L: () => {
    const floor = [[0, 0], [30, 0], [30, 11], ...arc(27, 11, 3, 0, 90, 8), [3, 14], ...arc(3, 11, 3, 90, 180, 8), [0, 0]];
    return { theme: { wallMat: "clad", rim: 0xf2efe9 }, bounds: [-4, -4, 37.5, 19], floor, site: [[-3.4, -3.2], [36.6, -3.2], [36.6, 14.6], [33.6, 17.6], [-3.4, 17.6]],
      walls: [ { type: "solid", pts: [[0, 0], [17.4, 0]] }, { type: "solid", pts: [[18.8, 0], [30, 0]] }, { type: "solid", pts: [[0, 0], [0, 1]] },
        { type: "glass", pts: [[0, 1], [0, 11], ...arc(3, 11, 3, 180, 90, 8).slice(1), [11.4, 14]] }, { type: "glass", pts: [[13.4, 14], [27, 14], ...arc(27, 11, 3, 90, 0, 8).slice(1)] }, { type: "solid", pts: [[30, 11], [30, 0]] },
        { type: "solid", pts: [[0, 6.6], [5.6, 6.6]] }, { type: "solid", pts: [[7.2, 6.6], [8, 6.6], [8, 4.2]] }, { type: "glass", pts: [[8, 4.2], [8, .3]] },
        { type: "solid", pts: [[14.2, 0], [14.2, 3.6], [16.2, 3.6]], accent: true }, { type: "solid", pts: [[17.6, 3.6], [19.4, 3.6], [19.4, 0]], accent: true } ], staff: [[16.2, 3.6, 17.6, 3.6], [17.4, 0, 18.8, 0]],
      zones: [ { n: 1, view: [200, .6], name: "Entrée", cat: "v", rect: [11.4, 12.6, 13.4, 14.6], fn: "Grande entrée vitrée sur le parvis ; accès libre." },
        { n: 2, name: "Conseiller en visio", cat: "v", rect: [10.9, 7.8, 14.1, 11.2], fn: "Sans agent sur place : bornes visio avec un conseiller, bouton d'alerte et caméras avec IA." },
        { n: 3, name: "Salon d'attente", cat: "v", rect: [14.3, 4.6, 19.8, 11.4], fn: "Canapés et fauteuils au centre du Hub, prises et Wi-Fi." },
        { n: 4, name: "Espace de travail", cat: "v", rect: [20.3, 4.8, 25.6, 10.4], fn: "Grandes tables partagées pour travailler pendant l'attente." },
        { n: 5, name: "Cabines téléphoniques", cat: "v", rect: [20.6, .1, 27.6, 2.4], fn: "Cabines vitrées pour un appel au calme." },
        { n: 6, view: [262, .6], name: "Écrans multimodaux", cat: "v", rect: [26.6, 3.8, 29.9, 9.2], fn: "Mur d'écrans : train, tram, bus, car en temps réel et statut « garanti »." },
        { n: 7, name: "Café et restauration", cat: "v", rect: [.1, .1, 7.9, 6.5], fn: "Café en concession et tables pour se restaurer." },
        { n: 8, name: "Colis, toilettes et services", cat: "v", rect: [8.3, .1, 13.6, 4.2], fn: "Retrait de colis, consigne, toilettes, distributeurs." },
        { n: 9, name: "Espace conducteurs", cat: "p", rect: [14.3, .1, 19.3, 3.5], fn: "Réservé au personnel : salle de pause, café, casiers ; accès par la porte de service à l'arrière." },
        { n: 10, view: [50, .42], name: "Parking vélos", cat: "v", rect: [30.8, 5.2, 35.2, 12.4], fn: "Abri couvert, arceaux et recharge pour vélos électriques." },
        { n: 11, name: "Salon d'entrée", cat: "v", rect: [3.5, 8.0, 9.4, 12.8], fn: "Fauteuils près de l'entrée, mur végétal." } ],
      spawn: { v: [[12.4, 17.0, 14, .6], [-2.8, 10, 0, 5], [35.8, 15.8, 1, 1]], p: [[18.1, -2.6, 2, 0]] },
      population: { v: 34, p: 7, a: 0 }, doors: [{ a: [11.4, 14], b: [13.4, 14], gate: [13.85, 13.4] }],
      build: (F, spot, M0) => {
        F.counter(2.0, .4, 0, 3.2, { zone: 7, who: "v" }); F.tableChairs(2.4, 3.2, 1.4, .8, 0, { zone: 7, who: "v" }); F.tableChairs(5.6, 3.2, 1.4, .8, 0, { zone: 7, who: "v" }); F.tableChairs(2.4, 5.4, 1.4, .7, 0, { zone: 7, who: "v" }, 1);
        F.greenWall(.4, 6.78, 5.4, 6.78, 2.5); F.plant(7.4, .6, 1); F.plant(.6, 7.4, 1);
        F.lockers(9.4, .32, 0, 4, { zone: 8, who: "v" }); F.vending(11.4, .4, 0, { zone: 8, who: "v" }); F.vending(12.5, .4, 0, { zone: 8, who: "v" });
        F.visio(11.9, 9.6, 0, { zone: 2, who: "v" }); F.visio(13.1, 9.6, 0, { zone: 2, who: "v" }); F.plant(10.2, 7.6, 1);
        F.wc(9.3, 3.2, 0, 2.0, 1.4, { zone: 8, who: "v" }); F.sign(9.4, 2.05, .12, 0, 1.6, .26, (c, W, H) => { c.fillStyle = "#18c6b5"; c.fillRect(0, 0, W, H); T_(c, "Retrait de colis · casiers", W / 2, H * .68, H * .5, "#0b1b4d", 700); }); F.sign(20.1, .95, .14, 0, .4, .4, (c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = "#d63a3f"; c.beginPath(); c.arc(W / 2, H * .42, W * .3, 0, 7); c.fill(); T_(c, "SOS", W / 2, H * .48, W * .17, "#fff", 800); T_(c, "alerte", W / 2, H * .92, W * .13, "#0b1b4d", 600); }, { back: M0.white }); F.sign(10.6, .95, 9.6, 0, .4, .4, (c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = "#d63a3f"; c.beginPath(); c.arc(W / 2, H * .42, W * .3, 0, 7); c.fill(); T_(c, "SOS", W / 2, H * .48, W * .17, "#fff", 800); T_(c, "alerte", W / 2, H * .92, W * .13, "#0b1b4d", 600); }, { back: M0.white });
        F.cam(6.5, 2.6, .12, 0); F.cam(24.2, 2.6, .12, 0); F.cam(29.85, 2.6, 10.2, -90);
        F.rug(16.8, 8.2, 4.4, 4); F.coffeeTable(16.8, 8.2, .5); F.sofa(16.8, 6.1, 0, 2.6, { zone: 3 }); F.sofa(16.8, 10.3, 180, 2.6, { zone: 3 }); F.armchair(14.7, 8.2, 90, { zone: 3 }); F.armchair(18.9, 8.2, -90, { zone: 3 });
        F.tableChairs(22.8, 6.0, 3.2, 1.0, 0, { zone: 4, who: "v", kind: "work", dur: [14, 24] }); F.tableChairs(22.8, 9.2, 3.2, 1.0, 0, { zone: 4, who: "v", kind: "work", dur: [14, 24] });
        F.booth(21.6, 1.4, 0, { zone: 5, who: "v" }); F.booth(23.3, 1.4, 0, { zone: 5, who: "v" }); F.booth(25.0, 1.4, 0, { zone: 5, who: "v" }); F.plant(26.8, .6, 1);
        F.tv(29.87, 1.25, 5.2, -90, 1.6, .9, { zone: 6, at: [[-.4, 1.6], [.5, 1.7]] }); F.tv(29.87, 1.25, 7.4, -90, 1.6, .9, { zone: 6, at: [[0, 1.6]] }); F.tv(28.0, 1.4, .13, 0, 1.8, 1.0, { zone: 6, at: [[-.3, 1.7], [.6, 1.8]] });
        F.greenWall(20.6, .14, 20.6, .14, 1); F.greenWall(19.62, 4.6, 19.62, 4.6, 1);
        F.tableChairs(15.6, 1.9, .9, .8, 0, { zone: 9, who: "p", dur: [10, 18] }); F.counter(18.95, 1.8, -90, 1.4, { zone: 9, who: "p" }); F.lockers(14.55, .35, 0, 2, { zone: 9, who: "p" }); F.tv(16.8, 1.4, 3.47, 180, 1.0, .58, { zone: 9, who: "p", at: [[.3, 1.1]] });
        F.rug(6.4, 10.3, 3.2, 2.6); F.coffeeTable(6.4, 10.3, .42); for (const [x, z, ry] of [[5.25, 9.55, 55], [7.55, 9.55, -55], [5.25, 11.1, 125], [7.55, 11.1, -125]]) F.armchair(x, z, ry, { zone: 11 });
        F.greenWall(3.6, 7.6, 9.4, 7.6, 2.2); F.plant(9.8, 12.9, 1); F.plant(14.4, 12.9, 1); F.plant(26.8, 12.6, 1.1); F.plant(20.2, 12.4, .9); F.lamp(4.2, 12.2);
        F.shelter(30.8, 5.2, 35.2, 12.4); for (let i = 0; i < 7; i++) F.bike(33.0, 6.0 + i * .85, 0, [0x2f6bff, 0x14c38e, 0x22252c, 0xd04a3a, 0xe6e6e6, 0x2f6bff, 0x22252c][i]);
        F.planter(-2.0, 15.2, 2.6, 1.0); F.planter(20.5, 16.2, 3, .9); F.planter(29.2, 16.2, 2.2, .9); F.bench(5.8, 16.2, 0, 2.2); F.bench(25.8, 16.2, 0, 2.2); for (let i = 0; i < 6; i++) F.bollard(9.8 + i * 1.2, 15.4); F.tree(-2.2, 2.4, 1); F.tree(35.4, 2.4, .9); F.tree(35.6, -2.4, .8);
        // architecture : auvent en chêne sur le parvis, poteaux bois et brise-soleil le long de la façade, totem Eskale
        F.pergola(9.0, 14.5, 16.0, 17.3, 3.5); F.sign(12.5, 3.62, 17.43, 0, 6.2, .3, (c, W, H) => { c.fillStyle = "#14294b"; c.fillRect(0, 0, W, H); T_(c, "eskale", W * .42, H * .76, H * .72, "#fff", 800); c.fillStyle = "#18c6b5"; c.beginPath(); c.arc(W * .42 + H * 1.55, H * .66, H * .12, 0, 7); c.fill(); T_(c, "Keolis Mobility Hub", W * .78, H * .7, H * .42, "#c9d6ff", 600); });
        for (const x of [3.5, 6.0, 8.0, 17.0, 19.5, 22.0, 24.5, 27.0]) { F.cyl(.11, 3.3, M0.oak, x, 0, 14.6); F.nav.markDisc(x, 14.6, .3); } F.box(24.4, .1, .55, M0.oak, 15.0, 3.3, 14.55); for (let x = 3; x < 27.1; x += .6) F.box(.06, .5, .45, M0.oak, x, 2.85, 14.55);
        F.totem(18.0, 16.4, 0, 3.0, (c, W, H) => { c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); T_(c, "eskale", W / 2, H * .12, W * .27, "#14294b", 800); c.fillStyle = "#18c6b5"; c.beginPath(); c.arc(W * .86, H * .105, W * .04, 0, 7); c.fill(); T_(c, "by Keolis", W / 2, H * .17, W * .11, "#4a5670", 500);
          [["Train", "#14294b"], ["Tram", "#2f6bff"], ["Bus", "#d04a3a"], ["Car", "#f5a524"], ["Vélo", "#14c38e"]].forEach(([s, col], i) => { c.fillStyle = col; c.fillRect(W * .18, H * (.26 + i * .13), W * .64, H * .09); T_(c, s, W / 2, H * (.325 + i * .13), W * .14, "#fff", 700); }); }, M0.oak);
        spot({ zone: 1, x: 12.4, z: 12.4, face: 180, kind: "wait", who: "v", dur: [4, 7] }); spot({ zone: 10, x: 32.0, z: 9.0, face: 90, kind: "use", who: "v", dur: [5, 8] });
        spot({ zone: 3, x: 19.9, z: 11.8, face: 200, kind: "talk", who: "v", dur: [8, 12] }); spot({ zone: 3, x: 19.9, z: 12.6, face: 20, kind: "talk", who: "v", dur: [8, 12] }); spot({ zone: 6, x: 27.6, z: 9.8, face: 90, kind: "wait", who: "v", dur: [10, 16] });
      } };
  }
};
export const HUB_INFO = { S: { title: "HUB S · Point Eskale", sub: "Le bar-tabac ou le café du village, labellisé", desc: "Existant, équipé (1 à 2 k€) : écran d'horaires détaillés, conseiller en visio ; Wi-Fi, prises et café sont ceux du commerce. Coin réservé aux conducteurs." },
  M: { title: "HUB M · Agence Eskale", sub: "L'agence Keolis, coupée en deux", desc: "À gauche l'agence, avec l'équipe actuelle, fermée le soir ; à droite le Hub Eskale, ouvert tard avec son titre : caméras avec IA et bouton d'alerte." },
  L: { title: "HUB L · Pôle Eskale", sub: "Un local dans un grand pôle d'échanges, plus tard si besoin", desc: "Loué ou prêté, jamais acheté (100 à 250 k€) : café, salons, espace de travail, cabines, écrans multimodaux, parking vélos et espace conducteurs ; caméras avec IA, boutons d'alerte et visio avec un conseiller." } };
