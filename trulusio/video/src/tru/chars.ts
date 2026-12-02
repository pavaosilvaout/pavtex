// Our cast for "Trulusio", drawn with the skill's Pen API on the 600 x 1000 design canvas (soles at y = 975).
// Trulusio follows the user's reference: spiky black hair, brown skin, big white eyes, round red nose, huge grin,
// cream shirt with red/blue floral print, black trousers, white sneakers.
import { Pen, INK, mix, shade } from "./toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const ell = (cx: number, cy: number, rx: number, ry: number, n = 40, a0 = 0, a1 = 360): P2[] => {
  const o: P2[] = [];
  for (let i = 0; i <= n; i++) { const a = rad(a0 + ((a1 - a0) * i) / n); o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  return o;
};

export type Expr = "grin" | "sing" | "shock" | "wonder" | "confused" | "nervous" | "worried" | "sleepy" | "stern" | "whisper"
  | "shout" | "smile" | "focus" | "scared";
/** arm = [upper, fore] directions in degrees from straight down; + = toward that arm's outer side, 180 = up */
export type Arm = [number, number];
export const ARMS: Record<string, [Arm, Arm]> = {
  down: [[8, 4], [8, 4]],
  cross: [[6, -100], [6, -96]],
  mic: [[10, 6], [35, -160]],
  up: [[105, 165], [105, 165]],
  shrug: [[38, 118], [38, 118]],
  flail: [[140, 200], [120, 160]],
  hips: [[32, -55], [32, -55]],
  point: [[10, 6], [88, 92]],
  wave: [[10, 6], [120, 170]],
  rain: [[130, 170], [130, 170]],
  hold: [[22, -40], [22, -40]],
  run: [[-30, -80], [40, 100]],
  spear: [[10, 6], [18, -70]],
  clap0: [[25, -70], [25, -70]],
  clap1: [[18, -95], [18, -95]],
  look: [[10, 4], [25, -120]],
};

export type Spec = {
  skin: string; hair: "spiky" | "bun" | "bald" | "puffs" | "cap" | "helmet" | "hood" | "short"; hairCol: string;
  headRx: number; headRy: number; nose: "red" | "long" | "round" | "small"; noseCol?: string;
  shirt: string; pattern?: "floral" | "trim" | null; sleeves: "short" | "long"; pants: string; shoes: string;
  robe?: string; apron?: string; moustache?: string; glasses?: boolean; capCol?: string; build?: number; seed: number;
};
export type Pose = {
  expr?: Expr; arms?: [Arm, Arm]; walk?: number | null; run?: boolean; lean?: number; blink?: number; look?: number; lookY?: number;
  wet?: boolean; glassesDrop?: number; prop?: "bottle" | "spear" | "bread" | null; sweat?: boolean; mouth?: number;
};

export const TRU: Spec = {
  skin: "#7a4428", hair: "spiky", hairCol: "#1c1220", headRx: 84, headRy: 90, nose: "red", noseCol: "#c0302c",
  shirt: "#efe3cf", pattern: "floral", sleeves: "short", pants: "#262028", shoes: "#ece6dc", seed: 3,
};
export const ODA: Spec = {
  skin: "#f0c6a2", hair: "bun", hairCol: "#b9b4c6", headRx: 62, headRy: 86, nose: "long",
  shirt: "#24545c", pattern: "trim", sleeves: "long", pants: "#24545c", shoes: "#2a1a1a", robe: "#24545c", glasses: true, seed: 7,
};
export const BARTO: Spec = {
  skin: "#c48654", hair: "bald", hairCol: "#3a2418", headRx: 84, headRy: 76, nose: "round",
  shirt: "#c43c3a", sleeves: "long", pants: "#5a3c2a", shoes: "#3a2418", apron: "#f4efe4", moustache: "#3a2418", build: 1.22, seed: 11,
};
export const GUARD: Spec = {
  skin: "#e2b08c", hair: "helmet", hairCol: "#2d6a72", headRx: 66, headRy: 74, nose: "small",
  shirt: "#2d6a72", pattern: "trim", sleeves: "long", pants: "#1e2a3a", shoes: "#1a1420", seed: 13,
};
export const VULTO: Spec = {
  skin: "#000000", hair: "hood", hairCol: "#1b1628", headRx: 70, headRy: 80, nose: "small",
  shirt: "#1b1628", sleeves: "long", pants: "#1b1628", shoes: "#1b1628", robe: "#1b1628", seed: 17,
};
export const GIRL: Spec = {
  skin: "#6e3c22", hair: "puffs", hairCol: "#1c1220", headRx: 72, headRy: 74, nose: "small",
  shirt: "#f2c23a", sleeves: "short", pants: "#f2c23a", shoes: "#d8483a", robe: "#f2c23a", seed: 19,
};
export const RUNNER: Spec = {
  skin: "#f0c09a", hair: "cap", hairCol: "#5a3418", capCol: "#2f8a4a", headRx: 70, headRy: 72, nose: "small",
  shirt: "#3a7fd0", sleeves: "short", pants: "#2a3a5a", shoes: "#f2f2f2", seed: 23,
};
export const folk = (v: number): Spec => {
  const skins = ["#f0c6a2", "#c48654", "#8a4f2e", "#e8b48a", "#6e3c22"];
  const shirts = ["#d86a3a", "#4a8a5a", "#7a5ac9", "#3a7fd0", "#c8a23a", "#b84a6a"];
  const hairs: Spec["hair"][] = ["short", "puffs", "bun", "short", "cap", "bald"];
  return {
    skin: skins[v % 5], hair: hairs[v % 6], hairCol: ["#2a1a14", "#5a3418", "#1c1220", "#8a6a4a"][v % 4], capCol: shirts[(v + 2) % 6],
    headRx: 66 + (v % 3) * 6, headRy: 72 + (v % 2) * 8, nose: v % 2 ? "round" : "small", shirt: shirts[v % 6],
    sleeves: v % 2 ? "long" : "short", pants: ["#2a3a5a", "#4a3a2a", "#2a2a30"][v % 3], shoes: "#3a2418",
    robe: v % 3 === 1 ? shirts[(v + 3) % 6] : undefined, apron: v % 5 === 2 ? "#f4efe4" : undefined, seed: 31 + v,
  };
};

// ---------------- pieces ----------------
const limb = (p: Pen, pts: P2[], col: string, w: number) => p.line(pts, col, w, true);

const floral = (p: Pen, x0: number, y0: number, x1: number, y1: number, seed: number) => {
  const blue = "#3a62b0", red = "#d4483a";
  for (let i = 0; i < 40; i++) {
    const x = x0 + rnd(seed, i) * (x1 - x0), y = y0 + rnd(seed, i + 50) * (y1 - y0), a = rnd(seed, i + 100) * 6.28;
    if (i % 3 === 0) {
      for (let k = 0; k < 5; k++) { const b = a + k * 1.256; p.ell(x + 11 * Math.cos(b), y + 11 * Math.sin(b), 9, 7, red, 0, 0, 360, (b * 180) / Math.PI); }
      p.dot(x, y, 5, shade(red, 0.7));
    } else {
      const pts: P2[] = [];
      for (let k = 0; k <= 6; k++) pts.push([x + Math.cos(a) * k * 9 + Math.sin(k * 1.3) * 6, y + Math.sin(a) * k * 9 + Math.cos(k * 1.3) * 6]);
      p.stroke(pts, 7, blue);
      p.ell(pts[6][0], pts[6][1], 9, 5, blue, 0, 0, 360, (a * 180) / Math.PI);
    }
  }
};

const eyes = (p: Pen, s: Spec, cx: number, ey: number, e: Expr, blink: number, look: number, lookY: number) => {
  const dx = 25, rx = 17, ry = 20;
  const shut = blink >= 1 || e === "sing" || e === "smile";
  for (const sd of [-1, 1]) {
    const x = cx + sd * dx;
    if (s.hair === "hood") continue;
    if (shut) { p.arc(x, ey + 2, 13, 9, e === "sing" || e === "smile" ? 200 : 20, e === "sing" || e === "smile" ? 340 : 160, 6); continue; }
    let sx = 1, sy = 1, pr = 8;
    if (e === "shock" || e === "scared") { sx = 1.2; sy = 1.3; pr = 5; }
    if (e === "wonder") { sx = 1.15; sy = 1.2; pr = 9; }
    if (e === "stern" || e === "focus") { sy = 0.72; }
    if (e === "sleepy") { sy = 0.5; }
    const lid = blink > 0 && blink < 1 ? 1 - blink * 0.7 : 1;
    p.ell(x, ey, rx * sx, ry * sy * lid, "#ffffff", 5);
    p.dot(x + look * 7, ey + lookY * 6 + 2, pr);
    if (e === "stern" || e === "focus" || e === "sleepy") p.stroke([[x - rx - 3, ey - ry * sy * 0.55], [x + rx + 3, ey - ry * sy * 0.55]], 7);
  }
  // brows
  const by = ey - 34;
  const br: Record<string, [number, number]> = {
    grin: [-4, -6], sing: [-8, -10], shock: [-14, -16], wonder: [-12, -10], confused: [-2, -16], nervous: [-12, 2], worried: [-12, 4],
    sleepy: [0, 0], stern: [8, -4], whisper: [-12, -6], shout: [-6, -10], smile: [-2, -4], focus: [8, -2], scared: [-14, 2],
  };
  const [bi, bo] = br[e] ?? [0, 0];
  if (s.hair !== "hood" && s.hair !== "helmet") for (const sd of [-1, 1]) {
    const inner: P2 = [cx + sd * 10, by + bi], outer: P2 = [cx + sd * 44, by + bo + (sd > 0 && e === "confused" ? -8 : 0)];
    p.stroke([inner, [(inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2 - 4], outer], 9, s.hair === "bun" ? "#7a7488" : INK);
  }
};

const mouth = (p: Pen, cx: number, my: number, e: Expr, open = 0) => {
  const RED = "#a8282c", TONGUE = "#e0606a";
  switch (e) {
    case "grin": case "nervous": {
      const w = e === "nervous" ? 40 : 46;
      const pts: P2[] = [[cx - w, my - 8], [cx - w * 0.5, my - 2], [cx, my], [cx + w * 0.5, my - 2], [cx + w, my - 8], [cx + w * 0.7, my + 18], [cx, my + 28], [cx - w * 0.7, my + 18]];
      p.poly(pts, RED, 5);
      p.clip(pts, () => { p.poly([[cx - w, my - 10], [cx + w, my - 10], [cx + w, my + 8], [cx - w, my + 8]], "#ffffff", 0); });
      if (e === "nervous") p.stroke([[cx - w * 0.7, my + 2], [cx + w * 0.7, my + 2]], 3);
      break;
    }
    case "sing": case "shout": case "shock": case "scared": {
      const rw = e === "shock" ? 18 : e === "scared" ? 22 : 24, rh = (e === "shock" ? 26 : 22) * (0.7 + 0.5 * open);
      p.ell(cx, my + 6, rw, rh, RED, 5);
      p.clip(ell(cx, my + 6, rw, rh), () => p.ell(cx, my + 6 + rh * 0.7, rw * 0.8, rh * 0.45, TONGUE, 0));
      if (e === "shout") p.clip(ell(cx, my + 6, rw, rh), () => p.poly([[cx - rw, my + 6 - rh], [cx + rw, my + 6 - rh], [cx + rw, my + 6 - rh * 0.6], [cx - rw, my + 6 - rh * 0.6]], "#ffffff", 0));
      break;
    }
    case "wonder": case "whisper": p.ell(cx, my + 6, 10, 12 + 4 * open, RED, 5); break;
    case "confused": p.stroke([[cx - 24, my + 6], [cx - 10, my], [cx + 4, my + 8], [cx + 20, my + 2]], 7); break;
    case "worried": p.arc(cx, my + 16, 22, 10, 200, 340, 7); break;
    case "stern": case "focus": p.stroke([[cx - 20, my + 6], [cx + 20, my + 4]], 7); break;
    case "sleepy": p.stroke([[cx - 14, my + 6], [cx + 14, my + 6]], 6); break;
    case "smile": p.arc(cx, my - 4, 26, 18, 20, 160, 7); break;
  }
};

const hairBack = (p: Pen, s: Spec, cx: number, hy: number, rx: number, ry: number) => {
  const c = s.hairCol;
  if (s.hair === "spiky") {
    const pts: P2[] = [];
    const n = 15;
    for (let i = 0; i <= n; i++) {
      const a = rad(190 + (160 * i) / n), r0 = 1.02, spike = 1.32 + 0.16 * rnd(s.seed, i);
      const am = rad(190 + (160 * (i + 0.5)) / n);
      pts.push([cx + rx * r0 * Math.cos(a), hy - 18 + ry * r0 * Math.sin(a)]);
      if (i < n) pts.push([cx + rx * spike * Math.cos(am) + (rnd(s.seed, i + 40) - 0.5) * 16, hy - 18 + ry * spike * Math.sin(am) - 10]);
    }
    pts.push([cx + rx * 0.98, hy + 4], [cx - rx * 0.98, hy + 4]);
    p.poly(pts, c, 6);
  } else if (s.hair === "bun") {
    p.ell(cx, hy - ry - 52, 70, 58, c, 6);
    p.ell(cx, hy - 16, rx * 1.08, ry * 0.92, c, 6, 180, 360);
  } else if (s.hair === "puffs") {
    p.ell(cx - rx * 0.95, hy - ry * 0.65, 40, 40, c, 6); p.ell(cx + rx * 0.95, hy - ry * 0.65, 40, 40, c, 6);
  } else if (s.hair === "hood") {
    p.poly([[cx - rx * 1.45, hy + ry * 1.25], [cx - rx * 1.35, hy - ry * 0.6], [cx - rx * 0.6, hy - ry * 1.4], [cx + 6, hy - ry * 1.6], [cx + rx * 0.7, hy - ry * 1.35], [cx + rx * 1.35, hy - ry * 0.5], [cx + rx * 1.45, hy + ry * 1.25]], c, 6);
  }
};

const hairFront = (p: Pen, s: Spec, cx: number, hy: number, rx: number, ry: number) => {
  const c = s.hairCol;
  if (s.hair === "spiky") {
    p.poly([[cx - rx * 0.92, hy - ry * 0.38], [cx - rx * 0.6, hy - ry * 0.7], [cx - rx * 0.2, hy - ry * 0.62], [cx + rx * 0.2, hy - ry * 0.7], [cx + rx * 0.6, hy - ry * 0.62], [cx + rx * 0.95, hy - ry * 0.3], [cx + rx * 0.9, hy - ry * 0.95], [cx, hy - ry * 1.1], [cx - rx * 0.9, hy - ry * 0.95]], c, 0);
    p.arc(cx, hy - ry * 0.2, rx * 0.95, ry * 0.5, 200, 340, 6);
  } else if (s.hair === "bun") {
    p.poly([[cx - rx * 1.02, hy - ry * 0.1], [cx - rx * 0.8, hy - ry * 0.85], [cx, hy - ry * 1.05], [cx + rx * 0.8, hy - ry * 0.85], [cx + rx * 1.02, hy - ry * 0.1], [cx + rx * 0.5, hy - ry * 0.62], [cx, hy - ry * 0.72], [cx - rx * 0.5, hy - ry * 0.62]], c, 5);
  } else if (s.hair === "short" || s.hair === "puffs") {
    p.poly([[cx - rx * 1.02, hy - ry * 0.05], [cx - rx * 0.9, hy - ry * 0.8], [cx, hy - ry * 1.08], [cx + rx * 0.9, hy - ry * 0.8], [cx + rx * 1.02, hy - ry * 0.05], [cx + rx * 0.7, hy - ry * 0.52], [cx - rx * 0.4, hy - ry * 0.6]], c, 5);
  } else if (s.hair === "bald") {
    p.poly([[cx - rx * 1.02, hy + ry * 0.05], [cx - rx * 0.96, hy - ry * 0.4], [cx - rx * 0.8, hy - ry * 0.2]], c, 4);
    p.poly([[cx + rx * 1.02, hy + ry * 0.05], [cx + rx * 0.96, hy - ry * 0.4], [cx + rx * 0.8, hy - ry * 0.2]], c, 4);
    p.arc(cx - rx * 0.35, hy - ry * 0.7, 18, 8, 200, 330, 6, "#ffffff");
  } else if (s.hair === "cap") {
    const cc = s.capCol ?? "#2f8a4a";
    p.poly([...ell(cx, hy - ry * 0.35, rx * 1.04, ry * 0.75, 30, 180, 360)], cc, 6);
    p.poly([[cx - rx * 1.0, hy - ry * 0.35], [cx + rx * 1.5, hy - ry * 0.35], [cx + rx * 1.45, hy - ry * 0.2], [cx - rx * 1.0, hy - ry * 0.22]], shade(cc, 0.8), 6);
  } else if (s.hair === "helmet") {
    p.poly([...ell(cx, hy - ry * 0.25, rx * 1.12, ry * 0.95, 30, 180, 360), [cx + rx * 1.12, hy + ry * 0.2], [cx + rx * 0.7, hy + ry * 0.2], [cx + rx * 0.7, hy - ry * 0.2], [cx - rx * 0.7, hy - ry * 0.2], [cx - rx * 0.7, hy + ry * 0.2], [cx - rx * 1.12, hy + ry * 0.2]], c, 6);
    p.stroke([[cx - rx * 1.1, hy - ry * 0.2], [cx + rx * 1.1, hy - ry * 0.2]], 8, "#e2b24a");
    p.poly([[cx - 10, hy - ry * 1.15], [cx + 10, hy - ry * 1.15], [cx + 40, hy - ry * 1.9], [cx - 20, hy - ry * 1.75]], "#d8483a", 5);
  }
};

// ---------------- full figure ----------------
export const figure = (p: Pen, s: Spec, o: Pose = {}) => {
  const { expr = "grin", arms = ARMS.down, walk = null, run = false, lean = 0, blink = 0, look = 0, lookY = 0, wet = false, glassesDrop = 0, prop = null, sweat = false, mouth: open = 0.5 } = o;
  const b = s.build ?? 1, cx = 300, sole = 975;
  const hipY = 655, shY = 418, hemY = 662, tw = 88 * b, hw = 46 * b;
  const hy = 300, rx = s.headRx, ry = s.headRy;
  // lean: rotate the upper body about the hips
  const leanR = rad(lean);
  // ---- legs ----
  const ph = walk == null ? 0 : walk * Math.PI * 2, amp = walk == null ? 0 : run ? 34 : 20;
  const legs: [P2, P2, P2][] = [-1, 1].map((sd, i) => {
    const sw = rad(amp * Math.sin(ph + i * Math.PI)), hip: P2 = [cx + sd * hw * 0.55, hipY];
    const L1 = 150, L2 = 150;
    const kneeBend = walk == null ? 0 : Math.max(0, Math.sin(ph + i * Math.PI + 1.2)) * (run ? 0.9 : 0.4);
    const knee: P2 = [hip[0] + Math.sin(sw) * L1 + sd * 6, hip[1] + Math.cos(sw) * L1];
    const ank: P2 = [knee[0] + Math.sin(sw - kneeBend) * L2 + sd * 4, Math.min(sole - 30, knee[1] + Math.cos(sw - kneeBend) * L2)];
    return [hip, knee, ank];
  });
  if (!s.robe) {
    for (const [hip, knee, ank] of legs) limb(p, [hip, knee, ank], s.pants, 50 * b);
    p.poly([[cx - hw - 4, hipY - 30], [cx + hw + 4, hipY - 30], [cx + hw + 2, hipY + 26], [cx - hw - 2, hipY + 26]], s.pants, 0);
  }
  // ---- shoes ----
  for (const [i, leg] of legs.entries()) {
    const a = leg[2], sd = i ? 1 : -1;
    const sx = s.robe ? cx + sd * 34 : a[0], sy = s.robe ? sole - 22 : a[1] + 22;
    p.poly([[sx - 34 + sd * 8, sy - 20], [sx + 30 + sd * 8, sy - 20], [sx + 44 + sd * 14, sy + 4], [sx + 40 + sd * 14, sy + 20], [sx - 38 + sd * 8, sy + 20]], s.shoes, 6);
    if (s.shoes === "#ece6dc" || s.shoes === "#f2f2f2") p.stroke([[sx - 30 + sd * 8, sy + 10], [sx + 38 + sd * 14, sy + 10]], 5, "#b8b0a4");
  }
  p.rot = lean ? [leanR, cx, hipY] : null;
  // ---- robe / torso ----
  const shoulderL: P2 = [cx - tw, shY + 12], shoulderR: P2 = [cx + tw, shY + 12];
  const torso: P2[] = s.robe
    ? [[cx - tw * 0.8, shY], [cx + tw * 0.8, shY], [cx + tw * 1.05, shY + 40], [cx + tw * 1.35, sole - 30], [cx - tw * 1.35, sole - 30], [cx - tw * 1.05, shY + 40]]
    : [[cx - tw * 0.8, shY], [cx + tw * 0.8, shY], [cx + tw * 1.05, shY + 40], [cx + tw * 0.98, hemY], [cx - tw * 0.98, hemY], [cx - tw * 1.05, shY + 40]];
  const shirtCol = s.robe ?? s.shirt;
  p.poly(torso, shirtCol, 0);
  p.gradFill(torso, shirtCol, mix(shirtCol, "#3a2a5a", 0.3), rad(-120), 0.4);
  if (s.pattern === "floral") p.clip(torso, () => floral(p, cx - tw * 1.1, shY, cx + tw * 1.1, hemY, s.seed));
  if (s.pattern === "trim") { p.stroke([[cx, shY + 20], [cx, s.robe ? sole - 30 : hemY]], 12, "#e2b24a"); p.stroke([[cx - tw * 0.8, shY + 6], [cx + tw * 0.8, shY + 6]], 12, "#e2b24a"); }
  if (s.apron) p.poly([[cx - tw * 0.72, shY + 70], [cx + tw * 0.72, shY + 70], [cx + tw * 0.85, 820], [cx - tw * 0.85, 820]], s.apron, 5);
  p.poly(torso, null, 6);
  if (s.pattern === "floral") { // open collar + placket like the reference
    p.poly([[cx - 34, shY - 6], [cx, shY + 40], [cx + 34, shY - 6], [cx + 20, shY - 14], [cx, shY + 14], [cx - 20, shY - 14]], s.shirt, 5);
    p.poly([[cx - 10, shY + 4], [cx + 10, shY + 4], [cx, shY + 32]], s.skin, 0);
    p.stroke([[cx, shY + 36], [cx, hemY]], 5);
  }
  // ---- arms ----
  const armPts = (sd: number, a: Arm, sh: P2): P2[] => {
    const u = rad(a[0]), f = rad(a[1]), L1 = 112, L2 = 104;
    const el: P2 = [sh[0] + sd * Math.sin(u) * L1, sh[1] + Math.cos(u) * L1];
    const ha: P2 = [el[0] + sd * Math.sin(f) * L2, el[1] + Math.cos(f) * L2];
    return [sh, el, ha];
  };
  const drawArm = (sd: number, a: Arm) => {
    const sh = sd < 0 ? shoulderL : shoulderR, [s0, el, ha] = armPts(sd, a, sh);
    limb(p, [s0, el, ha], s.skin, 30);
    if (s.sleeves === "long") limb(p, [s0, el, [el[0] + (ha[0] - el[0]) * 0.75, el[1] + (ha[1] - el[1]) * 0.75]], shirtCol, 40);
    else limb(p, [s0, [s0[0] + (el[0] - s0[0]) * 0.62, s0[1] + (el[1] - s0[1]) * 0.62]], s.shirt, 46);
    if (s.sleeves !== "long" && s.pattern === "floral") {
      const m: P2 = [s0[0] + (el[0] - s0[0]) * 0.3, s0[1] + (el[1] - s0[1]) * 0.3];
      p.dot(m[0], m[1], 9, "#d4483a"); p.stroke([[m[0] - 10, m[1] + 14], [m[0] + 8, m[1] + 22]], 6, "#3a62b0");
    }
    p.ell(ha[0], ha[1], 21, 19, s.robe === "#1b1628" ? "#1b1628" : s.skin, 5);
    return ha;
  };
  const handL = drawArm(-1, arms[0]);
  const handR = drawArm(1, arms[1]);
  if (prop === "bottle") { p.poly([[handR[0] - 16, handR[1] - 60], [handR[0] + 16, handR[1] - 60], [handR[0] + 18, handR[1] + 40], [handR[0] - 18, handR[1] + 40]], "#e86aa8", 5); p.poly([[handR[0] - 9, handR[1] - 80], [handR[0] + 9, handR[1] - 80], [handR[0] + 9, handR[1] - 60], [handR[0] - 9, handR[1] - 60]], "#ffffff", 5); }
  if (prop === "bread") p.ell(handR[0], handR[1] - 26, 44, 26, "#d8964a", 6);
  if (prop === "spear") { p.band([[handR[0], 980], [handR[0], 60]], "#6a4a2a", 12, 4); p.poly([[handR[0], 0], [handR[0] + 22, 70], [handR[0], 90], [handR[0] - 22, 70]], "#cfe8f0", 5); }
  void handL;
  // ---- neck + head ----
  if (s.hair !== "hood") p.poly([[cx - 20, hy + ry - 20], [cx + 20, hy + ry - 20], [cx + 22, shY + 6], [cx - 22, shY + 6]], shade(s.skin, 0.85), 5);
  hairBack(p, s, cx, hy, rx, ry);
  if (s.hair === "hood") {
    p.ell(cx, hy + 6, rx * 0.95, ry * 0.95, "#06040c", 0);
    // grin and two cold glints in the dark
    p.poly([[cx - 40, hy + 26], [cx, hy + 40], [cx + 40, hy + 26], [cx + 26, hy + 48], [cx, hy + 56], [cx - 26, hy + 48]], "#f2f0f6", 0);
    for (let k = -3; k <= 3; k++) p.stroke([[cx + k * 10, hy + 32 + Math.abs(k) * -1], [cx + k * 10, hy + 52 - Math.abs(k) * 2]], 2.5, "#06040c");
    p.dot(cx - 22, hy - 16, 5, "#8fe8ff"); p.dot(cx + 22, hy - 16, 5, "#8fe8ff");
    p.ell(cx + 30, hy - ry * 1.05, 7, 11, "#8fe8ff", 0); // water glint on the hood
    p.rot = null;
    return;
  }
  if (s.hair !== "helmet") for (const sd of [-1, 1]) p.ell(cx + sd * rx * 0.98, hy + 8, 16, 22, s.skin, 5);
  const head = ell(cx, hy, rx, ry, 48).map(([x, y]) => [x * 1 + (x - cx) * (y > hy ? -0.12 * ((y - hy) / ry) : 0), y] as P2);
  p.poly(head, s.skin, 0);
  p.clip(head, () => p.shadedFill(head, s.skin, shade(s.skin, 0.86), rad(-120), rx));
  p.poly(head, null, 6);
  hairFront(p, s, cx, hy, rx, ry);
  // face
  const ey = hy - 4;
  eyes(p, s, cx, ey, expr, blink, look, lookY);
  if (s.nose === "red") p.ell(cx + 2, hy + 26, 15, 12, s.noseCol ?? "#c0302c", 4);
  else if (s.nose === "long") p.poly([[cx - 6, hy + 4], [cx + 30, hy + 40], [cx - 4, hy + 42]], shade(s.skin, 0.92), 5);
  else if (s.nose === "round") p.ell(cx, hy + 24, 16, 13, shade(s.skin, 0.9), 5);
  else p.arc(cx, hy + 22, 8, 6, 0, 180, 5);
  if (s.moustache) { p.ell(cx - 26, hy + 44, 30, 13, s.moustache, 4, 0, 360, -12); p.ell(cx + 26, hy + 44, 30, 13, s.moustache, 4, 0, 360, 12); }
  mouth(p, cx, hy + 48 + (s.moustache ? 10 : 0), expr, open);
  if (s.glasses) {
    const gy = ey - 14 + glassesDrop, gx = cx;
    p.g.globalAlpha = 0.9;
    for (const sd of [-1, 1]) { p.ell(gx + sd * 26, gy + 16, 24, 20, null, 5); }
    p.stroke([[gx - 4, gy + 14], [gx + 4, gy + 14]], 5);
    p.g.globalAlpha = 1;
  }
  if (sweat) p.poly([[cx + rx * 0.8, hy - ry * 0.4], [cx + rx * 0.92, hy - ry * 0.05], [cx + rx * 0.7, hy - ry * 0.05]], "#9fdcff", 4);
  if (wet) for (let k = 0; k < 3; k++) { const x = cx - 60 + k * 60 + rnd(s.seed, k) * 10, y = hy - ry - 8 + k * 6; p.poly([[x, y], [x + 8, y + 14], [x, y + 20], [x - 8, y + 14]], "#9fdcff", 3); }
  p.rot = null;
};

