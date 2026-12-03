import React from 'react';
import { Sequence } from 'remotion';
import { INK } from '../../../../video-kit/ink/theme';
import { InkShell } from '../../../../video-kit/ink/InkShell';
import type { InkEpisodeMeta } from '../../../../video-kit/ink/types';
import { ColdOpen, EndCard, Evidence, MethodOne, MethodTwo, Motivation, Synthesis, TitleCard, ToyChapter } from './scenes';

const FPS = 30;

/**
 * Frame boundaries are the first displayable frame at or after each requested
 * chapter timestamp. The metadata keeps the exact decimal timestamps so the HUD
 * chapters and the local Sequences cannot drift independently.
 */
const chapterFrame = (seconds: number) => Math.max(0, Math.ceil(seconds * FPS - 1e-9));

const CHAPTER_TIMES = [0, 10.124, 23, 43, 60, 87, 105.349, 128, 145.2, 150] as const;
const CHAPTER_FRAMES = CHAPTER_TIMES.map(chapterFrame);

export const episodeMeta: InkEpisodeMeta = {
  id: 'decoupled-meanflow',
  number: 'D-06',
  code: 'DECOUPLED MEANFLOW',
  title: 'DECOUPLED MEANFLOW',
  titleCn: '流模型本来就是流映射',
  paper: 'Decoupled MeanFlow: Turning Flow Models into Flow Maps for Accelerated Sampling',
  paperShort: 'DECOUPLED MEANFLOW / FLOW MODEL → FLOW MAP',
  authors: 'Kyungmin Lee, Sihyun Yu, Jinwoo Shin',
  venue: 'ICLR 2026 Poster',
  year: '2026',
  durationInSeconds: 150,
  accent: INK.green,
  chapters: [
    { start: 0, short: 'COLD OPEN', label: '冷开场：切线不是流映射' },
    { start: 10.124, short: 'TITLE', label: '标题：流模型本来就是流映射' },
    { start: 23, short: 'TOY', label: '小例子：两道门，一个盒子' },
    { start: 43, short: 'MOTIVATION', label: '动机：难的是时间接口' },
    { start: 60, short: 'METHOD I', label: '方法一：一步是一条弦' },
    { start: 87, short: 'METHOD II', label: '方法二：切分与微调' },
    { start: 105.349, short: 'EVIDENCE', label: '证据：1 / 2 / 4 步' },
    { start: 128, short: 'SYNTHESIS', label: '综合：两条路线接上' },
    { start: 145.2, short: 'CITATION', label: '引用与结束卡' },
  ],
};

const scenes = [
  { key: 'cold-open', Component: ColdOpen },
  { key: 'title', Component: TitleCard },
  { key: 'toy', Component: ToyChapter },
  { key: 'motivation', Component: Motivation },
  { key: 'method-one', Component: MethodOne },
  { key: 'method-two', Component: MethodTwo },
  { key: 'evidence', Component: Evidence },
  { key: 'synthesis', Component: Synthesis },
  { key: 'citation', Component: EndCard },
] as const;

export const Episode: React.FC = () => (
  <InkShell meta={episodeMeta}>
    {scenes.map(({ key, Component }, index) => (
      <Sequence
        key={key}
        from={CHAPTER_FRAMES[index]}
        durationInFrames={CHAPTER_FRAMES[index + 1] - CHAPTER_FRAMES[index]}
        layout="none"
        name={key}
      >
        <Component />
      </Sequence>
    ))}
  </InkShell>
);

export default Episode;
