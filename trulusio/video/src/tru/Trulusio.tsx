// "Trulusio — Ep. 1: Não Consta". Post chain as in the skill's bridge short:
// InkPass -> lens blur pre + main (thin-lens DOF per shot) -> bloom (emissive only) -> NEUTRAL tone map -> grade, MSAA 4.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect } from "./grade";
import { LIGHTS } from "./lights";
import { TOTAL, shotAt, dofAt, overlayAt } from "./story";

export const TRU_FRAMES = TOTAL;

const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();
type Toggles = { ink: boolean; lens: boolean; bloom: boolean; grade: boolean; msaa: number };
const toggles = (): Toggles => ({ ink: true, lens: true, bloom: true, grade: true, msaa: 4, ...((getInputProps() as { post?: Partial<Toggles> }).post ?? {}) });

const Inner: React.FC<{ outH: number; W: number; H: number }> = ({ outH, W, H }) => {
  const f = useCurrentFrame();
  const { camera, scene, size, setSize } = useThree();
  // headless video renders can measure the canvas container wrong; the composer then tiles the frame. Pin the size.
  useLayoutEffect(() => { if (size.width !== W || size.height !== H) setSize(W, H); }, [size.width, size.height, W, H, setSize]);
  const world = useMemo(() => new World(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(LIGHTS.day.grade, 1),
  }), [camera, scene]);
  const post = useMemo(() => (
    <EffectComposer multisampling={on.msaa}>
      {on.ink ? <primitive object={fx.ink} dispose={null} /> : <></>}
      {on.lens ? <primitive object={fx.lens.pre} dispose={null} /> : <></>}
      {on.lens ? <primitive object={fx.lens.main} dispose={null} /> : <></>}
      {on.bloom ? <primitive object={fx.bloom} dispose={null} /> : <></>}
      <primitive object={fx.tone} dispose={null} />
      {on.grade ? <primitive object={fx.grade} dispose={null} /> : <></>}
    </EffectComposer>
  ), [fx, on]);
  const s = shotAt(f), cam = camera as THREE.PerspectiveCamera;
  const target = world.update(s, f, cam, scene, outH);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  if (s.focus) fpt.set(...s.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.15, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = dofAt(s, f);
  const L = LIGHTS[s.mood], tag = fx.grade as unknown as { _m?: string };
  if (tag._m !== s.mood) { fx.grade.set(L.grade); tag._m = s.mood; }
  fx.grade.amount = L.gradeAmt;
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const TrulusioShort: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ov = overlayAt(f);
  const outH = height * ((getInputProps() as { scale?: number }).scale ?? 1);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0, preserveDrawingBuffer: true }}
        camera={{ fov: 40, near: 0.05, far: 2500 }}>
        <Inner outH={outH} W={width} H={height} />
      </ThreeCanvas>
      {ov && <AbsoluteFill style={{ background: ov.col, opacity: ov.a }} />}
    </AbsoluteFill>
  );
};
