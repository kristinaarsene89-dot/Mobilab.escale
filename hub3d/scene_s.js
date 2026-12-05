// FORMAT S · Point Eskale : le café-tabac du village, en face de l'arrêt de car, un soir d'hiver.
import { THREE, MAT, std, glow, box, cyl, sph, group, mesh, tube, panel, text, wordmark, departures, reseed, rnd, rr } from "./core.js";
import * as P from "./props.js";
import { person, pose, hold, LOOKS, randomLook, walker } from "./people.js";

export function buildS(root) {
  reseed(11); const W = 12, D = 7, GH = 3.6;
  const upper = group(root), roof = group(root), front = group(root), left = group(root), right = group(root), back = group(root), interior = group(root);
  // --- rue ---
  box(root, 60, .15, 3, MAT.pavers, 0, 0, 1.5); box(root, 60, .16, .25, std(0x8d8c88, { roughness: .8 }), 0, 0, 3.0);
  box(root, 60, .02, 7, MAT.asphalt, 0, -.02, 6.5); box(root, 60, .15, 3.2, MAT.pavers, 0, 0, 11.6); box(root, 60, .16, .25, std(0x8d8c88), 0, 0, 10.1);
  box(root, 120, .01, 120, MAT.snow, 0, -.05, 0, { cs: false });
  for (let i = 0; i < 6; i++) box(root, .5, .02, 3.2, std(0xf2f2ee, { roughness: .6 }), 9 + i * .9, 0, 6.5, { cs: false }); // passage piéton
  // neige tassée le long des bordures et des façades
  const snowLine = (x0, x1, z, w) => { for (let x = x0; x < x1; x += rr(.8, 1.6)) box(root, rr(.8, 1.8), rr(.03, .09), w * rr(.6, 1), MAT.snow, x, .14, z + rr(-.1, .1), { r: .02, cs: false }); };
  snowLine(-30, 30, 3.35, .45); snowLine(-30, 30, 9.8, .45); snowLine(-30, 30, 12.9, .6); snowLine(-30, -6.5, .25, .4); snowLine(6.5, 30, .25, .4);
  // --- façade du café (rez-de-chaussée) ---
  const wood = MAT.mahogany;
  box(front, .7, GH, .4, MAT.limestone, -5.65, 0, -.2); box(front, .7, GH, .4, MAT.limestone, 5.65, 0, -.2);
  box(front, 10.6, .6, .5, MAT.limestone, 0, GH, -.25); // linteau
  box(front, 3.8, .6, .14, wood, -3.2, 0, 0); box(front, 4.4, .6, .14, wood, 2.9, 0, 0); // soubassements
  [[-5.2, .2], [-1.2, .2], [.6, .2], [5.2, .2]].forEach(([x, w]) => box(front, w, 3.05, .18, wood, x, 0, 0));
  box(front, 10.6, .15, .18, wood, 0, 2.9, 0); box(front, 1.6, .08, .16, wood, -.3, 2.45, 0);
  box(front, 3.8, 2.3, .02, MAT.glass, -3.2, .6, 0, { cs: false }); box(front, 4.4, 2.3, .02, MAT.glass, 2.9, .6, 0, { cs: false }); box(front, 1.6, .4, .02, MAT.glass, -.3, 2.5, 0, { cs: false });
  [-3.2, 2.9].forEach((x) => box(front, .05, 2.3, .06, wood, x, .6, 0)); // petits bois
  const door = group(front, -1.1, 0, .02); box(door, .08, 2.45, .08, wood, .04, 0, 0); box(door, .08, 2.45, .08, wood, 1.56, 0, 0); box(door, 1.6, .1, .08, wood, .8, 0, 0); box(door, 1.6, .08, .08, wood, .8, 2.37, 0); box(door, 1.5, .35, .05, wood, .8, .1, 0);
  box(door, 1.44, 1.9, .02, MAT.glass, .8, .45, 0, { cs: false }); cyl(door, .015, .015, .6, MAT.chrome, 1.4, 1, .06, { seg: 8 });
  // vitrophanie Point Eskale sur la porte
  panel(door, .5, .5, (g, w, h) => { g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.fillStyle = "#14294B"; g.fill(); wordmark(g, w / 2, h * .54, w * .2); text(g, "POINT ESKALE", w / 2, h * .72, w * .065, "#cfe8e8", 700, "center", 2); text(g, "Attente au chaud", w / 2, h * .82, w * .055, "#ffffff", 500, "center"); }, .8, 1.35, .03, { alpha: true, ppm: 512 });
  panel(front, 1.6, .22, (g, w, h) => text(g, "Bar · Tabac · Presse · Jeux", w / 2, h * .7, h * .5, "#e9dcc3", 500, "center"), 2.9, 2.62, .02, { alpha: true, ppm: 300 });
  // store banne bordeaux + lambrequin « CAFÉ – TABAC »
  const aw = group(front, 0, 3.05, 0); const awn = box(aw, 11.4, .06, 1.5, MAT.burgundy, 0, 0, .72, { rx: .32 }); awn.position.y = -.24;
  const sn = box(aw, 11.2, .05, 1.3, MAT.snow, 0, 0, .7, { rx: .32 }); sn.position.y = -.17;
  panel(aw, 11.4, .34, (g, w, h) => { g.fillStyle = "#5e1b22"; g.fillRect(0, 0, w, h); text(g, "CAFÉ – TABAC", w / 2, h * .74, h * .62, "#efe3cc", 500, "center", 6); text(g, "Brasserie", w * .09, h * .7, h * .42, "#e2d2b4", 500, "center"); text(g, "Point Eskale", w * .91, h * .7, h * .42, "#e2d2b4", 500, "center");
    g.fillStyle = "#e9dcc3"; for (let x = 0; x < w; x += h * .5) { g.beginPath(); g.arc(x + h * .25, h, h * .12, Math.PI, 0); g.fill(); } }, 0, -.85, 1.45, { ppm: 160 });
  // carotte de tabac
  const car = group(front, 5.8, 3.9, .5); box(car, .06, .9, .06, MAT.iron, 0, -.2, 0); const dia = mesh(car, new THREE.OctahedronGeometry(.42, 0).scale(.32, 1, 1), std(0xc62828, { roughness: .4, emissive: 0x5a0000, emissiveIntensity: .8 }), 0, -.6, 0, { nouv: true });
  panel(car, .28, .5, (g, w, h) => { g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2); text(g, "TABAC", 0, w * .2, w * .48, "#fff", 800, "center"); g.restore(); }, 0, -.85, .14, { alpha: true, ppm: 300, ry: 0 });
  // applique murale
  const ap = group(front, -5.65, 3.0, .1); box(ap, .1, .2, .2, MAT.iron, 0, 0, .05); sph(ap, .09, glow(0xffc27a, 5, 0xffffff), 0, -.05, .22, { cs: false });
  // --- étages (fond de façade haussmannienne) ---
  box(upper, W, 6, .4, MAT.limestone, 0, GH + .6, -.2); box(upper, W + .2, .18, .6, MAT.limestone, 0, GH + .6, -.1); box(upper, W + .2, .18, .6, MAT.limestone, 0, GH + 3.4, -.1);
  [-3.7, 0, 3.7].forEach((x) => [GH + 1.1, GH + 3.9].forEach((y, f) => { const lit = (x === 0 && f === 0) || (x === 3.7 && f === 1);
    box(upper, 1.25, 2.1, .05, lit ? glow(0xffd29a, 1.1, 0x302418) : MAT.glassDark, x, y, .02, { cs: false }); box(upper, 1.4, .08, .3, MAT.limestone, x, y - .06, .1);
    [-.95, .95].forEach((s) => box(upper, .6, 2.1, .06, MAT.shutterBlue, x + s, y, .06));
    const bal = group(upper, x, y, .35); box(bal, 1.5, .04, .04, MAT.iron, 0, .95, 0); for (let i = 0; i <= 12; i++) box(bal, .015, .95, .015, MAT.iron, -.75 + i * .125, 0, 0); box(bal, 1.5, .1, .45, MAT.limestone, 0, -.1, -.15); }));
  box(upper, W, .3, D, MAT.plasterGrey, 0, GH + 6.6, -D / 2);
  mesh(upper, new THREE.BoxGeometry(W, .2, 3.2), MAT.zincRoof, 0, GH + 7.9, -.6, { rx: -1.05, nouv: true }); box(upper, W, .2, 4.6, MAT.zincRoof, 0, GH + 8.9, -4.6);
  [-3.7, 0, 3.7].forEach((x) => { const dm = group(upper, x, GH + 7.3, -.9); box(dm, 1.1, 1.4, 1, MAT.zincRoof, 0, 0, 0); box(dm, .8, 1, .03, MAT.glassDark, 0, .15, .51, { cs: false }); mesh(dm, new THREE.CylinderGeometry(.01, .85, .6, 4, 1).rotateY(Math.PI / 4).scale(1, 1, .9), MAT.zincRoof, 0, 1.7, 0, { nouv: true }); });
  [-4.5, 4.5].forEach((x) => box(upper, .8, 1.4, .6, std(0x9a5a3e, { roughness: .9 }), x, GH + 9, -3.5));
  // --- intérieur ---
  box(interior, W - .1, .04, D - .05, MAT.tomettes, 0, 0, -D / 2);
  box(roof, W, .3, D, MAT.plasterCream, 0, GH, -D / 2); // plafond
  box(roof, W - .4, .02, D - .4, MAT.plasterCream, 0, GH - .02, -D / 2, { cs: false });
  box(left, .3, GH, D, MAT.plasterCream, -W / 2 - .15, 0, -D / 2); box(right, .3, GH, D, MAT.plasterCream, W / 2 + .15, 0, -D / 2); box(back, W + .6, GH, .3, MAT.plasterCream, 0, 0, -D - .15);
  box(left, .06, 1.1, D - .5, MAT.walnut, -W / 2 + .03, 0, -D / 2 - .1); box(left, .08, .05, D - .5, MAT.walnut, -W / 2 + .04, 1.1, -D / 2 - .1);
  box(back, 5.6, 1.1, .06, MAT.walnut, -3.1, 0, -D + .03); box(back, 5.6, .05, .08, MAT.walnut, -3.1, 1.1, -D + .04);
  box(interior, W - .2, .12, .06, MAT.walnut, 0, GH - .14, -D + .04); // corniche
  // comptoir
  const bar = group(interior, 0, 0, 0); const bx0 = .2, bx1 = 5.2, bz = -3.95;
  box(bar, bx1 - bx0, 1.08, .7, MAT.mahogany, (bx0 + bx1) / 2, 0, bz); for (let x = bx0 + .5; x < bx1; x += .6) box(bar, .5, .7, .02, MAT.walnut, x, .2, bz + .36);
  box(bar, bx1 - bx0 + .1, .04, .82, MAT.zinc, (bx0 + bx1) / 2, 1.08, bz + .04); box(bar, bx1 - bx0 + .12, .06, .06, MAT.zinc, (bx0 + bx1) / 2, 1.06, bz + .46);
  tube(bar, [[bx0, .18, bz + .5], [bx1, .18, bz + .5]], .022, MAT.chrome, { seg: 2 }); box(bar, .7, 1.08, 1.7, MAT.mahogany, bx1 + .35, 0, bz - .5); box(bar, .78, .04, 1.78, MAT.zinc, bx1 + .35, 1.08, bz - .5);
  P.cakeDome(bar, 1.0, 1.12, bz + .1); const pc = P.pastryCase(bar, 4.35, 1.12, bz, 1.2);
  [2.0, 2.15, 2.3].forEach((x) => { cyl(bar, .025, .025, .35, MAT.chrome, x, 1.12, bz - .1, { seg: 10 }); box(bar, .03, .12, .03, MAT.blackGlossy, x, 1.47, bz - .05); });
  box(bar, .38, .25, .32, MAT.greyDark, .62, 1.12, bz - .05, { r: .03 }); box(bar, .3, .14, .02, glow(0x58d68d, .8), .62, 1.25, bz + .11, { cs: false });
  // bloc de recharge sur le comptoir et téléphone branché
  const ch = group(bar, 3.55, 1.12, bz + .22); box(ch, .32, .07, .12, MAT.whiteGloss, 0, 0, 0, { r: .015 }); [-.1, 0, .1].forEach((x) => { cyl(ch, .022, .022, .005, MAT.greyDark, x, .07, 0, { seg: 12 }); }); box(ch, .3, .02, .005, glow(0x16A3A3, 1.2), 0, .02, .062, { cs: false });
  box(ch, .075, .008, .15, std(0x111318, { roughness: .2 }), .3, 0, .08); tube(ch, [[0, .07, 0], [.08, .09, .05], [.22, .01, .09], [.3, .01, .02]], .004, MAT.whiteGloss, { seg: 12 });
  panel(ch, .2, .06, (g, w, h) => text(g, "RECHARGE", w / 2, h * .75, h * .7, "#14294B", 800, "center"), 0, .07, .061, { ppm: 600 });
  [1.2, 2.2, 2.9].forEach((x) => P.stool(interior, x, bz + .75));
  // arrière-bar : meuble, miroir, étagères, bouteilles, machine à expresso
  box(interior, 5.2, .9, .55, MAT.mahogany, 2.9, 0, -D + .3); box(interior, 5.3, .04, .6, MAT.marble, 2.9, .9, -D + .3);
  box(interior, 5.2, 1.5, .03, MAT.mirror, 2.9, 1.25, -D + .02, { cs: false }); box(interior, 5.4, .1, .08, MAT.walnut, 2.9, 2.75, -D + .05);
  [1.35, 1.75, 2.15].forEach((y) => { box(interior, 5.2, .03, .24, MAT.walnut, 2.9, y, -D + .14); P.bottles(interior, .4, y + .03, -D + .14, 5.0, 26); });
  P.espresso(interior, 3.3, .94, -D + .3); P.cups(interior, 1.0, .94, -D + .32, 5);
  // banquette en moleskine et tables
  box(interior, .5, .45, 5.2, MAT.leatherRed, -5.65, 0, -4.0, { r: .05 }); box(interior, .14, .6, 5.2, MAT.leatherRed, -5.88, .45, -4.0, { r: .05 });
  [-5.6, -4.1, -2.6].forEach((z) => { P.bistroTable(interior, -4.75, z); P.rattanChair(interior, -4.0, z, -Math.PI / 2); });
  P.bistroTable(interior, -2.0, -5.4); P.rattanChair(interior, -2.0, -4.75, Math.PI); P.rattanChair(interior, -1.35, -5.4, -Math.PI / 2); P.rattanChair(interior, -2.65, -5.4, Math.PI / 2);
  P.bistroTable(interior, -2.0, -2.2); P.rattanChair(interior, -2.0, -1.55, Math.PI); P.rattanChair(interior, -2.65, -2.2, Math.PI / 2);
  P.bistroTable(interior, 1.8, -1.3); P.rattanChair(interior, 1.8, -.65, Math.PI); P.rattanChair(interior, 1.15, -1.3, Math.PI / 2);
  P.bistroTable(interior, 3.9, -1.3); P.rattanChair(interior, 3.9, -.65, Math.PI); P.rattanChair(interior, 4.55, -1.3, -Math.PI / 2);
  // décor mural
  [-5.6, -4.1, -2.6].forEach((z, i) => P.frame(interior, -W / 2 + .03, 1.7, z, .55, .42, Math.PI / 2));
  P.frame(interior, -3.1, 1.6, -D + .03, 1.2, .8, 0, (g, w, h) => { g.fillStyle = "#1f2622"; g.fillRect(0, 0, w, h); text(g, "Ardoise du jour", w / 2, h * .2, h * .11, "#f3efe6", 600, "center"); ["Café  1,40", "Chocolat chaud  3,00", "Croque-monsieur  6,50", "Soupe du jour  5,00"].forEach((s, i) => text(g, s, w * .1, h * (.38 + i * .15), h * .085, "#e8e2d4", 500)); });
  const clk = group(interior, -.6, 2.6, -D + .03); cyl(clk, .22, .22, .04, MAT.whiteGloss, 0, 0, 0, { rx: Math.PI / 2 }); cyl(clk, .23, .23, .03, MAT.iron, 0, 0, -.01, { rx: Math.PI / 2, open: true }); box(clk, .012, .15, .01, MAT.iron, 0, -.01, .045, { rz: .5 }); box(clk, .012, .1, .01, MAT.iron, 0, -.01, .047, { rz: 2.3 });
  // coin Eskale : écran des départs + borne visio Keolis
  P.screen(interior, W / 2 - .04, 1.55, -2.4, 1.05, .62, [["400", "Vence", "12 min"], ["400", "Cagnes", "24 min"], ["59", "Carros", "31 min", "#f5a524"]], -Math.PI / 2);
  panel(interior, .9, .16, (g, w, h) => { g.fillStyle = "#14294B"; g.fillRect(0, 0, w, h); wordmark(g, w * .2, h * .74, h * .62); text(g, "Point Eskale", w * .62, h * .7, h * .48, "#fff", 600, "center"); }, W / 2 - .03, 2.25, -2.4, { ry: -Math.PI / 2, ppm: 400, emissive: .8 });
  const kio = group(interior, W / 2 - .45, 0, -1.25, -Math.PI / 2); box(kio, .5, .12, .4, MAT.whiteGloss, 0, 0, 0, { r: .04 }); box(kio, .14, 1.0, .14, MAT.whiteGloss, 0, .1, -.05, { r: .05 }); const hd = group(kio, 0, 1.15, 0); hd.rotation.x = -.25;
  box(hd, .46, .62, .12, MAT.whiteGloss, 0, 0, 0, { r: .05 }); panel(hd, .38, .5, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1d3a6b"); gr.addColorStop(1, "#0e1e3c"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "#e9c3a3"; g.beginPath(); g.arc(w / 2, h * .36, w * .16, 0, 7); g.fill(); g.fillStyle = "#14294B"; g.fillRect(w * .24, h * .52, w * .52, h * .3); g.fillStyle = "#16A3A3"; g.fillRect(w * .44, h * .52, w * .12, h * .12);
    text(g, "Agent Keolis en visio", w / 2, h * .92, h * .055, "#fff", 600, "center"); }, 0, .06, .062, { emissive: 1.2, ppm: 700 }); sph(hd, .015, MAT.blackGlossy, 0, .3, .065);
  // portemanteau, radiateurs
  const cr = group(interior, -5.4, 0, -.6); cyl(cr, .02, .02, 1.8, MAT.walnut, 0, 0, 0, { seg: 8 }); cyl(cr, .2, .22, .03, MAT.walnut, 0, 0, 0); for (let i = 0; i < 4; i++) { const a = i * 1.57; tube(cr, [[0, 1.65, 0], [Math.cos(a) * .15, 1.75, Math.sin(a) * .15]], .01, MAT.walnut, { seg: 3 }); }
  cyl(cr, .15, .1, .9, std(0x2b3a52, { roughness: .9 }), .1, .8, .05, { seg: 10 });
  P.radiator(interior, -3.2, .2, -.35, 0, 1.6); P.radiator(interior, 2.9, .2, -.35, 0, 1.6);
  // suspensions (globes ambrés)
  const lamps = [[-4.6, -4.1], [-2.0, -5.0], [-2.0, -2.2], [1.6, -2.9], [3.6, -2.9], [2.8, -1.3]].map(([x, z], i) => P.pendant(interior, x, GH - .95, z, 0xffb15e, "dome", i < 6));
  lamps[3].children.find((c) => c.isPointLight).castShadow = true; lamps.forEach((l) => { const L = l.children.find((c) => c.isPointLight); if (L) { L.shadow.mapSize.set(512, 512); L.shadow.bias = -.002; } });
  // terrasse enneigée
  [[-3.6, 1.0], [3.4, 1.0]].forEach(([x, z]) => { P.bistroTable(root, x, z); cyl(root, .28, .28, .04, MAT.snow, x, .745, z); P.rattanChair(root, x - .6, z, Math.PI / 2); P.rattanChair(root, x + .6, z, -Math.PI / 2); });
  // --- en face : abri de car, éclairage, arbres, voiture ---
  P.busShelter(root, -1.5, 11.9, Math.PI, { sign: "400" });
  P.streetLight(root, -8, 2.7, 0); P.streetLight(root, 8, 10.4, Math.PI);
  P.tree(root, -10, 11.6, { h: 7, grate: true }); P.tree(root, 9.5, 11.8, { h: 6.5, grate: true });
  P.car(root, 6.5, 4.3, Math.PI / 2, 0x6b7480, true); P.car(root, -12, 9.0, -Math.PI / 2, 0x7a2626, true);
  [-6.6, 6.6].forEach((x) => P.bollard(root, x, 2.7));
  // immeubles voisins et rue d'en face
  P.backdropBuilding(root, -13.2, -3.6, 14, 12.5, 7.2, 0, { lit: .3 }); P.backdropBuilding(root, 13.2, -3.6, 14, 14.5, 7.2, 0, { mat: MAT.render, lit: .35 });
  [-13.2, 13.2].forEach((x) => { box(root, 12, 3.2, .1, std(0x2b2a2a, { roughness: .6 }), x, 0, .02); box(root, 10, 2.4, .05, MAT.glassDark, x, .4, .08, { cs: false }); });
  const opp = P.backdropBuilding(root, 0, 17.2, 44, 13, 8, Math.PI, { lit: .35 });
  box(root, 6, 2.6, .05, glow(0xffd7a0, .5, 0x2a2018), 8, .3, 13.15, { cs: false }); box(root, 6, .5, .1, std(0x2d4f3c), 8, 2.9, 13.1);
  P.backdropBuilding(root, -24, -20, 30, 16, 10, 0, { lit: .25 }); P.backdropBuilding(root, 24, -20, 30, 14, 10, 0, { lit: .25 });
  const snow = P.snowfall(root, [-22, -3, 22, 16], 2600);
  // --- personnes ---
  const barman = person(LOOKS.barman); barman.position.set(3.1, 0, -5.0); interior.add(barman);
  const lea = person(LOOKS.lea); lea.position.set(3.75, 0, -3.15); lea.rotation.y = Math.PI; interior.add(lea); hold(lea, "cup");
  const p1 = person(randomLook(rnd, { coat: 0x3a4a5f, coatLen: .42 })); p1.position.set(-5.5, 0, -4.1); p1.rotation.y = Math.PI / 2; interior.add(p1); hold(p1, "paper"); hold(p1, "paper", -1);
  const p2 = person(randomLook(rnd, { hair: 0xcfcac2, style: "short", coat: 0x5b4636, coatLen: .42, h: 1.7 })); p2.position.set(-2.0, 0, -1.6); p2.rotation.y = Math.PI; interior.add(p2); hold(p2, "cup");
  const p3 = person(randomLook(rnd, { coatLen: .42 })); p3.position.set(-1.38, 0, -5.4); p3.rotation.y = -Math.PI / 2; interior.add(p3); hold(p3, "phone");
  const pw = person(randomLook(rnd, { coat: 0x2a3446 })); pw.position.y = .15; root.add(pw); const walk = walker(pw, [[-20, 11.0], [20, 11.0], [20, 11.4], [-20, 11.4]], 1.1);
  const update = (t, dt) => { pose(barman, "serve", t); pose(lea, "cup", t, 1); pose(p1, "sitread", t, 2); pose(p2, "sitcup", t, 3); pose(p3, "sitphone", t, 4); walk(t + 30); snow(dt, t); };
  const street = []; root.traverse((o) => { if (o.isSpotLight) street.push(o); });
  return {
    key: "S", update,
    mood: { night: { top: 0x0b1428, hor: 0x2b3a55, fog: 0x1d2638, exp: 1.05, env: .22, sun: [0x9fb4d8, .22, [-12, 18, 10]], hemi: [0x5d6f98, 0x14141a, .2] },
            day: { top: 0x8fa9c8, hor: 0xd9dfe6, fog: 0xc9d1da, exp: .9, env: .9, sun: [0xfff1e0, 2.4, [-14, 20, 12]], hemi: [0xdfe8f5, 0x8a8478, .8] } },
    setMood(night) { street.forEach((s) => s.intensity = night ? 40 : 0); },
    views: { ensemble: { p: [9.5, 12, 10.5], t: [0, .5, -3.6], cut: true }, rue: { p: [-.6, 1.6, 11.3], t: [0, 2, -2], cut: false }, interieur: { p: [-4.3, 1.62, -.9], t: [2.6, 1.25, -5], cut: false } },
    hotspots: [
      { at: [-.3, 1.6, .1], t: "La vitrine labellisée", d: "Le macaron Point Eskale sur la porte signale un lieu d'attente ouvert à tous les voyageurs, sans obligation de consommer.", v: { p: [-.2, 1.55, 3.6], t: [-.3, 1.5, 0] } },
      { at: [3.1, 1.9, -5.0], t: "Le gérant partenaire", d: "Formé avec Keolis, il accueille, sert une boisson chaude et sait où en est votre car grâce à l'écran et à l'application.", v: { p: [3.0, 1.6, -1.4], t: [3.1, 1.4, -5] } },
      { at: [3.55, 1.3, -3.7], t: "Recharge au comptoir", d: "Un bloc de prises et de ports USB au comptoir : plus de téléphone éteint, plus d'attente sans information.", v: { p: [3.0, 1.6, -2.3], t: [3.6, 1.1, -3.8] } },
      { at: [W / 2 - .1, 1.9, -2.4], t: "Écran des départs", d: "Les prochains passages en temps réel, visibles depuis toute la salle. Le gérant reçoit aussi les alertes de retard.", v: { p: [2.6, 1.65, -2.2], t: [6, 1.8, -2.4] } },
      { at: [W / 2 - .45, 1.5, -1.25], t: "Borne visio Keolis", d: "Un bouton, et un agent Keolis répond en visio, même tard le soir : itinéraire, retard, assistance.", v: { p: [3.4, 1.55, -.9], t: [6, 1.3, -1.25] } },
      { at: [-1.5, 2.9, 11.9], t: "L'arrêt de car, en face", d: "Le Point Eskale est à moins de 50 m de l'arrêt : on attend au chaud et on traverse quand le car approche.", v: { p: [-4, 1.7, 7], t: [-1.5, 1.4, 12] } }],
    walk: { start: [-.3, 7.5, 0], areas: [[-5.7, -6.7, 5.7, -.25], [-1.0, -.4, .4, .4], [-25, .3, 25, 12.9]], blocks: [[.1, -7, 6, -3.55], [-6, -6.7, -5.3, -1.3], [-3.3, 11.1, .3, 12.7]] },
    cut: { walls: [{ o: front, n: [0, 1], at: [0, 0] }, { o: left, n: [-1, 0], at: [-6, -3.5] }, { o: right, n: [1, 0], at: [6, -3.5] }, { o: back, n: [0, -1], at: [0, -7] }], roof: [roof], upper: [upper, opp], inside: [-6, -7, 6, 0] },
  };
}
