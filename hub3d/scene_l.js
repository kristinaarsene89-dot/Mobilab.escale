// FORMAT L · Pôle Eskale : un pavillon neuf, vitré et habillé de chêne, au cœur du pôle d'échanges, face au tram.
import { THREE, MAT, std, glow, box, cyl, sph, group, mesh, tube, panel, text, wordmark, reseed, rnd, rr } from "./core.js";
import * as P from "./props.js";
import { person, pose, hold, LOOKS, randomLook, walker } from "./people.js";

export function buildL(root) {
  reseed(37); const X = 12, D = 10, H = 6;
  const roof = group(root), front = group(root), left = group(root), right = group(root), back = group(root), interior = group(root);
  // --- parvis, quai de tram, voies ---
  box(root, 80, .12, 8, MAT.pavers, 0, 0, 4); box(root, 80, .32, 3, MAT.concrete, 0, 0, 9.5); box(root, 80, .03, .3, std(0xf2f2ee), 0, .32, 8.15, { cs: false });
  box(root, 80, .06, 4.4, std(0x4b5a3b, { roughness: 1 }), 0, 0, 13.2); [12.4, 13.9].forEach((z) => [-.72, .72].forEach((d) => box(root, 80, .1, .08, MAT.steel, 0, .06, z + d * .5)));
  box(root, 80, .02, 12, MAT.asphalt, 0, -.02, 21.4); box(root, 200, .01, 200, std(0x34363a, { roughness: 1 }), 0, -.05, 0, { cs: false });
  for (let x = -30; x <= 30; x += 12) { cyl(root, .1, .12, 6.4, MAT.alu, x, 0, 15.8, { seg: 10 }); box(root, .08, .08, 3.4, MAT.alu, x, 6.2, 14.3); }
  tube(root, [[-40, 5.9, 13.2], [40, 5.9, 13.2]], .01, MAT.iron, { seg: 2 });
  P.tram(root, 2, 13.15, Math.PI / 2, { n: 3, dest: "L2  Aéroport" });
  const sh = group(root, -14, .32, 9.8); for (let x = -3; x <= 3; x += 3) box(sh, .1, 2.6, .1, MAT.alu, x, 0, -.8); box(sh, 7, .12, 2.2, std(0xdfe3e8), 0, 2.6, -.2); box(sh, 6.6, 2.1, .02, MAT.glass, 0, .3, -.85, { cs: false });
  P.screen(sh, 2, 2.0, -.78, .9, .34, [["L2", "Aéroport", "3 min", "#1f4fff"]], 0, "Tram");
  // --- pavillon : dalle de toit débordante, poteaux, murs-rideaux ---
  box(interior, 2 * X, .08, D, MAT.concrete, 0, 0, -D / 2);
  box(roof, 2 * X + 3, .45, D + 3, std(0xeeeeec, { roughness: .6 }), 0, H, -D / 2 + .5); box(roof, 2 * X + 3.02, .5, .1, MAT.oak, 0, H - .03, 1.05);
  box(roof, 2 * X - .2, .02, D - .2, MAT.oakLight, 0, H - .02, -D / 2, { cs: false }); // plafond en lames de chêne
  for (let x = -X + 1.2; x < X; x += 2.4) box(roof, .06, .06, D - .4, MAT.oak, x, H - .09, -D / 2, { cs: false });
  [[-6, -3.5], [6, -3.5], [-6, -7.5], [6, -7.5]].forEach(([x, z]) => box(roof, 2.2, .02, 1.2, glow(0xfff6e8, 1.6, 0xffffff), x, H - .1, z, { cs: false }));
  const curtain = (par, len, n, axis) => { // mur-rideau : vitrage, montants, traverse, bande de pastilles
    box(par, axis === "x" ? len : .04, H, axis === "x" ? .04 : len, MAT.glass, 0, 0, 0, { cs: false });
    for (let i = 0; i <= n; i++) { const o = -len / 2 + i * len / n; box(par, axis === "x" ? .08 : .2, H, axis === "x" ? .2 : .08, MAT.alu, axis === "x" ? o : 0, 0, axis === "x" ? 0 : o); }
    [0, 3.0].forEach((y) => box(par, axis === "x" ? len : .14, .1, axis === "x" ? .14 : len, MAT.alu, 0, y, 0)); };
  const fg = group(front, 0, 0, 0); curtain(fg, 2 * X, 16, "x");
  panel(front, 2 * X - .3, .45, (g, w, h) => { g.clearRect(0, 0, w, h); for (let x = h * .3; x < w; x += h * .48) for (let r = 0; r < 2; r++) { g.beginPath(); g.arc(x + r * h * .24, h * (.3 + r * .42), h * .16, 0, 7); g.fillStyle = "rgba(240,244,246,.8)"; g.fill(); } }, 0, 1.2, .03, { alpha: true, ppm: 120 });
  curtain(group(left, -X, 0, -D / 2), D, 6, "z"); curtain(group(right, X, 0, -D / 2), D, 6, "z");
  box(back, 2 * X + .4, H, .3, MAT.oak, 0, 0, -D - .15); for (let x = -X; x < X; x += .3) box(back, .06, H - .1, .04, MAT.oakLight, x + .15, 0, -D + .02, { cs: false });
  // porte à tambour animée + porte coulissante PMR
  const rev = group(front, 0, 0, 0); cyl(rev, 1.35, 1.35, 2.5, MAT.glass, 0, 0, 0, { open: true, cs: false, seg: 32 }); cyl(rev, 1.42, 1.42, .3, MAT.alu, 0, 2.5, 0, { seg: 32 }); cyl(rev, 1.4, 1.4, .03, MAT.aluLight, 0, 0, 0, { seg: 32 });
  const wings = group(rev, 0, 0, 0); for (let i = 0; i < 4; i++) { const wg = group(wings, 0, 0, 0, i * Math.PI / 2); box(wg, 1.3, 2.4, .03, MAT.glass, .66, .05, 0, { cs: false }); box(wg, .05, 2.4, .05, MAT.alu, 1.3, .05, 0); } cyl(wings, .06, .06, 2.45, MAT.alu, 0, 0, 0, { seg: 12 });
  box(front, 2.4, 2.6, .06, MAT.glass, 5.2, 0, .1, { cs: false }); box(front, 2.6, .25, .2, MAT.alu, 5.2, 2.6, .1); panel(front, .3, .3, (g, w, h) => { g.fillStyle = "#1f4fff"; g.fillRect(0, 0, w, h); text(g, "♿", w / 2, h * .78, h * .7, "#fff", 700, "center"); }, 6.2, 1.2, .14, { ppm: 300 });
  // signalétique : grandes lettres sur l'acrotère
  panel(roof, 7, 1.0, (g, w, h) => { g.clearRect(0, 0, w, h); wordmark(g, w * .3, h * .8, h * .9, "#ffffff"); text(g, "Pôle Eskale", w * .62, h * .72, h * .38, "#ffffff", 600); }, -7, H + .5, 1.12, { alpha: true, ppm: 140, emissive: 1.4 });
  // --- intérieur ---
  [[-6, -5], [6, -5]].forEach(([x, z]) => cyl(interior, .16, .16, H, MAT.white, x, 0, z, { seg: 20 }));
  // accueil + agent Eskale
  const desk = group(interior, -1.6, 0, -3.6); box(desk, 3.0, 1.05, .8, MAT.oakLight, 0, 0, 0, { r: .1 }); box(desk, 3.1, .05, .9, MAT.whiteGloss, 0, 1.05, 0, { r: .02 });
  panel(desk, 1.6, .3, (g, w, h) => { g.fillStyle = "#14294B"; g.fillRect(0, 0, w, h); text(g, "Accueil Eskale", w / 2, h * .7, h * .5, "#fff", 700, "center"); }, 0, .5, .41, { ppm: 300 });
  box(desk, .5, .32, .03, MAT.blackGlossy, -.6, 1.1, -.2); laptopLike(desk);
  function laptopLike(par) { box(par, .45, .02, .3, MAT.aluLight, .7, 1.1, -.1); }
  // grand écran des départs suspendu
  const board = group(interior, 3.4, 3.2, -5.2); [-1.6, 1.6].forEach((x) => cyl(board, .01, .01, H - 3.2 - 1.4, MAT.steel, x, 1.4, 0, { seg: 6 }));
  P.screen(board, 0, 0, 0, 4.2, 1.35, [["L2", "Aéroport", "3 min", "#1f4fff"], ["TER", "Cannes · voie B", "18:12", "#0b1b4d"], ["B20", "Jean Médecin", "6 min", "#14c38e"], ["59", "Carros · quai 4", "11 min", "#f5a524"], ["T1", "Port Lympia", "4 min", "#6ea8ff"]], 0, "Départs · Pôle Eskale");
  // casiers + espace de travail
  P.lockers(interior, -8.4, -9.6, 0, 12, 4); panel(interior, 1.4, .26, (g, w, h) => text(g, "Casiers  ·  consigne", w / 2, h * .72, h * .55, "#14294B", 700, "center"), -8.4, 2.35, -9.33, { alpha: true, ppm: 300 });
  [[-8.2, -6.4], [-8.2, -4.0]].forEach(([x, z], ti) => { const t = group(interior, x, 0, z); box(t, 3.4, .05, 1.0, MAT.oak, 0, .73, 0); [-1.6, 1.6].forEach((lx) => box(t, .06, .73, .9, MAT.greyDark, lx, 0, 0)); box(t, .3, .03, .1, glow(0x16A3A3, 1), 0, .78, 0, { cs: false });
    [-1, 0, 1].forEach((k) => { [-.6, .6].forEach((s) => { const ch = group(t, k * 1.05, 0, s * 1.15, s < 0 ? 0 : Math.PI); box(ch, .46, .06, .46, MAT.fabricGrey, 0, .45, 0, { r: .02 }); box(ch, .46, .42, .05, MAT.fabricGrey, 0, .5, -.24, { r: .02 }); [-.18, .18].forEach((cx) => box(ch, .03, .45, .4, MAT.greyDark, cx, 0, 0)); }); });
    P.deskLamp(t, -1.4, .755, 0); P.laptop(t, -.7, .755, -.15); P.laptop(t, .8, .755, .2, Math.PI); });
  [-8.2].forEach((x) => P.pendant(interior, x, H - 1.5, -5.2, 0xfff1d8, "linear"));
  // café
  const cafe = group(interior, 8.4, 0, -8.8); box(cafe, 5.4, 1.05, .8, MAT.oak, 0, 0, .3, { r: .05 }); box(cafe, 5.5, .05, .9, MAT.whiteGloss, 0, 1.05, .3); box(cafe, 5.4, .9, .5, MAT.oakLight, 0, 0, -.7); box(cafe, 5.4, .04, .55, MAT.marble, 0, .9, -.7);
  P.espresso(cafe, -1, .94, -.72); P.pastryCase(cafe, 1.4, 1.1, .3, 1.4); P.cups(cafe, .5, .94, -.75, 6);
  panel(cafe, 4.6, .9, (g, w, h) => { g.fillStyle = "#14294B"; g.fillRect(0, 0, w, h); text(g, "Café du Pôle", w * .05, h * .32, h * .22, "#fff", 800); ["Café  1,50", "Thé  2,00", "Viennoiserie  1,40", "Sandwich  4,90"].forEach((s, i) => text(g, s, w * (.05 + (i % 2) * .48), h * (.6 + Math.floor(i / 2) * .25), h * .13, "#cfe8e8", 500)); }, 0, 2.2, -.93, { emissive: 1.1, ppm: 200 });
  [6.6, 7.6, 8.6, 9.6].forEach((x) => P.stool(interior, x, -7.75));
  // salon face aux quais : bancs en chêne, plantes
  [[5.2, -1.1], [8.6, -1.1]].forEach(([x, z]) => { const b = group(interior, x, 0, z); box(b, 2.6, .42, .55, MAT.oak, 0, 0, 0); box(b, 2.5, .06, .5, MAT.fabricGrey, 0, .42, 0, { r: .02 }); });
  [[3.3, -.9], [6.9, -.9], [10.6, -1.0], [-11, -1], [-4.3, -8.8], [-11.2, -8.3], [4.2, -8.8]].forEach(([x, z], i) => P.plant(interior, x, z, { h: i % 2 ? 1.9 : 1.5, pr: .3, pot: .55, potMat: std(0x3a3d42, { roughness: .5 }) }));
  panel(interior, 1.8, .4, (g, w, h) => { g.fillStyle = "#e9eef3"; g.fillRect(0, 0, w, h); text(g, "Toilettes · Espace bébé · ♿", w / 2, h * .66, h * .38, "#14294B", 700, "center"); }, 1.0, 2.3, -9.95, { ppm: 300 });
  // --- extérieur : parvis, vélos, arbres, ville ---
  for (let i = 0; i < 6; i++) { const bx = -10 + i * .8; tube(root, [[bx, .1, 3.2], [bx, .8, 3.2], [bx, .8, 3.8], [bx, .1, 3.8]], .025, MAT.steel, { seg: 12 }); }
  for (let i = 0; i < 3; i++) { const b = group(root, -9.6 + i * 1.6, .12, 3.5, Math.PI / 2); [-.5, .5].forEach((z) => mesh(b, new THREE.TorusGeometry(.33, .025, 8, 24), MAT.rubber, 0, .35, z, { ry: Math.PI / 2, nouv: true })); tube(b, [[0, .35, -.5], [0, .7, -.1], [0, .7, .3], [0, .35, .5]], .025, std([0x16A3A3, 0xe5484d, 0x2b2e33][i], { metalness: .5, roughness: .4 }), { seg: 10 }); }
  [-16, 16, -24, 24].forEach((x, i) => P.tree(root, x, 4.2 + (i > 1 ? 2 : 0), { h: 7, grate: true }));
  P.streetLight(root, -8, 7, 0, 0xffe0b8, "modern"); P.streetLight(root, 10, 7, 0, 0xffe0b8, "modern");
  P.backdropBuilding(root, 0, 34, 90, 20, 10, Math.PI, { lit: .35 }); P.backdropBuilding(root, -32, -10, 30, 18, 14, .3, { lit: .25, mat: MAT.render }); P.backdropBuilding(root, 32, -10, 30, 20, 14, -.3, { lit: .25 });
  // --- personnes ---
  const agent = person(LOOKS.agentEskale); agent.position.set(-1.9, 0, -4.35); interior.add(agent);
  const lea = person(LOOKS.lea); lea.position.set(5.6, 0, -1.25); lea.rotation.y = 0; interior.add(lea); hold(lea, "coffee");
  const bag = box(interior, .32, .42, .2, std(0x16171a, { roughness: .8 }), 4.9, .48, -1.15, { r: .05 });
  const vis = person(randomLook(rnd, { coat: 0x3d4b66 })); vis.position.set(-1.6, 0, -2.6); vis.rotation.y = Math.PI; interior.add(vis);
  const workers = [[-9.25, -6.4 - .69, 0], [-7.15, -6.4 + .69, Math.PI], [-8.2, -4.0 - .69, 0]].map(([x, z, r], i) => { const p = person(randomLook(rnd, { coatLen: .42 })); p.position.set(x, 0, z); p.rotation.y = r; interior.add(p); return p; });
  const barista = person(Object.assign(randomLook(rnd, { coat: null }), { top: 0x14294B, apron: 0x2a2320, coat: undefined })); barista.position.set(7.4, 0, -9.35); interior.add(barista);
  const pc = person(randomLook(rnd, { coat: 0x8f4a35 })); pc.position.set(8.0, 0, -7.3); pc.rotation.y = Math.PI; interior.add(pc);
  const walkers = [[[-20, 2], [20, 2], [20, 2.6], [-20, 2.6]], [[0, 4], [0, .8], [0, -2], [-6.5, -2.2], [-6.5, -8], [-4, -8.3], [-4, -2.2], [0, -1.5], [0, 4]], [[-25, 9.2], [25, 9.2], [25, 9.8], [-25, 9.8]]].map((path, i) => { const p = person(randomLook(rnd)); p.position.y = i === 2 ? .32 : (i === 0 ? .12 : 0); root.add(p); return walker(p, path, 1.1 + i * .1); });
  const update = (t) => { wings.rotation.y = t * .35; pose(agent, "point", t); pose(lea, "sitcup", t, 1); pose(vis, "talk", t, 2); workers.forEach((p, i) => pose(p, "sitwork", t, i)); pose(barista, "serve", t, 4); pose(pc, "phone", t, 5); walkers.forEach((w, i) => w(t + i * 20)); };
  const street = []; root.traverse((o) => { if (o.isSpotLight) street.push(o); });
  return {
    key: "L", update,
    mood: { night: { top: 0x223459, hor: 0xe39a5e, fog: 0x8c6a5c, exp: .78, env: .35, sun: [0xffa860, 2.4, [-28, 7, 18]], hemi: [0x8597c0, 0x3a2e28, .28] },
            day: { top: 0x5f92cf, hor: 0xd4e0ec, fog: 0xbfcbd8, exp: .7, env: .7, sun: [0xfff4e6, 2.6, [-16, 26, 14]], hemi: [0xe3ecf8, 0x8b877d, .6] } },
    setMood(night) { street.forEach((s) => s.intensity = night ? 40 : 0); },
    views: { ensemble: { p: [17, 15, 17], t: [0, .5, -4.6], cut: true }, rue: { p: [-5.5, 1.95, 8.6], t: [0, 2.6, -3], cut: false }, interieur: { p: [10.5, 1.62, -3.2], t: [-6, 1.6, -6], cut: false } },
    hotspots: [
      { at: [0, 2.8, .2], t: "Un hall ouvert sur les quais", d: "Un pavillon neuf, vitré, relié directement au tram et aux trains. On y entre en continu, par la porte à tambour ou la porte automatique accessible.", v: { p: [-3.5, 1.8, 6.5], t: [0, 2, 0] } },
      { at: [-1.9, 2.0, -4.35], t: "L'agent Eskale", d: "En cas de retard, l'agent Eskale propose une solution : correspondance retenue, autre ligne, ou un moment à profiter sur place.", v: { p: [1.4, 1.6, -1.5], t: [-1.9, 1.4, -4.3] } },
      { at: [3.4, 4.8, -5.2], t: "Le grand écran des départs", d: "Tram, TER et bus du pôle en temps réel, lisibles depuis tout le hall. Les correspondances retenues s'y affichent.", v: { p: [3.4, 1.7, -.8], t: [3.4, 3.6, -5.2] } },
      { at: [-8.4, 2.4, -9.4], t: "Casiers et consigne", d: "Déposez sac ou valise le temps d'un rendez-vous : casiers à code, ouverts avec l'application.", v: { p: [-6.6, 1.65, -5.6], t: [-8.6, 1.2, -9.5] } },
      { at: [-8.2, 1.3, -5.2], t: "Espace de travail", d: "Postes au calme, prises, lampes et Wi-Fi rapide : l'attente devient du temps utile.", v: { p: [-4.6, 2.0, -3.0], t: [-8.4, .9, -5.6] } },
      { at: [8.4, 2.4, -8.8], t: "Le café du pôle", d: "Boissons chaudes et en-cas, avec vue sur les quais et l'écran des départs.", v: { p: [8.2, 1.65, -4.4], t: [8.4, 1.4, -9] } },
      { at: [5.6, 1.4, -1.2], t: "Un salon face au tram", d: "Café à la main, on voit son tram arriver. L'application prévient au bon moment pour sortir.", v: { p: [7.4, 1.5, -4.2], t: [5.2, 1.0, -.6] } },
      { at: [2, 3.6, 13.2], t: "Le tram, à 30 secondes", d: "Le quai du tram est juste devant la porte : on sort quand il arrive, pas avant.", v: { p: [8, 2.2, -.8], t: [0, 1.8, 12] } }],
    walk: { start: [-3.5, 6.2, 0], areas: [[-X + .3, -D + .4, X - .3, -.3], [-1.4, -.4, 1.4, .4], [4, -.4, 6.4, .4], [-35, .3, 35, 10.9]], blocks: [[-11.9, -9.9, -4.9, -8.9], [-3.2, -4.1, 0, -3.1], [5.6, -9.9, 11.9, -7.6], [-10, -7.1, -6.4, -5.7], [-10, -4.7, -6.4, -3.3], [3.8, -1.5, 9.95, -.6]] },
    cut: { walls: [{ o: front, n: [0, 1], at: [0, 0] }, { o: left, n: [-1, 0], at: [-X, -D / 2] }, { o: right, n: [1, 0], at: [X, -D / 2] }, { o: back, n: [0, -1], at: [0, -D] }], roof: [roof], upper: [], inside: [-X, -D, X, 0] },
  };
}
