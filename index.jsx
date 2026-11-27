import React from "react";
import {
  AbsoluteFill,
  Composition,
  OffthreadVideo,
  interpolate,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from "remotion";
import clips from "./clips.json";

const fps = 25;
const width = 1080;
const height = 1920;

function Reel({start, title, captions = []}) {
  const frame = useCurrentFrame();
  const time = start + frame / fps;
  const caption = captions.find(({start: from, end: to}) => from <= time && time < to);
  const rise = interpolate(frame, [0, 12], [18, 0], {extrapolateRight: "clamp"});
  const opacity = interpolate(frame, [0, 12], [0.5, 1], {extrapolateRight: "clamp"});
  return (
    <AbsoluteFill style={{
      background: "radial-gradient(ellipse at 95% 75%, #361119 0%, transparent 65%), #0a0d14",
      color: "#f6f3ee",
      fontFamily: "Vazirmatn, sans-serif",
      padding: "185px 76px 200px",
    }}>
      <style>{`@font-face { font-family: Vazirmatn; src: url(${staticFile("Vazirmatn-Variable.woff2")}); font-weight: 100 900; }`}</style>
      <div style={{fontFamily: "sans-serif", fontSize: 75, fontWeight: 900, letterSpacing: -4}}>
        Prestige<span style={{color: "#e8262d"}}>X</span>
      </div>
      <div dir="rtl" style={{textAlign: "right", opacity, transform: `translateY(${rise}px)`, marginTop: 95}}>
        <div style={{color: "#ffb347", fontSize: 38, fontWeight: 700}}>سخنران اول · گفت‌وگوی نامی صنعتی</div>
        <div style={{fontSize: 67, lineHeight: 1.4, fontWeight: 900, marginTop: 12}}>{title}</div>
      </div>
      <div style={{
        width: 928,
        height: 696,
        borderRadius: 24,
        overflow: "hidden",
        position: "absolute",
        left: 76,
        top: 590,
        border: "2px solid #4a2c34",
      }}>
        <OffthreadVideo
          src={staticFile("source.mp4")}
          trimBefore={Math.round(start * fps)}
          style={{width: "100%", height: "100%", objectFit: "cover", objectPosition: captions.length ? "78% center" : "center"}}
        />
      </div>
      {captions.length > 0 && (
        <div dir="rtl" style={{
          position: "absolute",
          top: 1340,
          left: 85,
          right: 85,
          fontSize: 56,
          fontWeight: 800,
          lineHeight: 1.4,
          textAlign: "center",
          whiteSpace: "pre-line",
        }}>
          {caption?.text}
        </div>
      )}
      <div dir="rtl" style={{position: "absolute", top: captions.length ? 1550 : 1350, right: 76, textAlign: "right"}}>
        <div style={{height: 5, width: 92, backgroundColor: "#e8262d", marginBottom: 26}} />
        {captions.length === 0 && <div style={{fontSize: 53, fontWeight: 900}}>تاب‌آوری</div>}
        <div style={{marginTop: 12, color: "#a3aabb", fontSize: 30}}>منبع گفت‌وگو · پادکست اثر پروانه‌ای، قسمت ۷۱</div>
      </div>
      <div style={{position: "absolute", left: 76, bottom: 240, fontSize: 31, letterSpacing: 2}}>
        prestigex.ir
      </div>
    </AbsoluteFill>
  );
}

function Root() {
  return clips.map((clip) => (
    <Composition
      key={clip.id}
      id={clip.id}
      component={Reel}
      durationInFrames={Math.round((clip.end - clip.start) * fps)}
      fps={fps}
      width={width}
      height={height}
      defaultProps={clip}
    />
  ));
}

registerRoot(Root);
