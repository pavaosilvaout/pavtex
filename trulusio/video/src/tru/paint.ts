// Hand-painted Canvas2D textures for the sets (seams painted in as dark tints; the world ink adds silhouettes only).
import * as THREE from "three";

export const rng = (seed: number) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const texCache = new Map<string, THREE.CanvasTexture>();

export const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, rep: [number, number] = [1, 1]) => {
  const k = `${key}|${rep}`;
  const hit = texCache.get(k);
  if (hit) return hit;
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const g = cv.getContext("2d")!;
  draw(g, rng(key.length * 977 + w));
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8;
  texCache.set(k, t);
  return t;
};

const jitter = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, cols: string[], n: number, s0: number, s1: number, a = 0.18) => {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * r(); g.fillStyle = cols[Math.floor(r() * cols.length)];
    const s = s0 + r() * (s1 - s0);
    g.beginPath(); g.ellipse(r() * w, r() * h, s, s * (0.5 + r() * 0.6), r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
};

/** square bathroom tiles, cream + teal border row */
export const tiles = (rep: [number, number], col = "#e9f1f0", grout = "#9db3b6") => ctex("tiles" + col, 512, 512, (g, r) => {
  g.fillStyle = grout; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const v = 0.94 + r() * 0.08;
    g.fillStyle = col; g.globalAlpha = 1; g.fillRect(x * 128 + 5, y * 128 + 5, 118, 118);
    g.fillStyle = "#ffffff"; g.globalAlpha = 0.25 * v; g.fillRect(x * 128 + 10, y * 128 + 10, 40, 8);
    g.globalAlpha = 1;
  }
}, rep);

export const grass = (rep: [number, number]) => ctex("grass", 512, 512, (g, r) => {
  g.fillStyle = "#58b04a"; g.fillRect(0, 0, 512, 512);
  jitter(g, r, 512, 512, ["#3f9a3c", "#6cc556", "#4aa646", "#8fd468"], 500, 6, 26, 0.35);
  g.strokeStyle = "#2f7c34"; g.lineWidth = 3;
  for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 512; g.globalAlpha = 0.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y - 10 - r() * 12); g.stroke(); }
  g.globalAlpha = 1;
}, rep);

export const cobble = (rep: [number, number]) => ctex("cobble", 512, 512, (g, r) => {
  g.fillStyle = "#6e5a56"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) {
    const ox = (y % 2) * 42 + x * 85 + r() * 6, oy = y * 64 + r() * 6;
    const c = ["#c9b39a", "#bda48c", "#d4c0a4", "#b99d88"][Math.floor(r() * 4)];
    g.fillStyle = c; g.beginPath(); g.roundRect(ox + 4, oy + 4, 76, 55, 14); g.fill();
    g.fillStyle = "#ffffff"; g.globalAlpha = 0.18; g.beginPath(); g.roundRect(ox + 10, oy + 8, 40, 12, 6); g.fill(); g.globalAlpha = 1;
  }
}, rep);

export const plaster = (key: string, base: string, rep: [number, number]) => ctex("plaster" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  jitter(g, r, 512, 512, ["#ffffff", "#000000"], 220, 10, 40, 0.06);
}, rep);

export const planks = (rep: [number, number], base = "#c98f4e") => ctex("planks" + base, 512, 512, (g, r) => {
  for (let i = 0; i < 8; i++) {
    g.fillStyle = base; g.fillRect(0, i * 64, 512, 64);
    g.globalAlpha = 0.12 + r() * 0.12; g.fillStyle = r() < 0.5 ? "#ffffff" : "#4a2a10"; g.fillRect(0, i * 64, 512, 64); g.globalAlpha = 1;
    g.fillStyle = "#3a200c"; g.fillRect(0, i * 64, 512, 4);
    g.fillRect(((i * 197) % 400) + 60, i * 64, 4, 64);
  }
}, rep);

/** bookshelf face: rows of coloured spines between dark wooden shelves */
export const books = (rep: [number, number]) => ctex("books", 512, 512, (g, r) => {
  g.fillStyle = "#3b2216"; g.fillRect(0, 0, 512, 512);
  const cols = ["#8e2f3a", "#2f5c8e", "#3e7a4a", "#c08a2e", "#6a3e8a", "#a65a2e", "#d4c39a", "#28403e"];
  for (let row = 0; row < 4; row++) {
    const y0 = row * 128 + 14, y1 = row * 128 + 118;
    let x = 4;
    while (x < 508) {
      const w = 12 + r() * 20, h = (y1 - y0) * (0.72 + r() * 0.28);
      if (r() < 0.06) { x += w; continue; }
      g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, y1 - h, w - 2, h);
      g.fillStyle = "#e8c46a"; g.globalAlpha = 0.7; g.fillRect(x + 2, y1 - h + 10, w - 6, 3); g.fillRect(x + 2, y1 - 16, w - 6, 3); g.globalAlpha = 1;
      g.fillStyle = "#000000"; g.globalAlpha = 0.25; g.fillRect(x + w - 5, y1 - h, 3, h); g.globalAlpha = 1;
      x += w;
    }
    g.fillStyle = "#6b4126"; g.fillRect(0, y1, 512, 10); g.fillStyle = "#241208"; g.fillRect(0, y1 + 10, 512, 4);
  }
}, rep);

/** cartório floor: dark marble with gold inlay lines */
export const marble = (rep: [number, number]) => ctex("marble", 512, 512, (g, r) => {
  g.fillStyle = "#5a3e4e"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    g.fillStyle = (x + y) % 2 ? "#6e4c5c" : "#4c3444"; g.fillRect(x * 256 + 3, y * 256 + 3, 250, 250);
  }
  g.strokeStyle = "#ffffff"; g.globalAlpha = 0.08; g.lineWidth = 2;
  for (let i = 0; i < 30; i++) { g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 80; y += (r() - 0.5) * 80; g.lineTo(x, y); } g.stroke(); }
  g.globalAlpha = 1; g.strokeStyle = "#d8a84a"; g.lineWidth = 5; g.strokeRect(2, 2, 508, 508); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
}, rep);

export const stripes = (a: string, b: string, n = 6) => ctex("stripes" + a + b, 256, 256, (g) => {
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect((i * 256) / n, 0, 256 / n + 1, 256); }
});

export const roofTiles = (base: string, rep: [number, number]) => ctex("roof" + base, 256, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    g.fillStyle = "#000000"; g.globalAlpha = 0.18 + r() * 0.1;
    g.beginPath(); g.arc(x * 32 + (y % 2) * 16 + 16, y * 32 + 30, 16, 0, Math.PI); g.fill();
  }
  g.globalAlpha = 1;
}, rep);

export const rock = (rep: [number, number]) => ctex("rock", 256, 256, (g, r) => {
  g.fillStyle = "#9a7a6a"; g.fillRect(0, 0, 256, 256);
  jitter(g, r, 256, 256, ["#7a5a50", "#b8988a", "#6a4c46"], 160, 6, 26, 0.35);
}, rep);

/** soft round puff (steam, clouds, mist) */
export const puff = (col = "#ffffff") => ctex("puff" + col, 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, col); gr.addColorStop(0.5, col + "aa"); gr.addColorStop(1, col + "00");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

/** vertical light shaft (alpha gradient across, fade at the bottom) */
export const shaft = () => ctex("shaft", 128, 256, (g) => {
  const gx = g.createLinearGradient(0, 0, 128, 0);
  gx.addColorStop(0, "rgba(255,210,140,0)"); gx.addColorStop(0.5, "rgba(255,220,160,0.55)"); gx.addColorStop(1, "rgba(255,210,140,0)");
  g.fillStyle = gx; g.fillRect(0, 0, 128, 256);
  g.globalCompositeOperation = "destination-in";
  const gy = g.createLinearGradient(0, 0, 0, 256); gy.addColorStop(0, "rgba(0,0,0,1)"); gy.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gy; g.fillRect(0, 0, 128, 256);
});

/** waterfall flowing UP: streaks texture (scrolled in world.ts) */
export const falls = () => ctex("falls", 128, 512, (g, r) => {
  g.fillStyle = "rgba(170,230,255,0.75)"; g.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.8)" : "rgba(80,170,230,0.6)"; g.fillRect(r() * 128, r() * 512, 3 + r() * 5, 30 + r() * 80); }
});

/** open-book page: lines of faded script */
export const pageTex = () => ctex("page", 256, 256, (g, r) => {
  g.fillStyle = "#f2e2bc"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#6a4a3a"; g.globalAlpha = 0.5; g.lineWidth = 2;
  for (let y = 24; y < 240; y += 14) { g.beginPath(); let x = 18; g.moveTo(x, y); while (x < 236) { x += 4 + r() * 10; g.lineTo(x, y + (r() - 0.5) * 3); if (r() < 0.15) { x += 6; g.moveTo(x, y); } } g.stroke(); }
  g.globalAlpha = 1;
});
