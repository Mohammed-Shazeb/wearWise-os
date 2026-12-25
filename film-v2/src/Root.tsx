import React from 'react';
import { Composition } from 'remotion';
import { WearWiseFilm } from './WearWiseFilm';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="WearWiseV2"
      component={WearWiseFilm}
      durationInFrames={2700}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ withCaptions: true }}
    />
    <Composition
      id="WearWiseV2Clean"
      component={WearWiseFilm}
      durationInFrames={2700}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ withCaptions: false }}
    />
  </>
);
