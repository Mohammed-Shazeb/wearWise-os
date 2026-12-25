import React from 'react';
import { Composition } from 'remotion';
import { WearWiseCdrom } from './WearWiseCdrom';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="WearWiseCdrom"
      component={WearWiseCdrom}
      durationInFrames={2700}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ withCaptions: true }}
    />
    <Composition
      id="WearWiseCdromClean"
      component={WearWiseCdrom}
      durationInFrames={2700}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ withCaptions: false }}
    />
  </>
);
