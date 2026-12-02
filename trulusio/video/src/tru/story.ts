// Shot plan for "Trulusio — Ep. 1: Não Consta" (1680 frames @ 30 fps). Every visual beat is keyed to the
// line times in ../../../voice/lines.json (Piper voice): see the frame comments.
import type { Mood } from "./lights";
import type { Stage, Place } from "./cast";
import { figure, TRU, ODA, BARTO, GUARD, VULTO, GIRL, RUNNER, folk, ARMS, Pose, Spec } from "./chars";
import { fxStreak, fxRainUp, fxBread, fxGlow, fxRing, fxDrop, fxSteam, fxScript, fxSpark } from "./fx";
import type { Pen } from "./toon";

export const FPS = 30, TOTAL = 1680;
export type V3 = [number, number, number];
export type SetName = "bath" | "meadow" | "market" | "hall";
type Key = { f: number; pos: V3; look: V3; fov: number; roll?: number };
export type Shot = {
  id: string; a: number; b: number; set: SetName; mood: Mood; keys: Key[]; creep?: number;
  dof: number | ((f: number) => number); focus?: (f: number) => V3; stage: (f: number, st: Stage) => void;
};

// ---------------- helpers ----------------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const L3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const r = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
/** blink: closed 4 frames every 0.6-2.3 s, deterministic per character */
const blink = (f: number, seed: number) => {
  let t = 0, k = 0;
  while (t <= f) { const gap = 18 + Math.floor(52 * (Math.sin(seed * 91.7 + k * 12.9) * 0.5 + 0.5)); if (f >= t + gap && f < t + gap + 4) return 1; t += gap + 4; k++; }
  return 0;
};
const pkey = (s: Spec, o: Pose) => JSON.stringify([s.seed, o.expr, o.arms, o.walk == null ? null : Math.round(o.walk * 12) / 12, o.run, o.lean ? Math.round(o.lean) : 0, o.blink, o.look, o.lookY, o.wet, o.glassesDrop ? Math.round(o.glassesDrop / 4) * 4 : 0, o.prop, o.sweat, o.mouth == null ? null : Math.round(o.mouth * 4) / 4]);
const who = (s: Spec, o: Pose, x: number, y: number, z: number, extra: Partial<Place> = {}): Place => {
  const oo: Pose = { ...o, walk: o.walk == null ? null : Math.round(o.walk * 12) / 12, mouth: o.mouth == null ? undefined : Math.round(o.mouth * 4) / 4, glassesDrop: o.glassesDrop ? Math.round(o.glassesDrop / 4) * 4 : 0 };
  return { key: pkey(s, oo), draw: (p: Pen) => figure(p, s, oo), x, y, z, ...extra };
};
const talk = (f: number, a: number, b: number) => (f >= a && f < b ? 0.5 + 0.5 * Math.abs(Math.sin((f - a) * 0.9)) : 0);
const fx = (st: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, o: { soft?: boolean; flat?: boolean; rot?: number; opacity?: number; face?: boolean } = {}) =>
  st.fx.push({ key, cw, ch, draw, x, y, z, w, h, ...o });

// shared positions
export const TRU_HALL: V3 = [0, 0, -2.2];
export const ODA_AT: V3 = [1.2, 2.6, -7.2];
export const BOOK_AT: V3 = [-1.6, 3.62, -5.0];
export const VULTO_AT: V3 = [-8.3, 8.0, -12.2];
const GUARDS: V3[] = [[2.6, 0, -1.0], [-2.5, 0, -1.2], [2.2, 0, -3.8], [-2.3, 0, -3.6]];
export const DROP_F = 1418; // drop hits the floor ("caiu" ends at f1428)
export const CRACK_F = 1138;

// ---------------- camera ----------------
export const camAt = (s: Shot, f: number) => {
  const k = s.keys;
  let pos = k[0].pos, look = k[0].look, fov = k[0].fov, roll = k[0].roll ?? 0;
  for (let i = 0; i < k.length - 1; i++) {
    if (f >= k[i].f) {
      const t = smooth((f - k[i].f) / Math.max(1, k[i + 1].f - k[i].f));
      pos = L3(k[i].pos, k[i + 1].pos, t); look = L3(k[i].look, k[i + 1].look, t); fov = lerp(k[i].fov, k[i + 1].fov, t); roll = lerp(k[i].roll ?? 0, k[i + 1].roll ?? 0, t);
    }
  }
  if (f >= k[k.length - 1].f) { const e = k[k.length - 1]; pos = e.pos; look = e.look; fov = e.fov; roll = e.roll ?? 0; }
  fov *= 1 - (s.creep ?? 0.0025) * (f - s.a); // every hold creeps in
  let shake = 0;
  for (const kf of KICKS) if (f >= kf && f < kf + 7) shake += (f % 2 ? 1 : -1) * 0.035 * (1 - (f - kf) / 7);
  return { pos: [pos[0] + shake * 0.6, pos[1] + shake, pos[2]] as V3, look, fov, roll: (roll * Math.PI) / 180 + shake * 0.5 };
};
export const KICKS = [128, CRACK_F, DROP_F, 1597];

// ---------------- shots ----------------
const bathTru = (f: number, st: Stage, o: Pose, z = -0.2, extra: Partial<Place> = {}) => st.places.push(who(TRU, { wet: true, blink: blink(f, 1), ...o }, 0.05, 0, z, extra));
const steam = (f: number, st: Stage) => { for (let i = 0; i < 6; i++) { const u = ((f * 0.006 + i / 6) % 1); fx(st, "steam", 128, 128, fxSteam, -0.9 + i * 0.36, 0.8 + u * 1.8, -0.9 + (i % 3) * 0.3, 1.1, 1.1, { soft: true, opacity: 0.45 * Math.sin(u * Math.PI) }); } };
const shower = (f: number, st: Stage) => { for (let i = 0; i < 3; i++) fx(st, "streak" + ((f + i * 3) % 4 < 2 ? 0 : 1), 128, 256, (p) => fxStreak(p), 0.2 + (i - 1) * 0.07, 1.05, -0.75 + i * 0.05, 0.28, 2.0, { soft: true, opacity: 0.55 }); };
const folks = (f: number, st: Stage, near = -1e9) => {
  const spots: [number, number, number, number][] = [[-2.2, -6, 0.3, 0], [2.0, -14, -0.25, 1], [-1.6, -20, 0.2, 2], [1.8, -12, 0, 3], [-2.8, -28, 0, 4], [1.2, -32, 0.3, 5], [-0.8, 3, -0.2, 6], [2.4, -24, 0, 7]];
  for (const [x, z0, v, i] of spots) { const z = z0 + v * (f / 30) * 1.2; if (z > near) continue; st.places.push(who(folk(i), { expr: i % 3 ? "smile" : "grin", walk: v ? (f / 22 + i * 0.3) % 1 : null, blink: blink(f, 40 + i), arms: i % 4 === 1 ? ARMS.wave : ARMS.down }, x, 0, z, { mirror: v < 0 })); }
};
const breads = (f: number, st: Stage, c: V3, rad = 1.0, n = 6) => {
  for (let i = 0; i < n; i++) { const a = f * 0.05 + (i * Math.PI * 2) / n; fx(st, "bread" + (i % 2), 128, 80, (p) => fxBread(p, i), c[0] + Math.cos(a) * rad, c[1] + 0.3 * Math.sin(a * 2 + i), c[2] + Math.sin(a) * rad * 0.6, 0.42, 0.26, { rot: 0.3 * Math.sin(a) }); }
};
const guards = (f: number, st: Stage, on: number, frozen = false) => {
  GUARDS.forEach((g, i) => {
    const leap = i === 0 && f >= 1362;
    const t = frozen ? clamp01((DROP_F - 1362) / 40) : clamp01((f - 1362) / 40);
    const x = leap ? lerp(g[0], 1.2, t) : g[0], y = leap ? 1.4 * Math.sin(Math.min(1, t) * Math.PI * 0.85) : 0, z = leap ? lerp(g[2], -1.7, t) : g[2];
    if (on > 0) st.places.push(who(GUARD, { expr: "focus", arms: leap ? ARMS.flail : ARMS.spear, prop: leap ? null : "spear", blink: frozen ? 0 : blink(f, 60 + i) }, x, y, z, { mirror: g[0] > 0, roll: leap ? -0.4 * t : 0, blob: !leap }));
    if (!leap) fx(st, "tip", 128, 128, (p) => fxGlow(p, "#8fe8ff"), x + (g[0] > 0 ? -0.33 : 0.33), 2.05, z + 0.02, 0.6 * on, 0.6 * on, { soft: true, opacity: on });
  });
};

export const SHOTS: Shot[] = [
  // ===== 1 — O Banho =====  n1a 10-76 "morreu numa terça-feira", n1b 89-137 "cantando no chuveiro"
  { id: "1a", a: 0, b: 58, set: "bath", mood: "bath", dof: 13, focus: () => [0.05, 1.62, -0.2],
    keys: [{ f: 0, pos: [0.0, 1.6, 0.8], look: [0.05, 1.6, -0.2], fov: 36 }, { f: 42, pos: [0.25, 1.45, 1.35], look: [0.05, 1.35, -0.2], fov: 46, roll: -3 }],
    stage: (f, st) => { bathTru(f, st, { expr: "sing", arms: ARMS.mic, prop: "bottle", mouth: 0.5 + 0.5 * Math.sin(f * 0.45), lean: 4 * Math.sin(f * 0.12) }); steam(f, st); shower(f, st); } },
  { id: "1b", a: 58, b: 100, set: "bath", mood: "bath", dof: 10, focus: () => [0.05, 1.4, -0.2],
    keys: [{ f: 58, pos: [-0.85, 0.75, 1.35], look: [0.0, 1.25, -0.2], fov: 52, roll: 4 }, { f: 100, pos: [-0.7, 0.8, 1.15], look: [0.0, 1.3, -0.2], fov: 50, roll: 4.5 }],
    stage: (f, st) => { bathTru(f, st, { expr: "sing", arms: f % 30 < 15 ? ARMS.mic : ARMS.wave, prop: "bottle", mouth: 0.5 + 0.5 * Math.sin(f * 0.5), lean: 7 * Math.sin(f * 0.15) }); steam(f, st); shower(f, st); } },
  { id: "1c", a: 100, b: 122, set: "bath", mood: "bath", dof: 14, focus: () => [0.15, 0.04, 0.55],
    keys: [{ f: 100, pos: [0.55, 0.16, 1.15], look: [0.15, 0.06, 0.5], fov: 40 }, { f: 122, pos: [0.5, 0.15, 1.05], look: [0.15, 0.06, 0.5], fov: 38 }],
    stage: (f, st) => { bathTru(f, st, { expr: "sing", arms: ARMS.mic, prop: "bottle", walk: (f / 16) % 1 }, lerp(-0.2, 0.32, r(f, 100, 122))); } },
  { id: "1d", a: 122, b: 150, set: "bath", mood: "bath", dof: 0,
    keys: [{ f: 122, pos: [-0.2, 1.05, 2.2], look: [-0.15, 0.95, 0.3], fov: 62 }, { f: 150, pos: [-0.25, 0.95, 2.1], look: [-0.35, 0.8, 0.3], fov: 60, roll: 6 }],
    stage: (f, st) => {
      const t = r(f, 124, 134), fall = clamp01((f - 132) / 6);
      bathTru(f, st, { expr: "shock", arms: ARMS.flail, mouth: 1 }, 0.4, { roll: 1.35 * t, y: 0.7 * Math.sin(t * Math.PI * 0.9) * (1 - fall) + 0.2 * t, x: 0.3 + 0.3 * t, blob: false });
      shower(f, st);
    } },
  // ===== 2 — O Despertar =====  n2a 164-235 "três luas", n2b 242-281 "grama que zumbia", t1 296-363 "Cadê meu xampu?"
  { id: "2a", a: 150, b: 232, set: "meadow", mood: "day", dof: 9, focus: () => [0, 0.1, -1.4],
    keys: [{ f: 150, pos: [0.05, 2.1, -0.55], look: [0, 0, -1.35], fov: 40, roll: 6 }, { f: 232, pos: [0.05, 2.05, 0.05], look: [0, 0.45, -1.2], fov: 44, roll: 3 }],
    stage: (f, st) => {
      const up = r(f, 200, 228);
      st.places.push(who(TRU, { expr: f < 172 ? "sleepy" : "wonder", blink: f < 172 ? 1 : blink(f, 2), wet: true, arms: f < 200 ? ARMS.up : ARMS.down, look: f > 185 ? (f % 40 < 20 ? -1 : 1) : 0 }, 0, 0.03, 0, { yaw: 0, pitch: -Math.PI / 2 + 0.75 * up, blob: false }));
    } },
  { id: "2b", a: 232, b: 292, set: "meadow", mood: "day", dof: 0, creep: 0,
    keys: [{ f: 232, pos: [0.2, 1.4, 3.2], look: [0, 1.3, 0], fov: 50 }, { f: 286, pos: [2.5, 7.5, 15], look: [-10, 40, -150], fov: 60, roll: -4 }],
    stage: (f, st) => { st.places.push(who(TRU, { expr: "wonder", arms: ARMS.down, wet: true, blink: blink(f, 2), lookY: -1 }, 0, 0, 0)); } },
  { id: "2c", a: 292, b: 370, set: "meadow", mood: "day", dof: 11, focus: () => [0, 1.6, 0],
    keys: [{ f: 292, pos: [0.35, 1.45, 2.7], look: [0, 1.3, 0], fov: 40, roll: 4 }, { f: 370, pos: [0.3, 1.5, 2.3], look: [0, 1.35, 0], fov: 38, roll: 4.5 }],
    stage: (f, st) => {
      const e = f < 300 ? "shock" : f < 330 ? "shock" : "confused";
      st.places.push(who(TRU, { expr: e, arms: f < 318 ? ARMS.flail : f < 345 ? ARMS.hips : ARMS.shrug, wet: true, blink: blink(f, 2), mouth: talk(f, 296, 363), sweat: f > 330 }, 0, 0, 0));
    } },
  // ===== 3 — Vastária ===== n3 373-631, b1 641-739, t2 748-776
  { id: "3a", a: 370, b: 470, set: "market", mood: "market", dof: 0, creep: 0.0015,
    keys: [{ f: 370, pos: [-1.0, 1.6, 7.5], look: [2.6, 1.6, -3], fov: 50, roll: -3 }, { f: 470, pos: [-0.6, 1.7, 3.2], look: [3.0, 2.0, -3], fov: 46, roll: -4 }],
    stage: (f, st) => {
      st.places.push(who(GIRL, { expr: "smile", arms: ARMS.rain, blink: blink(f, 70) }, 2.1, 0, -0.3, { scale: 0.68 }));
      for (let i = 0; i < 3; i++) { const u = ((f * 0.02 + i / 3) % 1); fx(st, "rain" + i, 128, 256, fxRainUp, 2.1 + (i - 1) * 0.45, 1.3 + u * 3.5, -0.4, 0.7, 1.4, { opacity: 1 - u }); }
      folks(f, st, 6);
    } },
  { id: "3b", a: 470, b: 560, set: "market", mood: "market", dof: 0, creep: 0.001,
    keys: [{ f: 470, pos: [-2.6, 1.4, -12.0], look: [-4.8, 2.0, -16], fov: 42, roll: 3 }, { f: 560, pos: [-2.8, 1.3, -12.6], look: [-4.8, 9.5, -16], fov: 48, roll: 5 }],
    stage: (f, st) => {
      const y = lerp(0.6, 11, r(f, 470, 560));
      st.places.push(who(RUNNER, { expr: "grin", arms: ARMS.run, walk: (f / 9) % 1, run: true }, -5.1, y, -16, { yaw: 0, roll: -Math.PI / 2, scale: 1.0, blob: false }));
      folks(f, st);
    } },
  { id: "3c", a: 560, b: 640, set: "market", mood: "market", dof: 8, focus: (f) => [0.5, 1.5, lerp(-3, -7, (f - 560) / 80)],
    keys: [{ f: 560, pos: [0.7, 1.55, -0.2], look: [0.5, 1.3, -3], fov: 44, roll: -2 }, { f: 640, pos: [0.7, 1.6, -4.0], look: [0.5, 1.3, -7], fov: 44, roll: -3 }],
    stage: (f, st) => {
      const z = lerp(-3, -7, (f - 560) / 80), duck = r(f, 592, 600) * (1 - r(f, 612, 622));
      st.places.push(who(TRU, { expr: duck > 0.3 ? "shock" : "wonder", arms: duck > 0.3 ? ARMS.up : ARMS.down, walk: (f / 18) % 1, lean: -14 * duck, blink: blink(f, 2), look: 0.4 }, 0.5, 0, z, { mirror: true }));
      fx(st, "bread1", 128, 80, (p) => fxBread(p, 1), lerp(3, -2.5, r(f, 580, 630)), 1.75 - 0.1 * Math.sin(f * 0.2), z + 0.6, 0.5, 0.3, { rot: 0.2 * Math.sin(f * 0.1) });
      breads(f, st, [-2.0, 2.4, -9.3], 1.1, 5);
      folks(f, st, -1);
    } },
  { id: "3d", a: 640, b: 745, set: "market", mood: "market", dof: 11, focus: () => [-2.0, 1.6, -9.3],
    keys: [{ f: 640, pos: [-0.5, 1.35, -6.0], look: [-2.0, 1.5, -9.3], fov: 42, roll: 3 }, { f: 745, pos: [-0.75, 1.42, -6.8], look: [-2.0, 1.55, -9.3], fov: 40, roll: 4 }],
    stage: (f, st) => {
      st.places.push(who(BARTO, { expr: f >= 641 && f < 739 ? "shout" : "smile", arms: ARMS.wave, prop: "bread", mouth: talk(f, 641, 739), blink: blink(f, 80) }, -2.0, 0, -9.3, { scale: 0.86 }));
      breads(f, st, [-2.0, 1.6, -9.3], 0.95, 6);
    } },
  { id: "3e", a: 745, b: 785, set: "market", mood: "market", dof: 13, focus: () => [0.3, 1.6, -9.5],
    keys: [{ f: 745, pos: [0.05, 1.62, -7.7], look: [0.3, 1.55, -9.5], fov: 34, roll: -4 }, { f: 785, pos: [0.08, 1.62, -7.85], look: [0.3, 1.56, -9.5], fov: 33, roll: -4.5 }],
    stage: (f, st) => { st.places.push(who(TRU, { expr: "confused", arms: ARMS.shrug, mouth: talk(f, 748, 776), blink: blink(f, 2) }, 0.3, 0, -9.5)); breads(f, st, [-2.0, 2.0, -9.3], 1.0, 4); } },
  // ===== 4 — O Grande Cartório ===== n4 794-909, o1 919-940, t3 949-983, o2 1013-1048
  { id: "4a", a: 785, b: 880, set: "hall", mood: "hall", dof: 0, creep: 0,
    keys: [{ f: 785, pos: [3, 70, 5], look: [0, 0, -3], fov: 62, roll: 0 }, { f: 845, pos: [8, 24, 6], look: [0, 2, -4], fov: 58, roll: -12 }, { f: 880, pos: [4.5, 6, 6], look: [0, 2.6, -4], fov: 52, roll: -4 }],
    stage: (f, st) => { st.places.push(who(TRU, { expr: "wonder", lookY: -1, blink: blink(f, 2) }, ...TRU_HALL)); st.places.push(who(ODA, { expr: "stern", arms: ARMS.hips, blink: blink(f, 90) }, ...ODA_AT, { scale: 1.22, blob: false })); } },
  { id: "4b", a: 880, b: 915, set: "hall", mood: "hall", dof: 0,
    keys: [{ f: 880, pos: [3.4, 2.2, 3.8], look: [0.3, 2.9, -5], fov: 54, roll: 3 }, { f: 915, pos: [3.2, 2.2, 3.4], look: [0.3, 2.9, -5], fov: 52, roll: 3 }],
    stage: (f, st) => { st.places.push(who(TRU, { expr: "wonder", lookY: -1, look: 0.3, blink: blink(f, 2) }, ...TRU_HALL)); st.places.push(who(ODA, { expr: "stern", arms: ARMS.hips, blink: blink(f, 90) }, ...ODA_AT, { scale: 1.22, blob: false })); } },
  { id: "4c", a: 915, b: 945, set: "hall", mood: "hall", dof: 12, focus: () => [1.2, 4.6, -7.2],
    keys: [{ f: 915, pos: [0.5, 3.9, -2.5], look: [1.2, 4.4, -7.2], fov: 36, roll: -4 }, { f: 945, pos: [0.55, 3.92, -2.75], look: [1.2, 4.45, -7.2], fov: 34, roll: -4 }],
    stage: (f, st) => { st.places.push(who(ODA, { expr: "stern", arms: ARMS.hips, mouth: talk(f, 919, 940), blink: blink(f, 90), lookY: 1 }, ...ODA_AT, { scale: 1.22, blob: false })); } },
  { id: "4d", a: 945, b: 990, set: "hall", mood: "hall", dof: 12, focus: () => [0, 1.6, -2.2],
    keys: [{ f: 945, pos: [0.3, 5.2, -3.9], look: [0, 1.4, -2.2], fov: 38, roll: 3 }, { f: 990, pos: [0.28, 5.0, -3.8], look: [0, 1.45, -2.2], fov: 35, roll: 3 }],
    stage: (f, st) => { st.places.push(who(TRU, { expr: f < 983 ? "grin" : "smile", arms: f < 966 ? ARMS.cross : ARMS.point, blink: blink(f, 2), lookY: -1, mouth: talk(f, 949, 983) }, ...TRU_HALL)); } },
  { id: "4e", a: 990, b: 1010, set: "hall", mood: "hall", dof: 9, focus: () => BOOK_AT,
    keys: [{ f: 990, pos: [-1.1, 4.7, -3.5], look: [-1.6, 3.6, -5], fov: 42, roll: -5 }, { f: 1010, pos: [-1.15, 4.6, -3.7], look: [-1.6, 3.6, -5], fov: 40, roll: -5 }],
    stage: () => { /* pages are posed in world.ts */ } },
  { id: "4f", a: 1010, b: 1055, set: "hall", mood: "hall", dof: 13, focus: () => [1.2, 4.6, -7.2], creep: 0.004,
    keys: [{ f: 1010, pos: [0.9, 3.9, -4.6], look: [1.2, 4.4, -7.2], fov: 34 }, { f: 1055, pos: [0.92, 3.92, -4.8], look: [1.2, 4.42, -7.2], fov: 33 }],
    stage: (f, st) => { st.places.push(who(ODA, { expr: f < 1013 ? "stern" : "focus", arms: ARMS.hips, mouth: talk(f, 1013, 1048), blink: 0 }, ...ODA_AT, { scale: 1.22, blob: false })); } },
  // ===== 5 — Impossível ===== n5 1066-1166 (crack on "Nem" ~f1138), o3 1181-1234, t4 1246-1349
  { id: "5a", a: 1055, b: 1110, set: "hall", mood: "violet", dof: 6, focus: () => [0.1, 1.6, -2.4],
    keys: [{ f: 1055, pos: [3.6, 2.4, 1.0], look: [0.3, 2.4, -3.2], fov: 52, roll: 4 }, { f: 1110, pos: [3.2, 2.0, 0.6], look: [0.2, 1.6, -2.6], fov: 46, roll: 4 }],
    stage: (f, st) => { st.places.push(who(TRU, { expr: "worried", arms: ARMS.down, blink: blink(f, 2), look: 0.5, lookY: -0.5 }, ...TRU_HALL)); st.places.push(who(ODA, { expr: "focus", arms: ARMS.hold, blink: blink(f, 90) }, ...ODA_AT, { scale: 1.22, blob: false })); } },
  { id: "5b", a: 1110, b: 1178, set: "hall", mood: "violet", dof: 16, focus: () => [0.05, 1.3, -1.85], creep: 0.0035,
    keys: [{ f: 1110, pos: [0.75, 1.42, -0.45], look: [0.05, 1.38, -1.9], fov: 34, roll: -4 }, { f: 1178, pos: [0.7, 1.42, -0.55], look: [0.05, 1.4, -1.9], fov: 32, roll: -4.5 }],
    stage: (f, st) => { st.places.push(who(TRU, { expr: f < CRACK_F ? "worried" : "scared", arms: ARMS.down, blink: blink(f, 2), lookY: 1 }, ...TRU_HALL)); } },
  { id: "5c", a: 1178, b: 1240, set: "hall", mood: "violet", dof: 13, focus: () => [1.2, 4.6, -7.2], creep: 0.004,
    keys: [{ f: 1178, pos: [0.9, 3.9, -4.6], look: [1.2, 4.4, -7.2], fov: 34, roll: 5 }, { f: 1240, pos: [0.93, 3.92, -4.85], look: [1.2, 4.42, -7.2], fov: 32, roll: 5 }],
    stage: (f, st) => { st.places.push(who(ODA, { expr: f < 1181 ? "scared" : "whisper", arms: ARMS.hold, mouth: talk(f, 1181, 1234), glassesDrop: 70 * r(f, 1180, 1192), blink: 0 }, ...ODA_AT, { scale: 1.22, blob: false })); } },
  { id: "5d", a: 1240, b: 1355, set: "hall", mood: "violet", dof: (f) => lerp(12, 3, r(f, 1240, 1290)), focus: () => [0, 1.6, -2.2], creep: 0,
    keys: [{ f: 1240, pos: [0.15, 1.65, -0.6], look: [0, 1.55, -2.2], fov: 38 }, { f: 1290, pos: [0.4, 4.6, 5.2], look: [0, 1.2, -2.2], fov: 52, roll: -5 }, { f: 1355, pos: [0.35, 4.3, 4.7], look: [0, 1.2, -2.2], fov: 50, roll: -5 }],
    stage: (f, st) => { st.places.push(who(TRU, { expr: "nervous", arms: ARMS.up, sweat: true, blink: blink(f, 2), mouth: talk(f, 1246, 1349) }, ...TRU_HALL)); guards(f, st, r(f, 1252, 1268)); st.places.push(who(ODA, { expr: "scared", arms: ARMS.hold, glassesDrop: 70 }, ...ODA_AT, { scale: 1.22, blob: false })); } },
  // ===== 6 — A Gota ===== n6 1367-1428, drop lands f1418, t5 1476-1501
  { id: "6a", a: 1355, b: 1395, set: "hall", mood: "violet", dof: 8, focus: () => [0, 1.5, -2.2],
    keys: [{ f: 1355, pos: [-1.6, 1.5, 1.2], look: [0.4, 1.5, -1.9], fov: 46, roll: 4 }, { f: 1395, pos: [-1.4, 1.55, 0.9], look: [0.3, 1.55, -2.0], fov: 42, roll: 5 }],
    stage: (f, st) => { st.places.push(who(TRU, { expr: "scared", arms: ARMS.up, sweat: true, blink: blink(f, 2), wet: true }, ...TRU_HALL)); guards(f, st, 1); } },
  { id: "6b", a: 1395, b: 1420, set: "hall", mood: "violet", dof: 16, focus: (f) => [0.18, dropY(f), -2.0], creep: 0,
    keys: Array.from({ length: 7 }, (_, i) => { const f = 1395 + i * 4, y = dropY(f); return { f, pos: [0.52, y + 0.12, -1.5] as V3, look: [0.18, y, -1.98] as V3, fov: 38, roll: -i }; }),
    stage: (f, st) => { st.places.push(who(TRU, { expr: "scared", arms: ARMS.up, blink: 0, wet: true }, ...TRU_HALL)); fx(st, "drop", 128, 128, fxDrop, 0.18, dropY(f), -1.98, 0.13, 0.13); } },
  { id: "6c", a: 1420, b: 1505, set: "hall", mood: "frozen", dof: 6, focus: () => [0, 1.5, -2.2], creep: 0,
    keys: [{ f: 1420, pos: [Math.sin(-0.7) * 3.4, 1.8, -2.2 + Math.cos(-0.7) * 3.4], look: [0, 1.4, -2.2], fov: 46, roll: 3 },
      { f: 1460, pos: [Math.sin(0.15) * 3.6, 1.7, -2.2 + Math.cos(0.15) * 3.6], look: [0, 1.4, -2.2], fov: 44, roll: 0 },
      { f: 1505, pos: [Math.sin(0.9) * 3.3, 1.6, -2.2 + Math.cos(0.9) * 3.3], look: [0, 1.45, -2.2], fov: 40, roll: -3 }],
    stage: (f, st) => {
      st.places.push(who(TRU, { expr: f < 1470 ? "wonder" : "confused", arms: f < 1450 ? ARMS.up : ARMS.look, blink: blink(f, 2), mouth: talk(f, 1476, 1501), lookY: f > 1450 ? 0.6 : 0, look: f > 1450 ? 0.8 : 0 }, ...TRU_HALL));
      guards(f, st, 1, true);
      st.places.push(who(ODA, { expr: "scared", arms: ARMS.hold, glassesDrop: 70 }, ...ODA_AT, { scale: 1.22, blob: false }));
      const t = clamp01((f - DROP_F) / 30);
      fx(st, "ring" + Math.round(t * 20), 256, 256, (p) => fxRing(p, Math.round(t * 20) / 20), 0.18, 0.02, -2.0, 1 + 9 * t, 1 + 9 * t, { flat: true, soft: true });
      for (let i = 0; i < 14; i++) fx(st, "spark", 64, 64, fxSpark, Math.sin(i * 2.4) * (1 + (i % 4)), 0.5 + (i % 5) * 0.7, -2.2 + Math.cos(i * 2.4) * (1 + (i % 3)), 0.08, 0.08);
    } },
  // ===== 7 — O Gancho ===== v1 1519-1587, t6 1597-1619, black from f1622
  { id: "7a", a: 1505, b: 1530, set: "hall", mood: "dark", dof: 12, focus: () => BOOK_AT, creep: 0.004,
    keys: [{ f: 1505, pos: [-0.9, 4.9, -3.6], look: [-1.2, 3.65, -5], fov: 38, roll: 4 }, { f: 1530, pos: [-0.92, 4.85, -3.75], look: [-1.2, 3.65, -5], fov: 36, roll: 4 }],
    stage: (f, st) => { fx(st, "script" + Math.round(r(f, 1505, 1528) * 24), 256, 256, (p) => fxScript(p, Math.round(r(f, 1505, 1528) * 24) / 24), BOOK_AT[0] + 0.45, BOOK_AT[1] + 0.15, BOOK_AT[2], 0.8, 0.8, { flat: true, soft: true, rot: 0 }); } },
  { id: "7b", a: 1530, b: 1560, set: "hall", mood: "dark", dof: 12, focus: (f) => L3(BOOK_AT, [VULTO_AT[0], VULTO_AT[1] + 1.6, VULTO_AT[2]], r(f, 1532, 1548)), creep: 0.002,
    keys: [{ f: 1530, pos: [-0.9, 4.3, -3.6], look: [-6.5, 7.8, -11], fov: 30 }, { f: 1560, pos: [-1.0, 4.35, -3.75], look: [-6.7, 8.2, -11.2], fov: 28 }],
    stage: (f, st) => { fx(st, "script24", 256, 256, (p) => fxScript(p, 1), BOOK_AT[0] + 0.45, BOOK_AT[1] + 0.15, BOOK_AT[2], 0.8, 0.8, { flat: true, soft: true, rot: 0 }); vulto(f, st); } },
  { id: "7c", a: 1560, b: 1592, set: "hall", mood: "dark", dof: 12, focus: () => [VULTO_AT[0], VULTO_AT[1] + 1.65, VULTO_AT[2]], creep: 0.004,
    keys: [{ f: 1560, pos: [-7.3, 9.4, -10.2], look: [-8.3, 9.55, -12.2], fov: 32, roll: -5 }, { f: 1592, pos: [-7.4, 9.45, -10.5], look: [-8.3, 9.58, -12.2], fov: 30, roll: -5 }],
    stage: (f, st) => vulto(f, st) },
  { id: "7d", a: 1592, b: 1680, set: "hall", mood: "dark", dof: 13, focus: () => [0, 1.6, -2.2], creep: 0.004,
    keys: [{ f: 1592, pos: [0.3, 1.62, -0.55], look: [0, 1.52, -2.2], fov: 36, roll: 4 }, { f: 1622, pos: [0.32, 1.63, -0.7], look: [0, 1.53, -2.2], fov: 34, roll: 5 }],
    stage: (f, st) => { st.places.push(who(TRU, { expr: f < 1597 ? "worried" : "shock", arms: ARMS.down, mouth: talk(f, 1597, 1619), blink: 0, look: f < 1597 ? -1 : 0 }, ...TRU_HALL, { mirror: f < 1597 })); } },
];

export function dropY(f: number) { const t = clamp01((f - 1395) / (DROP_F - 1395)); return 1.78 - 1.76 * t * t; }
function vulto(f: number, st: Stage) {
  const clap = f >= 1519 && f < 1590 ? (Math.floor((f - 1519) / 7) % 2 ? ARMS.clap1 : ARMS.clap0) : ARMS.clap0;
  st.places.push(who(VULTO, { arms: clap }, ...VULTO_AT, { blob: false }));
}

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const dofAt = (s: Shot, f: number) => (typeof s.dof === "number" ? s.dof : s.dof(f));
/** full-frame overlays: white flash after the hook, blue flash on the drop, black ending */
export const overlayAt = (f: number): { col: string; a: number } | null => {
  if (f >= 136 && f < 160) return { col: "#ffffff", a: f < 140 ? (f - 135) / 5 : f < 150 ? 1 : 1 - (f - 150) / 10 };
  if (f >= DROP_F && f < DROP_F + 10) return { col: "#bfefff", a: 0.75 * (1 - (f - DROP_F) / 10) };
  if (f >= 1621) return { col: "#000000", a: 1 };
  return null;
};
