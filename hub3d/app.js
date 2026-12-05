// Visionneuse 3D Eskale : rendu PBR, coupe automatique, vues, points d'intérêt, visite à pied.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { initMats } from "./core.js";
import { buildS } from "./scene_s.js";
import { buildM } from "./scene_m.js";
import { buildL } from "./scene_l.js";
const BUILD = { S: buildS, M: buildM, L: buildL };

export class Viewer {
  constructor(canvas, hud) {
    this.hud = hud; const lowGPU = /Mobi|Android/i.test(navigator.userAgent);
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(devicePixelRatio, lowGPU ? 1.5 : 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
    initMats();
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(50, 1, .05, 400);
    this.env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(r), .04).texture; this.scene.environment = this.env;
    // ciel en dégradé
    this.skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
    const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: this.skyU,
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6, 0., 1.); gl_FragColor = vec4(mix(hor, top, pow(h,.7)), 1.); }" }));
    sky.renderOrder = -1; this.scene.add(sky);
    this.scene.fog = new THREE.Fog(0x000000, 60, 220);
    this.sun = new THREE.DirectionalLight(0xffffff, 1); this.sun.castShadow = true; const sc = this.sun.shadow.camera; sc.left = sc.bottom = -26; sc.right = sc.top = 26; sc.near = 1; sc.far = 90; this.sun.shadow.mapSize.set(lowGPU ? 1024 : 2048, lowGPU ? 1024 : 2048); this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .03;
    this.scene.add(this.sun, this.sun.target); this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, .5); this.scene.add(this.hemi);
    const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 });
    this.comp = new EffectComposer(r, rt); this.comp.addPass(new RenderPass(this.scene, this.cam)); this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .32, .55, .9); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass());
    this.ctl = new OrbitControls(this.cam, canvas); this.ctl.enableDamping = true; this.ctl.dampingFactor = .08; this.ctl.maxPolarAngle = Math.PI * .495; this.ctl.minDistance = .4; this.ctl.maxDistance = 70; this.ctl.screenSpacePanning = true;
    this.clock = new THREE.Clock(); this.t = 0; this.night = true; this.cutOn = true; this.mode = "orbit"; this.fly = null; this.walkKeys = {}; this.yaw = 0; this.pitch = 0;
    this.ray = new THREE.Raycaster(); this.tmp = new THREE.Vector3();
    this._walkInput(canvas); this.ctl.addEventListener("start", () => { this.fly = null; this.userMoved = true; });
    const loop = () => { requestAnimationFrame(loop); this.frame(); }; loop();
  }
  load(key) {
    if (this.root) { this.scene.remove(this.root); this.root.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    this.key = key; this.root = new THREE.Group(); this.scene.add(this.root); this.S = BUILD[key](this.root);
    this.root.traverse((o) => { if (o.isMesh && o.material && o.material.transparent) o.castShadow = false; });
    this.setMood(this.night); this.setMode("orbit"); this.view(this.S.views.ensemble, true); this.hud.scene(this.S);
  }
  setMood(night) { this.night = night; const m = this.S.mood[night ? "night" : "day"];
    this.skyU.top.value.set(m.top); this.skyU.hor.value.set(m.hor); this.scene.fog.color.set(m.fog); this.r.toneMappingExposure = m.exp; this.scene.environmentIntensity = m.env;
    this.root.traverse((o) => { if (o.isMesh && o.material && "envMapIntensity" in o.material && !o.material.userData.envSet) { o.material.userData.env0 = o.material.envMapIntensity; o.material.userData.envSet = true; } if (o.isMesh && o.material && o.material.userData.envSet) o.material.envMapIntensity = o.material.userData.env0 * m.env; });
    this.sun.color.set(m.sun[0]); this.sun.intensity = m.sun[1]; this.sun.position.set(...m.sun[2]); this.hemi.color.set(m.hemi[0]); this.hemi.groundColor.set(m.hemi[1]); this.hemi.intensity = m.hemi[2];
    this.bloom.strength = night ? .42 : .18; this.S.setMood && this.S.setMood(night); }
  resize(w, h) { this.r.setSize(w, h, false); this.comp.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.bloom.resolution.set(w / 2, h / 2); }
  view(v, instant) { if (this.mode === "walk") this.setMode("orbit"); this.cutOn = v.cut ?? this.cutOn; this.hud.cut(this.cutOn);
    const p = new THREE.Vector3(...v.p), t = new THREE.Vector3(...v.t);
    if (instant) { this.cam.position.copy(p); this.ctl.target.copy(t); this.ctl.update(); return; }
    this.fly = { p0: this.cam.position.clone(), t0: this.ctl.target.clone(), p, t, s: 0 }; }
  setCut(on) { this.cutOn = on; this.hud.cut(on); }
  setMode(m) { this.mode = m; this.ctl.enabled = m === "orbit"; this.hud.mode(m);
    if (m === "walk") { const [x, z, yaw] = this.S.walk.start; const inside = this._inside(this.cam.position);
      const keep = this.cam.position.y < 2.6 && this._walkable(this.cam.position.x, this.cam.position.z); const d = this.ctl.target.clone().sub(this.cam.position);
      if (keep) { this.cam.position.y = 1.62; this.yaw = Math.atan2(-d.x, -d.z); } else { this.cam.position.set(x, 1.62, z); this.yaw = yaw; } this.pitch = 0; this.fly = null; this.cutOn = false; this.hud.cut(false); }
    else this.cam.up.set(0, 1, 0); }
  _walkable(x, z) { const W = this.S.walk; return W.areas.some(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d) && !W.blocks.some(([a, b, c, d]) => x > a && x < c && z > b && z < d); }
  _inside(p) { const [a, b, c, d] = this.S.cut.inside; return p.x > a && p.x < c && p.z > b && p.z < d && p.y < 3.8; }
  _walkInput(cv) { let drag = null;
    cv.addEventListener("pointerdown", (e) => { if (this.mode !== "walk") return; drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", (e) => { if (!drag || this.mode !== "walk") return; this.yaw -= (e.clientX - drag[0]) * .004; this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch - (e.clientY - drag[1]) * .004)); drag = [e.clientX, e.clientY]; });
    cv.addEventListener("pointerup", () => drag = null);
    addEventListener("keydown", (e) => { const k = e.key.toLowerCase(); if (this.mode === "walk" && ["arrowup", "arrowdown", "arrowleft", "arrowright", "z", "q", "s", "d", "w", "a"].includes(k)) { this.walkKeys[k] = true; e.preventDefault(); } });
    addEventListener("keyup", (e) => { this.walkKeys[e.key.toLowerCase()] = false; }); }
  frame() {
    const dt = Math.min(this.clock.getDelta(), .05); this.t += dt; const c = this.cam;
    if (this.S && this.S.update) this.S.update(this.t, dt);
    if (this.fly) { const f = this.fly; f.s = Math.min(1, f.s + dt / 1.6); const e = f.s < .5 ? 4 * f.s ** 3 : 1 - (-2 * f.s + 2) ** 3 / 2;
      c.position.lerpVectors(f.p0, f.p, e); this.ctl.target.lerpVectors(f.t0, f.t, e); if (f.s >= 1) this.fly = null; }
    if (this.mode === "walk") { const k = this.walkKeys, v = (k.arrowup || k.z || k.w ? 1 : 0) - (k.arrowdown || k.s ? 1 : 0) + (this.hud.pad.y || 0), st = (k.arrowright || k.d ? 1 : 0) - (k.arrowleft || k.q || k.a ? 1 : 0) + (this.hud.pad.x || 0);
      this.yaw -= (this.hud.pad.turn || 0) * dt * 1.6;
      if (v || st) { const sp = 1.6 * dt, fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw); const nx = c.position.x + (fx * v + -fz * st) * sp, nz = c.position.z + (fz * v + fx * st) * sp;
        if (this._walkable(nx, nz)) c.position.set(nx, 1.62, nz); else if (this._walkable(nx, c.position.z)) c.position.x = nx; else if (this._walkable(c.position.x, nz)) c.position.z = nz; }
      c.position.y = 1.62 + (v || st ? Math.sin(this.t * 9) * .015 : 0); const look = new THREE.Vector3(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch)); c.lookAt(c.position.clone().add(look)); }
    else this.ctl.update();
    // coupe automatique : on retire les murs, le plafond et les étages qui cachent l'intérieur
    if (this.S) { const cut = this.S.cut, inside = this._inside(c.position), on = this.cutOn && !inside && this.mode === "orbit";
      cut.walls.forEach((w) => { const dx = c.position.x - w.at[0], dz = c.position.z - w.at[1]; w.o.visible = !(on && dx * w.n[0] + dz * w.n[1] > 0); });
      cut.roof.forEach((o) => o.visible = !on || c.position.y < 3); cut.upper.forEach((o) => o.visible = !on); }
    this.comp.render(); this.hud.tick(c);
  }
}
