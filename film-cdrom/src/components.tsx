import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { CaptionCue, F, P } from './theme';

export const easeOut = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

export const easeInOut = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

export const ChromeWordmark: React.FC<{ text: string; size?: number }> = ({ text, size = 84 }) => (
  <div
    style={{
      fontFamily: F.chrome,
      fontSize: size,
      fontStyle: 'italic',
      letterSpacing: '0.02em',
      lineHeight: 0.96,
      backgroundImage: 'linear-gradient(180deg, #FFFFFF 0%, #D9DEE8 28%, #FF7ACB 58%, #245BFF 82%, #FFFFFF 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      WebkitTextStroke: `2px ${P.ink}`,
      filter: `drop-shadow(4px 5px 0px ${P.midnight})`,
      transform: 'skewX(-4deg)',
    }}
  >
    {text}
  </div>
);

export const RetroWindowChrome: React.FC<{
  title: string;
  width: number;
  height?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ title, width, height, children, style }) => (
  <div
    style={{
      width,
      height,
      background: P.silver,
      borderTop: '3px solid #FFFFFF',
      borderLeft: '3px solid #FFFFFF',
      borderRight: `3px solid ${P.ink}`,
      borderBottom: `3px solid ${P.ink}`,
      boxShadow: '10px 14px 0px rgba(26,11,51,0.45)',
      display: 'flex',
      flexDirection: 'column',
      ...style,
    }}
  >
    <div
      style={{
        height: 36,
        background: `linear-gradient(90deg, ${P.navy}, ${P.hotPink})`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 8px 0 12px',
        color: '#FFFFFF',
        fontFamily: F.pixel,
        fontSize: 14,
        letterSpacing: '0.04em',
        flexShrink: 0,
      }}
    >
      <span>{title}</span>
      <div style={{ display: 'flex', gap: 4 }}>
        {['_', '□', '×'].map((s) => (
          <div
            key={s}
            style={{
              width: 22,
              height: 20,
              background: P.silver,
              borderTop: '2px solid #fff',
              borderLeft: '2px solid #fff',
              borderRight: `2px solid ${P.ink}`,
              borderBottom: `2px solid ${P.ink}`,
              color: P.ink,
              fontFamily: F.ui,
              fontSize: 13,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {s}
          </div>
        ))}
      </div>
    </div>
    <div style={{ flex: 1, position: 'relative', overflow: 'hidden', background: '#110622' }}>{children}</div>
  </div>
);

export const PixelBadge: React.FC<{
  label: string;
  bg?: string;
  color?: string;
  size?: number;
}> = ({ label, bg = P.butter, color = P.ink, size = 15 }) => (
  <span
    style={{
      display: 'inline-block',
      padding: '8px 16px',
      background: bg,
      color,
      fontFamily: F.ui,
      fontSize: size,
      fontWeight: 700,
      borderTop: '2px solid #FFFFFF',
      borderLeft: '2px solid #FFFFFF',
      borderRight: `2px solid ${P.ink}`,
      borderBottom: `2px solid ${P.ink}`,
      boxShadow: '4px 5px 0 rgba(26,11,51,0.32)',
      whiteSpace: 'nowrap',
    }}
  >
    {label}
  </span>
);

export const CdromCursor: React.FC<{ x: number; y: number; clicking?: boolean }> = ({ x, y, clicking = false }) => (
  <div style={{ position: 'absolute', left: x, top: y, zIndex: 90, pointerEvents: 'none' }}>
    {clicking && (
      <div
        style={{
          position: 'absolute',
          left: -18,
          top: -18,
          width: 36,
          height: 36,
          borderRadius: '50%',
          border: `3px solid ${P.hotPink}`,
          background: 'rgba(255,54,155,0.2)',
        }}
      />
    )}
    <svg
      width="32"
      height="36"
      viewBox="0 0 24 28"
      fill="none"
      style={{ transform: `scale(${clicking ? 0.88 : 1})`, transformOrigin: '3px 2px', filter: 'drop-shadow(2px 3px 0 rgba(26,11,51,0.5))' }}
    >
      <path d="M3 2L20 14L12.2 15.6L9.4 23L3 2Z" fill="#FFFFFF" stroke={P.ink} strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  </div>
);

export const ShutterFlash: React.FC<{ triggerFrame: number; length?: number }> = ({ triggerFrame, length = 4 }) => {
  const f = useCurrentFrame();
  if (f < triggerFrame || f >= triggerFrame + length) return null;
  const p = 1 - (f - triggerFrame) / length;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#FFFFFF',
        opacity: p * 0.88,
        zIndex: 140,
        pointerEvents: 'none',
      }}
    />
  );
};

export const TopSafeCaption: React.FC<{ captions: CaptionCue[]; currentSec: number; position?: 'top' | 'bottom' }> = ({
  captions,
  currentSec,
  position = 'bottom',
}) => {
  const active = captions.find((c) => currentSec >= c.start && currentSec <= c.end);
  if (!active) return null;
  const op = Math.min(1, (currentSec - active.start) / 0.12, (active.end - currentSec) / 0.12);
  return (
    <div
      style={{
        position: 'absolute',
        [position]: position === 'top' ? 24 : 36,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 130,
        pointerEvents: 'none',
        opacity: Math.max(0, op),
      }}
    >
      <div
        style={{
          padding: '12px 26px',
          background: 'rgba(26,11,51,0.92)',
          borderTop: `2px solid ${P.pink}`,
          borderLeft: `2px solid ${P.pink}`,
          borderRight: `2px solid ${P.babyBlue}`,
          borderBottom: `2px solid ${P.babyBlue}`,
          color: '#FFFFFF',
          fontFamily: F.ui,
          fontSize: 28,
          fontWeight: 700,
          lineHeight: 1.25,
          maxWidth: 1480,
          textAlign: 'center',
          boxShadow: '0 10px 26px rgba(0,0,0,0.34)',
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
