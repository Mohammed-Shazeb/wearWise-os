import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { W, WF } from '../theme';
import {
  ChromeHeadline,
  OsTaskbar,
  OsWindow,
  PixelTag,
  Polaroid,
  SceneFadeW,
  WallpaperBg,
  WizMascot,
  easeOut,
  springAt,
  useSpringW,
} from '../components';

// S05 — TRANSPARENT 100-PT SCORING ENGINE (Cyber OS)
export const Scene05Scoring: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const bars = [
    { label: 'STYLE / SUBTYPE', pts: 35, color: W.hotPink, d: 18 },
    { label: 'COLOR FAMILY', pts: 30, color: W.blue, d: 44 },
    { label: 'SILHOUETTE / CUT', pts: 20, color: W.lavender, d: 70 },
    { label: 'PATTERN', pts: 15, color: W.lime, d: 96 },
  ];
  const totalShown = Math.min(
    100,
    bars.reduce((acc, b) => acc + Math.round(easeOut(frame, b.d, b.d + 22, 0, b.pts)), 0),
  );

  return (
    <SceneFadeW durationInFrames={dur}>
      <WallpaperBg variant="cyber" overlayOpacity={0.25} />
      <AbsoluteFill style={{ padding: '70px 76px 118px', display: 'flex', flexDirection: 'row', gap: 40, alignItems: 'center' }}>
        {/* Left: Giant 100-pt animated formula */}
        <div style={{ flex: 1.15 }}>
          <OsWindow title="MatchEngine.exe — Zero Black Box" width="100%" darkBody>
            <div style={{ padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <PixelTag label="4-FACTOR SCORING RUBRIC" bg={W.lime} color={W.purple} size={14} />
                <div style={{ fontFamily: WF.display, fontSize: 56, color: '#FFFFFF', lineHeight: 1 }}>
                  <span style={{ color: W.lime }}>{totalShown}</span>
                  <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: 34 }}>/100</span>
                </div>
              </div>

              {bars.map((b) => {
                const p = easeOut(frame, b.d, b.d + 24, 0, 1);
                return (
                  <div key={b.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: WF.pixel, fontSize: 17, color: '#FFFFFF', marginBottom: 8 }}>
                      <span>{b.label}</span>
                      <span style={{ color: b.color }}>{Math.round(p * b.pts)} PTS</span>
                    </div>
                    <div style={{ height: 32, background: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,255,255,0.3)', padding: 3 }}>
                      <div style={{ height: '100%', width: `${(p * b.pts / 35) * 100}%`, background: b.color, boxShadow: `0 0 18px ${b.color}88` }} />
                    </div>
                  </div>
                );
              })}

              {/* Threshold notes */}
              <div style={{ display: 'flex', gap: 14, marginTop: 6 }}>
                <div style={{ flex: 1, padding: '12px 16px', background: 'rgba(255,255,255,0.08)', border: `2px solid ${W.lime}`, fontFamily: WF.pixel, fontSize: 13, color: W.lime }}>
                  THRIFT: ≥ 70 PTS & WITHIN 10 OF NEW
                </div>
                <div style={{ flex: 1, padding: '12px 16px', background: 'rgba(255,255,255,0.08)', border: `2px solid ${W.hotPink}`, fontFamily: WF.pixel, fontSize: 13, color: W.pink }}>
                  OWNED CLOSET: ≥ 80 PTS MATCH
                </div>
              </div>
            </div>
          </OsWindow>
        </div>

        {/* Right: Real catalog pair comparison */}
        <div style={{ flex: 0.85, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <ChromeHeadline size={58}>
            New vs
            <br />
            Thrift
          </ChromeHeadline>
          <div style={{ display: 'flex', gap: 20 }}>
            {[
              { tag: 'THRIFT · $18', sub: "Fisherman's rib", img: 'assets/catalog/cream-thrift.webp', bg: W.lime, score: '100/100' },
              { tag: 'NEW · $48', sub: 'Ribbed crewneck', img: 'assets/catalog/cream-new.webp', bg: W.babyBlue, score: '100/100' },
            ].map((c, i) => {
              const s = useSpringW(30 + i * 16, 13, 200);
              return (
                <div
                  key={c.tag}
                  style={{
                    flex: 1,
                    background: '#FFFFFF',
                    border: `3px solid ${W.charcoal}`,
                    padding: 12,
                    boxShadow: `8px 10px 0 ${i === 0 ? W.lime : W.blue}`,
                    transform: `translateY(${(1 - s) * 40}px)`,
                    opacity: s,
                  }}
                >
                  <PixelTag label={c.tag} bg={c.bg} color={W.purple} size={13} />
                  <div style={{ marginTop: 10, height: 270, overflow: 'hidden', background: '#f5f2ed' }}>
                    <Img src={staticFile(c.img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <div style={{ marginTop: 10, fontFamily: WF.body, fontSize: 19, fontWeight: 700, color: W.ink }}>{c.sub}</div>
                  <div style={{ fontFamily: WF.pixel, fontSize: 14, color: W.navy, marginTop: 4 }}>MATCH {c.score}</div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
      <OsTaskbar activeApp="MATCHENGINE.EXE" themeLabel="Cyber OS" />
    </SceneFadeW>
  );
};

// S06 — THE MONEY SHOT: $126 -> $18 -> $0 + SKIP + WIZ MASCOT!
export const Scene06MoneyShot: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  // 4 timed verdict phases locked to exact spoken word timestamps!
  const phase = frame < 118 ? 0 : frame < 212 ? 1 : frame < 276 ? 2 : 3;
  const states = [
    { pill: 'ALL NEW', price: '$126', sub: '$48 sweater + $78 trousers', color: W.blue, bg: W.babyBlue, mood: 'happy' as const, wiz: 'Everyday Neutrals: all-new cart costs $126.' },
    { pill: 'THRIFT', price: '$18', sub: 'Save $30 right away (62.5% off)', color: W.purple, bg: W.lime, mood: 'excited' as const, wiz: 'Exact cream sweater found secondhand for $18!' },
    { pill: 'RECREATE', price: '$0', sub: 'Owned piece in MyCloset.exe (≥80 pts)', color: '#FFFFFF', bg: W.hotPink, mood: 'confident' as const, wiz: 'Already own it? Spend drops straight to $0!' },
    { pill: 'SKIP', price: '$0', sub: '$18 exceeds your $12 item cap', color: W.purple, bg: W.butter, mood: 'surprised' as const, wiz: 'Set a $12 cap? WearWise cleanly says Skip!' },
  ];
  const st = states[phase];
  const pop = useSpringW([0, 118, 212, 276][phase], 11, 240);

  return (
    <SceneFadeW durationInFrames={dur}>
      <WallpaperBg variant="pink" overlayOpacity={0.14} />
      <AbsoluteFill style={{ padding: '70px 72px 124px', display: 'flex', flexDirection: 'row', gap: 36, alignItems: 'center' }}>
        {/* Left: Live Decision Simulator */}
        <div style={{ flex: 1.08 }}>
          <OsWindow title="Verdict.exe — Everyday Neutrals" width="100%" bodyStyle={{ padding: '30px 34px', background: '#fff8ef' }}>
            {/* 4 Verdict pills */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
              {['BUY · $126', 'THRIFT · $18', 'RECREATE · $0', 'SKIP · $0'].map((lbl, idx) => (
                <div
                  key={lbl}
                  style={{
                    padding: '12px 6px',
                    textAlign: 'center',
                    background: idx === phase ? st.bg : W.grayLight,
                    color: idx === phase ? st.color : '#666',
                    border: `3px solid ${idx === phase ? W.purple : W.grayDark}`,
                    fontFamily: WF.pixel,
                    fontSize: 13,
                    fontWeight: 700,
                    transform: idx === phase ? 'translateY(-4px)' : 'none',
                    boxShadow: idx === phase ? `4px 5px 0 ${W.purple}` : 'none',
                  }}
                >
                  {lbl}
                </div>
              ))}
            </div>

            {/* Giant hero price flip */}
            <div
              style={{
                marginTop: 32,
                padding: '32px 34px',
                background: st.bg,
                border: `4px solid ${W.charcoal}`,
                boxShadow: `10px 10px 0 ${W.purple}`,
                transform: `scale(${0.92 + 0.08 * pop})`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontFamily: WF.pixel, fontSize: 18, color: st.color }}>{st.pill} VERDICT</div>
                <div style={{ fontFamily: WF.display, fontSize: 108, color: st.color, lineHeight: 0.95, marginTop: 8 }}>
                  {st.price}
                </div>
                <div style={{ fontFamily: WF.body, fontSize: 22, fontWeight: 700, color: st.color, marginTop: 10 }}>
                  {st.sub}
                </div>
              </div>
              <Img
                src={staticFile('assets/catalog/cream-thrift.webp')}
                style={{ width: 170, height: 220, objectFit: 'cover', border: `3px solid ${W.charcoal}` }}
              />
            </div>

            {/* WIZ assistant reaction box */}
            <div style={{ marginTop: 26, display: 'flex', alignItems: 'center', gap: 20, padding: '18px 22px', background: '#eaeaea', border: `3px inset ${W.grayDark}` }}>
              <WizMascot mood={st.mood} size={78} />
              <div>
                <div style={{ fontFamily: WF.pixel, fontSize: 14, color: W.hotPink }}>WIZ SAYS:</div>
                <div style={{ marginTop: 6, fontFamily: WF.body, fontSize: 24, fontWeight: 700, color: W.purple }}>
                  {st.wiz}
                </div>
              </div>
            </div>
          </OsWindow>
        </div>

        {/* Right: Crisp real 2400x1350 screenshot inset */}
        <div style={{ flex: 0.92, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <PixelTag label="REAL APP CAPTURE · 2400×1350" bg={W.navy} color="#FFFFFF" size={14} />
          <div style={{ border: `4px solid ${W.charcoal}`, boxShadow: `10px 12px 0 rgba(34,19,68,0.34)`, overflow: 'hidden', background: '#fff' }}>
            <Img src={staticFile('assets/ui/os-recommendation.png')} style={{ width: '100%', display: 'block' }} />
          </div>
          <div style={{ fontFamily: WF.pixel, fontSize: 15, color: W.purple, textAlign: 'right' }}>
            ★ Live budget cap & Exclude-thrift toggles
          </div>
        </div>
      </AbsoluteFill>
      <OsTaskbar activeApp="VERDICT.EXE" themeLabel="Bubblegum OS" />
    </SceneFadeW>
  );
};

// S07 — CLOTHSY AI FITTING ROOM & RESPONSIBLE AI
export const Scene07Clothsy: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const winIn = useSpringW(0, 14, 175);
  const pulse = 0.5 + 0.5 * Math.sin(frame / 7);

  return (
    <SceneFadeW durationInFrames={dur}>
      <WallpaperBg variant="wine" />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 96 }}>
        <OsWindow
          title="FittingRoom.exe — Clothsy AI Virtual Try-On"
          width={1460}
          height={680}
          style={{ transform: `scale(${0.92 + 0.08 * winIn})` }}
          bodyStyle={{ padding: '32px 38px', background: '#fff4fa', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontFamily: WF.display, fontSize: 46, color: W.wine }}>CLOTHSY AI PIPELINE</div>
              <div style={{ fontFamily: WF.body, fontSize: 22, color: W.purple, fontWeight: 700, marginTop: 4 }}>
                Responsible virtual try-on · built with explicit guardrails
              </div>
            </div>
            <PixelTag label="API WIRED · LIVE PREVIEW PENDING" bg={W.butter} color={W.purple} size={14} />
          </div>

          {/* Animated pipeline nodes */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 54px 1fr 54px 1.25fr', alignItems: 'center', gap: 10 }}>
            {/* Input 1 + 2 */}
            <div style={{ padding: 20, background: '#FFFFFF', border: `3px solid ${W.charcoal}`, boxShadow: `6px 6px 0 ${W.pink}` }}>
              <PixelTag label="INPUTS" bg={W.babyBlue} color={W.navy} size={13} />
              <div style={{ marginTop: 14, display: 'flex', gap: 12 }}>
                <div style={{ flex: 1, height: 185, background: '#f5e1ea', border: `2px dashed ${W.wine}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 10, fontFamily: WF.pixel, fontSize: 13, color: W.wine }}>
                  ADULT SHOPPER
                  <br />
                  PHOTO
                </div>
                <div style={{ flex: 1, height: 185, overflow: 'hidden', border: `2px solid ${W.charcoal}` }}>
                  <Img src={staticFile('assets/y2k/prod-racing.webp')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'center', fontFamily: WF.pixel, fontSize: 32, color: W.hotPink }}>→</div>

            {/* Consent + Security gate */}
            <div style={{ padding: 22, background: W.plum, color: '#FFFFFF', border: `3px solid ${W.hotPink}`, boxShadow: `6px 6px 0 ${W.blue}` }}>
              <PixelTag label="CONSENT GATE" bg={W.hotPink} color="#FFFFFF" size={13} />
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12, fontFamily: WF.pixel, fontSize: 14 }}>
                <div style={{ color: W.lime }}>☑ Explicit adult consent</div>
                <div style={{ color: W.lime }}>☑ No minors permitted</div>
                <div style={{ color: W.babyBlue }}>☑ HMAC-signed handles</div>
                <div style={{ color: W.butter }}>☑ UUID Idempotency-Key</div>
              </div>
            </div>
            <div style={{ textAlign: 'center', fontFamily: WF.pixel, fontSize: 32, color: W.hotPink }}>→</div>

            {/* Clothsy engine + honest preview notice */}
            <div style={{ padding: 22, background: '#FFFFFF', border: `3px solid ${W.charcoal}`, boxShadow: `6px 6px 0 ${W.wine}` }}>
              <PixelTag label="CLOTHSY AI API v1" bg={W.wine} color="#FFFFFF" size={13} />
              <div style={{ marginTop: 14, fontFamily: WF.body, fontSize: 20, color: W.ink, fontWeight: 700, lineHeight: 1.55 }}>
                • Separate <span style={{ fontFamily: WF.pixel, fontSize: 15, color: W.navy }}>/images</span> uploads
                <br />• <span style={{ fontFamily: WF.pixel, fontSize: 15, color: W.navy }}>2.5s</span> status polling
                <br />• <span style={{ fontFamily: WF.pixel, fontSize: 15, color: W.navy }}>90s</span> pause &amp; smart resume
                <br />• Never burns a 2nd credit
              </div>
              <div
                style={{
                  marginTop: 16,
                  padding: '10px 14px',
                  background: `rgba(255,240,120,${0.65 + pulse * 0.35})`,
                  border: `2px solid ${W.purple}`,
                  fontFamily: WF.pixel,
                  fontSize: 12,
                  color: W.purple,
                }}
              >
                ★ Honest note: 0 live jobs run without API key/credit
              </div>
            </div>
          </div>

          <div style={{ padding: '12px 18px', background: '#eaeaea', border: `2px inset ${W.grayDark}`, fontFamily: WF.pixel, fontSize: 13, color: W.purple, textAlign: 'center' }}>
            "Style preview only, not a fit guarantee." · Built for Responsible AI at HackTheFashion Global ’26
          </div>
        </OsWindow>
        <OsTaskbar activeApp="FITTINGROOM.EXE" themeLabel="Cyber OS" />
      </AbsoluteFill>
    </SceneFadeW>
  );
};

// S08 — STYLE DNA + 3 LIVE THEMES + FULL TECH STACK
export const Scene08Stack: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const split = 120;
  const showStack = frame >= split;
  const variant = frame < 40 ? 'pink' : frame < 80 ? 'aqua' : 'cyber';

  return (
    <SceneFadeW durationInFrames={dur}>
      <WallpaperBg variant={showStack ? 'plum' : variant} overlayOpacity={0.18} />
      <AbsoluteFill style={{ padding: '56px 74px 158px', display: 'flex', flexDirection: 'column', gap: 22 }}>
        {!showStack ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <ChromeHeadline size={56}>Style DNA &amp; 3 Themes</ChromeHeadline>
              <PixelTag label="LIVE SWITCHABLE OS" bg={W.lime} color={W.purple} size={15} />
            </div>
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>
              {[
                { name: 'Bubblegum OS', wall: 'assets/y2k/wall-pink.webp', tag: 'PINK · BUTTERFLIES', bg: W.pink },
                { name: 'Aqua OS', wall: 'assets/y2k/wall-aqua.webp', tag: 'BLUE SKY · FRUTIGER', bg: W.babyBlue },
                { name: 'Cyber OS', wall: 'assets/y2k/wall-cyber.webp', tag: 'MIDNIGHT · NEON', bg: W.lavender },
              ].map((t, i) => {
                const s = springAt(frame, fps, i * 12, 13, 200);
                return (
                  <OsWindow key={t.name} title={t.name} height="100%" style={{ transform: `translateY(${(1 - s) * 35}px)`, opacity: s }} bodyStyle={{ padding: 14, background: '#fff', display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', border: `2px solid ${W.charcoal}` }}>
                      <Img src={staticFile(t.wall)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                      <PixelTag label={t.tag} bg={t.bg} color={W.purple} size={13} />
                      <span style={{ fontFamily: WF.pixel, fontSize: 13, color: W.purple }}>CRT ✓</span>
                    </div>
                  </OsWindow>
                );
              })}
            </div>
            {/* Mini Style DNA bar strip */}
            <OsWindow title="StyleDNA.exe — Color & Silhouette Analytics" bodyStyle={{ padding: '16px 26px', background: '#fff8ef', display: 'flex', alignItems: 'center', gap: 36 }}>
              {[
                ['CREAM', 88, '#f0e5d1'],
                ['BLACK', 74, '#292929'],
                ['DENIM BLUE', 92, W.blue],
                ['RACING RED', 66, W.hotPink],
              ].map(([lbl, pct, col]) => (
                <div key={lbl as string} style={{ flex: 1 }}>
                  <div style={{ fontFamily: WF.pixel, fontSize: 12, color: W.purple, marginBottom: 6 }}>{lbl}</div>
                  <div style={{ height: 18, border: `2px solid ${W.charcoal}`, background: '#eee' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: col as string }} />
                  </div>
                </div>
              ))}
            </OsWindow>
          </>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <ChromeHeadline size={58}>Under The Hood</ChromeHeadline>
              <PixelTag label="24 UNIT + 9 E2E TESTS PASS" bg={W.lime} color={W.purple} size={15} />
            </div>
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, alignItems: 'center' }}>
              {[
                {
                  title: 'FRONTEND OS',
                  accent: W.pink,
                  items: ['Next.js 16.5 App Router', 'React 19.3 + TypeScript', 'Bungee + Silkscreen + Pixelify', 'Zero-DB tab memory'],
                },
                {
                  title: 'AI & VISION',
                  accent: W.lime,
                  items: ['AgentRouter (deepseek-v4.1-flash)', 'Groq fallback (qwen/qwen3.8-27b)', 'Clothsy AI virtual try-on v1', 'Pinterest public .RSS import'],
                },
                {
                  title: 'SECURITY & MEDIA',
                  accent: W.babyBlue,
                  items: ['Sharp ≤1600px + EXIF strip', 'Zod v4 strict schemas', 'HMAC-SHA256 HttpOnly cookie', 'image-size + rate limits'],
                },
              ].map((col, idx) => {
                const s = springAt(frame, fps, split + idx * 10, 13, 195);
                return (
                  <OsWindow
                    key={col.title}
                    title={col.title}
                    height={460}
                    darkBody
                    style={{ transform: `translateY(${(1 - s) * 40}px)`, opacity: s }}
                    bodyStyle={{ padding: '28px 26px', display: 'flex', flexDirection: 'column', gap: 20 }}
                  >
                    <PixelTag label={col.title} bg={col.accent} color={W.purple} size={14} />
                    {col.items.map((it) => (
                      <div key={it} style={{ fontFamily: WF.body, fontSize: 22, fontWeight: 700, color: '#FFFFFF', borderBottom: '1px solid rgba(255,255,255,0.14)', paddingBottom: 12 }}>
                        ▸ {it}
                      </div>
                    ))}
                  </OsWindow>
                );
              })}
            </div>
          </>
        )}
      </AbsoluteFill>
      <OsTaskbar activeApp={showStack ? 'STACK.EXE' : 'STYLEDNA.EXE'} themeLabel={showStack ? 'Cyber OS' : 'Multi-Theme'} />
    </SceneFadeW>
  );
};

// S09 — FINALE / CHROME Y2K CELEBRATION
export const Scene09Finale: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const s = useSpringW(6, 12, 180);
  const floatA = Math.sin(frame / 14) * 10;

  return (
    <SceneFadeW durationInFrames={dur}>
      <WallpaperBg variant="pink" overlayOpacity={0.1} />
      <Img src={staticFile('assets/cutouts/prod-racing.png')} style={{ position: 'absolute', left: 55, top: 145 + floatA, width: 290, transform: 'rotate(-14deg)', filter: 'drop-shadow(10px 16px 20px rgba(34,19,68,0.32))' }} />
      <Img src={staticFile('assets/cutouts/prod-jeans.png')} style={{ position: 'absolute', right: 60, top: 160 - floatA, width: 280, transform: 'rotate(12deg)', filter: 'drop-shadow(10px 16px 20px rgba(34,19,68,0.32))' }} />
      <Img src={staticFile('assets/cutouts/prod-sunglasses.png')} style={{ position: 'absolute', left: 160, bottom: 130 - floatA, width: 205, transform: 'rotate(9deg)', filter: 'drop-shadow(8px 14px 16px rgba(34,19,68,0.28))' }} />
      <Img src={staticFile('assets/cutouts/prod-bag.png')} style={{ position: 'absolute', right: 150, bottom: 120 + floatA, width: 205, transform: 'rotate(-10deg)', filter: 'drop-shadow(8px 14px 16px rgba(34,19,68,0.28))' }} />

      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 72 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, transform: `scale(${0.86 + 0.14 * s})` }}>
          <WizMascot mood="excited" size={92} />
          <ChromeHeadline size={108}>WearWise OS</ChromeHeadline>
        </div>
        <div style={{ marginTop: 22, fontFamily: WF.pixel, fontSize: 26, color: W.purple, letterSpacing: '0.06em' }}>
          SAVED IT? WEAR IT!
        </div>
        <div style={{ marginTop: 18, fontFamily: WF.body, fontSize: 30, fontWeight: 700, color: W.navy }}>
          Spend smarter · Wear what you own · Thrift what matches
        </div>
        <div style={{ marginTop: 42, display: 'flex', gap: 18 }}>
          <PixelTag label="HACKTHEFASHION GLOBAL ’26" bg={W.hotPink} color="#FFFFFF" size={18} />
          <PixelTag label="CLOTHSY AI" bg={W.navy} color="#FFFFFF" size={18} />
          <PixelTag label="NEXT.JS 16 + REACT 19" bg={W.lime} color={W.purple} size={18} />
        </div>
      </AbsoluteFill>
      <OsTaskbar activeApp="WEARWISE OS · 2004" themeLabel="Bubblegum OS" />
    </SceneFadeW>
  );
};
