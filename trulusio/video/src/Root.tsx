import React from "react";
import { Composition } from "remotion";
import { TrulusioShort, TRU_FRAMES } from "./tru/Trulusio";
export const Root: React.FC = () => (
  <Composition id="TrulusioEp1" component={TrulusioShort} durationInFrames={TRU_FRAMES} fps={30} width={1080} height={1920} />
);
