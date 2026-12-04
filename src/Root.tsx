import './index.css';
import { Composition } from 'remotion';
import { EnglishFluencyReel } from './Composition';
import timeline from './data/timeline.json';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EnglishFluency3DReel"
        component={EnglishFluencyReel}
        durationInFrames={timeline.totalFrames}
        fps={timeline.fps}
        width={timeline.width}
        height={timeline.height}
      />
    </>
  );
};
