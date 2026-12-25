import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { W, WF, WordTiming } from './theme';

export const springAt = (frame: number, fps: number, delay = 0, damping = 13, stiffness = 190) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping, stiffness, mass: 0.7 },
  });

export const useSpringW = (delay = 0, damping = 13, stiffness = 190) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return springAt(frame, fps, delay, damping, stiffness);
};

export const easeOut = (frame: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(frame, [a, b], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

export const easeInOut = (frame: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(frame, [a, b], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

export const WallpaperBg: React.FC<{
  variant: 'pink' | 'aqua' | 'cyber' | 'plum' | 'wine';
  overlayOpacity?: number;
}> = ({ variant, overlayOpacity = 0 }) => {
  const frame = useCurrentFrame();
  const scale = 1.04 + Math.sin(frame / 75) * 0.02;
  if (variant === 'plum' || variant === 'wine') {
    const bg = variant === 'plum' ? W.plum : W.wine;
    return (
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 70% 25%, ${variant === 'plum' ? '#4a207e' : '#9c2d52'}, ${bg} 70%)` }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            transform: `translate(${-(frame * 0.35) % 64}px, ${-(frame * 0.18) % 64}px)`,
          }}
        />
      </AbsoluteFill>
    );
  }
  const map = {
    pink: 'assets/y2k/wall-pink.webp',
    aqua: 'assets/y2k/wall-aqua.webp',
    cyber: 'assets/y2k/wall-cyber.webp',
  };
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: variant === 'cyber' ? W.plum : W.bubblegum }}>
      <Img
        src={staticFile(map[variant])}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale})`,
        }}
      />
      {overlayOpacity > 0 && (
        <AbsoluteFill style={{ background: variant === 'cyber' ? `rgba(18,8,40,${overlayOpacity})` : `rgba(255,235,248,${overlayOpacity})` }} />
      )}
    </AbsoluteFill>
  );
};

export const ChromeHeadline: React.FC<{
  children: React.ReactNode;
  size?: number;
  tilt?: number;
}> = ({ children, size = 86, tilt = -4 }) => (
  <div
    style={{
      fontFamily: WF.display,
      fontSize: size,
      lineHeight: 0.96,
      fontStyle: 'italic',
      letterSpacing: '0.01em',
      backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #FF64B4 38%, #245BFF 72%, #152B8C 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      WebkitTextStroke: '1.5px #301543',
      filter: `drop-shadow(4px 5px 0px ${W.purple})`,
      transform: `skewX(${tilt}deg)`,
      textTransform: 'uppercase',
    }}
  >
    {children}
  </div>
);

export const OsWindow: React.FC<{
  title: string;
  width?: number | string;
  height?: number | string;
  children: React.ReactNode;
  bodyStyle?: React.CSSProperties;
  style?: React.CSSProperties;
  darkBody?: boolean;
}> = ({ title, width = 'auto', height = 'auto', children, bodyStyle, style, darkBody = false }) => (
  <div
    style={{
      width,
      height,
      background: darkBody ? '#1c1038' : W.gray,
      borderTop: '3px solid #FFFFFF',
      borderLeft: '3px solid #FFFFFF',
      borderRight: `3px solid ${W.charcoal}`,
      borderBottom: `3px solid ${W.charcoal}`,
      boxShadow: '10px 14px 0px rgba(34,19,68,0.34), 0 28px 60px rgba(34,19,68,0.28)',
      display: 'flex',
      flexDirection: 'column',
      ...style,
    }}
  >
    {/* Classic Y2K gradient titlebar */}
    <div
      style={{
        height: 40,
        background: `linear-gradient(90deg, ${W.navy}, ${W.hotPink})`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 10px 0 14px',
        color: '#FFFFFF',
        fontFamily: WF.pixel,
        fontSize: 16,
        letterSpacing: '0.04em',
        flexShrink: 0,
      }}
    >
      <span>{title}</span>
      <div style={{ display: 'flex', gap: 5 }}>
        {['_', '□', '×'].map((sym) => (
          <div
            key={sym}
            style={{
              width: 24,
              height: 22,
              background: W.gray,
              borderTop: '2px solid #fff',
              borderLeft: '2px solid #fff',
              borderRight: `2px solid ${W.charcoal}`,
              borderBottom: `2px solid ${W.charcoal}`,
              color: W.ink,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: WF.body,
              fontSize: 14,
              fontWeight: 700,
              lineHeight: 1,
            }}
          >
            {sym}
          </div>
        ))}
      </div>
    </div>
    <div style={{ flex: 1, padding: 18, background: darkBody ? '#1c1038' : '#ffe6f5', position: 'relative', overflow: 'hidden', ...bodyStyle }}>
      {children}
    </div>
  </div>
);

export const PixelTag: React.FC<{
  label: string;
  bg?: string;
  color?: string;
  size?: number;
}> = ({ label, bg = W.lime, color = W.purple, size = 14 }) => (
  <span
    style={{
      display: 'inline-block',
      padding: `${Math.round(size * 0.4)}px ${Math.round(size * 0.85)}px`,
      background: bg,
      color,
      fontFamily: WF.pixel,
      fontSize: size,
      borderTop: '2px solid rgba(255,255,255,0.85)',
      borderLeft: '2px solid rgba(255,255,255,0.85)',
      borderRight: `2px solid ${W.purple}`,
      borderBottom: `2px solid ${W.purple}`,
      letterSpacing: '0.04em',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
    }}
  >
    {label}
  </span>
);

export const WizMascot: React.FC<{
  mood?: 'happy' | 'excited' | 'confident' | 'surprised' | 'thinking';
  size?: number;
}> = ({ mood = 'happy', size = 84 }) => {
  const frame = useCurrentFrame();
  const blink = frame % 72 > 68;
  const mouth =
    mood === 'excited'
      ? { w: 28, h: 14, r: '2px 2px 10px 10px', bg: W.hotPink }
      : mood === 'surprised'
        ? { w: 14, h: 16, r: '50%', bg: W.hotPink }
        : mood === 'confident'
          ? { w: 26, h: 7, r: '2px', bg: W.navy }
          : mood === 'thinking'
            ? { w: 18, h: 6, r: '2px', bg: W.purple }
            : { w: 24, h: 9, r: '2px 2px 8px 8px', bg: W.hotPink };

  return (
    <div
      style={{
        width: size,
        height: size,
        background: 'linear-gradient(180deg, #FFFFFF, #D8D8D8)',
        border: `4px solid ${W.charcoal}`,
        boxShadow: `4px 4px 0 ${W.purple}`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: size * 0.14,
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', gap: size * 0.22 }}>
        <div style={{ width: size * 0.14, height: blink ? 3 : size * 0.16, background: W.navy }} />
        <div style={{ width: size * 0.14, height: blink ? 3 : size * 0.16, background: W.navy }} />
      </div>
      <div style={{ width: (mouth.w / 84) * size, height: (mouth.h / 84) * size, borderRadius: mouth.r, background: mouth.bg }} />
    </div>
  );
};

export const Polaroid: React.FC<{
  src: string;
  label: string;
  width?: number;
  rotate?: number;
  style?: React.CSSProperties;
}> = ({ src, label, width = 260, rotate = 0, style }) => (
  <div
    style={{
      width,
      padding: '12px 12px 16px',
      background: '#FFFFFF',
      border: `2px solid ${W.charcoal}`,
      boxShadow: '8px 12px 0 rgba(34,19,68,0.32)',
      transform: `rotate(${rotate}deg)`,
      ...style,
    }}
  >
    <div style={{ width: '100%', height: Math.round(width * 0.82), overflow: 'hidden', background: '#111' }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }} />
    </div>
    <div style={{ marginTop: 10, fontFamily: WF.pixel, fontSize: 12, color: W.purple, textAlign: 'center', letterSpacing: '0.04em' }}>
      {label}
    </div>
  </div>
);

export const OsTaskbar: React.FC<{ activeApp: string; themeLabel: string }> = ({ activeApp, themeLabel }) => (
  <div
    style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: 44,
      background: W.gray,
      borderTop: '3px solid #FFFFFF',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 14px',
      zIndex: 60,
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div
        style={{
          padding: '4px 14px',
          background: `linear-gradient(#ff8fce, ${W.hotPink})`,
          borderTop: '2px solid #fff',
          borderLeft: '2px solid #fff',
          borderRight: `2px solid ${W.charcoal}`,
          borderBottom: `2px solid ${W.charcoal}`,
          fontFamily: WF.pixel,
          fontSize: 14,
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <span>♥</span> WearWise
      </div>
      <div
        style={{
          padding: '4px 14px',
          background: W.grayLight,
          borderTop: `2px solid ${W.charcoal}`,
          borderLeft: `2px solid ${W.charcoal}`,
          borderRight: '2px solid #fff',
          borderBottom: '2px solid #fff',
          fontFamily: WF.pixel,
          fontSize: 13,
          color: W.ink,
        }}
      >
        {activeApp}
      </div>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: WF.pixel, fontSize: 13, color: W.purple }}>
      <span>{themeLabel}</span>
      <span style={{ padding: '4px 10px', border: `2px inset ${W.grayDark}`, background: '#dcdcdc' }}>02:24 PM</span>
    </div>
  </div>
);

export const WearWiseCaptions: React.FC<{
  words: WordTiming[];
  currentTimeSec: number;
}> = ({ words, currentTimeSec }) => {
  if (!words.length) return null;
  let activeIdx = -1;
  for (let i = 0; i < words.length; i++) {
    if (currentTimeSec >= words[i].start - 0.06) activeIdx = i;
  }
  if (activeIdx === -1) return null;
  if (currentTimeSec > words[words.length - 1].end + 0.55) return null;

  const pageSize = 6;
  const pageIdx = Math.floor(activeIdx / pageSize);
  const pageWords = words.slice(pageIdx * pageSize, (pageIdx + 1) * pageSize);

  return (
    <div style={{ position: 'absolute', bottom: 58, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 100, pointerEvents: 'none' }}>
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px 28px',
          background: 'rgba(34,19,68,0.92)',
          borderTop: '2px solid #ff8fce',
          borderLeft: '2px solid #ff8fce',
          borderRight: '2px solid #245bff',
          borderBottom: '2px solid #245bff',
          boxShadow: '6px 8px 0 rgba(21,43,140,0.45)',
          maxWidth: 1460,
        }}
      >
        {pageWords.map((w, j) => {
          const gi = pageIdx * pageSize + j;
          const isActive = gi === activeIdx;
          const isPast = gi < activeIdx;
          return (
            <span
              key={gi}
              style={{
                fontFamily: WF.body,
                fontSize: 30,
                fontWeight: isActive ? 700 : 500,
                color: isActive ? W.lime : isPast ? '#FFFFFF' : 'rgba(255,255,255,0.48)',
                borderBottom: isActive ? `3px solid ${W.hotPink}` : '3px solid transparent',
                paddingBottom: 2,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const SceneFadeW: React.FC<{ durationInFrames: number; children: React.ReactNode }> = ({ durationInFrames, children }) => {
  const frame = useCurrentFrame();
  const enterOp = easeOut(frame, 0, 7, 0, 1);
  const exitOp = interpolate(frame, [durationInFrames - 7, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <AbsoluteFill style={{ opacity: Math.min(enterOp, exitOp) }}>{children}</AbsoluteFill>;
};
