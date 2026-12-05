// Personnages de maquette (style figurine d'architecte) : proportions réelles, vêtements, poses et marche.
import { THREE, std, MAT } from "./core.js";
const cache = {};
const G = (k, f) => cache[k] || (cache[k] = f());
const cap = (r, l) => G("c" + r + l, () => new THREE.CapsuleGeometry(r, l, 6, 14));
const M = {}; const mm = (c, r = .85) => M[c + "_" + r] || (M[c + "_" + r] = std(c, { roughness: r }));
function part(par, geo, mat, x, y, z) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; }
function pivot(par, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); par.add(g); return g; }

export const LOOKS = {
  lea: { skin: 0xe9c3a3, hair: 0x5a3a22, style: "bun", coat: 0xb98d5f, coatLen: .62, top: 0xf2ece2, pants: 0x4b6587, shoes: 0xf4f4f2, scarf: 0x6b1d27, bag: 0x16171a, f: true, h: 1.68 },
  barman: { skin: 0xdcae8c, hair: 0x8a8580, style: "short", top: 0xf1efe9, vest: 0x1f2633, pants: 0x23262c, shoes: 0x1a1a1a, apron: 0x2a2320, h: 1.76 },
  agentKeolis: { skin: 0xb98563, hair: 0x1a1410, style: "short", top: 0x22324f, hivis: true, pants: 0x1d2433, shoes: 0x111111, h: 1.8 },
  agentEskale: { skin: 0xe6bd9c, hair: 0x5b3a24, style: "long", top: 0xf5f5f2, jacket: 0x1d2b4a, scarf: 0x16A3A3, badge: true, pants: 0x1d2b4a, shoes: 0x151515, f: true, h: 1.7 },
};
const COATS = [0x2d3a4f, 0x6e2f2a, 0x35503f, 0xc4b49a, 0x3d4b66, 0x7c8087, 0x8f4a35, 0x1f2a44, 0x544870, 0x9c9488, 0x2b2b2e];
const SKIN = [0xf1cdb0, 0xe2b48f, 0xc68f67, 0x8f5d3f, 0x5e3d2a]; const HAIR = [0x1b1410, 0x3b2617, 0x6b4325, 0x9a7b55, 0xc9c4ba, 0x111111];
const PANTS = [0x1f2633, 0x2d3540, 0x3e4148, 0x5a4e40, 0x24334b, 0x4b6587];
export function randomLook(r, o = {}) { const f = r() < .5; return Object.assign({ skin: SKIN[Math.floor(r() * 5)], hair: HAIR[Math.floor(r() * 6)], style: f ? (r() < .5 ? "long" : "bun") : (r() < .2 ? "bald" : "short"), coat: COATS[Math.floor(r() * COATS.length)], coatLen: r() < .5 ? .62 : .42, top: 0xe8e4dc, pants: PANTS[Math.floor(r() * 6)], shoes: r() < .3 ? 0xeeeeee : 0x1d1d1f, scarf: r() < .35 ? COATS[Math.floor(r() * COATS.length)] : null, f, h: f ? 1.62 + r() * .1 : 1.72 + r() * .12 }, o); }

export function person(look) {
  const L = Object.assign({ h: 1.72 }, look), k = L.h / 1.72, root = new THREE.Group(), body = pivot(root, 0, 0, 0); body.scale.setScalar(k);
  const skin = mm(L.skin, .6), hair = mm(L.hair, .7), pants = mm(L.pants, .9), shoes = mm(L.shoes, .5);
  const outer = L.coat ?? L.jacket ?? L.vest ?? L.top, top = mm(L.top, .9);
  const hipY = .92, sw = L.f ? .19 : .21;
  // jambes
  const legs = [-1, 1].map((s) => { const hip = pivot(body, s * .095, hipY, 0); part(hip, cap(.072, .3), pants, 0, -.2, 0);
    const knee = pivot(hip, 0, -.43, 0); part(knee, cap(.058, .32), pants, 0, -.2, 0);
    const sh = part(knee, G("shoe", () => new THREE.BoxGeometry(.1, .08, .26).translate(0, 0, .04)), shoes, 0, -.43, 0); return { hip, knee }; });
  // buste
  const torso = pivot(body, 0, hipY, 0);
  part(torso, G("pelvis", () => new THREE.CapsuleGeometry(.14, .06, 6, 14).scale(1.12, 1, .78)), pants, 0, .04, 0);
  const chest = part(torso, G("chest" + L.f, () => new THREE.CapsuleGeometry(.15, .28, 8, 16).scale(L.f ? 1.08 : 1.22, 1, .72)), L.coat || L.jacket ? mm(outer, .9) : top, 0, .33, 0);
  if (L.vest) part(torso, G("vest", () => new THREE.CapsuleGeometry(.152, .24, 8, 16).scale(1.23, 1, .74)), mm(L.vest, .7), 0, .33, .002);
  if (L.apron) part(torso, G("apron", () => new THREE.BoxGeometry(.34, .62, .02)), mm(L.apron, .9), 0, .02, .13);
  if (L.hivis) { const hv = part(torso, G("hv", () => new THREE.CapsuleGeometry(.155, .26, 8, 16).scale(1.24, 1, .76)), std(0xd8e81a, { roughness: .6, emissive: 0x2a3000, emissiveIntensity: .4 }), 0, .34, 0);
    [.24, .38].forEach((y) => part(torso, G("hvs", () => new THREE.CylinderGeometry(.191, .191, .035, 20, 1, true).scale(1, 1, .6)), std(0xdfe3e6, { metalness: .8, roughness: .2 }), 0, y, 0)); }
  if (L.coat) { // manteau évasé
    const len = L.coatLen ?? .6; const cg = G("coat" + len, () => { const g = new THREE.CylinderGeometry(.205, .245, len, 20, 1, true); g.scale(1, 1, .7); return g; });
    const coat = part(torso, cg, mm(L.coat, .92), 0, .05 - len / 2 + .02, 0); coat.material.side = THREE.DoubleSide; root.userData.coat = coat; }
  if (L.jacket) part(torso, G("jk", () => new THREE.CylinderGeometry(.2, .215, .24, 20, 1, true).scale(1, 1, .7)), mm(L.jacket, .8), 0, .08, 0).material.side = THREE.DoubleSide;
  // cou, tête, cheveux
  part(torso, G("neck", () => new THREE.CylinderGeometry(.045, .05, .12, 12)), skin, 0, .6, 0);
  const head = pivot(torso, 0, .74, 0);
  part(head, G("head", () => new THREE.SphereGeometry(.1, 24, 18).scale(.88, 1.1, 1)), skin, 0, 0, 0);
  part(head, G("nose", () => new THREE.ConeGeometry(.016, .04, 8).rotateX(Math.PI / 2)), skin, 0, -.005, .095);
  if (L.style !== "bald") { part(head, G("hair", () => new THREE.SphereGeometry(.106, 24, 14, 0, Math.PI * 2, 0, Math.PI * .55).scale(.92, 1.08, 1.04)), hair, 0, .012, -.008);
    part(head, G("hairb", () => new THREE.SphereGeometry(.104, 20, 12, Math.PI * .15, Math.PI * .7, Math.PI * .3, Math.PI * .5).rotateY(Math.PI).scale(.92, 1.1, 1.05)), hair, 0, -.01, -.01); }
  if (L.style === "bun") part(head, G("bun", () => new THREE.SphereGeometry(.05, 14, 10)), hair, 0, .07, -.09);
  if (L.style === "long") part(head, G("long", () => new THREE.CapsuleGeometry(.075, .14, 6, 10).scale(1.3, 1, .6)), hair, 0, -.12, -.06);
  if (L.scarf) { const sc = mm(L.scarf, .95); part(torso, G("scarf", () => new THREE.TorusGeometry(.08, .04, 10, 20).rotateX(Math.PI / 2).scale(1.05, 1, .95)), sc, 0, .58, .005);
    part(torso, G("scarft", () => new THREE.BoxGeometry(.08, .32, .03)), sc, .05, .42, .12).rotation.z = .08; }
  if (L.badge) { part(torso, G("lan", () => new THREE.TorusGeometry(.1, .006, 4, 20, Math.PI).rotateZ(Math.PI)), mm(0x16A3A3, .5), 0, .55, .1).scale.set(1, 1.6, 1);
    part(torso, G("badge", () => new THREE.BoxGeometry(.06, .085, .008)), mm(0xffffff, .4), 0, .33, .118); }
  if (L.bag) { part(torso, G("bag", () => new THREE.BoxGeometry(.3, .4, .15).translate(0, 0, 0)), mm(L.bag, .8), 0, .34, -.2); }
  // bras
  const arms = [-1, 1].map((s) => { const sh = pivot(torso, s * sw, .52, 0); const sl = mm(outer, .9);
    part(sh, cap(.052, .22), sl, 0, -.15, 0); const el = pivot(sh, 0, -.3, 0); part(el, cap(.046, .2), sl, 0, -.13, 0);
    part(el, G("hand", () => new THREE.SphereGeometry(.042, 12, 10).scale(.8, 1.1, .6)), skin, 0, -.29, 0); return { sh, el }; });
  arms[0].sh.rotation.z = -.07; arms[1].sh.rotation.z = .07;
  root.userData = Object.assign(root.userData, { legs, arms, torso, head, body, k, look: L });
  root.traverse((o) => { if (o.isMesh) o.userData.person = root; });
  return root; }

// accessoires tenus en main
export function hold(p, what, side = 1) { const el = p.userData.arms[side === 1 ? 1 : 0].el; let m;
  if (what === "phone") m = part(el, G("phone", () => new THREE.BoxGeometry(.075, .15, .01)), std(0x111318, { roughness: .2 }), 0, -.31, .04);
  if (what === "cup") m = part(el, G("cup", () => new THREE.CylinderGeometry(.035, .028, .08, 14)), std(0xf4f1ea, { roughness: .4 }), 0, -.31, .05);
  if (what === "coffee") m = part(el, G("cof", () => new THREE.CylinderGeometry(.038, .03, .12, 14)), std(0x8a6a4a, { roughness: .8 }), 0, -.3, .05);
  if (what === "book") m = part(el, G("book", () => new THREE.BoxGeometry(.16, .22, .03)), std(0xb03a2e, { roughness: .8 }), 0, -.32, .06);
  if (what === "paper") m = part(el, G("paper", () => new THREE.BoxGeometry(.38, .3, .01)), std(0xece7dc, { roughness: .9 }), side * -.1, -.32, .1);
  if (what === "snack") m = part(el, G("snack", () => new THREE.BoxGeometry(.1, .14, .03)), std(0xf2b51d, { roughness: .4 }), 0, -.31, .05);
  return m; }

// poses : stand, sit, walk, phone, cup, lean, read, work
export function pose(p, kind, t = 0, ph = 0) {
  const u = p.userData, [lL, lR] = u.legs, [aL, aR] = u.arms, b = u.body, coat = u.coat;
  const set = (o, x = 0, y = 0, z = 0) => o.rotation.set(x, y, z);
  [lL.hip, lR.hip, lL.knee, lR.knee].forEach((o) => set(o)); set(aL.sh, 0, 0, -.07); set(aR.sh, 0, 0, .07); set(aL.el); set(aR.el); set(u.torso); set(u.head); b.position.y = 0;
  const breath = Math.sin(t * 1.6 + ph) * .012;
  if (kind === "walk") { const s = Math.sin(t * 6.2 + ph), c = Math.cos(t * 6.2 + ph);
    lL.hip.rotation.x = s * .42; lR.hip.rotation.x = -s * .42; lL.knee.rotation.x = Math.max(0, -c) * .7 + .05; lR.knee.rotation.x = Math.max(0, c) * .7 + .05;
    aL.sh.rotation.x = -s * .32; aR.sh.rotation.x = s * .32; aL.el.rotation.x = -.25; aR.el.rotation.x = -.25; b.position.y = Math.abs(c) * .025; u.torso.rotation.y = s * .05;
    if (coat) coat.rotation.x = 0; return; }
  if (kind.startsWith("sit")) { lL.hip.rotation.x = lR.hip.rotation.x = -1.5; lL.knee.rotation.x = lR.knee.rotation.x = 1.45; b.position.y = -.43; u.torso.rotation.x = -.04 + breath;
    if (coat) coat.visible = false; } else if (coat) coat.visible = true;
  if (kind === "sitcross") { lR.hip.rotation.x = -1.6; lR.hip.rotation.y = -.25; lR.knee.rotation.x = 1.2; lL.hip.rotation.y = .1; }
  u.torso.rotation.x += breath * .5; u.head.rotation.y = Math.sin(t * .4 + ph) * .25;
  const hand = (arm, sx, ex) => { arm.sh.rotation.x = sx; arm.el.rotation.x = ex; };
  if (kind === "phone" || kind === "sitphone") { hand(aR, -.35, -1.45); u.head.rotation.x = .35; u.head.rotation.y = 0; }
  if (kind === "cup" || kind === "sitcup") { hand(aR, -.25, -1.6 + Math.max(0, Math.sin(t * .7 + ph)) * .5); }
  if (kind === "read" || kind === "sitread") { hand(aR, -.5, -1.2); hand(aL, -.5, -1.2); aL.sh.rotation.z = -.25; aR.sh.rotation.z = .25; u.head.rotation.x = .4; u.head.rotation.y = 0; }
  if (kind === "work" || kind === "sitwork") { hand(aR, -.75, -.85); hand(aL, -.75, -.85); aL.sh.rotation.z = -.15; aR.sh.rotation.z = .15; u.head.rotation.x = .3; u.head.rotation.y = 0; }
  if (kind === "lean") { hand(aR, -.9, -.5); hand(aL, -.9, -.5); u.torso.rotation.x = .12; }
  if (kind === "point") { hand(aR, -1.35, -.15); aR.sh.rotation.z = .5; u.head.rotation.y = .4; }
  if (kind === "serve") { hand(aR, -.9, -.6); hand(aL, -.4, -1.1); }
  if (kind === "talk") { hand(aR, -.25, -.9 + Math.sin(t * 2 + ph) * .15); hand(aL, -.1, -.5); }
}

// promeneur sur un circuit [[x,z],...] ; arrêts optionnels {i: durée}
export function walker(p, path, speed = 1.15, stops = {}) { const pts = path.map(([x, z]) => new THREE.Vector2(x, z)); const seg = []; let L = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const d = a.distanceTo(b); seg.push({ a, b, d, L0: L }); L += d; }
  const stopT = Object.values(stops).reduce((s, v) => s + v, 0), tot = L / speed + stopT; let yaw = 0;
  return (t) => { let tt = t % tot, i = 0, acc = 0; for (i = 0; i < seg.length; i++) { const st = seg[i].d / speed; if (tt < acc + st) break; acc += st; if (stops[i + 1] && tt < acc + stops[i + 1]) { const b = seg[i].b; p.position.set(b.x, p.position.y, b.y); pose(p, stops[i + 1] > 4 ? "phone" : "stand", t); return; } acc += stops[i + 1] || 0; }
    i = Math.min(i, seg.length - 1); const s = seg[i], f = (tt - acc) / (s.d / speed); const x = s.a.x + (s.b.x - s.a.x) * f, z = s.a.y + (s.b.y - s.a.y) * f;
    const ty = Math.atan2(s.b.x - s.a.x, s.b.y - s.a.y); let dy = ty - yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI; yaw += dy * .12; p.rotation.y = yaw;
    p.position.set(x, p.position.y, z); pose(p, "walk", t); }; }
