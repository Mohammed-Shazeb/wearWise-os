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
import { TimelineData } from './theme';
import { WearWiseCaptions } from './components';
import { Scene01Hook, Scene02Reveal, Scene03Import, Scene04Scanner } from './scenes/ScenesA';
import { Scene05Scoring, Scene06MoneyShot, Scene07Clothsy, Scene08Stack, Scene09Finale } from './scenes/ScenesB';

const timeline = timelineRaw as TimelineData;

const FONT_SPECS = [
  { family: 'Bungee', file: 'assets/fonts/bungee-latin-400-normal.woff2', weight: '400' },
  { family: 'Silkscreen', file: 'assets/fonts/silkscreen-latin-400-normal.woff2', weight: '400' },
  { family: 'Silkscreen', file: 'assets/fonts/silkscreen-latin-700-normal.woff2', weight: '700' },
  { family: 'Pixelify Sans', file: 'assets/fonts/pixelify-sans-latin-400-normal.woff2', weight: '400' },
  { family: 'Pixelify Sans', file: 'assets/fonts/pixelify-sans-latin-700-normal.woff2', weight: '700' },
  { family: 'Tahoma', file: 'assets/fonts/tahoma.ttf', weight: '400 700' },
  { family: 'Verdana', file: 'assets/fonts/verdana.ttf', weight: '400 700' },
];

export const WearWiseFilm: React.FC<{ withCaptions?: boolean }> = ({ withCaptions = true }) => {
  const frame = useCurrentFrame();
  const [fontHandle] = useState(() => delayRender('Load WearWise fonts'));
  const currentSec = frame / timeline.fps;

  useEffect(() => {
    let active = true;
    Promise.all(
      FONT_SPECS.map(async (spec) => {
        const ff = new FontFace(spec.family, `url('${staticFile(spec.file)}')`, {
          weight: spec.weight,
          style: 'normal',
        });
        await ff.load();
        document.fonts.add(ff);
      }),
    )
      .catch(() => {})
      .finally(() => {
        if (active) continueRender(fontHandle);
      });
    return () => {
      active = false;
    };
  }, [fontHandle]);

  const scenes = timeline.scenes;
  const activeScene = scenes.find(
    (s) => frame >= s.scene_start_frame && frame < s.scene_end_frame,
  ) ?? scenes[scenes.length - 1];

  const renderScene = (id: string, dur: number) => {
    switch (id) {
      case 'b01': return <Scene01Hook dur={dur} />;
      case 'b02': return <Scene02Reveal dur={dur} />;
      case 'b03': return <Scene03Import dur={dur} />;
      case 'b04': return <Scene04Scanner dur={dur} />;
      case 'b05': return <Scene05Scoring dur={dur} />;
      case 'b06': return <Scene06MoneyShot dur={dur} />;
      case 'b07': return <Scene07Clothsy dur={dur} />;
      case 'b08': return <Scene08Stack dur={dur} />;
      default: return <Scene09Finale dur={dur} />;
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: '#221344' }}>
      <Audio src={staticFile('assets/master_audio.wav')} />
      {scenes.map((sc) => {
        const dur = sc.scene_end_frame - sc.scene_start_frame;
        return (
          <Sequence key={sc.id} from={sc.scene_start_frame} durationInFrames={dur}>
            {renderScene(sc.id, dur)}
          </Sequence>
        );
      })}
      {withCaptions && (
        <WearWiseCaptions
          words={activeScene.words}
          currentTimeSec={currentSec}
        />
      )}
    </AbsoluteFill>
  );
};
