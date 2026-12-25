import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import timelineRaw from './timeline.json';
import { TimelineCdrom } from './theme';
import { TopSafeCaption } from './components';
import { Shot01Problem, Shot02OpenApp, Shot03ScanEdit, Shot04Matches } from './scenes/Shots1to4';
import { Shot05Fitting, Shot06ClosetReveal, Shot07Outcomes, Shot08Close } from './scenes/Shots5to8';

const timeline = timelineRaw as TimelineCdrom;

const FONT_SPECS = [
  { family: 'Bungee', file: 'assets/fonts/bungee-latin-400-normal.woff2', weight: '400' },
  { family: 'Silkscreen', file: 'assets/fonts/silkscreen-latin-400-normal.woff2', weight: '400' },
  { family: 'Silkscreen', file: 'assets/fonts/silkscreen-latin-700-normal.woff2', weight: '700' },
  { family: 'Tahoma', file: 'assets/fonts/tahoma.ttf', weight: '400 700' },
  { family: 'Verdana', file: 'assets/fonts/verdana.ttf', weight: '400 700' },
];

export const WearWiseCdrom: React.FC<{ withCaptions?: boolean }> = ({ withCaptions = true }) => {
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender('Load WearWise CD-ROM fonts'));
  const currentSec = frame / timeline.fps;

  useEffect(() => {
    let active = true;
    Promise.all(
      FONT_SPECS.map(async (s) => {
        const ff = new FontFace(s.family, `url('${staticFile(s.file)}')`, { weight: s.weight, style: 'normal' });
        await ff.load();
        document.fonts.add(ff);
      }),
    )
      .catch(() => {})
      .finally(() => {
        if (active) continueRender(handle);
      });
    return () => { active = false; };
  }, [handle]);

  // Keep captions at TOP during scenes showing bottom prices / Selected spend $0 / fitting room honesty badges!
  const captionPos = frame >= 960 && frame < 2280 ? 'top' : 'bottom';

  const renderShot = (id: string, dur: number) => {
    switch (id) {
      case 'c01': return <Shot01Problem dur={dur} />;
      case 'c02': return <Shot02OpenApp dur={dur} />;
      case 'c03': return <Shot03ScanEdit dur={dur} />;
      case 'c04': return <Shot04Matches dur={dur} />;
      case 'c05': return <Shot05Fitting dur={dur} />;
      case 'c06': return <Shot06ClosetReveal dur={dur} />;
      case 'c07': return <Shot07Outcomes dur={dur} />;
      default: return <Shot08Close dur={dur} />;
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a0b33' }}>
      <Audio src={staticFile('assets/master_audio.wav')} />
      {timeline.scenes.map((sc) => {
        const dur = sc.scene_end_frame - sc.scene_start_frame;
        return (
          <Sequence key={sc.id} from={sc.scene_start_frame} durationInFrames={dur}>
            {renderShot(sc.id, dur)}
          </Sequence>
        );
      })}
      {withCaptions && <TopSafeCaption captions={timeline.captions} currentSec={currentSec} position={captionPos} />}
    </AbsoluteFill>
  );
};
