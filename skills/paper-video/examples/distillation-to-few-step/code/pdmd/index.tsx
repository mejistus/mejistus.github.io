import React from 'react';
import { Sequence } from 'remotion';
import { InkShell } from '../../../../video-kit/ink/InkShell';
import { INK } from '../../../../video-kit/ink/theme';
import type { InkEpisodeMeta } from '../../../../video-kit/ink/types';
import {
  CitationScene,
  ColdOpen,
  EvidenceScene,
  MethodOneScene,
  MethodTwoScene,
  MotivationScene,
  SynthesisScene,
  TitleScene,
  ToyScene,
} from './scenes';

/**
 * Frame boundaries are the first frame at or after each score landmark.
 * The metadata keeps the exact second values; 105.349s falls at 3160.47,
 * so the evidence cut is frame 3161.
 */
const F = {
  cold: 0,
  title: 304, // 10.133s — first frame after 10.124s
  toy: 690, // 23.000s
  motivation: 1290, // 43.000s
  methodOne: 1800, // 60.000s
  methodTwo: 2610, // 87.000s
  evidence: 3161, // 105.367s — first frame after 105.349s
  synthesis: 3840, // 128.000s
  citation: 4356, // 145.200s
  end: 4500,
} as const;

export const episodeMeta: InkEpisodeMeta = {
  id: 'pdmd',
  number: 'D-04',
  code: 'PDMD',
  title: 'PDMD',
  titleCn: '把错误方向投影掉',
  paper: 'PDMD: Projected Distribution Matching Distillation for Video Diffusion Models',
  paperShort: 'PDMD / PROJECTED DISTRIBUTION MATCHING DISTILLATION',
  authors:
    'Zimo Wang, Junkun Yuan, Angtian Wang, Haotian Yang, Canyu Zhang, Siyuan Yuan, Xingchang Huang, Bo Liu, Yizhi Wang, Yiding Yang, Chongyang Ma, Gordon Guocheng Qian',
  venue: 'arXiv preprint · ICLR 2027 submission (under review; not accepted)',
  year: '2026',
  durationInSeconds: 150,
  accent: INK.red,
  chapters: [
    { start: 0, short: 'COLD OPEN', label: '训练越久，颜色越艳' },
    { start: 10.124, short: 'TITLE', label: 'PDMD / 把错误方向投影掉' },
    { start: 23, short: 'TOY', label: '一个查询，一段序列，两个岛' },
    { start: 43, short: 'WHY', label: '评论家误差为什么会累积' },
    { start: 60, short: 'METHOD I', label: '端点残差与垂直投影' },
    { start: 87, short: 'METHOD II', label: '只改一行，管线不变' },
    { start: 105.349, short: 'EVIDENCE', label: '自动指标与人眼判断' },
    { start: 128, short: 'SYNTHESIS', label: '清理更新，不清理采样器' },
    { start: 145.2, short: 'CITATION', label: '论文与说明' },
  ],
};

const SCENES = [
  { key: 'cold', from: F.cold, to: F.title, Component: ColdOpen },
  { key: 'title', from: F.title, to: F.toy, Component: TitleScene },
  { key: 'toy', from: F.toy, to: F.motivation, Component: ToyScene },
  { key: 'motivation', from: F.motivation, to: F.methodOne, Component: MotivationScene },
  { key: 'method-one', from: F.methodOne, to: F.methodTwo, Component: MethodOneScene },
  { key: 'method-two', from: F.methodTwo, to: F.evidence, Component: MethodTwoScene },
  { key: 'evidence', from: F.evidence, to: F.synthesis, Component: EvidenceScene },
  { key: 'synthesis', from: F.synthesis, to: F.citation, Component: SynthesisScene },
  { key: 'citation', from: F.citation, to: F.end, Component: CitationScene },
] as const;

export const Episode: React.FC = () => (
  <InkShell meta={episodeMeta}>
    {SCENES.map(({ key, from, to, Component }) => (
      <Sequence key={key} from={from} durationInFrames={to - from} layout="none" name={key}>
        <Component />
      </Sequence>
    ))}
  </InkShell>
);
