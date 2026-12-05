// FORMAT M · Agence Eskale : l'agence Keolis près de la gare routière ; guichet fermé, espace d'attente ouvert le soir.
import { THREE, MAT, std, glow, box, cyl, sph, group, mesh, tube, panel, text, wordmark, reseed, rnd, rr } from "./core.js";
import * as P from "./props.js";
import { person, pose, hold, LOOKS, randomLook, walker } from "./people.js";

export function buildM(root) {
  reseed(23); const W = 16, D = 9, GH = 3.8, xL = -8, xR = 8, xs = -.7; // xs : séparation guichet / attente
  const upper = group(root), roof = group(root), front = group(root), left = group(root), right = group(root), back = group(root), interior = group(root);
  // --- rue, quai, gare routière en face ---
  box(root, 70, .15, 4, MAT.pavers, 0, 0, 2); box(root, 70, .16, .25, std(0x8d8c88), 0, 0, 4.0);
  box(root, 70, .02, 8, MAT.asphalt, 0, -.02, 8.1); box(root, 70, .15, 6, MAT.concrete, 0, 0, 15.1); box(root, 70, .16, .25, std(0x8d8c88), 0, 0, 12.1);
  box(root, 160, .01, 160, std(0x2c2e31, { roughness: 1 }), 0, -.05, 0, { cs: false });
  for (let x = -30; x < 30; x += 4) box(root, 2, .01, .12, std(0xe9e6dc, { roughness: .6 }), x, 0, 8.1, { cs: false });
  box(root, 18, .01, .15, std(0xf2c230), 6, 0, 4.4, { cs: false }); panel(root, 3, .6, (g, w, h) => text(g, "BUS", w / 2, h * .8, h * .8, "#f2c230", 800, "center", 8), 7, 0, 5.4, { alpha: true, ppm: 128 }).rotation.x = -Math.PI / 2;
  root.children[root.children.length - 1].position.y = .012;
  // --- rez-de-chaussée : façade ---
  box(front, .5, GH, .5, MAT.plasterGrey, xL + .25, 0, -.25); box(front, .5, GH, .5, MAT.plasterGrey, xR - .25, 0, -.25); box(front, .4, GH, .5, MAT.plasterGrey, xs, 0, -.25);
  box(front, W, .8, .5, std(0x2b3039, { roughness: .5, metalness: .3 }), 0, GH - .8, -.25); // bandeau
  // guichet : rideau métallique baissé + enseigne Keolis
  const gw = xs - .2 - (xL + .5), gx = (xL + .5 + xs - .2) / 2;
  box(front, gw, 2.95, .06, MAT.shutter, gx, 0, -.05); box(front, gw + .1, .3, .35, std(0x5b6067, { metalness: .5, roughness: .4 }), gx, 2.95, -.15);
  [-1, 1].forEach((s) => box(front, .06, 2.95, .1, MAT.aluLight, gx + s * gw / 2, 0, -.05));
  panel(front, 4.2, .52, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); text(g, "Keolis", w * .06, h * .74, h * .62, "#14294B", 800); text(g, "Agence commerciale · Vente et information", w * .94, h * .66, h * .26, "#4a5670", 500, "right"); }, gx, GH - .66, .01, { emissive: 1.05, ppm: 200 });
  panel(front, .5, .7, (g, w, h) => { g.fillStyle = "#14294B"; g.fillRect(0, 0, w, h); text(g, "GUICHET", w / 2, h * .14, h * .07, "#fff", 800, "center", 1); ["lun.–ven.", "8:00 – 18:30", "", "samedi", "9:00 – 12:30"].forEach((s, i) => text(g, s, w / 2, h * (.28 + i * .12), h * .065, "#dbe3f3", 500, "center")); text(g, "Fermé", w / 2, h * .94, h * .08, "#ff6b6b", 800, "center"); }, xs - .5, 1.1, .02, { ppm: 300 });
  // attente : vitrine, porte coulissante, bande de pastilles, enseigne Eskale
  const ax0 = xs + .2, ax1 = xR - .5, dx0 = 2.4, dx1 = 4.4;
  [[ax0, dx0], [dx1, ax1]].forEach(([a, b]) => { box(front, b - a, 2.95, .03, MAT.glass, (a + b) / 2, 0, 0, { cs: false }); for (let x = a; x <= b + .01; x += (b - a) / Math.max(1, Math.round((b - a) / 1.6))) box(front, .07, 2.95, .1, MAT.alu, x, 0, 0); });
  box(front, ax1 - ax0, .07, .1, MAT.alu, (ax0 + ax1) / 2, 2.95, 0); box(front, ax1 - ax0, .07, .1, MAT.alu, (ax0 + ax1) / 2, 0, 0);
  const doorL = box(front, 1.0, 2.6, .03, MAT.glass, 2.9, .02, .06, { cs: false }), doorR = box(front, 1.0, 2.6, .03, MAT.glass, 3.9, .02, .06, { cs: false });
  [doorL, doorR].forEach((d) => { const fr = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.6, .05), MAT.alu); fr.scale.set(1, 1, 1); });
  box(front, 2.1, .3, .25, MAT.alu, 3.4, 2.62, .05); box(front, 1.8, .05, .02, glow(0x22c55e, 1.2), 3.4, 2.75, .19, { cs: false });
  panel(front, ax1 - ax0, .28, (g, w, h) => { g.fillStyle = "rgba(255,255,255,0)"; g.clearRect(0, 0, w, h); for (let x = h * .4; x < w; x += h * .55) { g.beginPath(); g.arc(x, h * .5, h * .2, 0, 7); g.fillStyle = "rgba(235,240,245,.75)"; g.fill(); } }, (ax0 + ax1) / 2, 1.2, .025, { alpha: true, ppm: 150 });
  panel(front, 2.6, .5, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, "Espace d'attente ouvert", w * .02, h * .42, h * .3, "#ffffff", 700); text(g, "jusqu'au dernier départ · accès avec votre titre", w * .02, h * .82, h * .2, "#dce7f0", 500); }, 6.0, 1.6, .03, { alpha: true, ppm: 300 });
  panel(front, 6.6, .55, (g, w, h) => { g.fillStyle = "#14294B"; g.fillRect(0, 0, w, h); wordmark(g, w * .12, h * .72, h * .62); text(g, "Agence Eskale", w * .26, h * .68, h * .42, "#ffffff", 600); text(g, "Attente au chaud · écrans · recharge", w * .97, h * .64, h * .26, "#9fd8d8", 500, "right"); }, (ax0 + ax1) / 2, GH - .68, .01, { emissive: 1.1, ppm: 200 });
  // borne QR à l'entrée
  const qr = group(root, 4.85, .15, .45); box(qr, .16, 1.1, .12, MAT.aluLight, 0, 0, 0, { r: .03 }); const qh = group(qr, 0, 1.1, 0); qh.rotation.x = -.35; box(qh, .2, .28, .1, MAT.aluLight, 0, 0, 0, { r: .03 });
  panel(qh, .14, .18, (g, w, h) => { g.fillStyle = "#0f1d38"; g.fillRect(0, 0, w, h); text(g, "Scannez", w / 2, h * .2, h * .1, "#fff", 700, "center"); g.strokeStyle = "#16A3A3"; g.lineWidth = w * .03; g.strokeRect(w * .25, h * .32, w * .5, w * .5); for (let i = 0; i < 25; i++) if (Math.random() < .55) { g.fillStyle = "#fff"; g.fillRect(w * .3 + (i % 5) * w * .08, h * .36 + Math.floor(i / 5) * w * .08, w * .07, w * .07); } text(g, "titre ou QR Eskale", w / 2, h * .92, h * .07, "#9fd8d8", 500, "center"); }, 0, .05, .052, { emissive: 1.3, ppm: 1200 });
  // --- étages : immeuble de bureaux / logements enduit ---
  box(upper, W, 9.2, .4, MAT.render, 0, GH, -.2); box(upper, W, .25, D, MAT.plasterGrey, 0, GH + 9.2, -D / 2); box(upper, W + .2, .9, .3, MAT.render, 0, GH + 9.2, -.15);
  for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) { const x = -W / 2 + 1.35 + i * 2.66, y = GH + .7 + f * 3; const lit = rnd() < .35;
    box(upper, 1.5, 1.9, .05, lit ? glow(0xffdcaa, 1.1, 0x302418) : MAT.glassDark, x, y, .02, { cs: false }); box(upper, 1.62, .06, .26, MAT.plasterWhite, x, y - .06, .1); box(upper, 1.62, .05, .03, MAT.alu, x, y + 1.9, .03);
    box(upper, 1.5, .03, .03, MAT.alu, x, y + .95, .04); }
  // --- intérieur ---
  box(interior, W - .1, .04, D - .05, MAT.terrazzo, 0, 0, -D / 2);
  box(roof, W, .3, D, MAT.plasterWhite, 0, GH, -D / 2);
  box(left, .3, GH, D, MAT.plasterWhite, xL - .15, 0, -D / 2); box(right, .3, GH, D, MAT.plasterWhite, xR + .15, 0, -D / 2); box(back, W + .6, GH, .3, MAT.plasterWhite, 0, 0, -D - .15);
  box(back, W, .12, .04, MAT.alu, 0, 0, -D + .02); box(right, .04, .12, D, MAT.alu, xR - .02, 0, -D / 2);
  // cloison vitrée entre guichet (fermé, éteint) et espace d'attente
  box(interior, .08, GH - .3, .08, MAT.alu, xs, 0, -D + .05); box(interior, .06, GH - .3, D - .6, MAT.glass, xs, 0, -D / 2 - .1, { cs: false }); for (let z = -D + .1; z < -.5; z += 1.7) box(interior, .07, GH - .3, .07, MAT.alu, xs, 0, z);
  panel(interior, 1.2, .25, (g, w, h) => { g.clearRect(0, 0, w, h); text(g, "Guichet fermé · rouvre à 8:00", w / 2, h * .7, h * .5, "#ffffff", 600, "center"); }, xs + .05, 1.5, -2.8, { ry: Math.PI / 2, alpha: true, ppm: 300 });
  // guichet (éteint)
  box(interior, 5.6, 1.05, .7, std(0xe9e7e2, { roughness: .4 }), -4.4, 0, -6.4); box(interior, 5.7, .04, .8, MAT.oakLight, -4.4, 1.05, -6.35);
  [-6, -4.4, -2.8].forEach((x) => { box(interior, .5, .32, .03, MAT.blackGlossy, x, 1.12, -6.6); box(interior, .05, .12, .05, MAT.alu, x, 1.07, -6.62); const ch = group(interior, x, 0, -7.3); box(ch, .5, .08, .5, MAT.fabricDark, 0, .45, 0); box(ch, .5, .55, .06, MAT.fabricDark, 0, .55, -.25); cyl(ch, .03, .03, .45, MAT.alu, 0, 0, 0, { seg: 8 }); });
  const rack = group(interior, -7.5, 0, -2.5, Math.PI / 2); box(rack, .8, 1.5, .25, MAT.aluLight, 0, 0, 0); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) box(rack, .22, .3, .02, std([0x16A3A3, 0x14294B, 0xf5a524, 0xe5484d][(r + c) % 4]), -.26 + c * .26, .15 + r * .34, .14);
  [-7.4, -1.4].forEach((x) => P.ceilPanel(interior, x, GH, -3, .6));
  // espace d'attente
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) P.ceilPanel(interior, xs + 1.6 + i * 2.6, GH, -1.6 - k * 2, .6);
  [[1.2, -1.2], [7.2, -8.2]].forEach(([x, z]) => P.domeCam(interior, x, GH, z));
  const ceilL = []; [[1.9, -3], [5.2, -3], [1.9, -6.5], [5.2, -6.5]].forEach(([x, z]) => { const L = new THREE.PointLight(0xf2f5ff, 6, 9, 1.4); L.position.set(x, GH - .3, z); interior.add(L); ceilL.push(L); });
  ceilL[1].castShadow = true; ceilL[1].shadow.mapSize.set(512, 512); ceilL[1].shadow.bias = -.002;
  P.screen(interior, 1.4, 1.75, -D + .03, 1.3, .74, [["59", "Carros · quai 2", "8 min"], ["400", "Vence · quai 1", "14 min"], ["C17", "Torcy · quai 3", "21 min", "#7a5af8"]], 0);
  P.screen(interior, 2.85, 1.75, -D + .03, 1.3, .74, [["TER", "Nice-Ville", "22:04", "#0b1b4d"], ["TER", "Cannes", "22:11", "#0b1b4d"], ["T2", "Aéroport", "5 min", "#1f4fff"]], 0, "Correspondances");
  P.screen(interior, 4.3, 1.75, -D + .03, 1.3, .74, [["!", "Car 59 : retenu 2 min", "OK", "#e5484d", "#22c55e"], ["i", "Dernier départ 23:40", "", "#16A3A3"], ["i", "Wi-Fi « Eskale »", "", "#16A3A3"]], 0, "Info trafic");
  panel(interior, 1.1, 1.5, (g, w, h) => { g.fillStyle = "#f7f8fb"; g.fillRect(0, 0, w, h); g.fillStyle = "#14294B"; g.fillRect(0, 0, w, h * .2); wordmark(g, w * .3, h * .14, h * .09); text(g, "Bienvenue", w * .08, h * .32, h * .06, "#14294B", 800);
    ["Attente libre jusqu'au", "dernier départ", "", "Prises USB à chaque", "rangée de sièges", "", "Agent de présence", "de 18:30 à 23:45", "", "Urgence : 17 · 112"].forEach((s, i) => text(g, s, w * .08, h * (.4 + i * .055), h * .04, "#2b3554", 500)); }, 6.6, 1.0, -D + .02, { ppm: 300 });
  // sièges
  const seats = [[1.7, -4.6], [5.7, -4.6], [1.7, -6.6], [5.7, -6.6]]; seats.forEach(([x, z]) => P.beamSeats(interior, x, z, Math.PI, 4));
  P.beamSeats(interior, xs + .5, -3.5, Math.PI / 2, 4);
  const tb = group(interior, 3.7, 0, -5.6); box(tb, .9, .42, .5, MAT.oakLight, 0, 0, 0); [0, .12, .24].forEach((x) => cyl(tb, .035, .035, .2, std(0xbfe3f5, { transparent: true, opacity: .6, roughness: .05 }), x - .1, .42, 0, { seg: 12 }));
  P.vending(interior, xR - .55, -6.9, -Math.PI / 2); P.fountain(interior, xR - .3, -5.6, -Math.PI / 2);
  const col = group(interior, xR - .25, 0, -3.6, -Math.PI / 2); box(col, .4, 1.6, .3, MAT.whiteGloss, 0, 0, 0, { r: .04 }); for (let i = 0; i < 4; i++) box(col, .2, .03, .01, glow(0x16A3A3, 1.5), 0, .9 + i * .14, .155, { cs: false });
  panel(col, .3, .1, (g, w, h) => text(g, "RECHARGE", w / 2, h * .75, h * .65, "#14294B", 800, "center"), 0, 1.45, .155, { ppm: 600 });
  P.plant(interior, xs + .55, -8.4, { h: 1.6 }); P.plant(interior, xR - .6, -8.4, { h: 1.4, pr: .22 }); P.plant(interior, xR - .6, -.8, { h: 1.2, pr: .2 });
  // poste de l'agent de présence
  const desk = group(interior, 6.4, 0, -1.6); box(desk, 1.2, .75, .6, MAT.oakLight, 0, 0, 0); box(desk, .4, .28, .02, MAT.blackGlossy, -.2, .75, -.15); box(desk, .2, .02, .2, MAT.blackGlossy, .3, .75, .05);
  // --- dehors : quai, bus, abri, éclairage, arbres ---
  P.busShelter(root, 9.8, 2.9, 0, { sign: "Quai 2" }); P.bus(root, 6.5, 5.9, -Math.PI / 2, { dest: "59  Carros" });
  [-5, 1].forEach((x) => P.bollard(root, x, 3.6)); P.tree(root, -11, 2.4, { h: 7, grate: true }); P.tree(root, 15, 2.4, { h: 6.5, grate: true });
  P.streetLight(root, -6, 3.7, 0, 0xfff1dc, "modern"); P.streetLight(root, 14, 3.7, 0, 0xfff1dc, "modern"); P.streetLight(root, 4, 12.6, Math.PI, 0xfff1dc, "modern");
  // gare routière en face : auvent et cars
  const gr = group(root, 0, 0, 15); for (let x = -20; x <= 20; x += 5) cyl(gr, .12, .12, 4.2, MAT.aluLight, x, 0, 0, { seg: 12 }); box(gr, 44, .25, 5, std(0xdfe3e8, { roughness: .4 }), 0, 4.2, .3); box(gr, 44, .02, 4.6, glow(0xfff4e0, .6, 0xffffff), 0, 4.18, .3, { cs: false });
  panel(gr, 6, .7, (g, w, h) => { g.fillStyle = "#14294B"; g.fillRect(0, 0, w, h); text(g, "GARE ROUTIÈRE", w / 2, h * .72, h * .55, "#fff", 800, "center", 6); }, -8, 4.45, -2.2, { emissive: 1, ppm: 120 });
  P.bus(root, -12, 15.8, Math.PI / 2, { dest: "400  Vence" }); P.bus(root, 12, 15.8, Math.PI / 2, { dest: "C17  Torcy", col: 0xe9eef3 });
  P.backdropBuilding(root, -17, -4.5, 18, 15, 9, 0, { mat: MAT.render, lit: .3, roof: false, shutters: false }); P.backdropBuilding(root, 17, -4.5, 18, 12, 9, 0, { lit: .3, mat: MAT.plasterGrey, roof: false, shutters: false });
  [-17, 17].forEach((x) => { box(root, 16, 3.4, .1, std(0x2b2a2a), x, 0, .02); box(root, 14, 2.6, .05, MAT.glassDark, x, .3, .08, { cs: false }); });
  P.backdropBuilding(root, 0, 32, 70, 18, 10, Math.PI, { lit: .35, mat: MAT.render, shutters: false });
  // --- personnes ---
  const agent = person(LOOKS.agentKeolis); agent.position.set(6.4, 0, -1.0); agent.rotation.y = Math.PI; interior.add(agent);
  const chair = group(interior, 6.4, 0, -.95); box(chair, .5, .08, .5, MAT.fabricDark, 0, .45, 0); box(chair, .5, .55, .06, MAT.fabricDark, 0, .55, .25); cyl(chair, .03, .03, .45, MAT.alu, 0, 0, 0, { seg: 8 });
  const sit = (look, x, z, ry, kind, item) => { const p = person(look); p.position.set(x, 0, z); p.rotation.y = ry; interior.add(p); if (item) hold(p, item); return [p, kind]; };
  const seated = [sit(randomLook(rnd, { hair: 0xcfcac2, style: "short", coat: 0x2b3446, h: 1.74 }), 1.7 - .84, -4.6, Math.PI, "sitread", "book"),
    sit(randomLook(rnd, { h: 1.2, coat: 0xd9534f, coatLen: .42, f: false, style: "short" }), 1.7 - .28, -4.6, Math.PI, "sit"),
    sit(randomLook(rnd, { coat: 0x6b4a6a }), 5.7 + .28, -6.6, Math.PI, "sitphone", "phone"),
    sit(randomLook(rnd, { coat: 0x35503f, coatLen: .42 }), 1.7 + .84, -6.6, Math.PI, "sitcross")];
  const lea = person(LOOKS.lea); interior.add(lea); hold(lea, "phone"); const leaWalk = walker(lea, [[3.4, -.8], [3.4, -3.6], [5.1, -3.8], [5.1, -3.6], [3.4, -3.6]], .9);
  const pv = person(randomLook(rnd, { coat: 0x1f2a44 })); pv.position.set(xR - 1.3, 0, -6.9); pv.rotation.y = Math.PI / 2; interior.add(pv); hold(pv, "snack");
  const pw = person(randomLook(rnd, { coat: 0x8f4a35 })); pw.position.y = .15; root.add(pw); const walk = walker(pw, [[-25, 1.4], [25, 1.4], [25, 2.0], [-25, 2.0]], 1.2);
  const update = (t) => { pose(agent, "sit", t); seated.forEach(([p, k], i) => pose(p, k, t, i)); pose(pv, "cup", t, 5); leaWalk(t); walk(t + 12); };
  const street = []; root.traverse((o) => { if (o.isSpotLight) street.push(o); });
  return {
    key: "M", update,
    mood: { night: { top: 0x070d1d, hor: 0x24304a, fog: 0x161d2c, exp: 1.05, env: .25, sun: [0x9fb4d8, .18, [-10, 20, 12]], hemi: [0x56688f, 0x121318, .2] },
            day: { top: 0x7fa3cc, hor: 0xdbe3ec, fog: 0xc8d2dd, exp: .9, env: .9, sun: [0xfff3e2, 2.6, [-12, 22, 14]], hemi: [0xe2ebf7, 0x87837a, .85] } },
    setMood(night) { street.forEach((s) => s.intensity = night ? 60 : 0); },
    views: { ensemble: { p: [10.5, 11, 9.5], t: [1.2, .2, -4.6], cut: true }, rue: { p: [-2.2, 1.65, 10.6], t: [1.2, 2.0, -2], cut: false }, interieur: { p: [.3, 1.62, -.8], t: [4.2, 1.3, -7.2], cut: false } },
    hotspots: [
      { at: [-4.4, 1.9, .3], t: "Guichet fermé, rideau baissé", d: "La vente au guichet ferme à 18:30. L'agence ne ferme pas pour autant : son espace d'attente, séparé, reste ouvert.", v: { p: [-3.8, 1.7, 7.5], t: [-3.5, 1.9, 0] } },
      { at: [4.85, 1.5, .45], t: "Entrée avec votre titre", d: "On scanne son titre de transport ou le QR de l'application : la porte s'ouvre, l'espace est réservé aux voyageurs.", v: { p: [5.6, 1.6, 2.6], t: [4.4, 1.2, 0] } },
      { at: [3.7, 1.2, -5.6], t: "Un espace d'attente sûr", d: "Sièges, lumière, vidéoprotection : on attend au chaud plutôt que seul sur le trottoir, même tard le soir.", v: { p: [6.8, 2.1, -1.3], t: [3.2, .9, -5.8] } },
      { at: [2.85, 2.6, -8.9], t: "Écrans des départs", d: "Départs des cars, correspondances TER et tram, info trafic : les mêmes données que l'application, en temps réel.", v: { p: [2.9, 1.65, -4.0], t: [2.85, 2.1, -9] } },
      { at: [xR - .6, 1.6, -5.6], t: "Distributeur, eau et recharge", d: "Un en-cas, de l'eau fraîche et une colonne de recharge USB : de quoi tenir jusqu'au car.", v: { p: [4.6, 1.6, -4.4], t: [7.6, 1.1, -5.6] } },
      { at: [6.4, 1.6, -1.0], t: "Agent de présence", d: "Le soir, un agent de présence accueille, oriente et veille à la sécurité de l'espace jusqu'au dernier départ.", v: { p: [4.2, 1.6, -2.6], t: [6.4, 1.1, -1.0] } },
      { at: [9.8, 2.6, 2.9], t: "Quai 2, à deux pas", d: "L'abri du quai est devant la porte. L'application prévient au bon moment : on sort quand le car arrive.", v: { p: [3.0, 1.7, 9.5], t: [8.5, 1.5, 3] } }],
    walk: { start: [-2.2, 10.6, 0], areas: [[xs + .3, -D + .3, xR - .3, -.25], [2.4, -.4, 4.4, .4], [-30, .3, 30, 11.8]], blocks: [[.4, 4.4, 12.6, 7.4], [8, 2.2, 11.8, 3.6], [xR - 1.1, -7.5, xR, -6.3]] },
    cut: { walls: [{ o: front, n: [0, 1], at: [0, 0] }, { o: left, n: [-1, 0], at: [xL, -4.5] }, { o: right, n: [1, 0], at: [xR, -4.5] }, { o: back, n: [0, -1], at: [0, -D] }], roof: [roof], upper: [upper], inside: [xL, -D, xR, 0] },
  };
}
