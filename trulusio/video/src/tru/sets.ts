// The four sets of episode 1, each one THREE.Group built around its own origin (world.ts shows one per shot):
// bath (shower box), meadow (floating islands, three moons, up-falls), market (cobbled street, stalls, towers),
// hall (the Grande Cartório: a round tower of books, gallery rings, counter, the Livro dos Nascidos).
import * as THREE from "three";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import { tiles, grass, cobble, plaster, planks, books, marble, stripes, roofTiles, rock, falls, pageTex, shaft, puff, rng } from "./paint";

export const lam = (o: { color?: THREE.ColorRepresentation; map?: THREE.Texture; side?: THREE.Side }) =>
  twoTone(new THREE.MeshLambertMaterial({ color: o.color ?? "#ffffff", map: o.map ?? null, side: o.side ?? THREE.FrontSide }));
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; return o;
};
const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y + h / 2, z);
const noink = (o: THREE.Object3D) => { o.traverse((c) => c.layers.set(NOINK)); return o; };
const glow = (col: string, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: true, fog: false });

export type Sets = {
  bath: THREE.Group; meadow: THREE.Group; market: THREE.Group; hall: THREE.Group;
  falls: THREE.Texture[]; grassClumps: THREE.Group[]; book: { left: THREE.Mesh; right: THREE.Mesh; flips: THREE.Mesh[]; root: THREE.Group };
  crystal: { root: THREE.Group; gem: THREE.Mesh; mat: THREE.MeshLambertMaterial; core: THREE.MeshBasicMaterial; cracks: THREE.Mesh };
  shafts: THREE.Mesh[]; soap: THREE.Mesh; spearTips: THREE.Mesh[];
};

// ---------------- bath ----------------
const buildBath = (): { g: THREE.Group; soap: THREE.Mesh } => {
  const g = new THREE.Group();
  const floorM = lam({ map: tiles([6, 6], "#bfe0e6", "#7da0aa") }), wallM = lam({ map: tiles([5, 5]) });
  g.add(box(3.2, 0.02, 3.2, floorM, 0, -0.02, 0));
  g.add(box(3.2, 2.8, 0.1, wallM, 0, 0, -1.3));
  g.add(box(0.1, 2.8, 3.2, wallM, -1.3, 0, 0));
  g.add(box(0.1, 2.8, 3.2, wallM, 1.3, 0, 0));
  g.add(box(3.2, 0.14, 0.12, lam({ color: "#2f8a9a" }), 0, 1.3, -1.24));
  g.add(box(0.12, 0.14, 3.2, lam({ color: "#2f8a9a" }), -1.24, 1.3, 0));
  g.add(box(0.12, 0.14, 3.2, lam({ color: "#2f8a9a" }), 1.24, 1.3, 0));
  const metal = lam({ color: "#c8d2d8" });
  const pipe = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5), metal, 0.2, 2.15, -1.05); pipe.rotation.x = Math.PI / 2; g.add(pipe);
  const head = mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.08, 24), metal, 0.2, 2.1, -0.8); head.rotation.x = 0.5; g.add(head);
  g.add(box(0.5, 0.04, 0.18, lam({ color: "#f2f2f2" }), -0.7, 1.4, -1.16));
  const bottle = mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.2, 12), lam({ color: "#4aa6e0" }), -0.85, 1.54, -1.14); g.add(bottle);
  const duck = mesh(new THREE.SphereGeometry(0.06, 16, 12), lam({ color: "#f4c430" }), -0.6, 1.5, -1.14); g.add(duck);
  const drain = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.005, 20), lam({ color: "#8a969c" }), 0.1, 0.0, 0.1); g.add(drain);
  // curtain: wavy orange plane on the right
  const cg = new THREE.PlaneGeometry(2.6, 2.2, 60, 4), pos = cg.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.07 * Math.sin(pos.getX(i) * 14));
  cg.computeVertexNormals();
  const curtain = mesh(cg, lam({ map: stripes("#f08a3a", "#f4a85a", 10), side: THREE.DoubleSide }), 1.05, 1.3, 0.1);
  curtain.rotation.y = -Math.PI / 2; g.add(curtain);
  const rod = mesh(new THREE.CylinderGeometry(0.02, 0.02, 3), metal, 1.05, 2.42, 0); rod.rotation.x = Math.PI / 2; g.add(rod);
  const soap = mesh(new RoundedBox(0.16, 0.05, 0.09), lam({ color: "#ff8fb8" }), 0.15, 0.025, 0.55); g.add(soap);
  return { g, soap };
};
class RoundedBox extends THREE.BoxGeometry {} // (kept simple: a box; the ink gives it its cartoon edge)

// ---------------- shared outdoor pieces ----------------
const islandMats = () => ({ rock: lam({ map: rock([2, 2]) }), top: lam({ map: grass([2, 2]) }), trunk: lam({ color: "#7a4a2a" }), leaf: lam({ color: "#3f9a48" }) });
const island = (r: number, x: number, y: number, z: number, M: ReturnType<typeof islandMats>, seed: number, fallsTex?: THREE.Texture) => {
  const g = new THREE.Group(), R = rng(seed);
  const under = mesh(new THREE.ConeGeometry(r, r * 1.6, 9, 3), M.rock, 0, -r * 0.8, 0); under.rotation.x = Math.PI; g.add(under);
  g.add(mesh(new THREE.CylinderGeometry(r * 1.02, r, r * 0.12, 18), M.top, 0, 0, 0));
  for (let i = 0; i < 4; i++) {
    const a = R() * 6.28, d = R() * r * 0.7, h = r * (0.25 + R() * 0.25);
    g.add(mesh(new THREE.CylinderGeometry(h * 0.06, h * 0.08, h * 0.6), M.trunk, Math.cos(a) * d, h * 0.3, Math.sin(a) * d));
    g.add(mesh(new THREE.SphereGeometry(h * 0.35, 10, 8), M.leaf, Math.cos(a) * d, h * 0.75, Math.sin(a) * d));
  }
  if (fallsTex) {
    const fm = new THREE.MeshBasicMaterial({ map: fallsTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(r * 0.35, r * 4), fm); f.position.set(r * 0.6, r * 2, r * 0.5);
    g.add(noink(f));
  }
  g.position.set(x, y, z);
  return g;
};
const moons = () => {
  const g = new THREE.Group();
  const spec: [number, number, number, string, number][] = [[-0.18, 0.5, 60, "#fff4dc", 1.25], [0.08, 0.7, 34, "#ffd6ea", 1.2], [0.25, 0.42, 22, "#d8ecff", 1.2]];
  for (const [az, el, size, col, k] of spec) {
    const d = 900, m = new THREE.Mesh(new THREE.CircleGeometry(size, 40), glow(col, k));
    m.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, -Math.cos(az) * Math.cos(el) * d);
    m.lookAt(0, 0, 0);
    const ring = new THREE.Mesh(new THREE.CircleGeometry(size * 0.22, 20), glow("#c8b8c8", 0.95)); ring.position.set(size * 0.3, size * 0.2, 0.5); m.add(ring);
    g.add(m);
  }
  return noink(g);
};
const lumpyGround = (size: number, seg: number, amp: number, map: THREE.Texture, flat = 12) => {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z);
    p.setY(i, amp * Math.min(1, Math.max(0, (d - flat) / 60)) * (Math.sin(x * 0.03) * Math.cos(z * 0.027) + 0.5 * Math.sin(x * 0.07 + z * 0.05)));
  }
  geo.computeVertexNormals();
  return mesh(geo, lam({ map }), 0, 0, 0, false);
};

// ---------------- meadow ----------------
const buildMeadow = (fallsTex: THREE.Texture) => {
  const g = new THREE.Group(), M = islandMats(), R = rng(5);
  g.add(lumpyGround(900, 120, 14, grass([90, 90])));
  const clumps: THREE.Group[] = [];
  const blade = new THREE.ConeGeometry(0.03, 0.45, 4); blade.translate(0, 0.22, 0);
  const bladeM = [lam({ color: "#4aa648" }), lam({ color: "#6cc456" }), lam({ color: "#3a8e3e" })];
  for (let c = 0; c < 10; c++) {
    const cg = new THREE.Group();
    for (let i = 0; i < 70; i++) {
      const a = R() * 6.28, d = 2.8 + R() * 7, s = 0.5 + R() * 0.7;
      const b = mesh(blade, bladeM[i % 3], Math.cos(a) * d, 0, Math.sin(a) * d - 1, false);
      b.scale.set(s, s * (0.8 + R()), s); b.rotation.set((R() - 0.5) * 0.5, 0, (R() - 0.5) * 0.5); cg.add(b);
    }
    clumps.push(cg); g.add(cg);
  }
  const flowerM = [lam({ color: "#ffd84a" }), lam({ color: "#ff7aa8" }), lam({ color: "#ffffff" })];
  for (let i = 0; i < 60; i++) { const a = R() * 6.28, d = 1 + R() * 14; g.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), flowerM[i % 3], Math.cos(a) * d, 0.25, Math.sin(a) * d - 2, false)); }
  for (let i = 0; i < 14; i++) {
    const a = -0.9 + R() * 1.8, d = 50 + R() * 260;
    g.add(island(8 + R() * 22, Math.sin(a) * d, 25 + R() * 110, -Math.cos(a) * d, M, i + 1, i % 2 === 0 ? fallsTex : undefined));
  }
  for (let i = 0; i < 9; i++) { const a = -1.4 + i * 0.35, d = 380; const m = mesh(new THREE.ConeGeometry(70 + (i % 3) * 30, 120 + (i % 4) * 30, 7), lam({ color: "#7a8cc8" }), Math.sin(a) * d, 40, -Math.cos(a) * d, false); g.add(m); }
  for (let i = 0; i < 8; i++) { const a = R() * 6.28, d = 14 + R() * 30; g.add(mesh(new THREE.CylinderGeometry(0.25, 0.35, 3), M.trunk, Math.cos(a) * d, 1.5, Math.sin(a) * d - 10)); g.add(mesh(new THREE.SphereGeometry(2.2, 12, 10), M.leaf, Math.cos(a) * d, 4.2, Math.sin(a) * d - 10)); }
  g.add(moons());
  return { g, clumps };
};

// ---------------- market ----------------
const buildMarket = (fallsTex: THREE.Texture) => {
  const g = new THREE.Group(), R = rng(9), M = islandMats();
  g.add(box(10, 0.02, 160, lam({ map: cobble([5, 70]) }), 0, -0.02, -50));
  g.add(lumpyGround(700, 60, 8, grass([70, 70]), 40));
  const cols = ["#f4dcb8", "#e8b48a", "#c8d8a0", "#f0c8c8", "#b8d0e8", "#f2e2a2"];
  const roofs = ["#c0503a", "#3a6ab0", "#8a4a8a", "#d8843a"];
  for (const side of [-1, 1]) for (let i = 0; i < 12; i++) {
    const z = 12 - i * 9 - R() * 2, h = 6 + R() * 6, w = 6 + R() * 2, d = 7;
    const x = side * (5 + w / 2 + 0.2);
    const wm = lam({ map: plaster(cols[(i + (side > 0 ? 3 : 0)) % 6], cols[(i + (side > 0 ? 3 : 0)) % 6], [1, 1]) });
    g.add(box(w, h, d, wm, x, 0, z));
    const roof = mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.75, 3 + R() * 2, 4), lam({ map: roofTiles(roofs[i % 4], [3, 3]) }), x, h + 1.8, z);
    roof.rotation.y = Math.PI / 4; g.add(roof);
    const winM = lam({ color: "#3a2a40" }), frameM = lam({ color: "#f8f2e6" });
    for (let f = 0; f < Math.floor(h / 3); f++) for (const dz of [-1.6, 1.6]) {
      g.add(box(0.12, 1.3, 1.0, frameM, x - side * (w / 2 + 0.02), 1.6 + f * 3, z + dz));
      g.add(box(0.14, 1.05, 0.75, winM, x - side * (w / 2 + 0.04), 1.72 + f * 3, z + dz));
    }
    g.add(box(0.14, 2.2, 1.3, lam({ color: "#6a3a2a" }), x - side * (w / 2 + 0.03), 0, z));
  }
  // stalls along the street
  const awn = [stripes("#e8483a", "#f8f0e0"), stripes("#3a7ad0", "#f8f0e0"), stripes("#f2b53a", "#f8f0e0"), stripes("#3aa060", "#f8f0e0")];
  const fruit = [lam({ color: "#e8402a" }), lam({ color: "#f2b53a" }), lam({ color: "#7ac040" }), lam({ color: "#8a3aa8" })];
  for (let i = 0; i < 7; i++) {
    const side = i % 2 ? 1 : -1, x = side * 3.6, z = 6 - i * 8;
    g.add(box(2.2, 0.9, 1.1, lam({ map: planks([1, 1]) }), x, 0, z));
    for (const sx of [-1, 1]) g.add(box(0.08, 2.3, 0.08, lam({ color: "#6a4a2a" }), x + sx * 1.05, 0, z - 0.5 * side));
    const a = mesh(new THREE.PlaneGeometry(2.5, 1.4), lam({ map: awn[i % 4], side: THREE.DoubleSide }), x, 2.3, z); a.rotation.x = -Math.PI / 2 + 0.35 * side; a.rotation.order = "YXZ"; a.rotation.y = Math.PI / 2; g.add(a);
    for (let k = 0; k < 9; k++) g.add(mesh(new THREE.SphereGeometry(0.1, 8, 6), fruit[(i + k) % 4], x - 0.8 + (k % 5) * 0.4, 0.98, z - 0.25 + Math.floor(k / 5) * 0.4, false));
  }
  // towers (one is the wall-runner's)
  const tower = (x: number, z: number, r: number, h: number, roof: string) => {
    g.add(mesh(new THREE.CylinderGeometry(r, r * 1.05, h, 20), lam({ map: plaster("t" + x, "#efe2c8", [1, 1]) }), x, h / 2, z));
    g.add(mesh(new THREE.ConeGeometry(r * 1.3, r * 2.2, 20), lam({ map: roofTiles(roof, [4, 2]) }), x, h + r * 1.1, z));
  };
  tower(10, -46, 4, 28, "#c0503a"); tower(-14, -70, 5, 34, "#8a4a8a");
  for (let i = 0; i < 10; i++) { const a = -0.8 + R() * 1.6, d = 90 + R() * 240; g.add(island(8 + R() * 18, Math.sin(a) * d, 40 + R() * 90, -Math.cos(a) * d - 40, M, i + 40, i % 3 === 0 ? fallsTex : undefined)); }
  g.add(moons());
  return g;
};

// ---------------- hall (Grande Cartório) ----------------
const buildHall = () => {
  const g = new THREE.Group();
  const R0 = 16, H = 120;
  const shelf = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, H, 48, 1, true), lam({ map: books([22, 26]), side: THREE.BackSide }));
  shelf.position.y = H / 2; shelf.receiveShadow = true; g.add(shelf);
  g.add(mesh(new THREE.CircleGeometry(R0, 48).rotateX(-Math.PI / 2), lam({ map: marble([8, 8]) }), 0, 0, 0, false));
  const wood = lam({ color: "#6b3f26" }), gold = lam({ color: "#e2b24a" });
  for (let k = 1; k < 14; k++) {
    const ring = mesh(new THREE.RingGeometry(R0 - 2.2, R0, 48, 1).rotateX(-Math.PI / 2), lam({ color: "#5a3420", side: THREE.DoubleSide }), 0, k * 8, 0, false); g.add(ring);
    const rail = mesh(new THREE.TorusGeometry(R0 - 2.2, 0.08, 6, 64).rotateX(Math.PI / 2), gold, 0, k * 8 + 1.0, 0, false); g.add(rail);
  }
  // floating stairs spiralling up
  for (let i = 0; i < 60; i++) { const a = i * 0.21, y = 1 + i * 0.9; g.add(box(2.2, 0.25, 0.9, wood, Math.cos(a) * (R0 - 4.5), y, Math.sin(a) * (R0 - 4.5))); }
  // counter (giant) + steps + Odaléia's high platform
  g.add(box(9, 3.2, 2.6, lam({ map: planks([3, 1], "#7a4628") }), 0, 0, -5));
  g.add(box(9.4, 0.3, 3.0, gold, 0, 3.2, -5));
  g.add(box(8, 2.6, 4, wood, 0, 0, -7.6));
  // lectern + the Livro dos Nascidos on the counter
  const root = new THREE.Group(); root.position.set(-1.6, 3.5, -5.0);
  const cover = mesh(new THREE.BoxGeometry(1.9, 0.08, 1.3), lam({ color: "#5a1a2a" }), 0, 0, 0); root.add(cover);
  const pm = lam({ map: pageTex() });
  const left = mesh(new THREE.BoxGeometry(0.88, 0.12, 1.2), pm, -0.46, 0.1, 0); left.rotation.z = 0.1;
  const right = mesh(new THREE.BoxGeometry(0.88, 0.12, 1.2), pm, 0.46, 0.1, 0); right.rotation.z = -0.1;
  root.add(left, right);
  const flips: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const pg = new THREE.PlaneGeometry(0.86, 1.18); pg.translate(0.43, 0, 0);
    const f = new THREE.Mesh(pg, lam({ map: pageTex(), side: THREE.DoubleSide })); f.position.set(0, 0.17, 0); f.rotation.x = -Math.PI / 2;
    f.visible = false; root.add(f); flips.push(f);
  }
  g.add(root);
  // light shafts from the oculus (no ink)
  const shafts: THREE.Mesh[] = [];
  const sm = new THREE.MeshBasicMaterial({ map: shaft(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(3 + i, 70), sm); s.position.set(-6 + i * 3, 36, -3 + (i % 2) * 3); s.rotation.set(0, i * 0.6, 0.18 - i * 0.07);
    shafts.push(noink(s) as THREE.Mesh); g.add(s);
  }
  const ocu = new THREE.Mesh(new THREE.CircleGeometry(9, 40).rotateX(Math.PI / 2), glow("#ffe2b0", 1.6)); ocu.position.y = H - 1; g.add(noink(ocu));
  // dust motes
  const dm = new THREE.MeshBasicMaterial({ map: puff("#ffe6b8"), transparent: true, depthWrite: false, opacity: 0.5, blending: THREE.AdditiveBlending });
  const R = rng(77);
  for (let i = 0; i < 80; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.08), dm); m.position.set((R() - 0.5) * 20, R() * 14, (R() - 0.5) * 16); g.add(noink(m)); }
  // the Medidor crystal (posed by world.ts)
  const croot = new THREE.Group();
  const mat = lam({ color: "#ffb84a" });
  const gem = mesh(new THREE.OctahedronGeometry(0.22, 0), mat); gem.scale.set(1, 1.6, 1); croot.add(gem);
  const core = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc870").multiplyScalar(2.2), transparent: true, opacity: 0.9, depthWrite: false });
  const cm = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), core); cm.scale.set(1, 1.6, 1); croot.add(noink(cm));
  const cracks = new THREE.Mesh(new THREE.OctahedronGeometry(0.235, 1), new THREE.MeshBasicMaterial({ color: "#0a0608", wireframe: true })); cracks.scale.set(1, 1.6, 1); cracks.visible = false; croot.add(noink(cracks));
  croot.scale.setScalar(0.45); croot.visible = false; g.add(croot);
  return { g, book: { left, right, flips, root }, crystal: { root: croot, gem, mat, core, cracks }, shafts };
};

export const buildSets = (): Sets => {
  const ft = falls(); ft.wrapT = THREE.RepeatWrapping;
  const bath = buildBath(), meadow = buildMeadow(ft), market = buildMarket(ft), hall = buildHall();
  return {
    bath: bath.g, meadow: meadow.g, market, hall: hall.g, falls: [ft], grassClumps: meadow.clumps, book: hall.book, crystal: hall.crystal,
    shafts: hall.shafts, soap: bath.soap, spearTips: [],
  };
};
