import { Pen } from "../src/tru/toon";
import { figure, TRU, ODA, BARTO, GUARD, VULTO, GIRL, RUNNER, folk, ARMS, Expr } from "../src/tru/chars";
const list: [any, any][] = [
  [TRU, { expr: "grin", arms: ARMS.cross }], [TRU, { expr: "sing", arms: ARMS.mic, prop: "bottle" }], [TRU, { expr: "shock", arms: ARMS.flail, wet: true }],
  [TRU, { expr: "nervous", arms: ARMS.up, sweat: true }], [TRU, { expr: "confused", arms: ARMS.shrug, walk: 0.25 }], [ODA, { expr: "stern", arms: ARMS.hips }],
  [ODA, { expr: "whisper", arms: ARMS.hold, glassesDrop: 30 }], [BARTO, { expr: "shout", arms: ARMS.wave, prop: "bread" }], [GUARD, { expr: "focus", arms: ARMS.spear, prop: "spear" }],
  [VULTO, { arms: ARMS.clap1 }], [GIRL, { expr: "smile", arms: ARMS.rain }], [RUNNER, { expr: "grin", arms: ARMS.run, walk: 0.3, run: true }], [folk(1), { expr: "smile" }], [folk(2), { expr: "wonder", walk: 0.6 }],
];
document.body.style.background = "#7fa0c0"; document.body.style.margin = "0";
for (const [s, o] of list) {
  const c = document.createElement("canvas"); c.width = 300; c.height = 500; c.style.margin = "2px";
  const g = c.getContext("2d")!; g.scale(0.5, 0.5); figure(new Pen(g), s, o); document.body.appendChild(c);
}
(window as any).done = true;
