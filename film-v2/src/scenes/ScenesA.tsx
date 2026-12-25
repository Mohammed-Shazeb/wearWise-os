import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { W, WF } from '../theme';
import {
  ChromeHeadline,
  OsTaskbar,
  OsWindow,
  PixelTag,
  Polaroid,
  SceneFadeW,
  WallpaperBg,
  easeInOut,
  easeOut,
  springAt,
  useSpringW,
} from '../components';

// S01 — THE PROBLEM HOOK (Dark Plum + Polaroid shutter cascade + price pain!)
export const Scene01Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const titleIn = useSpringW(4, 14, 190);
  const tagIn = useSpringW(90, 12, 230);
  const photos = [
    { src: 'assets/y2k/y2k-hero.webp', label: 'NIGHT RACING', x: 1090, y: 110, rot: -6, d: 6, price: '$124?' },
    { src: 'assets/y2k/y2k-mirror.webp', label: 'MIRROR FIT', x: 1410, y: 95, rot: 7, d: 18, price: '$78?' },
    { src: 'assets/y2k/y2k-menswear.webp', label: 'GARAGE LOOK', x: 1210, y: 360, rot: 4, d: 30, price: 'OWNED?' },
    { src: 'assets/y2k/y2k-japan.webp', label: 'TOKYO STREET', x: 1495, y: 400, rot: -5, d: 42, price: '$156?' },
    { src: 'assets/y2k/y2k-flatlay.webp', label: 'FLAT LAY', x: 985, y: 450, rot: 8, d: 54, price: '$48?' },
  ];

  return (
    <SceneFadeW durationInFrames={dur}>
      <WallpaperBg variant="plum" />
      <AbsoluteFill style={{ padding: '100px 92px 130px', display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
        <div style={{ width: 910, zIndex: 10 }}>
          <PixelTag label="FASHION // THE SAVED-LOOK TRAP" bg={W.hotPink} color="#FFFFFF" size={16} />
          <div style={{ marginTop: 28, opacity: titleIn, transform: `translateY(${(1 - titleIn) * 35}px)` }}>
            <ChromeHeadline size={84}>
              Saved 50
              <br />
              outfits.
            </ChromeHeadline>
          </div>
          <div
            style={{
              marginTop: 28,
              fontFamily: WF.body,
              fontSize: 40,
              fontWeight: 700,
              color: '#FFFFFF',
              lineHeight: 1.18,
              opacity: titleIn,
            }}
          >
            Then you try to wear one—
            <br />
            <span style={{ color: W.butter }}>buying duplicates</span> or{' '}
            <span style={{ color: W.pink }}>overpaying retail.</span>
          </div>

          <div style={{ marginTop: 40, display: 'flex', gap: 18, opacity: tagIn, transform: `translateY(${(1 - tagIn) * 24}px)` }}>
            <div style={{ padding: '18px 24px', background: 'rgba(255,54,155,0.2)', border: `2px solid ${W.hotPink}`, color: '#FFFFFF', fontFamily: WF.pixel, fontSize: 18 }}>
              DO I OWN THIS?
            </div>
            <div style={{ padding: '18px 24px', background: 'rgba(198,255,73,0.16)', border: `2px solid ${W.lime}`, color: W.lime, fontFamily: WF.pixel, fontSize: 18 }}>
              THRIFT = 1/3 PRICE
            </div>
          </div>
        </div>

        {/* Slapping Polaroid stack */}
        {photos.map((p) => {
          const s = useSpringW(p.d, 12, 220);
          return (
            <div
              key={p.label}
              style={{
                position: 'absolute',
                left: p.x,
                top: p.y,
                opacity: s,
                transform: `scale(${1.35 - 0.35 * s}) translateY(${(1 - s) * -70}px)`,
                zIndex: 2 + Math.round(p.d / 10),
              }}
            >
              <Polaroid src={p.src} label={p.label} width={275} rotate={p.rot} />
              <div
                style={{
                  position: 'absolute',
                  top: -14,
                  right: -12,
                  padding: '6px 12px',
                  background: p.price === 'OWNED?' ? W.lime : W.hotPink,
                  color: p.price === 'OWNED?' ? W.purple : '#FFFFFF',
                  fontFamily: WF.pixel,
                  fontSize: 16,
                  border: `2px solid ${W.charcoal}`,
                  transform: 'rotate(8deg)',
                }}
              >
                {p.price}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </SceneFadeW>
  );
};

// S02 — OS BOOT + CHROME HERO REVEAL + FLOATING CUTOUTS!
export const Scene02Reveal: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const booting = frame < 36;
  const bootPct = easeOut(frame, 2, 32, 0, 100);
  const heroIn = useSpringW(36, 13, 175);
  const floatA = Math.sin(frame / 14) * 10;
  const floatB = Math.cos(frame / 16) * 12;

  return (
    <SceneFadeW durationInFrames={dur}>
      <WallpaperBg variant={booting ? 'plum' : 'pink'} overlayOpacity={booting ? 0 : 0.14} />
      {booting ? (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <OsWindow title="WearWise_OS_Boot.exe" width={680} darkBody>
            <div style={{ padding: '36px 26px', textAlign: 'center', color: '#FFFFFF' }}>
              <ChromeHeadline size={58}>WearWise OS</ChromeHeadline>
              <div style={{ marginTop: 18, fontFamily: WF.pixel, fontSize: 16, color: W.babyBlue }}>
                FASHION INTELLIGENCE SYSTEM · 2004
              </div>
              <div style={{ marginTop: 34, height: 28, border: '3px solid #fff', padding: 3, background: '#110627' }}>
                <div style={{ height: '100%', width: `${bootPct}%`, background: `linear-gradient(90deg, ${W.pink}, ${W.hotPink}, ${W.blue})` }} />
              </div>
              <div style={{ marginTop: 14, fontFamily: WF.pixel, fontSize: 14, color: W.lime }}>
                LOADING WARDROBE... {Math.round(bootPct)}%
              </div>
            </div>
          </OsWindow>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 95 }}>
          {/* Floating real transparent cutouts around the hero window! */}
          <Img
            src={staticFile('assets/cutouts/prod-racing.png')}
            style={{
              position: 'absolute',
              left: 34,
              top: 120 + floatA,
              width: 340,
              transform: `rotate(-11deg) scale(${heroIn})`,
              filter: 'drop-shadow(10px 18px 20px rgba(34,19,68,0.34))',
              zIndex: 20,
            }}
          />
          <Img
            src={staticFile('assets/cutouts/prod-jeans.png')}
            style={{
              position: 'absolute',
              right: 28,
              top: 150 + floatB,
              width: 320,
              transform: `rotate(10deg) scale(${heroIn})`,
              filter: 'drop-shadow(10px 18px 20px rgba(34,19,68,0.34))',
              zIndex: 20,
            }}
          />
          <Img
            src={staticFile('assets/cutouts/prod-sunglasses.png')}
            style={{
              position: 'absolute',
              left: 110,
              bottom: 135 - floatB,
              width: 220,
              transform: `rotate(8deg) scale(${heroIn})`,
              filter: 'drop-shadow(8px 14px 14px rgba(34,19,68,0.3))',
              zIndex: 22,
            }}
          />
          <Img
            src={staticFile('assets/cutouts/prod-bag.png')}
            style={{
              position: 'absolute',
              right: 90,
              bottom: 128 + floatA,
              width: 225,
              transform: `rotate(-9deg) scale(${heroIn})`,
              filter: 'drop-shadow(8px 14px 14px rgba(34,19,68,0.3))',
              zIndex: 22,
            }}
          />

          <OsWindow
            title="WearWise.exe — Saved it? Wear it!"
            width={1140}
            height={630}
            style={{
              transform: `perspective(1400px) rotateX(${(1 - heroIn) * 14}deg) scale(${0.86 + 0.14 * heroIn})`,
              zIndex: 10,
            }}
            bodyStyle={{ background: 'linear-gradient(180deg, #ffe6f5, #fff8ef)', padding: '38px 46px', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 38 }}
          >
            <div style={{ flex: 1.05 }}>
              <PixelTag label="WEARWISE OS · 2004" bg={W.babyBlue} color={W.navy} size={15} />
              <div style={{ marginTop: 22 }}>
                <ChromeHeadline size={84}>
                  Saved it?
                  <br />
                  Wear it!
                </ChromeHeadline>
              </div>
              <div style={{ marginTop: 22, fontFamily: WF.body, fontSize: 25, color: W.purple, lineHeight: 1.35, fontWeight: 700 }}>
                Drop one outfit photo. Get a transparent decision:
              </div>
              <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <PixelTag label="BUY" bg="#245bff" color="#FFFFFF" size={18} />
                <PixelTag label="THRIFT" bg={W.lime} color={W.purple} size={18} />
                <PixelTag label="RECREATE · $0" bg={W.hotPink} color="#FFFFFF" size={18} />
                <PixelTag label="SKIP" bg={W.butter} color={W.purple} size={18} />
              </div>
            </div>
            <div style={{ flex: 0.95, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Polaroid src="assets/y2k/y2k-hero.webp" label="RACING JACKET" width={210} rotate={-4} />
              <Polaroid src="assets/y2k/y2k-mirror.webp" label="MIRROR SELFIE" width={210} rotate={5} />
              <Polaroid src="assets/y2k/y2k-flatlay.webp" label="PINK FLAT LAY" width={210} rotate={3} />
              <Polaroid src="assets/y2k/y2k-wardrobe.webp" label="MY CLOSET" width={210} rotate={-3} />
            </div>
          </OsWindow>
          <OsTaskbar activeApp="WEARWISE.EXE" themeLabel="Bubblegum OS" />
        </AbsoluteFill>
      )}
    </SceneFadeW>
  );
};

// S03 — IMPORT 12 PHOTOS OR PUBLIC PINTEREST RSS BOARD
export const Scene03Import: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const winIn = useSpringW(0, 14, 170);
  const srcs = [
    'assets/y2k/y2k-hero.webp',
    'assets/y2k/y2k-mirror.webp',
    'assets/y2k/y2k-menswear.webp',
    'assets/y2k/y2k-japan.webp',
    'assets/y2k/y2k-flatlay.webp',
    'assets/y2k/y2k-wardrobe.webp',
    'assets/catalog/cream-thrift.webp',
    'assets/catalog/jeans-thrift.webp',
    'assets/catalog/blazer-new.webp',
    'assets/catalog/denim-thrift.webp',
    'assets/catalog/coat-new.webp',
    'assets/catalog/shirt-new.webp',
  ];

  return (
    <SceneFadeW durationInFrames={dur}>
      <WallpaperBg variant="aqua" overlayOpacity={0.1} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 100 }}>
        <OsWindow
          title="Import_Inspiration.exe — RSS + Local Drop"
          width={1420}
          height={700}
          style={{ transform: `scale(${0.9 + 0.1 * winIn})`, opacity: winIn }}
          bodyStyle={{ padding: '32px 38px', display: 'flex', flexDirection: 'column', gap: 24, background: '#fff4fb' }}
        >
          {/* Top header + URL paste box */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 24 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: WF.display, fontSize: 42, color: W.navy }}>
                DROP 12 PHOTOS — OR 1 PINTEREST LINK
              </div>
              <div
                style={{
                  marginTop: 14,
                  padding: '14px 20px',
                  background: '#FFFFFF',
                  border: `3px inset ${W.grayDark}`,
                  fontFamily: WF.pixel,
                  fontSize: 17,
                  color: W.blue,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>pinterest.com/inspo/y2k-capsule-board</span>
                <span style={{ color: W.hotPink }}>NO LOGIN ✓</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <PixelTag label="12 PINS · PUBLIC .RSS" bg={W.lime} color={W.purple} size={15} />
              <PixelTag label="EXIF STRIPPED · SHARP" bg={W.babyBlue} color={W.navy} size={15} />
              <PixelTag label="ZERO DB · TAB MEMORY" bg={W.hotPink} color="#FFFFFF" size={15} />
            </div>
          </div>

          {/* 12 popping pin grid */}
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16 }}>
            {srcs.map((src, i) => {
              const s = useSpringW(22 + i * 6, 12, 230);
              return (
                <div
                  key={i}
                  style={{
                    background: '#FFFFFF',
                    padding: 7,
                    border: `2px solid ${W.charcoal}`,
                    boxShadow: '4px 6px 0 rgba(21,43,140,0.22)',
                    opacity: s,
                    transform: `translateY(${(1 - s) * 40}px) scale(${0.7 + 0.3 * s}) rotate(${((i % 2) ? 1 : -1) * 1.5}deg)`,
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div style={{ flex: 1, overflow: 'hidden', background: '#eee' }}>
                    <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ marginTop: 6, fontFamily: WF.pixel, fontSize: 11, color: W.purple, textAlign: 'center' }}>
                    PIN #{String(i + 1).padStart(2, '0')}
                  </div>
                </div>
              );
            })}
          </div>
        </OsWindow>
        <OsTaskbar activeApp="IMPORT_INSPIRATION.EXE" themeLabel="Aqua OS" />
      </AbsoluteFill>
    </SceneFadeW>
  );
};

// S04 — VISION AI SCANNER + BOUNDING BOXES + ONE-CLICK EDIT!
export const Scene04Scanner: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scanY = interpolate(frame, [12, 72], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const showPins = frame >= 36;
  const flipped = frame >= Math.round(dur * 0.62);
  const winIn = springAt(frame, fps, 0, 14, 175);

  const boxes = [
    { id: 1, label: 'Red track jacket', x: '29%', y: '18%', w: '34%', h: '48%', color: W.hotPink },
    { id: 2, label: 'White tee', x: '42%', y: '25%', w: '16%', h: '28%', color: W.lime },
    { id: 3, label: 'Blue wide-leg jeans', x: '34%', y: '56%', w: '26%', h: '40%', color: W.blue },
  ];

  return (
    <SceneFadeW durationInFrames={dur}>
      <WallpaperBg variant="aqua" overlayOpacity={0.12} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 100 }}>
        <OsWindow
          title="StyleScanner.exe — Vision AI + Manual Override"
          width={1480}
          height={720}
          style={{ transform: `scale(${0.92 + 0.08 * winIn})` }}
          bodyStyle={{ padding: '28px 34px', display: 'flex', flexDirection: 'row', gap: 34, background: '#ffe6f5' }}
        >
          {/* Left: Real look photo with laser scanline & numbered garment boxes */}
          <div style={{ flex: 1.05, position: 'relative', border: `3px solid ${W.charcoal}`, overflow: 'hidden', background: '#111' }}>
            <Img src={staticFile('assets/y2k/y2k-hero.webp')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%' }} />
            {/* One-pass scanline */}
            {frame >= 12 && frame <= 78 && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${scanY}%`,
                  height: 8,
                  background: `linear-gradient(90deg, ${W.lime}, ${W.hotPink}, ${W.babyBlue})`,
                  boxShadow: `0 0 28px ${W.hotPink}, 0 0 55px ${W.lime}`,
                }}
              />
            )}
            {/* Bounding boxes + pins */}
            {showPins &&
              boxes.map((b, i) => {
                const s = springAt(frame, fps, 36 + i * 10, 12, 220);
                return (
                  <div
                    key={b.id}
                    style={{
                      position: 'absolute',
                      left: b.x,
                      top: b.y,
                      width: b.w,
                      height: b.h,
                      border: `4px solid ${b.color}`,
                      boxShadow: `0 0 0 2px #fff, inset 0 0 20px ${b.color}33`,
                      opacity: s,
                      transform: `scale(${0.9 + 0.1 * s})`,
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: -18,
                        left: -18,
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        background: b.color,
                        border: '3px solid #fff',
                        color: b.color === W.lime ? W.purple : '#FFFFFF',
                        fontFamily: WF.pixel,
                        fontSize: 18,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                      }}
                    >
                      {b.id}
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Right: Detected attributes + live override flip */}
          <div style={{ flex: 0.95, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <PixelTag label="SLOT 01 // DETECTED BY VISION AI" bg={W.navy} color="#FFFFFF" size={14} />
              <div style={{ marginTop: 18, fontFamily: WF.display, fontSize: 48, color: W.purple, lineHeight: 1.04 }}>
                RED TRACK
                <br />
                JACKET
              </div>

              <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  ['CATEGORY', 'outerwear', '#245bff', '#FFFFFF'],
                  ['SUBTYPE', 'track jacket', '#ff8fce', W.purple],
                  ['COLOR', 'red', '#e11d48', '#FFFFFF'],
                  ['SILHOUETTE', 'regular fit', W.babyBlue, W.navy],
                  [
                    'PATTERN',
                    flipped ? 'STRIPED ✓ EDITED' : 'solid (click to fix)',
                    flipped ? W.lime : '#e5e7eb',
                    flipped ? W.purple : '#6b7280',
                  ],
                ].map(([k, v, bg, fg], i) => (
                  <div
                    key={k}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px 22px',
                      background: '#FFFFFF',
                      border: `2px solid ${i === 4 && flipped ? W.purple : W.charcoal}`,
                      boxShadow: i === 4 && flipped ? `6px 6px 0 ${W.hotPink}` : '4px 4px 0 rgba(34,19,68,0.16)',
                      transform: `scale(${i === 4 && flipped ? 1.04 : 1})`,
                    }}
                  >
                    <span style={{ fontFamily: WF.pixel, fontSize: 15, color: W.purple }}>{k}</span>
                    <span style={{ padding: '7px 16px', background: bg, color: fg, fontFamily: WF.pixel, fontSize: 16, border: `2px solid ${W.charcoal}` }}>
                      {v}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ padding: '16px 20px', background: W.purple, color: W.butter, fontFamily: WF.pixel, fontSize: 15 }}>
              ★ AgentRouter + Groq fallback · Edit any box or tag in 1 click
            </div>
          </div>
        </OsWindow>
        <OsTaskbar activeApp="STYLESCANNER.EXE" themeLabel="Aqua OS" />
      </AbsoluteFill>
    </SceneFadeW>
  );
};
