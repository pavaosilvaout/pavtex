// 2D effect drawings for unlit cards (cast.ts Fx). Each draws on its own canvas size.
import { Pen, INK } from "./toon";

export const fxStreak = (p: Pen, col = "rgba(200,240,255,0.85)") => {
  const g = p.g; g.strokeStyle = col; g.lineCap = "round";
  for (let i = 0; i < 9; i++) { g.lineWidth = 3 + (i % 3); g.beginPath(); const x = 10 + i * 12 + (i % 2) * 5; g.moveTo(x, 4 + (i * 37) % 60); g.lineTo(x, 120 + (i * 53) % 130); g.stroke(); }
};
export const fxRainUp = (p: Pen) => {
  const g = p.g;
  for (let i = 0; i < 26; i++) {
    const x = 8 + ((i * 47) % 112), y = 10 + ((i * 89) % 220);
    g.fillStyle = i % 3 ? "#7fd0ff" : "#dff6ff"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 10); g.lineTo(x, y + 14); g.lineTo(x - 4, y + 10); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
  }
};
export const fxBread = (p: Pen, v: number) => {
  if (v % 2) { p.ell(64, 40, 54, 26, "#d8964a", 6); p.arc(64, 34, 34, 10, 200, 340, 4, "#f2c27a"); }
  else { p.ell(64, 40, 40, 32, "#c97f3a", 6); for (const dx of [-14, 0, 14]) p.stroke([[64 + dx - 6, 28], [64 + dx + 6, 50]], 4, "#f2c27a"); }
};
export const fxGlow = (p: Pen, col: string) => {
  const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, col); gr.addColorStop(0.3, col + "99"); gr.addColorStop(1, col + "00");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
export const fxRing = (p: Pen, t: number) => {
  const g = p.g;
  g.strokeStyle = `rgba(150,225,255,${0.95 * (1 - t)})`; g.lineWidth = 14 * (1 - t) + 3;
  g.beginPath(); g.arc(128, 128, 20 + 100 * t, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = `rgba(230,250,255,${0.7 * (1 - t)})`; g.lineWidth = 4;
  g.beginPath(); g.arc(128, 128, 12 + 86 * t, 0, Math.PI * 2); g.stroke();
};
export const fxDrop = (p: Pen) => {
  p.poly([[64, 6], [94, 70], [92, 96], [64, 120], [36, 96], [34, 70]], "#8fdcff", 7);
  p.ell(54, 76, 8, 14, "#ffffff", 0);
};
export const fxSteam = (p: Pen) => {
  const g = p.g;
  for (const [x, y, r] of [[64, 70, 50], [40, 50, 30], [90, 46, 34]]) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(255,255,255,0.7)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
};
/** glowing self-writing script: progress 0..1 reveals strokes line by line (no readable text, by design) */
export const fxScript = (p: Pen, prog: number) => {
  const g = p.g; g.lineCap = "round"; g.lineJoin = "round";
  const lines = 4;
  for (let l = 0; l < lines; l++) {
    const t = Math.max(0, Math.min(1, prog * lines - l));
    if (t <= 0) break;
    g.beginPath();
    const y = 40 + l * 50, x1 = 20 + 216 * t;
    g.moveTo(20, y);
    for (let x = 20; x < x1; x += 4) g.lineTo(x, y + 6 * Math.sin(x * 0.35 + l) * (0.6 + 0.4 * Math.sin(x * 0.07 + l * 2)));
    g.strokeStyle = "rgba(60,200,255,0.55)"; g.lineWidth = 20; g.stroke();
    g.strokeStyle = "rgba(10,40,90,0.9)"; g.lineWidth = 10; g.stroke();
    g.strokeStyle = "#9ff0ff"; g.lineWidth = 6; g.stroke();
  }
};
export const fxSpark = (p: Pen) => {
  const g = p.g; g.fillStyle = "#fff3c8";
  g.beginPath(); g.moveTo(32, 0); g.lineTo(38, 26); g.lineTo(64, 32); g.lineTo(38, 38); g.lineTo(32, 64); g.lineTo(26, 38); g.lineTo(0, 32); g.lineTo(26, 26); g.closePath(); g.fill();
};
export const fxCrackLines = (p: Pen) => {
  p.stroke([[64, 0], [56, 40], [72, 60], [50, 96], [66, 128]], 6);
  p.stroke([[56, 40], [24, 52]], 4); p.stroke([[72, 60], [104, 70]], 4);
};
