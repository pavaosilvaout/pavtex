// Canvas pool + lit character cards + unlit effect cards (from the skill's bridge cast.ts), plus a small placement API.
import * as THREE from "three";
import { Pen } from "./toon";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}


// ---------------- placement API ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; pitch?: number; blob?: boolean;
};
export type FxPlace = {
  key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number;
  flat?: boolean; rot?: number; soft?: boolean; face?: boolean; opacity?: number;
};
export type Stage = { places: Place[]; fx: FxPlace[] };

const TIERS = [0.3, 0.55, 0.9, 1.4, 2.1];
const blobDraw = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 64, 0, 128, 64, 128);
  gr.addColorStop(0, "rgb(120,110,130)"); gr.addColorStop(0.55, "rgb(190,184,200)"); gr.addColorStop(1, "rgb(255,255,255)");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 128); g.save(); g.scale(1, 0.5); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 128, 0, Math.PI * 2); g.fill(); g.restore();
};

export class Cast {
  pool = new Pool(); actors: Actor[] = []; fxs: Fx[] = []; root = new THREE.Group();
  constructor(parent: THREE.Object3D) { parent.add(this.root); }
  apply(st: Stage, cam: THREE.PerspectiveCamera, outH = 2560) {
    const places = st.places, fxp: FxPlace[] = [...st.fx];
    for (const pl of places) if (pl.blob !== false && (pl.roll ?? 0) === 0) fxp.push({ key: "blob|x", cw: 256, ch: 128, draw: blobDraw, x: pl.x, y: pl.y + 0.012, z: pl.z, w: 0.95 * (pl.scale ?? 1), h: 0.42 * (pl.scale ?? 1), flat: true });
    while (this.actors.length < places.length) this.actors.push(new Actor(this.root));
    while (this.fxs.length < fxp.length) this.fxs.push(new Fx(this.root));
    const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const reqs = places.map((pl) => {
      const d = Math.max(0.3, cam.position.distanceTo(new THREE.Vector3(pl.x, pl.y + 0.9 * (pl.scale ?? 1), pl.z)));
      const px = ((2.16 * (pl.scale ?? 1)) / (2 * d * tanH)) * outH;
      const k = TIERS.find((t) => t * 1000 >= px * 0.9) ?? TIERS[TIERS.length - 1];
      return this.pool.req(`${pl.key}|${k}`, Math.round(600 * k), Math.round(1000 * k), k, pl.draw);
    });
    const freq = fxp.map((f) => this.pool.req(`fx|${f.key}`, f.cw, f.ch, 1, f.draw));
    this.pool.flush();
    this.actors.forEach((a, i) => {
      const pl = places[i];
      a.mesh.visible = !!pl;
      if (!pl) return;
      a.r = reqs[i]; a.bind();
      const s = pl.scale ?? 1;
      a.mesh.position.set(pl.x, pl.y, pl.z);
      a.mesh.rotation.set(pl.pitch ?? 0, pl.yaw ?? Math.atan2(cam.position.x - pl.x, cam.position.z - pl.z), pl.roll ?? 0);
      a.mesh.scale.set(pl.mirror ? -s : s, s, s);
    });
    this.fxs.forEach((f, i) => {
      const p = fxp[i];
      f.mesh.visible = !!p;
      if (!p) return;
      f.r = freq[i]; f.use(!!p.soft); f.bind();
      f.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) f.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else if (p.face !== false) { f.mesh.quaternion.copy(cam.quaternion); f.mesh.rotateZ(p.rot ?? 0); }
      else f.mesh.rotation.set(0, 0, p.rot ?? 0);
      f.mesh.scale.set(p.w, p.h, 1);
      const m = f.mesh.material as THREE.MeshBasicMaterial;
      if (m.transparent) m.opacity = p.opacity ?? 1;
    });
  }
}
