// Light presets per mood. Same contract as the bridge short (shade.ts / cardshade.ts read these fields).
// The sun is camera-relative and frozen per shot: az = degrees from the camera's forward axis (0 = backlight,
// +90 = screen right, 180 = behind the camera), el = elevation.
import type { GradeParams } from "./grade";

type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3;
  top: string; hor: string; fog: string; fogNear: number; fogFar: number;
  sunCol: string; sunI: number; bg: string; sat: number; bounce: C3;
  grade: GradeParams; gradeAmt: number;
};
export type Mood = "bath" | "day" | "market" | "hall" | "violet" | "frozen" | "dark";

const G_DAY: GradeParams = { ky: [0, 0.1, 0.28, 0.6, 0.835, 0.945, 1], sat: [1.0, 1.06, 1.0], tintS: [0.01, 0.002], tintM: [0, 0], tintH: [0.006, 0], vig: [0.12, 0.45] };
const G_WARM: GradeParams = { ky: [0, 0.09, 0.25, 0.55, 0.81, 0.935, 1], sat: [1.0, 1.1, 1.1], tintS: [0.025, 0.0], tintM: [-0.006, 0.006], tintH: [-0.014, 0.008], vig: [0.22, 0.4] };
const G_VIOLET: GradeParams = { ky: [0, 0.08, 0.22, 0.5, 0.78, 0.92, 1], sat: [1.0, 1.05, 1.0], tintS: [0.05, 0.012], tintM: [0.03, 0.01], tintH: [0.0, 0.0], vig: [0.3, 0.35] };
const G_FROZEN: GradeParams = { ky: [0, 0.09, 0.24, 0.52, 0.8, 0.93, 1], sat: [0.25, 0.3, 0.35], tintS: [0.04, -0.01], tintM: [0.03, -0.012], tintH: [0.01, -0.005], vig: [0.32, 0.35] };
const G_DARK: GradeParams = { ky: [0, 0.07, 0.19, 0.44, 0.74, 0.9, 1], sat: [0.9, 1.0, 1.0], tintS: [0.05, -0.01], tintM: [0.03, -0.005], tintH: [0.0, 0.0], vig: [0.42, 0.3] };

const base = {
  lambert: 0.35, sideK: 0.84, term: 0.2,
  charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.9, 0.96] as C3, bounce: [0, 0, 0] as C3, sat: 1.08,
};

export const LIGHTS: Record<Mood, LightPreset> = {
  bath: {
    ...base, az: 120, el: 55,
    lit: [1.5, 1.38, 1.18], shade: [0.42, 0.4, 0.5], lift: [0.06, 0.07, 0.11], charTint: [1, 0.95, 0.88],
    top: "#cfe3ee", hor: "#cfe3ee", fog: "#d9e6ee", fogNear: 3, fogFar: 40, sunCol: "#fff1dc", sunI: 2.6, bg: "#cfe3ee",
    grade: G_DAY, gradeAmt: 1,
  },
  day: {
    ...base, az: 70, el: 42,
    lit: [1.58, 1.5, 1.36], shade: [0.3, 0.3, 0.4], lift: [0.05, 0.06, 0.12], charTint: [1, 0.95, 0.93],
    top: "#2e86d6", hor: "#ffd9b4", fog: "#f3d6c0", fogNear: 40, fogFar: 520, sunCol: "#fff3e0", sunI: 2.8, bg: "#7fb6e6",
    grade: G_DAY, gradeAmt: 1, sat: 1.12,
  },
  market: {
    ...base, az: 65, el: 38,
    lit: [1.6, 1.46, 1.26], shade: [0.3, 0.29, 0.42], lift: [0.05, 0.06, 0.13], charTint: [1, 0.94, 0.9],
    top: "#2f7fd0", hor: "#ffd2a6", fog: "#f2cfb5", fogNear: 35, fogFar: 420, sunCol: "#ffeccc", sunI: 2.8, bg: "#7fb6e6",
    grade: G_DAY, gradeAmt: 1, sat: 1.12,
  },
  hall: {
    ...base, az: 25, el: 60,
    lit: [1.55, 1.12, 0.62], shade: [0.2, 0.17, 0.32], lift: [0.05, 0.05, 0.14], charTint: [1, 0.86, 0.7],
    top: "#3a2448", hor: "#d89a5c", fog: "#6a4a5a", fogNear: 14, fogFar: 160, sunCol: "#ffc27a", sunI: 3.2, bg: "#2a1c34",
    grade: G_WARM, gradeAmt: 1, bounce: [0.04, 0.02, 0.0], charShade: 0.88,
  },
  violet: {
    ...base, az: 30, el: 55,
    lit: [0.95, 0.85, 1.45], shade: [0.14, 0.12, 0.3], lift: [0.04, 0.03, 0.15], charTint: [0.88, 0.85, 1.0],
    top: "#140f2c", hor: "#4a3a8a", fog: "#2c2458", fogNear: 10, fogFar: 120, sunCol: "#b8a8ff", sunI: 3.0, bg: "#120c26",
    grade: G_VIOLET, gradeAmt: 1, charShade: 0.84,
  },
  frozen: {
    ...base, az: 40, el: 55,
    lit: [1.1, 1.2, 1.45], shade: [0.2, 0.24, 0.36], lift: [0.04, 0.06, 0.14], charTint: [0.92, 0.97, 1.0],
    top: "#1a2a40", hor: "#5a7aa0", fog: "#3a5272", fogNear: 10, fogFar: 120, sunCol: "#cfe6ff", sunI: 3.0, bg: "#18243a",
    grade: G_FROZEN, gradeAmt: 1, sat: 0.9,
  },
  dark: {
    ...base, az: 5, el: 25,
    lit: [0.7, 0.95, 1.35], shade: [0.07, 0.08, 0.16], lift: [0.03, 0.04, 0.1], charTint: [0.8, 0.9, 1.0],
    top: "#05070f", hor: "#1a2a4a", fog: "#121c34", fogNear: 6, fogFar: 70, sunCol: "#8fc8ff", sunI: 3.2, bg: "#070a14",
    grade: G_DARK, gradeAmt: 1, charShade: 0.8,
  },
};
