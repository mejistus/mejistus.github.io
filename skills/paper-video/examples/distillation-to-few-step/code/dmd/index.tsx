import React from 'react';
import { Sequence } from 'remotion';
import { InkShell } from '../../../../video-kit/ink/InkShell';
import { INK } from '../../../../video-kit/ink/theme';
import type { InkEpisodeMeta } from '../../../../video-kit/ink/types';
import { ColdOpen, TitleCard } from './scenes/Opening';
import { Motivation, ToyExample } from './scenes/ToyScenes';
import { MethodOne, MethodTwo } from './scenes/Method';
import { Citation, Evidence, Synthesis } from './scenes/Payoff';
import {
  CHAPTER_FRAMES,
  CHAPTER_STARTS,
  PAPER_AUTHORS,
  PAPER_TITLE,
  PAPER_VENUE,
  TOTAL_FRAMES,
} from './meta';

export const episodeMeta: InkEpisodeMeta = {
  id: 'dmd',
  number: 'D-01',
  code: 'DMD',
  title: 'DMD',
  titleCn: '一步生成，怎么学会分布',
  paper: PAPER_TITLE,
  paperShort: 'DMD / ONE-STEP DIFFUSION / CVPR 2024',
  authors: PAPER_AUTHORS,
  venue: PAPER_VENUE,
  year: '2024',
  durationInSeconds: 150,
  accent: INK.blue,
  chapters: [
    { start: CHAPTER_STARTS[0], short: 'COLD OPEN', label: '只给一次机会' },
    { start: CHAPTER_STARTS[1], short: 'TITLE', label: 'DMD / 一步生成，怎么学会分布' },
    { start: CHAPTER_STARTS[2], short: 'TOY', label: '两个岛，丢了一个' },
    { start: CHAPTER_STARTS[3], short: 'WHY', label: '复制轨迹，贵也没有必要' },
    { start: CHAPTER_STARTS[4], short: 'METHOD I', label: '两个分数之差' },
    { start: CHAPTER_STARTS[5], short: 'METHOD II', label: '冻结、训练、循环' },
    { start: CHAPTER_STARTS[6], short: 'EVIDENCE', label: '一次前向的代价与结果' },
    { start: CHAPTER_STARTS[7], short: 'SYNTHESIS', label: '把一步变成分布问题' },
    { start: CHAPTER_STARTS[8], short: 'CITATION', label: '论文与说明' },
  ],
};

const Chapter: React.FC<{ index: number; children: React.ReactNode }> = ({ index, children }) => (
  <Sequence
    from={CHAPTER_FRAMES[index]}
    durationInFrames={
      index === CHAPTER_FRAMES.length - 1
        ? TOTAL_FRAMES - CHAPTER_FRAMES[index]
        : CHAPTER_FRAMES[index + 1] - CHAPTER_FRAMES[index]
    }
  >
    {children}
  </Sequence>
);

export const Episode: React.FC = () => (
  <InkShell meta={episodeMeta}>
    <Chapter index={0}>
      <ColdOpen />
    </Chapter>
    <Chapter index={1}>
      <TitleCard />
    </Chapter>
    <Chapter index={2}>
      <ToyExample />
    </Chapter>
    <Chapter index={3}>
      <Motivation />
    </Chapter>
    <Chapter index={4}>
      <MethodOne />
    </Chapter>
    <Chapter index={5}>
      <MethodTwo />
    </Chapter>
    <Chapter index={6}>
      <Evidence />
    </Chapter>
    <Chapter index={7}>
      <Synthesis />
    </Chapter>
    <Chapter index={8}>
      <Citation />
    </Chapter>
  </InkShell>
);
