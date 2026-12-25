import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { F, P } from '../theme';
import {
  CdromCursor,
  ChromeWordmark,
  PixelBadge,
  RetroWindowChrome,
  ShutterFlash,
  easeInOut,
  easeOut,
} from '../components';

// 00:00–00:08 (frames 0–240): 4:3 compact-camera photo viewer + 3 question tabs + hesitating cursor!
export const Shot01Problem: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const viewerIn = easeOut(f, 0, 12, 0.94, 1);
  const t1 = easeOut(f, 38, 48, 0, 1);
  const t2 = easeOut(f, 66, 76, 0, 1);
  const t3 = easeOut(f, 96, 108, 0, 1);
  // Subtle hesitant cursor drift between tabs
  const cx = interpolate(f, [110, 155, 195, 225], [960, 420, 1460, 1180], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cy = interpolate(f, [110, 155, 195, 225], [520, 290, 340, 680], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: P.midnight, overflow: 'hidden' }}>
      {/* Subtle 2004 silver grid background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'linear-gradient(rgba(217,222,232,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(217,222,232,0.06) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 42 }}>
        {/* 4:3 Photo Viewer (960x720) with cool direct-flash feel */}
        <RetroWindowChrome
          title="PHOTOVIEW.EXE — saved_look_2004.jpg (4:3)"
          width={960}
          height={756}
          style={{ transform: `scale(${viewerIn})` }}
        >
          <Img
            src={staticFile('assets/y2k/y2k-hero.webp')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 24%',
              filter: 'contrast(1.06) saturate(1.04) brightness(1.02)',
            }}
          />
          {/* Subtle cool direct-flash corner vignette + camera date stamp */}
          <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 90px rgba(26,11,51,0.45)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', right: 20, bottom: 16, fontFamily: F.pixel, fontSize: 16, color: '#ffcf87', textShadow: '2px 2px 0 rgba(0,0,0,0.8)' }}>
            12 / 24 &apos;04
          </div>
        </RetroWindowChrome>

        {/* Three popping question tabs */}
        {[
          { text: 'Find the jacket', x: 175, y: 245, rot: -4, s: t1, bg: P.pink },
          { text: 'Find the jeans', x: 1415, y: 285, rot: 3.5, s: t2, bg: P.babyBlue },
          { text: 'Do I own these?', x: 205, y: 615, rot: -2, s: t3, bg: P.butter },
        ].map((tb) => (
          <div
            key={tb.text}
            style={{
              position: 'absolute',
              left: tb.x,
              top: tb.y,
              opacity: tb.s,
              transform: `scale(${0.82 + 0.18 * tb.s}) rotate(${tb.rot}deg)`,
            }}
          >
            <PixelBadge label={tb.text} bg={tb.bg} color={P.ink} size={26} />
          </div>
        ))}

        {f >= 105 && <CdromCursor x={cx} y={cy} clicking={f === 68 || f === 98} />}
      </AbsoluteFill>
      <ShutterFlash triggerFrame={4} length={4} />
    </AbsoluteFill>
  );
};

// 00:08–00:19 (frames 240–570): Chrome wordmark flash (<1s) -> real WearWise.exe -> Import_Inspiration -> real workspace!
export const Shot02OpenApp: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  // 0..24 (<0.8s): Chrome wordmark flash over bubblegum
  // 24..115: Real s-00-80.jpg (WearWise.exe hero)
  // 115..235: Real s-05-00.jpg (Import_Inspiration.exe holding y2k-hero.webp!)
  // 235..330: Real look-hold.jpg (StyleScanner.exe loaded!)
  if (f < 24) {
    const s = easeOut(f, 0, 12, 0.88, 1);
    return (
      <AbsoluteFill style={{ background: P.pink, alignItems: 'center', justifyContent: 'center' }}>
        <Img src={staticFile('assets/y2k/wall-pink.webp')} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ transform: `scale(${s})`, zIndex: 5 }}>
          <ChromeWordmark text="WearWise OS" size={118} />
        </div>
      </AbsoluteFill>
    );
  }

  let img = 'assets/frames/s-00-80.jpg';
  if (f >= 115 && f < 235) img = 'assets/frames/s-05-00.jpg';
  else if (f >= 235) img = 'assets/frames/look-hold.jpg';

  const curX = f < 115 ? easeInOut(f, 50, 108, 920, 610) : easeInOut(f, 165, 226, 980, 960);
  const curY = f < 115 ? easeInOut(f, 50, 108, 600, 525) : easeInOut(f, 165, 226, 560, 800);
  const clicking = (f >= 108 && f <= 114) || (f >= 226 && f <= 234);

  return (
    <AbsoluteFill style={{ backgroundColor: P.midnight }}>
      <Img src={staticFile(img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      {f < 235 && <CdromCursor x={curX} y={curY} clicking={clicking} />}
    </AbsoluteFill>
  );
};

// 00:19–00:32 (frames 570–960): Real markers + single scanline OUTSIDE readable UI + zoom jacket + solid->striped correction!
export const Shot03ScanEdit: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  // 0..95: look-hold.jpg with one brief scanline pass on the left photo frame only (never over text UI!)
  // 95..165: smooth zoom toward marker 1 (Red track jacket)
  // 165..240: real s-15-60.jpg (Garment details editor showing Pattern: solid)
  // 240..315: real s-17-20.jpg (Pattern: striped!)
  // 315..390: real jacket-hold.jpg (updated to striped · regular fit · cotton!)
  const scanP = easeInOut(f, 8, 56, 0, 1);
  const zoom = f < 165 ? easeInOut(f, 92, 152, 1.0, 1.38) : 1.0;

  let src = 'assets/frames/look-hold.jpg';
  if (f >= 165 && f < 240) src = 'assets/frames/s-15-60.jpg';
  else if (f >= 240 && f < 315) src = 'assets/frames/s-17-20.jpg';
  else if (f >= 315) src = 'assets/frames/jacket-hold.jpg';

  return (
    <AbsoluteFill style={{ backgroundColor: P.midnight, overflow: 'hidden' }}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: f < 165 ? `scale(${zoom})` : 'none',
          transformOrigin: '33% 32%',
        }}
      />
      {/* Single clean scanline sweep over ONLY the photo region border */}
      {f >= 8 && f <= 58 && (
        <div
          style={{
            position: 'absolute',
            left: 330,
            width: 558,
            top: 112 + scanP * 440,
            height: 6,
            background: `linear-gradient(90deg, transparent, ${P.babyBlue}, ${P.hotPink}, ${P.babyBlue}, transparent)`,
            boxShadow: `0 0 22px ${P.babyBlue}`,
          }}
        />
      )}
      {/* Clean outer indicator badge when editor flips solid -> striped */}
      {f >= 165 && f < 315 && (
        <div style={{ position: 'absolute', top: 24, right: 28 }}>
          <PixelBadge
            label={f >= 240 ? 'Pattern corrected: striped' : 'Scanner result: solid'}
            bg={f >= 240 ? P.lime : P.butter}
            color={P.ink}
            size={20}
          />
        </div>
      )}
      {f >= 315 && (
        <div style={{ position: 'absolute', top: 24, right: 28 }}>
          <PixelBadge label="Updated: striped · regular fit · cotton" bg={P.lime} color={P.ink} size={18} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// 00:32–00:45 (frames 960–1350): Carry jacket crop into match view! Real $38/$124 jacket weak matches + $32 jeans thrift!
export const Shot04Matches: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  // 0..34: Jacket crop carries visually into the match screen
  // 0..185: Real jacket-hold.jpg ($38 Washed denim jacket / $124 Camel tailored blazer — Weak match, Sample label visible)
  // 185..390: Real jeans-hold.jpg ($32 Straight-leg jeans — Same blue & solid, 80 points!)
  const showJeans = f >= 185;
  const carryP = easeInOut(f, 0, 28, 0, 1);

  return (
    <AbsoluteFill style={{ backgroundColor: P.midnight, overflow: 'hidden' }}>
      <Img
        src={staticFile(showJeans ? 'assets/frames/jeans-hold.jpg' : 'assets/frames/jacket-hold.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      {/* Jacket crop carry-in bridging from Scene 03 */}
      {f < 32 && (
        <div
          style={{
            position: 'absolute',
            left: interpolate(carryP, [0, 1], [380, 1210]),
            top: interpolate(carryP, [0, 1], [190, 210]),
            width: interpolate(carryP, [0, 1], [290, 175]),
            opacity: interpolate(f, [22, 32], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
            border: `4px solid ${P.hotPink}`,
            boxShadow: '6px 8px 0 rgba(26,11,51,0.45)',
          }}
        >
          <Img src={staticFile('assets/frames/jacket-crop.jpg')} style={{ width: '100%', display: 'block' }} />
        </div>
      )}

      {/* Subtle factual label below top caption (never covers prices!) */}
      <div style={{ position: 'absolute', top: 94, right: 28 }}>
        <PixelBadge
          label={showJeans ? 'Blue jeans · Thrift $32 (Same blue & solid)' : 'Red track jacket · Weak matches ($38 / $124)'}
          bg={showJeans ? P.babyBlue : P.pink}
          color={P.ink}
          size={17}
        />
      </div>
    </AbsoluteFill>
  );
};
