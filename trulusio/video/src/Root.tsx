import React from "react";
import { Composition } from "remotion";
import { TrulusioShort, TRU_FRAMES } from "./tru/Trulusio";
export const Root: React.FC = () => (
  <>
    <Composition id="TrulusioEp1" component={TrulusioShort} durationInFrames={TRU_FRAMES} fps={30} width={1080} height={1920} />
    {/* fast CPU-only render target (upscaled to 1080x1920 with ffmpeg afterwards) */}
    <Composition id="TrulusioEp1-720" component={TrulusioShort} durationInFrames={TRU_FRAMES} fps={30} width={720} height={1280} />
  </>
);
