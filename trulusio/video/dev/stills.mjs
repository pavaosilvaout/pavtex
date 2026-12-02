// usage: node dev/stills.mjs out/prefix_ 20,80,... [scale]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import path from "node:path";
const [prefix, frames, scale = "0.5"] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable: process.env.CH, chromiumOptions: { gl: "swangle" } });
const inputProps = { post: { dpr: Number(scale) }, scale: Number(scale) };
const composition = await selectComposition({ serveUrl, id: "TrulusioEp1", inputProps, puppeteerInstance: browser });
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${String(f).padStart(4, "0")}.png`, scale: Number(scale), inputProps, puppeteerInstance: browser, chromiumOptions: { gl: "swangle" } });
  console.log(f, Date.now() - t0, "ms");
}
await browser.close({ silent: true });
