import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { F, P } from '../theme';
import {
  ChromeWordmark,
  PixelBadge,
  RetroWindowChrome,
  ShutterFlash,
  easeOut,
} from '../components';

// 00:45–01:01 (frames 1350–1830): Brief shutter transition -> real Fitting Room setup (NO fake try-on!)
export const Shot05Fitting: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const badgeIn = easeOut(f, 18, 34, 0, 1);

  return (
    <AbsoluteFill style={{ backgroundColor: P.midnight, overflow: 'hidden' }}>
      {/* Untouched real 1920x1080 Fitting Room recording frame */}
      <Img
        src={staticFile('assets/frames/fit-hold.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      {/* Clean outer bottom honesty badges — never covering garment or consent text! */}
      <div
        style={{
          position: 'absolute',
          left: 34,
          bottom: 108,
          right: 34,
          display: 'flex',
          justifyContent: 'space-between',
          opacity: badgeIn,
        }}
      >
        <PixelBadge label="Original garment photo · not a try-on result" bg={P.silver} color={P.ink} size={18} />
        <PixelBadge label="Live preview pending · Clothsy setup" bg={P.butter} color={P.ink} size={18} />
      </div>
      {/* Single brief shutter transition */}
      <ShutterFlash triggerFrame={0} length={4} />
    </AbsoluteFill>
  );
};

// 01:01–01:17 (frames 1830–2310): Wardrobe reveal! Real MyCloset.exe -> owned blue jeans -> Recreate · $0 -> held 10s+!
export const Shot06ClosetReveal: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  // 0..78: Real s-24-40.jpg (MyCloset.exe adding owned blue jeans!)
  // 78..480: Real owned-hold.jpg (OWNED $0 Blue jeans ✓, RECREATE · $0, Selected spend $0) — held 13.4s!
  const revealed = f >= 78;
  const noteIn = easeOut(f, 118, 136, 0, 1);

  return (
    <AbsoluteFill style={{ backgroundColor: P.midnight }}>
      <Img
        src={staticFile(revealed ? 'assets/frames/owned-hold.jpg' : 'assets/frames/s-24-40.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      {revealed && (
        <div style={{ position: 'absolute', bottom: 56, left: 34, opacity: noteIn }}>
          <PixelBadge label="Owned blue jeans · Red jacket still needed" bg={P.lime} color={P.ink} size={17} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// 01:17–01:25 (frames 2310–2550): Keep actual result & $0 spend visible; brief outcome strip highlighting Recreate!
export const Shot07Outcomes: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const s = easeOut(f, 6, 20, 0, 1);

  return (
    <AbsoluteFill style={{ backgroundColor: P.midnight }}>
      <Img
        src={staticFile('assets/frames/owned-hold.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      {/* Outcome strip positioned neatly in upper-left margin leaving prices, WIZ, and Selected spend $0 visible! */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 96,
          transform: `translate(-50%, ${(1 - s) * -16}px)`,
          opacity: s,
          display: 'flex',
          gap: 12,
          padding: '12px 18px',
          background: 'rgba(26,11,51,0.92)',
          border: '2px solid #FFFFFF',
          boxShadow: '6px 8px 0 rgba(26,11,51,0.45)',
        }}
      >
        {[
          { lbl: 'Buy', on: false },
          { lbl: 'Thrift', on: false },
          { lbl: 'Recreate · $0', on: true },
          { lbl: 'Skip', on: false },
        ].map((o) => (
          <PixelBadge
            key={o.lbl}
            label={o.on ? `✓ ${o.lbl}` : o.lbl}
            bg={o.on ? P.lime : P.silver}
            color={P.ink}
            size={20}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 01:25–01:30 (frames 2550–2700): Retro 4:3 save animation -> End card held 3 full seconds (2610–2700)!
export const Shot08Close: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const isEnd = f >= 58; // holds final card from ~86.93s to 90.00s (~3.1s!)
  const savePct = Math.round(interpolate(f, [6, 46], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const endIn = easeOut(f, 58, 70, 0, 1);

  return (
    <AbsoluteFill style={{ backgroundColor: P.midnight, overflow: 'hidden' }}>
      <Img
        src={staticFile('assets/y2k/wall-pink.webp')}
        style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity: isEnd ? 0.32 : 0.18 }}
      />
      {!isEnd ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 40 }}>
          <RetroWindowChrome title="PHOTOVIEW.EXE — Saving look..." width={680} height={540}>
            <Img src={staticFile('assets/y2k/y2k-hero.webp')} style={{ width: '100%', height: 420, objectFit: 'cover', objectPosition: 'center 25%' }} />
            <div style={{ padding: '14px 18px', background: P.silver, display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontFamily: F.pixel, fontSize: 13, color: P.ink }}>SAVING</span>
              <div style={{ flex: 1, height: 18, border: `2px solid ${P.ink}`, background: '#fff', padding: 2 }}>
                <div style={{ height: '100%', width: `${savePct}%`, background: `linear-gradient(90deg, ${P.hotPink}, ${P.navy})` }} />
              </div>
              <span style={{ fontFamily: F.pixel, fontSize: 13, color: P.ink }}>{savePct}%</span>
            </div>
          </RetroWindowChrome>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 40, opacity: endIn }}>
          <ChromeWordmark text="WearWise OS" size={104} />
          <div style={{ marginTop: 22, fontFamily: F.ui, fontSize: 38, fontWeight: 700, color: '#FFFFFF', textShadow: `2px 3px 0 ${P.midnight}` }}>
            Try the interactive demo
          </div>
          <div style={{ marginTop: 26, display: 'flex', gap: 14 }}>
            <PixelBadge label="Saved it? Wear it!" bg={P.pink} color={P.ink} size={18} />
            <PixelBadge label="HackTheFashion Global ’26" bg={P.babyBlue} color={P.ink} size={18} />
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
