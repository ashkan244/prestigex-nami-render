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
import volume2 from "./clips-volume-2.json";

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
  return [...clips, ...volume2].map((clip) => (
    <Composition
      key={clip.id}
      id={clip.id}
      component={clip.category ? ReelCloseUp : Reel}
      durationInFrames={Math.round((clip.end - clip.start) * fps)}
      fps={fps}
      width={width}
      height={height}
      defaultProps={clip}
    />
  ));
}

function ReelCloseUp({start, title, category, captions}) {
  const frame = useCurrentFrame();
  const t = start + frame / fps;
  const cue = captions.find(({start: from, end: to}) => from <= t && t < to);
  const intro = interpolate(frame, [0, 10], [0, 1], {extrapolateRight: "clamp"});
  return (
    <AbsoluteFill style={{background: "#0a0d14", color: "#f6f3ee", fontFamily: "Vazirmatn, sans-serif"}}>
      <style>{`@font-face { font-family: Vazirmatn; src: url(${staticFile("Vazirmatn-Variable.woff2")}); font-weight: 100 900; }`}</style>
      <div style={{position: "absolute", inset: "330px 0 320px", overflow: "hidden", background: "#17121a"}}>
        <OffthreadVideo
          src={staticFile("source.mp4")}
          trimBefore={Math.round(start * fps)}
          style={{width: "100%", height: "100%", objectFit: "cover", objectPosition: "80% center"}}
        />
        <AbsoluteFill style={{background: "linear-gradient(0deg, #0a0d14 0%, rgba(10,13,20,.96) 13%, rgba(10,13,20,.55) 28%, transparent 47%, transparent 84%, #0a0d14 100%)"}} />
      </div>
      <div style={{position: "absolute", top: 146, left: 64, right: 84, display: "flex", alignItems: "center", justifyContent: "space-between"}}>
        <div style={{fontSize: 46, fontWeight: 900, letterSpacing: -1.6}}>Prestige<span style={{color: "#e8262d"}}>X</span></div>
        <div dir="rtl" style={{fontSize: 29, fontWeight: 700, color: "#ffc483"}}>نامی صنعتی · سخنران اول</div>
      </div>
      <div dir="rtl" style={{position: "absolute", top: 220, right: 84, left: 64, opacity: intro}}>
        <div style={{borderRight: "5px solid #e8262d", paddingRight: 19, color: "#ffc483", fontSize: 30, fontWeight: 800}}>{category}</div>
        <div style={{fontSize: 64, fontWeight: 900, lineHeight: 1.3, marginTop: 12}}>{title}</div>
      </div>
      <div dir="rtl" style={{
        position: "absolute",
        top: 1355,
        right: 125,
        left: 85,
        fontSize: 60,
        fontWeight: 850,
        lineHeight: 1.34,
        whiteSpace: "pre-line",
        textAlign: "center",
        textShadow: "0 2px 17px #000",
      }}>{cue?.text}</div>
      <div dir="rtl" style={{position: "absolute", top: 1602, right: 105, left: 60, color: "#b2b7c3", fontSize: 26}}>
        گفت‌وگو از پادکست اثر پروانه‌ای · قسمت ۷۱
      </div>
      <div style={{position: "absolute", top: 1644, left: 60, color: "#ffc483", fontSize: 26, letterSpacing: 1}}>prestigex.ir</div>
    </AbsoluteFill>
  );
}

registerRoot(Root);
