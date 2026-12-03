import React from 'react';
import { Sequence } from 'remotion';
import { InkShell } from '../../../../video-kit/ink';
import { SCENES, episodeMeta } from './constants';
import { ColdOpen } from './ColdOpen';
import { TitleCard } from './TitleCard';
import { ToyScene } from './ToyScene';
import { Motivation } from './Motivation';
import { MethodOne } from './MethodOne';
import { MethodTwo } from './MethodTwo';
import { Evidence } from './Evidence';
import { Synthesis } from './Synthesis';
import { EndCard } from './EndCard';

export { episodeMeta };

const SCENE_LIST = [
  { key: 'cold', range: SCENES.cold, Component: ColdOpen },
  { key: 'title', range: SCENES.title, Component: TitleCard },
  { key: 'toy', range: SCENES.toy, Component: ToyScene },
  { key: 'motivation', range: SCENES.motivation, Component: Motivation },
  { key: 'method1', range: SCENES.method1, Component: MethodOne },
  { key: 'method2', range: SCENES.method2, Component: MethodTwo },
  { key: 'evidence', range: SCENES.evidence, Component: Evidence },
  { key: 'synthesis', range: SCENES.synthesis, Component: Synthesis },
  { key: 'citation', range: SCENES.citation, Component: EndCard },
] as const;

export const Episode: React.FC = () => (
  <InkShell meta={episodeMeta}>
    {SCENE_LIST.map(({ key, range, Component }) => (
      <Sequence
        key={key}
        from={range.start}
        durationInFrames={range.end - range.start}
        layout="none"
        name={key}
      >
        <Component />
      </Sequence>
    ))}
  </InkShell>
);
