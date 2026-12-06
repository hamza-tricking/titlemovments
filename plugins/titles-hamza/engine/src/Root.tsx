import React from "react";
import { AbsoluteFill, Composition, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DEFAULTS, ip, TitleProps } from "./titles/shared";
import { TITLES } from "./titles/registry";

// Background video (or transparent) + the title starting at `start`, optional fade out at the end.
const Stage: React.FC<TitleProps & { Title: React.FC<TitleProps> }> = ({ Title, ...p }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const out = p.exit ? ip(f, durationInFrames - 8, durationInFrames - 1, 1, 0) : 1;
  const blur = p.exit ? ip(f, durationInFrames - 8, durationInFrames - 1, 0, 10) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: p.background === "clip" ? "#000" : "transparent" }}>
      {p.background === "clip" ? <OffthreadVideo src={staticFile(p.clip)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      <AbsoluteFill style={{ opacity: out, filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
        <Sequence from={p.start} layout="none">
          <Title {...p} />
        </Sequence>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// One composition per title. Override any prop with --props='{"word":"...","line1":"..."}'.
export const RemotionRoot: React.FC = () => (
  <>
    {TITLES.map((t) => (
      <Composition
        key={t.id}
        id={t.id}
        component={(props: TitleProps) => <Stage {...props} Title={t.component} />}
        durationInFrames={DEFAULTS.duration}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ...DEFAULTS, ...t.demo }}
        calculateMetadata={({ props }) => ({ durationInFrames: Math.max(30, Math.round(props.duration)) })}
      />
    ))}
  </>
);
