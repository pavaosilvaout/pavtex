// One three.js world holding the four sets; posed per frame from story.ts. Light rig as in the bridge short:
// camera-relative sun frozen per shot, two-tone world shading (shade.ts), lit character cards (cardshade.ts).
import * as THREE from "three";
import { buildSets, Sets } from "./sets";
import { LIGHTS } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Cast, Stage } from "./cast";
import { Shot, camAt, CRACK_F, DROP_F, smooth, clamp01 } from "./story";

const skyVS = `varying vec3 vW; void main(){ vW = normalize((modelMatrix*vec4(position,1.0)).xyz - cameraPosition); gl_Position = projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0); }`;
const skyFS = `uniform vec3 top; uniform vec3 hor; varying vec3 vW; void main(){ float e = clamp(vW.y, 0.0, 1.0); vec3 c = mix(hor, top, pow(smoothstep(0.0, 0.55, e), 0.7)); gl_FragColor = vec4(c, 1.0); }`;

export class World {
  root = new THREE.Group(); sets: Sets; cast: Cast;
  sun = new THREE.DirectionalLight("#ffffff", 2.8); hemi = new THREE.HemisphereLight("#ffffff", "#806060", 0.5);
  fog = new THREE.Fog("#ffffff", 30, 300); sky: THREE.Mesh; skyU: { top: { value: THREE.Color }; hor: { value: THREE.Color } };
  private sunFor = new Map<string, THREE.Vector3>();
  constructor() {
    this.sets = buildSets();
    for (const g of [this.sets.bath, this.sets.meadow, this.sets.market, this.sets.hall]) { g.visible = false; this.root.add(g); }
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.root.add(this.sun, this.sun.target, this.hemi);
    this.skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({ vertexShader: skyVS, fragmentShader: skyFS, uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, fog: false }));
    this.sky.layers.set(NOINK); this.sky.renderOrder = -1; this.sky.frustumCulled = false;
    this.root.add(this.sky);
    this.cast = new Cast(this.root);
  }
  /** sun direction frozen per shot, relative to the shot's first camera */
  private shotSun(s: Shot) {
    const hit = this.sunFor.get(s.id);
    if (hit) return hit;
    const L = LIGHTS[s.mood], c = camAt(s, s.a);
    const fwd = new THREE.Vector3(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize();
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const d = fwd.clone().multiplyScalar(Math.cos(az)).addScaledVector(right, Math.sin(az)).multiplyScalar(Math.cos(el)).add(new THREE.Vector3(0, Math.sin(el), 0)).normalize();
    this.sunFor.set(s.id, d);
    return d;
  }
  update(s: Shot, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, outH: number) {
    const L = LIGHTS[s.mood], t = f / 30;
    const c = camAt(s, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const S = this.sets;
    S.bath.visible = s.set === "bath"; S.meadow.visible = s.set === "meadow"; S.market.visible = s.set === "market"; S.hall.visible = s.set === "hall";
    // ---- light ----
    const focus = new THREE.Vector3(...c.look), dist = cam.position.distanceTo(focus), sunDir = this.shotSun(s);
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.2 + 6, 6, 90);
    this.sun.position.copy(focus).addScaledVector(sunDir, 200); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 10; sc.far = 420; sc.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02 * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...L.bounce); TONE.uSat.value = L.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky + fog ----
    untone(L.top, this.skyU.top.value); untone(L.hor, this.skyU.hor.value);
    this.sky.position.copy(cam.position);
    this.sky.visible = s.set === "meadow" || s.set === "market";
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = untone(L.bg);
    // ---- set animation ----
    for (const ft of S.falls) ft.offset.y = -t * 0.35;
    const hum = f >= 242 && f < 300 ? 1 : 0.15;
    S.grassClumps.forEach((g, i) => { g.rotation.z = 0.035 * hum * Math.sin(f * 2.3 + i * 1.7); g.rotation.x = 0.03 * hum * Math.cos(f * 1.9 + i); });
    // soap shoots away on the slip
    const sl = clamp01((f - 126) / 10);
    S.soap.position.set(0.15 + 0.5 * sl, 0.025 + 0.6 * Math.sin(sl * Math.PI), 0.55 + 0.9 * sl); S.soap.rotation.set(sl * 6, sl * 4, 0);
    // book pages: hurricane 990-1004, stop dead; frozen mid-air after the drop
    const B = S.book;
    B.flips.forEach((p, i) => {
      let a = -1;
      if (f >= 990 && f < 1004) a = ((f - 990) * 0.55 + i / 6) % 1;
      else if (f >= DROP_F && f < 1505) a = 0.15 + i * 0.13;
      p.visible = a >= 0; p.rotation.set(-Math.PI / 2, 0, 0); p.rotateY(-a * Math.PI);
    });
    // crystal: floats from Odaléia to Trulusio's chest, darkens, cracks, goes black
    const C = S.crystal, onC = f >= 1055 && f < 1355 || f >= DROP_F && f < 1505;
    C.root.visible = onC;
    if (onC) {
      const u = smooth((f - 1062) / 45), dk = smooth((f - 1112) / 26), blk = f >= CRACK_F ? 1 : 0;
      C.root.position.set(1.0 + (0.05 - 1.0) * u, 4.2 + (1.3 - 4.2) * u + 0.03 * Math.sin(t * 3), -6.6 + (-1.85 + 6.6) * u);
      C.root.rotation.y = f >= DROP_F ? 0.6 : t * 0.8;
      C.mat.color.set(new THREE.Color("#ffb84a").lerp(new THREE.Color("#3a2a5a"), dk).lerp(new THREE.Color("#120c18"), blk));
      C.core.opacity = 0.9 * (1 - dk); C.cracks.visible = f >= CRACK_F;
    }
    for (const sh of S.shafts) (sh.material as THREE.MeshBasicMaterial).opacity = s.mood === "hall" ? 0.55 : s.mood === "violet" ? 0.15 : s.mood === "frozen" ? 0.25 : 0.06;
    // ---- cast ----
    const st: Stage = { places: [], fx: [] };
    s.stage(f, st);
    if (onC && s.set === "hall") { /* soft amber/black halo around the crystal */ }
    this.cast.apply(st, cam, outH);
    return focus;
  }
}
